// 요리 3칸 · 🌟 전설 요리 시험 (서버 없이): node game-worker/test/life-legend-unit.mjs  (2026-11-26, 2026-11-27 예전 전설 물고기 활용은 뺌)
import { PREP_FISH, MAT_BY } from '../../assets/js/game-life.js';
import { FISH_LIST, FOOD_BY, FOOD_SLOTS, foodsOn, foodFx, foodMin, foodCraftMul, LURES, HOUSE_TIERS } from '../../assets/js/game-rules.js';
import { REC_BY } from '../../assets/js/game-craft.js';
import { FURN_BY } from '../../assets/js/game-house.js';
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.log('❌ ' + m); } };
const LG = FISH_LIST.filter(f => f.grade === 'legend');
// 1) 예전 전설 물고기 활용이 빠졌는지
ok(!MAT_BY.fish_legend && !MAT_BY.legend_scale && !LURES.lure_bait_legend && !FURN_BY.furn_fish_mount && !FURN_BY.furn_coral_tank && !REC_BY.make_ring_dragon && !FOOD_BY.food_legend_feast && !HOUSE_TIERS[7].mats.legend_scale, '전설 생선살 · 비늘 · 미끼 · 용비늘 · 박제 · 수조 · 전설 요리 2종 · 빌라 비늘 없음');
ok(LG.every(f => PREP_FISH[f.id]?.to === 'fish_rare' && PREP_FISH[f.id].n >= 100 && PREP_FISH[f.id].n <= 250), '전설 물고기 손질 = 고급 생선살 100 ~ 250개 (2026-12-02 사용자)');
// 4) 요리 3칸
const now = 1e12, F = (id, m) => ({ id, until: now + m * 60e3, at: now });
ok(FOOD_SLOTS === 3, '요리는 3칸');
const cc = { life: { food: [F('food_fish_stew', 10), F('food_deluxe', 30), F('food_herb_salad', 5)] } }, fx = foodFx(cc, now);
ok(Object.keys(fx).length >= 2, `요리 효과를 모두 더함 (${JSON.stringify(fx)})`);
ok(foodsOn({ life: { food: { id: 'food_fish_steak', until: now + 1e3 } } }, now).length === 1, '예전 한 개짜리 저장도 읽음');
ok(foodsOn({ life: { food: [F('food_fish_steak', -1), F('food_deluxe', 3)] } }, now).length === 1, '끝난 요리는 빠짐');
ok(foodCraftMul({ life: { food: [F('food_fruit_tea', 5)] } }, now) === .9, '과일차 제작 시간 −10% (2026-12-01)');
// 5) 🌟 전설 요리 v2 (2026-11-30): 물고기 하나 + 작물 하나 · 조합 78가지 · 옵션 랜덤 (비쌀수록 좋게) · 미식 스펙
const G = await import('../../assets/js/game-legend.js'), R = await import('../../assets/js/game-rules.js');
const LI = [...FISH_LIST, ...R.CROP_LIST].filter(x => x.grade === 'legend' && !['c49', 'c50', 'c51'].includes(x.id));   /* 2026-12-01 새 전설 과일 3종은 전설 요리 재료가 아님 */
ok(LI.length === 19 && LI.every(x => G.LD_ING[x.id]), '전설 재료 19종 (물고기 13 · 채소/과일 6)');
ok(G.LDISH.length === 30 && G.LD_HIDDEN.every(k => G.ldHidden(k)) && G.LDISH.every(d => d.a[0] === 'f' && d.b[0] === 'c') && new Set(G.LDISH.map(d => d.n)).size === 30 && G.ldDishOf('f26_c36').id === 'meh' && G.ldDishOf('f32_c40').id === 'f32_c40' && G.LDISH_BY.meh && Object.keys(G.LDISH_BY).length === 191, '숨겨진 레시피 30개 (물고기 + 작물) · 나머지 조합은 그저 그런 전설 요리 · 예전 조합도 찾을 수 있음');
ok(G.ldKey('c40', 'f32') === G.ldKey('f32', 'c40') && G.LDISH_BY[G.ldKey('f32', 'c40')].n === '하늘을 거슬러 오른 잔치' && G.LDISH.every(d => !Object.values(G.LD_ING).some(w => d.n.includes(w))) && G.LDISH_BY.f32_c40.img === 'dragon_feast', '순서 상관없음 · 숨겨진 레시피 이름에 재료 이름이 없음 · 예전 그림 그대로');
ok(G.ldKey('f26', 'f26') && G.ldKey('c35', 'c36') && G.ldKey('f1', 'c35') === null, '같은 재료 2개 · 채소끼리도 됨, 전설 아니면 없음');
ok(G.ldScore(6e5, 6e5) === 0 && G.ldScore(5e7, 5e7) === 1 && G.ldScore(5e6, 5e6) > .4, '재료 점수: 값으로 0~1');
// 2026-11-30 지시서 33: lin = 값 = (lo + (hi − lo) × 굴림) × (0.5 + 1.5 × 점수), 굴림은 고르게 (등급 확률 10 · 20 · 30 · 40%)
const avg = s => { let n0 = 0, v0 = 0; for (let i = 0; i < 20000; i++) { const o = G.ldRoll(s); n0 += o.length; v0 += o.reduce((a, [k, v]) => a + v / G.GOURMET[k].hi, 0) / o.length; } return [n0 / 20000, v0 / 20000]; };
const [nLo, qLo] = avg(0), [nHi, qHi] = avg(1); ok(G.LD_FX.sMode === 'lin' && nHi === 1 && nLo === 1 && qHi > qLo * 3.5, `비싼 재료일수록 옵션 값이 큼 (lin, 범위 대비 평균 ${qLo.toFixed(2)} → ${qHi.toFixed(2)})`);
ok(Array.from({ length: 2000 }, () => { const s = Math.random(); return [s, G.ldRoll(s)]; }).every(([s, o]) => o.length === 1 && o.every(([k, v]) => v >= G.GOURMET[k].lo * G.ldMul(s) - .001 && v <= G.GOURMET[k].hi * G.ldMul(s) + .001)), '옵션 1개 · 범위 × 재료 배율 안');
{ const go = G.ldGradeOdds(.7); let c = { 최상: 0, 상: 0, 중: 0, 하: 0 }; for (let i = 0; i < 40000; i++) c[G.ldGrade(G.ldRoll(.7)[0][2])[0]]++; ok(Object.keys(c).every(g => Math.abs(c[g] / 40000 - go[g]) < .012), `화면 등급 확률(ldGradeOdds)이 실제 굴림과 같음 ${JSON.stringify(c)}`); }
{ ok(G.LD_FX.soft === G.GM_SOFT.B10 && Math.abs(G.gmApply('atkP', 1000) - 10) < 1e-6 && Math.abs(G.gmApply('atkP', 1) - 10 * (1 - Math.exp(-.1))) < 1e-9 && G.gmApply('crit', 1e6) <= 4 && G.gmApply('lucky', 1e6) <= .6, 'B10 연착륙: 적용값 = C × (1 − e^(−쌓임/C)), 최대 공격 10% · 치명 4%p · 대박 0.6%p'); }
const gc = R.newCharacter(); G.gmEat(gc, [['atkP', 10], ['crit', 1]]); const ad = G.gmEat(gc, [['atkP', 10]]); const ap = 10 * (1 - Math.exp(-2)), cp = 4 * (1 - Math.exp(-.25)); ok(gc.life.gm.atkP === 20 && ad.atkP === 10 && Math.abs(R.statFx(gc).atkP - ap - (R.statFx({ ...gc, life: { ...gc.life, gm: {} } }).atkP || 0)) < .01 && Math.abs(R.pureFx(gc).crit - cp - (R.pureFx({ ...gc, life: { ...gc.life, gm: {} } }).crit || 0)) < .01, `먹으면 쌓인 값(원시)은 그대로 · 효과는 연착륙 적용값 (공격 쌓임 20 → 적용 ${ap.toFixed(3)}, 치명 1 → ${cp.toFixed(3)})`);
ok(!R.TITLES.some(t => t.id.startsWith('ld_')), '전설 요리 칭호(능력치)는 없앰');
const go = G.ldGradeOdds(.37); ok(Math.abs(Object.values(go).reduce((a, v) => a + v, 0) - 1) < 1e-9, '확률 표 합 100%');
const old = R.fixLife({ ldb: { dragon_feast: 2 }, ldr: { dragon_feast: [1, 'f32', 'c40'] } }); ok(old.ldi.length === 2 && old.ldi[0].d === 'f32_c40' && old.ldr.f32_c40 && !old.ldb, '예전 가진 전설 요리 → 새 형식으로 옮김');
console.log(fail ? `❌ 요리 3칸 · 전설 요리 시험 ${n - fail}/${n}` : `✅ 요리 3칸 · 전설 요리 시험 ${n}/${n}`); process.exit(fail ? 1 : 0);
