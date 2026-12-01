// §9 가구: 전 종 원가 · 칸 · 품질 확률 · 랜덤 옵션 세기 · 같은 종류 최고 하나 · 상한 · 싼 가구 도배 검사 · 포화. node s9_furniture.mjs [N=100000]
import { writeFileSync } from 'node:fs';
import { C, HS, csv, r0, r2, r4, oddsAt, QIDS, QN, stats } from './lib.mjs';
const N = +(process.argv[2] || 100000);
const { RECIPES, recB, rollAcc, evalOf } = C, { FURNS, FURN_FX, FURN_QMUL, furnFx, roomOf } = HS;
const rec = id => RECIPES.find(r => r.out === id);
const KEYS = Object.keys(FURN_FX);
// 1) 가구 전 종 표 + 옵션 몬테카를로 (실제 rollAcc → furnRollOpt)
const rows = [], dist = [];
for (const F of FURNS) { const r = rec(F.id), B = recB(r), fr = F.val / FURN_FX[F.fx][3], area = F.w * F.h;
  const kc = Object.fromEntries(KEYS.map(k => [k, 0])), share = []; let n = 0;
  for (let i = 0; i < N; i++) { const x = rollAcc(null, r, 'f9|' + F.id, i, oddsAt(1)); const o = x.fo; kc[o.k]++; share.push(o.v / FURN_FX[o.k][3]); }
  const st = stats(share);
  const row = { 가구: F.id, 이름: F.n, 층: F.layer, '칸(w×h)': `${F.w}×${F.h}`, 넓이: F.layer === 'floor' ? area : 0, 최대개수: F.max, 원래효과: F.fx, 원래값: F.val, '상한 대비 비율 fr': r4(fr), 원가B: B, 보통평가가치: evalOf(F.id, { b: B, q: 'normal' }),
    '보통 옵션 = 상한의 % (평균)': r2(st.mean * 100), p10: r2(st.p10 * 100), p90: r2(st.p90 * 100), '전설(×5) = 상한의 % (평균)': r2(st.mean * 500), '걸작(×3)': r2(st.mean * 300), '뛰어남(×2)': r2(st.mean * 200),
    '상한 대비 세기 ÷ 원가(백만골드당 %)': r2(st.mean * 100 / B * 1e6), '세기 ÷ 넓이': F.layer === 'floor' ? r2(st.mean * 100 / area) : '', 옵션종류분포: KEYS.map(k => `${k}:${r2(kc[k] / N * 100)}`).join(' ') };
  rows.push(row); }
csv('9_가구_전종.csv', rows);
// 2) 품질 확률 (숙련별, 실제 qualOdds 식) + 원하는 옵션(예: 공격력)이 상한까지 가는 데 드는 원가
const want = [];
for (const lv of [0, 60, 100]) for (const F of FURNS) { const r = rec(F.id), B = recB(r), odds = oddsAt(lv / 100); let hit = 0, hitAny = 0;
  for (let i = 0; i < 20000; i++) { const x = rollAcc(null, r, 'w9|' + F.id + lv, i, odds); const m = FURN_QMUL[x.q]; if (x.fo.k === 'attack' && x.fo.v * m >= FURN_FX.attack[3]) hit++; if (x.fo.v * m >= FURN_FX[x.fo.k][3]) hitAny++; }
  want.push({ 숙련Lv: lv, 가구: F.id, 원가: B, '공격력 상한(3%)을 혼자 채우는 확률': r4(hit / 20000), '…1개당 원가': hit ? r0(B * 20000 / hit) : '', '아무 옵션이나 혼자 상한 확률': r4(hitAny / 20000), '…1개당 원가 ': hitAny ? r0(B * 20000 / hitAny) : '' }); }
csv('9_가구_혼자상한_비용.csv', want);
// 3) 최대 효과: 14종 × 각 1개(같은 종류는 최고 하나만) · 10개 효과 상한. 품질별로 '좋은 것 고르기' 몬테카를로 → 집 단계(가구 수 · 바닥 칸) 안에서 합
const caps = Object.fromEntries(KEYS.map(k => [k, FURN_FX[k][3]]));
const maxRows = [];
for (const q of ['normal', 'great', 'master', 'legend']) for (const pick of [1, 20]) { const fill = [];
  for (let t = 0; t < 400; t++) { const items = FURNS.map((F, i) => { const r = rec(F.id); let best = null; for (let j = 0; j < pick; j++) { const x = rollAcc(null, r, `m9|${q}|${pick}|${t}|${F.id}`, j, QIDS.map(k => [k, k === q ? 1 : 0])); const sc = x.fo.v / FURN_FX[x.fo.k][3]; if (!best || sc > best.sc) best = { ...x, sc }; } return { uuid: 'u' + i, tpl: F.id, data: { q: best.q, fo: best.fo } }; });
    const d = {}; furnFx(items, d); fill.push(KEYS.reduce((a, k) => a + (d[k]?.got || 0) / caps[k], 0) / KEYS.length); }
  const s = stats(fill); maxRows.push({ 품질: QN[q], '종류마다 고른 수(1=무작위, 20=20개 중 최고)': pick, '10개 효과 상한 채운 평균 %': r2(s.mean * 100), p10: r2(s.p10 * 100), p90: r2(s.p90 * 100) }); }
csv('9_가구_최대효과.csv', maxRows);
// 4) 싼 가구 도배 vs 비싼 가구: 원가 하위 7종만 vs 상위 7종만 (전설, 20개 중 최고)
const sorted = [...FURNS].sort((a, b) => recB(rec(a.id)) - recB(rec(b.id))), cheap7 = sorted.slice(0, 7), exp7 = sorted.slice(-7);
const grp = (L, q) => { const f = []; for (let t = 0; t < 400; t++) { const items = L.map((F, i) => { const r = rec(F.id); let best = null; for (let j = 0; j < 20; j++) { const x = rollAcc(null, r, `g9|${q}|${t}|${F.id}`, j, QIDS.map(k => [k, k === q ? 1 : 0])); const sc = x.fo.v / FURN_FX[x.fo.k][3]; if (!best || sc > best.sc) best = { ...x, sc }; } return { uuid: 'u' + i, tpl: F.id, data: { q, fo: best.fo } }; }); const d = {}; furnFx(items, d); f.push(KEYS.reduce((a, k) => a + (d[k]?.got || 0) / caps[k], 0) / KEYS.length); } return stats(f).mean; };
const spam = ['normal', 'master', 'legend'].map(q => ({ 품질: QN[q], 싼7종: cheap7.map(F => F.id).join(' '), '싼7종 원가합': cheap7.reduce((a, F) => a + recB(rec(F.id)), 0), '싼7종 상한채움%': r2(grp(cheap7, q) * 100), 비싼7종: exp7.map(F => F.id).join(' '), '비싼7종 원가합': exp7.reduce((a, F) => a + recB(rec(F.id)), 0), '비싼7종 상한채움%': r2(grp(exp7, q) * 100) }));
csv('9_싼가구도배_비교.csv', spam);
const houses = [0, 1, 2, 3, 4, 5, 6, 7].map(lv => { const R = roomOf(lv); return { 집단계: R.tier, 바닥: `${R.fw}×${R.fh}`, 점유칸: R.occ, 가구수: R.obj, 벽: R.wall, 카펫: R.rug }; });
csv('9_집단계_한도.csv', houses);
writeFileSync(new URL('./9_요약.json', import.meta.url), JSON.stringify({ N, caps, 가구원가합: FURNS.reduce((a, F) => a + recB(rec(F.id)), 0) }, null, 1));
console.log('done');
