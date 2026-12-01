// 생활 스킨 15세트 예상 수집 시간 (2026-11-25 GPT 3번): node plan/sim-skin-time.mjs
// 가정: 직접 기본 속도 (02_xp_rates '기본 직접': 낚시 208 · 농사 120 · 벌목 500 · 채광 400 /시간), 생활 Lv.60 · 도구 7단계 · 낚싯대/미끼 Lv.7 · 호미/비료 Lv.7,
//       사냥은 1시간에 일반 기회 20번(180초) · 보스 전리품은 사냥터 상한 시간당 3개 중 보스 처치 확률로 평균 0.6개
import { LSK_POOL, LSK_GRADE, LSKINS, LSK_MISSION, LM_NAME, nodeOdds, NODE_KINDS, TOOLS } from '../assets/js/game-life.js';
import { fishOdds, cropOdds } from '../assets/js/game-rules.js';
const R = { fish: 208, farm: 120, wood: 500, mine: 400 }, LV = 60, tool = TOOLS[6], rod = 6, bait = 6, hoe = 6, fert = 6;
const fo = fishOdds(rod, bait, true), foR = fishOdds(rod, bait, false), co = cropOdds(hoe, fert);
const wOdds = nodeOdds('tree', LV, tool.rare), mOdds = nodeOdds('rock', LV, tool.rare), ex = k => NODE_KINDS.rock.find(n => n.k === k)?.extra || {};
const gemP = Object.entries(mOdds).reduce((a, [k, p]) => a + p * Object.entries(ex(k)).reduce((s, [id, q]) => s + (/^(gold_ore|quartz|amethyst|ruby|sapphire|emerald|diamond)$/.test(id) ? q : 0), 0), 0);
// 미션 값 시간당 (한 가지 활동만 할 때)
const perH = { fish: R.fish, farm: R.farm, wood: R.wood, mine: R.mine, all: R.fish * .25 + R.farm * .25 + R.wood * .25 + R.mine * .25,
  seaFish: R.fish, rareGet: R.mine * (1 - mOdds.normal), gemGet: R.mine * gemP, rareSea: R.fish * ((fo.rare + fo.legend) / 100), rareNode: R.mine * (1 - mOdds.normal),
  rareTree: R.wood * (1 - wOdds.normal), legendFish: R.fish * fo.legend / 100, legendCrop: R.farm * (co.legend || 0) / 100,
  bossDrop: .6, legendGet: R.mine * (mOdds.legend || 0) + R.wood * (wOdds.legend || 0) + R.fish * fo.legend / 100 };
const out = [];
for (const S of LSKINS) {
  const M = LSK_MISSION[S.id]; if (!M) { out.push([S.n, S.r, '생활 레벨 업적 (낚시 30 · 50, 벌목 · 채광 · 농사 30, 통합 150)', '-']); continue; }
  const [k, steps] = M, last = steps.at(-1); out.push([S.n, S.r, `${LM_NAME[k]} ${steps.join(' / ')}`, perH[k] ? `${(last / perH[k]).toFixed(1)}시간 (시간당 ${perH[k].toFixed(2)})` : '4단계 제작 (제작량에 따름)']);
}
// 랜덤 획득: 특정 세트 6부위를 랜덤만으로 모으는 기대 시간 (활동마다 그 부위만)
const pick = r => LSK_GRADE.find(g => g[0] === r)[1] / LSKINS.filter(s => s.r === r).length, act = { rod: R.fish, bobber: R.fish, axe: R.wood, pick: R.mine, hoe: R.farm, chair: 20 };
const rnd = r => Object.entries(LSK_POOL).map(([p, [, pr]]) => [p, 1 / (act[p] * pr * pick(r))]);
console.log('세트 | 등급 | 미션 (6단계) | 마지막 단계까지 (그 활동만 할 때)'); for (const x of out) console.log(x.join(' | '));
for (const r of ['normal', 'rare', 'legend']) console.log(`\n랜덤만으로 ${r} 세트 하나의 부위 하나 기대 시간: ` + rnd(r).map(([p, h]) => `${p} ${h.toFixed(0)}시간`).join(' · '));
console.log(`\n참고 확률: 채광 희귀 광맥 ${((1 - mOdds.normal) * 100).toFixed(1)}% · 금광석/보석 추가 ${(gemP * 100).toFixed(2)}% · 바다 희귀 이상 ${(fo.rare + fo.legend).toFixed(1)}% · 전설 물고기 ${fo.legend.toFixed(2)}% · 전설 광맥 ${((mOdds.legend || 0) * 100).toFixed(2)}%`);
