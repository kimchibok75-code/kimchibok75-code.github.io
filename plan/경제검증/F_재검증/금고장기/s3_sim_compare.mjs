// §3 7 · 30 · 90 · 180일 장기 모의실험: 변경 전 코드 vs 변경 후 코드 (같은 씨앗 · 같은 시작 자산 · 같은 플레이 가정)
// 실행 (프로젝트 폴더): node plan/경제검증/F_재검증/금고장기/s3_sim_compare.mjs [씨앗수=10]   (먼저 r4_recon.mjs)
// 바탕 = plan/경제검증/C_경매장장기/sim_long.mjs의 run() 그대로 (사람별 소각 비율 φ · 생활 전문 10% · 경매장 · 전설 요리 · 금고 1%)
// 바뀐 점: ① 변경 전/후 자료를 같은 함수에 넣음 ② 운영에서 찾은 기록 없던 흐름(도둑 사건 지급 · 정직 기부)을 '실제 경제'로 두 버전 모두에 넣음
//          ③ 강화 · 뽑기 소각 감소 · 상위 성장 완료 시나리오 ④ 기록 회계 잔차(예전 키만 vs 지금 키)를 따로 셈
// 인원: 활성 40명을 사람마다 따로 계산 (수입 · 소비 · 보유). 동시 접속 평균 16.2명은 '하루 접속 시간 = 16.2 × 24 = 388.8시간'과 경매장 결과(동시 접속을 넣은 sim_market) 축척에만 씀 — 둘을 섞지 않음
// 출력: s3_장기_전후비교.csv (시나리오 × 버전 × 날짜, 평균 · 최소 · 최대) · s3_전후_차이.csv · s3_신규접근성.csv · s3_결과.json
import fs from 'node:fs';
import { GM_KEYS } from '../../../../assets/js/game-legend.js';
import { rd, rdText, parseCsv, js, csv, json, rng, sum, mean, q, gini, topShare, E8, DAY } from './lib.mjs';
const SEEDS = +(process.argv[2] || 10);
const R4 = JSON.parse(fs.readFileSync(new URL('./r4_결과.json', import.meta.url), 'utf8'));
const chars = rd('data/chars.json').filter(c => !c.skip), econ = rd('data/econ_day.json');
const NOW = Math.max(...econ.map(e => e.at));
const ACT = chars.filter(c => NOW - (+c.seen || 0) < 7 * DAY).map(c => ({ lv: c.lv, gold: c.gold, hg: (js(c.hgr)[0] || 0) * 60, rod: +c.rod || 0, hoe: +c.hoe || 0 }));
const N_ACT = ACT.length, CCU = 16.2, HOURS = CCU * 24;   // 동시 접속 → 하루 접속 시간 합 (1인 평균 HOURS / N_ACT)
// ── 변경 전 / 후 자료 ──
const mk = (dir) => {
  const DS = JSON.parse(fs.readFileSync(new URL(`../../${dir}C_경매장장기/dish_stats.json`, import.meta.url), 'utf8'));
  const sum2 = parseCsv(rdText(`${dir}C_경매장장기/경매장_요약.csv`)), cat = parseCsv(rdText(`${dir}C_경매장장기/경매장_분류별.csv`));
  const r50 = n => sum2.find(r => r[0] === '50' && r[2] === n);   // 활성 50명(동시 21.9) 줄 = 운영 40명(16.2)에 가장 가까움 → × 40/50
  const base = r50('NPC 끔 (운영 기본)'), ex = r50('NPC 켬 5천만 + 악용 1명(싼 가구 −50%)');
  const cb = cat.filter(r => r[0] === '50' && r[1] === 'NPC 끔 (운영 기본)'), buy = k => +(cb.find(r => r[2] === k)?.[13] || 0), st = k => +(cb.find(r => r[2] === k)?.[5] || 0);
  const tot = sum(['acc', 'furn', 'food', 'raw', 'ld'].map(buy));
  const qual = parseCsv(rdText(`${dir}B_제작품질/6_품질별_가치·원가.csv`)).slice(1).filter(r => r[1] === '0' && /^make_(ring|neck|ear|brace)_/.test(r[0]));
  return {
    GM1: Object.fromEntries(GM_KEYS.map(k => [k, .7 * DS.res.g9_hidden.per[k] + .3 * DS.res.g9_meh.per[k]])), DISH_SHOP: DS.res.g9_hidden.fishP + DS.res.g9_hidden.cropP,
    transfer30: +base[3] * N_ACT / 50, npcUse: +ex[8] / 100, listEnd: +base[9] * N_ACT / 50, listVal: +base[10] * N_ACT / 50,
    hqShare: (buy('acc') + buy('furn')) / tot, sellAcc: st('acc'), sellFurn: st('furn'),
    accMid: { 보통: q(qual.filter(r => r[2] === '보통').map(r => +r[4]), .5), 우수함: q(qual.filter(r => r[2] === '우수함').map(r => +r[4]), .5) },
  };
};
const V = { before: { n: '변경 전', ...mk('변경전/') }, after: { n: '변경 후', ...mk('') } };
// 생활 전문 공급 능력(평가 가치/일): 예전 6,500만. 변경 후는 경매장 모의실험의 30일 이전액 비율만큼 (평가 가치 기준이 바뀌어 같은 제작이 더 낮은 값)
V.before.cap = 6.5e7; V.after.cap = 6.5e7 * V.after.transfer30 / V.before.transfer30;
// ── 운영 흐름 ──
const CREATED = 209.4e8, PHI0 = .8, FUND = .01, MKFEE = .05, MKBURN = .04, EG = .84;   // EG = 소비 중 강화 · 뽑기 몫 (운영 기록 176.7 / 211)
const HS_PAY = R4.perDay.pay, HS_DON = R4.perDay.hon, LOST = R4.perDay.lost;
const bandHG = lv => (lv < 50 ? 10e4 : lv < 100 ? 70e4 : lv < 150 ? 597e4 : lv < 180 ? 2258e4 : 4025e4), HG_MAX = 6454e4;
const jpW = lv => lv <= 50 ? 0 : Math.max(.5, 10 - 9.5 * (lv - 51) / Math.max(1, 200 - 51));   // 잭팟 확률 가중 (Lv.50 0% · Lv.51 10% → 1위 레벨 0.5%), 분수는 누구나 5분마다라 횟수는 같다고 봄
const ramp = (t, a, b, r) => t <= a ? 1 : t >= b ? r : 1 - (1 - r) * (t - a) / (b - a);
const DAYS = [7, 30, 90, 180];
const SC = {
  base: { n: '기본 (생활 소비 1%, 소각 지금 그대로)', s: .01 },
  b75: { n: '강화·뽑기 소각 75%', s: .01, eg: .75 },
  b50: { n: '강화·뽑기 소각 50%', s: .01, eg: .5 },
  b25: { n: '강화·뽑기 소각 25%', s: .01, eg: .25 },
  topDone: { n: '상위(Lv.180+) 성장 완료: 60~150일에 그들 강화·뽑기 → 20%', s: .01, topDone: [60, 150, .2] },
  topFast: { n: '상위 성장 완료 빠름: 30~90일에 → 20%', s: .01, topDone: [30, 90, .2] },
  npc1: { n: 'NPC 구매 켬 (예산 5천만, 악용 1명)', s: .01, npcB: 5e7, npc: 1 },
  inflow: { n: '신규 유입 (하루 0.5명)', s: .01, inflow: .5 },
};
function run(sc, ver, seed) {
  const R = rng(seed), gauss = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R());
  const newU = () => ({ lv: 1, gold: 0, hg: 10e4, inc: 10e4 * 17.86, gm: Object.fromEntries(GM_KEYS.map(k => [k, 0])), dishes: 0, life: 0, stock: 0, sold: 0, npc: 0, isNew: 1, born: 0 });
  const U = ACT.map(a => ({ ...a, hg: a.hg > 0 ? a.hg : bandHG(a.lv), gm: Object.fromEntries(GM_KEYS.map(k => [k, 0])), dishes: 0, life: 0, stock: 0, sold: 0, npc: 0 }));
  const nLp = Math.max(1, Math.round(U.length * .1));
  U.slice().sort((a, b) => (b.rod + b.hoe) - (a.rod + a.hoe) + (R() - .5) * 4).slice(0, nLp).forEach(u => { u.life = 1; });
  const w = sum(U.map(u => u.hg * (u.life ? .5 : 1))); U.forEach(u => { u.inc = CREATED * u.hg * (u.life ? .5 : 1) / w; u.top = u.lv >= 180; });
  const topCut = q(U.map(u => u.inc), .9);
  U.forEach(u => { u.phi = Math.max(.3, Math.min(.98, u.inc / (u.gold + u.inc))); });
  const T = { fund: 0, burn: 0, mkBurn: 0, trade: 0, npcGold: 0, dishMade: 0, created: 0, hs: 0, hon: 0, residOld: 0, residNew: 0, gold0: sum(U.map(u => u.gold)) }, snaps = {};
  for (let d = 1; d <= 180; d++) {
    if (sc.inflow) for (let n = sc.inflow + R(); n >= 1; n--) { const nu = newU(); nu.born = d; U.push(nu); }
    let demand = 0, dishPool = 0; const sellers = U.filter(u => u.life);
    for (const u of U) {
      const capInc = HG_MAX * 17.86;
      if (u.lv < 200) u.inc = Math.min(capInc, u.inc * (u.isNew && u.inc < 597e4 * 17.86 ? 1.05 : 1.005));
      const gmMul = 1 + (u.gm.atkP + .3 * u.gm.bossP + u.gm.goldP) / 100;
      const inc = Math.max(0, u.inc * gmMul * Math.exp(.3 * gauss() - .045));
      u.gold += inc; T.created += inc;
      if (!u.life) { const b = Math.min(u.gold, inc * sc.s); u.gold -= b; u.mk = b; demand += b; }
    }
    // 도둑 사건 (실제로 있었던 흐름, 두 버전 같음): 잭팟 확률 가중으로 지급, 정직 기부는 같은 가중 × 보유 골드 비례로 빠짐
    { const ws = U.map(u => jpW(u.lv || 1)), wt = sum(ws) || 1; U.forEach((u, i) => { u.gold += HS_PAY * ws[i] / wt; });
      const wg = U.map((u, i) => ws[i] * u.gold), tg = sum(wg) || 1; U.forEach((u, i) => { u.gold -= Math.min(u.gold, HS_DON * wg[i] / tg); });
      T.hs += HS_PAY; T.hon += HS_DON; }
    const cap = sellers.length * ver.cap, stock0 = sum(sellers.map(s => s.stock)), sales = Math.min(demand, cap + stock0);
    const back = demand - sales, buyers = U.filter(u => !u.life), totMk = sum(buyers.map(b => b.mk || 0)) || 1; buyers.forEach(b => { b.gold += back * (b.mk || 0) / totMk; });
    const stock1 = Math.min(cap * 30, (stock0 + cap - sales) * .98); sellers.forEach(s => { s.stock = stock1 / sellers.length; });
    sellers.forEach(s => { const g = sales / sellers.length * (1 - MKFEE); s.gold += g; s.sold += g; });
    T.trade += sales; T.mkBurn += sales * MKBURN; T.fund += sales * FUND;
    if (sc.npcB) { const g = sc.npcB * ver.npcUse; const ex = sellers.slice(0, 1); ex.forEach(s => { s.gold += g * .95; s.npc += g * .95; }); T.npcGold += g; T.burn += g * .05; }
    for (const s of sellers) { let n = 0; for (let x = 1.2 + R(); x >= 1; x--) n++; T.dishMade += n; dishPool += n; }
    const top = U.filter(u => !u.life).sort((a, b) => b.inc - a.inc), pool = top.slice(0, Math.max(1, Math.round(top.length * .3)));
    for (let i = 0; i < dishPool; i++) eat(wpick(pool, R));
    // 소각: φ × 보유 (강화 · 뽑기 몫 EG만 시나리오 배율), 그중 1%는 금고 숫자로 (유저 부담은 그대로)
    let spentDay = 0;
    for (const u of U) {
      let f = sc.eg ?? 1; if (sc.topDone && u.top) f *= ramp(d, ...sc.topDone);
      const phi = (u.phi ?? PHI0) * (1 - EG * (1 - f)), sp = u.gold * phi; u.gold -= sp; spentDay += sp; T.fund += sp * FUND; T.burn += sp;
    }
    // 기록 회계 잔차: 예전 코드는 도둑 지급 · 정직 기부 · 쓰러짐을 안 셈 → (실제 − 기록) 누적. 지금 코드는 jpHsG · hsOutG · lostG를 셈 → 남는 것은 goldUnk (운영 4.6일 0.003억 = 거의 0)
    T.residOld += HS_PAY - HS_DON - LOST; T.residNew += R4.unknown / R4.days;
    if (DAYS.includes(d)) {
      const G = U.map(u => u.gold), lp = U.filter(u => u.life), gmA = U.map(u => u.gm.atkP), news = U.filter(u => u.isNew);
      snaps[d] = { users: U.length, gold: sum(G), netGold: sum(G) - T.gold0, gini: gini(G), top10: topShare(G, .1), top1: topShare(G, .01), fund: T.fund, burn: T.burn + T.mkBurn, created: T.created + T.hs, trade: T.trade, tradeDay: T.trade / d, hqTradeDay: T.trade / d * ver.hqShare,
        stock: sum(lp.map(s => s.stock)), lpIncomeDay: sum(lp.map(s => s.sold + s.npc)) / d / lp.length, lpGoldShare: sum(lp.map(s => s.gold)) / sum(G), npcGold: T.npcGold,
        gmMaxAtk: Math.max(...gmA), gmMedAtk: q(gmA, .5), gmMaxAtkB10: 10 * (1 - Math.exp(-Math.max(...gmA) / 10)), gmTop1All: Math.max(...U.map(u => sum(GM_KEYS.map(k => u.gm[k])))), dishMade: T.dishMade,
        newGoldMed: news.length ? q(news.map(u => u.gold), .5) : 0, newVsMed: news.length ? q(news.map(u => u.gold), .5) / Math.max(1, q(G, .5)) : 0,
        residOld: T.residOld, residNew: T.residNew };
    }
  }
  return snaps;
  function eat(u) { u.dishes++; for (const k of GM_KEYS) u.gm[k] += ver.GM1[k]; }
}
function wpick(a, R) { const t = sum(a.map(x => x.inc)); let r = R() * t; for (const x of a) { r -= x.inc; if (r <= 0) return x; } return a[a.length - 1]; }
const COLS = [['users', '유저 수'], ['gold', '통화량(유저 보유 골드)'], ['netGold', '보유 골드 순증(시작 대비)'], ['fund', '마을 금고 새 적립 누적'], ['gini', '보유 지니'], ['top10', '상위10% 점유'], ['top1', '상위1% 점유'], ['created', '생성 누적(도둑 지급 포함)'], ['burn', '소각 누적'],
  ['tradeDay', '경매장 하루 거래액'], ['hqTradeDay', '고가 제작품(장신구·가구) 하루 거래액'], ['stock', '판매자 재고(평가가치)'], ['lpIncomeDay', '생활 전문 1인 하루 판매수입'], ['lpGoldShare', '생활 전문 골드 점유'], ['npcGold', 'NPC가 만든 골드 누적'],
  ['dishMade', '전설 요리 누적'], ['gmMaxAtk', '미식 공격력% 최고(원시)'], ['gmMaxAtkB10', '미식 공격력% 최고(B10 연착륙 적용 시)'], ['gmMedAtk', '미식 공격력% 중앙'], ['gmTop1All', '미식 합계 최고'], ['newGoldMed', '신규 유입 보유 중앙'], ['newVsMed', '신규 보유 ÷ 전체 중앙'],
  ['residOld', '기록 회계 잔차 누적(예전 기록 키)'], ['residNew', '기록 회계 잔차 누적(지금 기록 키)']];
const rows = [], diff = [], out = {};
for (const [k, sc] of Object.entries(SC)) {
  out[k] = {};
  for (const [vk, ver] of Object.entries(V)) {
    const rs = []; for (let s = 0; s < SEEDS; s++) rs.push(run(sc, ver, 7000 + s * 31));
    out[k][vk] = rs;
    for (const d of DAYS) { const v = c => rs.map(r => r[d][c]); rows.push([sc.n, ver.n, d, ...COLS.flatMap(([c]) => { const a = v(c); return [mean(a), Math.min(...a), Math.max(...a)]; })]); }
  }
  for (const d of DAYS) { const m = (vk, c) => mean(out[k][vk].map(r => r[d][c])); diff.push([sc.n, d, ...['gold', 'netGold', 'fund', 'top10', 'tradeDay', 'hqTradeDay', 'stock', 'lpIncomeDay', 'gmMaxAtk', 'residOld', 'residNew'].flatMap(c => [m('before', c), m('after', c), m('after', c) - m('before', c)])]); }
  const m = (vk, c) => mean(out[k][vk].map(r => r[180][c]));
  console.log(sc.n, '| 180일 통화량 전', E8(m('before', 'gold')), '→ 후', E8(m('after', 'gold')), '· 하루 거래 전', E8(m('before', 'tradeDay')), '→ 후', E8(m('after', 'tradeDay')), '· 생활 1인 하루', E8(m('before', 'lpIncomeDay')), '→', E8(m('after', 'lpIncomeDay')), '· 금고 적립', E8(m('after', 'fund')));
}
csv('s3_장기_전후비교.csv', ['시나리오', '버전', '날짜', ...COLS.flatMap(([, n]) => [n + ' 평균', n + ' 최소', n + ' 최대'])], rows);
csv('s3_전후_차이.csv', ['시나리오', '날짜', ...['통화량', '보유 순증', '금고 적립', '상위10%', '하루 거래액', '고가 제작품 하루 거래액', '판매자 재고', '생활 전문 1인 하루', '미식 공격력 최고', '회계 잔차(예전 키)', '회계 잔차(지금 키)'].flatMap(n => [n + ' 전', n + ' 후', n + ' 차이'])], diff);
// 신규 접근성 (정적 비교): Lv.50 미만 사냥 시간당 골드(운영 중앙 10만, 초보자 버프 포함)로 보통 · 우수 장신구 평가 가치 중앙을 사는 데 걸리는 시간
const NEW_HG = 10e4, MID_HG = 597e4;
const acc = []; for (const [vk, ver] of Object.entries(V)) for (const qn of ['보통', '우수함']) acc.push([ver.n, qn, Math.round(ver.accMid[qn]), Math.round(ver.accMid[qn] / NEW_HG * 10) / 10, Math.round(ver.accMid[qn] / MID_HG * 100) / 100]);
acc.push(['참고', '경매장 장신구 판매율%(50명 모형)', `${V.before.sellAcc} → ${V.after.sellAcc}`, '', '']); acc.push(['참고', '경매장 가구 판매율%', `${V.before.sellFurn} → ${V.after.sellFurn}`, '', '']);
acc.push(['참고', '30일 끝 열린 매물 수(40명 축척)', `${V.before.listEnd.toFixed(0)} → ${V.after.listEnd.toFixed(0)}`, '', '']);
csv('s3_신규접근성.csv', ['버전', '품질', '평가가치 중앙(장신구, 생활 Lv.0 제작)', '신규(Lv.50 미만) 사냥 몇 시간', '중위(Lv.100~149) 사냥 몇 시간'], acc);
json('s3_결과.json', { assume: { N_ACT, CCU, HOURS, hoursPerUser: HOURS / N_ACT, impliedHuntHoursPerUserFromCreated: CREATED / sum(ACT.map(a => a.hg > 0 ? a.hg : bandHG(a.lv))), HS_PAY, HS_DON, LOST, EG }, ver: Object.fromEntries(Object.entries(V).map(([k, v]) => [k, { cap: v.cap, transfer30: v.transfer30, npcUse: v.npcUse, hqShare: v.hqShare, listEnd: v.listEnd, accMid: v.accMid }])), mean180: Object.fromEntries(Object.entries(out).map(([k, o]) => [k, Object.fromEntries(Object.entries(o).map(([vk, rs]) => [vk, Object.fromEntries(COLS.map(([c]) => [c, mean(rs.map(r => r[180][c]))]))]))])) });
