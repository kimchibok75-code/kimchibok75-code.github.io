// 지시서 32 §1 · §9: NPC 매입 차익 재검사 (임시 예산을 넣은 독립 모형). 변경 전 규칙(51763c3) vs 변경 후 규칙(지금 작업 폴더)을 같은 입력으로 비교
// 실행 (이 폴더): node f2_NPC차익_재검사.mjs   → f2_*.csv · f2_요약.json   (약 15초)
// 모형이 따르는 실제 코드: game-worker/src/market.js npcBuy (can 필터 · 한도 키 spent · cnt · u: · uc: · g: · raw · ri:) · game-market.js npcBuyP · npcInstOk · mkPriceRange · mkFee · NPC_MK
// 실제 서버 통합 시험: game-worker/test/life-fix32-api.mjs (호출한 쪽 보고: 통과 — 이 스크립트는 서버를 켜지 않음)
import { mods, csv, json, readCsv, r0, r2, r4, QIDS, QN, oddsAt, only, median } from './lib.mjs';
const N = await mods('new'), O = await mods('old');
const BUD = 5e7;   // 임시 예산 (테스트 서버 상한, market.js mkSettingsSave min(5e7)). 운영은 코드로 0
const matV = id => (id === 'wood' ? 20 : id === 'stone' ? 30 : N.LF.MAT_BY[id]?.v || 0);
const salvV = rid => N.C.salvageOf(rid).reduce((a, [k, q]) => a + matV(k) * q, 0);
const lvC = lv => ({ life: { lx: { xp: Object.fromEntries(['fish', 'wood', 'mine', 'farm', 'furn', 'acc', 'cook'].map(k => [k, N.D.xpTotal[Math.min(100, lv)]])) } } });
const STEP = 5;
// 판매자가 NPC에게 팔려고 고를 수 있는 가장 좋은 가격 (등록 범위 안, 5% 단위 마진). 변경 전: 마진 −50%면 확률 1.12 → 1 (가장 확실), 판매자 몫이 더 큰 쪽은 기대값으로 비교
function bestOld(M, item, data) { const V = M.MK.mkValue({ kind: 'inst', item, data }), mx = M.MK.mkMarginMax({ kind: 'inst', item, data }); let best = null;
  for (let m = -M.MK.MK_DISC; m <= mx; m += STEP) { const P = Math.max(1, Math.round(V * (1 + m / 100))), p = Math.min(1, M.MK.npcBuyP(m)), e = .95 * P; if (!best || e * p > best.e * best.p) best = { m, P, p, e, V }; } return best; }
function bestNew(item, data) { const V = N.MK.mkValue({ kind: 'inst', item, data }), mx = N.MK.mkMarginMax({ kind: 'inst', item, data }), B = N.C.outB[item]; let best = null;
  for (let m = -N.MK.MK_DISC; m <= mx; m += STEP) { const P = Math.max(1, Math.round(V * (1 + m / 100))); if (!N.MK.npcInstOk({ price: P }, data, B)) continue; const p = N.MK.npcBuyP(m), e = .95 * P; if (!best || e > best.e) best = { m, P, p, e, V }; } return best; }   // 새 규칙에선 판매자 몫 최대(가장 비싼 허용 가격)를 고름 = 가장 유리한 경우
const U = N.C.RECIPES.filter(r => r.uniq);
// ── 1) 예전 보고서 확정 사례 재현 (npc_악용검사.csv: 숙련 0/50/100 × 첫 제작법, 마진 −50% 개당 이익 > 0 · 확률 1)
const oldRep = readCsv('plan/경제검증/변경전/C_경매장장기/npc_악용검사.csv');
const R1 = [];
for (const lv of [0, 50, 100]) for (const r of U.filter(r => N.C.RECIPES.find(x => x.out === r.out) === r)) {
  const ro = O.C.REC_BY[r.id], Bo = O.C.recB(ro), Bn = N.C.recB(r), odO = O.C.qualOdds(lvC(lv), ro), odN = N.C.qualOdds(lvC(lv), r), n = 1500, sv = salvV(r.id);
  let gO = 0, gN = 0, sellN = 0, gN_dis = 0;
  for (let i = 0; i < n; i++) {
    const xo = O.C.rollAcc(lvC(lv), ro, 'f2o' + r.id + lv, i, odO), bo = bestOld(O, r.out, { b: Bo, q: xo.q, o: xo.o }); gO += bo.p * bo.e + (1 - bo.p) * 0;   // 예전: 안 팔리면 0으로 (보수적으로 이익 작게)
    const xn = N.C.rollAcc(lvC(lv), r, 'f2n' + r.id + lv, i, odN), bn = bestNew(r.out, { b: Bn, q: xn.q, o: xn.o });
    if (bn) { sellN++; gN += bn.e; gN_dis += bn.e; } else gN_dis += sv;   // 새 규칙: NPC가 살 수 있는 것은 (확률 무시하고) 가장 비싼 허용가에 팔린다고 봄 = 판매자에게 가장 유리, 못 파는 것은 0 / 분해
  }
  const rep = oldRep.find(x => x['제작법'] === r.id && +x['생활Lv(제작·채집 모두)'] === lv);
  R1.push({ 숙련: lv, 제작법: r.id, 이름: r.n, 원가B: Bn, 가장싼경로B: r0(N.C.outB[r.out]), '예전보고서 −50% 개당이익': rep?.['마진−50% 개당이익'] ?? '', '예전보고서 확률': rep?.['NPC확률'] ?? '',
    '재현_전 1회 기대손익(NPC에 팜)': r0(gO / n - Bo), '전 판정': gO / n - Bo > 0 ? '⚠ 확정 차익' : '손해',
    '후 NPC가 살 수 있는 비율': r4(sellN / n), '후 1회 기대손익(최선, 못파는것 0)': r0(gN / n - Bn), '후 1회 기대손익(못파는것 분해)': r0(gN_dis / n - Bn), '후 판정': gN_dis / n - Bn > 0 ? '⚠ 차익 남음' : '차단(손해)' });
}
csv('f2_1_예전확정사례_재현.csv', R1);
// ── 2) 품질 · 제작법마다 '가장 유리한 한 개' 상한 검사 (확률 · 판매율 무시, 판매자에게 가장 유리) — 모든 44개 장신구 · 가구 제작법(대체 · 사냥 소재 포함)
const R2 = [];
for (const r of U) { const B = N.C.recB(r), ob = N.C.outB[r.out];
  for (const q of QIDS) { const xs = []; for (let i = 0; i < 300; i++) xs.push(N.C.rollAcc(null, r, 'f2b' + r.id + q, i, only(q))); const x = xs.sort((a, b) => N.MK.mkValue({ kind: 'inst', item: r.out, data: { q, o: b.o } }) - N.MK.mkValue({ kind: 'inst', item: r.out, data: { q, o: a.o } }))[0];
    const bn = bestNew(r.out, { b: B, q, o: x.o }); const ro = O.C.REC_BY[r.id], xo = O.C.rollAcc(null, ro, 'f2b' + r.id + q, 0, only(q)), bo = bestOld(O, r.out, { b: O.C.recB(ro), q, o: xo.o });
    R2.push({ 제작법: r.id, 이름: r.n, 대체: N.C.RECIPES.find(y => y.out === r.out) !== r ? '대체' : '', 사냥소재: r.hunt ? 'O' : '', 품질: QN[q], 이제작법원가: B, 가장싼경로B: r0(ob), 'NPC 상한 min(B,50만)': Math.min(Math.floor(ob), 5e5),
      '전: 최선가격': bo.P, '전: 확률': r4(bo.p), '전: 판매자몫−원가': r0(bo.e - O.C.recB(ro)), '후: NPC구매가능': bn ? 'O' : 'X', '후: 최고허용가': bn ? bn.P : '', '후: 확률(그 가격)': bn ? r4(bn.p) : '', '후: 판매자몫−원가': bn ? r0(bn.e - B) : '',
      '후: 원가 넘게 받을 수 있나': bn && bn.e > B ? '⚠ 예' : '아니오' }); } }
csv('f2_2_품질별_최선한개_상한.csv', R2);
// ── 3) 다른 경로: (a) NPC 공급(1.5v)으로 재료를 사서 만들기 (b) 분해 섞기 (c) 다른 유저 덤핑 매물(−50%)을 사서 NPC에게 (d) 재료 묶음(스택) 정상 로직 · 요리 하나 더
const SUP = new Set(N.MK.NPC_MK.supplyItems);
const costWith = (r, f) => { let c = r.fee; for (const [id, q] of Object.entries(r.in)) { const m = N.LF.MAT_BY[id], sub = m?.type === '가공품' ? N.C.RECIPES.find(x => x.out === id && !x.alt && !x.up) : null; c += q * (sub ? costWith(sub, f) / (sub.qty || 1) : f(id)); } return c; };
const R3 = [];
for (const r of U) { const B = N.C.recB(r), ob = N.C.outB[r.out], cap = Math.min(Math.floor(ob), 5e5);
  const supC = costWith(r, id => (SUP.has(id) ? matV(id) * N.MK.NPC_MK.supplyMul : matV(id)));   // 공급 품목은 1.5배로 삼, 나머지는 기준가
  const dumpC = costWith(r, id => matV(id) * .5);   // 모든 재료를 다른 유저 덤핑(−50%)으로 샀다고 할 때
  const pRN = oddsAt(N.C, 1).filter(([q]) => q === 'rough' || q === 'normal').reduce((a, x) => a + x[1], 0), pRN0 = oddsAt(N.C, 0).filter(([q]) => q === 'rough' || q === 'normal').reduce((a, x) => a + x[1], 0);
  const sv = salvV(r.id), mix = s => { const p = s ? pRN : pRN0; return p * .95 * cap + (1 - p) * sv - B; };
  // (c) 다른 유저가 조잡함을 등록 하한(0.5V)에 던진 것을 사서 NPC 상한가로 다시 올림 (유저 사이 이전 + NPC 지급 ≤ B)
  const Vr = N.MK.mkValue({ kind: 'inst', item: r.out, data: { q: 'rough', o: [] } }), [loR, hiR] = N.MK.mkPriceRange({ kind: 'inst', item: r.out, data: { q: 'rough' } }, Vr), resell = Math.min(hiR, cap);
  R3.push({ 제작법: r.id, 이름: r.n, 원가B: B, NPC상한: cap, '(a) 공급 1.5배로 산 원가': r0(supC), '(a) 손익(보통을 상한가에)': r0(.95 * cap - supC), '(b) 숙련100: 조잡·보통 NPC, 나머지 분해 1회손익': r0(mix(1)), '(b) 숙련0 같은 방식': r0(mix(0)),
    '(c) 조잡 덤핑 매수가': loR, '(c) NPC 재판매가': resell, '(c) 되팔이 이익(NPC 확률 무시)': r0(.95 * resell - loR), '(c) NPC 확률(그 마진)': r4(N.MK.npcBuyP(Math.round((resell / Vr - 1) * 100 / 5) * 5)),
    '(c′) 재료를 덤핑가(−50%)로 사서 만들고 보통을 상한가에': r0(.95 * cap - dumpC), '분해 환급(30%)': r0(sv), '(e) 사서 분해 이익(조잡 하한가)': r0(sv - loR) }); }
csv('f2_3_다른경로.csv', R3);
// (d) 스택 (재료 · 가공품 · 요리): 정상 로직 유지 → 하루 서버 전체 최대
const raw = N.MK.NPC_MK, rawGain = .95 * 1.3 - 1, foodGain = .95 * 1.3 * 1.3 - 1;
const stack = { 묶음한도_하루_서버: raw.rawBundles, 묶음최대값: raw.rawMaxV, 품목당: raw.rawPerItem, '판매자 하루 금액 상한(재료)': Math.min(raw.userMax, BUD * raw.userPct), '최대 이익률(마진30%)': r4(rawGain), '요리 하나더 30% 포함 최대 이익률': r4(foodGain),
  '하루 서버 최대 이익(재료)': r0(raw.rawBundles * raw.rawMaxV * rawGain), '하루 서버 최대 이익(요리 Lv100 하나더)': r0(raw.rawBundles * raw.rawMaxV * foodGain), 메모: '변경 없음 (지시서: 재료 묶음 정상 로직 유지). 공급(1.5배) → NPC 매입(≤1.3배) 되팔기는 늘 손해 (0.95×1.3 − 1.5 = −26.5%)' };
// ── 4) 한도 우회 모형: 판매자 1명 · 다계정 10개 · 무한 재등록, 서버 하루 (임시 예산 5천만) — 키는 서버와 같은 것 (같은 batch 가드)
function dayCap(accounts, listingsPer, rule) { const S = { spent: 0, cnt: 0, u: {}, uc: {}, g: {} }; let bought = 0, gold = 0; const items = [];
  const gOf = id => N.MK.accSlot(id) || (id.startsWith('furn_') ? 'furn' : '');
  for (let a = 0; a < accounts; a++) for (let k = 0; k < listingsPer; k++) { const r = U[(a * 7 + k) % U.length], cap = Math.min(Math.floor(N.C.outB[r.out]), 5e5); items.push({ s: a, item: r.out, P: rule === 'new' ? cap : Math.round(N.MK.mkValue({ kind: 'inst', item: r.out, data: { q: 'normal', o: [] } }) * .5) }); }
  for (let t = 0; t < 144 * 50; t++) { const l = items[t % items.length]; if (!l || l.done) continue; const gk = gOf(l.item);
    const uMax = rule === 'new' ? Math.min(raw.userInstMax, BUD * raw.userPct) : BUD * raw.userPct;
    const keys = rule === 'new' ? [['spent', BUD, l.P], ['cnt', raw.dayCnt, 1], ['u' + l.s, uMax, l.P], ['uc' + l.s, raw.userCnt, 1], ['g' + gk, raw.group[gk] || 0, 1]]
      : [['spent', BUD, l.P], ['u' + l.s, uMax, l.P], ...(N.MK.accSlot(l.item) ? [['g' + gk, raw.group[gk] || 0, 1]] : [])];
    if (keys.some(([k, c, a]) => (S[k] || 0) + a > c)) continue; for (const [k, , a] of keys) S[k] = (S[k] || 0) + a; l.done = 1; bought++; gold += l.P; }
  return { bought, gold }; }
const R4 = [];
for (const rule of ['old', 'new']) for (const [acc, per] of [[1, 30], [1, 300], [10, 30], [100, 10]]) { const d = dayCap(acc, per, rule); R4.push({ 규칙: rule === 'old' ? '변경 전' : '변경 후', 계정수: acc, '계정당 매물': per, 'NPC 하루 구매 수': d.bought, 'NPC 하루 지급 골드': d.gold, '1계정 최대 건수': rule === 'new' ? raw.userCnt : '없음(금액만 예산20%)' }); }
csv('f2_4_한도우회_모형.csv', R4);
// ── 5) 전설 요리 78조합: 거래 기준 가치 변경 전(ldValue(점수)) / 후(재료 두 개 실제 값 + 제작비), NPC는 둘 다 안 삼
const legs = [...N.R.FISH_LIST.filter(f => f.grade === 'legend').map(f => ['f', f, N.R.fishPrice(f, f.min), N.R.fishPrice(f, f.max)]), ...N.R.CROP_LIST.filter(x => x.grade === 'legend').map(x => ['c', x, N.R.cropPrice(x, x.min), N.R.cropPrice(x, x.max)])];
const fee = N.C.REC_BY.make_ldish?.fee || 0, R5 = [];
for (const [ta, A, alo, ahi] of legs.filter(x => x[0] === 'f')) for (const [tb, Bb, blo, bhi] of legs.filter(x => x[0] === 'c')) { const pa = (alo + ahi) / 2, pb = (blo + bhi) / 2, s = N.LG.ldScore(pa, pb), vO = O.MK.ldValue(s), iv = Math.round(pa + pb + fee);
  const it = { kind: 'inst', item: 'ld_x', data: { iv } };
  R5.push({ 조합: A.id + '_' + Bb.id, 물고기: A.n, 작물: Bb.n, '재료값합(중간)': r0(pa + pb), 제작비: fee, 점수s: r4(s), '기준가치_전(점수식)': vO, '기준가치_후(재료+제작비)': iv, '후/전': r2(iv / vO), '전: 상한가(×2)판매 손익': r0(vO * 2 * .95 - pa - pb - fee), '후: 상한가(×2)판매 손익': r0(iv * 2 * .95 - pa - pb - fee), '후: 기준가 판매 손익': r0(iv * .95 - pa - pb - fee), NPC구매: '안 함(전 · 후 모두)' }); }
csv('f2_5_전설요리_거래가치.csv', R5);
const sum = {
  임시예산: BUD, 'npcBuyP(−50) 전/후': [r4(O.MK.npcBuyP(-50)), r4(N.MK.npcBuyP(-50))],
  '1) 예전 확정 사례(전 판정 확정차익) 수': R1.filter(x => x['전 판정'].startsWith('⚠')).length + ' / ' + R1.length, '1) 후에도 남은 차익 수': R1.filter(x => x['후 판정'].startsWith('⚠')).length,
  '1) 전 최대 1회 기대이익': Math.max(...R1.map(x => x['재현_전 1회 기대손익(NPC에 팜)'])), '1) 후 최대 1회 기대손익(분해 포함)': Math.max(...R1.map(x => x['후 1회 기대손익(못파는것 분해)'])),
  '2) 품질×제작법 중 원가 넘게 받는 경우(후)': R2.filter(x => x['후: 원가 넘게 받을 수 있나'].startsWith('⚠')).length + ' / ' + R2.length, '2) 후 NPC가 살 수 있는 품질': [...new Set(R2.filter(x => x['후: NPC구매가능'] === 'O').map(x => x.품질))],
  '3a 공급재료로 이익 나는 수': R3.filter(x => x['(a) 손익(보통을 상한가에)'] > 0).length, '3b 분해섞기 이익(숙련100) 수': R3.filter(x => x['(b) 숙련100: 조잡·보통 NPC, 나머지 분해 1회손익'] > 0).length,
  '3c 덤핑 되팔이 이익 나는 수(유저 덤핑 필요)': R3.filter(x => x['(c) 되팔이 이익(NPC 확률 무시)'] > 0).length, "3c′ 덤핑 재료로 제작→NPC 이익 수": R3.filter(x => x["(c′) 재료를 덤핑가(−50%)로 사서 만들고 보통을 상한가에"] > 0).length,
  '3e 사서 분해 이익 수(유저 사이)': R3.filter(x => x['(e) 사서 분해 이익(조잡 하한가)'] > 0).length, '3d 스택': stack, '4) 한도': R4, '5) 전설요리 후/전 범위': [Math.min(...R5.map(x => x['후/전'])), Math.max(...R5.map(x => x['후/전']))] };
json('f2_요약.json', sum); console.log(JSON.stringify(sum, null, 1));
