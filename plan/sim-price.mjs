// 생활 가격 단계별 검토 (2026-11-25 사용자: 150레벨 넘으면 시간당 천만~억대를 버는데 생활 기준 가치가 너무 싼지)
// node plan/sim-price.mjs [시간=0.5] → 레벨별 시간당 골드(사냥 서버 계산 · 레이드 공식 · 생활 화면 보호기) + 생활 물건 값이 그 몇 분어치인지
import { LIFE_DATA } from '../assets/js/game-life-data.js';
const G = await import('../assets/js/game-rules.js'), H = await import('../game-worker/src/hunt.js'), C = await import('../assets/js/game-craft.js'), LF = await import('../assets/js/game-life.js');
const { newCharacter, derive, FIELDS, SKILLS, SK_NEED, totalPoints, makeItem, raidGold, saverLife } = G;
const HOURS = +(process.argv[2] || .5), JOB = { sword: 'paladin', bow: 'wildhunter', staff: 'warlock' };
function make(L, cls = 'staff') {
  const c = newCharacter(); c.cls = cls; c.lv = L; c.exp = 0; c.str = c.dex = c.int = c.luk = 5; c[{ sword: 'str', bow: 'dex', staff: 'int' }[cls]] += totalPoints(L);
  const g = L >= 200 ? 'myth' : L >= 150 ? 'legend' : L >= 100 ? 'epic' : 'rare', enh = L >= 200 ? 20 : L >= 150 ? 17 : L >= 100 ? 14 : 10, sk = L >= 150 ? 10 : L >= 100 ? 9 : 7, st = L >= 150 ? 9 : L >= 100 ? 8 : 6;
  for (const s of ['sword', 'bow', 'staff', 'hat', 'armor', 'shoes']) { c.equip[s] = makeItem(s, st, g, null, []); c.enh[s] = enh; }
  c.life.sk = {}; for (const s of SKILLS) if (s.cls === cls) c.life.sk[s.id] = SK_NEED[sk - 1];
  if (L >= 100) c.life.jc = { job: JOB[cls], sk: { [JOB[cls]]: L >= 120 ? 7 : 3 }, n: 1, at: 0 };
  c.hp = derive(c).maxHp; return c;
}
const fieldOf = L => FIELDS.reduce((a, f, i) => (f.min <= L ? i : a), 0), man = v => (v >= 1e8 ? `${(v / 1e8).toFixed(1)}억` : v >= 1e4 ? `${Math.round(v / 1e4).toLocaleString()}만` : Math.round(v).toLocaleString());
const rows = [];
for (const L of [50, 100, 120, 150, 175, 200]) {
  let gold = 0; for (const cls of ['sword', 'bow', 'staff']) { const c = make(L, cls), fi = fieldOf(L); let at = 1e12; c.pots = { s: 40, l: 20, xl: 10 }; H.startHunt(c, fi, at);
    for (let t = 0; t < HOURS * 3600; t += 30) { at += 30000; const o = H.settle(c, at); gold += o.gold || 0; c.lv = L; if (o.died) { c.hp = derive(c).maxHp; H.startHunt(c, fi, at); } if (t % 600 === 0) c.pots = { s: 40, l: 20, xl: 10 }; } }
  const hunt = gold / 3 / HOURS, raid = raidGold(L, 3) * 2;   // 레이드: 1시간에 2번 · 피해 3위 기준
  const lc = newCharacter(); lc.lv = L; lc.life.farm.hoe = 6; lc.life.fish = { ...(lc.life.fish || {}), rod: 6, bait: 6 }; let life = 0; for (let k = 0; k < 40; k++) life += saverLife(lc, 3600, 'all', ['farm', 'tree', 'rock', 'fish', 'sea']).gold / 40;
  rows.push({ L, hunt, raid, life }); console.log(`Lv.${L} | 사냥 ${man(hunt)}/시간 | 레이드 ${man(raid)}/시간 (2번 · 3위) | 생활 자동(화면 보호기) ${man(life)}/시간`);
}
// 생활 물건 값이 사냥 몇 분어치인지
const per = (v, r) => `${(v / (r.hunt / 60)).toFixed(1)}분`;
const show = [['목재 1', 20], ['특수 판자 1', 5700], ['특수 주괴 1', 22000], ['보스 전리품(도서관) 1', 72000], ['장신구 원가 중간', 68500], ['장신구 원가 최고', 269000], ['장신구 전설 가치 최고', 269000 * 5 * 1.25], ['가구 원가 최고(소파)', 68400], ['장신구 칸 17번째', 60000000]];
console.log('\n물건 | ' + rows.map(r => `Lv.${r.L} 사냥 몇 분어치`).join(' | '));
for (const [n, v] of show) console.log(`${n} (${man(v)}) | ` + rows.map(r => per(v, r)).join(' | '));
if (process.env.OUT) (await import('node:fs')).writeFileSync(process.env.OUT, JSON.stringify({ rows, show }, null, 1));
