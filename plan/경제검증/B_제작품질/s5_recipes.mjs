// §5 제작법 전수 경제표 + 차익(무한 루프) 검사. node s5_recipes.mjs
import { writeFileSync } from 'node:fs';
import { C, LF, MK, R, LG, LIFE_DATA, matV, csv, r0, r2, r4, QIDS, stats } from './lib.mjs';
const { RECIPES, ACC_BY, recB, craftXp, salvageOf, evalOf, QV } = C, MAT_BY = LF.MAT_BY;
const FURN = Object.fromEntries(LIFE_DATA.furniture.map(f => [f.id, f]));
const first = out => RECIPES.find(q => q.out === out);
const log = [];
// 1) 가공품 값 고정점 검사
const vv = {}, V = id => (id === 'wood' ? 20 : id === 'stone' ? 30 : vv[id] ?? MAT_BY[id]?.v ?? 0);
for (let it = 0; it < 10; it++) for (const r of RECIPES) if (!r.uniq && !r.up && MAT_BY[r.out]?.type === '가공품' && first(r.out) === r) vv[r.out] = Math.round((Object.entries(r.in).reduce((a, [id, q]) => a + V(id) * q, 0) + r.fee) / (r.qty || 1));
const fixRows = Object.entries(vv).map(([id, v]) => ({ 가공품: id, 이름: MAT_BY[id].n, 지금값_v: MAT_BY[id].v, 고정점값: v, 예전값_v0: MAT_BY[id].v0, 차이: MAT_BY[id].v - v }));
csv('5_가공품값_고정점검사.csv', fixRows);
if (fixRows.some(x => x.차이)) log.push('가공품 값 고정점 불일치: ' + fixRows.filter(x => x.차이).map(x => x.가공품).join(','));
// 2) 원물까지 풀어 쓴 원가
function expand(r, mult = 1, acc = { raw: {}, fee: 0, sec: 0 }) {
  acc.fee += r.fee * mult; acc.sec += r.sec * mult;
  for (const [id, q] of Object.entries(r.in)) { const m = MAT_BY[id], sub = m?.type === '가공품' ? first(id) : null;
    if (sub && sub !== r) expand(sub, q * mult / (sub.qty || 1), acc); else acc.raw[id] = (acc.raw[id] || 0) + q * mult; }
  return acc;
}
// 3) 장신구 옵션 계수 중앙값 (품질 · 장신구마다 2만 번)
const optFmed = {}, odds1 = q => QIDS.map(k => [k, k === q ? 1 : 0]);
for (const r of RECIPES.filter(r => r.acc)) for (const q of QIDS) { const a = []; for (let i = 0; i < 20000; i++) a.push(C.optF(C.rollAcc(null, r, 'of' + r.id, i, odds1(q)).o)); optFmed[r.id + q] = stats(a).median; }
const rows = [];
for (const r of RECIPES) {
  const B = recB(r), ex = expand(r), rawV = Object.entries(ex.raw).reduce((a, [id, q]) => a + matV(id) * q, 0), salv = salvageOf(r.id).reduce((a, [id, q]) => a + matV(id) * q, 0);
  const isAcc = r.acc, isF = r.furn;
  const outV = r.uniq ? (isAcc ? ACC_BY[r.out].v : FURN[r.out].v) : (MAT_BY[r.out]?.v || 0) * (r.qty || 1);
  const row = { 제작법: r.id, 이름: r.n, 종류: r.type, 건물: r.bld, 최소Lv: r.min, 대체: r.alt ? 'ALT' : r.up ? '승급' : (r.uniq && first(r.out) !== r ? 'ALT' : ''), 사냥소재: r.hunt ? 'O' : '',
    재료: JSON.stringify(r.in), 제작비: r.fee, 원가B: B, std_예전: r.std ?? '', std대비B: r.std ? r2(B / r.std) : '', 원물까지_원가: r0(rawV + ex.fee), 원물까지_제작비합: r0(ex.fee), 원물까지_초합: r0(ex.sec),
    결과: r.out, 수량: r.qty || 1, 결과기준가치: r0(outV), 개당원가: r0(B / (r.qty || 1)), 결과값_대비원가: r2(outV / B), 경험치: craftXp(r), 경험치_1만골드당: r2(craftXp(r) / B * 1e4),
    초: r.sec, 초_Lv100: r2(r.sec * .7), 분해환급가치: r.uniq ? r0(salv) : '', 분해환급률: r.uniq ? r4(salv / B) : '' };
  if (!r.uniq) { const it = { kind: 'stack', item: r.out, qty: 1 }, [lo, hi] = MK.mkPriceRange(it); row.시장_개당_하한 = lo; row.시장_개당_상한 = hi; row.마진상한 = MK.mkMarginMax(it); row.손익분기_마진 = r2((B / (r.qty || 1)) / (MAT_BY[r.out].v * .95) * 100 - 100); }
  for (const q of QIDS) { if (!r.uniq) continue;
    let v = evalOf(r.out, { b: B, q }); if (isAcc && !C.EVAL_V2) v = Math.round(C.evalNormal('acc', B) * QV.acc[q] * optFmed[r.id + q]);   /* 2026-11-30 지시서 33: EVAL_V2면 게임과 같은 evalOf (옵션 굴림 배율은 중간값 1) */
    const [lo, hi] = MK.mkPriceRange({ kind: 'inst', item: r.out, data: { q } }, v); row['V_' + q] = v; row['하한_' + q] = lo; row['상한_' + q] = hi; }
  if (r.uniq) { row.보통V_대비원가 = r2(row.V_normal / B); row.보통_상한판매로_원가회수 = row.상한_normal * .95 >= B ? 'O' : 'X';
    row.원가회수_최저품질 = QIDS.find(q => row['상한_' + q] * .95 >= B) || '없음'; row.조잡하한_대비_분해환급 = r2(salv / row.하한_rough); }
  rows.push(row);
}
csv('5_제작법_전수경제표.csv', rows);
const stdRows = rows.filter(x => x.std_예전 !== '' && x.std_예전 !== x.원가B).map(x => ({ 제작법: x.제작법, 이름: x.이름, std_예전: x.std_예전, 지금원가B: x.원가B, 배율: x.std대비B }));
csv('5_std불일치.csv', stdRows);
// 5) 차익 검사
const arb = [];
const add = (k, what, gain, cond, note) => arb.push({ 검사: k, 대상: what, 이익_골드: r0(gain), 조건: cond, 판정: gain > 0 ? '⚠ 이익' : '이익 없음', 메모: note });
for (const x of rows) { const r = RECIPES.find(q => q.id === x.제작법);
  if (r.uniq) { add('제작→분해', x.제작법, x.분해환급가치 - x.원가B, '항상', '환급률 ' + x.분해환급률);
    add('최저가 매수(조잡)→분해', x.제작법, x.분해환급가치 - x.하한_rough, '유저 매물이 하한가로 있을 때 (유저 사이 이전, 새 골드 없음)', '하한가 ' + x.하한_rough);
    for (const q of ['rough', 'normal', 'legend']) { const P = x['하한_' + q], gain = P * .95 - x.원가B; add('NPC 매입 금화 생성(' + q + ', 하한가 등록)', x.제작법, gain, 'NPC 매입 켜짐 + 예산 > 0 (운영은 코드로 예산 0)', `P=${P}, 확률 npcBuyP(-50)=${r2(MK.npcBuyP(-50))}`); } }
  else if (MAT_BY[r.out]) { const unit = x.개당원가, v = MAT_BY[r.out].v, more = r.bld === 'restaurant' && !r.lure ? .3 : 0;
    add('NPC 매입 금화 생성(스택, 마진 30%)', x.제작법, (v * 1.3 * .95) * (1 + more) - unit, 'NPC 매입 켜짐 + 예산 > 0, 묶음 v≤10만 · 하루 5묶음 · 같은 품목 1묶음', more ? '요리 Lv100 하나 더 30% 포함' : '');
    if (more) add('요리 하나 더(기대값, 유저 시장)', x.제작법, v * (1 + more) - unit, '요리 Lv.100', '결과 기준가치 ×1.3 기대'); }
}
const altRows = RECIPES.filter(r => r.alt || r.up || (r.uniq && first(r.out) !== r)).map(r => { const f = first(r.out), unit = recB(r) / (r.qty || 1), base = recB(f) / (f.qty || 1);
  return { 제작법: r.id, 이름: r.n, 종류: r.up ? '승급' : r.uniq ? '장신구 대체' : '가공 대체', 정규: f.id, 개당원가: r0(unit), 정규개당원가: r0(base), 배율: r2(unit / base), 판정: unit < base ? '⚠ 정규보다 쌈' : '정규 이상',
    메모: r.uniq ? `보통 평가가치 ${r0(C.evalNormal('acc', recB(r)))} (정규 ${r0(C.evalNormal('acc', recB(f)))}) · 사냥소재면 전투 성향 ${r.hunt ? 'O' : 'X'}` : '' }; });
csv('5_대체·승급제작법.csv', altRows);
// 전설 요리
const legs = [...R.FISH_LIST.filter(f => f.grade === 'legend').map(f => ['f', f, R.fishPrice(f, f.min), R.fishPrice(f, f.max)]), ...R.CROP_LIST.filter(x => x.grade === 'legend').map(x => ['c', x, R.cropPrice(x, x.min), R.cropPrice(x, x.max)])];
const ldRows = []; let worst = -Infinity, worstV = -Infinity;
for (let i = 0; i < legs.length; i++) for (let j = i; j < legs.length; j++) { const [ta, A, alo, ahi] = legs[i], [tb, Bb, blo, bhi] = legs[j]; if (ta === tb) continue;
  for (const [pa, pb, tag] of [[alo, blo, '최소'], [ahi, bhi, '최대'], [(alo + ahi) / 2, (blo + bhi) / 2, '중간']]) { const s = LG.ldScore(pa, pb), v = MK.ldValue(s);
    if (tag === '중간') ldRows.push({ 조합: A.id + '_' + Bb.id, 재료1: A.n, 재료2: Bb.n, 재료값합_중간: r0(pa + pb), 점수s: s, 기준가치: v, 상한가: v * 2, 상한가판매_이익: r0(v * 2 * .95 - pa - pb), 기준가치판매_이익: r0(v * .95 - pa - pb), 숨겨진레시피: LG.ldHidden(A.id + '_' + Bb.id) || LG.ldHidden(Bb.id + '_' + A.id) ? 'O' : '' });
    worst = Math.max(worst, v * 2 * .95 - pa - pb); worstV = Math.max(worstV, v * .95 - pa - pb); } }
csv('5_전설요리_가치vs재료.csv', ldRows);
arb.push({ 검사: '전설 요리 → 경매장 상한가(×2)', 대상: '물고기×작물 78조합 × 재료 최소/최대/중간', 이익_골드: r0(worst), 조건: '유저가 상한가로 사 줄 때만 (NPC는 전설 요리 안 삼)', 판정: worst > 0 ? '⚠ 이익(유저 이전)' : '이익 없음', 메모: '기준가치(×1)로 팔 때 최대 이익 ' + r0(worstV) });
csv('5_차익검사.csv', arb);
const pos = arb.filter(a => a.판정.startsWith('⚠'));
const sum = { 가공품고정점_불일치: fixRows.filter(x => x.차이).length, std불일치: stdRows.length, 제작법수: rows.length, 검사수: arb.length, 이익있음: pos.length,
  이익있음_분류: Object.fromEntries([...new Set(pos.map(a => a.검사))].map(k => [k, pos.filter(a => a.검사 === k).length])),
  장신구가구_원가회수최저품질: Object.fromEntries(rows.filter(x => x.원가회수_최저품질).map(x => [x.제작법, x.원가회수_최저품질])), 로그: log };
writeFileSync(new URL('./5_요약.json', import.meta.url), JSON.stringify(sum, null, 1));
console.log(JSON.stringify(sum, null, 1));
