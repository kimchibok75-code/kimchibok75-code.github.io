// 생활 5단계 시험 (2026-11-25, GPT 5단계 지시): node plan/sim-house.mjs [시간=0.5] [반복=1]
//   1) 장신구 칸 6 → 17 성장: 칸을 하나씩 늘릴 때(반지 → 목걸이 → 팔찌 순, 전설 4옵션 혼합) 처치 · 레이드 피해가 얼마나 느는지 + 칸 값(누적 골드) 대비
//   2) 장신구 + 가구 통합: 없음 / 장신구 6칸 / 17칸 / 17칸 + 보통 가구 / 17칸 + 전설 가구 (일반 사냥 · 레이드 · 황금 던전)
//   3) 생활 생산: 가구(채집 속도 · 생활 골드 · 운)가 화면 보호기 1시간 골드 · 행동 수를 얼마나 바꾸는지, 운이 희귀 노드 확률에 겹치는지
import { LIFE_DATA } from '../assets/js/game-life-data.js';
const G = await import('../assets/js/game-rules.js'), H = await import('../game-worker/src/hunt.js'), HS = await import('../assets/js/game-house.js'), LF = await import('../assets/js/game-life.js');
const { newCharacter, derive, FIELDS, SKILLS, SK_NEED, raidDps, raidDerive, gdgDerive, totalPoints, makeItem, ACC_OPT, ACC_SLOTS, saverLife, statFx } = G;
const HOURS = +(process.argv[2] || .5), RUNS = +(process.argv[3] || 1);
const MAIN = { sword: 'str', bow: 'dex', staff: 'int' }, JOB = { sword: 'paladin', bow: 'wildhunter', staff: 'warlock' };
const BASE6 = Object.entries(ACC_SLOTS).flatMap(([t, [b]]) => Array(b).fill(t)), ADD = [...Array(8).fill('ring'), 'neck', 'brace', 'brace'];   // 6 + 11 = 17
const MIX = ['attack', 'atk_speed', 'crit_dmg', 'crit', 'ultimate', 'boss_dmg', 'hp', 'pdef', 'mdef'];
function build(slots, nOpt = 4) {
  const left = Object.fromEntries(Object.keys(ACC_OPT).map(k => [k, ACC_OPT[k].cap])), items = [];
  slots.forEach((t, i) => { const o = []; for (const k of MIX) { if (o.length >= nOpt) break; if (left[k] <= 0) continue; const v = Math.min(ACC_OPT[k].max, left[k]); left[k] -= v; o.push({ k, v, z: 1 }); } items.push({ uuid: 'a' + i, slot: t, data: { o } }); });
  return items;
}
const FURN_ALL = q => HS.FURNS.map((f, i) => ({ uuid: 'f' + i, tpl: f.id, data: { q } }));
function make(cls, L, acc, furn) {
  const c = newCharacter(); c.cls = cls; c.lv = L; c.exp = 0; c.str = c.dex = c.int = c.luk = 5; c[MAIN[cls]] += totalPoints(L);
  const g = L >= 200 ? 'myth' : L >= 150 ? 'legend' : L >= 100 ? 'epic' : 'rare', enh = L >= 200 ? 20 : L >= 150 ? 17 : L >= 100 ? 14 : 10, sk = L >= 150 ? 10 : L >= 100 ? 9 : 7, st = L >= 150 ? 9 : L >= 100 ? 8 : 6;
  for (const s of ['sword', 'bow', 'staff', 'hat', 'armor', 'shoes']) { c.equip[s] = makeItem(s, st, g, null, []); c.enh[s] = enh; }
  c.life.sk = {}; for (const s of SKILLS) if (s.cls === cls) c.life.sk[s.id] = SK_NEED[sk - 1];
  if (L >= 100) c.life.jc = { job: JOB[cls], sk: { [JOB[cls]]: L >= 120 ? 7 : L >= 110 ? 3 : 1 }, n: 1, at: 0 };
  if (acc) { c._acc = acc; c.life.acc = {}; for (const it of acc) (c.life.acc[it.slot] ||= []).push(it.uuid); }
  if (furn) c._furn = furn;
  c.hp = derive(c).maxHp; return c;
}
const fieldOf = L => FIELDS.reduce((a, f, i) => (f.min <= L ? i : a), 0);
function run(cls, L, acc, furn) {
  const R = { kills: 0, exp: 0, deaths: 0 };
  for (let k = 0; k < RUNS; k++) { const c = make(cls, L, acc, furn), fi = fieldOf(L); let at = 1e12; c.pots = { s: 40, l: 20, xl: 10 }; H.startHunt(c, fi, at);
    for (let t = 0; t < HOURS * 3600; t += 30) { at += 30000; const o = H.settle(c, at); R.exp += o.exp || 0; R.kills += o.kills; c.lv = L; c.exp = 0; if (o.died) { R.deaths++; c.hp = derive(c).maxHp; H.startHunt(c, fi, at); } if (t % 600 === 0) c.pots = { s: 40, l: 20, xl: 10 }; } }
  const c = make(cls, L, acc, furn);
  return { killsH: R.kills / RUNS / HOURS, expH: R.exp / RUNS / HOURS, deaths: R.deaths, dps: raidDps(derive(c)), raid: raidDps(raidDerive(c)), gdg: raidDps(gdgDerive(c)), maxHp: derive(c).maxHp };
}
const pct = (a, b) => Math.round((a / b - 1) * 1000) / 10, SLOT_COST = LIFE_DATA.slots.map(s => s.sum);
const out = { growth: [], combo: [], life: {} };
// 1) 칸 성장
for (const L of [120, 200]) for (const cls of ['sword', 'bow', 'staff']) {
  const base = run(cls, L, null); let prev = null;
  for (let n = 6; n <= 17; n++) { const r = run(cls, L, build([...BASE6, ...ADD.slice(0, n - 6)]));
    const row = { L, cls: JOB[cls], slots: n, cost: n > 6 ? SLOT_COST[n - 7] : 0, 'kills%': pct(r.killsH, base.killsH), 'dps%': pct(r.dps, base.dps), 'raid%': pct(r.raid, base.raid), 'hp%': pct(r.maxHp, base.maxHp) };
    if (prev) row['raidΔ'] = Math.round((row['raid%'] - prev['raid%']) * 10) / 10; prev = row; out.growth.push(row); console.log(JSON.stringify(row)); }
}
// 2) 통합
const CASES = [['없음', null, null], ['장신구 6칸', 6, null], ['장신구 17칸', 17, null], ['17칸 + 보통 가구', 17, 'normal'], ['17칸 + 전설 가구', 17, 'legend'], ['가구만 전설', null, 'legend']];
for (const L of [100, 150, 200]) for (const cls of ['sword', 'bow', 'staff']) { let base;
  for (const [nm, nA, q] of CASES) { const r = run(cls, L, nA ? build([...BASE6, ...ADD].slice(0, nA)) : null, q ? FURN_ALL(q) : null); if (!nA && !q) base = r;
    const row = { L, cls: JOB[cls], case: nm, 'kills%': pct(r.killsH, base.killsH), 'exp%': pct(r.expH, base.expH), 'dps%': pct(r.dps, base.dps), 'raid%': pct(r.raid, base.raid), 'gdg%': pct(r.gdg, base.gdg), 'hp%': pct(r.maxHp, base.maxHp), deaths: r.deaths };
    out.combo.push(row); console.log(JSON.stringify(row)); } }
// 3) 생활 생산 (화면 보호기 1시간, 체크 전체)
const lifeC = q => { const c = newCharacter(); c.lv = 100; c.life.farm.hoe = 6; c.life.fish = { ...(c.life.fish || {}), rod: 6, bait: 6 }; if (q) c._furn = FURN_ALL(q); return c; };
for (const q of [null, 'normal', 'legend']) { const S = { gold: 0, trees: 0, rocks: 0, fish: 0, crop: 0 }; for (let k = 0; k < 20; k++) { const g = saverLife(lifeC(q), 3600, 'all', ['farm', 'tree', 'rock', 'fish', 'sea']); for (const x in S) S[x] += (g[x] || 0) / 20; }
  const c = lifeC(q), fx = statFx(c); out.life[q || '없음'] = { ...Object.fromEntries(Object.entries(S).map(([k, v]) => [k, Math.round(v)])), luk: derive(c).luk, gatherSpdF: fx.gatherSpdF || 0, fishP: fx.fishP || 0, lxAll: fx.lxAll || 0, gatherSec: LF.gatherSec ? Math.round(LF.gatherSec(c, 'tree') * 100) / 100 : null }; console.log(q || '없음', JSON.stringify(out.life[q || '없음'])); }
console.log(JSON.stringify({ maxComboRaid: Math.max(...out.combo.map(r => r['raid%'])), maxComboKills: Math.max(...out.combo.map(r => r['kills%'])) }));
if (process.env.OUT) (await import('node:fs')).writeFileSync(process.env.OUT, JSON.stringify(out, null, 1));
