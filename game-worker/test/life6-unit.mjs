// 생활 6단계 시험 (서버 없이): node game-worker/test/life6-unit.mjs
// 경제 재조정 · 대체/승급 제작법 비율 · 장신구 칸 수 상한 · 식재료 손질 수율 · 요리 효과 범위 · 경매장 마진
import { newCharacter, derive, statFx, pureFx, accCap, accCapMul, accSlotsOpen, accFx, ACC_OPT, foodFx, foodOn, FOOD_LIST, FISH_LIST, CROP_LIST, raidDerive, gdgDerive, raidDps, foodCraftMul } from '../../assets/js/game-rules.js';
import { MAT_BY, ECON_OF, ECON_TIER, PREP_FISH, PREP_CROP, lifeXpBonus, LIFE_BONUS_NEW_CAP } from '../../assets/js/game-life.js';
import { RECIPES, recB, cqView } from '../../assets/js/game-craft.js';
import { mkMarginMax, mkStackOk, mkCatOf, NPC_MK } from '../../assets/js/game-market.js';
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.log('❌ ' + m); } else if (process.env.V) console.log('✅ ' + m); };
// 1) 경제: 단계 배율 · 가공품은 정규 제작법 원가 · 대체 1.0~1.25 · 승급 1.15~1.4
for (const [id, t] of Object.entries(ECON_OF)) ok(MAT_BY[id].v === MAT_BY[id].v0 * ECON_TIER[t][0], `${id} ${t} ×${ECON_TIER[t][0]}`);
ok(MAT_BY.wood.v === 20 && MAT_BY.stone.v === 30, '목재 · 석재 값 그대로');
for (const r of RECIPES.filter(r => !r.uniq && !MAT_BY[r.out]?.food)) { const per = recB(r) / r.qty, cv = MAT_BY[r.out].v, x = per / cv;
  if (r.up) ok(x >= 1.15 && x <= 1.4, `승급 ${r.id} ×${x.toFixed(2)}`); else if (r.alt) ok(x >= 1 && x <= 1.25, `대체 ${r.id} ×${x.toFixed(2)}`); else if (RECIPES.find(q => q.out === r.out) === r) ok(Math.abs(x - 1) < .01, `정규 ${r.id} = 기준 가치`); }
ok(RECIPES.filter(r => r.bld === 'restaurant' && !r.lure && !r.big).length === 10, '레스토랑 요리 10종 (7단계 특수 미끼 · 비료 · 대용량 제외)');
for (const F of FOOD_LIST.filter(F => F.id !== 'food_legend_meh' && !F.big)) { const r = RECIPES.find(q => q.out === F.id); ok(r && recB(r) === F.v && MAT_BY[F.id].v === F.v, `${F.n} 값 = 원가 ${F.v}`); }
// 2) 장신구 칸 수 상한
ok(accCapMul(6) === .6 && accCapMul(17) === 1 && Math.abs(accCapMul(11.5) - .8) < 1e-9, '상한 배율 6칸 60% · 17칸 100%');
const c = newCharacter(); ok(accSlotsOpen(c) === 6 && accCap(c, 'atkP') === Math.round(ACC_OPT.atkP.cap * .6 * 100) / 100 && accCap(c, 'lxAll') === ACC_OPT.lxAll.cap, '기본 6칸: 공격력 상한 60% · 생활 옵션은 그대로');
c.life.accBuy = { ring: 8, neck: 1, brace: 2 }; ok(accSlotsOpen(c) === 17 && accCap(c, 'atkP') === ACC_OPT.atkP.cap, '17칸: 최종 상한');
c.life.jw = { ring: ['a'] }; c._acc = [{ uuid: 'a', tpl: 'ring_copper', data: { o: [{ k: 'attack', v: 99 }] } }]; ok(accFx(c).atkP === ACC_OPT.atkP.cap, '17칸 공격력 적용 = 상한');
c.life.accBuy = {}; ok(accFx(c).atkP === accCap(c, 'atkP'), '6칸 공격력 적용 = 60% 상한');
// 3) 손질 수율: 값 차이 ±33% 안 · 작은 것은 손질 불가 · 전설 표시
for (const [L, P, nm] of [[FISH_LIST, PREP_FISH, '물고기'], [CROP_LIST, PREP_CROP, '작물']]) {
  const bad = L.filter(x => { const p = P[x.id]; if (!p) return false; if (x.grade === 'legend') return p.n < 100 || p.n > 250;   /* 2026-12-02 전설은 100 ~ 250개 고정 범위 */ const r = p.n * MAT_BY[p.to].v / x.base; return r < .66 || r > 1.34; });
  ok(!bad.length, `${nm} 손질 값 비율 0.67~1.33 (${bad.map(x => x.n).join(', ')})`);
  ok(L.filter(x => x.grade === 'legend').every(x => !P[x.id] || P[x.id].legend), `${nm} 전설은 legend 표시`);
  ok(L.filter(x => P[x.id]).length > L.length * .6, `${nm} 손질 가능 ${L.filter(x => P[x.id]).length} / ${L.length}`);
}
// 4) 요리: 1종 · 전투 효과는 일반 사냥만 · 생활 경험치 +50% 안
const f = newCharacter(); f.lv = 100; const now = Date.now(); f.life.food = { id: 'food_deluxe', until: now + 60e3 };
ok((statFx(f).atkP || 0) >= 3 && !(pureFx(f).atkP >= 3), '특선 정식 공격력: 일반 사냥만 (레이드 · 황금 던전 제외)');
ok(raidDps(raidDerive(f)) === raidDps(raidDerive({ ...f, life: { ...f.life, food: null } })) && raidDps(gdgDerive(f)) === raidDps(gdgDerive({ ...f, life: { ...f.life, food: null } })), '레이드 · 황금 던전 피해 같음');
f.life.food = { id: 'food_deluxe', until: now - 1 }; ok(!foodOn(f) && !Object.keys(foodFx(f)).length, '시간이 지나면 끝');
f.life.food = { id: 'food_fish_steak', until: now + 60e3 }; ok(lifeXpBonus(f) >= 10 && lifeXpBonus(f) <= LIFE_BONUS_NEW_CAP + 100, `생활 경험치 +10% (${lifeXpBonus(f)})`);
f.life.food = { id: 'food_fruit_tea', until: now + 60e3 }; ok(foodCraftMul(f, now) === .9 && !Object.keys(foodFx(f, now)).length, '과일차 = 제작 시간 −10% (주문할 때) · 능력치 효과 없음');
  { const q2 = newCharacter(); q2.life.cq = [{ id: 'x', r: 'make_ingot', n: 2, at: 0, spd: .8 }, { id: 'y', r: 'make_plank', n: 2, at: 0 }]; const V = cqView(q2, 1); ok(V[0].sec === 8000 && V[1].sec === 10000, '주문에 적힌 배율만 적용 (8초 · 10초)'); }
  for (const id of ['food_herb_salad', 'food_wood_meal', 'food_miner_meal', 'food_fish_soup']) ok(FOOD_LIST.find(x => x.id === id).val === 20, `${id} 전문 경험치 +20%`);
// 5) 경매장
ok(mkMarginMax({ kind: 'stack', item: 'copper' }) === 100 && mkMarginMax({ kind: 'stack', item: 'diamond' }) === 200 && mkMarginMax({ kind: 'stack', item: 'boss_library' }) === 400 && mkMarginMax({ kind: 'stack', item: 'food_deluxe' }) === 100, '스택 마진 상한 100 · 200 · 400 · 요리 100');
ok(['rough', 'normal', 'good', 'great', 'master', 'legend'].map(q => mkMarginMax({ kind: 'inst', data: { q } })).join() === '30,100,100,100,150,200', '제작품 품질별 상한 (7단계: 평가 가치가 품질 · 옵션 반영)');
ok(mkStackOk('food_deluxe') && mkStackOk('fish_common') && mkCatOf('food_deluxe') === 'food' && NPC_MK.npcMaxM === 30, '요리 · 식재료 거래 가능 · NPC 마진 30% 따로');
// 6) 대기열: 카페는 따로
const q = newCharacter(); q.life.cq = [{ id: 'a', r: 'make_ingot', n: 5, at: 0 }, { id: 'b', r: 'make_food_fish_steak', n: 2, at: 0 }, { id: 'c', r: 'make_plank', n: 1, at: 0 }];
ok(cqView(q, 1).every(o => o.started) && cqView(q, 1, 'restaurant').length === 1, '공방 · 세공소 · 카페 대기열 따로 (동시 시작)');
console.log(fail ? `❌ 생활 6단계 시험 ${n - fail}/${n}` : `✅ 생활 6단계 시험 ${n}/${n}`); process.exit(fail ? 1 : 0);
