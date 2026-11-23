// 전직 비교 시험 (2026-11-23, 사용자: 팔라딘 심판의 빛 vs 워록 죽음의 저주가 진짜 다른지)
// node plan/sim-job.mjs [레벨=130] [시간=1] [반복=4] [사냥터 번호=마지막]
//   같은 레벨·같은 장비 단계·같은 스킬 레벨로: 검사(전직 없음) / 팔라딘 / 마법사(전직 없음) / 워록 — 서버 사냥 계산(hunt.js settle)을 그대로 돌림
//   + 화면 전투 느낌: 그 사냥터 몬스터 체력을 한 방에 몇 %씩 깎는지 (심판의 빛 500% × 3 vs 죽음의 저주 50% × 30)
const R = 'file:///C:/Users/bigib/Desktop/%EA%B9%80%EC%B9%98%EB%B3%B5%20%ED%99%88%ED%8E%98%EC%9D%B4%EC%A7%80/';
const G = await import(R + 'assets/js/game-rules.js'), H = await import(R + 'game-worker/src/hunt.js');
const { newCharacter, derive, FIELDS, SKILLS, SK_NEED, totalPoints, makeItem, jobSkDef } = G;
const L = +(process.argv[2] || 130), HOURS = +(process.argv[3] || 1), RUNS = +(process.argv[4] || 4), FI = process.argv[5] != null ? +process.argv[5] : FIELDS.length - 1;
const MAIN = { sword: 'str', bow: 'dex', staff: 'int' };
function make(cls, job) {
  const c = newCharacter(); c.cls = cls; c.lv = L; c.exp = 0; c.life.kwb = 2;
  c.str = c.dex = c.int = c.luk = 5; c[MAIN[cls]] += totalPoints(L);
  for (const s of ['sword', 'bow', 'staff', 'hat', 'armor', 'shoes']) { c.equip[s] = makeItem(s, 6, 'legend'); c.enh[s] = 15; }
  c.life.sk = {}; for (const s of SKILLS) if (s.cls === cls) c.life.sk[s.id] = SK_NEED[9 - 1];
  if (job) c.life.jc = { job, sk: { [job]: 3 }, n: 1 };
  c.potAt = 40; c.hp = derive(c).maxHp; return c;
}
function run(cls, job) {
  const c = make(cls, job); let at = 1e12, exp = 0, kills = 0, gold = 0, deaths = 0;
  const fill = () => { c.pots = { s: 40, l: 20, xl: 10 }; }; fill(); H.startHunt(c, FI, at);
  for (let t = 0; t < HOURS * 3600; t += 30) {
    at += 30000; const o = H.settle(c, at); exp += o.exp || 0; kills += o.kills; gold += o.gold || 0;
    c.lv = L; c.exp = 0; if (o.died) { deaths++; c.hp = derive(c).maxHp; H.startHunt(c, FI, at); } if (t % 600 === 0) fill();
  }
  return { exp: exp / HOURS, kills: kills / HOURS, gold: gold / HOURS, deaths };
}
const rows = [['검사 (전직 없음)', 'sword', ''], ['팔라딘', 'sword', 'paladin'], ['궁수 (전직 없음)', 'bow', ''], ['와일드헌터', 'bow', 'wildhunter'], ['마법사 (전직 없음)', 'staff', ''], ['워록', 'staff', 'warlock']];
const res = {};
for (const [n, cls, job] of rows) { const rs = Array.from({ length: RUNS }, () => run(cls, job)), av = k => Math.round(rs.reduce((a, r) => a + r[k], 0) / RUNS); res[n] = { kills: av('kills'), exp: av('exp'), gold: av('gold'), deaths: rs.map(r => r.deaths).join('/') }; }
const F = FIELDS[FI]; console.log(`Lv.${L} · ${F.n} · ${HOURS}시간 × ${RUNS}번 평균 (장비 6단계 전설 +15, 스킬 Lv.9)`);
for (const [n] of rows) { const r = res[n]; console.log(`${n.padEnd(12)} 처치 ${String(r.kills).padStart(5)}  경험치 ${r.exp.toLocaleString().padStart(12)}  골드 ${r.gold.toLocaleString().padStart(10)}  쓰러짐 ${r.deaths}`); }
const up = (a, b) => `${((res[b].kills / res[a].kills - 1) * 100).toFixed(1)}%`;
console.log(`전직으로 늘어난 처치: 팔라딘 ${up('검사 (전직 없음)', '팔라딘')} · 와일드헌터 ${up('궁수 (전직 없음)', '와일드헌터')} · 워록 ${up('마법사 (전직 없음)', '워록')}`);
// 화면 전투 느낌: 한 방이 그 사냥터 일반 몬스터 체력의 몇 %인지 (치명타 빼고 평균)
const mons = F.mons.map(k => G.MONS?.[k] || null).filter(Boolean);
const hp = mons.length ? Math.round(mons.reduce((a, m) => a + m.hp, 0) / mons.length) : null;
for (const [n, cls, job] of rows.filter(r => r[2])) { const D = derive(make(cls, job)), s = jobSkDef(job, 1), per = D.hit * s.m / s.hits;
  console.log(`${n}: 한 방 ${Math.round(per).toLocaleString()} (${Math.round(s.m / s.hits * 100)}%) × ${s.hits}번` + (hp ? ` → 몬스터 평균 체력 ${hp.toLocaleString()}의 ${Math.round(per / hp * 100)}% · 한 마리 잡는 데 ${Math.ceil(hp / per)}방(${(Math.ceil(hp / per) * s.dur / s.hits).toFixed(1)}초)` : '')); }
