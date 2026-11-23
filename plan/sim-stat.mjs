// 주 능력치 의존도 시험 (2026-11-23): 같은 레벨·장비로 능력치 분배만 바꿔 초당 피해(raidDps)와 사냥 처치 수 비교
// node plan/sim-stat.mjs <레벨> <장비 단계> <등급> <강화> <반복> [사냥 시간]
//   DOPE=1: 스킨·레이드 스킨·도감·칭호·장비 옵션 등 풀 도핑 (실제 고렙 유저에 가까움)
//   PATCH=파일.mjs: 시험할 바꾼 공식 (game-rules 값을 덮어씀)
const R = 'file:///C:/Users/bigib/Desktop/%EA%B9%80%EC%B9%98%EB%B3%B5%20%ED%99%88%ED%8E%98%EC%9D%B4%EC%A7%80/';
const G = await import(R + 'assets/js/game-rules.js');
const H = await import(R + 'game-worker/src/hunt.js');
const { newCharacter, derive, FIELDS, SKILLS, SK_NEED, raidDps, totalPoints, makeItem, rollOpts, HATS, EYE_SKINS, SUITS, WSKINS, wskKey, RAID_BOSS, raidSet, RSK, TITLES, FISH_LIST, CROP_LIST, VILLAGE, worldFx } = G;
const [L, ST, GR, EN, RUNS, HRS] = [+(process.argv[2] || 100), +(process.argv[3] || 9), process.argv[4] || 'legend', +(process.argv[5] || 17), +(process.argv[6] || 3), +(process.argv[7] || .5)];
const DOPE = +(process.env.DOPE || 0), NAKED = !!process.env.NAKED;   // NAKED = 맨몸 (장비·스킬·스킨 없음)
const FI = process.env.FI != null ? +process.env.FI : FIELDS.reduce((b, f, i) => (f.min <= L ? i : b), 0);   // 그 레벨이 갈 수 있는 가장 높은 사냥터
const MAIN = { sword: 'str', bow: 'dex', staff: 'int' };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function base(cls) {
  const c = newCharacter(); c.cls = cls; c.lv = L; c.exp = 0;
  seed = 7; const orr = Math.random; Math.random = rnd;   // 빌드마다 같은 장비 옵션
  if (!NAKED) for (const s of ['sword', 'bow', 'staff', 'hat', 'armor', 'shoes']) { c.equip[s] = makeItem(s, ST, GR, null, DOPE ? rollOpts(s, ST, GR) : []); c.enh[s] = EN; }
  Math.random = orr;
  if (DOPE) {
    const raidKeys = Object.values(RAID_BOSS).flatMap(b => raidSet(b.set));
    c.hats = [...new Set([...HATS.map(h => h.id), ...EYE_SKINS.map(e => 'eye:' + e.id), ...SUITS.map(s => 'suit:' + s.id), ...WSKINS.map(wskKey), ...raidKeys])];
    c.life.rsk = Object.fromEntries(raidKeys.map(k => [k, 2 ** (RSK.max - 1)]));
    c.life.titles = TITLES.map(x => x.id);
    for (const f of FISH_LIST) c.life.cnt['fc_' + f.id] = 1;
    for (const x of CROP_LIST) c.life.cnt['cc_' + x.id] = 1;
    c.gfx = worldFx({ lv: VILLAGE.length, live: false }, 0);
  }
  c.life.sk = {}; if (!NAKED) for (const s of SKILLS) if (s.cls === cls) c.life.sk[s.id] = SK_NEED[9];
  return c;
}
function build(cls, kind) {
  const c = base(cls), P = totalPoints(L), m = MAIN[cls]; c.str = c.dex = c.int = c.luk = 5;
  if (kind === 'main') c[m] += P;
  else if (kind === 'luk') c.luk += P;
  else if (kind === 'half') { c[m] += Math.floor(P / 2); c.luk += P - Math.floor(P / 2); }
  else if (kind === 'cap') {   // 치명 상한까지만 운, 나머지 주 능력치
    c[m] += P; const need = Math.max(0, Math.ceil((G.CRIT_MAX - derive(c).critRaw) / .25)); const n = Math.min(P, need); c[m] -= n; c.luk += n;
  }
  else if (kind === 'off') { const o = cls === 'sword' ? 'dex' : 'str'; c[o] += P; }   // 엉뚱한 능력치 (주 능력치 0)
  c.potAt = 40; c.hp = derive(c).maxHp; return c;
}
function hunt(c) {
  const fi = FI; let at = 1e12, kills = 0, deaths = 0;
  const fill = () => { c.pots = { s: 99, l: 99, xl: 99 }; }; fill(); H.startHunt(c, fi, at);
  for (let t = 0; t < HRS * 3600; t += 30) { at += 30000; const o = H.settle(c, at); kills += o.kills; c.lv = L; c.exp = 0; if (o.died) { deaths++; c.hp = derive(c).maxHp; H.startHunt(c, fi, at); } if (t % 300 === 0) fill(); }
  return { kills: kills / HRS, deaths };
}
const KINDS = process.env.ONLY_MAIN ? ['main'] : ['main', 'cap', 'half', 'luk', 'off'], out = {};
for (const cls of ['sword', 'bow', 'staff']) {
  out[cls] = {};
  for (const k of KINDS) {
    const D = derive(build(cls, k)), rs = Array.from({ length: RUNS }, () => hunt(build(cls, k)));
    out[cls][k] = { dps: raidDps(D), hit: D.hit, crit: +D.crit.toFixed(1), kills: Math.round(rs.reduce((a, r) => a + r.kills, 0) / RUNS), die: rs.reduce((a, r) => a + r.deaths, 0) };
  }
  const mn = out[cls].main;
  for (const k of KINDS) { out[cls][k].dpsPct = Math.round(out[cls][k].dps / mn.dps * 100); out[cls][k].killPct = Math.round(out[cls][k].kills / mn.kills * 100); }
}
console.log(`Lv.${L} · ${NAKED ? '맨몸' : `장비 ${ST}단계`} ${GR} +${EN} · 도핑 ${DOPE} · 반복 ${RUNS} · 사냥 ${HRS}시간 · 사냥터 ${FIELDS[FI].n}`);
for (const cls of Object.keys(out)) console.log(cls.padEnd(6), `[몰빵 초당 피해 ${out[cls].main.dps.toLocaleString()} · 시간당 처치 ${out[cls].main.kills.toLocaleString()} · 쓰러짐 ${out[cls].main.die}]`);
if (process.env.ONLY_MAIN) process.exit(0);
for (const cls of Object.keys(out)) console.log(cls.padEnd(6), KINDS.map(k => `${k}: 피해 ${out[cls][k].dpsPct}% 처치 ${out[cls][k].killPct}% (치명 ${out[cls][k].crit})`).join(' | '));
