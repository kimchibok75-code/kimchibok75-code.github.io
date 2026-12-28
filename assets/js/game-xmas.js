// 🎄 크리스마스 이벤트 (2026-12-24 사용자): 12월 25일 0시 ~ 27일 끝까지 (한국 시간). 화면 · 서버 같이 씀, 날짜로 저절로 켜지고 꺼짐
//   효과는 worldFx가 c.gfx.xm = 1을 넣고, 각 계산이 '마지막에 곱함' (다른 버프와 겹쳐도 진짜 2배 · 1.5배)
//   레이드 · 미니 게임 보상은 그 판이 '시작한 시각'이 기간 안이면 2배
const K0 = d => Date.parse(d + 'T00:00:00+09:00');
export const XMAS = { from: '2026-12-25', to: '2026-12-27', id: 2026,
  exp: 2, gold: 1.5 /* 2026-12-26 사용자: 사냥 골드 */, loot: 2, legend: 1.5, node: 1.5, spd: 1.5, craft: .5, work: 2, raid: 2, mini: 2,
  gift: { st: 1, gt: 2, lgfish: 5, lgcrop: 5, coin: 500 },          // 기간 안에 한 번이라도 들어오면
  box: { n: 5, max: 3,   /* 2026-12-27 수피라 건의: 잘 안 보여서 못 먹음 → 상자는 5개, 여는 건 3개까지 */ min: 10, m0: 3, m1: 47 } };                 // 한 시간에 한 번: 상자 n개, 한 사람이 max개까지, min분 동안. m0~m1분 사이 아무 때나
// 📮 연말 건의 이벤트 (2026-12-25 사용자): 기간에 쓴 건의 글마다 관리자가 승인하면 쪽지로 이벤트 코인 (받기는 기한 없음). 승인은 기간이 끝난 뒤에도 됨
export const SUGEV = { from: '2026-12-25', to: '2026-12-31', coin: 10 };
export const sugevOn = t => t >= K0(SUGEV.from) && t < K0(SUGEV.to) + 864e5;
export const xmasOn = t => t >= K0(XMAS.from) && t < K0(XMAS.to) + 864e5;
// 2026-12-24 사용자: 이벤트 기간에는 배율 쿠폰(1.5배 · 2배)을 못 씀 (사기 · 거래는 됨, 그 전에 켠 것은 남은 시간 그대로) · 25일 당일에 접속하면 특별 칭호
export const XM_CPN_NO = '크리스마스 이벤트 기간(25일 ~ 27일)에는 +50% · +100% 쿠폰을 쓸 수 없어요. 28일부터 써 주세요';
export const xmDayOn = t => t >= K0('2026-12-25') && t < K0('2026-12-25') + 864e5;
// 👷 알바 작업 속도 (2026-12-25 사용자: 공방 · 세공소 · 레스토랑 · 벌목소 · 채석장 알바 2배). 맡긴 때와 상관없이 기간 안에 일한 시간만 2배로 셈
const XM0 = K0(XMAS.from), XM1 = K0(XMAS.to) + 864e5;
export const xmWork = (a, b) => Math.max(0, b - a) + Math.max(0, Math.min(b, XM1) - Math.max(a, XM0)) * (XMAS.work - 1);   // a~b 동안 일한 시간 (ms)
export function xmDone(a, u) {   // a부터 u(ms)만큼 일하면 끝나는 시각
  if (a < XM0) { if (u <= XM0 - a) return a + u; u -= XM0 - a; a = XM0; }
  if (a < XM1) { const m = (XM1 - a) * XMAS.work; if (u <= m) return Math.ceil(a + u / XMAS.work); u -= m; a = XM1; }
  return a + u;
}
export const xmMul = (t, k) => (xmasOn(t) ? XMAS[k] : 1);
export const xmHash = s => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
// 이 시각이 들어 있는 한 시간의 선물 상자 { h, start, end } (기간 밖이면 null)
export function xmDrop(t) {
  const h = Math.floor(t / 3600e3), B = XMAS.box, start = h * 3600e3 + Math.floor((B.m0 + xmHash('xm' + h) * (B.m1 - B.m0)) * 60) * 1000;
  return xmasOn(start) ? { h, start, end: start + B.min * 60e3 } : null;
}
// 🎅 크리스마스 특별편성 (2026-12-24 사용자): 기간 동안 매시 15분에 미로가 저절로 열림 (2분 모집 → 17분 출발)
export const XM_SHOW = { m: 15, rec: 2 };
export const xmShowOn = t => xmasOn(t) && Math.floor(t / 60e3) % 60 === XM_SHOW.m;
export const xmShowNext = t => { let s = Math.floor(t / 3600e3) * 3600e3 + XM_SHOW.m * 60e3; if (s + XM_SHOW.rec * 60e3 <= t) s += 3600e3; if (s < K0(XMAS.from)) s = K0(XMAS.from) + XM_SHOW.m * 60e3; return xmasOn(s) ? s : 0; };   // 지금 모집 중이거나 다음에 열리는 시각
// 선물 목록: [무게(서로 비율, 실제 %는 xmGiftOdds), 등급, 종류, 최소, 최대]. 종류 = 재료 id · bgc 이벤트 코인 · tk:<뽑기권> · gdg / ldg 던전 티켓 · rs2 / rs3 변경권 · shard 장비 파편 · x2e / x2g +100% 쿠폰 · gus 등급 업 주문서 · pgt / pst 펫 외형 뽑기권 / 선택권
export const XM_GIFTS = [
  // 2026-12-24 사용자: 수량 팍팍 (재료 · 코인만 처음 값의 약 3~6배, 뽑기권 · 티켓 · 변경권은 1장)
  [8, 'c', 'sap', 100, 200], [8, 'c', 'fruit', 800, 1500], [5, 'c', 'grain', 800, 1500], [4, 'c', 'fiber', 50, 80], [5, 'c', 'ingot', 80, 150], [4, 'c', 'fish_rare', 200, 400], [6, 'c', 'bgc', 30, 60],
  [8, 'n', 'fine_ingot', 20, 30], [5, 'n', 'cut_quartz', 30, 50], [4, 'n', 'acc_ext', 15, 25], [4, 'n', 'shard', 100000, 200000], [2, 'n', 'g:pet', 3, 3], [3, 'n', 'gdg', 1, 1], [3, 'n', 'ldg', 1, 1], [3, 'n', 'tk:lbox', 1, 1], [2, 'n', 'tk:pbox', 1, 1],
  [3.5, 'r', 'special_ingot', 5, 10], [1.5, 'r', 'g:adv', 1, 1], [1.5, 'r', 'tk:lgfish', 1, 1], [1.5, 'r', 'tk:lgcrop', 1, 1], [1.5, 'r', 'rs2', 1, 1], [1, 'r', 'bgc', 150, 150], [.75, 'r', 'x2e', 1, 1], [.75, 'r', 'x2g', 1, 1],
  [.5, 'l', 'special_ingot', 30, 30], [.4, 'l', 'rs3', 1, 1], [.4, 'l', 'cut_diamond', 3, 3], [.3, 'l', 'gus', 1, 1], [.3, 'l', 'pgt', 1, 1], [.1, 'l', 'pst', 1, 1]];
// 묶음: 하나를 같은 확률로 골라 줌 (g:adv 고급 자원 = 미로 상자와 같은 수량 · g:pet 펫 용품)
export const XM_GROUP = { adv: { diamond: 1, ruby: 10, sapphire: 10, emerald: 10, mithril: 10, gold_wood: 7, amethyst: 15, amber: 20, pearl: 100, gold_ore: 120, magic_wood: 150, quartz: 180, silver: 300 }, pet: { pet_feast: 3, pet_shampoo: 3, pet_neck: 3 } };
// 🎅 산타 세트: 상자마다 XM_SANTA_P % 로 아직 없는 부위 하나 (서버가 고름). 6부위를 다 모으면 산타는 아예 안 나오고 나머지 선물만 (2026-12-24 사용자)
export const XM_SANTA = [['santa', 'hat'], ['suit:santa', 'suit'], ['eye:santa', 'eyes'], ['wsk:sword:santa', 'sword'], ['wsk:bow:santa', 'bow'], ['wsk:staff:santa', 'staff']], XM_SANTA_P = 40;
// 실제 확률 목록 [%, 등급, 종류, 최소, 최대] (done = 산타 세트를 다 모은 사람)
export function xmGiftOdds(done) { const tot = XM_GIFTS.reduce((a, x) => a + x[0], 0), k = (done ? 100 : 100 - XM_SANTA_P) / tot, L = XM_GIFTS.map(x => [x[0] * k, ...x.slice(1)]); return done ? L : [...L, [XM_SANTA_P, 's', 'santa', 1, 1]]; }
export const XM_GRADE = { s: ['산타 세트', '#c8323c'], c: ['흔함', '#8a8f98'], n: ['보통', '#3d8f55'], r: ['희귀', '#3b6fd6'], l: ['전설', '#d08a12'] };
export function xmGiftRoll(done, rnd = Math.random) {
  const L = xmGiftOdds(done), tot = L.reduce((a, x) => a + x[0], 0); let y = rnd() * tot, o = L[0];
  for (const x of L) { if ((y -= x[0]) < 0) { o = x; break; } }
  if (o[2].startsWith('g:')) { const G = XM_GROUP[o[2].slice(2)], ids = Object.keys(G), id = ids[Math.floor(rnd() * ids.length)]; return { k: id, g: o[1], n: G[id] }; }
  return { k: o[2], g: o[1], n: o[3] + Math.floor(rnd() * (o[4] - o[3] + 1)) };
}
// 상자 자리: 걸어갈 수 있는 칸(cells) 중 n곳, 서로 떨어지게 (모두 같은 자리를 봄)
export function xmSpots(h, cells) {
  const out = []; for (let i = 0, k = 0; i < XMAS.box.n && k < 400; k++) { const c = cells[Math.floor(xmHash(`${h}|${k}`) * cells.length)]; if (!c || out.some(o => Math.hypot(o[0] - c[0], o[1] - c[1]) < 6)) continue; out.push(c); i++; } return out;
}
