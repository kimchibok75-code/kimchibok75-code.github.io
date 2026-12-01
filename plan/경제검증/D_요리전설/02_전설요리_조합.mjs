// 전설 요리 78가지 (전설 물고기 13 × 전설 작물 6) 전부: 재료 가치 · 재료 점수 · 요리 기준 가치(ldValue) · 옵션 확률 · 기대 미식 스펙 · 효율
// + 전설 재료 실제 값 분포 · 시간당 공급량
// 실행: node 02_전설요리_조합.mjs [조합당 표본=20000]
import { R, LG, csv, quant, mean, r0, r2, r4, LF_IDS, LC_IDS, legendFishPrice, legendCropPrice, legendFishMix, legendCropMix, legendFishPerCast, legendCropPerPlant, CAST_H, HARV_H_PLOT } from './lib.mjs';
import { ldValue } from '../../../assets/js/game-market.js';
import { LD_SEC, CRAFT_LV } from '../../../assets/js/game-craft.js';
const S = +process.argv[2] || 20000;
const G = LG.GOURMET, K = LG.GM_KEYS, NK = K.length;
const Eq = s => (1 + 3 * s) / (2 + 3 * s);   // E[rand^(1/(1+3s))] = 1/(1 + 1/(1+3s))
// 단계 시나리오: 장비 Lv10(최고) · Lv9 · Lv8 (낚싯대 · 미끼 · 호미 · 비료 같은 단계)
const TIERS = [9, 8, 7];

// ── A) 전설 재료 값 분포 · 공급
const priceRows = [], supplyRows = [];
for (const t of TIERS) {
  const fm = legendFishMix(t, t), cm = legendCropMix(t, t);
  for (const id of LF_IDS) { const a = []; for (let i = 0; i < S; i++) { const p = legendFishPrice(id, t); if (p != null) a.push(p); }
    priceRows.push([t + 1, '물고기', id, R.FISH_BY[id].n, a.length ? r4(fm[id] || 0) : 0, a.length ? r0(mean(a)) : '못 낚음', a.length ? r0(quant(a, .1)) : '', a.length ? r0(quant(a, .5)) : '', a.length ? r0(quant(a, .9)) : '', a.length ? r0(Math.max(...a)) : '', a.length ? r2(mean(a.map(p => LG.ldScore(p, p)))) : '']); }
  for (const id of LC_IDS) { const a = []; for (let i = 0; i < S; i++) { const p = legendCropPrice(id, t); if (p != null) a.push(p); }
    priceRows.push([t + 1, '작물', id, R.CROP_BY[id].n, a.length ? r4(cm[id] || 0) : 0, a.length ? r0(mean(a)) : '못 기름', a.length ? r0(quant(a, .1)) : '', a.length ? r0(quant(a, .5)) : '', a.length ? r0(quant(a, .9)) : '', a.length ? r0(Math.max(...a)) : '', a.length ? r2(mean(a.map(p => LG.ldScore(p, p)))) : '']); }
  const pf = legendFishPerCast(t, t), pc = legendCropPerPlant(t, t), plots = R.farmPlots(t);
  const fishH = pf * CAST_H, cropH = pc * HARV_H_PLOT * plots;
  supplyRows.push([t + 1, (pf * 100).toFixed(4), r4(fishH), (pc * 100).toFixed(4), plots, r4(cropH), r2(1 / Math.max(1e-9, fishH)), r2(fishH * 3 * 30), r2(Math.min(fishH, cropH) * 6.2 * 30)]);
}
csv('02a_전설재료_가격분포.csv', ['장비Lv', '종류', 'id', '이름', '전설중_비율', '평균값', 'p10', '중앙', 'p90', '최대', '재료점수(같은값2개)'], priceRows);
csv('02b_전설재료_공급.csv', ['장비Lv', '전설물고기_한번당%', '전설물고기/시간(130번)', '전설작물_한번당%', '밭칸', '전설작물/시간(칸당12번)', '전설물고기1마리_걸리는시간(h)', '하루3시간낚시_30일_물고기', '하루6.2시간(물고기·작물동시)_30일_요리상한'], supplyRows);

// ── B) 78조합: 장비 Lv10 기준 (값 분포가 단계마다 다르면 Lv9 · Lv8도)
const rows = [];
const statE = s => Object.fromEntries(K.map(k => [k, (G[k].lo + (G[k].hi - G[k].lo) * Eq(s)) / NK]));   // 한 요리당 그 효과의 기대값 (11개 중 하나만 붙음)
for (const t of TIERS) {
  const fm = legendFishMix(t, t), cm = legendCropMix(t, t), tm = CRAFT_LV.time;
  for (const f of LF_IDS) for (const c of LC_IDS) {
    const key = LG.ldKey(f, c), hid = LG.ldHidden(key), d = LG.ldDishOf(key);
    const cost = [], sc = [], val = [], eq = [], grade = { 최상: 0, 상: 0, 중: 0, 하: 0 }; let ok = true;
    for (let i = 0; i < S; i++) {
      const pf = legendFishPrice(f, t), pc = legendCropPrice(c, t); if (pf == null || pc == null) { ok = false; break; }
      const s0 = LG.ldScore(pf, pc), s = hid ? s0 : Math.round(s0 * LG.LD_MEH_K * 1000) / 1000;
      cost.push(pf + pc); sc.push(s); val.push(ldValue(s)); eq.push(Eq(s)); const go = LG.ldGradeOdds(s); for (const g in grade) grade[g] += go[g] / S;
    }
    if (!ok) { rows.push([t + 1, key, hid ? '숨김' : '그저그런', d.n, R.FISH_BY[f].n, R.CROP_BY[c].n, '재료를 못 얻음(장비 단계 부족)']); continue; }
    const sM = mean(sc), cM = mean(cost), eqM = mean(eq), atk = (G.atkP.lo + (G.atkP.hi - G.atkP.lo) * eqM) / NK, gold = (G.goldP.lo + (G.goldP.hi - G.goldP.lo) * eqM) / NK;
    // '스펙 지수' = 11개 효과를 각자 범위 최대(hi) 대비 비율로 합친 것 (요리 하나가 주는 평균 몫, 1.0 = 한 효과가 최대값으로 한 번)
    const idx = K.reduce((a, k) => a + ((G[k].lo + (G[k].hi - G[k].lo) * eqM) / G[k].hi) / NK, 0);
    const pComb = (fm[f] || 0) * (cm[c] || 0);
    rows.push([t + 1, key, hid ? '숨김' : '그저그런', d.n, R.FISH_BY[f].n, R.CROP_BY[c].n, r4(pComb), r0(cM), r0(quant(cost, .1)), r0(quant(cost, .9)), r4(sM), r0(mean(val)), r2(mean(val) / cM),
      r4(eqM), ...['최상', '상', '중', '하'].map(g => r4(grade[g])), r4(atk), r4(gold), r4(idx), r0(cM / atk), r0(cM / gold), r2(LD_SEC * (1 - tm) / 60 / atk), r2(LD_SEC / 60 / atk)]);
  }
}
csv('02c_전설요리_78조합.csv', ['장비Lv', '조합키', '구분', '요리', '물고기', '작물', '나올확률(무작위짝)', '재료값_평균', '재료값_p10', '재료값_p90', '점수s_평균', '요리기준가치_ldValue', 'ldValue÷재료값', '굴림q_평균', 'P(최상)', 'P(상)', 'P(중)', 'P(하)', '요리당_공격력%기대', '요리당_골드%기대', '요리당_스펙지수', '공격력+1%당_골드', '골드효과+1%당_골드', '공격력+1%당_요리시간(분,요리Lv100)', '공격력+1%당_요리시간(분,요리Lv0)'], rows);

// ── C) 요약: 단계마다 숨김 vs 그저그런 · 싼 조합 vs 비싼 조합
const sum = [];
for (const t of TIERS) {
  const T = rows.filter(r => r[0] === t + 1 && typeof r[7] === 'number');
  for (const [nm, F] of [['숨김', r => r[2] === '숨김'], ['그저그런', r => r[2] === '그저그런'], ['전체', () => true]]) {
    const L = T.filter(F); if (!L.length) continue; const w = L.reduce((a, r) => a + r[6], 0) || 1;
    sum.push([t + 1, nm, L.length, r4(w), r0(L.reduce((a, r) => a + r[7] * r[6], 0) / w), r4(L.reduce((a, r) => a + r[10] * r[6], 0) / w), r4(L.reduce((a, r) => a + r[13] * r[6], 0) / w), r4(L.reduce((a, r) => a + r[18] * r[6], 0) / w), r4(L.reduce((a, r) => a + r[20] * r[6], 0) / w)]);
  }
  const srt = T.slice().sort((a, b) => a[7] - b[7]), lo = srt[0], hi = srt[srt.length - 1];
  sum.push([t + 1, `가장 싼 조합 ${lo[1]}`, 1, lo[6], lo[7], lo[10], lo[13], lo[18], lo[20]], [t + 1, `가장 비싼 조합 ${hi[1]}`, 1, hi[6], hi[7], hi[10], hi[13], hi[18], hi[20]]);
}
csv('02d_전설요리_요약.csv', ['장비Lv', '묶음', '조합수', '무작위짝_나올확률합', '재료값(가중평균)', '점수s', '굴림q', '요리당_공격력%', '요리당_스펙지수'], sum);
