// 생활 6단계 전투 시험 (2026-11-25 GPT 3 · 13번): node plan/sim-stage6.mjs [시간=0.5] [반복=4]
//  1) 장신구 칸 6 → 17 (새 상한 배율 0.6 + 0.4 × (N−6)/11): 전설 최고값 · 전설 평균 · 걸작 평균 · 혼합(보통~우수) — 레이드 피해(같은 값) + 상한 대비
//  2) 통합: 없음 / 장신구 17칸 / + 가구(보통 · 전설) / + 요리(특선 정식) — 같은 랜덤 씨앗(반복마다 같은 씨앗을 모든 경우에), 평균 · 표준편차
//     일반 사냥(서버 hunt.js settle: 처치 · 경험치), 레이드(raidDerive) · 황금 던전(gdgDerive) 피해
const G = await import('../assets/js/game-rules.js'), H = await import('../game-worker/src/hunt.js'), HS = await import('../assets/js/game-house.js');
const { newCharacter, derive, FIELDS, SKILLS, SK_NEED, raidDps, raidDerive, gdgDerive, totalPoints, makeItem, ACC_OPT, ACC_SLOTS, accCap, accCapMul } = G;
const HOURS = +(process.argv[2] || .5), RUNS = +(process.argv[3] || 4), JOB = { sword: 'paladin', bow: 'wildhunter', staff: 'warlock' }, MAIN = { sword: 'str', bow: 'dex', staff: 'int' };
const R0 = Math.random; let seed = 1; const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const withSeed = (s, f) => { Math.random = mulberry(s); try { return f(); } finally { Math.random = R0; } };
const BASE6 = Object.entries(ACC_SLOTS).flatMap(([t, [b]]) => Array(b).fill(t)), ADD = [...Array(8).fill('ring'), 'neck', 'brace', 'brace'];
const MIX = ['attack', 'atk_speed', 'crit_dmg', 'crit', 'ultimate', 'boss_dmg', 'hp', 'pdef', 'mdef'];
function build(slots, nOpt, z) { const items = []; slots.forEach((t, i) => { const o = []; for (const k of MIX) { if (o.length >= nOpt) break; o.push({ k, v: Math.round(ACC_OPT[k].max * z * 100) / 100, z }); } items.push({ uuid: 'a' + i, slot: t, data: { o } }); }); return items; }
const accBuyOf = n => { const add = ADD.slice(0, n - 6), b = {}; for (const t of add) b[t] = (b[t] || 0) + 1; return b; };
function make(cls, L, acc, n, furnQ, food) {
  const c = newCharacter(); c.cls = cls; c.lv = L; c.exp = 0; c.str = c.dex = c.int = c.luk = 5; c[MAIN[cls]] += totalPoints(L);
  const g = L >= 200 ? 'myth' : L >= 150 ? 'legend' : 'epic', enh = L >= 200 ? 20 : L >= 150 ? 17 : 14, sk = L >= 150 ? 10 : 9, st = L >= 150 ? 9 : 8;
  for (const s of ['sword', 'bow', 'staff', 'hat', 'armor', 'shoes']) { c.equip[s] = makeItem(s, st, g, null, []); c.enh[s] = enh; }
  c.life.sk = {}; for (const s of SKILLS) if (s.cls === cls) c.life.sk[s.id] = SK_NEED[sk - 1];
  c.life.jc = { job: JOB[cls], sk: { [JOB[cls]]: L >= 120 ? 7 : 3 }, n: 1, at: 0 };
  if (acc) { c._acc = acc; c.life.acc = {}; for (const it of acc) (c.life.acc[it.slot] ||= []).push(it.uuid); c.life.accBuy = accBuyOf(n); }
  if (furnQ) c._furn = HS.FURNS.map((f, i) => ({ uuid: 'f' + i, tpl: f.id, data: { q: furnQ } }));
  if (food) c.life.food = { id: food, until: 4e12 };
  c.hp = derive(c).maxHp; return c;
}
const fieldOf = L => FIELDS.reduce((a, f, i) => (f.min <= L ? i : a), 0);
function hunt(c, L, s) { return withSeed(s, () => { const fi = fieldOf(L); let at = 1e12, kills = 0, exp = 0; c.pots = { s: 40, l: 20, xl: 10 }; H.startHunt(c, fi, at);
  for (let t = 0; t < HOURS * 3600; t += 30) { at += 30000; const o = H.settle(c, at); kills += o.kills; exp += o.exp || 0; c.lv = L; c.exp = 0; if (o.died) { c.hp = derive(c).maxHp; H.startHunt(c, fi, at); } if (t % 600 === 0) c.pots = { s: 40, l: 20, xl: 10 }; }
  return { kills: kills / HOURS, exp: exp / HOURS }; }); }
const ms = a => { const m = a.reduce((x, y) => x + y, 0) / a.length, sd = Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / Math.max(1, a.length - 1)); return [m, sd]; };
const pct = (a, b) => Math.round((a / b - 1) * 1000) / 10;
const OUT = { growth: [], combo: [] };
// 1) 칸 성장 (Lv.150 워록 기준, 레이드 피해 = 같은 값)
for (const [nm, nOpt, z] of [['전설 최고값', 4, 1], ['전설 평균', 4, .5], ['걸작 평균', 3, .5], ['혼합(보통 1 · 우수 2옵션)', 1.5, .5]]) {
  const base = raidDps(raidDerive(make('staff', 150))), row = [];
  for (let n = 6; n <= 17; n++) { const no = nOpt % 1 ? null : nOpt; const acc = no ? build([...BASE6, ...ADD].slice(0, n), no, z) : build([...BASE6, ...ADD].slice(0, n).map((t, i) => t), i => 0, z);
    const accM = no ? acc : [...BASE6, ...ADD].slice(0, n).map((t, i) => ({ uuid: 'a' + i, slot: t, data: { o: MIX.slice(i % 3, i % 3 + (i % 2 ? 2 : 1)).map(k => ({ k, v: Math.round(ACC_OPT[k].max * z * 100) / 100, z })) } }));
    const c = make('staff', 150, accM, n); row.push({ n, mul: accCapMul(n), atkCap: accCap(c, 'attack', n), raid: pct(raidDps(raidDerive(c)), base) }); }
  OUT.growth.push({ nm, row }); console.log(nm, row.map(r => `${r.n}칸 +${r.raid}%`).join(' · '));
}
// 2) 통합 (같은 씨앗)
const CASES = [['없음', 0, null, null], ['장신구 17칸(전설 평균)', 17, null, null], ['장신구 17칸 + 가구 보통', 17, 'normal', null], ['장신구 17칸 + 가구 전설', 17, 'legend', null], ['장신구 + 가구 전설 + 요리(특선 정식)', 17, 'legend', 'food_deluxe'], ['장신구 6칸(기본)', 6, null, null]];
for (const L of [100, 150, 200]) for (const cls of ['sword', 'bow', 'staff']) {
  const res = {}; for (const [nm, n, fq, food] of CASES) { const ks = [], es = []; for (let r = 0; r < RUNS; r++) { const c = make(cls, L, n ? build([...BASE6, ...ADD].slice(0, n), 4, .5) : null, n || 6, fq, food); const h = hunt(c, L, 1000 + r); ks.push(h.kills); es.push(h.exp); }
    const c = make(cls, L, n ? build([...BASE6, ...ADD].slice(0, n), 4, .5) : null, n || 6, fq, food); res[nm] = { k: ms(ks), e: ms(es), dps: raidDps(derive(c)), raid: raidDps(raidDerive(c)), gdg: raidDps(gdgDerive(c)) }; }
  const b = res['없음']; for (const [nm] of CASES) { const r = res[nm], row = { L, job: JOB[cls], case: nm, kills: Math.round(r.k[0]), killsSd: Math.round(r.k[1]), 'kills%': pct(r.k[0], b.k[0]), 'exp%': pct(r.e[0], b.e[0]), 'dps%': pct(r.dps, b.dps), 'raid%': pct(r.raid, b.raid), 'gdg%': pct(r.gdg, b.gdg) }; OUT.combo.push(row); console.log(JSON.stringify(row)); }
}
if (process.env.OUT) (await import('node:fs')).writeFileSync(process.env.OUT, JSON.stringify(OUT, null, 1));
