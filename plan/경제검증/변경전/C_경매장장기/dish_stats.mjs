// 전설 요리 1개가 미식 스펙에 더하는 값 (실제 rollFish · rollCrop · ldScore · ldRoll · LD_MEH_K 그대로, 몬테카를로)
// 실행: node plan/경제검증/C_경매장장기/dish_stats.mjs → 전설요리_1개당_미식스펙.csv · dish_stats.json
import { rollFish, rollCrop, RODS, BAITS, fishHit } from '../../../assets/js/game-rules.js';
import { ldScore, ldRoll, LD_MEH_K, GM_KEYS } from '../../../assets/js/game-legend.js';
import { ldValue as mkLdValue } from '../../../assets/js/game-market.js';
import { csv, json, mean } from './lib.mjs';
const legF = (g) => { for (;;) { const f = rollFish(g, g, Math.random() < .5); if (f.grade === 'legend') return f.price; } };
const legC = (g) => { for (;;) { const c = rollCrop(g, g); if (c && c.id >= 'c35' && /^c(3[5-9]|40)$/.test(c.id)) return c.p; } };
const res = {}, rows = [];
for (const g of [7, 8, 9]) for (const hid of [1, 0]) {
  const N = 20000, acc = Object.fromEntries(GM_KEYS.map(k => [k, 0])); let S = 0, V = 0, fp = 0, cp = 0;
  for (let i = 0; i < N; i++) { const a = legF(g), b = legC(g); fp += a; cp += b; let s = ldScore(a, b); if (!hid) s = Math.round(s * LD_MEH_K * 1000) / 1000; S += s; V += mkLdValue(s); for (const [k, v] of ldRoll(s)) acc[k] += v; }
  const per = Object.fromEntries(GM_KEYS.map(k => [k, acc[k] / N]));
  res[`g${g}_${hid ? 'hidden' : 'meh'}`] = { s: S / N, ldValue: V / N, fishP: fp / N, cropP: cp / N, per };
  rows.push([g + 1, hid ? '숨겨진 레시피' : '그저 그런 요리', Math.round(S / N * 1000) / 1000, Math.round(fp / N), Math.round(cp / N), Math.round(V / N), ...GM_KEYS.map(k => Math.round(per[k] * 1e5) / 1e5)]);
}
// 장비 Lv별 전설 물고기 · 작물 확률 (한 번 던짐/수확당): BAITS 전설 칸 × 낚을 확률, 작물은 FERTS 전설 칸
const rates = {}; for (const g of [5, 6, 7, 8, 9]) { let fN = 0, cN = 0; const T = 2e5; for (let i = 0; i < T; i++) { if (rollFish(g, g, i & 1).grade === 'legend') fN++; const c = rollCrop(g, g); if (c && /^c(3[5-9]|40)$/.test(c.id)) cN++; } rates[g + 1] = { fishPerCast: fN / T * fishHit(g), cropPerHarvest: cN / T }; }
csv('전설요리_1개당_미식스펙.csv', ['장비Lv(낚싯대=미끼=호미=비료)', '요리', '평균 재료점수 s', '전설물고기 평균값', '전설작물 평균값', '경매장 기준가치 평균', ...GM_KEYS.map(k => k + ' 기대 증가')], rows);
json('dish_stats.json', { res, rates });
console.log(JSON.stringify(rates)); console.log(rows.map(r => r.slice(0, 8).join(' ')).join('\n'));
