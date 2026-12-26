// ☕ 카페 타이쿤 규칙 (2026-12-27 사용자, 관리자만) — 화면(game-tycoon.js)과 서버(game-worker/src/tycoon.js)가 같은 파일을 씀
// 매장 10곳을 차례로 키움. 골드 · 손님 · 과제는 모두 서버가 이 규칙으로 계산하고, 화면은 같은 계산으로 미리 보여 줌
//   손님 수(1분) = 홍보 · 주문 · 제조 · 서빙 · 좌석 다섯 칸 중 가장 낮은 것   ·   매출 = 손님 수 × 객단가 (객단가 = 설치한 기물 값의 합)
//   깬 매장마다 본게임 체력 음료가 시간에 따라 쌓임 (TY_POT) → 카페 창에서 받음
// 비용 · 과제 보상 표(TY_T)는 scripts/tycoon-balance.mjs가 흉내 플레이로 맞춰 만든 game-tycoon-table.js (손으로 고치지 말 것)
import { TY_T, TY_TV } from './game-tycoon-table.js';
import { TY_GUEST, TY_TASTE, tyHeartLv } from './game-tycoon-guests.js';

export const TY_ADMIN = true;   // 관리자만 (공개할 때 false)
export const TY_V = 1;
export const TY_ON = { gap: 100, hours: 8, rate: .7 };   // gap초 안에 다시 오면 켜 둔 것으로 봄 · 꺼 둔 동안은 최대 hours시간 · rate 비율
export const TY_MS = [10, 25, 50, 100, 200, 300, 500, 750, 1000], TY_MS_K = 1.5;   // 이 레벨마다 그 기물 값 ×1.5

// ───────── 기물 ───────── t: make 제조 · order 주문 · seat 좌석, r = 맡는 직원, m = 파는 것
export const TY_K = {
  coffee: { n: '커피 머신', t: 'make', r: 'bar', i: 'espresso', m: ['아메리카노', '에스프레소'] },
  grind: { n: '그라인더', t: 'make', r: 'bar', i: 'bean', m: ['핸드드립'] },
  steam: { n: '우유 스티머', t: 'make', r: 'bar', i: 'latte', m: ['카페라테', '바닐라라테'] },
  auto: { n: '자동 커피 머신', t: 'make', r: 'bar', i: 'coldbrew', m: ['콜드브루', '아메리카노'] },
  brew: { n: '고급 추출기', t: 'make', r: 'bar', i: 'tea', m: ['스페셜티 커피', '티 세트'] },
  blend: { n: '블렌더', t: 'make', r: 'bar', i: 'smoothie', m: ['프라페', '스무디'] },
  juice: { n: '주스 착즙기', t: 'make', r: 'bar', i: 'juice', m: ['생과일 주스', '허브티'] },
  ice: { n: '아이스크림 제조기', t: 'make', r: 'bar', i: 'ice', m: ['수제 아이스크림'] },
  cake: { n: '디저트 진열대', t: 'make', r: 'bar', i: 'cake', m: ['조각 케이크', '마카롱'] },
  fridge: { n: '냉장고', t: 'make', r: 'bar', i: 'pudding', m: ['푸딩', '쿠키'] },
  prep: { n: '조리대', t: 'make', r: 'cook', i: 'sandwich', m: ['샌드위치'] },
  pan: { n: '프라이팬', t: 'make', r: 'cook', i: 'pancake', m: ['팬케이크'] },
  toast: { n: '토스터', t: 'make', r: 'cook', i: 'toast', m: ['프렌치토스트'] },
  dough: { n: '반죽기', t: 'make', r: 'bake', i: 'bagel', m: ['베이글'] },
  proof: { n: '발효기', t: 'make', r: 'bake', i: 'salt', m: ['소금빵'] },
  oven: { n: '대형 오븐', t: 'make', r: 'bake', i: 'croissant', m: ['크루아상', '소금빵'] },
  choco: { n: '초콜릿 제조기', t: 'make', r: 'cook', i: 'choco', m: ['수제 초콜릿'] },
  kiln: { n: '화덕', t: 'make', r: 'cook', i: 'pizza', m: ['화덕 피자'] },
  indus: { n: '산업용 조리 시설', t: 'make', r: 'cook', i: 'pasta', m: ['파스타', '고급 디저트'] },
  robot: { n: '최고급 자동화 시설', t: 'make', r: 'cook', i: 'party', m: ['시그니처 코스', '한정판 디저트'] },
  till: { n: '계산대', t: 'order', r: 'cash', i: 'till', m: [] },
  kiosk: { n: '키오스크', t: 'order', r: 'cash', i: 'kiosk', m: [] },
  table: { n: '테이블', t: 'seat', r: 'serve', i: 'chair', m: [] },
};
const TYW = { make: 1, order: .6, seat: .8 };
export const TY_R = {
  bar: { n: '바리스타', d: '음료 · 디저트 제조', x: 'make' }, cook: { n: '조리 직원', d: '음식 조리', x: 'make' }, bake: { n: '제빵사', d: '빵 굽기', x: 'make' },
  cash: { n: '계산 직원', d: '주문 받기', x: 'order' }, serve: { n: '서빙 직원', d: '음식 나르기', x: 'serve' }, mgr: { n: '매니저', d: '모든 매출', x: 'mgr' },
};
export const TY_RK = Object.keys(TY_R);
export const TY_CAP = { arr: '손님', order: '주문', make: '제조', serve: '서빙', seat: '좌석' };

// ───────── 매장 10곳 ───────── z: 구역 [이름, x, y, 너비, 높이, 바닥, 기물들], st = 직원 정원, goal = 지정 기물(번호), lv = 기물 최고 레벨 = 지정 기물 목표, cus = 손님 목표, min = 목표 시간(분), star = 깨면 받는 별
const S = (n, w, h, min, lv, cus, chN, star, st, tr, ad, goal, z, sp) => ({ n, w, h, min, lv, cus, chN, star, st, tr, ad, goal, z, sp });
export const TY_S = [null,
  S('작은 커피 가판대', 6, 9, 8, 10, 80, 10, 3, { bar: 1, cash: 1 }, 3, 5, 0,
    [['가판대', 0, 0, 6, 9, 'street', ['coffee', 'grind', 'till', 'table']]]),
  S('골목길 카페', 8, 10, 30, 20, 350, 15, 3, { bar: 1, cash: 1, serve: 2 }, 5, 6, 0,
    [['커피 바', 0, 0, 8, 5, 'wood', ['coffee', 'grind', 'till', 'steam']], ['작은 홀', 0, 5, 8, 5, 'wood', ['table']]]),
  S('동네 디저트 카페', 9, 12, 120, 40, 1500, 20, 4, { bar: 2, cash: 1, serve: 3 }, 5, 8, 3,
    [['음료 바', 0, 0, 5, 6, 'cream', ['coffee', 'steam', 'till']], ['디저트 진열', 5, 0, 4, 6, 'pink', ['cake', 'fridge']], ['홀', 0, 6, 9, 6, 'cream', ['table', 'table']]]),
  S('브런치 카페', 10, 14, 360, 60, 5000, 25, 4, { bar: 2, cook: 2, cash: 1, serve: 3 }, 8, 10, 5,
    [['커피 바', 0, 0, 5, 6, 'wood', ['coffee', 'steam', 'till']], ['햇살 홀', 0, 6, 10, 8, 'wood', ['table', 'table']], ['주방', 5, 0, 5, 6, 'tile', ['prep', 'pan', 'toast', 'cake']]]),
  S('베이커리 카페', 12, 16, 1080, 100, 15000, 30, 5, { bar: 2, cook: 1, bake: 3, cash: 2, serve: 4 }, 10, 12, 9,
    [['커피 바', 0, 0, 6, 7, 'wood', ['coffee', 'coffee', 'till', 'steam']], ['홀', 0, 7, 6, 9, 'wood', ['table', 'cake', 'table']], ['제빵실', 6, 0, 6, 7, 'tile', ['dough', 'proof', 'oven', 'oven']], ['넓은 홀', 6, 7, 6, 9, 'cream', ['table']]]),
  S('도심 프랜차이즈 카페', 14, 18, 2880, 150, 50000, 40, 6, { bar: 4, cook: 1, bake: 2, cash: 2, serve: 6, mgr: 1 }, 10, 15, 2,
    [['메인 바', 0, 6, 8, 6, 'gray', ['till', 'coffee', 'auto', 'steam']], ['홀', 0, 12, 8, 6, 'gray', ['table', 'table', 'cake']], ['키오스크 구역', 8, 12, 6, 6, 'gray', ['kiosk', 'kiosk', 'auto']], ['블렌더 바', 8, 6, 6, 6, 'tile', ['blend', 'blend', 'oven']], ['단체석', 0, 0, 14, 6, 'wood', ['table', 'table']]], { s: 45 }),
  S('프리미엄 라운지 카페', 16, 21, 7200, 200, 150000, 50, 7, { bar: 6, cook: 3, bake: 1, cash: 2, serve: 7, mgr: 1 }, 12, 18, 7,
    [['프리미엄 바', 0, 7, 8, 7, 'marble', ['till', 'auto', 'brew', 'steam']], ['일반 홀', 0, 14, 8, 7, 'marble', ['table', 'table', 'kiosk']], ['디저트 공방', 8, 7, 8, 7, 'tile', ['choco', 'choco', 'cake', 'oven']], ['추출 바', 8, 14, 8, 7, 'marble', ['auto', 'brew', 'blend', 'till']], ['VIP 라운지', 0, 0, 16, 7, 'red', ['table', 'table', 'cake']]], { s: 55 }),
  S('대형 정원 카페', 20, 26, 17280, 300, 500000, 65, 8, { bar: 7, cook: 5, bake: 2, cash: 3, serve: 7, mgr: 2 }, 15, 20, 7,
    [['실내 카페', 0, 10, 10, 8, 'wood', ['till', 'auto', 'brew', 'cake']], ['실내 홀', 0, 18, 10, 8, 'wood', ['table', 'kiosk', 'table']], ['온실', 10, 10, 10, 8, 'moss', ['juice', 'juice', 'table', 'blend']], ['보조 제조실', 0, 0, 10, 10, 'tile', ['oven', 'oven', 'choco', 'auto']], ['정원', 10, 18, 10, 8, 'grass', ['ice', 'ice', 'kiosk', 'table']], ['야외 테라스', 10, 0, 10, 10, 'deck', ['till', 'cake', 'table']]], { s: 65 }),
  S('초대형 복합 카페', 24, 32, 43200, 500, 2000000, 80, 10, { bar: 8, cook: 8, bake: 4, cash: 3, serve: 9, mgr: 3 }, 20, 25, 16,
    [['커피 전문점', 0, 16, 12, 8, 'gray', ['till', 'auto', 'auto', 'brew']], ['공용 홀', 0, 24, 12, 8, 'gray', ['table', 'table', 'kiosk']], ['베이커리', 12, 16, 12, 8, 'wood', ['dough', 'oven', 'oven', 'cake']], ['디저트 바', 12, 24, 12, 8, 'pink', ['choco', 'ice', 'cake', 'kiosk', 'juice']], ['레스토랑', 0, 8, 12, 8, 'red', ['kiln', 'kiln', 'table', 'till']], ['조리실', 12, 8, 12, 8, 'tile', ['indus', 'indus', 'brew', 'blend', 'auto']], ['대형 홀', 0, 0, 24, 8, 'marble', ['table', 'table', 'kiosk']]], { s: 80 }),
  S('그랜드 카페 리조트', 30, 40, 129600, 1000, 10000000, 100, 15, { bar: 12, cook: 12, bake: 5, cash: 4, serve: 13, mgr: 4 }, 25, 30, 26,
    [['메인 카페', 0, 20, 15, 10, 'marble', ['till', 'auto', 'auto', 'brew']], ['중앙 광장', 0, 30, 15, 10, 'plaza', ['table', 'kiosk', 'kiosk']], ['대형 베이커리', 15, 20, 15, 10, 'wood', ['oven', 'oven', 'cake', 'till']], ['VIP 라운지', 15, 30, 15, 10, 'red', ['brew', 'choco', 'choco', 'table']], ['레스토랑', 0, 10, 15, 10, 'wood', ['kiln', 'kiln', 'table', 'till']], ['정원', 15, 10, 15, 10, 'grass', ['juice', 'juice', 'ice', 'ice', 'table']], ['전문 제조동', 0, 0, 15, 10, 'tile', ['indus', 'indus', 'robot', 'robot', 'blend', 'blend']], ['테라스', 15, 0, 15, 10, 'deck', ['auto', 'auto', 'cake', 'table', 'kiosk', 'kiosk']]], { s: 120 }),
];
export const TY_N = TY_S.length - 1;
TY_S.forEach(s => { if (s) s.slots = s.z.flatMap((z, zi) => z[6].map(k => ({ k, z: zi }))); });

// ───────── 별 (매장을 깨면) → 영구 특성 ─────────
export const TY_P = {
  biz: { n: '뛰어난 사업가', i: '💰', max: 10, d: l => `모든 매출 +${5 * l}%` },
  reg: { n: '단골 손님', i: '💗', max: 5, d: l => `손님 +${3 * l}%` },
  bar: { n: '전문 바리스타', i: '☕', max: 5, d: l => `제조 속도 +${3 * l}%` },
  fast: { n: '숙련된 직원', i: '🏃', max: 5, d: l => `주문 · 서빙 속도 +${3 * l}%` },
  save: { n: '절약의 달인', i: '🏷️', max: 10, d: l => `모든 비용 −${2 * l}%` },
  off: { n: '자동화 전문가', i: '🌙', max: 8, d: l => `꺼 둔 동안 ${Math.min(100, 70 + 5 * l)}% · 최대 ${8 + 2 * l}시간` },
  seed: { n: '창업 지원금', i: '🎁', max: 5, d: l => `새 매장 시작 골드 +${100 * l}%` },
  vip: { n: '유명한 브랜드', i: '🌟', max: 5, d: l => `단골 손님 매출 +${20 * l}%` },
};
// ───────── 신메뉴 카드: 과제를 몇 개 끝낼 때마다 3장 중 1장 (그 매장에서만, 겹치면 더해짐) ─────────
const SWEET = new Set(['cake', 'fridge', 'ice', 'choco']);
export const TY_C = {
  drink: { n: '시그니처 커피', i: 'espresso', d: '음료 기물 값 +40%', f: k => TY_K[k].r === 'bar' && !SWEET.has(k), v: .4 },
  sweet: { n: '디저트 맛집', i: 'cake', d: '디저트 기물 값 +60%', f: k => SWEET.has(k), v: .6, from: 3 },
  cook: { n: '주방장 특선', i: '🍳', d: '요리 · 빵 기물 값 +50%', f: k => ['cook', 'bake'].includes(TY_K[k].r) && !SWEET.has(k), v: .5, from: 4 },
  photo: { n: '포토존', i: 'camera', d: '테이블 값 +80%', f: k => k === 'table', v: .8, from: 2 },
  goods: { n: '굿즈 판매', i: 'bear', d: '계산대 · 키오스크 값 2배', f: k => TY_K[k].t === 'order', v: 1 },
  word: { n: '입소문', i: '📣', d: '손님 +15%' },
  hand: { n: '빠른 손', i: '⚡', d: '주문 · 제조 · 서빙 · 좌석 +20%' },
  rush: { n: '러시 장인', i: '🔥', d: '러시 타임 +6초' },
  quick: { n: '벼락치기', i: '⏱️', d: '러시 준비 시간 −20초' },
  tip: { n: '팁 문화', i: 'hand', d: '팁 2배' },
  pal: { n: '단골 우대', i: '💗', d: '단골 손님 매출 2배' },
  bulk: { n: '대량 구매', i: '📦', d: '모든 비용 −10%' },
  night: { n: '야간 영업', i: '🌙', d: '꺼 둔 동안 매출 +20%p · 4시간 더' },
  gold: { n: '전설의 레시피', i: '👑', d: '모든 매출 +30%', rare: 1 },
};
const TY_CN = [0, 2, 3, 3, 4, 4, 5, 6, 7, 8, 10];   // 매장마다 카드 고르는 횟수
export const tyC = (P, id) => { let n = 0; for (const c of P.cd) if (c === id) n++; return n; };
export const tyPickAt = (st, j) => Math.max(1, Math.round(TY_S[st].chN * (j + 1) / (TY_CN[st] + 1)) - (j ? 0 : 1));   // j번째 카드 = 과제 몇 개째
export const tyPicks = P => { const n = P.ch.reduce((a, b) => a + b, 0); let k = 0; while (k < TY_CN[P.st] && n >= tyPickAt(P.st, k)) k++; return k - P.cd.length; };   // 지금 고를 수 있는 장수
const seedR = n => { let a = n >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export function tyOffer(P) {   // 이번에 나온 3장 (매장을 연 시각으로 정해져 화면 · 서버가 같음)
  const r = seedR(P.sd * 31 + P.st * 7919 + P.cd.length * 104729), pool = Object.keys(TY_C).filter(k => !TY_C[k].rare && (TY_C[k].from || 1) <= P.st), out = [];
  const V = pool.filter(k => ['drink', 'sweet', 'cook', 'photo', 'goods', 'word', 'bulk'].includes(k)), f = V[Math.floor(r() * V.length)]; pool.splice(pool.indexOf(f), 1); out.push(f);   // 하나는 꼭 매출에 바로 도움 되는 카드
  while (out.length < 3) out.splice(Math.floor(r() * (out.length + 1)), 0, pool.splice(Math.floor(r() * pool.length), 1)[0]);
  if (r() < .14) out[Math.floor(r() * 3)] = 'gold'; return out;
}
export const tyFMul = (P, k) => { let m = 1; for (const c of P.cd) if (TY_C[c].f?.(k)) m += TY_C[c].v; return m; };
// 러시 타임: 준비되면 눌러서 잠깐 손님 3배 · 팁: 손님이 떨어뜨린 동전 줍기 (모아 둘 수 있는 개수 · 다시 생기는 시간은 서버가 셈)
export const TY_RUSH = { sec: 15, cool: 90, k: 3 }, TY_TIP = { max: 8, sec: 6, inc: 2.5 };
export const tyRush = P => ({ sec: TY_RUSH.sec + 6 * tyC(P, 'rush'), cool: Math.max(30, TY_RUSH.cool - 20 * tyC(P, 'quick')) });
export const tyTips = (P, now) => Math.min(TY_TIP.max, Math.max(0, (now - P.kt) / 1000 / TY_TIP.sec));
// 완벽한 러시 덤 · 깜짝 손님(평론가 · 단체 · 선물 상자, P.en = 다음에 오는 시각)
export const TY_EV = { cool: 85, inc: 15 }, tyPerfect = P => tyStat(P).gpm / 60 * 10, tySurprise = P => tyStat(P).gpm / 60 * TY_EV.inc;
export const tyTipGold = P => tyStat(P).gpm / 60 * TY_TIP.inc * (1 + tyC(P, 'tip'));
// 단골: 다음에 올 사람 · 힌트 · 메뉴 3개 (맞는 것 하나). P.sp = 오는 시각이라 화면 · 서버가 같음
export function tyGuest(P) {
  const r = seedR(Math.floor(P.sp / 1000) + 77), G = TY_GUEST.slice(0, 5 + P.st), g = G[Math.floor(r() * G.length)], [t, say] = g.h[Math.floor(r() * g.h.length)], o = Object.keys(TY_TASTE).filter(k => k !== t), pick = k => TY_TASTE[k].m[Math.floor(r() * TY_TASTE[k].m.length)];
  const a = [pick(o.splice(Math.floor(r() * o.length), 1)[0]), pick(o.splice(Math.floor(r() * o.length), 1)[0])], ans = Math.floor(r() * 3); a.splice(ans, 0, pick(t)); return { g, say, taste: t, m: a, ans };
}
export const tyGuestGold = (P, ok) => tyStat(P).gpm / 60 * (TY_S[P.st].sp?.s || 40) * (ok ? 1 : .4) * (1 + .2 * (P.tal.vip || 0)) * (1 + tyC(P, 'pal'));
export const tyHearts = P => Object.values(P.gl || {}).reduce((n, h) => n + tyHeartLv(h), 0);
export const tyPCost = l => 1 + Math.floor(l / 2);   // 다음 단계 별 값: 1 1 2 2 3 3 …

// ───────── 체력 음료 생산: 깬 매장마다 1시간에 몇 개 (game-rules POTS 키 s · l · xl), 24시간 치까지 쌓임 ─────────
export const TY_POT = [null, ['s', 4], ['s', 8], ['l', 4], ['l', 8], ['xl', 2], ['xl', 4], ['xl', 5], ['xl', 7], ['xl', 10], ['xl', 14]], TY_POT_H = 24;
export function tyPotRate(clr) { const o = { s: 0, l: 0, xl: 0 }; for (let i = 1; i <= clr; i++) o[TY_POT[i][0]] += TY_POT[i][1]; return o; }
export function tyPotTick(P, now) {
  const p = P.po, R = tyPotRate(P.clr), h = Math.max(0, now - p.at) / 3600e3; p.at = Math.max(p.at, now);
  for (const k in R) p[k] = Math.min(R[k] * TY_POT_H, (p[k] || 0) + R[k] * h);
}

// ───────── 비용 · 값 표 (매장마다 한 번만 만듦) ─────────
const nice = v => (v < 100 ? Math.round(v) : +(+v).toPrecision(3));
const MEM = [];
export function tyTab(si) {
  if (MEM[si]) return MEM[si];
  const D = TY_S[si], T = TY_T[si], lr = Math.log(T.c1 / T.c0), nz = D.z.length, at = p => T.c0 * Math.exp(lr * p);
  const pos = c => Math.max(0, Math.log(c / T.c0) / lr);   // 그 값의 물건이 본전을 뽑는 시간(초): 비쌀수록 김 → 구역 · 기물이 처음에 몰리지 않고 고르게 열림
  const tau = c => { const q = T.t0 * Math.pow(Math.max(1, c / T.c0), .78); return si < 4 ? q : 1 / (1 / q + 1 / (T.t0 + T.t1 * Math.pow(pos(c), 1.5))); };   // 앞쪽은 값에 맞춰 천천히(살 때마다 매출이 눈에 띄게 오름), 뒤로 가면 정해 둔 날짜에 맞게
  const Z = T.zc, slots = [];   // Z[z] = 구역 여는 값 (목표한 때에 열리게 맞춘 것). 그 안 기물 설치비는 구역 값의 절반부터
  D.slots.forEach((s, i) => {
    const same = D.slots.filter(x => x.z === s.z), j = same.indexOf(s), w = TYW[TY_K[s.k].t];
    const c1 = nice(s.z ? Z[s.z] * .5 * Math.pow(1.7, j) : T.c0 * Math.pow(si < 4 ? 2.6 : 2.1, j)), cum = new Float64Array(D.lv + 1), val = new Float64Array(D.lv + 1);
    const g = Math.exp(Math.log(Math.max(T.c1, c1 * 3) / (c1 * .4)) / Math.max(1, D.lv - 2)); let c = c1 * .4;
    cum[1] = c1; val[1] = c1 / tau(c1) * 60 / T.a1 * w;
    for (let L = 2; L <= D.lv; L++) { const q = nice(c); cum[L] = cum[L - 1] + q; val[L] = (val[L - 1] + q / tau(q) * 60 / T.a1 * w) * (TY_MS.includes(L) ? TY_MS_K : 1); c *= g; }
    slots.push({ cum, val });
  });
  const hire = {}, train = {};
  for (const r in D.st) { const n = D.st[r]; hire[r] = Array.from({ length: n }, (_, j) => nice(Math.max(1.2 * at(.05 + .8 * j / n), .4 * (Z[tyHireZ(D, r, j) - 1] || 0)))); train[r] = Array.from({ length: D.tr }, (_, j) => nice(at(.12 + .8 * j / D.tr))); }
  const ad = Array.from({ length: D.ad }, (_, j) => nice(at(.03 + .89 * j / D.ad))), zone = D.z.map((_, z) => (z ? nice(Z[z]) : 0));
  return MEM[si] = { slots, hire, train, ad, zone, a0: T.a1 * .45, a1: T.a1, ch: T.ch };
}
export const tyTabReset = () => { MEM.length = 0; };   // 밸런스 맞추는 스크립트만 씀
// j번째(0부터) 직원을 뽑으려면 열려 있어야 할 구역 수
export const tyHireZ = (D, r, j) => { const n = D.st[r], nz = D.z.length; for (let z = 1; z <= nz; z++) if (Math.max(1, Math.ceil(n * z / nz)) > j) return z; return nz; };
export const tyHireMax = (D, r, zn) => Math.max(1, Math.ceil(D.st[r] * zn / D.z.length));

// ───────── 저장 형태 ─────────
export function tyNew(now) {
  const P = { v: TY_V, tv: TY_TV, st: 1, clr: 0, star: 0, tal: {}, tm: {}, gl: {}, seq: 0, po: { at: now, s: 0, l: 0, xl: 0 } };
  tyOpen(P, 1, now); return P;
}
function tyOpen(P, st, now) {
  const D = TY_S[st];
  Object.assign(P, { st, g: nice(TY_T[st].c0 * 1.5 * (1 + (P.tal.seed || 0))), f: D.slots.map(() => 0), h: {}, t: {}, ad: 0, z: 1, cu: 0, rv: 0, ch: D && Array(TY_T[st].ch.length).fill(0), at: now, t0: now, sd: Math.floor(now / 7) % 1e9, cd: [], sp: now + 60e3, ru: 0, rn: now + 40e3, kt: now, en: now + 75e3, rk: 0, n: { R: 0, K: 0, V: 0 } });
}
// 저장된 것 바로잡기: 빠진 칸 채우기 · 비용/과제 표가 바뀌었으면 이미 이룬 과제는 받은 것으로 (보상은 다시 안 줌)
export function tyFix(P, now) {
  if (!P || typeof P !== 'object' || Array.isArray(P) || !TY_S[P.st] || !Array.isArray(P.f)) return null;
  const D = TY_S[P.st], n = (v, d) => (Number.isFinite(v) ? v : d), o = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  for (const k of ['tal', 'tm', 'gl', 'h', 't']) P[k] = o(P[k]); P.cd = Array.isArray(P.cd) ? P.cd.filter(c => Object.hasOwn(TY_C, c)) : [];
  for (const k of ['clr', 'star', 'seq', 'ad', 'cu', 'rv', 'g', 'ru']) P[k] = Math.max(0, n(P[k], 0)); P.z = Math.max(1, Math.min(D.z.length, n(P.z, 1)));
  for (const [k, d] of [['at', now], ['t0', now], ['sp', now + 60e3], ['en', now + 75e3], ['rk', 0], ['rn', now], ['kt', now], ['sd', 1]]) P[k] = n(P[k], d);
  P.n = { R: 0, K: 0, V: 0, ...o(P.n) }; P.po = { at: now, s: 0, l: 0, xl: 0, ...o(P.po) }; P.f = D.slots.map((_, i) => Math.max(0, Math.min(D.lv, n(P.f[i], 0) | 0)));
  const N = TY_T[P.st].ch.length; if (P.tv !== TY_TV || !Array.isArray(P.ch) || P.ch.length !== N) { P.tv = TY_TV; P.ch = Array(N).fill(0); if (P.clr >= P.st) P.ch.fill(1); else for (let i = 0; i < N; i++) if (tyCh(P, i).done) P.ch[i] = 1; if (P.clr < P.st && P.ch.every(x => x)) P.ch[N - 1] = 0; }
  return P;
}
const disc = P => (1 - .02 * (P.tal.save || 0)) * Math.pow(.9, tyC(P, 'bulk'));

// ───────── 지금 매장 성적 ─────────
const slotF = (L, max) => (L > 0 ? .4 + .6 * Math.log(L) / Math.log(max) : 0);
export function tyStat(P) {
  const D = TY_S[P.st], T = tyTab(P.st), tal = P.tal, lo = T.a0 * 1.15, sum = { make: [0, 0], order: [0, 0], seat: [0, 0] }; let V = 0;
  D.slots.forEach((s, i) => { const t = TY_K[s.k].t, L = P.f[i]; sum[t][1]++; if (L > 0) { sum[t][0] += slotF(L, D.lv); V += T.slots[i].val[L] * tyFMul(P, s.k); } });
  const stf = rs => { let a = 0, b = 0; for (const r of rs) { const n = D.st[r]; if (!n) continue; b += n; a += (P.h[r] || 0) * (.6 + .4 * (P.t[r] || 0) / D.tr); } return b ? a / b : 1; };
  const fac = t => (sum[t][1] ? sum[t][0] / sum[t][1] : 1), mk = (hi, x) => lo + (T.a1 * hi - lo) * x;
  const cap = {
    arr: (T.a0 + (T.a1 - T.a0) * P.ad / D.ad) * (1 + .03 * (tal.reg || 0)),
    order: mk(1.3, .5 * fac('order') + .5 * stf(['cash'])) * (1 + .03 * (tal.fast || 0)),
    make: mk(1.25, .5 * fac('make') + .5 * stf(['bar', 'cook', 'bake'])) * (1 + .03 * (tal.bar || 0)),
  };
  if (D.st.serve) { cap.serve = mk(1.3, stf(['serve'])) * (1 + .03 * (tal.fast || 0)); cap.seat = mk(1.25, fac('seat')); }
  const cw = 1 + .15 * tyC(P, 'word'), ch = 1 + .2 * tyC(P, 'hand'); for (const k in cap) cap[k] *= k === 'arr' ? cw : ch;
  let low = 'arr'; for (const k in cap) if (cap[k] < cap[low]) low = k;
  const mul = (1 + .05 * (tal.biz || 0)) * (1 + .01 * tyHearts(P)) * Math.pow(1.3, tyC(P, 'gold')) * (1 + (D.st.mgr ? .06 * (P.h.mgr || 0) * (1 + (P.t.mgr || 0) / D.tr) : 0));
  const n = V > 0 ? cap[low] : 0;   // 팔 것이 있어야 손님이 삼
  return { cap, low, n, v: V * mul, gpm: n * V * mul, mul };
}
// 비용
export const tyFCost = (P, i, n = 1) => { const s = tyTab(P.st).slots[i], L = P.f[i]; return Math.round((s.cum[Math.min(L + n, TY_S[P.st].lv)] - s.cum[L]) * disc(P)); };
export const tyFMax = (P, i) => { const D = TY_S[P.st], L = P.f[i]; if (!L) return P.g >= tyFCost(P, i) ? 1 : 0; let a = 0, b = D.lv - L; while (a < b) { const m = (a + b + 1) >> 1; if (tyFCost(P, i, m) <= P.g) a = m; else b = m - 1; } return a; };
export const tyHCost = (P, r) => Math.round((tyTab(P.st).hire[r]?.[P.h[r] || 0] ?? Infinity) * disc(P));
export const tyTCost = (P, r) => Math.round((tyTab(P.st).train[r]?.[P.t[r] || 0] ?? Infinity) * disc(P));
export const tyACost = P => Math.round((tyTab(P.st).ad[P.ad] ?? Infinity) * disc(P));
export const tyZCost = P => Math.round((tyTab(P.st).zone[P.z] ?? Infinity) * disc(P));
export const tyOff = P => ({ rate: Math.min(1, TY_ON.rate + .05 * (P.tal.off || 0) + .2 * tyC(P, 'night')), hours: TY_ON.hours + 2 * (P.tal.off || 0) + 4 * tyC(P, 'night') });   // 꺼 둔 가게가 켜 둔 가게보다 더 벌지는 않게

// ───────── 시간 정산 ───────── 돌려주는 값: 꺼 둔 동안 번 것 (켜 두었으면 null)
export function tySettle(P, now) {
  const sec = Math.max(0, now - P.at) / 1000; if (!(sec > 0)) return null;
  tyPotTick(P, now);
  const on = sec <= TY_ON.gap, o = tyOff(P), ru = Math.max(0, Math.min(now, P.ru || 0) - P.at) / 1000 * (TY_RUSH.k - 1), eff = (on ? sec : Math.min(sec, o.hours * 3600) * o.rate) + ru, s = tyStat(P), gold = s.gpm / 60 * eff, cus = s.n / 60 * eff;
  P.g += gold; P.rv += gold; P.cu += cus; P.at = now;
  if (!P.f.some(x => x)) P.g = Math.max(P.g, tyFCost(P, 0));   // 첫 기물 값은 늘 있게 (못 사서 막히는 일 없게)
  return on ? null : { sec, gold, cus };
}

// ───────── 과제 ───────── [종류, a, b, 보상]
export function tyCh(P, i) {
  const [k, a, b] = tyTab(P.st).ch[i], D = TY_S[P.st]; let cur = 0, goal = b;
  if (k === 'i') { cur = P.f[a] > 0 ? 1 : 0; goal = 1; }
  else if (k === 'L') cur = P.f[a];
  else if (k === 'A') { cur = P.f.filter(l => l >= b).length; goal = D.slots.length; }
  else if (k === 'h') cur = P.h[a] || 0;
  else if (k === 'H') cur = TY_RK.reduce((n, r) => n + (P.h[r] || 0), 0);
  else if (k === 't') cur = P.t[a] || 0;
  else if (k === 'z') { cur = P.z >= b ? 1 : 0; goal = 1; }
  else if (k === 'd') cur = P.ad;
  else if (k === 'R' || k === 'K' || k === 'V') cur = P.n?.[k] || 0;   // 직접 한 일: 러시 · 팁 · 단골 맞히기
  else if (k === 'c') cur = Math.floor(P.cu + 1e-6);
  else if (k === 'r') cur = Math.floor(P.rv + 1e-6);
  return { cur: Math.min(cur, goal), goal, done: cur >= goal, got: !!P.ch[i] };
}
export const tySlotName = (st, i) => { const s = TY_S[st].slots, k = s[i].k, same = s.map((x, j) => (x.k === k ? j : -1)).filter(j => j >= 0); return TY_K[k].n + (same.length > 1 ? ' ' + (same.indexOf(i) + 1) : ''); };
export function tyChName(st, i) {
  const [k, a, b] = tyTab(st).ch[i], D = TY_S[st];
  return k === 'i' ? `${tySlotName(st, a)} 설치하기` : k === 'L' ? `${tySlotName(st, a)} Lv.${b} 달성` : k === 'A' ? (b === 1 ? '모든 기물 설치하기' : `모든 기물 Lv.${b} 달성`) : k === 'h' ? (b > 1 ? `${TY_R[a].n} ${b}명 고용하기` : `${TY_R[a].n} 고용하기`)
    : k === 'H' ? `직원 ${b}명 고용하기` : k === 't' ? `${TY_R[a].n} 교육 Lv.${b} 달성` : k === 'z' ? `「${D.z[b - 1][0]}」 열기` : k === 'd' ? `가게 홍보 Lv.${b} 달성` : k === 'R' ? `러시 타임 ${b}번 열기` : k === 'K' ? `팁 ${b}개 줍기` : k === 'V' ? `단골 주문 ${b}번 맞히기` : k === 'c' ? `손님 ${tyF(b)}명 맞이하기` : `매출 ${tyF(b)} 달성`;
}

// ───────── 누른 일 하나 처리 (틀리면 글을 돌려줌, 맞으면 null) ───────── slack.v = 한 번 보낸 묶음에서 화면과 서버 시각 차이만큼 봐줄 골드
export function tyOp(P, op, now, slack = { v: 0 }) {
  if (!Array.isArray(op)) return '잘못된 요청이에요';
  const [k, a, b] = op, D = TY_S[P.st];
  const pay = c => { if (!(c >= 0) || !Number.isFinite(c)) return '더 올릴 수 없어요'; const lack = c - P.g; if (lack > slack.v) return '골드가 모자라요'; if (lack > 0) slack.v -= lack; P.g = Math.max(0, P.g - c); return null; };
  if ('astz'.includes(k) && !P.f.some(x => x)) return '먼저 기물을 설치해 주세요';
  if (k === 'f') {   // 기물 설치 · 강화
    const i = a, n = b ?? 1; if (!Number.isInteger(i) || i < 0 || i >= D.slots.length || !Number.isInteger(n) || n < 1) return '없는 기물이에요';
    if (D.slots[i].z >= P.z) return '아직 열지 않은 구역이에요';
    if (P.f[i] + n > D.lv) return '최고 레벨이에요'; if (!P.f[i] && n !== 1) return '먼저 설치해 주세요';
    const e = pay(tyFCost(P, i, n)); if (e) return e; P.f[i] += n; return null;
  }
  if (k === 's' || k === 't') {
    if (typeof a !== 'string' || !Object.hasOwn(D.st, a)) return '없는 직원이에요';
    if (k === 's') { if ((P.h[a] || 0) >= D.st[a]) return '더 뽑을 수 없어요'; if ((P.h[a] || 0) >= tyHireMax(D, a, P.z)) return '구역을 더 열면 뽑을 수 있어요'; const e = pay(tyHCost(P, a)); if (e) return e; P.h[a] = (P.h[a] || 0) + 1; return null; }
    if (!P.h[a]) return '먼저 고용해 주세요'; if ((P.t[a] || 0) >= D.tr) return '최고 레벨이에요'; const e = pay(tyTCost(P, a)); if (e) return e; P.t[a] = (P.t[a] || 0) + 1; return null;
  }
  if (k === 'a') { if (P.ad >= D.ad) return '최고 레벨이에요'; const e = pay(tyACost(P)); if (e) return e; P.ad++; return null; }
  if (k === 'z') { if (P.z >= D.z.length) return '모두 열었어요'; const e = pay(tyZCost(P)); if (e) return e; P.z++; return null; }
  if (k === 'c') {   // 과제 보상
    if (!Number.isInteger(a) || a < 0 || a >= P.ch.length) return '없는 과제예요'; if (P.ch[a]) return '이미 받았어요'; if (!tyCh(P, a).done) return '아직 다 못 했어요';
    P.ch[a] = 1; P.g += tyTab(P.st).ch[a][3];
    if (P.clr < P.st && P.ch.every(x => x)) { tyPotTick(P, now); P.clr = P.st; P.star += D.star; P.tm[P.st] = now - P.t0; }
    return null;
  }
  if (k === 'n') { if (P.st >= TY_N) return '마지막 매장이에요'; if (P.clr < P.st) return '과제를 모두 끝내야 해요'; tyOpen(P, P.st + 1, now); return null; }
  if (k === 'v') {   // 단골에게 메뉴 내주기 (a = 고른 번호)
    if (now + 1500 < P.sp) return '아직 오지 않았어요'; if (![0, 1, 2].includes(a)) return '잘못된 요청이에요';
    const q = tyGuest(P), ok = q.ans === a, g = tyGuestGold(P, ok); P.g += g; P.rv += g; if (ok) { (P.gl ||= {})[q.g.id] = (P.gl[q.g.id] || 0) + 1; P.n.V++; }
    P.sp = now + (150 + Math.floor(P.sp / 1000) * 37 % 121) * 1000; return null;
  }
  if (k === 'r') { if (now + 1500 < P.rn) return '아직 준비 중이에요'; const q = tyRush(P); P.ru = now + q.sec * 1000; P.rn = P.ru + q.cool * 1000; P.n.R++; P.rk = 0; P.kt = now - TY_TIP.max * TY_TIP.sec * 1000; return null; }   // 러시를 열면 팁이 가득 쏟아짐
  if (k === 'k') { const n = a ?? 1; if (!Number.isInteger(n) || n < 1 || n > TY_TIP.max) return '잘못된 요청이에요'; if (tyTips(P, now) + .4 < n) return '떨어진 팁이 없어요'; const g = tyTipGold(P) * n; P.kt = Math.max(P.kt, now - TY_TIP.max * TY_TIP.sec * 1000) + n * TY_TIP.sec * 1000; P.g += g; P.rv += g; P.n.K += n; if (now < P.ru + 1500 && P.rk < TY_TIP.max) { P.rk += n; if (P.rk >= TY_TIP.max) { const b = tyPerfect(P); P.g += b; P.rv += b; } } return null; }   // 러시 동안 8개를 다 주우면 완벽한 러시
  if (k === 'e') { if (now + 1500 < P.en) return '아직 오지 않았어요'; const g = tySurprise(P); P.g += g; P.rv += g; P.en = now + TY_EV.cool * 1000; return null; }   // 깜짝 손님 맞이하기
  if (k === 'm') { if (tyPicks(P) < 1) return '아직 고를 카드가 없어요'; const c = tyOffer(P)[a]; if (![0, 1, 2].includes(a) || !c) return '잘못된 요청이에요'; P.cd.push(c); return null; }
  if (k === 'p') { if (typeof a !== 'string' || !Object.hasOwn(TY_P, a)) return '없는 특성이에요'; const l = P.tal[a] || 0; if (l >= TY_P[a].max) return '최고 레벨이에요'; const c = tyPCost(l); if (P.star < c) return '별이 모자라요'; P.star -= c; P.tal[a] = l + 1; return null; }
  return '없는 일이에요';
}

// ───────── 큰 숫자 ───────── 1만부터 줄임: 12.3만 · 4.56억 · 7.8경
const UN = ['', '만', '억', '조', '경', '해', '자', '양', '구'];
export function tyF(n) {
  n = Math.floor(n * (1 + 1e-9) + 1e-9); if (!(n >= 1e4)) return Math.max(0, n || 0).toLocaleString('ko-KR');
  let i = Math.min(UN.length - 1, Math.floor(Math.log10(n) / 4 + 1e-12)), v = n / 10 ** (4 * i); const d = v < 10 ? 2 : v < 100 ? 1 : 0; v = Math.floor(v * 10 ** d) / 10 ** d;
  return (d ? String(v) : v.toLocaleString('ko-KR')) + UN[i];
}
