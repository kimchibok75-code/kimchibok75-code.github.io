// (s4_반짝미끼비료.mjs의 계산 함수를 그대로 가져옴) §6-4 반짝 특수 미끼 · 반짝 특수 비료: 지금(희귀 ×1.25 · 30/20번) vs (가) 희귀 ×1.6 vs (나) 횟수 2배 — 장비 단계별 손익
// 실행 (프로젝트 루트): node "plan/경제검증/F_재검증/생활수익/s4_반짝미끼비료.mjs"
// → s4_단계별_손익.csv · s4_재료조정_격자.csv · s4_추천안_확인.csv
// 손익: 한 묶음으로 늘어나는 판매 수입(닫힌 식) vs ① 원가 = 재료 기준가 + 제작비 (recB) ② 기회비용 = 그 식재료를 만들려고 손질한 물고기 · 작물을 그냥 팔았으면 받았을 골드 (+ 수액 · 섬유는 기준가 + 제작비)
// 전설 확률은 안 바뀜 (lureRare의 rare 배율은 전설을 건드리지 않음 — 표에 전설 확률 변화 열로 확인)
// 값 효과(물고기/작물 값 %)는 늘어난 수입과 기회비용 둘 다 같이 곱해져서 비율이 거의 안 바뀜 → '효과 없음'으로 계산
import { R, L, CR, csv, fishGrades, cropGrades, withTV, r0, r1, r2 } from '../F_재검증/생활수익/fl.mjs';
import fs from 'node:fs';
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

// ───── 지시서 33 §5: 희귀 ×1.6 · 횟수 30/20 그대로 · 재료 줄이기 (미끼 약 10%, 비료 약 20%에서 시작) → 6~10단계 '늘어난 수입 ÷ 포기한 원물 판매가(기회비용)'
// 목표: 10단계 1.2~2.0. 후보 레시피를 정수로 찾아 가장 1.6에 가까운 것을 고름 (모든 재료 1개짜리는 피함: 수액 · 섬유는 1~2개 그대로 두되 비율 검사에 포함)
const RARE = 1.6, OP = []; withTV('after', () => { for (let t = 0; t < 10; t++) OP[t] = ingOpp(t); });
const evalR = (kind, id, inn, fee) => { let out; withTV('after', () => { out = [5, 6, 7, 8, 9].map(t => { const g = oneGain(kind, t, RARE), gain = g.d * R.LURES[id].uses, c = costOf(inn, fee, OP[t]); return { t: t + 1, gain, base: c.base, op: c.op, r: gain / c.op, dl: g.dl }; }); }); return out; };
const CANDS = {
  bait: [], fert: [] };
for (const fr of [1, 2, 3]) for (const fu of [2, 3, 4, 5, 6]) for (const fib of [0, 1]) for (const sap of [0, 1, 2]) for (const fee of [200, 500, 1000]) CANDS.bait.push({ fish_rare: fr, fruit: fu, ...(fib && { fiber: fib }), ...(sap && { sap }), _fee: fee });
for (const fu of [3, 4, 5, 6, 8]) for (const vg of [4, 5, 6, 8]) for (const fib of [0, 1, 2]) for (const sap of [0, 1]) for (const fee of [200, 500, 1000]) CANDS.fert.push({ fruit: fu, vegetable: vg, ...(fib && { fiber: fib }), ...(sap && { sap }), _fee: fee });
const rows = [['아이템', '레시피(재료)', '제작비', '6단계', '7단계', '8단계', '9단계', '10단계', '10단계 늘어난 수입/묶음', '10단계 기회비용', '전설 확률 변화', '고른 안']];
const PICK = {};
for (const [kind, id, nm] of KINDS) {
  const OLD = { bait: { fish_rare: 10, fruit: 20, fiber: 1, sap: 2 }, fert: { fruit: 25, vegetable: 30, fiber: 2, sap: 1 } }[kind];   // 지시서 33 전 레시피
  const r = REC(id), cur = evalR(kind, id, OLD, 1000); rows.push([nm, '예전 재료 그대로 + ×1.6: ' + JSON.stringify(OLD), 1000, ...cur.map(x => r2(x.r)), r0(cur[4].gain), r0(cur[4].op), r2(Math.max(...cur.map(x => Math.abs(x.dl)))), '참고']);
  let best = null;
  for (const C of CANDS[kind]) { const { _fee, ...inn } = C, e = evalR(kind, id, inn, _fee), top = e[4].r; if (top < 1.2 || top > 2) continue; const score = Math.abs(top - 1.6) + (e[3].r < 1 ? .5 : 0); if (!best || score < best.score) best = { score, inn, fee: _fee, e }; }
  PICK[kind] = best; rows.push([nm, '추천: ' + JSON.stringify(best.inn) + ' ×1.6', best.fee, ...best.e.map(x => r2(x.r)), r0(best.e[4].gain), r0(best.e[4].op), r2(Math.max(...best.e.map(x => Math.abs(x.dl)))), 'O']);
}
fs.writeFileSync(new URL('./g2_반짝미끼비료.csv', import.meta.url), '\uFEFF' + rows.map(r => r.map(v => typeof v === 'string' && v.includes(',') ? '"' + v.replace(/"/g, '""') + '"' : v).join(',')).join('\n'));
for (const r of rows) console.log(r.join(' | '));
console.log(JSON.stringify(PICK.bait && { bait: [PICK.bait.inn, PICK.bait.fee], fert: [PICK.fert.inn, PICK.fert.fee] }));
