// 1) 전설 요리 78조합 × 재료 점수 공식 2가지 ('cur' 지금 / 'lin' 제안 굴림 × (0.5 + 1.5s))
//    원가 · 옵션 종류 확률 · 등급 확률 · 요리당 평균 성장 · 최대 옵션 · 투입 시간당 성장
// 실행 (프로젝트 폴더에서): node "plan/경제검증/F_재검증/미식/01_78조합.mjs" [조합당 표본=6000]
import { R, LG, K, G, NK, csv, json, r0, r2, r3, r4, mean, quant, seed, setMode, dishS, statVal, statMax, Eq, FEE, LF_IDS, LC_IDS, legendFishPrice, legendCropPrice, legendFishMix, legendCropMix, legendFishPerCast, legendCropPerPlant, CAST_H, HARV_H_PLOT, CRAFT_LV, LD_SEC } from './common.mjs';
const S = +process.argv[2] || 6000, TIERS = [9, 8];
const rows = [], sumRows = [], chk = [], out = {};
const idx = (s, mode) => K.reduce((a, k) => a + statVal(k, s, mode) / G[k].hi, 0) / NK;   // 스펙 지수: 요리 1개 = 효과 범위 최대(hi) 대비 평균 몫 (1.0 = 한 효과를 '지금 최대값'으로 한 번)
for (const T of TIERS) {
  seed(1000 + T);
  const FM = legendFishMix(T, T), CM = legendCropMix(T, T), fishH = legendFishPerCast(T, T) * CAST_H, cropH = legendCropPerPlant(T, T) * HARV_H_PLOT * R.farmPlots(T);
  for (const f of LF_IDS) for (const c of LC_IDS) {
    const key = LG.ldKey(f, c), hid = LG.ldHidden(key), d = LG.ldDishOf(key);
    const cost = [], ss = []; let ok = true;
    for (let i = 0; i < S; i++) { const pf = legendFishPrice(f, T), pc = legendCropPrice(c, T); if (pf == null || pc == null) { ok = false; break; } cost.push(pf + pc + FEE); ss.push(dishS(key, pf, pc)); }
    if (!ok) { rows.push([T + 1, key, hid ? '숨김' : '그저그런', d.n, R.FISH_BY[f].n, R.CROP_BY[c].n, '장비 단계 부족 (재료를 못 얻음)']); continue; }
    const cM = mean(cost), sM = mean(ss), sP99 = quant(ss, .99), pComb = (FM[f] || 0) * (CM[c] || 0);
    const tF = 1 / Math.max(1e-12, fishH * (FM[f] || 0)), tC = 1 / Math.max(1e-12, cropH * (CM[c] || 0));   // 그 물고기 · 그 작물을 얻는 기대 시간 (h)
    const tAny = 1 / fishH;   // 아무 전설 물고기 1마리 (병목) 시간
    for (const mode of ['cur', 'lin']) {
      // 해석값 (표본 s마다 평균)
      const per = Object.fromEntries(K.map(k => [k, mean(ss.map(s => statVal(k, s, mode))) / NK]));   // 요리 1개당 그 효과 기대 증가 (11개 중 1개만 붙음)
      const mx = Object.fromEntries(K.map(k => [k, statMax(k, sP99, mode)]));   // 최대 옵션 (점수 p99에서)
      const I = mean(ss.map(s => idx(s, mode)));
      const gr = mode === 'cur' ? ss.reduce((a, s) => { const o = LG.ldGradeOdds(s); for (const g in o) a[g] += o[g] / S; return a; }, { 최상: 0, 상: 0, 중: 0, 하: 0 }) : { 최상: .1, 상: .2, 중: .3, 하: .4 };
      rows.push([T + 1, key, hid ? '숨김' : '그저그런', d.n, R.FISH_BY[f].n, R.CROP_BY[c].n, mode, r4(pComb), r0(cM), r0(quant(cost, .1)), r0(quant(cost, .9)), r4(sM), r4(sP99), r4(1 / NK),
        r4(gr.최상), r4(gr.상), r4(gr.중), r4(gr.하), ...K.map(k => r4(per[k])), r3(mx.atkP), r3(mx.crit), r4(I), r2(I / (cM / 1e8)), r2(tAny), r2(I / tAny * 100), r2(Math.max(tF, tC)), r2(LD_SEC * (1 - CRAFT_LV.time) / 60)]);
      (out[T + 1] ||= {})[key + ':' + mode] = { hid, pComb, cM, sM, I, atk: per.atkP };
    }
  }
  // 몬테카를로 확인 (실제 ldRoll, 모드마다): 숨김/그저그런 묶음, 무작위 짝
  for (const mode of ['cur', 'lin']) {
    setMode(mode); seed(7000 + T + (mode === 'lin' ? 1 : 0));
    const acc = { 숨김: { n: 0, I: 0, typ: Object.fromEntries(K.map(k => [k, 0])), mx: 0 }, 그저그런: { n: 0, I: 0, typ: Object.fromEntries(K.map(k => [k, 0])), mx: 0 } };
    for (let i = 0; i < 150000; i++) {
      const f = Object.keys(FM)[0] && (() => { let r = Math.random(); for (const [k, p] of Object.entries(FM)) { if (r < p) return k; r -= p; } return Object.keys(FM).pop(); })();
      const c = (() => { let r = Math.random(); for (const [k, p] of Object.entries(CM)) { if (r < p) return k; r -= p; } return Object.keys(CM).pop(); })();
      const pf = legendFishPrice(f, T), pc = legendCropPrice(c, T), key = LG.ldKey(f, c), s = dishS(key, pf, pc), [[k, v]] = LG.ldRoll(s), A = acc[LG.ldHidden(key) ? '숨김' : '그저그런'];
      A.n++; A.I += v / G[k].hi; A.typ[k]++; A.mx = Math.max(A.mx, v / G[k].hi);
    }
    for (const [nm, A] of Object.entries(acc)) chk.push([T + 1, mode, nm, A.n, r4(A.I / A.n), ...K.map(k => r4(A.typ[k] / A.n)), r3(A.mx)]);
  }
  setMode('cur');
}
csv('01a_78조합_상세.csv', ['장비Lv', '조합키', '구분', '요리', '물고기', '작물', 's공식', '무작위짝_나올확률', '원가_평균(두 재료값+제작비)', '원가_p10', '원가_p90', '점수s_평균', '점수s_p99', '옵션종류_각각확률(11개중1)',
  'P(최상)', 'P(상)', 'P(중)', 'P(하)', ...K.map(k => `요리당_${k}_기대`), '최대옵션_공격력%(s_p99)', '최대옵션_치명%p(s_p99)', '요리당_스펙지수', '스펙지수_per_원가1억', '전설물고기1마리_투입시간(h)', '투입100시간당_스펙지수', '그조합_재료확보시간(h)', '조리대기(분,요리Lv100)'], rows);
csv('01c_몬테카를로_확인.csv', ['장비Lv', 's공식', '묶음', '표본', '요리당_스펙지수(실제 ldRoll)', ...K.map(k => `${k}_뽑힌비율`), '가장큰_옵션÷지금최대(hi)'], chk);

// 요약: 묶음별 (무작위 짝 가중 / 단순 평균), 모드별, 메 대비 숨김 비율, 싼/비싼 조합
for (const T of TIERS) {
  const O = out[T + 1];
  for (const mode of ['cur', 'lin']) {
    const L = Object.entries(O).filter(([k]) => k.endsWith(':' + mode)).map(([k, v]) => ({ key: k.split(':')[0], ...v }));
    const grp = (F) => { const A = L.filter(F), w = A.reduce((a, x) => a + x.pComb, 0) || 1; return { n: A.length, I: A.reduce((a, x) => a + x.I * x.pComb, 0) / w, Iu: mean(A.map(x => x.I)), atk: A.reduce((a, x) => a + x.atk * x.pComb, 0) / w, c: A.reduce((a, x) => a + x.cM * x.pComb, 0) / w, s: A.reduce((a, x) => a + x.sM * x.pComb, 0) / w }; };
    const H = grp(x => x.hid), M = grp(x => !x.hid), All = grp(() => true), srt = L.slice().sort((a, b) => a.cM - b.cM), lo = srt[0], hi = srt[srt.length - 1];
    sumRows.push([T + 1, mode, '숨김 30', H.n, r0(H.c), r4(H.s), r4(H.atk), r4(H.I), r4(H.Iu), '']);
    sumRows.push([T + 1, mode, '그저그런 48', M.n, r0(M.c), r4(M.s), r4(M.atk), r4(M.I), r4(M.Iu), r3(M.I / H.I)]);
    sumRows.push([T + 1, mode, '전체 78 (무작위 짝)', All.n, r0(All.c), r4(All.s), r4(All.atk), r4(All.I), r4(All.Iu), '']);
    sumRows.push([T + 1, mode, `가장 싼 ${lo.key}${lo.hid ? '(숨김)' : ''}`, 1, r0(lo.cM), r4(lo.sM), r4(lo.atk), r4(lo.I), r4(lo.I), '']);
    sumRows.push([T + 1, mode, `가장 비싼 ${hi.key}${hi.hid ? '(숨김)' : ''}`, 1, r0(hi.cM), r4(hi.sM), r4(hi.atk), r4(hi.I), r4(hi.I), r3(hi.I / lo.I) + ' (비싼÷싼)']);
  }
}
csv('01b_78조합_요약.csv', ['장비Lv', 's공식', '묶음', '조합수', '원가(무작위짝 가중)', '점수s', '요리당_공격력%', '요리당_스펙지수(가중)', '요리당_스펙지수(단순평균)', '그저그런÷숨김'], sumRows);
json('01_결과.json', { S, out });
console.log(sumRows.map(r => r.join(' | ')).join('\n'));
