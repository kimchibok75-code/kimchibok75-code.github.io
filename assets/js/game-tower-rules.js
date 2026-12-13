// 🗼 무한의 탑 — 규칙 (화면 · 서버 같이 씀). 2026-12-08 처음 만듦: 지금은 메인 화면(로비)만, 관리자만 들어감
// - Lv.200부터 도전하는 던전. 층마다 '층 유형'이 있고, 시즌마다 유형 배치가 바뀜 (모든 사람이 같은 배치)
// - 층을 깰 때마다 무한의 탑 전용 강화(버프)를 하나 고름. 선택지는 무작위지만 모두에게 같음 (시즌 · 층으로 정해짐)
//   창을 닫거나 끊겨도 다시 들어오면 선택지부터 → 고르기 전엔 다음 층 시작 안 됨 (저장 life.tower.pick, 서버는 아직 TODO)
// - 10F · 20F · 30F · 40F = 레이드 보스 층 (맵 · 패턴은 레이드와 같게 할 예정)
// 새 층 유형 · 새 강화는 아래 표에 한 줄씩 더하면 됨 (모듈형)
import { FIELDS, MONS, RAID_BOSSES, RAID_BOSS, derive, pureFx } from './game-rules.js';

export const TOWER = {
  minLv: 200,                       // 도전 레벨
  admin: true,                      // true = 지금은 관리자만 (다른 사람은 '준비 중')
  start: Date.UTC(2026, 11, 7, 15), // 첫 시즌 시작 = 2026-12-08 00:00 (한국 시간)
  seasonDays: 28,                   // 시즌 길이
  show: 60,                         // 로비에 미리 보여 줄 층 수 (깬 층 + 이만큼)
  raidFloors: [10, 20, 30, 40],     // 레이드 보스 층
  picks: 3,                         // 강화 선택지 수
  // 2026-12-13 사용자: 실제 전투 · 난이도 = Lv.200 중간 유저(보스 초당 피해 약 282만, 기간제 효과 없이)가 15층 근처에서 막힘
  ref: 2.82e6, mid: 15, grow: 1.13, // 층마다 몬스터 체력 · 공격 ×grow, mid층 = ref 기준
  hit: 3.3e5,                       // mid층 일반 몬스터 공격 (방어 무시 pen 적용 뒤 중간 유저 최대 체력의 약 5%)
  pen: .6, intro: 1.6, outro: 1.6, capK: 6,   // 서버 확인: 잡은 체력 합 ≤ 초당 피해 × capK × 싸운 시간
  W: 30, H: 20,                     // 일반 층 맵 크기 (칸)
};

// ───────── 층 유형 (모듈형) ─────────
// w = 시즌 배치 때 뽑힐 무게 (0이면 안 뽑힘) · fixed = 정해진 층에만 · ready = 전투까지 만들어졌는지 (아직 모두 false)
export const TOWER_TYPES = {
  rush:     { n: '몰려오는 몬스터',  i: '🌊', w: 30, ready: true, d: '몬스터가 계속 몰려와요. 정해진 수를 잡으면 클리어' },
  boss1:    { n: '보스 한 마리',      i: '👑', w: 20, ready: true, d: '강한 보스 몬스터 한 마리를 쓰러뜨리면 클리어' },
  rushBoss: { n: '몰이 + 마지막 보스', i: '🌋', w: 20, ready: true, d: '몰려오는 몬스터를 버티면 마지막에 보스가 나와요' },
  boss3:    { n: '보스 셋',            i: '🔱', w: 10, ready: true, d: '보스 몬스터 세 마리가 한꺼번에 나와요' },
  still:    { n: '움직이지 않는 몬스터', i: '🗿', w: 20, ready: true, d: '가만히 서 있는 몬스터를 시간 안에 모두 잡아요' },
  raid:     { n: '레이드 보스',        i: '🐉', w: 0, fixed: 1, ready: true, d: '레이드 보스와 싸워요. 맵 · 패턴은 레이드와 같아요' },
};

// ───────── 무한의 탑 전용 강화 (탑 안에서만, 시즌이 끝나면 사라짐) ─────────
// v = 한 번 고를 때 오르는 값 · g = 등급 (1 보통 · 2 희귀 · 3 영웅) · fx 키는 나중에 탑 전투에서 derive 값에 더함 (TODO)
export const TOWER_GRADES = { 1: { n: '보통', c: '#8a96a8', w: 60 }, 2: { n: '희귀', c: '#3a8ee6', w: 30 }, 3: { n: '영웅', c: '#a45ee6', w: 10 } };
export const TOWER_BUFFS = [
  { id: 'atk',   n: '공격력',       i: '⚔️', fx: 'atkP',  v: { 1: 6,  2: 10, 3: 16 }, u: '%' },
  { id: 'aspd',  n: '공격 속도',    i: '💨', fx: 'aspd',  v: { 1: 4,  2: 7,  3: 11 }, u: '%' },
  { id: 'crit',  n: '치명타 확률',  i: '🎯', fx: 'crit',  v: { 1: 3,  2: 5,  3: 8 },  u: '%p' },
  { id: 'critD', n: '치명타 피해',  i: '💥', fx: 'critD', v: { 1: 10, 2: 18, 3: 28 }, u: '%' },
  { id: 'boss',  n: '보스 피해',    i: '👹', fx: 'bossP', v: { 1: 8,  2: 14, 3: 22 }, u: '%' },
  { id: 'hp',    n: '최대 체력',    i: '❤️', fx: 'hpP',   v: { 1: 8,  2: 14, 3: 22 }, u: '%' },
  { id: 'def',   n: '방어',         i: '🛡️', fx: 'defP', v: { 1: 6,  2: 10, 3: 16 }, u: '%' },   /* 2026-12-13 받는 피해 감소 대신 방어 % (전투 계산에 있는 값) */
  { id: 'spd',   n: '이동 속도',    i: '👟', fx: 'spdP',  v: { 1: 5,  2: 8,  3: 12 }, u: '%' },
  { id: 'cdr',   n: '스킬 쿨타임',  i: '⏳', fx: 'cdr',   v: { 1: 3,  2: 5,  3: 8 },  u: '% 줄임' },
  { id: 'regen', n: '초당 회복',    i: '💚', fx: 'regen', v: { 1: .3, 2: .5, 3: .8 }, u: '%p' },
];
export const TOWER_BUFF_BY = Object.fromEntries(TOWER_BUFFS.map(b => [b.id, b]));
export const towerBuffTxt = (id, g) => { const b = TOWER_BUFF_BY[id]; return b ? `${b.n} +${b.v[g]}${b.u}` : ''; };

// ───────── 정해진 무작위 (시즌 · 층 → 모두에게 같은 값) ─────────
function hash(...a) { let h = 2166136261; for (const s of a.join('|')) { h ^= s.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let t = seed >>> 0; return () => { t = (t + 0x6D2B79F5) >>> 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; }
const pickW = (r, list, w) => { let s = 0; for (const x of list) s += w(x); let v = r() * s; for (const x of list) { v -= w(x); if (v < 0) return x; } return list[list.length - 1]; };

// 시즌 번호 (1부터) · 시즌 끝 시각
export const towerSeason = t => Math.max(1, Math.floor((t - TOWER.start) / (TOWER.seasonDays * 864e5)) + 1);
export const towerSeasonEnd = s => TOWER.start + s * TOWER.seasonDays * 864e5;

// 층 정보: { n, type, raid, field, mons: [몬스터 종류], boss, reward: [{k, n}] }
// 몬스터는 Lv.85 위 사냥터(FIELDS 뒤쪽 TOWER_FIELDS)에서. 층이 오를수록 뒤 사냥터가 잘 나옴 (탑 전용 몬스터가 생기면 바꿈)
const BOSS_K = f => f.boss.k;
// ───────── 2026-12-13 층 유형별 전투 숫자 ─────────
// sec = 중간 유저가 mid층에서 그 층 몬스터 체력 합을 녹이는 데 걸리는 초 (몬스터는 광역으로 더 빨리, 보스는 보스 피해가 붙음) · dur = 제한 시간
//   goal = 잡아야 하는 일반 몬스터 수 · alive = 한꺼번에 있는 최대 수 · boss = 보스 몫(초) · bossN = 보스 수 · still = 움직이지 않음
export const TOWER_PLAN = {
  rush:     { dur: 90, goal: 60, alive: 24, sec: 62 },
  boss1:    { dur: 90, sec: 0, boss: 70, bossN: 1 },
  rushBoss: { dur: 90, goal: 35, alive: 20, sec: 32, boss: 40, bossN: 1 },
  boss3:    { dur: 90, sec: 0, boss: 72, bossN: 3 },
  still:    { dur: 60, goal: 28, alive: 28, sec: 50, still: 1 },
  raid:     { dur: 150, sec: 0, boss: 105, bossN: 1 },
};
export const towerScale = n => TOWER.grow ** (n - TOWER.mid);
// 층 하나의 전투 정보 (화면 · 서버 같은 값): { type, dur, goal, alive, still, mob: {hp, atk}, boss: {k, n, hp, atk} | null, total = 체력 합 }
export function towerSpec(season, n) {
  const f = towerFloor(season, n), P = TOWER_PLAN[f.type] || TOWER_PLAN.rush, k = towerScale(n), R = TOWER.ref;
  const goal = P.goal || 0, mobHp = goal ? Math.max(1, Math.round(R * P.sec * k / goal)) : 0;
  const bossN = P.bossN || 0, bossHp = bossN ? Math.max(1, Math.round(R * P.boss * k / bossN)) : 0;
  const atk = Math.max(1, Math.round(TOWER.hit * k));
  return { ...f, dur: P.dur, goal, alive: P.alive || 0, still: !!P.still,
    mob: goal ? { hp: mobHp, atk } : null,
    boss: bossN ? { k: f.raid || f.boss, n: bossN, hp: bossHp, atk: atk * 3 } : null,
    total: goal * mobHp + bossN * bossHp };
}
// 탑 안 전투 능력치: 기간제 효과 없이 (황금 던전 · 레이드와 같음) + 탑 강화. 스킬 쿨타임 줄임(cdr)은 스킬 쿨타임에 곱함
export function towerDerive(c, st) {
  const fx = { ...pureFx(c) }, tf = towerFx(st || {});
  for (const [k, v] of Object.entries(tf)) if (k !== 'cdr') fx[k] = (fx[k] || 0) + v;
  const D = derive(c, { fx, nb: false });
  D.skills = D.skills.filter(q => q.s.k !== 'buff' && q.s.k !== 'awake');
  if (tf.cdr) { const m = Math.max(.3, 1 - tf.cdr / 100); D.skills = D.skills.map(q => ({ ...q, p: { ...q.p, cd: q.p.cd * m } })); }
  return D;
}
// 2026-12-13 사용자: 보상은 천천히 정함 → 임시 보상 (처음 깰 때 한 번): 골드 · 5층마다 장비 파편 · 레이드 층 화려한 옵션 변경권
export const towerRew = n => ({ gold: 3e6 * n, shard: n % 5 ? 0 : 20000 * (n / 5), rs3: TOWER.raidFloors.includes(n) ? 1 : 0 });

const TOWER_FIELDS = FIELDS.filter(f => f.min >= 85);
export const towerMonName = k => MONS[k]?.n || FIELDS.find(f => f.boss.k === k)?.boss.n || k;
export function towerFloor(season, n) {
  const r = rng(hash('tw', season, n)), raidI = TOWER.raidFloors.indexOf(n);
  const L = TOWER_FIELDS.length, f = TOWER_FIELDS[Math.min(L - 1, Math.floor(r() * L * .5 + Math.min(1, n / 40) * L * .5))];
  let type;
  if (raidI >= 0) type = 'raid';
  else { const pool = Object.keys(TOWER_TYPES).filter(k => TOWER_TYPES[k].w > 0 && !TOWER_TYPES[k].fixed); type = pickW(r, pool, k => TOWER_TYPES[k].w); }
  const raidBoss = raidI >= 0 ? RAID_BOSSES[(raidI + season - 1) % RAID_BOSSES.length] : null;   // 2026-12-13 혼자 레이드는 패턴을 화면이 만드는 세 보스만 (거울 마녀는 서버가 패턴을 정해서 혼자는 안 됨)
  const hasBoss = type === 'boss1' || type === 'rushBoss' || type === 'boss3';
  const mons = type === 'boss1' || type === 'boss3' || type === 'raid' ? [] : [...f.mons];
  // 보상 (임시 — 값은 나중에 정함): 매 층 골드 · 5층마다 장비 파편 · 레이드 층 화려한 옵션 변경권
  const reward = [{ k: 'gold', n: 1 }];
  if (n % 5 === 0) reward.push({ k: 'shard', n: 1 });
  if (raidI >= 0) reward.push({ k: 'rs3', n: 1 });
  return { n, type, raid: raidBoss, field: f.id, mons, boss: hasBoss ? BOSS_K(f) : null, reward };
}

// 강화 선택지: 시즌 · 층으로 정해짐 → 모두 같음. 같은 강화는 한 번에 하나만
export function towerPicks(season, floor) {
  const r = rng(hash('twp', season, floor)), out = [], left = [...TOWER_BUFFS];
  for (let i = 0; i < TOWER.picks && left.length; i++) {
    const b = left.splice(Math.floor(r() * left.length), 1)[0];
    const g = +pickW(r, Object.keys(TOWER_GRADES), k => TOWER_GRADES[k].w);
    out.push({ id: b.id, g });
  }
  return out;
}

// 저장 형태 (서버 TODO): life.tower = { s 시즌, f 깬 층, pick 고를 차례인 층(0 = 없음), b: [[강화 id, 등급]…] }
export function towerFix(st, now) {
  const s = towerSeason(now);
  if (!st || st.s !== s) return { s, f: 0, pick: 0, b: [] };
  return { s, f: st.f | 0, pick: st.pick | 0, b: Array.isArray(st.b) ? st.b : [] };
}
export const towerNext = st => (st.f | 0) + 1;            // 다음 도전 층
export const towerCanStart = st => !st.pick;               // 강화를 다 골라야 다음 층
// 고른 강화 합 → { fx 키: 값 } (탑 전투에서 쓸 것, TODO)
export function towerFx(st) {
  const fx = {};
  for (const [id, g] of st.b || []) { const b = TOWER_BUFF_BY[id]; if (b) fx[b.fx] = (fx[b.fx] || 0) + b.v[g]; }
  return fx;
}
