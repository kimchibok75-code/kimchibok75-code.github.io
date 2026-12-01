// 지시서 33 집중 시험 (서버 없이): node game-worker/test/life-fix33-unit.mjs
import * as R from '../../assets/js/game-rules.js';
import * as L from '../../assets/js/game-life.js';
import * as G from '../../assets/js/game-legend.js';
import * as H from '../../assets/js/game-house.js';
import * as C from '../../assets/js/game-craft.js';
let fail = 0, n = 0; const ok = (c, m) => { n++; console.log((c ? '✅ ' : '❌ ') + m); if (!c) fail++; };

// 1) 미식 B10 + lin
ok(G.LD_FX.sMode === 'lin' && G.LD_FX.soft === G.GM_SOFT.B10, '기본값 = B10 + lin');
{ const c = R.newCharacter(); c.life.gm = { atkP: 30, crit: 8 }; const fx = G.gmFx(c); ok(Math.abs(fx.atkP - 10 * (1 - Math.exp(-3))) < .001 && Math.abs(fx.crit - 4 * (1 - Math.exp(-2))) < .001 && c.life.gm.atkP === 30, `원시값 그대로 · 적용만 연착륙 (공격 30 → ${fx.atkP}, 치명 8 → ${fx.crit})`); }
{ let mx = 0, mn = 9; for (let i = 0; i < 20000; i++) { const [k, v] = G.ldRoll(1)[0]; if (k === 'atkP') { mx = Math.max(mx, v); mn = Math.min(mn, v); } } ok(mn >= G.GOURMET.atkP.lo * 2 - 1e-9 && mx <= G.GOURMET.atkP.hi * 2 + 1e-9, `점수 1 = 범위 × 2 (공격 ${mn} ~ ${mx}, 2026-12-01 GM_UP 반영)`); }

// 2) 카페 해금
ok([[164, 27], [165, 27], [169, 27], [170, 28], [174, 28], [175, 29], [179, 29], [180, 30], [200, 30], [140, 27], [100, 21]].every(([lv, v]) => R.cafeCap(lv) === v), '카페 알바 레벨 상한: 165 27 · 170 28 · 175 29 · 180 30 (27 이하 그대로)');
{ const c = R.newCharacter(); c.lv = 172; c.life.cafe = { lv: 30, xp: 0 }; ok(R.cafeLv(c) === 28 && R.cafeLvRaw(c) === 30 && c.life.cafe.lv === 30, '이미 알바 레벨 30인 Lv.172 → 지금은 28로 계산, 쌓인 30은 그대로'); c.lv = 180; ok(R.cafeLv(c) === 30, 'Lv.180이 되면 바로 30'); }

// 3) 도끼 · 곡괭이
for (const k of ['axe', 'pick']) { const T = L.toolsOf(k); ok(T.every((t, i) => !i || t.gold > T[i - 1].gold) && Math.abs(T.slice(1).reduce((a, t) => a + t.gold + Object.entries(L.toolMats(t)).reduce((b, [id, q]) => b + (L.MAT_BY[id]?.v || 0) * q, 0), 0) - 1e8) < 1e6 && T.every(t => t.spd === L.TOOLS[t.tier - 1].spd && t.rare === L.TOOLS[t.tier - 1].rare), `${k}: 골드 단계마다 늘어남 · 10단계 ${T[9].gold.toLocaleString()} · 속도 · 희귀는 그대로`); }
{ const c = R.newCharacter(); c.life.tool = { axe: 5, pick: 5 }; ok(L.toolNext(c, 'pick').next.gold === L.toolCostOf('pick', 7).gold && L.toolNext(c, 'axe').next.gold === L.toolCostOf('axe', 7).gold, '다음 단계 비용 = 도구마다 따로 (toolNext)'); }

// 4) 반짝 미끼 · 비료
ok(R.LURES.lure_bait_gold.rare === 1.6 && R.LURES.lure_fert_gold.rare === 1.6 && R.LURES.lure_bait_gold.uses === 30 && R.LURES.lure_fert_gold.uses === 20, '반짝형 희귀 ×1.6 · 횟수 30/20 그대로');
{ let bad = 0; for (const g of [{ normal: .7, rare: .25, legend: .05 }, { normal: .3, rare: .69, legend: .01 }, { normal: 1 }, { rare: .9, legend: .1 }]) { const o = R.lureRare(g, { rare: 1.6 }), s = Object.values(o).reduce((a, b) => a + b, 0); if (Math.abs(s - 1) > 1e-9 || (o.legend || 0) !== (g.legend || 0) || Object.values(o).some(v => v < 0)) bad++; } ok(!bad, '희귀 늘린 만큼 일반에서 뺌 · 합 1 · 전설 그대로'); }
ok(C.REC_BY.make_lure_bait_gold.in.fish_rare === 5 && C.REC_BY.make_lure_fert_gold.in.fruit === 20, '반짝형 재료 (2026-12-01 사용자: 더 받음 — 미끼 생선살 5 · 과일 15 / 비료 과일 20 · 채소 20)');

// 5) 가구: 어떤 품질 · 효과 · 굴림에서도 하나로 상한을 넘지 않음
ok(H.FURN_STR.furn_sofa === 1.65 && H.FURN_STR.furn_rug === 1.6, '가구 세기 소파 1.65 · 카펫 1.6');   /* 2026-12-01 가구 효과 상한 없앰 → 상한 검사 없음 */

// 6) 회계 키: 새 키가 목록에 있음
ok(R.GOLD_IN.includes('npcMkG') && R.GOLD_IN.includes('jpJkG') && R.GOLD_OUT.includes('lostG'), '회계 키 npcMkG · jpJkG · lostG');

console.log(fail ? `❌ 지시서 33 시험 ${n - fail}/${n}` : `✅ 지시서 33 시험 ${n}/${n}`); process.exit(fail ? 1 : 0);
