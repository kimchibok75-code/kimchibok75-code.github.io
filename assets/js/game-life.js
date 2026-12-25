// 생활 레벨 (2026-11-25 생활 대개편 1단계) — 화면(game.html)과 서버(game-worker)가 같이 씀
// 규칙 원본: 생활 대규모 업데이트/개발패키지 V1.1/02_상세규칙_및_밸런스.txt [1]
// - 낚시 · 벌목 · 채광 · 농사 각각 Lv.0~100, 합계(통합 생활 레벨) 0~400. 전투 경험치와 완전히 따로
// - 한 번에 주는 기본 경험치: 낚시 성공 1 · 수확한 두둑 .8 · 벌목 2 · 채광 3 (game-rules.js LIFE_XP_EACH). 대박 · 실패 · 알바 · 판매 · 파종은 없음
// - 분야마다 1시간 기본 경험치 상한 1,200: 토큰 통 (최대 1,200, 3초에 1개씩 참, 새 캐릭터는 가득). 넘친 기본 경험치만 깎이고 골드 · 재료는 그대로
// - 보너스는 상한을 지난 뒤 곱함: 예전 '범용 경험치' 효과(스킨 · 칭호 · 도감 · 장비 옵션 · 분수 버프 · 축복 · 황금기 · 마을 효과)는 그대로,
//   초보자 버프 · 이벤트 경험치 쿠폰은 생활에 안 들어감. 새 생활 전용 보너스(아직 없음)는 합쳐서 +50%까지
// - 예전 기록으로 한 번 쳐 줌 (lifeMigrate): 낚은 수 × 5 · 수확 × 8 · 벤 나무 × 2 · 캔 바위 × 3, 분야마다 Lv.50 누적 경험치까지
// 저장: c.life.lx = { v, s: 레벨 합계(랭킹용), t: 경험치 합계, xp: {fish, wood, mine, farm}, tk: {…} 남은 토큰 ×1000, at: {…} 토큰을 마지막으로 채운 시각, r: {…} 보너스 소수 나머지 ×1000, m: 소급 기록 }
import { LIFE_DATA } from './game-life-data.js';
import { gmFx } from './game-legend.js';   // 2026-12-01 미식 스펙 생활 능력치
import { XMAS } from './game-xmas.js';
import { petFx, petOwnFx, setSaverGatherSec, LIFE_ON, LIFE_XP_EACH, COUPONS, cpnLeft, titleFx, skinFx, dexFx, gearFx, buffFx, BUFFS, WISH_BLESS, FISH_BY, CROP_BY, accFx, furnFxC, foodFx, LURES, FIELDS, LV_CAP, eventNow } from './game-rules.js';

export { LIFE_ON, LIFE_XP_EACH };
// 2026-11-27 사용자: 제작 레벨 3개 더함 (🪑 가구 제작 · 💍 장신구 제작 · 🍳 요리) → 7개 × Lv.100 = 합계 700. 경험치는 완성품을 받을 때 (game-craft.js craftXp), 시간당 한도 없음
export const LIFE_GATHER = ['fish', 'wood', 'mine', 'farm'], CRAFT_SK = ['furn', 'acc', 'cook'];
export const LIFE_SK = [...LIFE_GATHER, ...CRAFT_SK];
export const LIFE_INFO = { fish: { n: '낚시', i: '🎣' }, wood: { n: '벌목', i: '🪓' }, mine: { n: '채광', i: '⛏️' }, farm: { n: '농사', i: '🌾' }, furn: { n: '가구 제작', i: '🪑' }, acc: { n: '장신구 제작', i: '💍' }, cook: { n: '요리', i: '🍳' } };
export const LIFE_MAX = 100, LIFE_SUM_MAX = 700;
export const LXP_NEXT = LIFE_DATA.xp.slice(0, LIFE_MAX).map((xp, lv) => {
  const factor = lv < 20 ? .4 : lv < 40 ? .6 : lv < 60 ? .8 : 1;
  return Math.max(1, Math.round(xp * factor));
});
export const LXP_TOTAL = LXP_NEXT.reduce((total, xp) => {
  total.push(total[total.length - 1] + xp);
  return total;
}, [0]);
export const LXP_MAX = LXP_TOTAL[LIFE_MAX];
export const LIFE_BUCKET = { on: false, max: 120, ms: 30000 };   /* 2026-12-01 사용자: 시간당 경험치 상한 없앰 (on: false) */   // 토큰 하나 = 기본 경험치 1, 30초에 하나 (1시간 120) — 2026-11-30 사용자: 경험치 1/10과 같이 (예전 1,200)
export const LIFE_RETRO = { v: 2, lv: 70 };             // 소급 버전 · 상한 레벨 (2026-11-25 GPT 결정: 50 → 70, v1(50)을 받은 계정은 차이만)
export const LIFE_BONUS_NEW_CAP = Infinity;             // 새 생활 전용 보너스 합계 상한 (%) — 2026-12-02 사용자: 상한 없앰 (예전 50, 요리 · 스킨 · 장신구 · 가구 · 미식 · 칭호가 합쳐서 50%까지라 음식이 안 붙는 일이 있었음)
// 통합 생활 레벨 칭호 (능력치 없음, 개발 지시서). 4단계부터 쓸 수 있게 이름만
export const LIFE_SUM_TITLES = [[100, '생활 전문가'], [200, '생활 장인'], [300, '생활 대가'], [400, '생활 명인'], [550, '생활 거장'], [700, '생활의 신']];

const M = 1000;   // 고정소수점 (정수로만 계산)
const clampXp = n => Math.max(0, Math.min(LXP_MAX, Math.floor(n)));
const savedXp = n => Number.isFinite(+n) ? Math.max(0, Math.floor(+n)) : 0;
export function lifeLv(xp) {   // 누적 경험치 → 레벨 (0~100)
  xp = clampXp(xp); let lo = 0, hi = LIFE_MAX;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (LXP_TOTAL[mid] <= xp) lo = mid; else hi = mid - 1; }
  return lo;
}
// 화면 표시용: 분야마다 { lv, xp(누적), cur(이번 레벨 안), need(다음 레벨까지 전체), max(100 도달) } + 합계
export function lifeState(c) {
  const X = c?.life?.lx?.xp || {}, out = { sum: 0 };
  for (const k of LIFE_SK) {
    const xp = clampXp(X[k] || 0), lv = lifeLv(xp);
    out[k] = { lv, xp, cur: xp - LXP_TOTAL[lv], need: LXP_NEXT[lv] || 0, max: lv >= LIFE_MAX };
    out.sum += lv;
  }
  return out;
}
export const lifeSum = c => lifeState(c).sum;
// 2026-12-13 사용자: 전용 채집 구역은 그 분야 생활 Lv.20부터 (작은 숲 = 벌목 · 바위 골짜기 = 채광 · 강바만 = 낚시 · 따듯밭 = 농사)
export const GATHER_AREA_LV = 20, GATHER_AREA_SK = { tree: 'wood', rock: 'mine', fish: 'fish', farm: 'farm' };
export const gatherAreaReq = (c, a) => { const sk = GATHER_AREA_SK[a?.kind] || 'wood', lv = lifeState(c)[sk]?.lv || 0; return { sk, lv, need: GATHER_AREA_LV, ok: lv >= GATHER_AREA_LV, n: LIFE_INFO[sk].n }; };
// 2026-12-13 사용자: 경매장 · 모험가 길드는 사냥 Lv.100 또는 통합 생활 레벨(분야 레벨 합) 100부터
export const PRO_GATE = { lv: 100, life: 100 };
export const proOk = c => (c?.lv | 0) >= PRO_GATE.lv || lifeSum(c) >= PRO_GATE.life;
export const proTxt = c => `사냥 Lv.${PRO_GATE.lv} 또는 통합 생활 레벨 ${PRO_GATE.life}부터 쓸 수 있어요 (지금 사냥 Lv.${c?.lv | 0} · 생활 ${lifeSum(c)})`;

// 생활 경험치 보너스 (%) — 출처별로 나눔 (2026-12-02 사용자: 머리 위 'XP 고정+기간제' · 생활 탭 효과 상세)
//   perm 고정 = 생활 도구 스킨 · 장신구 · 가구 · 미식 · 칭호 · 도감 / timed 기간제 = 분수 버프(경험치 · 무지개 · 황금기) · 분수의 축복 · 경험치 쿠폰 · 요리
//   2026-12-01 사용자: 칭호 · 스킨 · 도감 · 장비 · 마을 효과의 경험치(expP)는 '사냥 경험치'만 → 생활엔 안 붙음. 분수 · 쿠폰의 전체 경험치(expP)만 생활에도 붙음
export const LX_AK = { fish: 'lxFish', wood: 'lxWood', mine: 'lxMine', farm: 'lxFarm' };
export function lifeXpParts(c, now = Date.now(), k) {   // k: 분야 (fish · wood · mine · farm · furn · acc · cook) → 분야별 보너스도 더함
  const r2 = v => Math.round((+v || 0) * 100) / 100, ak = LX_AK[k], b = c.life?.buff;
  const F = lskFx(c), A = accFx(c), FU = furnFxC(c), FD = foodFx(c, now), D = ak ? dexFx(c) : {};
  const perm = { lsk: r2((k ? F[k] || 0 : 0) + F.all), acc: r2((A.lxAll || 0) + (ak ? A[ak] || 0 : 0)), furn: r2((FU.lxAll || 0) + (ak ? FU[ak] || 0 : 0)), gm: r2(gmFx(c).lxAll), title: r2((titleFx(c).lxAll || 0) + (titleFx(c).xpAll || 0)),   /* 전체 경험치 칭호도 생활에 */ dex: r2(ak ? D[ak] : 0), pet: r2((petFx(c, now).lxAll || 0) + (petOwnFx(c).lxAll || 0) + (petOwnFx(c).xpAll || 0)) };   /* 2026-12-13 펫 외형 보유 효과 (생활 경험치 · 전체 경험치)도 */
  const timed = { buff: r2(b && b.until > now && BUFFS[b.k] ? +(b.fx || BUFFS[b.k].fx)?.expP : 0), bless: r2(c.life?.wbl > now ? WISH_BLESS.fx.expP : 0), cpn: r2(cpnLeft(c, 'exp', now) > 0 ? COUPONS.exp.fx.expP : 0), food: r2((FD.lxAll || 0) + (ak ? FD[ak] || 0 : 0)), live: r2(c.gfx?.lxAll) };   // 2026-12-04 방송 보너스(마을 효과)도 생활 경험치에
  let P = Object.values(perm).reduce((a, v) => a + v, 0), T = Object.values(timed).reduce((a, v) => a + v, 0);
  const neu = P + timed.food, cap = Math.min(LIFE_BONUS_NEW_CAP, neu);   // 새 생활 보너스(요리 포함) 합계 상한 — 2026-12-02 사용자: 상한 없앰 (Infinity)
  if (cap < neu) { const q = cap / neu; P *= q; T = T - timed.food + timed.food * q; }
  if (c.gfx?.xm) { timed.xmas = r2((100 + P + T) * (XMAS.exp - 1)); T += timed.xmas; }   // 🎄 크리스마스 이벤트: 마지막에 ×2
  return { perm, timed, P: r2(P), T: r2(T) };
}
export function lifeXpBonus(c, now = Date.now(), k) { const p = lifeXpParts(c, now, k); return Math.round((p.P + p.T) * 100) / 100; }

const lxSum = x => { x.s = LIFE_SK.reduce((a, k) => a + lifeLv(x.xp[k]), 0); x.t = LIFE_SK.reduce((a, k) => a + x.xp[k], 0); };   // 랭킹용 (서버 SQL이 읽음)
function lxOf(c, now, fast = 1) {   // fast: 테스트 서버 5배속이면 토큰도 5배 빨리 참
  const L = c.life, x = L.lx && typeof L.lx === 'object' ? L.lx : (L.lx = {});
  x.v = 1; for (const f of ['xp', 'tk', 'at', 'r']) if (!x[f] || typeof x[f] !== 'object') x[f] = {};
  for (const k of LIFE_SK) {
    x.xp[k] = savedXp(x.xp[k]); x.r[k] = Math.max(0, Math.floor(x.r[k] || 0)) % M;
    if (!Number.isFinite(x.tk[k])) { x.tk[k] = LIFE_BUCKET.max * M; x.at[k] = now; }   // 새로: 통이 가득
    const dt = Math.max(0, now - (x.at[k] || now)), n = Math.floor(dt / LIFE_BUCKET.ms * M * fast);   // 채울 토큰 ×1000
    x.tk[k] = Math.min(LIFE_BUCKET.max * M, x.tk[k] + n); x.at[k] = x.tk[k] >= LIFE_BUCKET.max * M ? now : (x.at[k] || now) + Math.floor(n * LIFE_BUCKET.ms / M / fast);
  }
  return x;
}
// 기본 경험치 base(소수 가능)를 분야 k에 줌 → { k, base, cut(상한에 막힌 기본), got(실제 더한 경험치), up(오른 레벨), lv }
export function lifeGain(c, k, base, now = Date.now(), bonus, fast = 1) {
  if (!LIFE_ON || !LIFE_INFO[k] || !(base > 0)) return null;
  const x = lxOf(c, now, fast), want = Math.round(base * M), ok = LIFE_BUCKET.on ? Math.min(want, x.tk[k]) : want;   // 2026-11-30 사용자: 제작 분야도 시간당 한도 (예전엔 제작은 한도 없음)
  if (LIFE_BUCKET.on) x.tk[k] -= ok;
  const pt = bonus == null ? lifeXpParts(c, now, k) : { P: +bonus || 0, T: 0 }, B = pt.P + pt.T, lv0 = lifeLv(x.xp[k]);
  const r0 = x.r[k], milli = Math.floor(ok * (100 + B) / 100) + r0;
  const room = Math.max(0, LXP_MAX - x.xp[k]) * M, take = Math.min(milli, room);   // Lv.100 넘치는 경험치는 버림
  x.xp[k] += Math.floor(take / M); x.r[k] = take >= room ? 0 : take % M;
  if (x.xp[k] >= LXP_MAX && !x.t100?.[k]) (x.t100 ||= {})[k] = now;   // 2026-12-01 사용자: 분야별 랭킹 — Lv.100끼리는 먼저 도달한 사람이 위
  const lv = lifeLv(x.xp[k]); lxSum(x);
  // 2026-12-02 사용자: 머리 위 'XP a+t' — a = 기본 + 고정 효과, t = 기간제 효과 몫 (소수, Lv.100에서 막히면 그만큼 줄임)
  const q = milli > r0 ? Math.max(0, Math.min(1, (take - r0) / (milli - r0))) : 0, r3 = v => Math.round(v * 1000) / 1000;
  return { k, base: Math.round(base * 100) / 100, cut: Math.round((want - ok) / 10) / 100, got: Math.floor(take / M), up: lv - lv0, lv, a: r3(ok / M * (100 + pt.P) / 100 * q), t: r3(ok / M * pt.T / 100 * q), bp: Math.round(pt.P * 100) / 100, bt: Math.round(pt.T * 100) / 100 };
}
// 여러 분야를 한 번에 ({fish: 10, wood: 4} 같은 기본 경험치 묶음) → 결과 목록 (0인 분야는 뺌)
export function lifeGainAll(c, map, now = Date.now()) {
  if (!LIFE_ON || !map) return [];
  const out = [];
  for (const k of LIFE_SK) { const r = map[k] > 0 ? lifeGain(c, k, map[k], now) : null; if (r) out.push(r); }   // 보너스는 lifeGain이 출처별로 계산 (2026-12-02)
  return out;
}

// 예전 기록으로 한 번 쳐 주기 (계정마다 한 번, 버전 기록). fishCount = D1 fishing.count (없으면 null)
// 기준 (하나만 씀, 서로 더하지 않음): 낚시 fishing.count → 없으면 cnt.fish · 농사 cnt.crops · 벌목 cnt.trees → 없으면 ⌊cnt.wood/3⌋ · 채광 cnt.rocks → 없으면 ⌊cnt.stone/2⌋
export function lifeRetroPlan(c, fishCount) {
  const cn = c.life?.cnt || {}, n = v => (Number.isFinite(+v) && +v > 0 ? Math.floor(+v) : 0);
  const src = {
    fish: cn.cast !== undefined ? ['cnt.cast', n(cn.cast)] : fishCount != null ? ['fishing.count', n(fishCount)] : ['cnt.fish', n(cn.fish)],   // 2026-12-01 사용자: 낚시는 던진 횟수 (없는 예전 계정은 낚은 수)
    farm: ['cnt.crops', n(cn.crops)],
    wood: cn.trees !== undefined ? ['cnt.trees', n(cn.trees)] : ['cnt.wood/3', Math.floor(n(cn.wood) / 3)],
    mine: cn.rocks !== undefined ? ['cnt.rocks', n(cn.rocks)] : ['cnt.stone/2', Math.floor(n(cn.stone) / 2)],
  };
  return retroFromSrc(src);
}
// 기록(src = {분야: [기준 이름, 횟수]})으로 상한까지 계산 — v1 → v2 차이 계산에도 씀 (그때 기록한 횟수 그대로)
const RETRO_XP = { fish: .5, farm: .55, wood: .4, mine: .45 };   // 2026-12-02 소급은 예전 값 그대로 (벌목 · 채광 경험치를 1.5배로 올려도 소급은 안 바뀜)
export function retroFromSrc(src, capLv = LIFE_RETRO.lv) {
  const capXp = LXP_TOTAL[capLv], xp = {}, raw = {}, cut = {};
  for (const k of LIFE_GATHER) { raw[k] = Math.max(0, Math.floor(+src?.[k]?.[1] || 0)) * RETRO_XP[k]; xp[k] = Math.min(capXp, raw[k]); cut[k] = raw[k] - xp[k]; }
  return { src, raw, xp, cut, lv: Object.fromEntries(LIFE_GATHER.map(k => [k, lifeLv(xp[k])])) };
}
export function lifeMigrate(c, fishCount, now = Date.now()) {
  if (!LIFE_ON) return null;
  const x = lxOf(c, now); if (x.m?.v >= LIFE_RETRO.v) return null;   // 이미 했음 (다시 돌려도 안 더함)
  if (x.m?.v === 1 && x.m.src) {   // v1(Lv50)을 받은 계정: 그때 기록한 횟수로 Lv70까지 다시 계산 → 차이만 더함 (그 뒤에 직접 얻은 생활 경험치는 그대로)
    const P = retroFromSrc(x.m.src), add = {};
    for (const k of LIFE_GATHER) { add[k] = Math.max(0, P.xp[k] - Math.floor(+x.m.xp?.[k] || 0)); x.xp[k] = Math.max(x.xp[k], clampXp(x.xp[k] + add[k])); }
    lxSum(x); x.m = { v: LIFE_RETRO.v, at: now, src: x.m.src, xp: P.xp, cut: P.cut, add, prev: { v: 1, at: x.m.at, xp: x.m.xp }, clv: c.lv, cexp: c.exp };
    return { ...P, add, up: 1 };
  }
  const P = lifeRetroPlan(c, fishCount);
  for (const k of LIFE_GATHER) x.xp[k] = Math.max(x.xp[k], clampXp(P.xp[k]));   // 소급은 '더하기'가 아니라 그 값까지 채우기 (같은 계정에 두 번 들어가도 안 늘어남)
  lxSum(x); x.m = { v: LIFE_RETRO.v, at: now, src: P.src, xp: P.xp, cut: P.cut, clv: c.lv, cexp: c.exp };   // 감사 기록: 쓴 기준 · 원래 수 · 깎인 몫 · 그때 전투 레벨
  return P;
}

// 2026-11-27 제작 레벨 소급 (계정마다 한 번, x.cm): 지금까지 받은 가구 × 40 · 장신구 × 60 (분야마다 Lv.50 누적 경험치까지). 요리는 예전 기록이 가공품과 섞여 있어서 없음
export function craftRetro(c, now = Date.now()) {
  if (!LIFE_ON || !c?.life) return null; const x = lxOf(c, now); if (x.cm) return null;
  const cn = c.life.cnt || {}, cap = LXP_TOTAL[50], add = { furn: Math.min(cap, Math.floor(+cn.crF || 0) * 40), acc: Math.min(cap, Math.floor(+cn.crA || 0) * 60) };
  for (const k of ['furn', 'acc']) x.xp[k] = Math.max(x.xp[k], clampXp(add[k])); lxSum(x); x.cm = { at: now, add }; return add;
}
// ═════════ 2단계 (2026-11-25): 재료 · 희귀 나무/광맥 · 도끼/곡괭이 · 사냥 전리품 · 생활 도구 스킨 ═════════
// 규칙 원본: 02_상세규칙 [2][3][9], 표 03_materials · 04_nodes · 05_drops · 11_tools. 기능마다 끄기 (LIFE2)
export const LIFE2 = { nodes: true, pearl: true, tools: true, drops: true, skins: true, bld: true, craft: true, market: true, npcBuy: false, npcSell: false };   // craft: 4단계 제작 (주괴 등) · market: 경매장 · npcBuy/npcSell: NPC 구매·공급 (운영 끔, 개발 환경은 서버가 켬)
const on2 = k => LIFE_ON && LIFE2[k];

// ── 재료 (스택): c.life.mat = { id: 개수 }. 기존 목재 · 석재는 예전처럼 life.res (여기 안 넣음). 얻은 수 기록 cnt.mt_<id>
export const MATS = LIFE_DATA.materials.filter(m => m.phase === 1 && m.id !== 'wood' && m.id !== 'stone');
export const MAT_BY = Object.fromEntries(LIFE_DATA.materials.map(m => [m.id, m]));
// ═════════ 6단계 (2026-11-25 GPT 승인): 생활 경제 재설계 · 식재료 · 요리 ═════════
// 신규 재료 기준 가치 단계 (개발 환경 시험값, 운영 확정은 경제 데이터 분석 뒤). 단계는 시간당 기대 획득량(Lv.60 · 1단계 도구 기준, 04_nodes · 05_drops)과
// 사냥터 단계로 나눔: ≥20개/시간 초급 · 3~20 중급 · 0.5~3 상급 · 0.05~0.5 최상급 · 그 아래 전설. 사냥 전리품은 사냥터 단계, 보스 소재는 한 단계 위
// 목재 · 석재 · 물고기 · 작물(상점 판매가) · 식재료(물고기 · 작물 값에서 나옴)는 그대로. 가공품 · 장신구 · 가구 · 요리는 game-craft.js가 바뀐 재료 값으로 다시 계산 (배율 중복 없음)
export const ECON_V2 = true;
export const ECON_TIER = { t1: [2, '초급'], t2: [5, '중급'], t3: [10, '상급'], t4: [20, '최상급'], t5: [30, '전설'] };
export const ECON_OF = { copper: 't1', iron: 't1', sap: 't1', resin: 't1', fine_wood: 't1', fiber: 't2', pearl: 't2', quartz: 't2', silver: 't2', gold_ore: 't2', magic_wood: 't2',
  amethyst: 't3', ruby: 't3', sapphire: 't3', emerald: 't3', amber: 't3', mithril: 't3', gold_wood: 't3', diamond: 't4',
  drop_plain: 't1', drop_forest: 't1', drop_canyon: 't2', drop_factory: 't2', drop_mine: 't3', drop_swamp: 't3', drop_volcano: 't4', drop_snow: 't4', drop_clock: 't4', drop_library: 't4',
  boss_plain: 't2', boss_forest: 't2', boss_canyon: 't3', boss_factory: 't3', boss_mine: 't4', boss_swamp: 't4', boss_volcano: 't5', boss_snow: 't5', boss_clock: 't5', boss_library: 't5' };
// 시간당 기대 획득량 (보고서 · CSV용): 벌목 600회 · 채광 475회/시간 (15_gather_ev), 사냥 전리품 16개 · 보스 3개/시간 상한 (05_drops), 진주 · 섬유는 낚시 130번 · 수확 108번
export const ECON_RATE = { copper: 128, iron: 80, sap: 67, fine_wood: 57, resin: 26, quartz: 13.3, silver: 12.1, pearl: 3.9, fiber: 5.4, gold_ore: 4.8, magic_wood: 4.1, amber: 2.3, amethyst: 1.33, mithril: 1.05, ruby: .67, sapphire: .67, emerald: .67, gold_wood: .6, diamond: .3 };
for (const m of LIFE_DATA.materials) { m.v0 = m.v; const t = ECON_V2 && ECON_TIER[ECON_OF[m.id]]; if (t) m.v = m.v0 * t[0]; }
// 식재료 (phase 3): 일반 · 고급 생선살 · 채소 · 과일 · 곡물. 요리 10종도 재료 가방(life.mat)의 스택 아이템으로 (경매장 거래 가능)
export const LIFE6 = { cook: true };
export const INGS = LIFE_DATA.materials.filter(m => m.phase === 3);   // fish_common · fish_rare · vegetable · fruit · grain
for (const f of LIFE_DATA.food) MAT_BY[f.id] = { id: f.id, n: f.n, type: '요리', v: f.v, v0: f.v, phase: 3, img: f.img, food: 1 };
// 2026-11-25 7단계: 특수 미끼 · 특수 비료 4종 (소모품, 경매장 '소비품' 분류). 값 v는 game-craft.js가 카페 제작법 원가로 정함 (만들고 팔아서 이익 없음)
for (const [id, L] of Object.entries(LURES)) MAT_BY[id] = { id, n: L.n, type: '소모품', v: 0, v0: 0, phase: 3, img: `item-${id}.webp`, food: 1, lure: 1 };
// 손질 (카페): 물고기 · 작물 한 마리/포기 → 식재료 n개. 수율 = round(기본가 ÷ 식재료 값), 기본가가 식재료 값의 75% 아래면 손질 불가 (값 차이 ±33% 안)
// 물고기: 일반 → 일반 생선살, 희귀 · 전설 → 고급 생선살 / 작물: 이름으로 채소 · 과일 · 곡물. 전설은 기본 손질 대상이 아님 (따로 확인해야 함)
export const CROP_ING = { c1: 'vegetable', c2: 'vegetable', c3: 'vegetable', c4: 'vegetable', c5: 'vegetable', c6: 'vegetable', c7: 'grain', c8: 'grain', c9: 'vegetable', c10: 'vegetable', c11: 'vegetable', c12: 'vegetable',
  c13: 'vegetable', c14: 'vegetable', c15: 'grain', c16: 'vegetable', c17: 'vegetable', c18: 'vegetable', c19: 'fruit', c20: 'fruit', c21: 'fruit', c22: 'vegetable', c23: 'vegetable', c24: 'grain',
  c25: 'fruit', c26: 'fruit', c27: 'vegetable', c28: 'fruit', c29: 'fruit', c30: 'fruit', c31: 'vegetable', c32: 'vegetable', c33: 'vegetable', c34: 'vegetable',
  c35: 'vegetable', c36: 'fruit', c37: 'vegetable', c38: 'vegetable', c39: 'fruit', c40: 'fruit',
  c41: 'grain', c42: 'grain', c43: 'grain', c44: 'grain', c45: 'grain', c46: 'grain', c47: 'grain', c48: 'grain', c49: 'grain', c50: 'grain', c51: 'grain',
  c52: 'fruit', c53: 'fruit', c54: 'fruit', c55: 'fruit', c56: 'fruit', c57: 'fruit', c58: 'fruit', c59: 'fruit', c60: 'fruit', c61: 'vegetable', c62: 'grain' };   /* 2026-12-14 새 과일 6종 */   // 2026-12-01 새 곡물 11종
export const PREP_LEGEND_K = 1 / 7;   // 2026-12-01 사용자: 전설 물고기 · 작물 손질이 너무 많이 나옴 (은하 고래 62,500개) → 7분의 1
// 2026-12-02 사용자: 전설 손질은 100 ~ 250개 (가장 싼 전설 100 · 가장 비싼 전설 250, 그 사이는 값의 로그 비율)
export const PREP_LEGEND = { lo: 100, hi: 250 };
const LG_BASES = [...Object.values(FISH_BY), ...Object.values(CROP_BY)].filter(x => x.grade === 'legend').map(x => x.base), LG_MIN = Math.min(...LG_BASES), LG_MAX = Math.max(...LG_BASES);
const prepLegendN = base => Math.round(PREP_LEGEND.lo + (PREP_LEGEND.hi - PREP_LEGEND.lo) * Math.log(Math.max(1, base / LG_MIN)) / Math.log(Math.max(1.0001, LG_MAX / LG_MIN)));
const prepOf = (base, to, grade) => { if (grade === 'legend') return { to, n: prepLegendN(base), legend: true }; const v = MAT_BY[to]?.v || 1, r = base / v; return { to, n: Math.max(1, Math.round(r)), legend: grade === 'legend' }; };   // 2026-12-04 사용자: 소수점 없이 · 최소 1개 (예전엔 0.01개 단위)   // 2026-11-27 사용자: 작은 물고기 · 작물도 손질 → 값만큼 조금 (1개 아래는 조각으로 쌓임, 서버 life.prepR)
export const PREP_NO = new Set(['f15']);   // 2026-12-02 사용자: 낡은 장화는 손질 안 됨
export const PREP_FISH = Object.fromEntries(Object.values(FISH_BY).filter(f => !PREP_NO.has(f.id)).map(f => [f.id, prepOf(f.base, f.grade === 'normal' ? 'fish_common' : 'fish_rare', f.grade)]));
export const PREP_CROP = Object.fromEntries(Object.values(CROP_BY).map(x => [x.id, prepOf(x.base, CROP_ING[x.id] || 'vegetable', x.grade)]));
export const prepOfItem = (kind, id) => (kind === 'fish' ? PREP_FISH : PREP_CROP)[id] || null;
export const MAT_KIND_CAP = [[0, 100], [50, 150], [150, 200]];   // 통합 생활 레벨에 따라 가질 수 있는 재료 종류 수 (02 [1])
export const matKindCap = c => MAT_KIND_CAP.reduce((a, [lv, n]) => (lifeSum(c) >= lv ? n : a), 100);
// ── 2026-12-24 사용자: 가방 소모품 쿠폰 · 뽑기권도 경매장 · 길드에서 거래. 저장 칸은 그대로(life.twi · mzt · pet.st) 두고 재료처럼 세고(tkQty) 더하고 빼기(tkAdd)만 이어 줌
//    v = 참고용 기준 가치. 펫 외형 선택권은 펫샵을 열 때 받는 첫 장(아직 펫이 없으면)은 못 팜. 탑 선택권 · 칭호 선택권은 거래 안 됨
export const TICKETS = Object.fromEntries([['tk_x2e', '경험치 2배 쿠폰 (1시간)', 'ev-cexp2', 2e6, 'twi', 'x2e'], ['tk_x2g', '골드 2배 쿠폰 (1시간)', 'ev-cgold2', 2e6, 'twi', 'x2g'],
  ['tk_c1e', '경험치 1.5배 쿠폰 (30분)', 'ev-cexp', 5e5, 'twi', 'c1e'], ['tk_c1g', '골드 1.5배 쿠폰 (30분)', 'ev-cgold', 5e5, 'twi', 'c1g'],
  ['tk_lbox', '랜덤 전리품 상자 뽑기권', 'ev-lbox', 5e5, 'mzt', 'lbox'], ['tk_pbox', '랜덤 가공품 상자 뽑기권', 'ev-pbox', 5e5, 'mzt', 'pbox'], ['tk_lgfish', '랜덤 전설 물고기 뽑기권', 'ev-lgfish', 4e6, 'mzt', 'lgfish'], ['tk_lgcrop', '랜덤 전설 작물 뽑기권', 'ev-lgcrop', 4e6, 'mzt', 'lgcrop'],
  ['tk_pst', '펫 외형 선택권', 'ic-pet_st', 15e6, 'pet', 'st']].map(([id, n, img, v, box, k]) => [id, { id, n, img, v, box, k }]));
for (const t of Object.values(TICKETS)) MAT_BY[t.id] = { id: t.id, n: t.n, type: '소모품', v: t.v, v0: t.v, phase: 3, img: `cs-${t.img}.webp`, tk: 1 };
const int0 = x => Math.max(0, Math.floor(+x || 0));
export function tkQty(L, id) { const t = TICKETS[id]; if (!t || !L) return 0; if (t.box !== 'pet') return int0(L[t.box]?.[t.k]); return Math.max(0, int0(L.pet?.st) + int0(L.petG?.st) - (L.pet && !L.pet.has?.length ? 1 : 0)); }
export function tkAdd(L, id, n) {   // n은 음수도 (팔기 · 납품). 모자라면 false
  const t = TICKETS[id]; n = Math.trunc(n); if (!t || !L || !n || (n < 0 && tkQty(L, id) < -n)) return false;
  if (t.box !== 'pet') { L[t.box] = { ...(L[t.box] || {}), [t.k]: int0(L[t.box]?.[t.k]) + n }; return true; }
  if (n > 0) { const P = L.pet || (L.petG ||= {}); P.st = int0(P.st) + n; return true; }
  const g = Math.min(-n, int0(L.petG?.st)); if (g) L.petG.st -= g; if (-n - g) L.pet.st = int0(L.pet.st) - (-n - g); return true;
}
export const matTake = (c, id, n) => { if (TICKETS[id]) return tkAdd(c.life, id, -n); if (matQty(c, id) < n) return false; c.life.mat[id] -= n; return true; };
export const matQty = (c, id) => (TICKETS[id] ? tkQty(c?.life, id) : Math.max(0, Math.floor(c?.life?.mat?.[id] || 0)));
// 넣기: 종류 칸이 모자라면 넘친 몫은 life.matOver(보관함)에 → 잃지 않음 (지금 재료 종류는 59개라 실제로는 안 넘침)
export function matAdd(c, id, n = 1) {
  if (!MAT_BY[id] || !(n > 0)) return 0; n = Math.floor(n);
  if (TICKETS[id]) { if (!tkAdd(c.life, id, n)) return 0; const cn = c.life.cnt ||= {}; cn['mt_' + id] = (cn['mt_' + id] || 0) + n; return n; }
  const L = c.life, M = L.mat && typeof L.mat === 'object' ? L.mat : (L.mat = {});
  if (!M[id] && Object.keys(M).filter(k => M[k] > 0).length >= matKindCap(c)) { const O = L.matOver ||= {}; O[id] = (O[id] || 0) + n; return 0; }
  M[id] = (M[id] || 0) + n; const cn = L.cnt || (L.cnt = {}); cn['mt_' + id] = (cn['mt_' + id] || 0) + n;
  return n;
}

// ── 결정적 난수 (서버가 정하고 화면도 같은 값을 계산: 노드 종류)
export function hash32(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export const rand01 = s => { let t = hash32(s) + 0x6D2B79F5; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// ── 도끼 · 곡괭이 (life.tool = { axe: 0~9, pick: 0~9 }, 0 = 1단계 기본). 속도는 채집 진행 시간에만, 희귀 가중치는 노드 종류에만
export const TOOLS = LIFE_DATA.tools;   // [{tier, min(필요 분야 레벨), gold, mat, qty, spd %, rare %}]
// 2026-11-27 사용자: 도끼 · 곡괭이 10단계 = 약 10억 골드, 재료도 많이 · 여러 종류 (mats). 단계마다 약 3.7배
const TOOL_COST = { 2: [30000, { wood: 300 }], 3: [100000, { wood: 800, plank: 50 }], 4: [350000, { ingot: 40, plank: 100 }], 5: [1300000, { ingot: 100, fine_plank: 20 }],
  6: [5000000, { ingot: 200, fine_plank: 50, brick: 100 }], 7: [19000000, { fine_ingot: 60, fine_plank: 100, brick: 200 }], 8: [70000000, { fine_ingot: 150, special_plank: 30, brick: 400 }],
  9: [270000000, { special_ingot: 40, special_plank: 80, brick: 600 }], 10: [1000000000, { special_ingot: 100, special_plank: 150, cut_diamond: 10, brick: 1000 }] };
for (const t of TOOLS) { const C = TOOL_COST[t.tier]; if (C) { t.gold = C[0]; t.mats = C[1]; [t.mat, t.qty] = Object.entries(C[1])[0]; } }   // (예전 공용 값, 아래 TOOL_COST_K가 도구마다 덮음)
// 2026-12-01 사용자: 9→10단계 골드 1억 (도끼 · 곡괭이, 재료와 다른 단계는 그대로)
// 2026-11-30 지시서 33: 도구마다 따로 · 단계 비용 = '늘어난 시간당 재료 가치(기준가)' × 목표 회수 150h(2단계) → 500h(10단계). 예전 값이 이미 그 안이면 그대로 (도끼 2~4 · 곡괭이 2~5). 속도 · 희귀 · 전설 노드 확률은 그대로. 계산 plan/경제검증/G_최종/g1_도구가격.mjs
export const TOOL_COST_K = {"axe":{"2":[30000,{"wood":300}],"3":[100000,{"wood":800,"plank":50}],"4":[350000,{"ingot":40,"plank":100}],"5":[410000,{"fine_plank":85,"ingot":195}],"6":[470000,{"fine_plank":65,"ingot":149,"brick":1046}],"7":[530000,{"fine_plank":111,"fine_ingot":59}],"8":[590000,{"special_plank":35,"fine_ingot":66}],"9":[650000,{"special_plank":38,"special_ingot":10}],"10":[100000000,{"special_plank":28,"special_ingot":7,"cut_diamond":6}]},"pick":{"2":[30000,{"wood":300}],"3":[100000,{"wood":800,"plank":50}],"4":[350000,{"ingot":40,"plank":100}],"5":[1300000,{"ingot":100,"fine_plank":20}],"6":[1500000,{"brick":3304,"ingot":472,"fine_plank":207}],"7":[1700000,{"brick":3731,"fine_ingot":124,"fine_plank":233}],"8":[1900000,{"brick":4155,"fine_ingot":138,"special_plank":73}],"9":[2100000,{"brick":4574,"special_ingot":21,"special_plank":80}],"10":[100000000,{"brick":3743,"special_ingot":17,"special_plank":66,"cut_diamond":15}]}};
export const toolCostOf = (k, tier) => { const C = TOOL_COST_K[k]?.[tier]; return C ? { gold: C[0], mats: C[1] } : null; };
export const toolsOf = k => TOOLS.map(t => { const C = toolCostOf(k, t.tier); return C ? { ...t, ...C, mat: Object.keys(C.mats)[0], qty: Object.values(C.mats)[0] } : t; });   // 도구 종류별 단계표 (화면 · 서버 같이)
export const toolMats = t => t.mats || (t.qty ? { [t.mat]: t.qty } : {});
export const toolMatTxt = (t, sep = ' + ') => Object.entries(toolMats(t)).map(([id, q]) => `${MAT_BY[id]?.n || (id === 'wood' ? '목재' : id === 'stone' ? '석재' : id)} ${q.toLocaleString()}`).join(sep);
export const TOOL_KIND = { axe: { n: '도끼', i: '🪓', sk: 'wood', node: 'tree' }, pick: { n: '곡괭이', i: '⛏️', sk: 'mine', node: 'rock' } };
export const toolTier = (c, k) => (on2('tools') ? Math.max(0, Math.min(TOOLS.length - 1, Math.floor(c?.life?.tool?.[k] || 0))) : 0);
export const toolOf = (c, k) => TOOLS[toolTier(c, k)];
export const toolSpd = (c, k) => toolOf(c, k).spd;    // %: 채집 시간 = 기본 ÷ (1 + spd/100)
export const toolRare = (c, k) => toolOf(c, k).rare;  // %: 희귀 노드 가중치 상대 곱
export const gatherSec = (c, nodeK, base) => base / (1 + (toolSpd(c, nodeK === 'tree' ? 'axe' : 'pick') + (accFx(c)[nodeK === 'tree' ? 'woodSpd' : 'mineSpd'] || 0) + (titleFx(c)[nodeK === 'tree' ? 'woodSpd' : 'mineSpd'] || 0) + (skinFx(c)[nodeK === 'tree' ? 'woodSpd' : 'mineSpd'] || 0) + (FF => (FF.gatherSpdF || 0) + (FF[nodeK === 'tree' ? 'woodSpd' : 'mineSpd'] || 0))(furnFxC(c)) + (gmFx(c)[nodeK === 'tree' ? 'woodSpd' : 'mineSpd'] || 0) + (petFx(c)[nodeK === 'tree' ? 'woodSpd' : 'mineSpd'] || 0)) / 100);   /* 2026-12-04 펫 */   /* 2026-12-01 미식 스펙 벌목 · 채광 속도 */   // 가구 채집 속도 (가구 상한 5%)   // 2026-11-25 장신구 채집 속도 (장신구 상한 10%, 도구와 따로)
setSaverGatherSec(gatherSec);   // 2026-12-02 화면 보호기도 같은 채집 시간 (game-rules saverSpeed)
const haveMat = (c, id) => (id === 'wood' || id === 'stone' ? Math.floor(c.life?.res?.[id] || 0) : matQty(c, id));
// 다음 단계 조건: {next, need: [[이름, 있음, 필요, ok]…], ok} / 최고 단계면 {max: true}
export function toolNext(c, k) {
  const i = toolTier(c, k), nx = toolsOf(k)[i + 1]; if (!nx) return { max: true };
  const lv = lifeState(c)[TOOL_KIND[k].sk].lv, m = MAT_BY[nx.mat], lock = toolLocked(nx);
  const need = [['레벨', lv, nx.min, lv >= nx.min], ['골드', Math.floor(c.gold || 0), nx.gold, (c.gold || 0) >= nx.gold]];
  for (const [id, q] of Object.entries(toolMats(nx))) need.push([MAT_BY[id]?.n || (id === 'wood' ? '목재' : id), haveMat(c, id), q, haveMat(c, id) >= q]);
  return { next: nx, need, lock, ok: !lock && need.every(x => x[3]) };
}
// 제작으로만 만드는 재료(가공품)가 필요한 단계는 4단계 제작이 열릴 때까지 잠금 (보여 주기는 함, GPT 결정)
export const toolLocked = t => !LIFE2.craft && Object.keys(toolMats(t)).some(id => MAT_BY[id]?.type === '가공품') ? '제작 업데이트 후 열려요 (재료를 공방 · 세공소에서 만들 수 있게 되면)' : '';
export function toolPay(c, nx) {   // 서버: 재료 빼기 (골드는 서버의 spend가 뺌)
  for (const [id, q] of Object.entries(toolMats(nx))) { if (id === 'wood' || id === 'stone') c.life.res[id] -= q; else c.life.mat[id] -= q; }
}

// ── 희귀 나무 · 광맥 (04_nodes): 노드마다 '캔 횟수'(life.ncy[번호])로 종류가 정해짐 → 다시 접속하거나 맵을 오가도 안 바뀜
export const GATHER_DAILY_MS = 6 * 3600e3;
// 2026-12-14 보상 (제보: 창을 내리면 채집 구역 자동 진행이 거의 멈췄음, 12-03 ~ 12-14): 정한 한국 날짜 동안 모든 구역 하루 이용 시간 +ms. ms 0이면 꺼짐 (화면 이벤트 탭도 이 값을 씀)
export const GA_BONUS = { ms: 2 * 3600e3, from: '2026-12-15', to: '2026-12-21' };
export const NODE_KINDS = { tree: LIFE_DATA.nodes.filter(n => n.skill === 'wood'), rock: LIFE_DATA.nodes.filter(n => n.skill === 'mine') };
NODE_KINDS.tree.find(n => n.k === 'normal').extra.sap = .18;   // 2026-12-25 사용자: 수액 12% → 18% (하루 얻는 양 1.28만 < 쓰는 양 1.37만, 시세 5만 골드)
export const NODE_NAME = { tree: { normal: '나무', fine: '고급 나무', magic: '마력 나무', legend: '황금 나무' }, rock: { normal: '바위', metal: '금속 광맥', crystal: '수정 광맥', legend: '전설 광맥' } };
// 지금 내 레벨 · 도구로 나올 확률 (미해금 종류 몫은 일반으로, 희귀 가중치는 일반 외 종류에 곱한 뒤 정규화)
let windSecond = -1, windFactor = 1;
export function gatherWind(at) {
  const second = Math.floor(at / 1000);
  if (second !== windSecond) {
    windSecond = second;
    windFactor = eventNow(at)?.k === 'wind' ? 1.5 : 1;
  }
  return windFactor;
}
export function nodeOdds(nodeK, lv, rare = 0, factorMul = 1) {
  const w = {};
  for (const n of NODE_KINDS[nodeK]) { const k = n.min <= lv ? n.k : 'normal'; w[k] = (w[k] || 0) + n.p * (n.k !== 'normal' && n.min <= lv ? 1 + rare / 100 : 1); }
  const sum = Object.values(w).reduce((a, b) => a + b, 0); for (const k in w) w[k] /= sum;
  const better = 1 - w.normal;
  const factor = better > 0 ? Math.min(factorMul, 1 / better) : 1;
  for (const k in w) if (k !== 'normal') w[k] *= factor;
  w.normal = 1 - better * factor;
  return w;
}
export function pickOdds(w, r) { let a = 0; for (const [k, p] of Object.entries(w)) { a += p; if (r < a) return k; } return Object.keys(w).at(-1); }
export const nodeRareW = (c, nodeK) => Math.min(50, toolRare(c, nodeK === 'tree' ? 'axe' : 'pick') + (accFx(c).rareW || 0));   // 2026-12-09 화면 보호기도 같은 값
export function nodeKind(c, uid, node, wind = gatherWind(Date.now())) {   // node = game-map NODES의 하나 {i, k: tree|rock}
  if (!on2('nodes')) return 'normal';
  const sk = node.k === 'tree' ? 'wood' : 'mine', lv = lifeState(c)[sk].lv, cy = Math.floor(c?.life?.ncy?.[node.i] || 0);
  return pickOdds(nodeOdds(node.k, lv, nodeRareW(c, node.k), wind * (node.rareMul || 1) * nodeBuf(c)), rand01(`${uid}|n${node.i}|${cy}`));   // 2026-11-25 장신구 희귀 가중치 (도구와 합쳐 +50%까지)
}
export const nodeBuf = c => (1 + (buffFx(c || {}).nodeRare || 0) / 100) * (1 + (petFx(c || {}).nodeRare || 0) / 100) * (c?.gfx?.xm ? XMAS.node : 1);   // 2026-12-13 펫 능력 고급 채집물 확률
// 2026-12-09 사용자: 🍀 대박이면 자원 두 배에 더해 고급 채집물 하나를 꼭 (그 노드에서 나올 수 있는 추가 재료 중 원래 확률 비율대로). 낚시 = 진주 · 농사 = 식물 섬유
export function luckyRare(c, nodeK, kind = 'normal', rnd = Math.random) {
  if (!on2(nodeK === 'fish' || nodeK === 'farm' ? 'pearl' : 'nodes')) return null;
  if (nodeK === 'fish') return matAdd(c, 'pearl', 1) ? 'pearl' : null;
  if (nodeK === 'farm') return matAdd(c, 'fiber', 1) ? 'fiber' : null;
  const ex = Object.entries(nodeDef(nodeK, kind).extra || {}), sum = ex.reduce((a, [, p]) => a + p, 0); if (!sum) return null;
  let r = rnd() * sum; for (const [id, p] of ex) { if ((r -= p) < 0) return matAdd(c, id, 1) ? id : null; }
  return matAdd(c, ex.at(-1)[0], 1) ? ex.at(-1)[0] : null;
}   // 2026-12-08 사용자: 분수 '고급 채집물 버프' · 황금기 ×1.5
const nodeDef = (nodeK, kind) => NODE_KINDS[nodeK].find(n => n.k === kind) || NODE_KINDS[nodeK][0];
// 추가 재료 (기본 자원과 따로, 한 번에 최대 1개, 대박 · 채집량 효과 없음)
export function rollExtra(nodeK, kind, r, extraMul = 1) {
  const mul = kind === 'normal' ? extraMul : 1;
  let a = 0;
  for (const [id, p] of Object.entries(nodeDef(nodeK, kind).extra)) {
    a += p * mul;
    if (r < a) return id;
  }
  return null;
}
export function gatherAreaBonusText(area) {
  if (area.kind === 'fish') return `강 · 바다 물고기 모두 · 낚는 물고기는 모두 그림자 물고기 · 전설 물고기 확률 ${area.legendMul}배`;   // 2026-12-07
  if (area.kind === 'farm') return `밭 16칸 · 전설 작물 확률 ${area.legendMul}배 · 자라는 시간은 텃밭과 같아요`;
  const node = area.kind === 'tree' ? '\uC77C\uBC18 \uB098\uBB34' : '\uC77C\uBC18 \uBC14\uC704';
  const rare = area.kind === 'tree' ? '\uACE0\uAE09 \uB098\uBB34' : '\uACE0\uAE09 \uAD11\uB9E5';
  return `${rare} 등장 확률 ${area.rareMul}배 · ${node} 추가 재료 획득 확률 ${area.extraMul}배`;
}
export function gatherRare(c, uid, node, rnd = Math.random, at = Date.now()) {
  if (!on2('nodes')) return { kind: 'normal', extra: null };
  const kind = nodeKind(c, uid, node, gatherWind(at)), ex = rollExtra(node.k, kind, rnd(), node.extraMul), L = c.life, Y = L.ncy && typeof L.ncy === 'object' ? L.ncy : (L.ncy = {});
  Y[node.i] = Math.floor(Y[node.i] || 0) + 1;
  const ok = ex && matAdd(c, ex, 1) ? ex : null;
  if (kind !== 'normal') { const cn = L.cnt || (L.cnt = {}); cn['nk_' + node.k + '_' + kind] = (cn['nk_' + node.k + '_' + kind] || 0) + 1; }
  return { kind, extra: ok };
}
// ── 진주 · 식물 섬유 (02 [2]): 낚시 성공 한 번 3% 진주, 수확한 두둑마다 5% 섬유. 대박 추가분은 안 굴림
export const PEARL = { fish: .03, crop: .4 };   // 2026-12-04 사용자: 식물 섬유 5% → 40%
export const rollPearl = (c, rnd = Math.random) => (on2('pearl') && rnd() < PEARL.fish && matAdd(c, 'pearl', 1) ? 'pearl' : null);
export function rollFiber(c, n, rnd = Math.random) { let k = 0; if (on2('pearl')) for (let i = 0; i < n; i++) if (rnd() < PEARL.crop && matAdd(c, 'fiber', 1)) k++; return k; }
// 화면 보호기: 승인된 행동 횟수마다 같은 확률 (특정 노드가 없어서 종류도 그 자리에서 굴림)
export function saverRare(c, { trees = 0, rocks = 0, fish = 0, crops = 0 }, rnd = Math.random, lk = 0) {   // lk = 대박 확률 % (2026-12-09: 대박마다 고급 채집물 하나)
  const got = {}, put = id => { if (id && matAdd(c, id, 1)) got[id] = (got[id] || 0) + 1; };
  const lsk = []; for (const [w, n] of [['wood', trees], ['mine', rocks], ['fish', fish], ['farm', crops]]) for (let i = 0; i < n; i++) lsk.push(...lskRoll(c, w, rnd));   // 생활 도구 스킨 (승인된 행동 횟수마다)
  if (lsk.length) got._lsk = lsk;
  const one = (nodeK, n) => { if (!on2('nodes')) return; const sk = nodeK === 'tree' ? 'wood' : 'mine', w = nodeOdds(nodeK, lifeState(c)[sk].lv, nodeRareW(c, nodeK), gatherWind(Date.now()) * nodeBuf(c));
    for (let i = 0; i < n; i++) { const kd = pickOdds(w, rnd()), ex = rollExtra(nodeK, kd, rnd()); put(ex); if (lk && rnd() * 100 < lk) { put(ex); /* 2026-12-14 대박이면 고급 채집물도 두 배 */ const id = luckyRare(c, nodeK, kd, rnd); if (id) got[id] = (got[id] || 0) + 1; } } };
  one('tree', trees); one('rock', rocks);
  if (on2('pearl')) { for (let i = 0; i < fish; i++) { if (rnd() < PEARL.fish) put('pearl'); if (lk && rnd() * 100 < lk) put('pearl'); } for (let i = 0; i < crops; i++) { if (rnd() < PEARL.crop) put('fiber'); if (lk && rnd() * 100 < lk) put('fiber'); } }
  return got;
}

// ── 사냥 전리품 (05_drops): 일반 = 화면을 켜고 실제로 몬스터를 잡은 사냥 시간 180초마다 80%, 모든 사냥터 합쳐 1시간 20개까지
//    보스 = 서버가 인정한 보스 처치마다 20%, 1시간 3개까지. 저장 life.ldrop = { acc: 쌓인 초, n: [최근 일반 시각…], b: [최근 보스 시각…] }
export const DROPS = Object.fromEntries(LIFE_DATA.drops.map(d => [d.field, d]));
// 2026-11-26 사용자: 전리품 기회는 '몬스터를 잡는 시간' 50~70초마다 (매번 무작위, 자연스럽게) · 확률은 화면에 안 보임. 한 번 확률 = 원래 180초 확률 × (60 ÷ 180) → 1시간 기대 개수는 예전과 같음 (상한도 그대로)
export const DROP_TICK = { min: 50, max: 70 };
export const dropP = D => D.pN * ((DROP_TICK.min + DROP_TICK.max) / 2) / D.roll;
// 2026-12-02 사용자: 일반 전리품도 몬스터마다 확률 (예전: 잡은 시간 50~70초마다). 운영 기준 보통 분당 85마리 × 0.3% ≈ 1시간 15개 (예전 16개와 비슷), 많이 잡을수록 더 나옴
// 2026-12-02 사용자: 🎁 랜덤 전리품 상자 (이벤트 상점, 코인 10개) — 사냥터 전리품 한 종류 × 10개. 일반 전리품 85% · 보스 전리품 15% (종류는 고르게)
export const LOOT_BOX = { n: 10, boss: .15 };
export const lootBoxList = () => ({ normal: Object.values(DROPS).map(d => d.normal), boss: Object.values(DROPS).map(d => d.boss) });
export function lootBoxRoll(rnd = Math.random) { const L = lootBoxList(), b = rnd() < LOOT_BOX.boss, A = b ? L.boss : L.normal; return { k: A[Math.floor(rnd() * A.length) % A.length], n: LOOT_BOX.n, boss: b ? 1 : 0 }; }
// 📦 2026-12-08 사용자: 랜덤 가공품 상자 (이벤트 상점, 코인 10개) — 공방 · 세공소 가공품 한 종류 (확률표 임시)
//   등급 흔함 45 · 보통 35 · 희귀 15 · 전설 5%. 같은 등급 안은 고르게(전설만 특수 주괴 3 · 다이아 2). 개수 = 쓰는 양 · 귀한 정도로 정함 (흔한 것은 많이, 귀한 것은 1~2개)
export const PROC_BOX = { cost: 10, list: [
  // [재료 id, 등급, 확률 %, 최소, 최대]
  ['plank', 'c', 15, 200, 400], ['brick', 'c', 15, 150, 300], ['ingot', 'c', 15, 15, 30],
  ['fine_plank', 'n', 7, 8, 15], ['leather', 'n', 7, 4, 8], ['cloth', 'n', 7, 4, 8], ['cut_quartz', 'n', 7, 6, 12], ['fine_ingot', 'n', 7, 3, 6],
  ['special_plank', 'r', 2.5, 2, 4], ['cut_amber', 'r', 2.5, 2, 4], ['cut_amethyst', 'r', 2.5, 2, 3], ['cut_ruby', 'r', 2.5, 1, 2], ['cut_sapphire', 'r', 2.5, 1, 2], ['cut_emerald', 'r', 2.5, 1, 2],
  ['special_ingot', 'l', 3, 1, 1], ['cut_diamond', 'l', 2, 1, 1]] };
export const PROC_GRADE = { c: ['흔함', '#8a8f98'], n: ['보통', '#3d8f55'], r: ['희귀', '#3b6fd6'], l: ['전설', '#d08a12'] };
export function procBoxRoll(rnd = Math.random) {
  const L = PROC_BOX.list, tot = L.reduce((a, x) => a + x[2], 0); let y = rnd() * tot, o = L[L.length - 1];
  for (const x of L) { if ((y -= x[2]) < 0) { o = x; break; } }
  return { k: o[0], g: o[1], n: o[3] + Math.floor(rnd() * (o[4] - o[3] + 1)) };
}
export const DROP_KILL = { p: .003, pB: .5 };
// 사냥 시작 시각과 몬스터 종류별 처치 순서로 드롭을 결정한다.
export function dropHash(seed, key, i) {
  let h = (Math.floor(+seed || 0) % 4294967296) >>> 0 ^ 0x9e3779b9; const s = `${key}:${i}`;
  for (let j = 0; j < s.length; j++) { h = Math.imul(h ^ s.charCodeAt(j), 0x85ebca6b) >>> 0; h ^= h >>> 13; }
  h = Math.imul(h, 0xc2b2ae35) >>> 0; h ^= h >>> 16; return (h >>> 0) / 4294967296;
}
export function killDropOf(fieldId, k, boss, i, seed, mul = 1, loot = 0) {   // 그 한 마리가 떨어뜨리는 것 (없으면 null)
  const D = DROPS[fieldId]; if (!on2('drops') || !D) return null;
  const p = Math.min(1, (boss ? DROP_KILL.pB : DROP_KILL.p) * (mul || 1) * (1 + Math.max(0, +loot || 0) / 100));
  return dropHash(seed, (boss ? 'B' : '') + k, i) < p ? (boss ? D.boss : D.normal) : null;
}
export function killDrops(c, h, KK, BB, fieldOf, at, mul, loot) {
  if (!c.life) return null;
  const dk = h.dk ||= {}, got = {};
  for (const [boss, M] of [[false, KK], [true, BB]]) for (const [k, n] of Object.entries(M || {})) {
    const key = (boss ? 'B' : '') + k, i0 = dk[key] || 0;
    dk[key] = i0 + n;
    const fid = fieldOf(k, boss);
    for (let i = i0; i < i0 + n; i++) {
      const it = killDropOf(fid, k, boss, i, h.start, mul, loot);
      if (it && matAdd(c, it, 1)) {
        got[it] = (got[it] || 0) + 1;
        if (boss) lskTrack(c, 'bossDrop');
      }
    }
  }
  return Object.keys(got).length ? got : null;
}
export function huntDrops(c, field, sec, bosses, at, rnd = Math.random, o = {}) {
  const D = DROPS[field]; if (!on2('drops') || !D || !c.life) return null;
  const S = c.life.ldrop && typeof c.life.ldrop === 'object' ? c.life.ldrop : (c.life.ldrop = {});
  delete S.n; delete S.b; delete S.acc; delete S.nx;
  S.la = Math.max(0, +S.la || 0) + Math.max(0, sec);
  const got = {}, lsk = [], K = (o.mul || 1) * (1 + Math.max(0, +o.loot || 0) / 100), kills = Math.max(0, Math.min(20000, Math.floor(+o.kills || 0)));
  while (S.la >= D.roll) { S.la -= D.roll; lsk.push(...lskRoll(c, 'hunt', rnd)); }   /* 낚시 의자 등 생활 도구 스킨: 예전처럼 180초 기회마다 따로 */
  const pN = Math.min(1, DROP_KILL.p * K), pB = Math.min(1, DROP_KILL.pB * K);
  for (let i = 0; i < kills; i++) { if (rnd() < pN && matAdd(c, D.normal, 1)) { got[D.normal] = (got[D.normal] || 0) + 1; } }
  if (lsk.length) got._lsk = lsk;
  for (let i = 0; i < bosses; i++) if (rnd() < pB && matAdd(c, D.boss, 1)) { got[D.boss] = (got[D.boss] || 0) + 1; lskTrack(c, 'bossDrop'); }
  return Object.keys(got).length ? got : null;
}

// 2026-12-01 사용자: 만렙 전리품 소급 — 200레벨 뒤 잡은 기록(cnt.m2_<몬스터>, 2026-11-29부터)으로 기대 개수의 25% (상한 없음). 생활 업데이트 뒤 처음 접속할 때 한 번 (life.m2d)
//   사냥 시간 = 그 사냥터 보스 수 ÷ 12 (보스는 5분마다) → 일반 = 시간 × 1시간 기대 개수 × 25%, 보스 = 보스 수 × 보스 확률 × 25%. 반올림은 합계가 맞게 큰 나머지 순으로
export const M2_LOOT = { on: true, k: .25, bossPerH: 12 };
export function m2LootCalc(c) {   // 기대 개수 25% (지급하지 않고 계산만)
  const C = c?.life?.cnt || {}, rows = [];
  for (const f of FIELDS) { const D = DROPS[f.id], bk = f.boss?.k; if (!D || !bk) continue; const b = +C['m2_' + bk] || 0; if (!b) continue;
    const h = b / M2_LOOT.bossPerH; rows.push([D.normal, h * 3600 / D.roll * D.pN * M2_LOOT.k], [D.boss, b * D.pB * M2_LOOT.k]); }
  const want = {}; for (const [id, v] of rows) want[id] = (want[id] || 0) + v;
  const ids = Object.keys(want); if (!ids.length) return null;
  const tot = Math.round(ids.reduce((a, id) => a + want[id], 0)), got = Object.fromEntries(ids.map(id => [id, Math.floor(want[id])]));
  let left = tot - ids.reduce((a, id) => a + got[id], 0); for (const id of [...ids].sort((a, b) => (want[b] % 1) - (want[a] % 1))) { if (left <= 0) break; got[id]++; left--; }
  const out = {}; for (const [id, n] of Object.entries(got)) if (n > 0) out[id] = n; return Object.keys(out).length ? out : null;
}
export function m2Loot(c) {
  const L = c?.life; if (!M2_LOOT.on || !L || L.m2d) return null; L.m2d = 1; if ((c.lv || 0) < LV_CAP) return null;
  const out = m2LootCalc(c); if (!out) return null; for (const [id, n] of Object.entries(out)) matAdd(c, id, n); L.m2g = out; return out;   // m2g = 준 것 (업데이트 보상 창에서 다시 보여 줌)
}

// ── 생활 도구 스킨 6부위 (02 [9]): 보유 = c.hats 에 'lsk:부위:id', 쓰는 것 = c.life.lsk = { 부위: id }. 성능과 따로 (겉모습 + 보유 효과)
export const LSK_PARTS = [['rod', '낚싯대', '🎣', 'fish'], ['bobber', '낚시찌', '🎈', 'fish'], ['axe', '도끼', '🪓', 'wood'], ['pick', '곡괭이', '⛏️', 'mine'], ['hoe', '호미', '🌱', 'farm'], ['chair', '낚시 의자', '🪑', 'fish']];
// 2026-11-25 GPT 3단계 보완: 15세트 정식 수집 대상 (골드 판매 없음). 새 세트 = 여기 한 줄 (이름 · 등급 r · 아이콘) + LSK_MISSION 한 줄 + 그림(텍스쳐 템플릿/생활/도구 <이름>.png)
export const LSKINS = [['moon', '달빛 여신', '🌙', 'normal'], ['duck', '오리', '🦆', 'normal'], ['blossom', '벚꽃', '🌸', 'normal'], ['toyblock', '블록 장난감', '🧱', 'normal'], ['mushroom', '독버섯', '🍄', 'normal'],
  ['coral', '심해 산호', '🐚', 'rare'], ['heart', '매혹의 심장', '💗', 'rare'], ['egypt', '이집트', '🏺', 'rare'], ['pirate', '해적왕', '🏴‍☠️', 'rare'], ['steampunk', '스팀펑크', '⚙️', 'rare'], ['clockwork', '시계 태엽', '🕰️', 'rare'], ['cyberpunk', '사이버펑크', '🤖', 'rare'], ['obsidian', '흑요석', '🖤', 'rare'],
  ['phoenix', '불사조', '🔥', 'legend'], ['blackhole', '블랙홀', '🌌', 'legend'],
  ['origami', '종이접기', '🦢', 'normal'], ['golem', '고대 골렘', '🗿', 'rare'], ['frostlord', '서리 해골 군주', '💀', 'legend'], ['sungod', '태양신의 가호', '☀️', 'legend']] /* 2026-11-25 4세트 추가 (등급 · 미션은 임시, GPT 확인) */.map(([id, n, i, r]) => ({ id, n, i, r }));
export const LSK_FX = { part: .5, set2: 1, set4: 1, cap: 10 };   // 부위마다 그 분야 경험치 +0.5% · 같은 세트 2부위 생활 경험치 +1% · 4부위 +1% 더 · 생활 스킨 효과 합계 10%p까지
export const lskKey = (part, id) => `lsk:${part}:${id}`;
export const lskOwn = (c, part, id) => Array.isArray(c?.hats) && c.hats.includes(lskKey(part, id));
export const lskOn = (c, part) => { const id = c?.life?.lsk?.[part]; return on2('skins') && id && lskOwn(c, part, id) ? id : ''; };
// 생활 스킨 보유 효과 → { fish, wood, mine, farm, all } (%)
export function lskFx(c) {
  const out = { fish: 0, wood: 0, mine: 0, farm: 0, all: 0 }; if (!on2('skins')) return out;
  for (const S of LSKINS) { let n = 0; for (const [p, , , sk] of LSK_PARTS) if (lskOwn(c, p, S.id)) { out[sk] += LSK_FX.part; n++; } if (n >= 2) out.all += LSK_FX.set2; if (n >= 4) out.all += LSK_FX.set4; }
  const tot = out.fish + out.wood + out.mine + out.farm + out.all; if (tot > LSK_FX.cap) { const k = LSK_FX.cap / tot; for (const x in out) out[x] = Math.round(out[x] * k * 100) / 100; }
  return out;
}

// ── 생활 도구 스킨 얻는 법 (2026-11-25 GPT 결정: 골드 판매 없음 → 랜덤 획득 · 업적 · 교환 · 이벤트)
//    세트마다 한 줄 (새 세트는 여기에 줄만 더하면 됨). drop[부위] = [언제, 확률], ach[부위] = [분야 | 'sum', 레벨]
//    언제: fish 낚시 성공 · wood 벌목 · mine 채광 · farm 수확한 두둑마다 · hunt 일반 전리품 추첨 기회(180초)마다 (80% 성공과 따로)
//    같은 '언제'의 부위들은 한 번에 최대 하나 (배타 추첨, 각 확률 그대로). 운 · 대박 · 획득량 효과 없음. 실패 · 파종 · 대박 추가분 · 오프라인 · 알바는 안 굴림
export const LSK_SRC = Object.fromEntries(LSKINS.map(S => [S.id, { rarity: S.r, trade: true, ach: S.id === 'moon' ? { rod: ['fish', 60], bobber: ['fish', 100], axe: ['wood', 60], pick: ['mine', 60], hoe: ['farm', 60], chair: ['sum', 300] } /* 2026-12-02 사용자: 2배 (이미 받은 것은 그대로) */ : {} }]));
// 랜덤 획득 = 공유 풀 (세트마다 따로 굴리지 않음): 부위 확률은 예전 달빛 여신 그대로 → 나오면 등급(일반 60 · 희귀 35 · 전설 5%) → 그 등급 세트 중 하나 균등
export const LSK_POOL = { rod: ['fish', .0005], bobber: ['fish', .0005], axe: ['wood', .00025], pick: ['mine', .0003], hoe: ['farm', .0008], chair: ['hunt', .005] };
export const LSK_GRADE = [['normal', .6], ['rare', .35], ['legend', .05]];
export function lskPickSet(rnd = Math.random) {
  const g = rnd(); let a = 0, gr = LSK_GRADE[LSK_GRADE.length - 1][0]; for (const [k, p] of LSK_GRADE) { a += p; if (g < a) { gr = k; break; } }
  const L = LSKINS.filter(S => S.r === gr); return L.length ? L[Math.floor(rnd() * L.length) % L.length].id : null;
}
// 세트별 6단계 누적 미션 (GPT 초기 테스트값). 단계를 채울 때마다 그 세트에서 아직 없는 부위 하나를 골라 받음
export const LSK_MISSION = { duck: ['fish', [100, 200, 300, 500, 800, 1200]], blossom: ['farm', [100, 200, 300, 500, 800, 1200]], toyblock: ['all', [500, 1000, 1500, 2500, 4000, 6000]], mushroom: ['wood', [200, 400, 600, 1000, 1600, 2400]],
  coral: ['seaFish', [300, 600, 900, 1500, 2400, 3600]], heart: ['rareGet', [50, 100, 150, 250, 400, 600]], egypt: ['gemGet', [30, 60, 90, 150, 240, 360]], pirate: ['rareSea', [20, 40, 60, 100, 160, 240]],
  steampunk: ['procUnits', [100, 200, 300, 500, 800, 1200]], clockwork: ['craftItems', [20, 40, 60, 100, 160, 240]], cyberpunk: ['craftAcc', [10, 20, 30, 50, 80, 120]], obsidian: ['rareNode', [100, 200, 300, 500, 800, 1200]],
  phoenix: ['bossDrop', [3, 6, 10, 15, 25, 40]], blackhole: ['legendGet', [6, 12, 20, 30, 45, 60]],   // 2026-11-25 GPT 5단계 승인: 불사조 · 블랙홀 수치 조정 (받은 단계 기록 lmc는 그대로)
  origami: ['mine', [200, 400, 600, 1000, 1600, 2400]], golem: ['rareTree', [100, 200, 300, 500, 800, 1200]], frostlord: ['legendFish', [1, 2, 3, 5, 8, 12]], sungod: ['legendCrop', [1, 2, 3, 5, 8, 12]] };   // 2026-11-25 임시
for (const v of Object.values(LSK_MISSION)) v[1] = v[1].map(n => n * 2);   // 2026-12-02 사용자: 생활 스킨 얻는 기준치 2배 (이미 받은 단계 lmc는 그대로)
export const LM_NAME = { fish: '낚시 성공', farm: '작물 수확 두둑', all: '전체 생활 성공', wood: '벌목 성공', mine: '채광 성공', seaFish: '바다 낚시 성공', rareGet: '희귀 이상 생활 채집물', gemGet: '금광석 · 보석 채집', rareSea: '희귀 이상 바다 물고기',
  procUnits: '재료 가공 (단위)', craftItems: '완성품 제작', craftAcc: '장신구 제작', rareNode: '희귀 광맥 채광', rareTree: '희귀 나무 벌목', legendFish: '전설 물고기 낚기', legendCrop: '전설 작물 수확', bossDrop: '보스 전리품 획득', legendGet: '전설 채집물 직접 획득' };
export const LM_CRAFT = new Set(['procUnits', 'craftItems', 'craftAcc']);   // 4단계 제작이 켜져야(LIFE2.craft) 열림
// 예전 기록 중 믿을 수 있는 것 (처음 셀 때 한 번 사본 lm0으로 고정 → 그 뒤는 lm에 새로 셈). 바다 · 희귀 물고기 · 보석 · 희귀 채집물은 예전 기록이 없어서 0부터
//   물고기는 어종별 수(fc_ · 대박 추가분 없음), 작물은 작물별 수(cc_), 희귀 노드는 nk_, 보스 전리품은 mt_boss_ 기록을 씀. 금광석 · 보석 채집만 0부터
function lmBase(c) {
  const n = c?.life?.cnt || {}, sum = re => Object.entries(n).reduce((a, [k, v]) => a + (re.test(k) ? +v || 0 : 0), 0);
  const fc = test => Object.entries(n).reduce((a, [k, v]) => { const f = k.startsWith('fc_') && FISH_BY?.[k.slice(3)]; return a + (f && test(f) ? +v || 0 : 0); }, 0);
  const cc = test => Object.entries(n).reduce((a, [k, v]) => { const x = k.startsWith('cc_') && CROP_BY?.[k.slice(3)]; return a + (x && test(x) ? +v || 0 : 0); }, 0);
  const hi = g => g === 'rare' || g === 'legend', nodeHi = sum(/^nk_(tree|rock)_/), nodeLg = sum(/^nk_(tree|rock)_legend$/);
  return { fish: fc(() => true), farm: +n.crops || 0, wood: +n.trees || 0, mine: +n.rocks || 0, seaFish: fc(f => f.sea), rareSea: fc(f => f.sea && hi(f.grade)),
    rareGet: fc(f => hi(f.grade)) + cc(x => hi(x.grade)) + nodeHi, rareNode: sum(/^nk_rock_(metal|crystal|legend)$/), bossDrop: sum(/^mt_boss_/),
    legendGet: fc(f => f.grade === 'legend') + cc(x => x.grade === 'legend') + nodeLg, gemGet: 0, rareTree: sum(/^nk_tree_(fine|magic|legend)$/), legendFish: fc(f => f.grade === 'legend'), legendCrop: cc(x => x.grade === 'legend') };
}
export function lmVal(c, k) {
  if (k === 'all') return ['fish', 'farm', 'wood', 'mine'].reduce((a, x) => a + lmVal(c, x), 0);
  const L = c?.life || {}; return ((L.lm0 && typeof L.lm0 === 'object' ? L.lm0 : lmBase(c))[k] || 0) + ((L.lm && typeof L.lm === 'object' ? L.lm : {})[k] || 0);
}
// 서버: 직접 · 자동 생활 성공마다 (화면 보호기 · 자리 비움 · 대박 추가분 · 구매 · 거래 · 보관함 이동은 안 부름)
export function lskTrack(c, k, n = 1) {
  if (!c?.life || !(n > 0)) return; const L = c.life; if (!L.lm0 || typeof L.lm0 !== 'object') L.lm0 = lmBase(c);
  const M = L.lm && typeof L.lm === 'object' ? L.lm : (L.lm = {}); M[k] = (M[k] || 0) + n;
}
export function lskMissionList(c) {
  const C = c?.life?.lmc || {};
  return LSKINS.filter(S => LSK_MISSION[S.id]).map(S => {
    const [k, steps] = LSK_MISSION[S.id], got = Math.max(0, Math.floor(C[S.id] || 0)), v = lmVal(c, k), own = LSK_PARTS.filter(([p]) => lskOwn(c, p, S.id)).map(p => p[0]);
    const lock = LM_CRAFT.has(k) && !on2('craft'), next = got < steps.length ? steps[got] : null;
    return { set: S.id, k, steps, got, v, next, own, full: own.length >= LSK_PARTS.length, lock, ready: !lock && next != null && v >= next };
  });
}
export function lskMissionClaim(c, set, part) {
  const M = lskMissionList(c).find(m => m.set === set); if (!M) return { err: '없는 미션이에요' };
  if (M.lock) return { err: '제작 기능이 열리면 받을 수 있어요' }; if (M.next == null) return { err: '모든 단계를 받았어요' };
  if (M.v < M.next) return { err: `아직 모자라요 (${M.v} / ${M.next})` };
  const C = c.life.lmc && typeof c.life.lmc === 'object' ? c.life.lmc : (c.life.lmc = {});
  if (M.full) { C[set] = M.got + 1; return { set, how: 'mission', done: 1 }; }   // 이미 다 모은 세트: 보상 없이 완료 (조각으로 바꾸지 않음)
  if (!LSK_PARTS.some(p => p[0] === part) || lskOwn(c, part, set)) return { err: '아직 없는 부위를 골라 주세요' };
  C[set] = M.got + 1; return lskGrant(c, set, part, 'mission');
}
export const LSK_RARITY = { normal: { n: '일반', cost: 5 }, rare: { n: '희귀', cost: 15 }, legend: { n: '전설', cost: 30 } };   // 교환권 조각 값
export const lskShard = c => Math.max(0, Math.floor(c?.life?.lskShard || 0));
// 주기: 처음이면 가방(hats)에 + 그 부위에 아무것도 안 쓰고 있으면 바로 씀. 이미 있으면 교환권 조각 1개
export function lskGrant(c, set, part, how) {
  const L = c.life, cn = L.cnt || (L.cnt = {});
  if (!Array.isArray(c.hats)) c.hats = [];
  if (lskOwn(c, part, set)) { L.lskShard = lskShard(c) + 1; cn.lskDup = (cn.lskDup || 0) + 1; return { set, part, how, dup: 1 }; }
  c.hats.push(lskKey(part, set)); const W = L.lsk && typeof L.lsk === 'object' ? L.lsk : (L.lsk = {}); if (!W[part]) W[part] = set;
  cn.lskNew = (cn.lskNew || 0) + 1; (L.lskDex ||= {})[`${part}:${set}`] = Date.now();   // 도감 (처음 얻은 때)
  return { set, part, how, new: 1 };
}
// 랜덤 획득 한 번 (서버). when: fish · wood · mine · farm · hunt. 같은 '언제'의 부위끼리는 배타 추첨 (낚싯대 · 찌). 결과 목록 (보통 비어 있음)
export function lskRoll(c, when, rnd = Math.random) {
  if (!on2('skins')) return [];
  const cand = Object.entries(LSK_POOL).filter(([, d]) => d[0] === when); if (!cand.length) return [];
  const r = rnd(); let a = 0, part = null; for (const [p, [, pr]] of cand) { a += pr; if (r < a) { part = p; break; } }
  const set = part && lskPickSet(rnd); return set ? [lskGrant(c, set, part, 'drop')] : [];
}
// 업적: 목록 · 받기 (계정당 한 번, 소급된 생활 레벨도 셈. 이미 가진 스킨이면 조각 없이 완료만)
export function lskAchList(c) {
  const st = lifeState(c), got = c?.life?.lach || {}, out = [];
  for (const [set, S] of Object.entries(LSK_SRC)) for (const [part, [sk, lv]] of Object.entries(S.ach || {})) {
    const cur = sk === 'sum' ? st.sum : st[sk]?.lv || 0, key = `${set}:${part}`;
    out.push({ key, set, part, sk, lv, cur, done: cur >= lv, claimed: !!got[key], own: lskOwn(c, part, set) });
  }
  return out;
}
export function lskAchClaim(c, key) {
  const A = lskAchList(c).find(a => a.key === key); if (!A) return { err: '없는 업적이에요' };
  if (A.claimed) return { err: '이미 받았어요' }; if (!A.done) return { err: `아직 조건이 모자라요 (${A.cur} / ${A.lv})` };
  (c.life.lach ||= {})[key] = Date.now();
  return A.own ? { set: A.set, part: A.part, how: 'ach', done: 1 } : lskGrant(c, A.set, A.part, 'ach');
}
// 교환: 아직 없는 스킨만 (가진 스킨을 다시 바꿔 조각을 얻을 수 없음), 그 세트가 교환 가능일 때
export function lskTrade(c, set, part) {
  const S = LSK_SRC[set]; if (!S || !LSK_PARTS.some(p => p[0] === part)) return { err: '없는 스킨이에요' };
  if (!S.trade) return { err: '교환할 수 없는 스킨이에요' }; if (lskOwn(c, part, set)) return { err: '이미 가지고 있어요' };
  const cost = LSK_RARITY[S.rarity]?.cost || 5; if (lskShard(c) < cost) return { err: `교환권 조각이 모자라요 (${lskShard(c)} / ${cost})` };
  c.life.lskShard = lskShard(c) - cost; return lskGrant(c, set, part, 'trade');
}
