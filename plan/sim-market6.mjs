// 생활 6단계 경제 모의실험 (2026-11-25 GPT 6 · 11 · 13번): node plan/sim-market6.mjs
// 가정 (보고서에 적음): 유저 = 생활 위주 30% (하루 2시간 직접 생활 + 화면 보호기 4시간) · 전투 위주 70% (하루 3시간 사냥 · 레이드 2번/시간 중 1번)
//   전투 유저는 사냥 중 요리 1개/30분 (요리를 쓰는 비율 50%), 장신구는 칸이 빌 때 · 품질을 올릴 때 산다 (14일에 칸 17 · 품질 '우수' 목표), 가구는 14종 × 1개 (그다음 품질 올리기)
//   NPC 예산 0 (운영과 같음). 골드는 직접 생성(사냥 · 레이드 · 생활 판매)과 유저 간 이전(경매장)을 나눠 셈. 수수료 5% 소각
import { MAT_BY } from '../assets/js/game-life.js';
import { RECIPES, recB, REC_BY } from '../assets/js/game-craft.js';
import { FOOD_LIST, derive, newCharacter, luckyP } from '../assets/js/game-rules.js';
const DAYS = 14, H_LIFE = 2, H_SAVER = 4, H_COMBAT = 3, HUNT_G = 2240000, RAID_G = 15840000;   // Lv.150 사냥 골드/시간 · 레이드 1번(3위)
const LIFE_PER_H = { copper: 128 * .3, iron: 80 * .3, quartz: 13 * .3, silver: 12 * .3, sap: 67 * .3, resin: 26 * .3, fine_wood: 57 * .3, fish_common: 120, vegetable: 60, fruit: 30, grain: 20 };   // 생활 1시간: 채광 · 벌목 · 낚시 · 농사를 반씩 돌린다고 보고 30%만 (식재료는 손질 기준)
const DROP_PER_H = 16, BOSS_PER_H = 3;
const accRec = RECIPES.filter(r => r.acc), furnRec = RECIPES.filter(r => r.furn), foodRec = RECIPES.filter(r => r.bld === 'cafe');
const sumIn = (L, k = 1) => { const m = {}; for (const r of L) for (const [id, q] of Object.entries(r.in)) m[id] = (m[id] || 0) + q * k / L.length; return m; };
const accIn = sumIn(accRec), furnIn = sumIn(furnRec), foodIn = sumIn(foodRec);
function run(N) {
  const life = Math.round(N * .3), combat = N - life, out = [];
  let accHave = 0, furnHave = 0;
  for (let d = 1; d <= DAYS; d++) {
    // 공급 (하루)
    const sup = {}; for (const [id, q] of Object.entries(LIFE_PER_H)) sup[id] = q * H_LIFE * life + q * H_SAVER * life * .1;   // 보호기는 직접의 10% 정도
    sup.drops = DROP_PER_H * H_COMBAT * combat; sup.boss = BOSS_PER_H * H_COMBAT * combat;
    // 수요 (하루): 장신구 = 전투 유저가 14일에 칸 17 × 3번(품질 올리기) 만든다고 봄 / 가구 = 14종 × 2(품질 올리기) 14일 / 요리 = 사냥 시간 × 2개 × 50%
    const accD = combat * 17 * 3 / DAYS, furnD = N * 14 * 2 / DAYS, foodD = combat * H_COMBAT * 2 * .5;
    const dem = {}; for (const [m, k] of [[accIn, accD], [furnIn, furnD], [foodIn, foodD]]) for (const [id, q] of Object.entries(m)) dem[id] = (dem[id] || 0) + q * k;
    const ratio = id => (dem[id] ? (sup[id] || 0) / dem[id] : null);
    const goldMade = combat * H_COMBAT * HUNT_G + combat * H_COMBAT * RAID_G, trade = accD * recB(accRec[Math.floor(accRec.length / 2)]) + furnD * 15600 + foodD * 2200;
    accHave += accD; furnHave += furnD;
    out.push({ d, accHave: Math.round(accHave), accFull: Math.round(combat * 17), furnHave: Math.round(furnHave), foodD: Math.round(foodD), goldMade: Math.round(goldMade), trade: Math.round(trade), burn: Math.round(trade * .04), tradePct: +(trade / goldMade * 100).toFixed(2),
      ingot: ratio('ingot'), cut_quartz: ratio('cut_quartz'), fish_common: +(ratio('fish_common') || 0).toFixed(2), vegetable: +(ratio('vegetable') || 0).toFixed(2), fruit: +(ratio('fruit') || 0).toFixed(2), grain: +(ratio('grain') || 0).toFixed(2) });
  }
  return out;
}
for (const N of [10, 20]) { const R = run(N), a = R[0], z = R[R.length - 1];
  console.log(`\n유저 ${N}명 (생활 ${Math.round(N * .3)} · 전투 ${N - Math.round(N * .3)})`);
  console.log(`하루 직접 골드 생성 ${(a.goldMade / 1e8).toFixed(1)}억 · 생활 거래(유저 간 이전) ${(a.trade / 1e4).toFixed(0)}만 (${a.tradePct}%) · 수수료 소각 ${(a.burn / 1e4).toFixed(0)}만`);
  console.log(`장신구: 14일 뒤 ${z.accHave}개 / 전투 유저 전원 17칸 ${z.accFull}개 → 칸 채움은 ${Math.ceil(z.accFull / (a.accHave))}일, 그 뒤는 품질 올리기 수요`);
  console.log(`가구: 하루 ${(a.furnHave).toFixed(0)}개 · 14일 ${z.furnHave}개 (14종 × 2 × ${N}명 = ${N * 28}) · 요리: 하루 ${a.foodD}개 (반복 소비)`);
  console.log(`식재료 공급/수요 (1 넘으면 남음): 일반 생선살 ${a.fish_common} · 채소 ${a.vegetable} · 과일 ${a.fruit} · 곡물 ${a.grain}`);
  if (process.env.OUT) (await import('node:fs')).writeFileSync(process.env.OUT.replace('.json', `-${N}.json`), JSON.stringify(R, null, 1));
}
// 과일차 (생활 대박 +0.5%p): 30분 기대 추가 생산 (직접 활동, 도구 5단계 기준 plan/sim-lifetime.mjs)
const c = newCharacter(), base = derive(c).lucky, per30 = { 벌목: [421, 3 * 20], 채광: [381, 2 * 30], 낚시: [121, 125], 텃밭: [73, 146] };
console.log(`\n과일차: 기본 대박 확률 ${base}% (운 5) · 운 400이면 ${luckyP(400)}% → 과일차 +0.5%p`);
for (const [k, [n, v]] of Object.entries(per30)) console.log(`${k}: 30분 ${n}번 × 0.5% = 추가 ${(n * .005).toFixed(2)}번 · 약 ${Math.round(n * .005 * v)} 골드 (과일차 기준 가치 ${MAT_BY.food_fruit_tea.v})`);
