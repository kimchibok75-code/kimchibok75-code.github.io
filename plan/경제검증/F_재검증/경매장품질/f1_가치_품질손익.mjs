// 지시서 32 §3 · §9: 평가 가치 변경 전/후 (모든 제작법) · 품질별 가치/원가 · 숙련별 전체 제작 손익 (판매율 · 분해 · 수수료 · 전설 확률 포함) · 전설 마진 실측
// 실행 (이 폴더): node f1_가치_품질손익.mjs [옵션표본=3000]   → f1_*.csv · f1_요약.json   (약 20초)
import { mods, csv, json, readCsv, r0, r2, r4, QIDS, QN, oddsAt, only, median } from './lib.mjs';
const NS = +(process.argv[2] || 3000);
const N = await mods('new'), O = await mods('old');
const matV = id => (id === 'wood' ? 20 : id === 'stone' ? 30 : N.LF.MAT_BY[id]?.v || 0);
const salvV = rid => N.C.salvageOf(rid).reduce((a, [k, q]) => a + matV(k) * q, 0);
// 옵션 계수 반영한 품질별 평가 가치 중앙값 (변경 전 = 예전 rollAcc + evalOf(data.b = 그 제작법 원가) / 변경 후 = 새 rollAcc + evalOf(가장 싼 경로 B))
const vMed = (M, r, q) => { const B = M.C.recB(r), a = []; const n = r.acc ? NS : 1; for (let i = 0; i < n; i++) { const x = M.C.rollAcc(null, r, 'f1|' + r.id + q, i, only(q)); a.push(M.C.evalOf(r.out, { b: B, q, o: r.acc ? x.o : [] })); } return median(a); };
const oldRows = Object.fromEntries(readCsv('plan/경제검증/변경전/B_제작품질/5_제작법_전수경제표.csv').map(x => [x.제작법, x]));
// ── A. 모든 제작법 (82개) 변경 전/후
const A = [], VM = {};
for (const r of N.C.RECIPES) {
  const B = N.C.recB(r), Bo = O.C.recB(O.C.REC_BY[r.id]), ob = N.C.outB[r.out], std = r.std ?? '';
  const row = { 제작법: r.id, 이름: r.n, 종류: r.type, 결과: r.out, 대체: N.C.RECIPES.find(x => x.out === r.out) !== r ? '대체' : '', 원가B_전: Bo, 원가B_후: B, '가장싼경로B(개당)': r0(ob ?? B / (r.qty || 1)), std_예전표: std, 'std=B?': std === '' ? '' : std === B ? '같음' : '다름', std_쓰는곳: '없음(표시만, life-report는 recB로 고침)' };
  if (r.uniq) {
    for (const q of QIDS) { const vo = vMed(O, O.C.REC_BY[r.id], q), vn = vMed(N, r, q); VM[r.id + q] = vn; row['V전_' + q] = vo; row['V후_' + q] = vn; }
    const lo = N.MK.mkPriceRange({ kind: 'inst', item: r.out, data: { q: 'normal' } }, row.V후_normal);
    Object.assign(row, { '보통V/B_전': r2(row.V전_normal / Bo), '보통V/B_후': r2(row.V후_normal / B), '전설V/B_전': r2(row.V전_legend / Bo), '전설V/B_후': r2(row.V후_legend / B), 보통_등록하한_후: lo[0], 보통_등록상한_후: lo[1],
      '같은결과 다른제작법 V 같음(후)': row.대체 ? (Math.abs(row.V후_normal - VM[N.C.RECIPES.find(x => x.out === r.out).id + 'normal']) / row.V후_normal < .05 ? 'O' : 'X(옵션표본 차이)') : '' });
  } else { const v0 = O.LF.MAT_BY[r.out]?.v, v1 = N.LF.MAT_BY[r.out]?.v; Object.assign(row, { 결과값_전: v0, 결과값_후: v1, '스택값 변경': v0 === v1 ? '그대로' : '바뀜' }); }
  row.예전보고서_V보통 = oldRows[r.id]?.V_normal ?? ''; A.push(row);
}
csv('f1_A_제작법_전후.csv', A);
// ── B. 품질별 가치 · 원가 (숙련 0 / 60 / 100, 가장 싼 경로 제작법)
const cheapest = N.C.RECIPES.filter(r => r.uniq && Math.abs(N.C.recB(r) - N.C.outB[r.out]) < 1 && N.C.RECIPES.find(x => x.out === r.out && Math.abs(N.C.recB(x) - N.C.outB[r.out]) < 1) === r);
const Bq = [];
for (const r of cheapest) for (const lv of [0, 60, 100]) { const od = Object.fromEntries(oddsAt(N.C, lv / 100)), B = N.C.recB(r), ro = O.C.REC_BY[r.id];
  for (const q of QIDS) { if (!od[q]) continue; const vn = VM[r.id + q], vo = vMed(O, ro, q), cost = B / od[q], [lo, hi] = N.MK.mkPriceRange({ kind: 'inst', item: r.out, data: { q } }, vn), [loO, hiO] = O.MK.mkPriceRange({ kind: 'inst', item: r.out, data: { q } }, vo);
    Bq.push({ 제작법: r.id, 이름: r.n, 숙련: lv, 품질: QN[q], 확률: r4(od[q]), 원가B: B, 'V_전': vo, 'V_후': vn, '이품질1개원가(B/p)': r0(cost), '하한÷원가_전': r2(loO / cost), '하한÷원가_후': r2(lo / cost), 'V÷원가_후': r2(vn / cost), '상한÷원가_전': r2(hiO / cost), '상한÷원가_후': r2(hi / cost), '1개만팔아도 B회수(상한×.95≥B)_후': hi * .95 >= B ? 'O' : 'X' }); } }
csv('f1_B_품질별_가치원가.csv', Bq);
// ── C. 전체 제작 손익 (1회 제작당). 판매율 가정 3가지 · 안 팔린 것은 분해(재료 30% 돌려받음, 기준 값) · 수수료 5%
const RATE = { 다팔림: { rough: 1, normal: 1, good: 1, great: 1, master: 1, legend: 1 }, 현실가정: { rough: .3, normal: .6, good: .75, great: .75, master: .6, legend: .5 }, 비관: { rough: .1, normal: .3, good: .4, great: .4, master: .3, legend: .3 } };
const PRICE = { 'V(마진0)': 1, '하한(−50%)': .5 };
const Cp = [];
for (const r of cheapest) for (const lv of [0, 60, 100]) { const od = oddsAt(N.C, lv / 100), B = N.C.recB(r), sv = salvV(r.id);
  for (const [rn, sr] of Object.entries(RATE)) for (const [pn, pk] of Object.entries(PRICE)) {
    let rev = 0, revL = 0; for (const [q, p] of od) { if (!p) continue; const sale = .95 * VM[r.id + q] * pk; const e = p * (sr[q] * sale + (1 - sr[q]) * sv); rev += e; if (q === 'legend') revL += p * sr[q] * sale; }
    const pL = od.find(x => x[0] === 'legend')[1];
    // 전설 1개를 얻는 '순원가' = (1회 원가 − 전설 아닌 것에서 얻는 기대 수입) ÷ 전설 확률 → 필요한 전설 판매가 ÷ 전설 V − 1 = 필요한 마진
    const other = rev - revL, netL = pL ? (B - other) / pL : Infinity, needM = pL ? (netL / .95 / VM[r.id + 'legend'] - 1) * 100 : '';
    // 전설만 노리는 사람(나머지는 전부 분해)
    const netL2 = pL ? (B - (1 - pL) * sv) / pL : Infinity, needM2 = pL ? (netL2 / .95 / VM[r.id + 'legend'] - 1) * 100 : '';
    Cp.push({ 제작법: r.id, 이름: r.n, 숙련: lv, 판매율: rn, 판매가: pn, 원가B: B, 분해환급: r0(sv), '1회 기대수입': r0(rev), '1회 기대손익': r0(rev - B), 'ROI%': r2((rev / B - 1) * 100), '전설이 수입에서 차지%': rev ? r2(revL / rev * 100) : 0,
      전설확률: r4(pL), '전설1개당 제작수': pL ? r2(1 / pL) : '', '전설 순원가(다른품질 수입 뺌)': pL ? r0(netL) : '', '전설 필요마진%(본전)': needM === '' ? '' : r2(needM), '전설만노림 순원가': pL ? r0(netL2) : '', '전설만노림 필요마진%(본전)': needM2 === '' ? '' : r2(needM2), '전설 등록상한마진%': N.MK.MK_Q_MARGIN.legend }); } }
csv('f1_C_전체제작손익.csv', Cp);
// 요약
const pick = (id, lv, rn, pn) => Cp.find(x => x.제작법 === id && x.숙련 === lv && x.판매율 === rn && x.판매가 === pn);
const m100 = Cp.filter(x => x.숙련 === 100 && x.판매율 === '현실가정' && x.판매가 === 'V(마진0)');
const sum = {
  제작법수: A.length, 장신구가구: A.filter(x => x.V후_normal != null).length,
  std_다름: A.filter(x => x['std=B?'] === '다름').length, std_로직사용: '없음 (game-craft 60줄: 특수 미끼 · 비료만 std = recB로 덮어씀, 읽는 곳 없음)',
  '보통V/B 범위_전': [Math.min(...A.filter(x => x['보통V/B_전']).map(x => x['보통V/B_전'])), Math.max(...A.filter(x => x['보통V/B_전']).map(x => x['보통V/B_전']))],
  '보통V/B 범위_후': [Math.min(...A.filter(x => x['보통V/B_후']).map(x => x['보통V/B_후'])), Math.max(...A.filter(x => x['보통V/B_후']).map(x => x['보통V/B_후']))],
  '숙련100 현실가정 V판매 ROI% 범위': [Math.min(...m100.map(x => x['ROI%'])), Math.max(...m100.map(x => x['ROI%']))],
  '숙련100 현실가정 전설 필요마진% 범위': [Math.min(...m100.map(x => x['전설 필요마진%(본전)'])), Math.max(...m100.map(x => x['전설 필요마진%(본전)']))],
  '숙련100 전설만노림 필요마진% 범위': [Math.min(...m100.map(x => x['전설만노림 필요마진%(본전)'])), Math.max(...m100.map(x => x['전설만노림 필요마진%(본전)']))],
  '전설 확률(식, 숙련100)': oddsAt(N.C, 1).find(x => x[0] === 'legend')[1], 예: { 구리반지_100_현실_V: pick('make_ring_copper', 100, '현실가정', 'V(마진0)'), 구리반지_0_비관_하한: pick('make_ring_copper', 0, '비관', '하한(−50%)'), 화분_100_현실_V: pick('make_furn_planter', 100, '현실가정', 'V(마진0)') } };
json('f1_요약.json', sum); console.log(JSON.stringify(sum, null, 1).slice(0, 2500));
