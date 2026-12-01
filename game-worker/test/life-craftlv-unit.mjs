// 제작 레벨 시험 (서버 없이): node game-worker/test/life-craftlv-unit.mjs  (2026-11-27 사용자: 가구 · 장신구 · 요리 레벨, 합계 700)
import { LIFE_SK, CRAFT_SK, LIFE_SUM_MAX, LXP_TOTAL, lifeGain, lifeState, craftRetro } from '../../assets/js/game-life.js';
import { LIFE_BUCKET } from '../../assets/js/game-life.js';
import { RECIPES, REC_BY, recSk, recOpen, craftXp, craftTimeMul, cookMoreP, qualOdds, CRAFT_LV } from '../../assets/js/game-craft.js';
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.log('❌ ' + m); } };
const C = xp => ({ life: { lx: { xp: { ...xp } }, cnt: {} } });
ok(LIFE_SK.length === 7 && LIFE_SUM_MAX === 700 && CRAFT_SK.join() === 'furn,acc,cook', '7분야 · 합계 700');
const F = RECIPES.find(r => r.furn), A = RECIPES.find(r => r.acc && r.min >= 20), K = RECIPES.find(r => r.bld === 'restaurant' && !r.lure), P = REC_BY.make_plank;
ok(recSk(F) === 'furn' && recSk(A) === 'acc' && recSk(K) === 'cook' && recSk(P) === 'wood', '잠금 분야: 가구 · 장신구 · 요리 = 제작 레벨, 가공품 = 예전 생활 레벨');
ok(!recOpen(C({ mine: LXP_TOTAL[100] }), A) && recOpen(C({ acc: LXP_TOTAL[A.min] }), A), `장신구 Lv.${A.min} 제작법은 장신구 제작 레벨로 열림 (채광 레벨로는 안 열림)`);
ok(RECIPES.every(r => craftXp(r) >= 1) && craftXp(A) > craftXp(P), '경험치: 모든 제작법 1 이상 · 장신구 > 가공품');
ok(craftTimeMul(C({}), F) === 1 && Math.abs(craftTimeMul(C({ furn: LXP_TOTAL[100] }), F) - (1 - CRAFT_LV.time)) < 1e-9 && Math.abs(craftTimeMul(C({ furn: LXP_TOTAL[100] }), P) - (1 - CRAFT_LV.time)) < 1e-9, '제작 시간: Lv.0 그대로 · Lv.100 −30% (가공품도 그 건물 레벨)');
ok(cookMoreP(C({})) === 0 && Math.abs(cookMoreP(C({ cook: LXP_TOTAL[100] })) - CRAFT_LV.cookMore) < 1e-9, '요리 하나 더: Lv.0 0% · Lv.100 30%');
const good = o => o.filter(([q]) => !['rough', 'normal'].includes(q)).reduce((a, x) => a + x[1], 0);
ok(good(qualOdds(C({ furn: LXP_TOTAL[100] }), F)) > good(qualOdds(C({}), F)) + .1, `가구 품질: 제작 레벨이 높으면 좋은 품질이 많이 (${good(qualOdds(C({}), F)).toFixed(2)} → ${good(qualOdds(C({ furn: LXP_TOTAL[100] }), F)).toFixed(2)})`);
{ const c = C({}); let got = 0; for (let i = 0; i < 50; i++) got += lifeGain(c, 'furn', 1000, 1e12)?.got || 0; ok(got === (LIFE_BUCKET.on ? LIFE_BUCKET.max : 50000), `시간당 한도 ${LIFE_BUCKET.on ? '켜짐' : '없음 (2026-12-01)'} (한 번에 기본 5만 → ${got})`); }   // 2026-11-30 사용자
{ const c = C({}); c.life.cnt = { crF: 10, crA: 1000 }; const a = craftRetro(c, 1e12); ok(a.furn === 400 && a.acc === LXP_TOTAL[50] && craftRetro(c, 1e12) === null, '소급: 가구 × 40 · 장신구 × 60 (Lv.50까지) · 한 번만'); }
console.log(fail ? `❌ 제작 레벨 시험 ${n - fail}/${n}` : `✅ 제작 레벨 시험 ${n}/${n}`); process.exit(fail ? 1 : 0);
