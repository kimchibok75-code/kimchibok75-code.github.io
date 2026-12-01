// 전설 요리를 10 · 100 · 500 · 1,000개 먹었을 때 미식 스펙 분포 + 사냥 · 레이드 · 황금 던전 수입 영향 + 상한안 비교
// 실행: node 03_미식스펙_누적.mjs [반복=2000]
import { R, LG, csv, quant, mean, r0, r2, r4, LC_IDS, legendFishPrice, legendCropPrice, legendFishMix, legendCropMix, pick, HUNT_GOLD_H, HUNT_H_DAY } from './lib.mjs';
const RUNS = +process.argv[2] || 2000, NS = [10, 100, 500, 1000], T = 9;   // 장비 Lv10 기준 (전설 재료가 가장 많이 나오는 조건)
const K = LG.GM_KEYS, FM = legendFishMix(T, T), CM = legendCropMix(T, T), KCROP = 5;   // 똑똑한 짝짓기: 물고기 하나에 작물 후보 5개 중 고름 (작물이 물고기보다 약 1.7배 많이 나옴)

function oneDish(smart) {
  const f = pick(FM), pf = legendFishPrice(f, T); let best = null;
  for (let j = 0; j < (smart ? KCROP : 1); j++) {
    const c = pick(CM), pc = legendCropPrice(c, T), key = LG.ldKey(f, c), hid = LG.ldHidden(key), s0 = LG.ldScore(pf, pc), s = hid ? s0 : Math.round(s0 * LG.LD_MEH_K * 1000) / 1000;
    if (!best || s > best.s) best = { s, cost: pf + pc, hid };
  }
  const [[k, v]] = LG.ldRoll(best.s); return { k, v, cost: best.cost, hid: best.hid };
}
const dist = [], means = {};
for (const smart of [false, true]) {
  const nm = smart ? '똑똑한짝(작물5개중)' : '무작위짝';
  const acc = Object.fromEntries(NS.map(n => [n, { st: Object.fromEntries(K.map(k => [k, []])), cost: [], hid: [] }]));
  for (let r = 0; r < RUNS; r++) {
    const g = Object.fromEntries(K.map(k => [k, 0])); let cost = 0, hid = 0;
    for (let i = 1; i <= NS[NS.length - 1]; i++) { const d = oneDish(smart); g[d.k] += d.v; cost += d.cost; hid += d.hid ? 1 : 0;
      if (acc[i]) { for (const k of K) acc[i].st[k].push(g[k]); acc[i].cost.push(cost); acc[i].hid.push(hid / i); } }
  }
  for (const n of NS) { const A = acc[n]; means[nm + n] = Object.fromEntries(K.map(k => [k, mean(A.st[k])]));
    for (const k of K) dist.push([nm, n, k, R.FX_N?.[k]?.[0] || k, r4(mean(A.st[k])), r4(quant(A.st[k], .5)), r4(quant(A.st[k], .1)), r4(quant(A.st[k], .9)), r4(quant(A.st[k], .99)), r0(mean(A.cost)), r2(mean(A.hid))]); }
}
csv('03a_미식스펙_누적분포.csv', ['짝짓기', '먹은수', '효과키', '효과', '평균(%)', '중앙', 'p10', 'p90', 'p99', '재료값_합계_평균(골드)', '숨김레시피_비율'], dist);

// ── 대표 캐릭터 (게임 코드로 만듦): Lv.190, 포인트 모두 주 능력치, 6칸 9단계 신화 +25, 직업 3가지
// 기존 영구 효과(스킨 · 칭호 · 도감 · 장비 옵션 등)는 실제 값을 알 수 없어서 두 가지 가정: 낮음 / 높음
const BASE = { 낮음: { atkP: 100, goldP: 50, crit: 15, bossP: 30, hpP: 30, defP: 20 }, 높음: { atkP: 300, goldP: 150, crit: 30, bossP: 80, hpP: 60, defP: 40 } };
function mk(cls) {
  const c = R.newCharacter(); c.lv = 190; c.cls = cls; const pts = R.totalPoints(190), main = cls === 'sword' ? 'str' : cls === 'bow' ? 'dex' : 'int'; c[main] += pts;
  for (const s of ['sword', 'bow', 'staff', 'hat', 'armor', 'shoes']) c.equip[s] = R.makeItem(s, 9, 'myth'); c.enh = Object.fromEntries(['sword', 'bow', 'staff', 'hat', 'armor', 'shoes'].map(s => [s, 25])); return c;
}
const addFx = (a, b) => { const o = { ...a }; for (const k in b) o[k] = (o[k] || 0) + b[k]; return o; };
const NS2 = [10, 100, 500, 1000, 2000, 5000];
const statAt = n => { const m = means['똑똑한짝(작물5개중)1000']; return Object.fromEntries(K.map(k => [k, m[k] * n / 1000])); };   // 기대값은 먹은 수에 비례 (1,000개 평균 ÷ 1,000 × n)
const imp = [];
for (const cls of ['sword', 'bow', 'staff']) for (const [bn, B] of Object.entries(BASE)) {
  const c = mk(cls), D0 = R.derive(c, { fx: B, nb: false }), raid0 = R.raidDps(D0), hunt0 = raid0 / (1 + D0.bossP / 100);
  for (const n of NS2) {
    const gm = statAt(n), D1 = R.derive(c, { fx: addFx(B, gm), nb: false }), raid1 = R.raidDps(D1), hunt1 = raid1 / (1 + D1.bossP / 100);
    const dHunt = hunt1 / hunt0, gMul = (100 + D1.goldB) / (100 + D0.goldB);
    const inc = a => (Math.pow(dHunt, a) * gMul - 1) * 100;
    const day = HUNT_GOLD_H['Lv170+'] * HUNT_H_DAY;   // 실측 Lv170+ 하루 사냥 골드
    imp.push([cls, bn, n, r2(gm.atkP), r2(gm.goldP), r2(gm.crit), r2(gm.bossP), r2((dHunt - 1) * 100), r2((raid1 / raid0 - 1) * 100), r2((gMul - 1) * 100), r2(inc(.3)), r2(inc(.5)), r2(inc(1)), r0(day * inc(.5) / 100), r2((Math.pow(raid1 / raid0, .46) - 1) * 100), r2((Math.pow(raid1 / raid0, .855) - 1) * 100)]);
  }
}
csv('03b_사냥수익_영향.csv', ['직업', '기존효과가정', '먹은수', '공격력%', '골드%', '치명%p', '보스%', '사냥피해_증가%', '레이드피해_증가%', '골드배율_증가%', '사냥수입증가%(α0.3)', '사냥수입증가%(α0.5)', '사냥수입증가%(α1.0)', 'Lv170+_하루사냥골드_증가(α0.5)', '황금던전골드_증가%(14단계+)', '황금던전골드_증가%(14단계전)'], imp);

// ── 상한안 비교: 같은 '쌓인 값(raw)'에 대해 실제 효과
const CAPS = { atkP: 5, hpP: 5, defP: 5, bossP: 5, goldP: 5, expP: 5, crit: 2, spdP: 3, fishP: 2, farmP: 2, lucky: .3 };
const soft = (raw, C) => C * (1 - Math.exp(-raw / C));
const capRows = [];
for (const n of [10, 50, 100, 200, 300, 500, 1000, 2000, 5000]) { const g = statAt(n); for (const k of ['atkP', 'goldP', 'crit', 'lucky', 'fishP']) capRows.push([n, k, r4(g[k]), CAPS[k], r4(Math.min(g[k], CAPS[k])), r4(soft(g[k], CAPS[k])), r4(CAPS[k] * Math.log1p(g[k] / CAPS[k]))]); }
csv('03c_상한안_비교.csv', ['먹은수', '효과', '지금(상한없음)', '제안상한C', '안1_하드상한', '안2_부드러운상한 C·(1−e^(−raw/C))', '안3_로그 C·ln(1+raw/C)'], capRows);
console.log(JSON.stringify(means['똑똑한짝(작물5개중)1000']));
