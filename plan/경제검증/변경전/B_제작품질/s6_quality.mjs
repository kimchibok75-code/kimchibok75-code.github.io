// §6 품질 확률 · 걸작/전설 기대 비용 · 원하는 옵션 비용 · 품질별 수익. node s6_quality.mjs [N=100000]
import { writeFileSync } from 'node:fs';
import { C, MK, csv, r0, r2, r4, oddsAt, fakeChar, QIDS, QN, stats, matV } from './lib.mjs';
const N = +(process.argv[2] || 100000);
const { REC_BY, recB, rollAcc, qualOdds, evalOf, salvageOf } = C;
const LVS = [0, 20, 40, 60, 80, 100];
const PICK = ['make_ear_copper', 'make_ring_copper', 'make_ring_copper_drop_canyon', 'make_ear_ember_drop_factory', 'make_brace_wood_sap', 'make_neck_quartz', 'make_ring_ruby', 'make_ear_library'];
const CORE = new Set(['attack', 'crit_dmg', 'boss_dmg', 'atk_speed', 'crit', 'ultimate']);
// 0) 실제 qualOdds(가짜 캐릭터, 제작 · 재료 생활 레벨 같게)가 식과 같은지
const chk = [];
for (const lv of LVS) { const c = fakeChar(lv), r = REC_BY.make_ring_copper, a = qualOdds(c, r), b = oddsAt(lv / 100); chk.push({ lv, 최대차이: Math.max(...a.map(([, p], i) => Math.abs(p - b[i][1]))), 실제: a.map(([k, p]) => k + ':' + r4(p)).join(' ') }); }
// 숙련도 섞기 예: 제작 Lv100 + 재료 생활 Lv0 / 제작 0 + 재료 100
const mix = [[100, 0], [0, 100], [100, 50], [50, 100]].map(([cl, gl]) => { const s = (.6 * cl + .4 * gl) / 100; return { 제작Lv: cl, 재료생활Lv: gl, 숙련도: s, 전설: r4(oddsAt(s)[5][1]), 걸작: r4(oddsAt(s)[4][1]) }; });
const grid = [], legendDist = [], want = [], profit = [];
for (const id of PICK) { const r = REC_BY[id], B = recB(r), salv = salvageOf(id).reduce((a, [k, q]) => a + matV(k) * q, 0);
  for (const lv of LVS) { const s = lv / 100, odds = oddsAt(s), cnt = Object.fromEntries(QIDS.map(q => [q, 0])); let since = 0; const gaps = [];
    let wA = 0, wB = 0, wC = 0, ev = 0; const Vs = Object.fromEntries(QIDS.map(q => [q, []]));
    for (let i = 0; i < N; i++) { const x = rollAcc(null, r, `mc|${id}|${lv}`, i, odds); cnt[x.q]++; since++; if (x.q === 'legend') { gaps.push(since); since = 0; }
      const atk = x.o.some(o => o.k === 'attack' && o.z >= .75); if (atk) wA++;
      const core = x.o.filter(o => CORE.has(o.k) && o.z >= .7).length; if (core >= 2) wB++; if (x.q === 'legend' && core >= 3) wC++;
      const v = evalOf(r.out, { b: B, q: x.q, o: x.o }); ev += v; if (Vs[x.q].length < 20000) Vs[x.q].push(v); }
    const p = q => cnt[q] / N, pM = p('master') + p('legend'), pL = p('legend'), tm = 1 - .3 * lv / 100, sec = r.sec * tm;
    grid.push({ 제작법: id, 이름: r.n, 'Lv(제작=재료)': lv, 숙련도: s, 원가B: B, ...Object.fromEntries(QIDS.map(q => [QN[q], r4(p(q))])), 식_전설: r4(odds[5][1]), 걸작이상_1개당_제작수: r2(1 / pM), 걸작이상_1개당_원가: r0(B / pM), 전설_1개당_제작수: pL ? r2(1 / pL) : '', 전설_1개당_원가: pL ? r0(B / pL) : '',
      전설_실질원가_나머지분해: pL ? r0((B - salv * (1 - pL)) / pL) : '', 전설_1개당_시간h: pL ? r2(sec / pL / 3600) : '', 평균평가가치_1회: r0(ev / N), 평가가치_대비원가: r2(ev / N / B) });
    if (gaps.length) { const g = stats(gaps); legendDist.push({ 제작법: id, Lv: lv, 전설수: gaps.length, 평균: r2(g.mean), p10: g.p10, 중앙: g.median, p90: g.p90, p99: g.p99, '중앙_원가': r0(g.median * B), 'p90_원가': r0(g.p90 * B) }); }
    want.push({ 제작법: id, Lv: lv, '공격력≥1.2% 포함_확률': r4(wA / N), '…_1개당원가': wA ? r0(B / (wA / N)) : '', '핵심전투옵션≥0.7 두 줄 이상_확률': r4(wB / N), '…_1개당원가 ': wB ? r0(B / (wB / N)) : '', '전설+핵심3줄_확률': r4(wC / N), '…_1개당원가  ': wC ? r0(B / (wC / N)) : '' });
    // 품질별 평가가치 중앙값 · 그 품질 1개를 얻는 원가 (그 품질만 노릴 때, 나머지를 가치 0으로 볼 때)
    for (const q of QIDS) if (Vs[q].length) { const st = stats(Vs[q]); const v = st.median, [lo, hi] = MK.mkPriceRange({ kind: 'inst', item: r.out, data: { q } }, v);
      profit.push({ 제작법: id, Lv: lv, 품질: QN[q], 확률: r4(p(q)), 평가가치_중앙: r0(v), 평가가치_p90: r0(st.p90), 등록하한: lo, 등록상한: hi, '이 품질 1개 원가(B/p)': r0(B / p(q)), '하한가÷원가': r2(lo / (B / p(q))), '상한가÷원가': r2(hi / (B / p(q))) }); }
  }
}
csv('6_품질확률_격자.csv', grid); csv('6_전설까지_제작수분포.csv', legendDist); csv('6_원하는옵션_비용.csv', want); csv('6_품질별_가치·원가.csv', profit);
csv('6_qualOdds_검증.csv', chk); csv('6_숙련도_섞기예.csv', mix);
writeFileSync(new URL('./6_요약.json', import.meta.url), JSON.stringify({ N, 검증최대차이: Math.max(...chk.map(x => x.최대차이)) }, null, 1));
console.log('done', N);
