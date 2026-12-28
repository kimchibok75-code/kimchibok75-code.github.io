// 🌟 전설 요리 (2026-11-27 사용자) — 화면 · 서버가 같이 씀. 2026-11-27 예전 '전설 물고기 활용'(생선살 · 비늘 · 전설 요리 2종 · 전설 미끼 · 용비늘 · 박제 · 산호 수조 · 품질 올리기)은 사용자가 뺌
// game-life-data.js(자동 파일)는 손으로 고치지 않고, 여기서 그 표에 줄을 더함. 표를 쓰는 모듈(game-rules · game-house · game-life · game-craft)이
// 맨 앞에서 이 파일을 import해서, 표를 읽기 전에 줄이 들어가 있게 함 (여러 번 import돼도 한 번만 더함)
import { LIFE_DATA } from './game-life-data.js';
import { SKY } from './game-sky.js'; import { SEA } from './game-sea.js';

// 🌟 전설 요리 v2 (2026-11-30 사용자): 전설 재료(물고기 · 채소 · 과일) 아무거나 통째로 2개 → 그 조합의 요리 (같은 재료 2개도 됨, 순서 상관없음, 실패 없음)
//   조합마다 요리가 따로 (19종 → 190가지). 이름 · 그림은 조합마다 (그림이 없으면 이모지). 조합은 이제 숨기지 않음
//   옵션은 받을 때 랜덤 (ldRoll): 넣은 두 재료가 비쌀수록(실제 값 p) 옵션 수가 많고 높은 값이 잘 나옴
//   먹으면 옵션이 🍽️ 미식 스펙(life.gm = { 효과: 쌓인 값 })에 더해짐 (영구, 상한 없음). 예전 '○○을 먹어본' 칭호 효과는 없앰
//   저장: 가진 전설 요리 life.ldi = [{ k, d: 조합 키, o: [[효과, 값]…], s: 재료 점수 0~1, at }] · 처음 만든 조합 life.ldr = { 키: [시각, 재료1, 재료2] } · 먹은 횟수 cnt['ld_' + 키]
export const LD_ING = { f26: '김치 잉어', f27: '황금 붕어', f28: '루비 붕어', f29: '유리 잉어', f30: '괴물 메기', f31: '다이아몬드 철갑상어', f32: '강의 용', f64: '황금 참치', f65: '망령 해파리', f66: '메카 심해어', f67: '기계 상어', f68: '은하 고래', f69: '수정 리바이어던',
  c35: '황금 당근', c36: '루비 딸기', c37: '무지개 배추', c38: '다이아몬드 호박', c39: '은하 수박', c40: '세계수의 열매',
  c49: '황금 벼', c50: '별빛 보리', c51: '신선의 밀', c61: '달빛 산삼', c62: '태양신의 옥수수' };   /* 2026-12-15 사용자: 채소 · 곡물 최상급 */   // 2026-12-04 사용자: 전설 곡물도 (물고기 + 곡물 = 39가지 더, 칸 2에 작물과 같이 고름)
export const LD_GRAIN = new Set(['c49', 'c50', 'c51', 'c62']);
export const ldGrainKey = key => String(key || '').split('_').some(x => LD_GRAIN.has(x));
export const LD_IDS = Object.keys(LD_ING);
export const ldKey = (a, b) => { const i = LD_IDS.indexOf(a), j = LD_IDS.indexOf(b); if (i < 0 || j < 0) return null; return i <= j ? `${a}_${b}` : `${b}_${a}`; };
// 숨겨진 레시피 30개 (2026-11-30 사용자: 이름에서 재료를 알 수 없게 은유적으로). 앞의 13개는 예전 그림 그대로 씀 (img). 이 표의 키 = 숨겨진 레시피 (LD_HIDDEN)
export const LD_NAMED = {
  f26_c37: { n: '붉은 겨울의 보따리', i: '🍲', img: 'kimchi_jjim' }, f27_c36: { n: '새벽 장터의 행운', i: '🥐', img: 'gold_bread' }, f28_c35: { n: '노을에 졸인 보석', i: '🥘', img: 'ruby_jorim' },
  f29_c39: { n: '투명한 여름밤', i: '🍧', img: 'glass_hwachae' }, f30_c38: { n: '늪지 왕의 분노', i: '🌶️', img: 'catfish_stew' }, f31_c38: { n: '영원을 담은 그릇', i: '🥣', img: 'caviar_soup' },
  f32_c40: { n: '하늘을 거슬러 오른 잔치', i: '🐉', img: 'dragon_feast' }, f64_c35: { n: '태양을 품은 한 그릇', i: '🍚', img: 'tuna_bowl' }, f65_c39: { n: '안개 속 차가운 손님', i: '🥗', img: 'jelly_salad' },
  f66_c37: { n: '깊은 곳에서 온 꾸러미', i: '🥬', img: 'mecha_ssam' }, f67_c36: { n: '녹슬지 않는 약속', i: '🥩', img: 'shark_steak' }, f68_c40: { n: '별을 삼킨 식탁', i: '🍱', img: 'whale_course' }, f69_c39: { n: '얼어붙은 신화', i: '🍨', img: 'crystal_bingsu' },
  f26_c35: { n: '할머니의 비밀 항아리', i: '🍲' }, f27_c38: { n: '반짝이는 첫 월급', i: '🥧' }, f28_c37: { n: '일곱 빛깔 연회', i: '🍱' }, f29_c36: { n: '첫사랑의 맛', i: '🍰' },
  f30_c40: { n: '천 년 묵은 전설', i: '🍲' }, f31_c37: { n: '왕관 없는 왕의 식사', i: '🍽️' }, f32_c36: { n: '폭풍 전야의 단꿈', i: '🍰' }, f64_c38: { n: '한여름 오후의 사치', i: '🍣' },
  f65_c40: { n: '달빛 아래 속삭임', i: '🍵' }, f66_c35: { n: '잊힌 도시의 아침', i: '🍳' }, f67_c39: { n: '밤바다의 불꽃놀이', i: '🍢' }, f68_c37: { n: '꿈꾸는 거인의 도시락', i: '🍱' },
  f69_c36: { n: '눈의 여왕의 연회', i: '🍨' }, f30_c35: { n: '진흙 속의 보물', i: '🍲' }, f69_c38: { n: '빙하가 지킨 비밀', i: '🥣' }, f27_c40: { n: '소원을 들어준 한 끼', i: '🍚' }, f31_c39: { n: '영롱한 밤의 선물', i: '🍧' },
  // 2026-12-04 사용자: 곡물이 들어가는 숨겨진 레시피 15개 (이름은 재료를 알 수 없게 다시 지음, 그림 키 = 조합 키) (곡물마다 5개, 물고기 13종이 고르게 한 번 이상)
  f26_c49: { n: '고향 마루의 저녁상', i: '🍚' }, f28_c49: { n: '붉은 노을 한 그릇', i: '🍙' }, f30_c49: { n: '비 그친 뒤의 냄비', i: '🍲' }, f64_c49: { n: '여름 바람의 선물', i: '🍣' }, f66_c49: { n: '작업반의 새참 도시락', i: '🍙' },
  f27_c50: { n: '먼 곳에서 온 편지', i: '🥣' }, f29_c50: { n: '잠 못 드는 밤의 위로', i: '🥣' }, f31_c50: { n: '왕실 연회의 마지막 잔', i: '🍶' }, f65_c50: { n: '밤안개가 남긴 온기', i: '🍜' }, f68_c50: { n: '끝없는 항해의 식량', i: '🍱' },
  f32_c51: { n: '하늘 정원의 잔칫상', i: '🥟' }, f67_c51: { n: '쉬지 않는 공방의 간식', i: '🥖' }, f69_c51: { n: '멈춰 버린 겨울 오후', i: '🍜' }, f28_c51: { n: '다시 떠오르는 아침', i: '🥞' }, f65_c51: { n: '산마루의 봄 소풍', i: '🍡' },
  // 2026-12-15 사용자: 최상급 조합 6개 = 가장 비싼 물고기 3종(강의 용 · 은하 고래 · 수정 리바이어던) × 새 최상급 채소 · 곡물
  f32_c61: { n: '달을 품은 용의 보양식', i: '🍲' }, f68_c61: { n: '은하수에 우려낸 약선', i: '🍵' }, f69_c61: { n: '얼어붙은 달빛 정과', i: '🍡' }, f69_c40: { n: '천 년 얼음 아래 잠든 숲', i: '🍧' },
  f32_c62: { n: '하늘이 내린 황금 들판', i: '🌽' }, f68_c62: { n: '은하를 건너온 수확제', i: '🍱' }, f69_c62: { n: '영원한 여름의 만찬', i: '🍚' },
};
const SUF = { ff: [['모둠회', '🍣'], ['해물 전골', '🍲'], ['이색 초밥', '🍱'], ['바다 만찬', '🦞']], cc: [['샐러드', '🥗'], ['화채', '🍧'], ['파이', '🥧'], ['디저트', '🍰']], fc: [['찜', '🍲'], ['구이', '🍢'], ['덮밥', '🍚'], ['쌈', '🥬'], ['조림', '🥘']], f: [['통구이 정식', '🐟'], ['코스 요리', '🍱']], c: [['통째 디저트', '🍨'], ['한 상', '🍽️']] };
const hashI = s => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
export function ldDish(key) {
  const [a, b] = String(key || '').split('_'); if (!LD_ING[a] || !LD_ING[b] || ldKey(a, b) !== key) return null;
  const N = LD_NAMED[key]; if (N) return { id: key, a, b, n: N.n, i: N.i, img: N.img || key };
  const ta = a[0], tb = b[0], same = a === b, kind = same ? ta : ta === tb ? ta + tb : 'fc', L = SUF[kind], [suf, i] = L[hashI(key) % L.length];
  const fi = ta === 'f' ? a : b, ci = ta === 'f' ? b : a, n = same ? `${LD_ING[a]} ${suf}` : kind === 'fc' ? `${LD_ING[ci]} ${LD_ING[fi]} ${suf}` : `${LD_ING[a]} · ${LD_ING[b]} ${suf}`;
  return { id: key, a, b, n, i, img: key };
}
// 2026-11-30 사용자: 전설 물고기 하나 + 전설 작물 하나로만 → 13 × 6 = 78가지 (도감 · 요리). 예전 조합(물고기끼리 · 작물끼리)은 이미 가진 요리를 보여 주고 먹을 수 있게 LDISH_BY에만 남김
export const ldFC = key => { const [a, b] = String(key || '').split('_'); return !!(a && b && a[0] !== b[0]); };
const LDISH_ALL = []; for (let i = 0; i < LD_IDS.length; i++) for (let j = i; j < LD_IDS.length; j++) LDISH_ALL.push(ldDish(`${LD_IDS[i]}_${LD_IDS[j]}`));
// 2026-11-30 사용자: 78가지 중 30개만 숨겨진 레시피 (도감 30칸), 나머지 48가지 = 「그저 그런 전설 요리」 하나 (좋은 옵션 확률이 더 낮음 = 점수 × LD_MEH_K)
//   = LD_NAMED 표의 30개 (예전 13개 + 작물마다 5개씩 고르게 17개)
export const LD_HIDDEN = Object.keys(LD_NAMED);
const HID = new Set(LD_HIDDEN);
export const LD_MEH = { id: 'meh', a: '', b: '', n: '그저 그런 전설 요리', i: '🍲', img: 'meh' }, LD_MEH_K = .35;
export const ldHidden = key => HID.has(key);
export const ldDishOf = key => (HID.has(key) ? LDISH_ALL.find(d => d.id === key) : LD_MEH);   // 조합 → 나오는 요리
export const LDISH = LDISH_ALL.filter(d => HID.has(d.id));   // 도감 45칸 (2026-12-04 곡물 15개 더함)
export const LDISH_N = LDISH_ALL.filter(d => ldFC(d.id)).length;   // 만들 수 있는 조합 수 (물고기 13 × 작물 · 곡물 9 = 117)
export const LDISH_BY = Object.fromEntries([...LDISH_ALL, LD_MEH].map(d => [d.id, d]));   // 예전에 만든 요리(다른 조합)도 보여 주고 먹을 수 있게
// 🍽️ 미식 스펙 (2026-11-30 사용자, 값은 임시): 효과마다 한 번 굴릴 범위 [가장 낮게, 가장 높게]. 쌓이는 상한 없음 (2026-11-30 사용자). 효과 이름 · 단위는 game-rules.js FX_N
export const GOURMET = {
  atkP: { lo: .05, hi: .3 }, hpP: { lo: .05, hi: .3 }, defP: { lo: .05, hi: .3 }, critD: { lo: .08, hi: .48 },   /* 2026-12-14 민들래 건의: 치명타 확률(상한 70%라 상위권엔 쓸모없음) → 치명타 피해 (값 ×4 = GM_CRIT) */
  bossP: { lo: .05, hi: .3 }, expP: { lo: .05, hi: .3 }, goldP: { lo: .05, hi: .3 }, spdP: { lo: .03, hi: .2 },
  fishP: { lo: .02, hi: .12 }, farmP: { lo: .02, hi: .12 },   /* 2026-11-30 물고기 · 작물 값 × .4 */ lucky: { lo: .003, hi: .02 },
  // 2026-12-01 사용자: 생활 능력치 (화면은 연두색 칸, GM_LIFE). 생활 경험치 · 낚시 속도(입질까지 시간) · 벌목 · 채광 속도(채집 시간) · 작물 성장 속도 · 가구 · 장신구 · 요리 제작 속도(주문할 때)
  lxAll: { lo: .05, hi: .3 }, fishSpd: { lo: .03, hi: .2 }, woodSpd: { lo: .03, hi: .2 }, mineSpd: { lo: .03, hi: .2 }, growSpd: { lo: .03, hi: .2 }, furnSpd: { lo: .03, hi: .2 }, accSpd: { lo: .03, hi: .2 }, cookSpd: { lo: .03, hi: .2 }, lootP: { lo: .05, hi: .3 },   /* 2026-12-02 사용자: 전리품 확률 */
};
export const GM_UP = 5;   // 2026-12-01 사용자: '조금만 올려 보자' ×2 → '더 올리자' ×5 — 한 번 굴릴 범위 × 2 (뿔베리 재료 다 써서 공격력 약 +0.47% → +0.94%). 쌓이는 최대(GM_SOFT)는 그대로
for (const G of Object.values(GOURMET)) { G.lo = Math.round(G.lo * GM_UP * 1e4) / 1e4; G.hi = Math.round(G.hi * GM_UP * 1e4) / 1e4; }
export const GM_LIFE = new Set(['fishP', 'farmP', 'lucky', 'lxAll', 'fishSpd', 'woodSpd', 'mineSpd', 'growSpd', 'furnSpd', 'accSpd', 'cookSpd', 'lootP']);   // 생활 쪽 미식 스펙 (화면 연두색)
export const GM_KEYS = Object.keys(GOURMET);
// 재료 점수 0~1: 두 재료 실제 값(p)을 로그로 잼 (60만 → 0, 5천만 → 1, 둘의 평균)
const LD_PLO = 6e5, LD_PHI = 5e7;
export const ldScore = (pa, pb) => { const t = p => Math.max(0, Math.min(1, (Math.log10(Math.max(1, p || 0)) - Math.log10(LD_PLO)) / (Math.log10(LD_PHI) - Math.log10(LD_PLO)))); return Math.round((t(pa) + t(pb)) / 2 * 1000) / 1000; };
// 옵션은 하나만 (2026-11-30 사용자). 값 = 범위 안에서 rand^(1/(1+3s)) — 점수가 높을수록 높은 값 쪽으로 쏠림
export const LD_OPT_MAX = 1;
export const ldQ = s => 1 / (1 + 3 * s);   // 값 굴림 지수 (작을수록 높은 값)
// 2026-11-30 지시서 32 (P1, 운영자 결정 대기): 재료 점수 공식 비교용 스위치 — 'cur' 지금 (값 = lo + (hi − lo) × rand^(1/(1+3s))) / 'lin' 제안 (값 = (lo + (hi − lo) × rand) × (0.5 + 1.5s)). 확정 전까지 'cur'
export const LD_FX = { sMode: 'lin', soft: null };   // 2026-11-30 지시서 33: lin 적용 (soft는 아래 GM_SOFT 뒤에서 B10)
export const ldMul = s => (LD_FX.sMode === 'lin' ? .5 + 1.5 * s : 1);   // lin: 옵션 값 배율 (점수 0 → ×0.5, 1 → ×2)
export function ldRoll(s, rnd = Math.random) {
  const n = LD_OPT_MAX, keys = [...GM_KEYS], o = [];
  for (let i = 0; i < n; i++) { const k = keys.splice(Math.floor(rnd() * keys.length), 1)[0], G = GOURMET[k];
    if (LD_FX.sMode === 'lin') { const q = rnd(); o.push([k, Math.round((G.lo + (G.hi - G.lo) * q) * (.5 + 1.5 * s) * 1000) / 1000, Math.round(q * 100) / 100]); continue; }
    const q = rnd() ** ldQ(s); o.push([k, Math.round((G.lo + (G.hi - G.lo) * q) * 1000) / 1000, Math.round(q * 100) / 100]); }
  return o;   // [효과, 값, 굴림 0~1 (등급 표시용)]
}
// 등급 확률 (굴림 q = rand^(1/(1+3s)) → P(q ≥ t) = 1 − t^(1+3s)). 하 < 0.4 ≤ 중 < 0.7 ≤ 상 < 0.9 ≤ 최상
export const LD_GRADE_AT = [['최상', .9], ['상', .7], ['중', .4], ['하', 0]];
export const ldGradeOdds = s => { if (LD_FX.sMode === 'lin') return { 최상: .1, 상: .2, 중: .3, 하: .4 };   /* 2026-11-30 지시서 33: lin은 굴림이 고르게 → 등급 확률은 점수와 상관없음 (점수는 값 배율 ldMul) */ const e = 1 + 3 * s, up = t => 1 - t ** e; return { 최상: up(.9), 상: up(.7) - up(.9), 중: up(.4) - up(.7), 하: 1 - up(.4) }; };
export const ldGrade = q => (q >= .9 ? ['최상', '#d4a017'] : q >= .7 ? ['상', '#8e44ad'] : q >= .4 ? ['중', '#2e86c1'] : ['하', '#7f8c8d']);
// 미식 스펙 효과 (최대치 GM_MAX). game-rules.js statFx · pureFx가 더함
// 2026-11-30 지시서 32 (P1, 운영자 결정 대기): 미식 스펙 연착륙 비교용 — LD_FX.soft = { 효과: C } 이면 적용값 = C × (1 − e^(−원시값/C)). 원시값(life.gm)은 그대로 쌓고 적용값만 바꿈. null = 지금처럼 그대로 (선형)
//   안 B5 / B10: 공격 · 체력 · 방어 · 보스 · 골드 · 경험치 5% / 10% · 치명 2 / 4%p · 이동 3 / 6% · 물고기 · 작물 값 2 / 4% · 대박 .3 / .6%p
export const GM_SOFT = { B5: { atkP: 5, hpP: 5, defP: 5, bossP: 5, goldP: 5, expP: 5, critD: 8, spdP: 3, fishP: 2, farmP: 2, lucky: .3 }, B10: { atkP: 10, hpP: 10, defP: 10, bossP: 10, goldP: 10, expP: 10, critD: 16, spdP: 6, fishP: 4, farmP: 4, lucky: .6, lxAll: 10, fishSpd: 6, woodSpd: 6, mineSpd: 6, growSpd: 6, furnSpd: 6, accSpd: 6, cookSpd: 6, lootP: 10 } };
// LD_FX.soft = GM_SOFT.B10;   2026-12-02 사용자: 미식 스펙 상한 없앰 (쌓인 값 그대로 적용)   // 2026-11-30 지시서 33: B10 적용 (원시값 life.gm은 그대로, 적용만 C × (1 − e^(−raw/C)))
export const gmCap = k => LD_FX.soft?.[k] ?? null;   // 효과마다 다가가는 최대값 C
export const gmApply = (k, raw, soft = LD_FX.soft) => { const C = soft?.[k]; return C ? C * (1 - Math.exp(-raw / C)) : raw; };
export const gmFx = c => { const g0 = c?.life?.gm || {}, g = g0.crit > 0 ? { ...g0, critD: (g0.critD || 0) + g0.crit * GM_CRIT } : g0, o = {}; for (const k of GM_KEYS) if (g[k] > 0) o[k] = Math.round(gmApply(k, g[k]) * 1000) / 1000; if (c?.life?.gmt?.length) { const t = gmTmpSum(c); for (const k in t) o[k] = Math.round(((o[k] || 0) + t[k]) * 1000) / 1000; } return o; };   /* 2026-12-14 아직 안 옮긴 치명타 확률도 치명타 피해로 */
// 2026-12-14 예전 '치명타 확률' 옵션은 치명타 피해로 (값 × GM_CRIT). 가진 요리 · 쌓인 미식 스펙 모두 (gmCritFix = fixLife가 부름)
export const GM_CRIT = 4, gmNorm = ([k, v, q]) => (k === 'crit' ? ['critD', Math.round(v * GM_CRIT * 1000) / 1000, q] : [k, v, q]);
export function gmCritFix(l) { const g = l?.gm; if (g && g.crit > 0) { g.critD = Math.round(((g.critD || 0) + g.crit * GM_CRIT) * 1000) / 1000; delete g.crit; } else if (g && 'crit' in g) delete g.crit; if (Array.isArray(l?.ldi)) for (const x of l.ldi) if (Array.isArray(x?.o) && x.o.some(r => r?.[0] === 'crit')) x.o = x.o.map(gmNorm); }
// 2026-12-25 사용자: 미식 스펙 최대치 + 한계점 = 최대치의 절반. 한계점까지는 그대로, 넘는 몫은 5분의 1만 쌓이고 최대치에서 멈춤
//   2026-12-25 사용자: 최대치가 생기기 전에 이미 넘게 쌓은 값은 깎지 않고 그대로 적용 (gmAddOf가 0이라 더 오르지만 않음)
export const GM_MAX = { atkP: 70, bossP: 70, critD: 70, hpP: 70, defP: 70, spdP: 30, expP: 50, goldP: 50, lootP: 50,
  lxAll: 50, lucky: 5, fishSpd: 50, woodSpd: 50, mineSpd: 50, growSpd: 50, fishP: 30, farmP: 30, furnSpd: 50, accSpd: 50, cookSpd: 50 };
export const GM_LIMIT = Object.fromEntries(Object.entries(GM_MAX).map(([k, m]) => [k, m / 2]));
export const GM_OVER_K = 1 / 5;
export const gmAddOf = (k, b, v) => {   // 쌓인 값 b에 이번 v를 더할 때 실제로 늘어나는 양
  const L = GM_LIMIT[k], M = GM_MAX[k]; if (!M) return v; if (b >= M) return 0;
  const free = Math.min(v, Math.max(0, L - b));
  return Math.min(M - b, free + (v - free) * GM_OVER_K);
};
// 2026-12-25 사용자: 최대치를 채운 뒤 먹은 몫은 그 % 그대로(5분의 1 아님) 3일 동안만 적용 — life.gmt = [[효과, 값, 끝나는 시각]…] (최대치와 따로 더함). 같은 효과는 하나만: 새로 먹은 요리가 덮어씀 (수치 · 3일 모두 새로)
export const GM_TMP_MS = 3 * 86400e3;
export const gmTmp = (c, now = Date.now()) => (Array.isArray(c?.life?.gmt) ? c.life.gmt.filter(x => x[2] > now) : []);
export const gmTmpSum = (c, now = Date.now()) => { const o = {}; for (const [k, v] of gmTmp(c, now)) if (GOURMET[k]) o[k] = Math.round(((o[k] || 0) + v) * 1000) / 1000; return o; };
export const gmSpill = (k, b, v) => {   // 이번 v 가운데 최대치에 막혀 안 쓰인 원래 양
  const L = GM_LIMIT[k], M = GM_MAX[k]; if (!M) return 0; if (b >= M) return v;
  const free = Math.min(v, Math.max(0, L - b)), used = free + Math.min(v - free, (M - Math.max(b, L)) / GM_OVER_K); return Math.max(0, v - used);
};
export function gmEat(c, o, at = Date.now()) {   // 돌려주는 값: 영구로 쌓인 양 (tmp에 3일 효과로 간 양을 적음)
  const g = c.life.gm ||= {}, add = {}, tmp = {}; let T = gmTmp(c, at);
  for (const [k, v] of (o || []).map(gmNorm)) if (GOURMET[k]) {
    const b = g[k] || 0, nv = b + gmAddOf(k, b, v), sp = Math.round(gmSpill(k, b, v) * 1000) / 1000;
    if (nv > b) { g[k] = Math.round(nv * 1000) / 1000; add[k] = Math.round((nv - b) * 1000) / 1000; }
    if (sp > 0) { T = T.filter(x => x[0] !== k); T.push([k, sp, at + GM_TMP_MS]); tmp[k] = sp; }
  }
  if (T.length) c.life.gmt = T; else delete c.life.gmt;
  Object.defineProperty(add, 'tmp', { value: tmp }); return add;
}

const ADD = {
  // 2026-11-27 사용자: 일반 돌 → 🧱 벽돌 (공방 가공, 석재 3개). 집 단계 · 가구에 씀 (아래 FURN_BRICK · game-rules.js HOUSE_TIERS)
  materials: [
    { id: 'brick', n: '벽돌', type: '가공품', v: 100, phase: 1, src: '제작', img: 'item-brick.webp' },
  ],
  // 2026-12-14 빈ㅡ이 건의 · 사용자: 생활형 상위 장신구 (4 · 5단계). 그림은 사용자가 나중에 줌 → 그때까지 임시 그림(item-ring_world · item-neck_abyss = 에메랄드 반지 · 사파이어 목걸이 사본)
  accessories: [
    { id: 'ring_world', n: '세계수 반지', slot: 'ring', focus: 'life', min: 60, v: 176500, img: 'item-ring_world.webp' },
    { id: 'neck_abyss', n: '심해의 목걸이', slot: 'neck', focus: 'life', min: 80, v: 241000, img: 'item-neck_abyss.webp' },
  ],
  recipes: [
    { id: 'make_ring_world', n: '세계수 반지', fac: '세공소', phase: 1, in: { special_ingot: 6, special_plank: 10, cut_emerald: 2 }, fee: 20000, sec: 60, min: 60, w: { mine: .8, wood: .2 }, out: 'ring_world', qty: 1, type: '장신구', std: 176500 },
    { id: 'make_neck_abyss', n: '심해의 목걸이', fac: '세공소', phase: 1, in: { special_ingot: 8, cut_diamond: 1, pearl: 20, special_plank: 12 }, fee: 25000, sec: 60, min: 80, w: { mine: .8, wood: .2 }, out: 'neck_abyss', qty: 1, type: '장신구', std: 241000 },
    { id: 'make_brick', n: '벽돌', fac: '공방', phase: 1, in: { stone: 3 }, fee: 20, sec: 10, min: 0, w: { mine: 1 }, out: 'brick', qty: 1, type: '가공', std: 100 },
  ],
};
if (!LIFE_DATA._legend) {
  LIFE_DATA._legend = 1;
  for (const X of [SKY, SEA]) if (X) { ADD.materials = [...(ADD.materials || []), ...X.mats]; ADD.recipes = [...(ADD.recipes || []), ...X.recipes]; if (!LIFE_DATA.drops.some(d => d.field === X.drop.field)) LIFE_DATA.drops.push(X.drop); }
  for (const [k, list] of Object.entries(ADD)) for (const x of list) if (!LIFE_DATA[k].some(y => y.id === x.id)) LIFE_DATA[k].push(x);
  // 2026-11-27 가구 재료에 벽돌 (일반 돌을 가구에도): 화분 · 조각상은 석재 대신 벽돌, 수조 · 조명은 벽돌 받침
  const FURN_BRICK = { make_furn_planter: { plank: 3, brick: 8 }, make_furn_statue: { brick: 30, drop_canyon: 4 }, make_furn_aquarium: { plank: 10, cut_quartz: 2, brick: 4 }, make_furn_lamp: { ingot: 8, cut_quartz: 1, drop_factory: 1, brick: 4 } };
  for (const r of LIFE_DATA.recipes) if (FURN_BRICK[r.id]) r.in = FURN_BRICK[r.id];
}
