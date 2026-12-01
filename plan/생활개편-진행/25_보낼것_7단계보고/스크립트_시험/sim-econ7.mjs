// 생활 7단계 경제 분석 (2026-11-25 GPT 7단계 1 · 3~11번): node plan/sim-econ7.mjs [반복=5]
// 출력: plan/생활개편-진행/20_품질별가격_및_희소성분석.csv · 21_유저유형별_구매력및성장시간.csv · 22_장신구및가구_최종가격후보.csv · sim-econ7-결과.json
// 초기 조건 = 2026-11-25 운영 익명 자료 (13_운영_수입데이터): 활동 49명, 11-17부터 8일 누적 수입 상위1 32.5억 · 상위3 평균 26.97억 · 상위10 평균 17.34억 · 전체 240.6억
//   하루 수입 = 누적 ÷ 8일 (기간이 다른 G키끼리는 섞지 않음). 기존 뽑기 · 강화 지출은 '생활에 쓰는 비율' 밖으로 둠 (생활 소비 비율 1 · 5 · 10 · 20 · 30% 후보)
import fs from 'node:fs';
import { LIFE_DATA } from '../assets/js/game-life-data.js';
import { RECIPES, recB, evalOf, optF, QV, qualOdds, rollAcc, ACC_BY, CRAFT } from '../assets/js/game-craft.js';
import { MAT_BY } from '../assets/js/game-life.js';
import { mkFee, MK_Q_MARGIN, MK_DISC } from '../assets/js/game-market.js';
const RUNS = +(process.argv[2] || 5), OUT = 'plan/생활개편-진행/', Q = ['rough', 'normal', 'good', 'great', 'master', 'legend'], QN = { rough: '조잡함', normal: '보통', good: '우수함', great: '뛰어남', master: '걸작', legend: '전설' };
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const csv = (f, rows) => fs.writeFileSync(OUT + f, '﻿' + rows.map(r => r.map(x => { const s = String(x ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(',')).join('\n'));
const lvC = lv => ({ life: { lx: { xp: Object.fromEntries(['fish', 'wood', 'mine', 'farm'].map(k => [k, LIFE_DATA.xpTotal[Math.min(100, lv)]])) } } });
const accR = RECIPES.filter(r => r.acc && RECIPES.find(q => q.out === r.out) === r), furR = RECIPES.filter(r => r.furn);
// ── 1) 품질별 가격 · 희소성 (20번 CSV) ──
const rows20 = [['종류', '아이템', '제작법', '제작 원가 B', '제작 시간(초)', ...Q.flatMap(q => [`${QN[q]} 평가 가치(옵션 보통)`]), '생활Lv40 전설 확률', '생활Lv70 전설 확률', '생활Lv100 전설 확률', 'Lv100 걸작 1개 평균 제작 수', 'Lv100 전설 1개 평균 제작 수', 'Lv100 전설 1개 평균 재료비', '전설 1개 얻는 동안 나온 다른 품질을 평가 가치 50%에 판 몫을 뺀 순비용(음수 = 이익)', '전설 중 최고급 옵션(계수 1.45↑ = 상위 약 1%) 비율', '최고급 전설 1개 평균 제작 수']];
const optStat = {};
for (const r of [...accR, ...furR]) {
  const B = recB(r), odds = lv => Object.fromEntries(qualOdds(lvC(lv), r)), o100 = odds(100), kind = r.acc ? 'acc' : 'furn';
  const val = q => evalOf(r.out, { b: B, q, o: r.acc ? Array(LIFE_DATA.quality.find(x => x.id === q).opts).fill({ k: 'attack', z: .5 }).map((o, i) => ({ k: ['attack', 'hp', 'crit', 'pdef'][i], z: .5 })) : [] });
  let top = 0, legN = 0; if (r.acc) { for (let i = 0; i < 3000; i++) { const x = rollAcc(lvC(100), r, 'sim' + r.id, i, [['legend', 1]]); legN++; if (optF(x.o) >= 1.45) top++; } optStat[r.id] = top / legN; }
  const pL = o100.legend, other = Q.filter(q => q !== 'legend').reduce((a, q) => a + o100[q] * val(q), 0) / pL;
  rows20.push([kind === 'acc' ? '장신구' : '가구', r.n, r.id, B, r.sec, ...Q.map(val), odds(40).legend.toFixed(4), odds(70).legend.toFixed(4), pL.toFixed(4), Math.round(1 / o100.master), Math.round(1 / pL), Math.round(B / pL), Math.round(B / pL - other * .5), r.acc ? (optStat[r.id] * 100).toFixed(1) + '%' : '-', r.acc && optStat[r.id] ? Math.round(1 / pL / optStat[r.id]) : '-']);
}
csv('20_품질별가격_및_희소성분석.csv', rows20);
// 최고 생활 레벨 하루 전설 공급: 시간은 넉넉(30~60초) → 재료가 한계. 채광 8시간/일(구리 128 · 수정 13/시간 기준)로 만들 수 있는 구리 반지 수
const ring = RECIPES.find(r => r.id === 'make_ring_copper'), copperDay = 128 * 8, ringsDay = Math.floor(copperDay / (ring.in.ingot * 3)), legDay = ringsDay * Object.fromEntries(qualOdds(lvC(100), ring)).legend;
// ── 2) 판매 후보 (22번 CSV) ──
const rows22 = [['종류', '아이템', '품질', '제작 원가 B', '평가 가치 최저(옵션 나쁨)', '평가 가치 보통', '평가 가치 최고(옵션 최고)', '등록 가능 최저(−50%)', '등록 가능 최고', '경매장 마진 상한%']];
for (const r of [...accR, ...furR]) { const B = recB(r); for (const q of Q) { const n = LIFE_DATA.quality.find(x => x.id === q).opts, mk = z => evalOf(r.out, { b: B, q, o: r.acc ? Array(n).fill(0).map((_, i) => ({ k: z === 1 ? ['attack', 'crit_dmg', 'boss_dmg', 'atk_speed'][i] : ['move', 'pdef', 'mdef', 'fish_xp'][i], z })) : [] });
  const lo = mk(0), mid = evalOf(r.out, { b: B, q, o: r.acc ? Array(n).fill({ k: 'hp', z: .5 }) : [] }), hi = mk(1); rows22.push([r.acc ? '장신구' : '가구', r.n, QN[q], B, lo, mid, hi, Math.ceil(lo * (1 - MK_DISC / 100)), Math.floor(hi * (1 + MK_Q_MARGIN[q] / 100)), MK_Q_MARGIN[q]]); } }
csv('22_장신구및가구_최종가격후보.csv', rows22);
// ── 3) 유저 유형 · 구매력 (21번 CSV) ──
const DAY = { top1: 32.5e8 / 8, top3: 26.97e8 / 8, top10: 17.34e8 / 8, mid: 240.6e8 / 49 / 8 * .45, newbie: 2e6, lifePro: 5e6 };   // 중위 = 전체 평균의 약 45% (분포가 위로 치우침), 신규 · 생활 전문은 가정
const SLOT_COST = LIFE_DATA.slots.reduce((a, s) => a + s.cost, 0), medAcc = accR.map(r => recB(r)).sort((a, b) => a - b)[accR.length >> 1], accEval = (q, top) => evalOf('ring_diamond', { b: medAcc, q, o: Array(LIFE_DATA.quality.find(x => x.id === q).opts).fill(0).map((_, i) => ({ k: ['attack', 'crit_dmg', 'boss_dmg', 'atk_speed'][i], z: top ? 1 : .5 })) });
const SETS = [['기본 6부위 보통', 6, 'normal', 0], ['17부위 보통', 17, 'normal', 1], ['17부위 우수함', 17, 'good', 1], ['17부위 뛰어남', 17, 'great', 1], ['17부위 걸작', 17, 'master', 1], ['17부위 전설', 17, 'legend', 1], ['17부위 최상급 옵션 전설', 17, 'legend', 2]];
const furnSet = q => furR.reduce((a, r) => a + evalOf(r.out, { b: recB(r), q }), 0);
const rows21 = [['구성', '총비용(평가 가치 기준)', ...['top1', 'top3', 'top10', 'mid', 'newbie'].flatMap(t => [1, 5, 10, 20, 30].map(p => `${({ top1: '상위1', top3: '상위3 평균', top10: '상위10 평균', mid: '중위권', newbie: '신규' })[t]} 생활소비 ${p}% 일수`))]];
const cost = [...SETS.map(([nm, n, q, s]) => [nm, n * accEval(q, s === 2) + (s ? SLOT_COST : 0)]), ...['normal', 'good', 'great', 'master', 'legend'].map(q => [`가구 14종 ${QN[q]}`, furnSet(q)])];
for (const [nm, c] of cost) rows21.push([nm, Math.round(c), ...['top1', 'top3', 'top10', 'mid', 'newbie'].flatMap(t => [1, 5, 10, 20, 30].map(p => (c / (DAY[t] * p / 100)).toFixed(1)))]);
csv('21_유저유형별_구매력및성장시간.csv', rows21);
// ── 4) 시장 모형 (유저 유형별 구매 · 판매, 여러 씨앗) ──
// 판매자: 생활 전문(생활 Lv90, 하루 6시간 채집 → 재료로 장신구 · 가구 제작) · 자동 생활 중심(Lv60, 보호기 정산 재료) · 일부 고레벨 전투 유저(Lv40 부업)
// 구매자: 칸마다 지금 품질보다 좋고, 가격이 '하루 생활 예산 × 대기 일수 한도' 안이면 산다 (가장 비싼 매물을 늘 사지 않음: 같은 품질에서 싼 것부터, 성능 이득 대비 가격)
// 판매자는 평가 가치 × 1.0으로 올리고, 2일 안 팔리면 하루 10%씩 내림 (최저 −50%). 수수료 5% (소각 4% · 금고 1%)
function market(N, days, share, seed) {
  const R = mulberry(seed), TYPES = [['newbie', .2, 0], ['mid', .3, 0], ['high', .25, 0], ['ranker', .1, 0], ['lifePro', .08, 90], ['autoLife', .07, 60]];
  const users = []; let id = 0; for (const [t, f, lv] of TYPES) for (let k = 0; k < Math.max(t === 'lifePro' || t === 'ranker' ? 1 : 0, Math.round(N * f)); k++) users.push({ id: id++, t, lv, gold: 0, slots: Array(t === 'newbie' ? 6 : 17).fill(null), furn: {}, sold: 0, stock: [], firstAcc: null, legAt: null, furnLegAt: null, spent: 0 });
  // 하루 수입은 운영 자료 (상위10 = 고레벨, 상위3 = 랭커), 생활 전문 · 자동 생활은 생활 수입(작물 · 낚시)만 → 실제로는 거의 0 (판매 수익이 주 수입)
  const inc = { newbie: DAY.newbie, mid: DAY.mid, high: DAY.top10 * .6, ranker: DAY.top3, lifePro: DAY.lifePro, autoLife: DAY.newbie * 2 };
  const CAP = { lifePro: 30, autoLife: 15, high: 10 }, STOCK = { lifePro: 90, autoLife: 30, high: 5 };   // 동시 등록 수 (MK.slots) · 가진 재고가 이만큼이면 제작을 쉼
  let book = [], stat = { sold: {}, wait: {}, listed: {}, transfer: 0, burn: 0, food: 0 }, sat = null;
  const qi = q => Q.indexOf(q);
  for (let d = 1; d <= days; d++) {
    for (const u of users) u.gold += inc[u.t] * share;   // 생활에 쓰는 몫만 (뽑기 · 강화는 따로)
    // 공급: 생활 전문 하루 28개(재료 한계, 6시간 채집) · 자동 생활 6개 · 고레벨 전투 부업 1개. 재고가 많으면 제작을 쉼
    for (const u of users) { const n = u.t === 'lifePro' ? 28 : u.t === 'autoLife' ? 6 : u.t === 'high' ? 1 : 0; for (let i = 0; i < n && u.stock.length < (STOCK[u.t] || 0); i++) {
      const isAcc = R() < .7, r = isAcc ? accR[Math.floor(R() * accR.length)] : furR[Math.floor(R() * furR.length)], odds = qualOdds(lvC(u.lv || 40), r); let x = R(), q = 'legend'; for (const [k, p] of odds) { if (x < p) { q = k; break; } x -= p; }
      const z = R(), V = evalOf(r.out, { b: recB(r), q, o: isAcc ? Array(LIFE_DATA.quality.find(y => y.id === q).opts).fill(0).map(() => ({ k: ['attack', 'hp', 'crit', 'pdef', 'fish_xp', 'boss_dmg'][Math.floor(R() * 6)], z })) : [] });
      u.stock.push({ seller: u.id, isAcc, tpl: r.out, q, V, P: V, made: d }); stat.listed[q] = (stat.listed[q] || 0) + 1; } }
    // 등록: 72시간 지나면 내려 재고로 → 다음 날 10% 싸게 다시 (평가 가치 −50%까지). 칸이 남는 만큼 품질 높은 것부터
    for (const it of book) if (d - it.at >= 3) { it.P = Math.max(Math.ceil(it.V * .5), Math.round(it.P * .9)); users[it.seller].stock.push(it); it.gone = 1; }
    book = book.filter(x => !x.gone);
    for (const u of users) { if (!CAP[u.t]) continue; const on = book.filter(x => x.seller === u.id).length; u.stock.sort((a, b) => b.V - a.V); while (on + 0 < CAP[u.t] && u.stock.length && book.filter(x => x.seller === u.id).length < CAP[u.t]) { const it = u.stock.shift(); it.at = d; book.push(it); } }
    // 수요: 하루 최대 3번. 가장 낮은 칸을 올리는 매물 중 '모은 돈의 60% 안'에서 가장 높은 품질, 같은 품질이면 가장 싼 것. 가구는 종류마다 지금보다 좋은 것
    for (const u of users.filter(x => !['lifePro', 'autoLife'].includes(x.t))) for (let k = 0; k < 3; k++) {
      const worst = Math.min(...u.slots.map(s => (s ? qi(s) : -1))), lim = u.gold * .6;
      const cand = book.filter(it => it.P <= lim && (it.isAcc ? qi(it.q) > worst : !u.furn[it.tpl] || qi(u.furn[it.tpl]) < qi(it.q))).sort((a, b) => (qi(b.q) - qi(a.q)) || (a.P - b.P));
      const it = cand[0]; if (!it || R() < .15) break;
      book = book.filter(x => x !== it); u.gold -= it.P; u.spent += it.P; const F = mkFee(it.P); stat.transfer += F.seller; stat.burn += F.burn; users[it.seller].sold += F.seller;
      (stat.sold[it.q] ||= []).push(it.P); (stat.wait[it.q] ||= []).push(d - it.made);
      if (it.isAcc) { u.slots[u.slots.findIndex(x => (x ? qi(x) : -1) === worst)] = it.q; if (u.firstAcc == null) u.firstAcc = d; if (u.legAt == null && u.slots.every(s => s === 'legend')) u.legAt = d; }
      else { u.furn[it.tpl] = it.q; if (u.furnLegAt == null && furR.every(r => u.furn[r.out] === 'legend')) u.furnLegAt = d; }
    }
    stat.food += users.filter(u => ['mid', 'high', 'ranker'].includes(u.t)).length * 3;   // 요리: 전투 유저 하루 3개 (사냥 1.5시간)
    if (sat == null && users.filter(u => ['high', 'ranker'].includes(u.t)).every(u => u.slots.every(s => s && qi(s) >= 2))) sat = d;   // 포화: 고레벨 · 랭커 모두 우수함 이상
  }
  const rk = users.filter(u => u.t === 'ranker'), nb = users.filter(u => u.t === 'newbie'), lp = users.filter(u => u.t === 'lifePro'), inv = [...book, ...users.flatMap(u => u.stock)];
  return { sold: stat.sold, wait: stat.wait, listed: stat.listed, unsold: inv.length, unsoldByQ: Q.map(q => inv.filter(x => x.q === q).length), invValue: inv.reduce((a, x) => a + x.V, 0), transfer: stat.transfer, burn: stat.burn, food: stat.food, sat,
    newbieFirst: nb.map(u => u.firstAcc).filter(x => x != null), rankerLegendSlots: rk.map(u => u.slots.filter(s => s === 'legend').length), rankerFurnLegend: rk.map(u => Object.values(u.furn).filter(q => q === 'legend').length),
    rankerSlotsQ: rk.map(u => u.slots.reduce((a, s) => a + (s ? qi(s) : -1), 0) / 17), rankerSpent: rk.map(u => u.spent), lifeProIncomeH: lp.map(u => u.sold / days / 6) };
}
const RES = {}, med = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; }, avg = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
for (const N of [1, 5, 10, 20, 49]) for (const days of [1, 7, 30, 90]) for (const share of [.01, .05, .1, .2, .3]) {
  const runs = Array.from({ length: RUNS }, (_, i) => market(N, days, share, 1000 + i)), key = `${N}명/${days}일/${share * 100}%`;
  const pq = q => runs.flatMap(r => r.sold[q] || []), wq = q => runs.flatMap(r => r.wait[q] || []), lq = q => runs.reduce((a, r) => a + (r.listed[q] || 0), 0);
  RES[key] = { N, days, share, seeds: runs.map((_, i) => 1000 + i), price: Object.fromEntries(Q.map(q => [q, { avg: avg(pq(q)), med: med(pq(q)), min: Math.min(...pq(q), Infinity), max: Math.max(...pq(q), 0), rate: lq(q) ? pq(q).length / lq(q) : null, wait: avg(wq(q)) }])),
    unsold: avg(runs.map(r => r.unsold)), unsoldByQ: Q.map((_, i) => avg(runs.map(r => r.unsoldByQ[i]))), invValue: avg(runs.map(r => r.invValue)), transfer: { avg: avg(runs.map(r => r.transfer)), min: Math.min(...runs.map(r => r.transfer)), max: Math.max(...runs.map(r => r.transfer)) }, burn: avg(runs.map(r => r.burn)), food: avg(runs.map(r => r.food)),
    sat: runs.map(r => r.sat), newbieFirst: med(runs.flatMap(r => r.newbieFirst)), rankerLegendSlots: avg(runs.flatMap(r => r.rankerLegendSlots)), rankerFurnLegend: avg(runs.flatMap(r => r.rankerFurnLegend)), rankerSlotsQ: avg(runs.flatMap(r => r.rankerSlotsQ)), rankerSpent: avg(runs.flatMap(r => r.rankerSpent)), lifeProIncomeH: avg(runs.flatMap(r => r.lifeProIncomeH)) };
}
fs.writeFileSync(OUT + 'sim-econ7-결과.json', JSON.stringify({ RUNS, seeds: '1000~' + (1000 + RUNS - 1), DAY, SLOT_COST, ringsDay, legDay, optStat, RES }, null, 1));
const m = v => (v == null ? '-' : v >= 1e8 ? (v / 1e8).toFixed(2) + '억' : v >= 1e4 ? Math.round(v / 1e4).toLocaleString() + '만' : Math.round(v).toLocaleString());
console.log(`최고 생활 레벨(100) 재료 한계: 구리 반지 하루 ${ringsDay}개 → 전설 ${legDay.toFixed(2)}개/일`);
for (const k of ['49명/30일/10%', '49명/90일/10%', '49명/30일/1%', '49명/30일/30%', '20명/30일/10%', '10명/30일/10%', '49명/7일/10%']) { const r = RES[k]; if (!r) continue;
  console.log(`\n[${k}] 거래 이전 ${m(r.transfer.avg)} (${m(r.transfer.min)}~${m(r.transfer.max)}) · 소각 ${m(r.burn)} · 안 팔린 매물 ${Math.round(r.unsold)} (평가 ${m(r.invValue)}) · 신규 첫 장신구 ${r.newbieFirst ?? '-'}일 · 랭커 전설 칸 ${r.rankerLegendSlots?.toFixed(1)} / 17 · 랭커 전설 가구 ${r.rankerFurnLegend?.toFixed(1)} / 14 · 랭커 평균 칸 품질 ${QN[Q[Math.max(0, Math.floor(r.rankerSlotsQ))]]} · 랭커 쓴 돈 ${m(r.rankerSpent)} · 생활 전문 시간당 ${m(r.lifeProIncomeH)} · 포화 ${r.sat.join(',')}`);
  console.log('  품질 | 평균가 · 중앙 · 최저~최고 | 판매율 | 평균 대기일'); for (const q of Q) { const p = r.price[q]; console.log(`  ${QN[q]} | ${m(p.avg)} · ${m(p.med)} · ${m(isFinite(p.min) ? p.min : null)}~${m(p.max)} | ${p.rate == null ? '-' : (p.rate * 100).toFixed(0) + '%'} | ${p.wait?.toFixed(1) ?? '-'}`); } }
