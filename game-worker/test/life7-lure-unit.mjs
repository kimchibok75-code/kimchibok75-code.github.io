// 생활 7단계 특수 미끼 · 특수 비료 시험 (서버 없이): node game-worker/test/life7-lure-unit.mjs
// 제작법 · 값 · 단계 +2 계산 · 최대 Lv10 · 효과 없으면 안 씀 · 반짝형은 전설 확률 그대로 · 화면 보호기 정산에서 횟수 쓰기 · 자리 비움은 안 씀
import { newCharacter, LURES, lureRare, lureOn, lureFish, lureCrop, lureSpend, lureUseCheck, lureActivate, fishPool, cropPool, rollFish, rollCrop, saverLife, offlineLife, FG_KEYS } from '../../assets/js/game-rules.js';
import { MAT_BY } from '../../assets/js/game-life.js';
import { RECIPES, REC_BY, recB, salvageOf } from '../../assets/js/game-craft.js';
import { mkStackOk, mkCatOf, mkValue } from '../../assets/js/game-market.js';
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.log('❌ ' + m); } else if (process.env.V) console.log('✅ ' + m); };
const near = (a, b) => Math.abs(a - b) < 1e-9, same = (a, b) => FG_KEYS.every(g => near(a[g] || 0, b[g] || 0));
const ING = new Set(['fish_common', 'fish_rare', 'vegetable', 'fruit', 'grain', 'fiber', 'sap']);
// 1) 제작법 · 값 (원가 그대로 → 만들어 팔아 이익 없음) · 경매장 거래
const LR = RECIPES.filter(r => r.lure);
ok(LR.length === 7 && LR.every(r => r.bld === 'restaurant' && LURES[r.out] && REC_BY[r.id] === r), '미끼 · 비료 · 씨앗 제작법 7종');
for (const r of LR) {
  ok(r.qty === LURES[r.out].pack && MAT_BY[r.out].v === Math.round(recB(r) / r.qty) && MAT_BY[r.out].v > 0, `${r.n} ${r.qty}개 · 1개 값 = 원가 ÷ ${r.qty} (${MAT_BY[r.out].v})`);   // 2026-12-03 1개 = 1번
  ok(Object.keys(r.in).every(id => ING.has(id)), `${r.n} 재료는 식재료 · 섬유 · 수액`);
  ok(Object.entries(r.in).filter(([id]) => /^(fish_|vegetable|fruit|grain)/.test(id)).reduce((a, [, q]) => a + q, 0) >= (LURES[r.out]?.rare ? 8 : LURES[r.out]?.k === 'seed' ? 20 : 30), `${r.n} 식재료를 씀 (반짝형은 2026-11-30 지시서 33에서 줄임)`);
  ok(mkStackOk(r.out) && mkCatOf(r.out) === 'food' && mkValue({ kind: 'stack', item: r.out, qty: 3 }) === MAT_BY[r.out].v * 3, `${r.n} 경매장 소비품 · 평가 가치 = 원가`);
  ok(salvageOf(r.id).every(([id, q]) => q <= r.in[id]), `${r.n} 분해 회수 ≤ 넣은 양`);
}
// 2) 기본형: 영구 단계 +2 (최대 9) · 효과 없으면 안 씀
const C = (bait = 0, fert = 0, rod = 5, hoe = 5) => { const c = newCharacter(); c.lv = 200;   /* 2026-11-30 본 서버 장비 레벨 제한 (Lv.165에 10단계) */ Object.assign(c.life.fish, { rod, bait }); Object.assign(c.life.farm, { hoe, fert }); return c; };
const actL = (c, id, n = LURES[id].pack) => {   // 2026-12-03 1개 = 1번 → 예전 '1개(묶음)'만큼 넣음
  const M = c.life.mat ||= {}; M[id] = (M[id] || 0) + n; return lureActivate(c, id); };   // 2026-11-30 체크박스: 가진 것(1개 = uses번)을 켜 둠
for (const b of [0, 3, 6, 7, 8, 9]) {
  const c = C(b); actL(c, 'lure_bait'); const r = lureFish(c, 5, false), want = Math.min(9, b + 2);
  ok(r.t === (r.use ? want : b) && (b >= 9 ? !r.use : r.use === !same(fishPool(5, b).grades, fishPool(5, want).grades)), `미끼 Lv${b + 1} → Lv${want + 1}${r.use ? '' : ' (효과 없음, 안 씀)'}`);
  if (r.use) ok(same(fishPool(5, r.t).grades, fishPool(5, want).grades), `미끼 Lv${b + 1}: 2단계 위 확률표 그대로`);
}
for (const f of [0, 4, 8, 9]) {
  const c = C(0, f); actL(c, 'lure_fert'); const r = lureCrop(c, 5), want = Math.min(9, f + 2);
  ok(f >= 9 ? !r.use && r.t === 9 : r.use && r.t === want && same(cropPool(5, r.t).grades, cropPool(5, want).grades), `비료 Lv${f + 1} → Lv${want + 1}${f >= 9 ? ' (효과 없음)' : ''}`);
}
{ const H = (b, f) => { const c = C(b, f); c.life.mat = { lure_bait: 1, lure_bait_gold: 1, lure_fert: 1 }; return c; }; ok(lureUseCheck(H(9), 'lure_bait', 1) && !lureUseCheck(H(9), 'lure_bait_gold', 1) && lureUseCheck(H(0, 9), 'lure_fert', 1) && !lureUseCheck(H(8), 'lure_bait', 1) && !lureUseCheck(H(9), 'lure_bait', 0), '최고 단계면 기본형은 켜지 않음 (반짝형은 됨) · Lv9에서는 켜짐 · 끄기는 언제나'); }
{ const c = C(6); actL(c, 'lure_bait'); const r = lureFish(c, 5, false, 3); ok(!r.use && r.t === 6, '물고기 그림자(+3)로 이미 Lv10이면 미끼를 안 씀'); }
{ const c = C(5); actL(c, 'lure_bait'); const r = lureFish(c, 5, false, 3); ok(r.use && r.t === 7, '그림자 Lv9 + 특수 미끼 → Lv10 (씀)'); }
// 3) 반짝형: 전설 확률 그대로 · 희귀 ×1.25 · 일반에서 뺌 (모든 단계)
let legOk = 1, rareOk = 1;
for (let rod = 0; rod < 10; rod++) for (let b = 0; b < 10; b++) for (const sea of [false, true]) {
  const A = fishPool(rod, b, sea).grades, B = fishPool(rod, b, sea, { rare: 1.25 }).grades;
  if (!near(A.legend || 0, B.legend || 0)) legOk = 0;
  if (A.rare > 0 && 'normal' in A && !near(B.rare, Math.min(1 - (A.legend || 0), A.rare * 1.25))) rareOk = 0;
  if (Math.abs(FG_KEYS.reduce((a, g) => a + (B[g] || 0), 0) - 1) > 1e-9) rareOk = 0;
}
ok(legOk, '반짝 특수 미끼: 모든 낚싯대 · 미끼 · 강/바다에서 전설 확률 그대로'); ok(rareOk, '반짝 특수 미끼: 희귀 ×1.25, 합 100%');
legOk = 1; rareOk = 1;
for (let h = 0; h < 10; h++) for (let f = 0; f < 10; f++) { const A = cropPool(h, f).grades, B = cropPool(h, f, { rare: 1.25 }).grades;
  if (!near(A.legend || 0, B.legend || 0)) legOk = 0; if (A.rare > 0 && 'normal' in A && !near(B.rare, A.rare * 1.25)) rareOk = 0; }
ok(legOk, '반짝 특수 비료: 모든 호미 · 비료에서 전설 확률 그대로'); ok(rareOk, '반짝 특수 비료: 희귀 ×1.25');
ok(same(lureRare({ rare: .2, legend: .01 }, { rare: 1.25 }), { rare: .2, legend: .01 }) && same(lureRare({ normal: 1 }, { rare: 1.25 }), { normal: 1 }), '일반 · 희귀 후보가 없으면 그대로');
{ const c = C(9, 9); actL(c, 'lure_bait_gold'); actL(c, 'lure_fert_gold'); const a = lureFish(c, 9, true), b = lureCrop(c, 9);
  ok(a.use && a.t === 9 && a.mod?.rare === 1.6 && b.use && b.t === 9 && b.mod?.rare === 1.6, '최고 단계(Lv10)에도 반짝형은 효과 있음 (단계는 그대로)'); }
{ let leg0 = 0, leg1 = 0, r0 = 0, r1 = 0; for (let i = 0; i < 200000; i++) { const a = rollFish(9, 9, false), b = rollFish(9, 9, false, { rare: 1.25 }); leg0 += a.grade === 'legend'; leg1 += b.grade === 'legend'; r0 += a.grade === 'rare'; r1 += b.grade === 'rare'; }
  ok(Math.abs(leg1 - leg0) < 120 && r1 / r0 > 1.18 && r1 / r0 < 1.32, `굴려 보기 20만 번: 전설 ${leg0} → ${leg1} · 희귀 ×${(r1 / r0).toFixed(3)}`); }
ok(rollCrop(5, 5, { rare: 1.25 }) && rollFish(5, 5, true, null), '예전 호출 방식도 그대로 동작');
// 4) 횟수 쓰기 · 켜기 (2026-12-03 1개 = 1번, 다 쓰면 저절로 꺼짐)
{ const c = C(3); const s = actL(c, 'lure_bait'); ok(s.left === 30 && lureOn(c, 'bait') && c.life.mat.lure_bait === 30, '30개를 켜 두면 30번');
  ok(lureSpend(c, 'bait') === 1 && lureOn(c, 'bait').left === 29 && c.life.mat.lure_bait === 29 && c.life.cnt.lu_lure_bait === 1, '한 번 쓰면 1개 · 기록');
  c.life.mat.lure_bait += 60; ok(lureOn(c, 'bait').left === 89, '가진 것이 늘면 그만큼');
  actL(c, 'lure_bait_gold'); ok(lureOn(c, 'bait').id === 'lure_bait_gold' && lureOn(c, 'bait').left === 30 && c.life.mat.lure_bait === 89, '다른 것을 켜면 앞의 것은 꺼지고 개수는 남음');
  ok(lureSpend(c, 'bait', 100) === 30 && !lureOn(c, 'bait') && c.life.lure.bait === 'lure_bait_gold', '다 써도 켜 둔 그대로 (쓸 것은 없음)');
  c.life.mat.lure_bait_gold = 1; ok(lureOn(c, 'bait')?.left === 1 && lureSpend(c, 'bait') === 1, '다시 채우면 바로 씀'); lureActivate(c, 'lure_bait_gold', false); c.life.mat.lure_bait_gold = 1; ok(!lureOn(c, 'bait'), '직접 끈 것은 채워도 안 씀');
  lureActivate(c, 'lure_bait'); ok(lureOn(c, 'bait').left === 89, '다시 켜면 남은 개수');
  lureActivate(c, 'lure_bait', false); ok(!lureOn(c, 'bait') && lureSpend(c, 'bait') === 0, '끄면 안 씀');
  ok(lureSpend(c, 'fert') === 0, '안 켠 것은 안 씀');
  ok(lureUseCheck(c, 'lure_fert', 1).includes('없어요'), '가진 것이 없으면 못 켬');
  c.life.lure.fert = 'lure_bait'; ok(!lureOn(c, 'fert'), '종류가 안 맞는 칸은 무시');
  const o = C(3); o.life.lure = { bait: { id: 'lure_bait', left: 12 } }; o.life.mat = { lure_bait: 2 }; ok(lureOn(o, 'bait')?.left === 72 && o.life.lure.bait === 'lure_bait' && o.life.mat.lure_bait === 72 && o.life.lure.v === 2, '예전 묶음 2개 + 뜯은 12번 → 낱개 72개, 켠 채로'); }
// 5) 화면 보호기 정산: 행동 수만큼(남은 수까지) 쓰기 · 효과 없으면 안 씀 · 자리 비움은 안 씀
{ const c = C(3, 3); actL(c, 'lure_bait'); c.life.mat.lure_bait = 5; const g = saverLife(c, 3600, 'fish');
  ok(g.lureB === 5 && !lureOn(c, 'bait') && c.life.cnt.lu_lure_bait === 5, `보호기 낚시 1시간 (${c.life.cnt.cast}번 던짐): 남은 5번만 씀`); }
{ const c = C(3, 3); actL(c, 'lure_bait'); const g = saverLife(c, 30, 'fish'), cast = c.life.cnt.cast || 0;
  ok((g.lureB || 0) === cast && lureOn(c, 'bait').left === 30 - cast, `보호기 30초 (${cast}번 던짐): 던진 만큼 씀 (놓쳐도)`); }
{ const c = C(9, 3); actL(c, 'lure_bait'); const g = saverLife(c, 3600, 'fish'); ok(!g.lureB && lureOn(c, 'bait').left === 30, '보호기: 미끼 Lv10이면 특수 미끼 안 씀'); }
{ const c = C(3, 3); actL(c, 'lure_fert'); const g = saverLife(c, 3600, 'life'), plant = c.life.cnt.plant || 0;
  ok(g.lureF === Math.min(20, plant) && (lureOn(c, 'fert')?.left || 0) === 20 - g.lureF, `보호기 텃밭 1시간 (${plant}칸 심음): 비료 ${g.lureF}번 씀`); }
{ const c = C(3, 3); actL(c, 'lure_bait'); actL(c, 'lure_fert'); offlineLife(c, 3 * 3600); ok(lureOn(c, 'bait').left === 30 && lureOn(c, 'fert').left === 20, '자리 비움 보상은 특수 미끼 · 비료를 안 씀'); }
console.log(fail ? `❌ 생활 7단계 특수 미끼 · 비료 시험 ${n - fail}/${n}` : `✅ 생활 7단계 특수 미끼 · 비료 시험 ${n}/${n}`); process.exit(fail ? 1 : 0);
