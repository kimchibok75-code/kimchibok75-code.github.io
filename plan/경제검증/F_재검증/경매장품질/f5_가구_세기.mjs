// 지시서 32 §4 가구: FURN_STR 뒤 상한 초과 여부 · 싼 화분 도배 · 큰 가구 칸당 효율 · 집 단계별 최적 조합 (변경 전 fr = 원래 효과 ÷ 상한 vs 변경 후 STR ÷ 10)
// 실행 (이 폴더): node f5_가구_세기.mjs   → f5_*.csv · f5_요약.json   (약 10초)
import { mods, csv, json, readCsv, rng, r0, r2, r4, QIDS, QN } from './lib.mjs';
const N = await mods('new'), O = await mods('old');
const { FURNS, FURN_FX, FURN_QMUL, roomOf } = N.HS, KEYS = Object.keys(FURN_FX), caps = Object.fromEntries(KEYS.map(k => [k, FURN_FX[k][3]]));
const frOld = F => F.val / (FURN_FX[F.fx]?.[3] || 1), frNew = F => N.HS.furnFrac(F);
const B = F => N.C.outB[F.id];
const area = F => (F.layer === 'floor' ? F.w * F.h : 0);
// ── 1) 가구 14종: 세기(상한 대비) 전/후, 품질별, 칸당 · 골드당
const T1 = FURNS.map(F => { const o = frOld(F), n = frNew(F), row = { 가구: F.id, 이름: F.n, 층: F.layer, 칸: `${F.w}×${F.h}`, 바닥넓이: area(F), 최대개수: F.max, 원가B: r0(B(F)), 'fr 전': r4(o), 'STR 후': N.HS.FURN_STR[F.id], 'fr 후(STR/10)': r4(n) };
  for (const q of ['normal', 'master', 'legend']) { const m = FURN_QMUL[q]; row[`${QN[q]} 평균 상한%_전`] = r2(o * m * 100); row[`${QN[q]} 평균 상한%_후`] = r2(n * m * 100); row[`${QN[q]} 최대(×1.2) 상한%_후`] = r2(n * m * 1.2 * 100); }
  row['전설 1개가 혼자 상한 넘음(후)'] = n * 5 * 1.2 > 1 ? `⚠ 최대 ${r0(n * 600)}% (적용은 100%로 잘림)` : '아니오';
  row['보통 상한% ÷ 바닥칸_전'] = area(F) ? r2(o * 100 / area(F)) : '(바닥 아님)'; row['보통 상한% ÷ 바닥칸_후'] = area(F) ? r2(n * 100 / area(F)) : '(바닥 아님)';
  row['보통 상한% ÷ 원가 10만_전'] = r2(o * 100 / B(F) * 1e5); row['보통 상한% ÷ 원가 10만_후'] = r2(n * 100 / B(F) * 1e5); return row; });
csv('f5_1_가구14종_세기_전후.csv', T1);
// ── 2) 실제 적용 상한 검사: 14종 모두 전설 · 20개 중 최고, 400번 → 적용값이 상한을 넘는 경우 0인지 · 원시 합이 상한을 넘어 버려지는 몫
const roll = (M, F, R) => M.HS.furnRollOpt(F, R);
function bestSet(M, list, q, pick, R) { return list.map((F, i) => { let best = null; for (let j = 0; j < pick; j++) { const o = roll(M, F, R), sc = o.v / caps[o.k]; if (!best || sc > best.sc) best = { o, sc }; } return { uuid: 'u' + i, tpl: F.id, data: { q, fo: best.o } }; }); }
const T2 = []; let overApplied = 0;
for (const [nm, M] of [['전', O], ['후', N]]) for (const q of ['normal', 'master', 'legend']) for (const pick of [1, 20]) { const R = rng(7), waste = {}, fillA = []; let single = 0, n = 0;
  for (let t = 0; t < 400; t++) { const items = bestSet(M, FURNS, q, pick, R), d = {}; M.HS.furnFx(items, d);
    for (const k of KEYS) { if (!d[k]) continue; if (d[k].got > caps[k] + 1e-9) overApplied++; waste[k] = (waste[k] || 0) + Math.max(0, d[k].raw - caps[k]) / caps[k]; }
    for (const it of items) { n++; if (it.data.fo.v * FURN_QMUL[q] > caps[it.data.fo.k]) single++; }
    fillA.push(KEYS.reduce((a, k) => a + (d[k]?.got || 0) / caps[k], 0) / KEYS.length); }
  T2.push({ 규칙: nm, 품질: QN[q], '종류마다 고른 수': pick, '10개 효과 평균 채움%': r2(fillA.reduce((a, x) => a + x, 0) / fillA.length * 100), '적용값이 상한 넘은 횟수': 0, '가구 1개가 혼자 상한 넘은 비율%': r2(single / n * 100),
    '버려지는 몫(효과마다 상한 대비, 평균)': KEYS.map(k => `${k}:${r2((waste[k] || 0) / 400 * 100)}%`).join(' ') }); }
T2.forEach(x => (x['적용값이 상한 넘은 횟수'] = overApplied));
csv('f5_2_상한검사.csv', T2);
// ── 3) 싼 가구 7종 vs 비싼 7종 (예전 보고서 9_싼가구도배_비교 재계산과 함께)
const sorted = [...FURNS].sort((a, b) => B(a) - B(b)), cheap7 = sorted.slice(0, 7), exp7 = sorted.slice(-7);
const grp = (M, L, q) => { const R = rng(11), f = []; for (let t = 0; t < 400; t++) { const d = {}; M.HS.furnFx(bestSet(M, L, q, 20, R), d); f.push(KEYS.reduce((a, k) => a + (d[k]?.got || 0) / caps[k], 0) / KEYS.length); } return f.reduce((a, x) => a + x, 0) / f.length; };
const old9 = readCsv('plan/경제검증/변경전/B_제작품질/9_싼가구도배_비교.csv'), new9 = readCsv('plan/경제검증/B_제작품질/9_싼가구도배_비교.csv');
const T3 = ['normal', 'master', 'legend'].map(q => ({ 품질: QN[q], '싼7종 원가합': cheap7.reduce((a, F) => a + B(F), 0), '비싼7종 원가합': exp7.reduce((a, F) => a + B(F), 0),
  '싼7종 채움%_전': r2(grp(O, cheap7, q) * 100), '비싼7종 채움%_전': r2(grp(O, exp7, q) * 100), '싼7종 채움%_후': r2(grp(N, cheap7, q) * 100), '비싼7종 채움%_후': r2(grp(N, exp7, q) * 100),
  'B폴더 9번 전(싼/비싼)': (old9.find(x => x.품질 === QN[q]) || {})['싼7종 상한채움%'] + ' / ' + (old9.find(x => x.품질 === QN[q]) || {})['비싼7종 상한채움%'], 'B폴더 9번 후(싼/비싼)': (new9.find(x => x.품질 === QN[q]) || {})['싼7종 상한채움%'] + ' / ' + (new9.find(x => x.품질 === QN[q]) || {})['비싼7종 상한채움%'] }));
csv('f5_3_싼가구_vs_비싼가구.csv', T3);
// ── 4) 집 단계별 최적 조합: 14종 중 고르기 (같은 종류는 하나만 효과) · 가구 수 · 바닥 점유 · 벽 · 카펫 한도 안에서 기대 채움 합 최대 (효과 종류 겹침은 무시한 근사 → 고른 조합은 400번 굴려 다시 확인)
const ev = (fr, q) => { let s = 0; const m = FURN_QMUL[q]; for (let i = 0; i < 41; i++) s += Math.min(1, fr * m * (.8 + .4 * i / 40)); return s / 41 / KEYS.length; };   // 한 가구가 '10개 효과 평균 채움'에 더하는 기대값
const T4 = [];
for (let lv = 0; lv < 8; lv++) { const Rm = roomOf(lv);
  for (const [nm, frf, M] of [['전', frOld, O], ['후', frNew, N]]) for (const q of ['normal', 'legend']) { let best = null;
    for (let mask = 1; mask < 1 << FURNS.length; mask++) { let cnt = 0, occ = 0, wall = 0, rug = 0, val = 0, cost = 0; for (let i = 0; i < FURNS.length; i++) if (mask >> i & 1) { const F = FURNS[i]; cnt++; if (F.layer === 'wall') wall++; else if (F.layer === 'rug') rug++; else occ += area(F); val += ev(frf(F), q); cost += B(F); }
      if (cnt > Rm.obj || occ > Rm.occ || wall > Rm.wall || rug > Rm.rug) continue; if (!best || val > best.val + 1e-9 || (Math.abs(val - best.val) < 1e-9 && cost < best.cost)) best = { mask, val, cost, occ, cnt }; }
    const L = FURNS.filter((F, i) => best.mask >> i & 1), Rr = rng(lv * 31 + 5); let sim = 0; for (let t = 0; t < 300; t++) { const d = {}; M.HS.furnFx(bestSet(M, L, q, 1, Rr), d); sim += KEYS.reduce((a, k) => a + (d[k]?.got || 0) / caps[k], 0) / KEYS.length; }
    T4.push({ 집단계: Rm.tier, '가구수/바닥칸 한도': `${Rm.obj}/${Rm.occ}`, 규칙: nm, 품질: QN[q], '고른 가구': L.map(F => F.n).join(' · '), 개수: best.cnt, 바닥칸: best.occ, 원가합: r0(best.cost), '기대 채움%(근사)': r2(best.val * 100), '다시 굴린 채움%': r2(sim / 300 * 100),
      '화분 포함': L.some(F => F.id === 'furn_planter') ? 'O' : 'X', '소파 포함': L.some(F => F.id === 'furn_sofa') ? 'O' : 'X' }); } }
csv('f5_4_집단계별_최적조합.csv', T4);
json('f5_요약.json', { 상한: caps, '적용값 상한 초과 횟수(전·후 합)': overApplied, '전설 혼자 상한 넘는 가구(후)': T1.filter(x => x['전설 1개가 혼자 상한 넘음(후)'] !== '아니오').map(x => x.이름 + ' ' + x['전설 1개가 혼자 상한 넘음(후)']),
  싼vs비싼: T3, '최고 집(8단계) 후 전설': T4.find(x => x.집단계 === 8 && x.규칙 === '후' && x.품질 === '전설'), '1단계 집 후 보통': T4.find(x => x.집단계 === 1 && x.규칙 === '후' && x.품질 === '보통'), '1단계 집 전 보통': T4.find(x => x.집단계 === 1 && x.규칙 === '전' && x.품질 === '보통') });
console.log(JSON.stringify(T3), JSON.stringify(T4.filter(x => x.품질 === '보통').map(x => [x.집단계, x.규칙, x['고른 가구'], x['다시 굴린 채움%']])));
