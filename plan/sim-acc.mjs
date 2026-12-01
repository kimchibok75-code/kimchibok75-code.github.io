// 장신구 전투 밸런스 시험 (2026-11-25 생활 4단계, GPT 7번): node plan/sim-acc.mjs [시간=1] [반복=2]
//   서버의 실제 사냥 계산(hunt.js settle)으로 레벨 50 · 100 · 120 · 150 · 200, 직업 셋(100부터 전직: 팔라딘 · 와일드헌터 · 워록) × 장신구 경우 11가지
//   일반 사냥 = 시간당 처치 · 경험치, 레이드 = raidDps(raidDerive), 황금 던전 = raidDps(gdgDerive) (둘 다 기간제 버프 없음)
//   DOPE=1: 스킨 · 레이드 스킨 Lv10 · 도감 · 칭호 · 마을 건설 · 장비 옵션 전부 (영구 효과 다 있는 사람)
import { RECIPES } from '../assets/js/game-craft.js';
const G = await import('../assets/js/game-rules.js'), H = await import('../game-worker/src/hunt.js');
const { newCharacter, derive, FIELDS, SKILLS, SK_NEED, raidDps, raidDerive, gdgDerive, totalPoints, makeItem, rollOpts, HATS, EYE_SKINS, SUITS, WSKINS, wskKey, RAID_BOSS, raidSet, RSK, TITLES, FISH_LIST, CROP_LIST, VILLAGE, worldFx, ACC_OPT, ACC_SLOTS, accFx } = G;
const HOURS = +(process.argv[2] || 1), RUNS = +(process.argv[3] || 2), DOPE = +(process.env.DOPE || 0);
const MAIN = { sword: 'str', bow: 'dex', staff: 'int' }, JOB = { sword: 'paladin', bow: 'wildhunter', staff: 'warlock' };
const SLOTS17 = Object.entries(ACC_SLOTS).flatMap(([t, [, mx]]) => Array(mx).fill(t)), SLOTS6 = Object.entries(ACC_SLOTS).flatMap(([t, [b]]) => Array(b).fill(t));
const MIX = ['attack', 'atk_speed', 'crit_dmg', 'crit', 'ultimate', 'boss_dmg', 'hp', 'pdef', 'mdef'];
// 장신구 만들기: 칸마다 품질 옵션 개수만큼, 우선순위 옵션을 최고 수치로 (같은 장신구 안 중복 없음, 상한에 닿으면 다음 옵션) = 그 경우의 최대 성능
function build(slots, nOpt, prio) {
  const left = Object.fromEntries(Object.keys(ACC_OPT).map(k => [k, ACC_OPT[k].cap])), items = [];
  slots.forEach((t, i) => { const o = []; for (const k of prio) { if (o.length >= nOpt) break; if (left[k] <= 0) continue; const v = Math.min(ACC_OPT[k].max, left[k]); left[k] -= v; o.push({ k, v, z: 1 }); } items.push({ uuid: 'a' + i, slot: t, data: { o } }); });
  return items;
}
const CASES = [['없음', null], ['기본 6칸 보통', [SLOTS6, 1, MIX]], ['17칸 보통', [SLOTS17, 1, MIX]], ['17칸 걸작', [SLOTS17, 3, MIX]], ['17칸 전설', [SLOTS17, 4, MIX]],
  ['공격력 집중', [SLOTS17, 4, ['attack']]], ['공격속도 집중', [SLOTS17, 4, ['atk_speed']]], ['치명타 집중', [SLOTS17, 4, ['crit', 'crit_dmg']]], ['필살기 집중', [SLOTS17, 4, ['ultimate']]], ['혼합 최적', [SLOTS17, 4, MIX]]];
function make(cls, L, acc) {
  const c = newCharacter(); c.cls = cls; c.lv = L; c.exp = 0; c.str = c.dex = c.int = c.luk = 5; c[MAIN[cls]] += totalPoints(L);
  const g = L >= 200 ? 'myth' : L >= 150 ? 'legend' : L >= 100 ? 'epic' : 'rare', enh = L >= 200 ? 20 : L >= 150 ? 17 : L >= 100 ? 14 : 10, sk = L >= 150 ? 10 : L >= 100 ? 9 : 7, st = L >= 150 ? 9 : L >= 100 ? 8 : L >= 50 ? 6 : 5;
  for (const s of ['sword', 'bow', 'staff', 'hat', 'armor', 'shoes']) { c.equip[s] = makeItem(s, st, g, null, DOPE ? rollOpts(s, st, g) : []); c.enh[s] = enh; }
  if (DOPE) { const rk = Object.values(RAID_BOSS).flatMap(b => raidSet(b.set)); c.hats = [...new Set([...HATS.map(h => h.id), ...EYE_SKINS.map(e => 'eye:' + e.id), ...SUITS.map(s => 'suit:' + s.id), ...WSKINS.map(wskKey), ...rk])];
    c.life.rsk = Object.fromEntries(rk.map(k => [k, 2 ** (RSK.max - 1)])); c.life.titles = TITLES.map(x => x.id); for (const f of FISH_LIST) c.life.cnt['fc_' + f.id] = 1; for (const x of CROP_LIST) c.life.cnt['cc_' + x.id] = 1; c.gfx = worldFx({ lv: VILLAGE.length, live: false }, 0); }
  c.life.sk = {}; for (const s of SKILLS) if (s.cls === cls) c.life.sk[s.id] = SK_NEED[sk - 1];
  if (L >= 100) c.life.jc = { job: JOB[cls], sk: { [JOB[cls]]: L >= 120 ? 7 : L >= 110 ? 3 : 1 }, n: 1, at: 0 };
  if (acc) { const items = build(...acc); c._acc = items; c.life.jw = {}; for (const it of items) (c.life.jw[it.slot] ||= []).push(it.uuid);   // 2026-11-30: 장신구 칸은 life.jw (life.acc는 안경 · 수염) }
  c.potAt = 40; c.hp = derive(c).maxHp; return c;
}
const fieldOf = L => FIELDS.reduce((a, f, i) => (f.min <= L ? i : a), 0);
function run(cls, L, acc) {
  const c = make(cls, L, acc), fi = fieldOf(L); let at = 1e12, exp = 0, kills = 0, deaths = 0;
  const fill = () => { c.pots = { s: 40, l: 20, xl: 10 }; }; fill(); H.startHunt(c, fi, at);
  for (let t = 0; t < HOURS * 3600; t += 30) { at += 30000; const o = H.settle(c, at); exp += o.exp || 0; kills += o.kills; c.lv = L; c.exp = 0; if (o.died) { deaths++; c.hp = derive(c).maxHp; H.startHunt(c, fi, at); } if (t % 600 === 0) fill(); }
  return { exp: exp / HOURS, kills: kills / HOURS, deaths, dps: raidDps(derive(c)), raid: raidDps(raidDerive(c)), gdg: raidDps(gdgDerive(c)), fx: accFx(c) };
}
// CAPK: 전투 옵션 장신구 상한 배율 시험 (제안값 찾기)
if (process.env.CAPK) for (const o of Object.values(ACC_OPT)) if (o.group === 'combat') o.cap = Math.round(o.cap0 * +process.env.CAPK * 100) / 100;   // V1.1 원래 상한(cap0) 기준
if (process.env.V11) for (const o of Object.values(ACC_OPT)) o.cap = o.cap0;   // V1.1 상한 그대로 비교
const OUT = [];
for (const L of (process.env.LV ? process.env.LV.split(',').map(Number) : [50, 100, 120, 150, 200])) for (const cls of ['sword', 'bow', 'staff']) {
  let base = null;
  for (const [nm, acc] of CASES) {
    const rs = Array.from({ length: RUNS }, () => run(cls, L, acc)), av = k => rs.reduce((a, r) => a + r[k], 0) / RUNS, row = { L, cls: L >= 100 ? JOB[cls] : cls, case: nm, killsH: Math.round(av('kills')), expH: Math.round(av('exp')), dps: Math.round(av('dps')), raid: Math.round(av('raid')), gdg: Math.round(av('gdg')), deaths: rs.map(r => r.deaths).join('/') };
    if (!acc) base = row; else for (const k of ['killsH', 'dps', 'raid', 'gdg']) row[k + '%'] = Math.round((row[k] / base[k] - 1) * 1000) / 10;
    row.fx = JSON.stringify(rs[0].fx); OUT.push(row); console.log(JSON.stringify(row));
  }
}
const max = k => Math.max(...OUT.filter(r => r[k] != null).map(r => r[k]));
console.log(JSON.stringify({ DOPE, HOURS, RUNS, maxKills: max('killsH%'), maxDps: max('dps%'), maxRaid: max('raid%'), maxGdg: max('gdg%'), target: 25 }));
