// 2) 전설 요리 10 · 100 · 500 · 1,000개를 먹은 뒤 실제 적용 효과 (효과마다, 단위 % / %p)
//    s 공식 2가지 (cur / lin) × 상한 3가지 (A 선형 · B5 · B10 연착륙 C·(1−e^(−raw/C))). C안 = 전투·수입 효과는 B와 같은 숫자 (README 참고)
//    원시값(raw)을 실제 ldRoll로 쌓고, 적용값만 gmApply로 변환 (게임 gmFx와 같은 방식)
// 실행: node "plan/경제검증/F_재검증/미식/02_누적효과.mjs" [반복=1000]
import { LG, K, csv, json, r0, r3, r4, mean, quant, seed, setMode, oneDish, legendFishMix, legendCropMix, SOFTS, UNIT, KN, G } from './common.mjs';
const RUNS = +process.argv[2] || 1000, NS = [10, 100, 500, 1000], T = 9;
const FM = legendFishMix(T, T), CM = legendCropMix(T, T);
const rows = [], perDish = {}, rawMean = {};
for (const mode of ['cur', 'lin']) {
  setMode(mode, null);
  for (const smart of [true, false]) {
    seed(500 + (mode === 'lin' ? 10 : 0) + (smart ? 1 : 0));
    const snap = Object.fromEntries(NS.map(n => [n, []])); let cost = 0, dishes = 0; const tot = Object.fromEntries(K.map(k => [k, 0]));
    for (let r = 0; r < RUNS; r++) {
      const g = Object.fromEntries(K.map(k => [k, 0]));
      for (let i = 1; i <= NS[NS.length - 1]; i++) { const d = oneDish(T, FM, CM, smart); const [[k, v]] = LG.ldRoll(d.s); g[k] += v; tot[k] += v; cost += d.cost; dishes++; if (snap[i]) snap[i].push({ ...g }); }
    }
    const tag = `${mode}_${smart ? 'smart' : 'random'}`;
    perDish[tag] = { ...Object.fromEntries(K.map(k => [k, tot[k] / dishes])), cost: cost / dishes };
    if (!smart) continue;   // 표는 똑똑한 짝 (무작위 짝은 1개당 평균만 → 03에서 씀)
    for (const n of NS) {
      rawMean[mode + n] = Object.fromEntries(K.map(k => [k, mean(snap[n].map(x => x[k]))]));
      for (const k of K) for (const [sn, soft] of Object.entries(SOFTS)) {
        const ap = snap[n].map(x => LG.gmApply(k, x[k], soft));
        rows.push([mode, sn, n, k, KN(k), UNIT(k), soft ? soft[k] : '없음', r4(mean(snap[n].map(x => x[k]))), r4(mean(ap)), r4(quant(ap, .1)), r4(quant(ap, .9)), r4(quant(ap, .99)), soft ? r3(mean(ap) / soft[k] * 100) + '%' : '']);
      }
    }
  }
}
setMode('cur', null);
csv('02a_누적_적용효과.csv', ['s공식', '상한안(A=선형, B5, B10)', '먹은수', '효과키', '효과', '단위', '상한C', '원시값_평균(저장되는 값)', '적용값_평균', '적용_p10', '적용_p90', '적용_p99', '상한C 대비 %'], rows);
// 보기 쉬운 넓은 표: 공격력 · 골드 · 보스 · 치명 · 대박
const wide = [];
for (const n of NS) for (const mode of ['cur', 'lin']) { const raw = rawMean[mode + n]; wide.push([n, mode, ...['atkP', 'goldP', 'bossP', 'crit', 'spdP', 'fishP', 'lucky'].flatMap(k => ['A', 'B5', 'B10'].map(sn => r3(LG.gmApply(k, raw[k], SOFTS[sn]))))]); }
csv('02b_누적_한눈표.csv', ['먹은수', 's공식', ...['공격력%', '골드%', '보스%', '치명%p', '이동%', '물고기값%', '대박%p'].flatMap(h => ['A', 'B5', 'B10'].map(sn => `${h}_${sn}`))], wide);
json('02_결과.json', { RUNS, T: T + 1, perDish, rawMean });
console.log(JSON.stringify(perDish, null, 1));
console.log(wide.map(r => r.join(' ')).join('\n'));
