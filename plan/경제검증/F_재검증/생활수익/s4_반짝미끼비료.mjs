// §6-4 반짝 특수 미끼 · 반짝 특수 비료: 지금(희귀 ×1.25 · 30/20번) vs (가) 희귀 ×1.6 vs (나) 횟수 2배 — 장비 단계별 손익
// 실행 (프로젝트 루트): node "plan/경제검증/F_재검증/생활수익/s4_반짝미끼비료.mjs"
// → s4_단계별_손익.csv · s4_재료조정_격자.csv · s4_추천안_확인.csv
// 손익: 한 묶음으로 늘어나는 판매 수입(닫힌 식) vs ① 원가 = 재료 기준가 + 제작비 (recB) ② 기회비용 = 그 식재료를 만들려고 손질한 물고기 · 작물을 그냥 팔았으면 받았을 골드 (+ 수액 · 섬유는 기준가 + 제작비)
// 전설 확률은 안 바뀜 (lureRare의 rare 배율은 전설을 건드리지 않음 — 표에 전설 확률 변화 열로 확인)
// 값 효과(물고기/작물 값 %)는 늘어난 수입과 기회비용 둘 다 같이 곱해져서 비율이 거의 안 바뀜 → '효과 없음'으로 계산
import { R, L, CR, csv, fishGrades, cropGrades, withTV, r0, r1, r2 } from './fl.mjs';
const MATV = id => L.MAT_BY[id]?.v || 0, REC = id => CR.RECIPES.find(r => r.out === id);
// 식재료 하나의 기회비용 (단계 t의 일반 · 희귀 물고기/작물을 팔았으면 받을 값 ÷ 손질 개수, 전설은 기본 손질 아님)
function ingOpp(t) {
  const acc = {}; const add = (to, sale, n, p) => { const a = acc[to] ||= [0, 0]; a[0] += p * sale; a[1] += p * n; };
  for (const sea of [false, true]) for (const x of fishGrades(t, t, sea).perFish) if (x.g !== 'legend') { const P = L.PREP_FISH[x.id]; add(P.to, x.ev, P.n, x.prob / 2); }
  for (const x of cropGrades(t, t).perCrop) if (x.g !== 'legend') { const P = L.PREP_CROP[x.id]; add(P.to, x.ev, P.n, x.prob); }
  const o = {}; for (const [k, [s, n]] of Object.entries(acc)) o[k] = s / n; return o;
}
const VAR = [['지금 (희귀 ×1.25)', 1.25, 1], ['(가) 희귀 ×1.6', 1.6, 1], ['(나) 횟수 2배 (희귀 ×1.25)', 1.25, 2]];
// 한 번(던지기 · 심기)에 늘어나는 기대 값
function oneGain(kind, t, rare) {
  if (kind === 'bait') { let d = 0, dl = 0; for (const sea of [false, true]) { const a = fishGrades(t, t, sea, t), b = fishGrades(t, t, sea, t, { rare }); d += (b.ev - a.ev) / 2; dl += ((b.grades.legend || 0) - (a.grades.legend || 0)) / 2; } const hit = R.fishHit(t); return { d: d * hit, dl, used: d !== 0 }; }
  const a = cropGrades(t, t, t), b = cropGrades(t, t, t, { rare }); return { d: b.ev - a.ev, dl: (b.grades.legend || 0) - (a.grades.legend || 0), used: b.ev !== a.ev };
}
const costOf = (inn, fee, opp, k = 1) => { let base = fee, op = fee; for (const [id, q0] of Object.entries(inn)) { const q = ['fish_rare', 'fish_common', 'fruit', 'vegetable', 'grain'].includes(id) ? q0 * k : q0; base += MATV(id) * q; op += q * (opp[id] ?? MATV(id)); } return { base, op }; };
const KINDS = [['bait', 'lure_bait_gold', '반짝 특수 미끼'], ['fert', 'lure_fert_gold', '반짝 특수 비료']];
const rows = [['TV(9단계 배율)', '장비 단계', '아이템', '안', '한 묶음 횟수', '한 번에 늘어나는 기대 값', '묶음당 늘어나는 수입', '전설 확률 변화(%p)', '원가(기준가 + 제작비)', '기회비용(식재료 대신 팔았으면)', '수입 ÷ 원가', '수입 ÷ 기회비용', '판정(기회비용 기준)']];
const G = {};
for (const w of ['before', 'after']) withTV(w, () => { for (let t = 0; t < 10; t++) { const opp = ingOpp(t); for (const [kind, id, nm] of KINDS) { const r = REC(id), uses0 = R.LURES[id].uses;
  for (const [vn, rare, um] of VAR) { const g = oneGain(kind, t, rare), uses = uses0 * um, gain = g.d * uses, c = costOf(r.in, r.fee, opp);
    G[w + kind + t + vn] = { gain, c, opp, r, g, uses };
    rows.push([w === 'before' ? '변경 전 38.5 · 37.2' : `변경 후 ${R.FISH_TV[8]} · ${R.CROP_TV[8]}`, t + 1, nm, vn, uses, r1(g.d), r0(gain), r2(g.dl * 100), r0(c.base), r0(c.op), r2(gain / c.base), r2(gain / c.op), !g.used ? '효과 없음(희귀 후보 없음)' : gain >= c.op * 1.2 ? '이익' : gain >= c.op ? '본전' : '손해']); } } } });
csv('s4_단계별_손익.csv', rows);
// 재료 조정 격자 (변경 후 TV): 희귀 배율 × 횟수 배수 × 식재료 수량 배율 → 단계 7~10에서 수입 ÷ 기회비용
const grid = [['희귀 배율', '횟수 배수', '식재료 수량 배율', '아이템', '7단계', '8단계', '9단계', '10단계', '7~10 중 가장 낮은 값', '전부 1.2 이상?']];
withTV('after', () => { const OP = Array.from({ length: 10 }, (_, t) => ingOpp(t));
  for (const rare of [1.25, 1.6, 2]) for (const um of [1, 2]) for (const k of [1, .5, .3, .2, .1]) for (const [kind, id, nm] of KINDS) {
    const r = REC(id), v = [6, 7, 8, 9].map(t => { const g = oneGain(kind, t, rare), gain = g.d * R.LURES[id].uses * um, c = costOf(r.in, r.fee, OP[t], k); return gain / c.op; });
    grid.push([rare, um, k, nm, ...v.map(r2), r2(Math.min(...v)), Math.min(...v) >= 1.2 ? 'O' : '']);
  } });
csv('s4_재료조정_격자.csv', grid);
// 추천안 확인 (격자에서 7~10단계 모두 수입 ÷ 기회비용 1.2 이상이 되는 가장 작은 조정): 단계 1~10
//  ① 희귀 ×1.6 + 횟수 2배 + 식재료 미끼 0.3배(고급 생선살 10 → 3 · 과일 20 → 6) / 비료 0.5배(과일 25 → 13 · 채소 30 → 15)
//  ② 희귀 ×1.6만 + 식재료 미끼 0.1배(고급 생선살 10 → 1 · 과일 20 → 2) / 비료 0.2배(과일 25 → 5 · 채소 30 → 6)
const chk = [['안', '장비 단계', '아이템', '식재료 수량 배율', '묶음당 늘어나는 수입', '원가(기준가)', '기회비용', '수입 ÷ 기회비용', '수입 ÷ 원가']];
withTV('after', () => { for (const [vn, rare, um, kb, kf] of [['추천 ①: ×1.6 + 횟수 2배 + 식재료 0.3/0.5배', 1.6, 2, .3, .5], ['추천 ②: ×1.6 + 식재료 0.1/0.2배', 1.6, 1, .1, .2], ['참고: ×1.6 + 횟수 2배 (재료 그대로)', 1.6, 2, 1, 1]]) for (let t = 0; t < 10; t++) { const opp = ingOpp(t); for (const [kind, id, nm] of KINDS) {
  const k = kind === 'bait' ? kb : kf, r = REC(id), g = oneGain(kind, t, rare), gain = g.d * R.LURES[id].uses * um, c = costOf(r.in, r.fee, opp, k); chk.push([vn, t + 1, nm, k, r0(gain), r0(c.base), r0(c.op), r2(gain / c.op), r2(gain / c.base)]); } } });
csv('s4_추천안_확인.csv', chk);
for (const [kind, , nm] of KINDS) console.log(nm, [5, 7, 8, 9].map(t => `T${t + 1} ` + VAR.map(([vn]) => { const x = G['after' + kind + t + vn]; return r2(x.gain / x.c.op); }).join('/')).join(' | '), '(수입÷기회비용: 지금/×1.6/2배)');
