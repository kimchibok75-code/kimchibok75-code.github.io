// §12 장기 경제 모의실험 (지금 설정 그대로, 7 · 30 · 90 · 180일, 시나리오 10개, 씨앗 여러 개)
// 실행 (프로젝트 폴더): node plan/경제검증/C_경매장장기/sim_long.mjs [씨앗수=10]
// 출력: 장기_시나리오.csv (시나리오 × 날짜, 평균 · 최소 · 최대) · 장기_결과.json
// 시작 상태 = 운영 2026-11-30 읽기 전용 자료 (plan/경제검증/data/chars.json, 최근 7일 접속 유저의 레벨 · 보유 골드 · 사냥 시간당 골드 hgr)
// 흐름 크기 = 운영 econ_day 4.6일 차이 (E_운영현황/생성소각_기간차이.csv): 하루 생성 209.4억 · 소각 211.6억 (기록된 키만)
// 모형 · 가정은 README.md '장기 모의실험 가정'에 모두 적음
import fs from 'node:fs';
import { GM_KEYS } from '../../../assets/js/game-legend.js';
import { rng, csv, json, mean, sum, q, gini, topShare } from './lib.mjs';
const SEEDS = +(process.argv[2] || 10), BASE = new URL('../', import.meta.url);
const rd = p => JSON.parse(fs.readFileSync(new URL(p, BASE), 'utf8')), js = v => { try { return typeof v === 'string' ? JSON.parse(v) : v || {}; } catch { return {}; } };
const chars = rd('data/chars.json').filter(c => !c.skip), econ = rd('data/econ_day.json');
const NOW = Math.max(...econ.map(e => e.at)), DAY = 864e5;
const ACT = chars.filter(c => NOW - (+c.seen || 0) < 7 * DAY).map(c => ({ lv: c.lv, gold: c.gold, hg: (js(c.hgr)[0] || 0) * 60, rod: +c.rod || 0, hoe: +c.hoe || 0 }));
const DS = JSON.parse(fs.readFileSync(new URL('./dish_stats.json', import.meta.url), 'utf8'));
const GM1 = Object.fromEntries(GM_KEYS.map(k => [k, .7 * DS.res.g9_hidden.per[k] + .3 * DS.res.g9_meh.per[k]]));   // 요리 1개 기대 증가 (숨겨진 레시피 70% 가정)
const DISH_P = .7 * DS.res.g9_hidden.ldValue + .3 * DS.res.g9_meh.ldValue, DISH_SHOP = DS.res.g9_hidden.fishP + DS.res.g9_hidden.cropP;   // 기준 가치 · 재료를 상점에 팔았을 때 값
const CREATED = 209.4e8, PHI0 = .8, FUND = .01, MKFEE = .05, MKBURN = .04;
// 레벨 구간 중앙값으로 빈 hgr 채움 (운영 표 유형별 중앙)
const bandHG = lv => (lv < 50 ? 10e4 : lv < 100 ? 70e4 : lv < 150 ? 597e4 : lv < 180 ? 2258e4 : 4025e4), HG_MAX = 6454e4;
const DAYS = [7, 30, 90, 180];
const SC = {
  normal: { n: '보통 (생활 소비 1%)', s: .01 },
  hunt: { n: '사냥 위주 (소비 0.3%, 사냥 수입 +20%)', s: .003, huntMul: 1.2 },
  life: { n: '생활 위주 (생활 전문 25%, 소비 2%, 요리 절반은 직접 먹음)', s: .02, lpFrac: .25, selfEat: .5 },
  topSpend: { n: '상위 10%가 공격적으로 씀 (φ .97, 소비 3%, 전설 요리 독점)', s: .01, topPhi: .97, topS: .03, mono: 1 },
  topHoard: { n: '상위 10%가 모아 둠 (φ .4)', s: .01, topPhi: .4 },
  low: { n: '경매장 거래량 적음 (소비 0.2%)', s: .002 },
  over: { n: '과잉 생산 (공급 3배, 소비 1%)', s: .01, supMul: 3 },
  npc1: { n: 'NPC 구매 켬 (예산 5천만, 악용 1명)', s: .01, npcB: 5e7, npcU: .3 },
  npc5: { n: 'NPC 구매 켬 (예산 5천만, 악용 5명 = 예산 다 씀)', s: .01, npcB: 5e7, npcU: 1 },
  inflow: { n: '신규 유입 (하루 0.5명)', s: .01, inflow: .5 },
};
function run(sc, seed) {
  const R = rng(seed), gauss = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R());
  const U = ACT.map(a => ({ ...a, hg: a.hg > 0 ? a.hg : bandHG(a.lv), gm: Object.fromEntries(GM_KEYS.map(k => [k, 0])), dishes: 0, life: 0, stock: 0, sold: 0, npc: 0 }));
  // 생활 전문 지정: 낚싯대 + 호미 단계가 높은 사람 중 (가정) 10% / 생활 위주 25%. 사냥 시간 절반으로
  const nLp = Math.max(1, Math.round(U.length * (sc.lpFrac || .1)));
  U.slice().sort((a, b) => (b.rod + b.hoe) - (a.rod + a.hoe) + (R() - .5) * 4).slice(0, nLp).forEach(u => { u.life = 1; });
  // 수입 크기: 사람별 사냥 시간당 골드 비율로 하루 생성 209.4억을 나눔
  const w = sum(U.map(u => u.hg * (u.life ? .5 : 1))); U.forEach(u => { u.inc = CREATED * u.hg * (u.life ? .5 : 1) / w * (sc.huntMul || 1); });
  const topCut = q(U.map(u => u.inc), .9);
  // 사람별 소각 비율 φ: 지금 보유 골드 ÷ 하루 수입으로 맞춤 (정상 상태 G = I(1−φ)/φ → φ = I/(G+I)), .3~.98 — 운영 보유 분포(지니 .74)를 그대로 이어감
  U.forEach(u => { const i0 = u.inc / (sc.huntMul || 1); u.phi = Math.max(.3, Math.min(.98, i0 / (u.gold + i0))); });
  const T = { fund: 0, burn: 0, mkBurn: 0, trade: 0, npcGold: 0, demand: 0, unsold: 0, dishMade: 0, dishSold: 0, shopLoss: 0 }, snaps = {};
  for (let d = 1; d <= 180; d++) {
    // 신규 유입
    if (sc.inflow) for (let n = sc.inflow + R(); n >= 1; n--) U.push({ lv: 1, gold: 0, hg: 10e4, inc: 10e4 * 17.86, gm: Object.fromEntries(GM_KEYS.map(k => [k, 0])), dishes: 0, life: 0, stock: 0, sold: 0, npc: 0, isNew: 1 });
    let demand = 0, dishPool = 0;
    const sellers = U.filter(u => u.life);
    for (const u of U) {
      // 성장: Lv.200 아래는 하루 +0.5% (신규는 +5%, Lv.100 수준까지), 최상위 시간당 상한 × 17.86시간을 넘지 않음 (가정)
      const capInc = HG_MAX * 17.86 * (sc.huntMul || 1);
      if (u.lv < 200) u.inc = Math.min(capInc, u.inc * (u.isNew && u.inc < 597e4 * 17.86 ? 1.05 : 1.005));
      const gmMul = 1 + (u.gm.atkP + .3 * u.gm.bossP + u.gm.goldP) / 100;   // 미식 스펙 → 사냥 수입 (공격 → 처치 속도, 골드 %)
      const inc = Math.max(0, u.inc * gmMul * Math.exp(.3 * gauss() - .045));
      u.gold += inc;
      if (!u.life) { const s = (u.inc >= topCut && sc.topS) ? sc.topS : sc.s, b = Math.min(u.gold, inc * s); u.gold -= b; u.mk = b; demand += b; }
    }
    // 생활 전문의 공급 능력 (평가 가치 기준 하루): 6,500만 × 공급 배율 (경매장 모의실험 기준: 소비 1%면 판매율 약 75% → 공급 ≈ 수요 × 1.3이 되게)
    const cap = sellers.length * 6.5e7 * (sc.supMul || 1), stock0 = sum(sellers.map(s => s.stock));
    const sales = Math.min(demand, cap + stock0);
    // 팔리지 않은 수요는 구매자에게 돌아감, 팔리지 않은 공급은 재고로 (최대 30일분, 하루 2%는 분해 · 직접 사용으로 빠짐)
    const back = demand - sales; const buyers = U.filter(u => !u.life); const totMk = sum(buyers.map(b => b.mk)) || 1; buyers.forEach(b => { b.gold += back * b.mk / totMk; });
    const stock1 = Math.min(cap * 30, (stock0 + cap - sales) * .98); sellers.forEach(s => { s.stock = stock1 / sellers.length; });
    sellers.forEach(s => { const g = sales / sellers.length * (1 - MKFEE); s.gold += g; s.sold += g; });
    T.trade += sales; T.mkBurn += sales * MKBURN; T.fund += sales * FUND; T.demand += demand;
    // NPC 구매 (켜졌을 때): 새로 생기는 골드 = 예산 × 사용률 (경매장 모의실험: 악용 1명 24~38%, 5명이면 1인 20% × 5 = 100%)
    if (sc.npcB) { const g = sc.npcB * sc.npcU; const ex = sellers.slice(0, sc.npcU >= 1 ? 5 : 1); ex.forEach(s => { s.gold += g * .95 / ex.length; s.npc += g * .95 / ex.length; }); T.npcGold += g; T.burn += g * .05; }
    // 전설 요리: 생활 전문 1.2개/일, 그 밖 최상위 장비 낚시꾼 몇 명 (운영 낚시 횟수 · 장비 분포로 서버 하루 약 5개 기준이 되게)
    for (const s of sellers) { let n = 0; for (let x = 1.2 + R(); x >= 1; x--) n++; T.dishMade += n; const self = Math.round(n * (sc.selfEat || 0)); for (let i = 0; i < self; i++) eat(s); dishPool += n - self; T.shopLoss += n * DISH_SHOP; }
    // 요리 구매자: 독점이면 수입 1위가, 아니면 상위 30% 중 수입 비례 무작위. 값 = 기준 가치 (이미 수요 s 안에 들어 있다고 봄 → 골드 이동은 위 시장에서 처리)
    const top = U.filter(u => !u.life).sort((a, b) => b.inc - a.inc); const pool = top.slice(0, Math.max(1, Math.round(top.length * .3)));
    for (let i = 0; i < dishPool; i++) { const b = sc.mono ? top[0] : wpick(pool, R); eat(b); T.dishSold++; }
    // 소각: 지금 골드의 φ (상위 10%는 시나리오 값), 그중 1%는 금고 (운영과 같이 spend의 1%)
    for (const u of U) { const phi = u.inc >= topCut && sc.topPhi ? sc.topPhi : (u.phi ?? PHI0), sp = u.gold * phi; u.gold -= sp; T.fund += sp * FUND; T.burn += sp * (1 - FUND); }
    if (DAYS.includes(d)) {
      const G = U.map(u => u.gold), gmA = U.map(u => u.gm.atkP), lp = U.filter(u => u.life);
      snaps[d] = { users: U.length, gold: sum(G), gini: gini(G), top10: topShare(G, .1), top1: topShare(G, .01), fund: T.fund, burn: T.burn + T.mkBurn, trade: T.trade, tradeDay: T.trade / d, demandDay: T.demand / d, npcGold: T.npcGold, stock: sum(lp.map(s => s.stock)), lpGoldShare: sum(lp.map(s => s.gold)) / sum(G), lpIncomeDay: sum(lp.map(s => s.sold + s.npc)) / d / lp.length,
        gmMaxAtk: Math.max(...gmA), gmTop1All: Math.max(...U.map(u => sum(GM_KEYS.map(k => u.gm[k])))), gmMedAtk: q(gmA, .5), dishMax: Math.max(...U.map(u => u.dishes)), dishMade: T.dishMade, shopLoss: T.shopLoss, gmMaxGold: Math.max(...U.map(u => u.gm.goldP)), gmMaxExp: Math.max(...U.map(u => u.gm.expP)), gmMaxCrit: Math.max(...U.map(u => u.gm.crit)), gmMaxLucky: Math.max(...U.map(u => u.gm.lucky)) };
    }
  }
  return snaps;
  function eat(u) { u.dishes++; for (const k of GM_KEYS) u.gm[k] += GM1[k]; }
}
function wpick(a, R) { const t = sum(a.map(x => x.inc)); let r = R() * t; for (const x of a) { r -= x.inc; if (r <= 0) return x; } return a[a.length - 1]; }
const rows = [], out = {};
const COLS = [['users', '유저 수'], ['gold', '유저 보유 골드 합'], ['gini', '보유 지니'], ['top10', '상위10% 점유'], ['top1', '상위1% 점유'], ['fund', '마을 금고 누적'], ['burn', '소각 누적'], ['tradeDay', '경매장 하루 거래액'], ['demandDay', '하루 생활 수요(구매 시도)'], ['npcGold', 'NPC가 만든 골드 누적'], ['stock', '판매자 재고(평가가치)'], ['lpGoldShare', '생활 전문 골드 점유'], ['lpIncomeDay', '생활 전문 1인 하루 판매수입'], ['dishMade', '전설 요리 누적'], ['dishMax', '1인 최다 먹은 수'], ['gmMaxAtk', '미식 공격력% 최고'], ['gmMedAtk', '미식 공격력% 중앙'], ['gmMaxGold', '미식 골드% 최고'], ['gmMaxExp', '미식 경험치% 최고'], ['gmMaxCrit', '미식 치명%p 최고'], ['gmMaxLucky', '미식 대박%p 최고'], ['gmTop1All', '미식 합계 최고'], ['shopLoss', '요리로 빠진 상점 판매 골드(재료값)']];
for (const [k, sc] of Object.entries(SC)) {
  const rs = []; for (let s = 0; s < SEEDS; s++) rs.push(run(sc, 7000 + s * 31));
  out[k] = { n: sc.n, sc, runs: rs };
  for (const d of DAYS) { const v = c => rs.map(r => r[d][c]); rows.push([sc.n, d, ...COLS.flatMap(([c]) => { const a = v(c); return [mean(a), Math.min(...a), Math.max(...a)]; })]); }
  console.log(sc.n, '180d gold', (mean(rs.map(r => r[180].gold)) / 1e8).toFixed(1) + '억', 'gini', mean(rs.map(r => r[180].gini)).toFixed(3), 'gmAtk', mean(rs.map(r => r[180].gmMaxAtk)).toFixed(2));
}
csv('장기_시나리오.csv', ['시나리오', '날짜', ...COLS.flatMap(([, n]) => [n + ' 평균', n + ' 최소', n + ' 최대'])], rows);
json('장기_결과.json', { GM1, DISH_P, DISH_SHOP, start: { users: ACT.length, gold: sum(ACT.map(a => a.gold)), gini: gini(ACT.map(a => a.gold)) }, out });
