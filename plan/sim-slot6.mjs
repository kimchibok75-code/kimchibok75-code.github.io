// 생활 6단계 장신구 칸 성장 (2026-11-25 GPT 3번): node plan/sim-slot6.mjs — Lv.150 워록, 레이드 피해(같은 값) 기준
// 칸마다 옵션을 '그 칸 수의 상한'까지 채우고 남으면 다음 옵션으로 (= 그 품질에서 낼 수 있는 가장 좋은 배치). 새 상한 배율 0.6 + 0.4 × (N−6)/11 · 옛 방식(늘 100%) 비교
const G = await import('../assets/js/game-rules.js');
const { newCharacter, derive, raidDps, raidDerive, totalPoints, makeItem, ACC_OPT, ACC_SLOTS, accCap, accCapMul, ACC_CAP_GROW, SKILLS, SK_NEED, accSum } = G;
const BASE6 = Object.entries(ACC_SLOTS).flatMap(([t, [b]]) => Array(b).fill(t)), ADD = [...Array(8).fill('ring'), 'neck', 'brace', 'brace'], ORDER = [...BASE6, ...ADD];
const MIX = ['attack', 'atk_speed', 'crit_dmg', 'crit', 'ultimate', 'boss_dmg', 'hp', 'pdef', 'mdef'];
const buyOf = n => { const b = {}; for (const t of ADD.slice(0, n - 6)) b[t] = (b[t] || 0) + 1; return b; };
function mk(n, nOpt, z, fixedCap) {
  const c = newCharacter(); c.cls = 'staff'; c.lv = 150; c.int += totalPoints(150); for (const s of ['sword', 'bow', 'staff', 'hat', 'armor', 'shoes']) { c.equip[s] = makeItem(s, 9, 'legend', null, []); c.enh[s] = 17; }
  c.life.sk = {}; for (const s of SKILLS) if (s.cls === 'staff') c.life.sk[s.id] = SK_NEED[9]; c.life.jc = { job: 'warlock', sk: { warlock: 7 }, n: 1, at: 0 }; if (!n) return c;
  c.life.accBuy = buyOf(n); const left = Object.fromEntries(MIX.map(k => [k, fixedCap ? ACC_OPT[k].cap : accCap(c, k, n)])), acc = [];
  ORDER.slice(0, n).forEach((t, i) => { const o = [], cnt = Array.isArray(nOpt) ? nOpt[i % nOpt.length] : nOpt; for (const k of MIX) { if (o.length >= cnt) break; if (left[k] <= .001) continue; const v = Math.min(ACC_OPT[k].max * z, left[k]); left[k] -= v; o.push({ k, v, z }); } acc.push({ uuid: 'a' + i, slot: t, data: { o } }); });
  c._acc = acc; c.life.acc = {}; for (const it of acc) (c.life.acc[it.slot] ||= []).push(it.uuid); return c;
}
const base = raidDps(raidDerive(mk(0))), pct = x => Math.round((x / base - 1) * 1000) / 10, OUT = [];
for (const [nm, nOpt, z] of [['전설 최고값 (4옵션 · 최대치)', 4, 1], ['전설 평균 (4옵션 · 평균)', 4, .5], ['걸작 평균 (3옵션)', 3, .5], ['혼합 (보통 1 · 우수 2옵션 번갈아)', [1, 2], .5]]) {
  const row = []; for (let n = 6; n <= 17; n++) { const now = pct(raidDps(raidDerive(mk(n, nOpt, z)))); ACC_CAP_GROW.on = false; const old = pct(raidDps(raidDerive(mk(n, nOpt, z, true)))); ACC_CAP_GROW.on = true; row.push({ n, mul: Math.round(accCapMul(n) * 100), now, old }); }
  OUT.push({ nm, row }); console.log(`\n${nm}`); console.log('칸 | 상한 배율 | 새 방식 레이드 피해 | 옛 방식(상한 늘 100%)'); for (const r of row) console.log(`${r.n} | ${r.mul}% | +${r.now}% | +${r.old}%`);
}
if (process.env.OUT) (await import('node:fs')).writeFileSync(process.env.OUT, JSON.stringify(OUT, null, 1));
