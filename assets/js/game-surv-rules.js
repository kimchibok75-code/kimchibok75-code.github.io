// 🎮 치복 서바이버즈 공용 규칙 (화면 game-surv.js + 서버 game-worker/src/surv.js 같이 씀) — 3 · 4단계 (2026-12-06)
// 본게임과 완전히 따로: 생존 휘장은 서바이버즈 안에서만 씀 (본게임 골드 · 아이템 · 칭호 없음, 사용자 결정)
// 맵 8 · 캐릭터 8 · 난이도 3 · 영구 특성 8 · 업적 10 · 판 보상 산식 · 해금 조건

// 맵 (기획안 9.3). f = 본게임 사냥터 id (배경 음악 hunt-<f>), g = 풀밭 색 2개, deco = 장애물 (tree 나무 많음 · rock 바위 · mix 반반)
//   m = 적 원형별 그림 (mon-<이름>): small · small2 · normal · sprint · heavy · ranged · charge · summon(+병아리) · elite
//   boss = 최종 보스 (이름 · 그림 · 패턴). 패턴 이름은 game-surv.js bossTick
export const SV_MAPS = [
  { id: 'plain', n: '바람 들판', i: '🌄', f: 'plain', g: ['#78ad57', '#88ba64'], deco: 'mix',
    m: { small: 'rat', small2: 'hen', normal: 'boar', sprint: 'wolf', heavy: 'boar', ranged: 'shroom', charge: 'eagle', summon: 'hen', elite: 'bear' },
    boss: { n: '왕 멧돼지', img: 'kingboar', pats: ['charge', 'wave'] } },
  { id: 'forest', n: '깊은 숲', i: '🎑', f: 'forest', g: ['#4f8a4a', '#5f9a58'], deco: 'tree',
    m: { small: 'vine', small2: 'rat', normal: 'wolf', sprint: 'wolf', heavy: 'bear', ranged: 'shroom', charge: 'eagle', summon: 'vine', elite: 'golem' },
    boss: { n: '숲의 거대 곰', img: 'bear', pats: ['stomp', 'summon', 'charge'] } },
  { id: 'canyon', n: '바위 협곡', i: '🏜️', f: 'canyon', g: ['#c2a47a', '#cfb289'], deco: 'rock',
    m: { small: 'turtle', small2: 'eagle', normal: 'golem', sprint: 'eagle', heavy: 'golem', ranged: 'turtle', charge: 'eagle', summon: 'turtle', elite: 'ogolem' },
    boss: { n: '협곡의 주인', img: 'lord', pats: ['rocks', 'line'] } },
  { id: 'factory', n: '고장 난 공장', i: '🏭', f: 'factory', g: ['#8e979f', '#9ba3ab'], deco: 'rock',
    m: { small: 'drone', small2: 'fixbot', normal: 'guard', sprint: 'drone', heavy: 'guard', ranged: 'fixbot', charge: 'drone', summon: 'fixbot', elite: 'golem' },
    boss: { n: '공장장 기계', img: 'boss', pats: ['laser', 'ring'] } },
  { id: 'mine', n: '버려진 폐광', i: '🛤️', f: 'mine', g: ['#5e554c', '#6a6157'], deco: 'rock',
    m: { small: 'bat', small2: 'spider', normal: 'ogolem', sprint: 'bat', heavy: 'ogolem', ranged: 'spider', charge: 'bat', summon: 'spider', elite: 'golem' },
    boss: { n: '거대 두더지', img: 'mole', pats: ['burrow', 'charge2'] } },
  { id: 'swamp', n: '독안개 늪지', i: '🌫️', f: 'swamp', g: ['#4f6a40', '#5b7749'], deco: 'tree',
    m: { small: 'slime', small2: 'snake', normal: 'croc', sprint: 'snake', heavy: 'croc', ranged: 'slime', charge: 'snake', summon: 'slime', elite: 'croc' },
    boss: { n: '거대 코브라', img: 'cobra', pats: ['pools', 'fan'] } },
  { id: 'clock', n: '시계태엽 성채', i: '🕍', f: 'clock', g: ['#5e5560', '#6a616c'], deco: 'rock',
    m: { small: 'gdrone', small2: 'cdoll', normal: 'cknight', sprint: 'gdrone', heavy: 'cknight', ranged: 'cdoll', charge: 'gdrone', summon: 'cdoll', elite: 'cknight' },
    boss: { n: '기계장치의 군주', img: 'clord', pats: ['spiral', 'cross'] } },
  { id: 'library', n: '봉인된 마도서관', i: '🔯', f: 'library', g: ['#4e4060', '#5a4b6c'], deco: 'rock',
    m: { small: 'inkm', small2: 'grimoire', normal: 'pgolem', sprint: 'inkm', heavy: 'pgolem', ranged: 'grimoire', charge: 'inkm', summon: 'grimoire', elite: 'pgolem' },
    boss: { n: '금서의 관리자', img: 'keeper', pats: ['circles', 'homing'] } },
];
export const SV_MAP_BY = Object.fromEntries(SV_MAPS.map(m => [m.id, m]));
// 난이도 (기획안 9.5): 적 체력 · 피해 · 생성, 보상 배율, 첫 클리어 보너스
export const SV_DIFFS = [
  { id: 'normal', n: '일반', hp: 1, dmg: 1, spawn: 1, rew: 1, first: 150 },
  { id: 'hard', n: '어려움', hp: 1.45, dmg: 1.3, spawn: 1.15, rew: 1.3, first: 250 },
  { id: 'nightmare', n: '악몽', hp: 2.1, dmg: 1.65, spawn: 1.25, rew: 1.6, first: 400 },
];
export const SV_DIFF_BY = Object.fromEntries(SV_DIFFS.map(d => [d.id, d]));
// 캐릭터 (기획안 5장). cls = 그림에 쓰는 본게임 클래스 (무기 모양만). need = 해금 조건 (휘장으로 삼)
export const SV_CHARS = [
  { id: 'c01', n: '견습 기사', cls: 'sword', w: 'w01', d: '최대 체력 +20', fx: { hp: 20 } },
  { id: 'c02', n: '숲의 사수', cls: 'bow', w: 'w02', d: '이동 속도 +8%', fx: { spdP: .08 } },
  { id: 'c03', n: '수습 마법사', cls: 'staff', w: 'w03', d: '쿨타임 감소 5%', fx: { cdr: .05 } },
  { id: 'c04', n: '벌목꾼', cls: 'sword', w: 'w04', d: '범위 +15%', fx: { area: .15 }, cost: 300, need: { kills: 3000 }, needTx: '누적 처치 3,000' },
  { id: 'c05', n: '광부', cls: 'sword', w: 'w05', d: '방어력 +15', fx: { def: 15 }, cost: 300, need: { clear: 'canyon:normal' }, needTx: '바위 협곡 일반 클리어' },
  { id: 'c06', n: '연금술사', cls: 'staff', w: 'w06', d: '지속 시간 +15%', fx: { dur: .15 }, cost: 500, need: { evos: 5 }, needTx: '진화 도감 5종' },
  { id: 'c07', n: '서리 기사', cls: 'sword', w: 'w07', d: '둔화 지속 +25%', fx: { slowT: .25 }, cost: 700, need: { hardClear: 1 }, needTx: '어려움 1번 클리어' },
  { id: 'c08', n: '기계 공학자', cls: 'bow', w: 'w08', d: '발사체 무기 +1발', fx: { proj: 1 }, cost: 700, need: { clear: 'clock:normal' }, needTx: '시계태엽 성채 일반 클리어' },
];
export const SV_CHAR_BY = Object.fromEntries(SV_CHARS.map(c => [c.id, c]));
// 영구 특성 (기획안 11.3): 5단계, 값은 단계당. 한 판에 3개까지 켬 (로비에서만 바꿈)
export const SV_TALENT_COST = [100, 200, 400, 800, 1500], SV_TALENT_MAX = 5, SV_TALENT_ON = 3;
export const SV_TALENTS = [
  { id: 'str', n: '근력', i: '💪', k: 'atk', v: .03, d: l => `공격력 +${3 * l}%` },
  { id: 'vit', n: '체력', i: '❤️', k: 'hp', v: 4, d: l => `최대 체력 +${4 * l}` },
  { id: 'agi', n: '기민함', i: '👟', k: 'spdP', v: .015, d: l => `이동 속도 +${(1.5 * l).toFixed(1).replace('.0', '')}%` },
  { id: 'foc', n: '집중력', i: '🎯', k: 'cdr', v: .01, d: l => `쿨타임 감소 ${l}%p` },
  { id: 'col', n: '수집가', i: '🧲', k: 'mag', v: .12, d: l => `자석 반경 +${(.12 * l).toFixed(2).replace(/0$/, '')}칸` },
  { id: 'arm', n: '방호', i: '🛡️', k: 'def', v: 3, d: l => `방어력 +${3 * l}` },
  { id: 'lrn', n: '학습', i: '📘', k: 'xp', v: .02, d: l => `경험치 +${2 * l}%` },
  { id: 'rgn', n: '재정비', i: '🩹', k: 'regen', v: .1, d: l => `체력 회복 초당 +${(.1 * l).toFixed(1)}` },
];
export const SV_TALENT_BY = Object.fromEntries(SV_TALENTS.map(t => [t.id, t]));
// 업적 (기획안 12장): 한 번만, 보상은 휘장 (칭호 없음)
export const SV_ACH = [
  { id: 'a01', n: '첫 판 완료', g: 100, ok: P => (P.st.runs || 0) >= 1 },
  { id: 'a02', n: '첫 진화', g: 100, ok: P => Object.keys(P.col.e || {}).length >= 1 },
  { id: 'a03', n: '첫 일반 클리어', g: 150, ok: P => Object.keys(P.rec).some(k => k.endsWith(':normal') && P.rec[k].c > 0) },
  { id: 'a04', n: '누적 10,000마리 처치', g: 300, ok: P => (P.st.kills || 0) >= 10000 },
  { id: 'a05', n: '한 판에 진화 3종', g: 300, ok: P => (P.st.evoBest || 0) >= 3 },
  { id: 'a06', n: '진화 도감 12종 완성', g: 600, ok: P => Object.keys(P.col.e || {}).length >= 12 },
  { id: 'a07', n: '어려움 첫 클리어', g: 300, ok: P => Object.keys(P.rec).some(k => k.endsWith(':hard') && P.rec[k].c > 0) },
  { id: 'a08', n: '악몽 첫 클리어', g: 500, ok: P => Object.keys(P.rec).some(k => k.endsWith(':nightmare') && P.rec[k].c > 0) },
  { id: 'a09', n: '모든 맵 일반 클리어', g: 800, ok: P => SV_MAPS.every(m => P.rec[m.id + ':normal']?.c > 0) },
  { id: 'a10', n: '영구 특성 하나 최고 단계', g: 150, ok: P => Object.values(P.tal || {}).some(l => l >= SV_TALENT_MAX) },
];
export const SV_RUN = { minSec: 120, failK: .6, maxKills: 6000, maxElite: 4, sec: 900, boss: 120, expire: 3 * 3600e3, log: 30 };

// 빈 프로필 (서버에 하나: surv.data)
export const svProfile = () => ({ v: 1, medals: 0, chars: ['c01', 'c02', 'c03'], tal: {}, on: [], rec: {}, col: { w: {}, p: {}, e: {}, m: {}, map: {} }, ach: {}, st: { runs: 0, kills: 0, clears: 0, evoBest: 0 }, first: {}, run: null, log: [] });
export function svFix(P) {   // 예전 · 빠진 칸 채우기
  const B = svProfile(); if (!P || typeof P !== 'object') return B;
  for (const k in B) if (P[k] == null || typeof P[k] !== typeof B[k] || Array.isArray(B[k]) !== Array.isArray(P[k])) P[k] = B[k];
  for (const k in B.col) if (!P.col[k] || typeof P.col[k] !== 'object') P.col[k] = {};
  for (const id of B.chars) if (!P.chars.includes(id)) P.chars.push(id);
  return P;
}
// 맵 · 난이도 열림: 첫 맵 일반은 처음부터, 다음 맵은 앞 맵 일반 클리어, 어려움 = 그 맵 일반 클리어, 악몽 = 어려움 클리어
export function svOpen(P, map, diff) {
  const i = SV_MAPS.findIndex(m => m.id === map), di = SV_DIFFS.findIndex(d => d.id === diff); if (i < 0 || di < 0) return false;
  if (i > 0 && !(P.rec[SV_MAPS[i - 1].id + ':normal']?.c > 0)) return false;
  return di === 0 || P.rec[map + ':' + SV_DIFFS[di - 1].id]?.c > 0;
}
export function svOpenWhy(P, map, diff) {
  const i = SV_MAPS.findIndex(m => m.id === map), di = SV_DIFFS.findIndex(d => d.id === diff);
  if (i > 0 && !(P.rec[SV_MAPS[i - 1].id + ':normal']?.c > 0)) return `${SV_MAPS[i - 1].n} 일반 클리어`;
  if (di > 0 && !(P.rec[map + ':' + SV_DIFFS[di - 1].id]?.c > 0)) return `이 맵 ${SV_DIFFS[di - 1].n} 클리어`;
  return '';
}
// 캐릭터 해금 조건 (휘장은 따로)
export function svCharNeed(P, id) {
  const c = SV_CHAR_BY[id], n = c?.need; if (!n) return true;
  if (n.kills) return (P.st.kills || 0) >= n.kills;
  if (n.clear) return P.rec[n.clear]?.c > 0;
  if (n.evos) return Object.keys(P.col.e || {}).length >= n.evos;
  if (n.hardClear) return Object.keys(P.rec).some(k => k.endsWith(':hard') && P.rec[k].c > 0);
  return false;
}
// 판 보상 (기획안 11.2): floor((floor(T/6) + floor(K/20) + 15E + 100C) × D), 실패 60%, 120초 안 되면 0
export function svReward(T, K, E, C, diff) {
  const D = SV_DIFF_BY[diff]?.rew || 1;
  if (!C && T < SV_RUN.minSec) return 0;
  const base = Math.floor((Math.floor(Math.min(T, SV_RUN.sec) / 6) + Math.floor(Math.min(K, SV_RUN.maxKills) / 20) + 15 * Math.min(E, SV_RUN.maxElite) + 100 * (C ? 1 : 0)) * D);
  return C ? base : Math.floor(base * SV_RUN.failK);
}
// 랭킹 점수 줄 세우기: 클리어한 기록 먼저(보스 처치 빠른 순) → 오래 버틴 순 → 처치 많은 순
export const svBetter = (a, b) => !b || (a.clear !== b.clear ? a.clear > b.clear : a.clear ? a.boss < b.boss || (a.boss === b.boss && a.kills > b.kills) : a.t > b.t || (a.t === b.t && a.kills > b.kills));
