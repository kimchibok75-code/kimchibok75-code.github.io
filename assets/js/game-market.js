// 경매장 규칙 (2026-11-25 생활 대개편 3단계) — 화면 · 서버가 같이 씀. 원본: 개발패키지 V1.1 02_상세규칙 [6], 03 체크리스트
// 즉시 구매형 (입찰 없음). 가격 = 기준 가치 × (1 + 마진%), 마진은 5% 단위 · 품질별 상한. 수수료 5% (그중 1% 마을 금고, 나머지 소각). 72시간
import { LIFE_DATA } from './game-life-data.js';
import { MAT_BY, lifeSum, ECON_V2, ECON_OF, LIFE6 } from './game-life.js';
import { evalOf } from './game-craft.js';
import { ACC_OPTS, ACC_OPT, accOptsOf, FX_N, FISH_BY, CROP_BY } from './game-rules.js';
import { furnOpt, FURN_FX } from './game-house.js';   // 2026-12-04 옵션 이름으로도 검색   // 2026-12-01 장신구 옵션 새 표
import { LDISH_BY } from './game-legend.js';   // 2026-11-30 사용자: 전설 요리도 경매장에 (개별 아이템 'ld_<요리>', 옵션이 하나씩 달라서)
// 2026-12-06 사용자: 전설 물고기 · 작물도 경매장에 (개별 아이템 'lgf_<물고기>' · 'lgc_<작물>', 길이 · 무게 · 값이 하나씩 달라서). 기준 가치 = 가방에 적힌 값(p)
export const mkLg = id => { const s = String(id || ''); const X = s.startsWith('lgf_') ? FISH_BY[s.slice(4)] : s.startsWith('lgc_') ? CROP_BY[s.slice(4)] : null; return X?.grade === 'legend' ? X : null; };
export const mkLd = id => (String(id || '').startsWith('ld_') ? LDISH_BY[String(id).slice(3)] || null : null);
// 전설 요리 기준 가치 = 재료 점수 s로 두 재료 값 어림 (60만 → 5,000만 로그 사이, 두 개) — 그저 그런 요리는 점수가 낮아서 저절로 싸짐
export const ldValue = s => Math.round(2 * 6e5 * Math.pow(5e7 / 6e5, Math.max(0, Math.min(1, +s || 0))));   // 2026-11-25 6단계: 기준 가치 다시 계산이 game-craft.js에 있음 → 경매장만 불러도 같은 값 · 7단계 평가 가치

export const MK = {
  fee: .05, fund: .01, hours: 72, step: 5, rawMax: 100,   // 품질 없는 재료 · 가공품 마진 상한 (2026-11-25 사용자: 30% → 100%, GPT 규칙에서 바꿈)
  qtyMax: 999, listMin: 10 * 60e3,                       // 한 매물 최대 수량 · NPC가 살 수 있게 되기까지 최소 등록 시간
  slots: [[0, 10], [100, 15], [200, 20], [300, 25], [400, 30]],   // 통합 생활 레벨 → 동시 등록 수
  page: 60,
};
// 정수 반올림 (양수, .5는 올림) — 서버 계산은 모두 정수
export const rhu = x => Math.floor(x + .5);
export const mkSlots = c => MK.slots.reduce((a, [lv, n]) => (lifeSum(c) >= lv ? n : a), MK.slots[0][1]);
// 분류: 원물(재료) · 가공품 · 전리품 · 장신구 · 가구 · 소비품
export const MK_CATS = [['all', '전체'], ['raw', '🪵 제작 재료'], ['proc', '🛠️ 가공품'], ['drop', '⚔️ 전리품'], ['cook', '🥬 요리 재료'], ['food', '🍲 요리 · 소모품'], ['acc', '💍 장신구'], ['furn', '🪑 가구'], ['lgnd', '🌟 전설 물고기 · 작물']];   // 2026-11-26 사용자: 제작 재료와 요리 재료(식재료)를 나눔
const ACC_BY = Object.fromEntries(LIFE_DATA.accessories.map(a => [a.id, a])), FURN_BY = Object.fromEntries(LIFE_DATA.furniture.map(f => [f.id, f])), FOOD_BY = Object.fromEntries(LIFE_DATA.food.map(f => [f.id, f]));
export const QUAL = Object.fromEntries(LIFE_DATA.quality.map(q => [q.id, q]));
// 거래할 수 있는 스택 아이템: 목재 · 석재 + 1차 재료 · 가공품 · 전리품 (물고기 · 작물 · 장비 · 스킨 · 조각 · 코인은 안 됨)
export const mkStackOk = id => { const m = MAT_BY[id]; return !!m && (m.pet || m.tk || m.phase === 1 || (m.phase === 3 && LIFE6.cook)); };   /* 2026-12-13 사용자: 펫 용품 · 펫 외형 뽑기권도 거래 (펫샵 공개) */   // 2026-11-25 6단계: 식재료 · 요리도 (스택)
export const mkCatOf = id => { const m = MAT_BY[id]; if (mkLg(id)) return 'lgnd'; if (mkLd(id)) return 'food'; if (!m) return ACC_BY[id] ? 'acc' : FURN_BY[id] ? 'furn' : FOOD_BY[id] ? 'food' : ''; return m.food || m.pet || m.tk ? 'food' : m.type === '식재료' ? 'cook' : m.type === '가공품' ? 'proc' : m.type === '전리품' || m.type === '보스 소재' ? 'drop' : 'raw'; };
export const mkName = id => mkLg(id)?.n || mkLd(id)?.n || MAT_BY[id]?.n || ACC_BY[id]?.n || FURN_BY[id]?.n || FOOD_BY[id]?.n || id;
// 기준 가치: 스택 = 개당 값 × 개수 / 개별 아이템(장신구 · 가구) = 기준 원가 × 품질 배율 × 옵션 배율(1~1.25)
export function mkValue(it) {
  if (it.kind === 'stack') return (MAT_BY[it.item]?.v || 0) * Math.max(0, Math.floor(it.qty || 0));
  if (mkLg(it.item)) return Math.max(1, Math.round(+it.data?.p || 0));
  if (mkLd(it.item)) return +it.data?.iv > 0 ? Math.round(+it.data.iv) : ldValue(it.data?.s);   // 2026-11-30 지시서 32: 재료 두 개 실제 값 + 제작비 (예전에 만든 것은 점수로 어림)
  if (ECON_V2) { const e = evalOf(it.item, it.data); if (e > 0) { const ex = +it.data?.ex; return ex ? Math.max(1, Math.round(e * Math.max(.1, Math.ceil(Math.max(0, ex - Date.now()) / 864e5) / 14))) : e; } }   /* 2026-11-26 쓰던 장신구 = 남은 날 ÷ 14일 (최소 10%) */   // 2026-11-25 7단계: 장신구 · 가구 = 평가 가치 (품질 · 옵션)
  const base = +it.data?.b || ACC_BY[it.item]?.v || FURN_BY[it.item]?.v || FOOD_BY[it.item]?.v || 0, q = QUAL[it.data?.q]?.mul || 1;   // 2026-11-25 제작품은 실제 제작법 원가 B (대체 제작법이면 다름)
  const om = Array.isArray(it.data?.o) && it.data.o.length ? 1 + .25 * it.data.o.reduce((a, o) => a + Math.max(0, Math.min(1, +o.z || 0)), 0) / it.data.o.length : 1;
  return rhu(base * q * om);
}
// 2026-11-25 6단계 (GPT 6번 초기 시험값): 마진 상한. 스택 = 재료 단계별 (기본 · 초급 · 중급 100% · 상급 · 최상급(희귀) 200% · 전설 400%), 요리 100%
// 제작품 = 품질별 (조잡 30 · 보통 100 · 우수 150 · 뛰어남 200 · 걸작 300 · 전설 400). NPC가 사는 값은 따로 (NPC_MK.npcMaxM)
export const MK_TIER_MARGIN = { t1: 100, t2: 100, t3: 200, t4: 200, t5: 400 }, MK_Q_MARGIN = { rough: 30, normal: 100, good: 100, great: 100, master: 150, legend: 200 }, MK_FOOD_MARGIN = 100;   /* 2026-11-25 7단계: 평가 가치가 품질 · 옵션을 이미 반영 → 제작품 위쪽 마진은 줄이고 */
export const MK_DISC = 50;   // 2026-11-25 7단계: 빨리 팔고 싶으면 평가 가치보다 낮게 (최대 −50%)
export const MK_PMAX = 1e12;   // 등록 총액 상한 = 1조 (2026-12-25 사용자: 100억으로 줄였다가 다시 1조)
export const mkMarginMax = it => (mkLg(it.item) ? 400 : !ECON_V2 ? (it.kind === 'stack' ? MK.rawMax : QUAL[it.data?.q]?.margin ?? MK.rawMax)
  : it.kind === 'stack' ? (MAT_BY[it.item]?.food ? MK_FOOD_MARGIN : MK_TIER_MARGIN[ECON_OF[it.item]] ?? MK.rawMax) : MK_Q_MARGIN[it.data?.q] ?? MK.rawMax);
export const mkMarginOk = (it, m) => Number.isInteger(m) && m >= (ECON_V2 ? -MK_DISC : 0) && m % MK.step === 0 && m <= mkMarginMax(it);
// 2026-11-25 7단계: 직접 가격 입력 — 평가 가치 × (1 − 할인) ~ × (1 + 상한) 사이의 정수. 마진은 기록용으로 (P ÷ V − 1) 반올림
export const mkPriceRange = (it, v = mkValue(it)) => [Math.max(1, Math.ceil(v * (1 - (ECON_V2 ? MK_DISC : 0) / 100))), Math.min(MK_PMAX, Math.floor(v * (1 + mkMarginMax(it) / 100)))];
export const mkPriceOk = (it, P, v = mkValue(it)) => { const [lo, hi] = mkPriceRange(it, v); return Number.isSafeInteger(P) && P >= lo && P <= hi; };
export const mkPrice = (v, m) => rhu(v * (1 + m / 100));
// 수수료: 판매자는 P - fee 받음. fee 중 금고 몫 floor(P × 1%), 나머지는 소각 (구매자가 낸 돈 P = 판매자 + 금고 + 소각, 기존 spend 1%는 안 씀)
export function mkFee(P) { const fee = rhu(P * MK.fee), fund = Math.floor(P * MK.fund); return { fee, fund, burn: fee - fund, seller: P - fee }; }
// 예상 판매 가능성 (참고만, 확정 시간 표시 안 함): 마진 · NPC 수요 여부
export function mkChance(m, npcOn) { const p = .3 * Math.exp(-m / 38); return !npcOn ? (m <= 10 ? '보통' : m <= 20 ? '낮음' : '매우 낮음') : p > .2 ? '높음' : p > .12 ? '보통' : p > .07 ? '낮음' : '매우 낮음'; }
// NPC 구매 (02 [6]): 10분마다 후보 1개, 확률 .30 × e^(−마진/38), 하루 예산 · 1인 한도(100만과 예산 20% 중 작은 값) · 부위군 · 원물 묶음 한도
export const NPC_MK = { every: 10 * 60e3, p0: .3, k: 38, userMax: 1e6, userPct: .2, group: { ring: 8, neck: 3, ear: 3, brace: 5 }, rawBundles: 5, rawMaxV: ECON_V2 ? 100000 : 20000,   /* 2026-11-25 6단계: 재료 값이 올라서 묶음 한도도 (구리 50개 = 2만 → 10만) */ rawPerItem: 1,
  supplyEvery: 3600e3,   // 2026-11-25 사용자: 공급 검사 6시간 → 1시간 (GPT 규칙에서 바꿈)
  npcMaxM: 30, instWait: 6 * 3600e3, /* 2026-11-26 사용자: 장신구 · 가구는 품질 상관없이 NPC가 살 수 있음 (막지 않음). 올린 지 실제 6시간 뒤부터, 평가 가치보다 비쌀수록 확률이 낮아짐 → 영영 안 팔릴 수도. 재료 묶음만 마진 30% 이하 */ supplyMul: 1.5, fairMul: 1.3,   /* 2026-11-25 6단계: NPC는 마진 30% 이하 매물만 삼 (유저 등록 상한과 따로) */ supplyDay: 200,   /* 2026-11-25 1시간 갱신이라 하루 상한 12 → 200 (7품목 × 24) */ supplyQty: [5, 10], supplyItems: ['copper', 'iron', 'quartz', 'pearl', 'fiber', 'drop_plain', 'drop_forest'] };
export const npcBuyP = m => Math.max(0, Math.min(1, NPC_MK.p0 * Math.exp(-m / NPC_MK.k)));   // 2026-11-30 지시서 32: 확률 0~1 (마진 −50%면 1을 넘던 것)
// 2026-11-30 지시서 32 (P0): NPC가 장신구 · 가구를 살 수 있는 조건 — 조잡함 · 보통만 · 등록가 ≤ min(가장 싼 경로 원가 B × instCostK, instMaxP) · 등록가보다 싸게 강제 체결 안 함
//   한도: 서버 전체 하루 예산(spent) · 건수(cnt) / 판매자 하루 금액(u:) · 건수(uc:) / 부위군(g:) · 가구(g:furn). 모두 같은 batch 가드라 재등록 · 동시 요청 · 재시작으로 못 넘음
Object.assign(NPC_MK, { instQ: ['rough', 'normal'], instCostK: 1, instMaxP: 500000, dayCnt: 40, userCnt: 5, userInstMax: 2e6 }); NPC_MK.group.furn = 5;
export const npcInstOk = (l, data, B) => { if (!NPC_MK.instQ.includes(data?.q)) return false; if (!(B > 0)) return false; return l.price <= Math.min(Math.floor(B * NPC_MK.instCostK), NPC_MK.instMaxP); };
export const accSlot = id => ACC_BY[id]?.slot || '';
export { ACC_BY, FURN_BY, FOOD_BY };

// ── 2026-11-25 사기 탭 검색 · 필터 (GPT 3단계 보완): 화면 · 서버가 같은 함수로 거름
//    받은 목록에 모든 매물이 들어 있으면(MK_FULL 이하) 화면이 거르고, 아니면 서버가 전체 매물에서 거르고 · 정렬 · 쪽 나누기
export const MK_FULL = 180, MK_PAGE = 60;
export const MK_SLOT_N = { ring: '💍 반지', neck: '📿 목걸이', ear: '✨ 귀걸이', brace: '⌚ 팔찌' };
export const MK_OPTS = ACC_OPTS.map(o => [o.id, o.n, o.unit]);   // 2026-12-01 장신구 옵션 = 미식 스펙 19가지
export const MK_F0 = { q: '', cat: 'all', min: '', max: '', unit: 0, sort: 'new', who: 'all', slot: '', qual: '', opt: '', optMin: '' };
export const mkFNorm = f => { const o = {}; for (const k in MK_F0) { let v = f?.[k] ?? MK_F0[k]; if (k === 'unit') v = +v ? 1 : 0; else v = String(v).slice(0, 40).trim(); o[k] = v; } return o; };
export const mkFKey = f => JSON.stringify(Object.values(mkFNorm(f)));
export const mkFActive = f => { const a = mkFNorm(f); return Object.keys(MK_F0).some(k => k !== 'sort' && k !== 'unit' && a[k] !== MK_F0[k]) || a.sort !== 'new'; };
export const mkAccSlot = id => ACC_BY[id]?.slot || '';
// 2026-12-04 사용자: 경매장 검색에 옵션 이름도 (장신구 옵션 · 가구 효과 · 전설 요리 옵션). 이름 + 옵션 이름을 한 글로 묶어 찾음
const optName = k => ACC_OPT[k]?.n || FX_N?.[k]?.[0] || FURN_FX[k]?.[1] || '';
export function mkSearchText(x) {
  const d = x?.data || {}, L = [];
  try { if (Array.isArray(d.o)) { if (String(x.item).startsWith('ld_')) for (const o of d.o) L.push(optName(o?.[0] === 'crit' ? 'critD' : o?.[0]));   /* 2026-12-14 치명타 확률 → 치명타 피해 */ else for (const o of accOptsOf(d)) L.push(optName(o.k)); } } catch {}
  try { const fo = furnOpt({ tpl: x.item, uuid: x.inst || '', data: d }); if (fo) L.push(optName(fo.k)); } catch {}
  return (mkName(x.item) + ' ' + L.filter(Boolean).join(' ')).toLowerCase();
}
export function mkFilter(L, f0) {
  const f = mkFNorm(f0), num = s => (s === '' || !isFinite(+s) ? null : +s), lo = num(f.min), hi = num(f.max), om = num(f.optMin), q = f.q.toLowerCase();
  const pr = x => (f.unit ? x.unit ?? Math.round(x.price / Math.max(1, x.qty)) : x.price);
  let out = L.filter(x => (f.cat === 'all' || (mkCatOf(x.item) || x.cat) === f.cat) && (!q || mkSearchText(x).includes(q))
    && (lo == null || pr(x) >= lo) && (hi == null || pr(x) <= hi)
    && (f.who === 'all' || (f.who === 'npc' ? !!x.npc : !x.npc))
    && (!f.slot || mkAccSlot(x.item) === f.slot) && (!f.qual || x.data?.q === f.qual)
    && (!f.opt || (Array.isArray(x.data?.o) && accOptsOf(x.data).some(o => o.k === f.opt && (om == null || +o.v >= om)))));
  if (f.sort === 'low') out = out.slice().sort((a, b) => pr(a) - pr(b) || b.at - a.at);
  else if (f.sort === 'high') out = out.slice().sort((a, b) => pr(b) - pr(a) || b.at - a.at);
  else out = out.slice().sort((a, b) => b.at - a.at);
  return out;
}
