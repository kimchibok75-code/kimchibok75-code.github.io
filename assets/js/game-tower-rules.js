// 🗼 무한의 탑 — 규칙 (화면 · 서버 같이 씀). 2026-12-08 처음 만듦 · 2026-12-13 실제 전투 · 2026-12-20 전면 설계 (총 책임 = 클로드, 사용자 위임)
// - Lv.200부터. 매주 일요일 0시(한국 시간) 초기화 = 한 주가 한 시즌. 1F ~ 40F (40F가 꼭대기)
// - 층을 깰 때마다 '강화 카드' 3장 중 하나를 고름 (탑 안에서만, 그 주 동안만). 선택지는 주 · 층으로 정해져 모두 같음
//   주에 3번 '다시 뽑기' (그 층 선택지만 새로, 이것도 모두 같은 순서)
// - 10F · 20F · 30F · 40F = 레이드 보스 층 / 5F · 15F · 25F · 35F = 엘리트 층(보스 셋) / 6F부터 층 특성(광폭 · 철갑 …) 하나, 26F부터 둘
// - 난이도 = 실제 랭커 데이터(2026-12-20 운영 DB 읽기)로 맞춤: 1위(탑 전투력 391만)가 카드를 잘 고르면 30F 근처에서 막힘,
//   Lv.200 중간(242만)은 25F 근처, 하위(144만)는 18F 근처
// - 보상 = 그 주에 처음 깬 층마다 (매주 다시 받음). 30F = 탑 칭호 선택권
// 새 층 유형 · 새 특성 · 새 카드는 아래 표에 한 줄씩 더하면 됨 (모듈형)
import { FIELDS, MONS, RAID_BOSSES, RAID_BOSS, TITLES, derive, towerPureFx, petOf, petFull, petAbVal, petLv, petBuf, petCycle, PET_AB } from './game-rules.js';

export const TOWER = {
  minLv: 200,                       // 도전 레벨
  admin: true,                      // true = 관리자만 (2026-12-20 사용자: 아직 공개 안 함, 공사중 표지판 유지)
  start: Date.UTC(2026, 11, 19, 15),// 첫 주 시작 = 2026-12-20(일) 00:00 한국 시간
  seasonDays: 7,                    // 1주마다 초기화
  maxF: 40,                         // 꼭대기 층
  raidFloors: [10, 20, 30, 40],     // 레이드 보스 층
  eliteFloors: [5, 15, 25, 35],     // 엘리트 층 (보스 셋)
  picks: 3,                         // 카드 선택지 수
  rerolls: 3,                       // 주마다 다시 뽑기
  // 난이도: need(n) = 그 층을 겨우 깨는 '탑 전투력'(카드 포함 raidDps). 층마다 ×grow
  need30: 9.0e6, grow: 1.12,   // 2026-12-20 시뮬(주 6개, 음식 효과 뺀 뒤): 1위 29~32F · Lv.200 중간 25F · 하위 14~19F
  hit: 3.3e5, hitAt: 25, hitGrow: 1.07,   // 일반 몬스터 공격 (방어 무시 pen 뒤 Lv.200 중간 유저 최대 체력의 약 5%가 25F)
  pen: .6, intro: 1.6, outro: 1.6, capK: 6,   // 서버 확인: 잡은 체력 합 ≤ 초당 피해 × capK × 싸운 시간
  W: 30, H: 20,                     // 일반 층 맵 크기 (칸)
  cdrMax: 40,                       // 스킬 쿨타임 줄임 최대 %
};
export const TOWER_FLOORS = Array.from({ length: TOWER.maxF }, (_, i) => i + 1);

// ───────── 층 유형 (모듈형) ─────────
export const TOWER_TYPES = {
  rush:     { n: '몰려오는 몬스터',   s: '몰이', i: '🌊', w: 40, ready: true, d: '몬스터가 계속 몰려와요. 정해진 수를 잡으면 클리어' },
  boss1:    { n: '보스 한 마리',       s: '보스', i: '👑', w: 30, ready: true, d: '강한 보스 몬스터 한 마리를 쓰러뜨리면 클리어' },
  rushBoss: { n: '몰이 + 마지막 보스', s: '몰이+보스', i: '🌋', w: 30, ready: true, d: '몰려오는 몬스터를 잡으면 마지막에 보스가 나와요' },
  boss3:    { n: '엘리트 보스 셋',     s: '엘리트', i: '🔱', w: 0, fixed: 1, ready: true, d: '보스 몬스터 세 마리가 한꺼번에 나와요' },
  raid:     { n: '레이드 보스',        s: '레이드', i: '🐉', w: 0, fixed: 1, ready: true, d: '레이드 보스와 혼자 싸워요. 맵 · 패턴은 레이드와 같아요' },
};

// ───────── 층 특성 (6F부터 하나, 26F부터 둘) ─────────
// 전투 숫자만 바꿈 → 화면 · 서버가 같은 값. hp = 몬스터 체력 ×, atk = 공격 ×, dur = 제한 시간 ×, durAdd = 초 더함,
//   goal = 잡을 수 ×(마리당 체력은 반대로 → 총 체력 같음), alive = 한꺼번에 더 많이, spd = 몬스터 이동 ×, size = 몬스터 크기 ×
// 2026-12-20 사용자: 탑 안에서는 체력 물약을 아예 못 씀 (들어갈 때 체력 · 스킬 쿨타임은 가득) · '가만히 있는 몬스터' 층 없앰
//   only = 이 층 유형에서만 (없으면 모두)
export const TOWER_AFFIX = {
  fury:  { n: '광폭',      i: '😡', c: '#d9483b', d: '몬스터 공격력 ×1.5', atk: 1.5 },
  iron:  { n: '철갑',      i: '🛡️', c: '#7d8aa0', d: '몬스터 체력 ×1.25 · 제한 시간 +15초', hp: 1.25, durAdd: 15 },
  haste: { n: '시간 압박', i: '⏱️', c: '#e09a20', d: '제한 시간 ×0.75 · 몬스터 체력 ×0.85', dur: .75, hp: .85 },
  swift: { n: '신속',      i: '💨', c: '#2f9bb3', d: '몬스터 이동 속도 ×1.6', spd: 1.6, only: ['rush', 'rushBoss', 'boss1'] },
  horde: { n: '대군',      i: '👥', c: '#5f9a3a', d: '몬스터 수 ×1.6 (한 마리는 약하게)', goal: 1.6, alive: 10, only: ['rush', 'rushBoss'] },
  giant: { n: '거인',      i: '🗻', c: '#8c5e32', d: '몬스터 수 절반 · 크고 단단하게', goal: .5, size: 1.45, only: ['rush', 'rushBoss'] },
};
export const TOWER_AFFIX_W = { fury: 20, iron: 18, haste: 14, swift: 14, horde: 14, giant: 12 };

// ───────── 강화 카드 (탑 안에서만, 그 주 동안만) ─────────
// 등급 1 보통 · 2 희귀 · 3 영웅 · 4 전설. 높은 층일수록 좋은 등급이 잘 나옴 (towerGradeW)
// fx = [[derive fx 키, [등급1, 2, 3, 4 값]]…] (둘 이상이면 복합 카드) · cdr은 스킬 쿨타임 줄임 (최대 TOWER.cdrMax%)
// 2026-12-20 랭커 데이터: 치명타 확률은 27/31명이 이미 상한(70%)이라 뺌 → 치명타 피해 · 보스 피해 · 쿨타임이 강함, 공격력은 이미 많이 가져서 약함 → 값을 키움
export const TOWER_GRADES = { 1: { n: '보통', c: '#8a96a8' }, 2: { n: '희귀', c: '#3a8ee6' }, 3: { n: '영웅', c: '#a45ee6' }, 4: { n: '전설', c: '#e8a21b' } };
export const TOWER_BUFFS = [
  { id: 'atk',   n: '공격력',      i: '⚔️', fx: [['atkP',  [10, 16, 24, 36]]], u: '%' },
  { id: 'aspd',  n: '공격 속도',   i: '💨', fx: [['aspd',  [4, 7, 11, 16]]], u: '%' },
  { id: 'critD', n: '치명타 피해', i: '💥', fx: [['critD', [8, 14, 22, 32]]], u: '%' },
  { id: 'boss',  n: '보스 피해',   i: '👹', fx: [['bossP', [8, 13, 20, 30]]], u: '%' },
  { id: 'cdr',   n: '스킬 쿨타임', i: '⏳', fx: [['cdr',   [3, 5, 8, 12]]], u: '% 줄임' },
  { id: 'hp',    n: '최대 체력',   i: '❤️', fx: [['hpP',   [10, 16, 25, 36]]], u: '%' },
  { id: 'def',   n: '방어',        i: '🛡️', fx: [['defP',  [8, 13, 20, 30]]], u: '%' },
  { id: 'regen', n: '초당 회복',   i: '💚', fx: [['regen', [.3, .5, .8, 1.2]]], u: '%p' },
  { id: 'steal', n: '흡혈',        i: '🩸', fx: [['steal', [.4, .7, 1.1, 1.6]]], u: '%' },
  { id: 'spd',   n: '이동 속도',   i: '👟', fx: [['spdP',  [6, 10, 15, 22]]], u: '%' },
  // 복합 카드 (조금씩 둘)
  { id: 'duel',  n: '결전',        i: '🔥', fx: [['bossP', [5, 8, 12, 18]], ['critD', [5, 8, 12, 18]]] },
  { id: 'storm', n: '폭풍',        i: '🌪️', fx: [['aspd', [3, 5, 7, 10]], ['atkP', [6, 9, 14, 20]]] },
  { id: 'guard', n: '수호',        i: '🏰', fx: [['hpP', [6, 10, 15, 22]], ['defP', [5, 8, 12, 18]]] },
  { id: 'life',  n: '생명',        i: '🌿', fx: [['regen', [.2, .3, .5, .7]], ['steal', [.2, .4, .6, .9]]] },
];
export const TOWER_BUFF_BY = Object.fromEntries(TOWER_BUFFS.map(b => [b.id, b]));
const FX_N = { atkP: ['공격력', '%'], aspd: ['공격 속도', '%'], critD: ['치명타 피해', '%'], bossP: ['보스 피해', '%'], cdr: ['쿨타임', '% 줄임'], hpP: ['최대 체력', '%'], defP: ['방어', '%'], regen: ['초당 회복', '%p'], steal: ['흡혈', '%'], spdP: ['이동 속도', '%'], goldP: ['골드', '%'], crit: ['치명타 확률', '%p'] };
export const towerFxTxt = (k, v) => { const [n, u] = FX_N[k] || [k, '']; return `${n} +${Math.round(v * 100) / 100}${u}`; };
export const towerBuffTxt = (id, g) => { const b = TOWER_BUFF_BY[id]; return b ? b.fx.map(([k, vs]) => towerFxTxt(k, vs[g - 1])).join(' · ') : ''; };
// 등급 무게: 층이 오를수록 높은 등급이 잘 나옴 (1F 보통 62% · 전설 0% → 30F 보통 32% · 전설 8%)
export const towerGradeW = fl => ({ 1: Math.max(20, 62 - fl), 2: 28, 3: 10 + fl * .4, 4: fl >= 8 ? (fl - 6) / 3 : 0 });

// ───────── 정해진 무작위 (주 · 층 → 모두에게 같은 값) ─────────
function hash(...a) { let h = 2166136261; for (const s of a.join('|')) { h ^= s.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let t = seed >>> 0; return () => { t = (t + 0x6D2B79F5) >>> 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; }
const pickW = (r, list, w) => { let s = 0; for (const x of list) s += w(x); let v = r() * s; for (const x of list) { v -= w(x); if (v < 0) return x; } return list[list.length - 1]; };

// 주(시즌) 번호 (1부터) · 끝나는 시각
export const towerSeason = t => Math.max(1, Math.floor((t - TOWER.start) / (TOWER.seasonDays * 864e5)) + 1);
export const towerSeasonEnd = s => TOWER.start + s * TOWER.seasonDays * 864e5;

// ───────── 층 유형별 전투 숫자 ─────────
// sec = 그 층을 '겨우' 깨는 사람(탑 전투력 = need)이 그 층 몬스터 체력 합을 녹이는 데 걸리는 초 · dur = 제한 시간
//   남는 시간(dur − sec)은 걷기 · 피하기 몫. goal = 잡을 일반 몬스터 수 · alive = 한꺼번에 최대 · boss = 보스 몫(초) · bossN = 보스 수
export const TOWER_PLAN = {
  rush:     { dur: 90, goal: 60, alive: 24, sec: 56 },   // 2026-12-20 실제로 해 보니 마지막 몇 마리 찾아가는 시간이 20초쯤 → 62 → 56
  boss1:    { dur: 90, sec: 0, boss: 70, bossN: 1 },
  rushBoss: { dur: 90, goal: 35, alive: 20, sec: 32, boss: 38, bossN: 1 },
  boss3:    { dur: 90, sec: 0, boss: 72, bossN: 3 },
  raid:     { dur: 150, sec: 0, boss: 105, bossN: 1 },
};
export const towerNeed = n => TOWER.need30 * TOWER.grow ** (n - 30);   // 그 층을 겨우 깨는 탑 전투력
export const towerScale = n => towerNeed(n) / towerNeed(25);           // (예전 이름) 25F = 1
// 층 하나의 전투 정보 (화면 · 서버 같은 값): { …towerFloor, dur, goal, alive, still, spd, size, noPot, mob: {hp, atk}, boss: {k, n, hp, atk} | null, total = 체력 합 }
export function towerSpec(season, n) {
  const f = towerFloor(season, n), P = TOWER_PLAN[f.type] || TOWER_PLAN.rush, need = towerNeed(n);
  const A = f.affix.map(k => TOWER_AFFIX[k]).filter(Boolean), mul = k => A.reduce((m, a) => m * (a[k] ?? 1), 1);
  const goal = P.goal ? Math.max(4, Math.round(P.goal * mul('goal'))) : 0, hpK = mul('hp');
  const mobHp = goal ? Math.max(1, Math.round(need * P.sec * hpK / goal)) : 0;
  const bossN = P.bossN || 0, bossHp = bossN ? Math.max(1, Math.round(need * P.boss * hpK / bossN)) : 0;
  const atk = Math.max(1, Math.round(TOWER.hit * TOWER.hitGrow ** (n - TOWER.hitAt) * mul('atk')));
  const dur = Math.round(P.dur * mul('dur') + A.reduce((s, a) => s + (a.durAdd || 0), 0));
  return { ...f, dur, goal, alive: P.alive ? P.alive + A.reduce((s, a) => s + (a.alive || 0), 0) : 0, still: !!P.still,
    spd: mul('spd'), size: mul('size'), noPot: true,
    mob: goal ? { hp: mobHp, atk } : null,
    boss: bossN ? { k: f.raid || f.boss, n: bossN, hp: bossHp, atk: atk * 3 } : null,
    total: goal * mobHp + bossN * bossHp };
}
// 탑 안 전투 능력치: 기간제 효과 · 음식(요리 · 미식 스펙) 없이 + 탑 카드 (+ 펫 능력이 켜진 동안). 스킬 쿨타임 줄임(cdr)은 스킬 쿨타임에 곱함
// pet = towerPet()가 켜졌다고 한 때만 true
export function towerDerive(c, st, pet) {
  const fx = { ...towerPureFx(c) }, tf = towerFx(st || {});
  for (const [k, v] of Object.entries(tf)) if (k !== 'cdr') fx[k] = (fx[k] || 0) + v;
  if (pet) for (const [k, v] of Object.entries(towerPetFx(c))) fx[k] = (fx[k] || 0) + v;
  const D = derive(c, { fx, nb: false });
  D.skills = D.skills.filter(q => q.s.k !== 'buff' && q.s.k !== 'awake');
  if (tf.cdr) { const m = 1 - Math.min(TOWER.cdrMax, tf.cdr) / 100; D.skills = D.skills.map(q => ({ ...q, p: { ...q.p, cd: q.p.cd * m } })); }
  return D;
}
// 2026-12-20 사용자: 🐾 펫 능력 = 들어갈 때 포만감이 남아 있으면 바로 켜짐 → 탑 안에서는 들어간 때부터 따로 (켜짐 dur초 → 쉼 cd초 되풀이), 나오면 마을 주기 그대로
export function towerPetFx(c, at = Date.now()) {
  const p = petOf(c), fx = {}; if (!p?.cur || !p.ab || !PET_AB[p.ab]) return fx;
  const v = petAbVal(p.ab, petLv(p), petBuf(p, 'up', at)); for (const k of PET_AB[p.ab].fx) fx[k] = v; return fx;
}
export function towerPet(c, at = Date.now()) {   // 들어갈 때 한 번: { ok, dur, cd, always, n: 능력 이름 } (ok = 펫 · 능력 · 포만감이 있음)
  const p = petOf(c); if (!p?.cur || !p.ab || !PET_AB[p.ab] || petFull(p, at) <= 0) return { ok: false };
  const { dur, cd } = petCycle(p, at); return { ok: true, dur, cd, always: petBuf(p, 'always', at) || petLv(p) >= 100, n: PET_AB[p.ab].n, i: PET_AB[p.ab].i };
}
export const towerPetOn = (P, sec) => !!P?.ok && (P.always || ((sec % (P.dur + P.cd)) + P.dur + P.cd) % (P.dur + P.cd) < P.dur);   // 들어간 뒤 sec초에 켜져 있나

// ───────── 보상 (그 주에 처음 깬 층마다, 매주 다시) ─────────
// 2026-12-20 랭커 사냥 기록(life.hgr, 기간제 효과 뺀 값)으로 정함 → TOWER_REW 표 (game-tower-rules가 정본, 화면 · 서버 같이)
//   gold = 골드 · shard = 장비 파편 · rs1/rs2/rs3 = 옵션 변경권 · gdg = 황금 던전 티켓 · gus = 등급 업 주문서 · bgc = 이벤트 코인 · tk = 탑 칭호 선택권
// 2026-12-20 사용자: 보상이 너무 약함 → 1F 5,000만부터 천천히 (층마다 +5%p): 10F 7,250만 · 20F 9,750만 · 30F 1.2억 · 40F 1.5억
export const TOWER_REW_GOLD = n => Math.round(5e7 * (1 + (n - 1) * .05) / 1e6) * 1e6;
// x2e · x2g = 경험치 · 골드 +100% 쿠폰 1시간 · rtk = 고급 자원 선택권 (모두 가방 → 소모품에서 사용)
export const TOWER_REW_MILE = {
  5:  { shard: 30000, rs1: 1, x2e: 1 },
  10: { shard: 60000, rs1: 1, rtk: 1, bgc: 10 },
  15: { shard: 90000, gdg: 2, x2g: 1 },
  20: { shard: 120000, rs2: 1, rtk: 1, x2e: 1 },
  25: { shard: 160000, rs1: 2, gdg: 3, x2g: 1 },
  30: { shard: 200000, rs3: 1, rtk: 2, tk: 1 },
  35: { shard: 300000, gus: 1, x2e: 1, x2g: 1 },
  40: { shard: 400000, rs3: 1, rtk: 2, bgc: 30 },
};
export const towerRew = n => ({ gold: TOWER_REW_GOLD(n), ...(TOWER_REW_MILE[n] || {}) });
// 탑 보상 소모품 (life.twi = { x2e, x2g, rtk } 개수) → 가방 소모품에서 /api/tower/use
export const TOWER_ITEMS = {
  x2e: { n: '경험치 +100% 쿠폰', img: 'ev-cexp2', d: '1시간 동안 전체 경험치 +100% (+50% 쿠폰과 따로)', cpn: 'exp2', min: 60 },
  x2g: { n: '골드 +100% 쿠폰', img: 'ev-cgold2', d: '1시간 동안 골드 +100% (+50% 쿠폰과 따로)', cpn: 'gold2', min: 60 },
  c1e: { n: '경험치 +50% 쿠폰', img: 'ev-cexp', d: '30분 동안 전체 경험치 +50% (+100% 쿠폰과 따로)', cpn: 'exp', min: 30 },   // 2026-12-24 이벤트 상점에서 사면 가방으로
  c1g: { n: '골드 +50% 쿠폰', img: 'ev-cgold', d: '30분 동안 골드 +50% (+100% 쿠폰과 따로)', cpn: 'gold', min: 30 },
  rtk: { n: '고급 자원 선택권', img: 'tw-rtk', d: '고급 자원 하나를 골라 한 묶음 받아요' },
};
// 고급 자원 선택권
// 개수는 표로 고정 (화면 · 서버가 같은 값) = 게임 안 재료 가치(경제 단계 적용 값)로 약 2,000만어치
export const TOWER_RTK_N = { diamond: 2, ruby: 30, sapphire: 30, emerald: 30, mithril: 30, gold_wood: 22, amethyst: 45, amber: 60, pearl: 320, gold_ore: 360, magic_wood: 450, quartz: 550, silver: 900 };
export const TOWER_RTK = Object.keys(TOWER_RTK_N);
export const towerRtkN = id => TOWER_RTK_N[id] || 0;
export const TOWER_REW_N = { gold: ['ev-pouch', '골드'], shard: ['shard', '장비 파편'], rs1: ['rs1', '허름한 옵션 변경권'], rs2: ['rs2', '평범한 옵션 변경권'], rs3: ['rs3', '화려한 옵션 변경권'], gdg: ['gdg-ticket', '황금 던전 티켓'], gus: ['gus', '등급 업 주문서'], x2e: ['ev-cexp2', '경험치 +100% 쿠폰'], x2g: ['ev-cgold2', '골드 +100% 쿠폰'], rtk: ['tw-rtk', '고급 자원 선택권'], bgc: ['bingocoin', '이벤트 코인'], tk: ['tw-ticket', '탑 칭호 선택권'] };

// ───────── 칭호 선택권 (30F 보상) ─────────
// 2026-12-20 사용자: 전체 칭호 중에서 아직 없는 것(얻기 힘든 것)을 하나 골라 바로 가짐. 다 가졌으면 장비 파편
export const TOWER_TK_NO = new Set(['new', 'adm']);   // 고를 수 없는 칭호
export const towerTkList = owned => { const o = new Set(owned || []); return TITLES.filter(t => !o.has(t.id) && !TOWER_TK_NO.has(t.id) && t.k !== 'adm' && !t.lim); };
export const TOWER_TK_SHARD = 300000;

// ───────── 층 정보 ─────────
// { n, type, raid, field, mons: [몬스터 종류], boss, affix: [특성 키] }. 몬스터는 Lv.85 위 사냥터에서, 층이 오를수록 뒤 사냥터가 잘 나옴
const TOWER_FIELDS = FIELDS.filter(f => f.min >= 85);
export const towerMonName = k => MONS[k]?.n || FIELDS.find(f => f.boss.k === k)?.boss.n || k;
export function towerFloor(season, n) {
  const r = rng(hash('tw2', season, n)), raidI = TOWER.raidFloors.indexOf(n), elite = TOWER.eliteFloors.includes(n);
  const L = TOWER_FIELDS.length, f = TOWER_FIELDS[Math.min(L - 1, Math.floor(r() * L * .5 + Math.min(1, n / TOWER.maxF) * L * .5))];
  let type;
  if (raidI >= 0) type = 'raid';
  else if (elite) type = 'boss3';
  else { const pool = Object.keys(TOWER_TYPES).filter(k => TOWER_TYPES[k].w > 0 && !TOWER_TYPES[k].fixed); type = pickW(r, pool, k => TOWER_TYPES[k].w); }
  const raidBoss = raidI >= 0 ? RAID_BOSSES[(raidI + season - 1) % RAID_BOSSES.length] : null;   // 혼자 레이드는 패턴을 화면이 만드는 세 보스만 (거울 마녀는 서버가 패턴을 정해서 혼자는 안 됨)
  const hasBoss = type === 'boss1' || type === 'rushBoss' || type === 'boss3';
  const mons = type === 'boss1' || type === 'boss3' || type === 'raid' ? [] : [...f.mons];
  const affix = [], na = type === 'raid' ? 0 : n >= 26 ? 2 : n >= 6 ? 1 : 0;
  for (let i = 0; i < na; i++) {
    const pool = Object.keys(TOWER_AFFIX).filter(k => !affix.includes(k) && (!TOWER_AFFIX[k].only || TOWER_AFFIX[k].only.includes(type)) && !(k === 'giant' && affix.includes('horde')) && !(k === 'horde' && affix.includes('giant')));
    if (pool.length) affix.push(pickW(r, pool, k => TOWER_AFFIX_W[k] || 1));
  }
  const rw = towerRew(n), reward = Object.keys(TOWER_REW_N).filter(k => rw[k]).map(k => ({ k, n: rw[k] }));
  return { n, type, raid: raidBoss, field: f.id, mons, boss: hasBoss ? f.boss.k : null, affix, elite, reward };
}

// 카드 선택지: 주 · 층 · 다시 뽑은 횟수로 정해짐 → 모두 같음. 같은 카드는 한 번에 하나만
export function towerPicks(season, floor, rr = 0) {
  const r = rng(hash('twp2', season, floor, rr)), out = [], left = [...TOWER_BUFFS], gw = towerGradeW(floor);
  for (let i = 0; i < TOWER.picks && left.length; i++) {
    const b = left.splice(Math.floor(r() * left.length), 1)[0];
    out.push({ id: b.id, g: +pickW(r, Object.keys(gw), k => gw[k]) });
  }
  return out;
}

// 저장 형태: life.tower = { s 주, f 깬 층, ft 마지막으로 층을 깬 시각(랭킹 같은 층이면 빠른 사람), pick 고를 차례인 층(0 = 없음),
//   b: [[카드 id, 등급]…], rr 이번 주 다시 뽑은 횟수, pr 지금 고르는 층에서 다시 뽑은 횟수, best 지난 주까지 최고 {s, f}, cur 진행 중 }
export function towerFix(st, now) {
  const s = towerSeason(now);
  if (!st || st.s !== s) { const last = st?.s ? { s: st.s, f: st.f | 0, ft: st.ft || 0 } : st?.last || null; return { s, f: 0, ft: 0, pick: 0, b: [], rr: 0, pr: 0, last }; }
  return { s, f: st.f | 0, ft: st.ft || 0, pick: st.pick | 0, b: Array.isArray(st.b) ? st.b : [], rr: st.rr | 0, pr: st.pr | 0, last: st.last || null };
}
export const towerNext = st => Math.min(TOWER.maxF + 1, (st.f | 0) + 1);   // 다음 도전 층 (maxF + 1 = 꼭대기까지 다 깸)
export const towerDone = st => (st.f | 0) >= TOWER.maxF;
export const towerCanStart = st => !st.pick && !towerDone(st);       // 카드를 다 골라야 다음 층
export const towerRerollLeft = st => Math.max(0, TOWER.rerolls - (st.rr | 0));
// 고른 카드 합 → { fx 키: 값 }
export function towerFx(st) {
  const fx = {};
  for (const [id, g] of st.b || []) { const b = TOWER_BUFF_BY[id]; if (b) for (const [k, vs] of b.fx) fx[k] = Math.round(((fx[k] || 0) + (vs[g - 1] || 0)) * 100) / 100; }
  return fx;
}
