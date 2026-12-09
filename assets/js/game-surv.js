// 🎮 치복 서바이버즈 (미니 게임 센터) — 3 · 4단계: 서버 정산 · 생존 휘장 · 영구 특성 · 맵 8 · 캐릭터 8 · 난이도 3 · 도감 · 업적 · 랭킹
// 마을 · 본게임과 완전히 따로 노는 미니 게임 (2026-12-06 사용자: 본게임 연동 · 칭호 없음). 화면 전체를 덮는 창 하나에 로비 · 전투 · 레벨업 · 결과가 다 있음
// 전투(무기 12 · 패시브 13 · 진화 12 · 적 원형 · 엘리트 · 상자 · 장애물)는 화면에서만 계산. 판 시작 · 끝만 서버 (/api/surv/start · end → 휘장 · 기록 · 랭킹, game-worker/src/surv.js)
//   맵 · 캐릭터 · 난이도 · 특성 · 업적 · 보상 산식 = game-surv-rules.js (서버와 같이 씀). 하던 판은 이 기기에 5초마다 저장 (cbt-surv-snap, 30분 안 이어 하기)
// 좌표 단위 = 타일. 전투 계산은 1초에 30번 고정 (그리기와 따로)
// game.html이 host로 넘겨줌: api(path, body) · uid · drawPlayer(g, x, y, o) · monImg(k) · art(k) · sfx(n) · bgm(n) · test(테스트 서버) · onExit()
import { SV_MAPS, SV_MAP_BY, SV_DIFFS, SV_DIFF_BY, SV_CHARS, SV_CHAR_BY, SV_TALENTS, SV_TALENT_BY, SV_TALENT_COST, SV_TALENT_MAX, SV_TALENT_ON, SV_ACH, svProfile, svFix, svOpen, svOpenWhy, svCharNeed, svReward } from './game-surv-rules.js';
export { SV_CHARS };

// ───────── 숫자 (기획안 4 · 5 · 6 · 7 · 8 · 9 · 10장) ─────────
export const SV_CFG = {
  ver: 'sv3-2026-12-06', tick: 1 / 30, map: 96, view: 18,
  runSec: 900, bossSec: 120, iframe: .6, spawnMin: 13, spawnMax: 18,
  base: { hp: 100, spd: 4, atk: 0, cdr: 0, area: 0, dur: 0, def: 0, mag: 1.2, xp: 0, crit: .05, critD: 1.5, proj: 0, projDmg: 0, regen: 0 },
  cap: { hp: 300, spd: 7, atk: 2, cdr: .6, area: 1, dur: 1, def: 100, mag: 6, xp: .6, crit: .5, critD: 2.5, proj: 3, projDmg: 1, regen: 5 },
  slots: { w: 5, p: 5 }, wMax: 6, pMax: 4, lvMax: 80, reroll: 2, skip: 1, evoMin: 6, pool: 8,
};
// 시험 조정 (기획안 값 그대로면 Lv.1 무기 하나가 0~3분 몰이를 못 따라가 봇 시험에서 3분 안에 쓰러짐):
//   무기 피해 ×1.6 · 일반 적 생성 ×0.6 · 이동 ×1.15 (2026-12-06 사용자 '답답함'). 기획안 값으로 되돌리려면 모두 1 (boss = 최종 보스 체력 배율)
//   2026-12-06 사용자: 몬스터가 너무 적어 재미가 없음 → 몰이 느낌 (생성 ×1.2 · 화면 상한 ×1.6, 한 마리는 조금 약하게 hp ×0.8 · 경험치 ×0.8로 성장 속도는 비슷하게)
export const SV_TUNE = { dmg: 1.6, spawn: 1, cap: 1.4, hp: .7, xp: 1, boss: 1, spd: 1.15 };
// 성장 프로필 (Lv.1 기준 배율, 누적 곱 아님): A 근접 파동 [피해, 범위, 쿨] · B 발사체 [피해, 발수 +, 쿨] · C 지점 [피해, 대상 +, 쿨] · D 지속 [피해, 지속, 쿨]
const PROF = {
  A: [[1, 1, 1], [1.3, 1, 1], [1.3, 1.25, 1], [1.6, 1.25, .9], [1.9, 1.4, .9], [2.2, 1.5, .8]],
  B: [[1, 0, 1], [1.25, 0, 1], [1.25, 1, 1], [1.5, 1, .9], [1.7, 1, .85], [1.9, 2, .8]],
  C: [[1, 0, 1], [1.3, 0, 1], [1.3, 1, 1], [1.55, 1, .9], [1.8, 1, .85], [2.1, 2, .8]],
  D: [[1, 1, 1], [1.25, 1, 1], [1.25, 1.25, 1], [1.5, 1.25, .9], [1.75, 1.5, .9], [2, 1.5, .85]],
};
// 무기 12 (기획안 7장). k = 동작: aura 둘레 한 번 · shot 날아감 · rock 지점 낙하 · pool 웅덩이 · ring 내 둘레 불 · drone 도는 톱니 · bolt 번개 · chain 연쇄
//   shot: sk 모양 · n 발수 · aim near(가까운 적) / move(움직이는 쪽) / face(바라보는 쪽) · pierce 관통 수 · boom 왕복 · home 따라감
export const SV_WEAPONS = {
  w01: { n: '회전검', i: '🗡️', p: 'A', k: 'aura', fx: 'swing', dmg: 18, cd: 1.4, r: 1.6, d: '주변을 크게 베어 범위 안 적을 한 번씩' },
  w02: { n: '연사 활', i: '🏹', p: 'B', k: 'shot', sk: 'arrow', dmg: 12, cd: 1, cnt: 2, range: 10, spd: 15, aim: 'near', spread: .12, d: '가까운 적에게 화살 2발 (첫 적에 맞음)' },
  w03: { n: '마력 구체', i: '🔮', p: 'B', k: 'shot', sk: 'orb', dmg: 16, cd: 1.3, cnt: 1, range: 10, spd: 8, aim: 'near', home: 1, spread: .35, d: '가까운 적을 따라가는 구체' },
  w04: { n: '투척 도끼', i: '🪓', p: 'B', k: 'shot', sk: 'axe', dmg: 26, cd: 2, cnt: 1, range: 7, spd: 9, aim: 'move', spread: .3, pierce: 3, d: '움직이는 쪽으로 도끼 (3마리 관통)' },
  w05: { n: '낙석', i: '🪨', p: 'C', k: 'rock', dmg: 35, cd: 2.8, r: 1.7, cnt: 1, warn: .6, d: '적이 몰린 곳에 0.6초 뒤 바위가 쿵' },
  w06: { n: '독병', i: '🧪', p: 'D', k: 'pool', dmg: 6, cd: 3.5, r: 1.6, dur: 4, tick: .5, range: 8, d: '독 웅덩이를 깔아 0.5초마다 피해' },
  w07: { n: '얼음 파편', i: '❄️', p: 'B', k: 'shot', sk: 'ice', dmg: 15, cd: 1.8, cnt: 3, range: 8, spd: 11, aim: 'face', spread: .22, slow: .25, slowT: 2, d: '앞쪽으로 얼음 3발 · 맞으면 2초 느려짐' },
  w08: { n: '톱니 드론', i: '⚙️', p: 'D', k: 'drone', dmg: 9, cd: 3, r: 1.8, dur: 2, cnt: 2, re: .5, d: '톱니 드론이 내 둘레를 2초 돎' },
  w09: { n: '번개 지팡이', i: '⚡', p: 'C', k: 'bolt', dmg: 24, cd: 2.1, cnt: 2, range: 9, d: '사거리 안 적 둘에게 번개' },
  w10: { n: '화염 고리', i: '🔥', p: 'D', k: 'ring', dmg: 10, cd: 3, r: 2.3, dur: 2, tick: .5, d: '내 둘레에 2초 동안 불 고리' },
  w11: { n: '반사 방패', i: '🛡️', p: 'B', k: 'shot', sk: 'shield', dmg: 20, cd: 2.2, cnt: 1, range: 7, spd: 10, aim: 'near', spread: .5, boom: 1, d: '날아갔다 돌아오는 방패 (갈 때 · 올 때 한 번씩)' },
  w12: { n: '심연의 종', i: '🔔', p: 'A', k: 'aura', fx: 'bell', dmg: 32, cd: 3.4, r: 3.5, d: '넓게 퍼지는 종소리 파동' },
};
// 패시브 13 (기획안 8장): fx(lv) = 능력치, d(lv) = 설명, w = 짝 무기
const pc = v => Math.round(v * 100);
export const SV_PASSIVES = {
  p01: { n: '숫돌', i: '⚒️', w: 'w01', fx: l => ({ atk: .08 * l }), d: l => `공격력 +${8 * l}%` },
  p02: { n: '바람 깃털', i: '🪶', w: 'w02', fx: l => ({ spdP: .05 * l }), d: l => `이동 속도 +${5 * l}%` },
  p03: { n: '마력 수정', i: '💎', w: 'w03', fx: l => ({ cdr: .05 * l }), d: l => `쿨타임 감소 ${5 * l}%` },
  p04: { n: '거인의 장갑', i: '🧤', w: 'w04', fx: l => ({ area: .08 * l }), d: l => `범위 +${8 * l}%` },
  p05: { n: '철광석', i: '🔩', w: 'w05', fx: l => ({ def: 8 * l }), d: l => `방어력 +${8 * l}` },
  p06: { n: '발효 추출물', i: '🍶', w: 'w06', fx: l => ({ dur: .1 * l }), d: l => `지속 시간 +${10 * l}%` },
  p07: { n: '서리 결정', i: '🧊', w: 'w07', fx: l => ({ crit: .03 * l }), d: l => `치명타 확률 +${3 * l}%p` },
  p08: { n: '정밀 톱니', i: '🔧', w: 'w08', fx: l => ({ proj: [0, 1, 1, 2][l - 1], projDmg: .04 * l }), d: l => `발사체 무기 +${[0, 1, 1, 2][l - 1]}발 · 피해 +${4 * l}%` },
  p09: { n: '축전석', i: '🔋', w: 'w09', fx: l => ({ critD: .1 * l }), d: l => `치명타 피해 +${10 * l}%p` },
  p10: { n: '불씨', i: '🕯️', w: 'w10', fx: l => ({ hp: 10 * l }), d: l => `최대 체력 +${10 * l}` },
  p11: { n: '수호 문장', i: '🔰', w: 'w11', fx: l => ({ regen: .3 * l }), d: l => `체력 회복 초당 +${(Math.round(3 * l) / 10)}` },
  p12: { n: '영혼 자석', i: '🧲', w: 'w12', fx: l => ({ mag: .4 * l }), d: l => `자석 반경 +${Math.round(4 * l) / 10}칸` },
  p13: { n: '지혜의 책', i: '📘', w: '', fx: l => ({ xp: .05 * l }), d: l => `경험치 +${5 * l}% (진화 없음)` },
};
// 진화 12 (기획안 8.1): 무기 Lv.6 + 짝 패시브 + 6분 뒤 상자. 수치는 패시브 적용 전, 레벨 성장 없음 (최고 레벨로 침)
export const SV_EVOS = {
  e01: { n: '검무 폭풍', i: '🌪️', w: 'w01', pa: 'p01', k: 'aura', fx: 'swing', dmg: 52, cd: .9, r: 2.8, hits: 2, gap: .12, d: '반경 2.8 · 0.12초 간격 2번 베기' },
  e02: { n: '폭풍 연사궁', i: '🎯', w: 'w02', pa: 'p02', k: 'shot', sk: 'arrow', proj: 1, dmg: 25, cd: .65, cnt: 5, range: 12, spd: 17, aim: 'near', spread: .1, pierce: 2, d: '화살 5발 · 사거리 12 · 2마리 관통' },
  e03: { n: '비전 성좌', i: '✨', w: 'w03', pa: 'p03', k: 'shot', sk: 'orb', proj: 1, dmg: 35, cd: .8, cnt: 4, range: 12, spd: 9, aim: 'near', home: 1, spread: .5, hitR: .7, d: '따라가는 구체 4발 · 맞으면 둘레까지' },
  e04: { n: '삼림 절단기', i: '🌲', w: 'w04', pa: 'p04', k: 'shot', sk: 'axe', proj: 1, dmg: 60, cd: 1.4, cnt: 4, range: 9, spd: 10, aim: 'move', spread: .28, pierce: 5, d: '도끼 4발 부채꼴 · 5마리 관통' },
  e05: { n: '대지 붕괴', i: '🌋', w: 'w05', pa: 'p05', k: 'rock', dmg: 90, cd: 2, r: 2.6, cnt: 3, warn: .4, d: '3곳에 0.4초 뒤 큰 바위' },
  e06: { n: '부패 발효장', i: '☠️', w: 'w06', pa: 'p06', k: 'pool', dmg: 16, cd: 2.8, r: 2.6, dur: 6, tick: .5, range: 8, d: '반경 2.6 독 늪 6초' },
  e07: { n: '영구동토', i: '🥶', w: 'w07', pa: 'p07', k: 'shot', sk: 'ice', proj: 1, dmg: 35, cd: 1.2, cnt: 6, range: 10, spd: 12, aim: 'face', spread: .2, pierce: 2, slow: .4, slowT: 3, d: '얼음 6발 · 2마리 관통 · 40% 느려짐 3초' },
  e08: { n: '기계 위성군', i: '🛰️', w: 'w08', pa: 'p08', k: 'drone', dmg: 24, cd: 2.4, r: 2.8, dur: 3, cnt: 4, re: .5, d: '드론 4개가 반경 2.8을 3초 돎' },
  e09: { n: '천둥 연쇄', i: '🌩️', w: 'w09', pa: 'p09', k: 'chain', dmg: 62, cd: 1.5, cnt: 6, range: 10, hop: 3, d: '번개가 적 6마리까지 이어서 튐' },
  e10: { n: '태양 화환', i: '☀️', w: 'w10', pa: 'p10', k: 'ring', dmg: 24, cd: 2.2, r: 3.2, dur: 3, tick: .5, d: '반경 3.2 태양 고리 3초' },
  e11: { n: '불멸의 방벽', i: '🏰', w: 'w11', pa: 'p11', k: 'shot', sk: 'shield', proj: 1, dmg: 55, cd: 1.5, cnt: 3, range: 9, spd: 11, aim: 'near', spread: .7, boom: 1, heal: 1, d: '방패 3개 왕복 · 던질 때마다 체력 1' },
  e12: { n: '영혼 공명', i: '👻', w: 'w12', pa: 'p12', k: 'aura', fx: 'bell', dmg: 85, cd: 2.3, r: 5.2, pull: 1, d: '반경 5.2 파동 · 그 안 경험치를 끌어옴' },
};
export const SV_EVO_OF = Object.fromEntries(Object.entries(SV_EVOS).map(([k, v]) => [v.w, k]));   // 무기 → 진화
// 적 (기획안 9.1). img = 기존 사냥터 몬스터 그림. ai: chase 쫓기 · ranged 거리 유지하며 쏨 · charge 예고 뒤 돌진 · summon 병아리 부름 · elite 쫓기 + 돌진
export const SV_ENEMIES = {
  small: { n: '풀쥐', img: 'rat', hp: 18, dmg: 8, spd: 2.1, xp: 1, r: .32, s: .85, ai: 'chase' },
  small2: { n: '꼬꼬닭', img: 'hen', hp: 18, dmg: 8, spd: 2.2, xp: 1, r: .32, s: .85, ai: 'chase' },
  chick: { n: '병아리', img: 'hen', hp: 18, dmg: 8, spd: 2.4, xp: 0, r: .26, s: .6, ai: 'chase' },
  normal: { n: '멧돼지', img: 'boar', hp: 35, dmg: 10, spd: 2.3, xp: 2, r: .4, s: 1, ai: 'chase' },
  sprint: { n: '늑대', img: 'wolf', hp: 25, dmg: 12, spd: 3.3, xp: 2, r: .38, s: 1, ai: 'chase' },
  heavy: { n: '큰 멧돼지', img: 'boar', hp: 100, dmg: 16, spd: 1.3, xp: 4, r: .62, s: 1.5, dark: 1, ai: 'chase' },
  ranged: { n: '포자 버섯', img: 'shroom', hp: 45, dmg: 10, spd: 1.8, xp: 3, r: .4, s: 1, ai: 'ranged' },
  charge: { n: '돌격 독수리', img: 'eagle', hp: 65, dmg: 18, spd: 1.7, xp: 3, r: .42, s: 1.05, ai: 'charge' },
  summon: { n: '어미 닭', img: 'hen', hp: 75, dmg: 10, spd: 1.5, xp: 5, r: .48, s: 1.35, ai: 'summon', gold: 1 },
  elite: { n: '숲곰 엘리트', img: 'bear', hp: 450, dmg: 20, spd: 2, xp: 35, r: .8, s: 1.9, ai: 'elite' },
};
// 웨이브 (기획안 9.2): [끝 분, 초당 생성, {종류: 비율}, 상한]. 소형은 풀쥐 · 꼬꼬닭 반반
export const SV_WAVES = [
  [3, 1.5, { small: 33, small2: 32, normal: 35 }, 60],
  [6, 2.5, { small: 18, small2: 17, normal: 35, sprint: 25, heavy: 5 }, 100],
  [9, 3.8, { small: 10, small2: 10, normal: 30, sprint: 20, heavy: 15, ranged: 15 }, 140],
  [12, 5.2, { small: 8, small2: 7, normal: 25, sprint: 20, heavy: 15, ranged: 15, charge: 10 }, 180],
  [15, 7, { small: 5, small2: 5, normal: 20, sprint: 20, heavy: 20, ranged: 15, charge: 10, summon: 5 }, 220],
];
export const SV_ELITE = { at: [3, 6, 9, 12], hpK: [1, 1.4, 1.8, 2.2], max: 4, support: [10, 13] };
export const SV_BOSS = { n: '왕 멧돼지', img: 'kingboar', hp: 22000, dmg: 28, spd: 1.8, r: 1.1, s: 3 };
const DROP = { food: .008, magnet: .0012, bomb: .0015, foodMax: 4, magMax: 1, bombMax: 2, life: 90 };
export const svNeed = L => Math.ceil(8 + 3 * (L - 1) + .12 * (L - 1) ** 2);

// ───────── 상태 ─────────
let host = null, root = null, cv = null, g = null, W = 0, H = 0, SL = 0, ST = 0, DPR = 1, TS = 48, raf = 0, lastT = 0, acc = 0;
let R = null;   // 지금 판
const KEYS = new Set(), JOY = { id: null, x0: 0, y0: 0, x: 0, y: 0, on: false };
const LOBBY = { ch: 'c01', map: 'plain', diff: 'normal', tab: 'play', short: false, P: null, busy: false, err: '', dex: 'w', rmap: '', rdiff: '', rank: null, chPick: '' };
const fmtT = s => { s = Math.max(0, Math.floor(s)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const nf = n => Math.round(n).toLocaleString('ko-KR');
const $ = q => root.querySelector(q);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ───────── 열기 · 닫기 ─────────
export function survOpen(h) {
  if (root) return;
  host = h; injectCss();
  root = document.createElement('div'); root.id = 'svRoot';
  root.innerHTML = `<div class="sv-side l"><img src="assets/img/logo-v.webp" alt=""></div><div class="sv-side r"><img src="assets/img/logo-v.webp" alt=""></div>
    <div class="sv-stage" id="svStage"><canvas id="svCv"></canvas>
    <div class="sv-hud" hidden><div class="sv-top"><div class="sv-hp"><i id="svHpBar"></i><b id="svHpTx"></b></div><div class="sv-time" id="svTime"></div><button type="button" class="sv-pause" id="svPauseBtn" aria-label="일시정지">II</button></div>
      <div class="sv-row2"><span class="sv-lv" id="svLv"></span><div class="sv-xp"><i id="svXpBar"></i></div><span class="sv-kill" id="svKill"></span></div>
      <div class="sv-boss" id="svBoss" hidden><b id="svBossN"></b><div class="sv-bhp"><i id="svBossBar"></i></div><span id="svBossT"></span></div>
      <div class="sv-slots" id="svSlots"></div></div>
    <div class="sv-layer" id="svLayer"></div><div class="sv-joy" id="svJoy" hidden><i></i></div>
    <button type="button" class="sv-mchat run" id="svMChatRun" hidden aria-label="마을 채팅 열기"></button><button type="button" class="sv-chatbtn" id="svChatBtn" hidden aria-label="마을 채팅 열기">💬</button>
    <div class="sv-chatbox" id="svChatBox" hidden><div class="sv-cbin"><header><b>💬 마을 전체 채팅</b><small id="svCbNote"></small><button type="button" class="sv-cbx" data-cb="x" aria-label="닫기">✕</button></header><ul id="svCbLog"></ul><form id="svCbForm"><input id="svCbIn" maxlength="60" autocomplete="off" placeholder="마을에 말하기 (60글자)"><button type="submit">보내기</button></form></div></div></div>`;
  document.body.append(root);
  cv = $('#svCv'); g = cv.getContext('2d'); PAT = null;
  resize(); addEventListener('resize', resize);
  addEventListener('keydown', onKey, true); addEventListener('keyup', onKeyUp, true);
  document.addEventListener('visibilitychange', onVis);
  cv.addEventListener('pointerdown', onPDown); addEventListener('pointermove', onPMove, true); addEventListener('pointerup', onPUp, true); addEventListener('pointercancel', onPUp, true);
  $('#svPauseBtn').onclick = () => pauseMenu();
  chatWire();
  lobby();
  lastT = performance.now(); raf = requestAnimationFrame(loop);
}
function survClose() {
  cancelAnimationFrame(raf); raf = 0; clearInterval(CHAT.t); CHAT.t = 0; CHAT.open = false; CHAT.sig = '';
  removeEventListener('resize', resize); removeEventListener('keydown', onKey, true); removeEventListener('keyup', onKeyUp, true);
  document.removeEventListener('visibilitychange', onVis);
  removeEventListener('pointermove', onPMove, true); removeEventListener('pointerup', onPUp, true); removeEventListener('pointercancel', onPUp, true);
  LOBBY.shown = 0; LOBBY.sheet = null; LOBBY.asked = 0; HERO = null;
  root?.remove(); root = null; R = null; KEYS.clear(); JOY.on = false; JOY.id = null;
  const h = host; host = null; h?.onExit?.();
}
// 2026-12-06 사용자: 레이드 · 빙고 레이스 등 시간 지키는 일이 시작되면 game.html이 부름 → 하던 판을 저장(이어 하기)하고 마을로
export function survLeave() { if (!root) return; if (R && R.st !== 'result') snapSave(); survClose(); }
// 일시정지 → 마을로: 판은 이 기기에 저장 (30분 안에 다시 들어오면 이어서 하시겠습니까?)
function toTown() { snapSave(); const h = host; survClose(); h?.toast?.('💾 하던 판은 저장했어요. 30분 안에 다시 들어오면 이어서 할 수 있어요'); }
function resize() {
  if (!root) return;
  // 2026-12-06 사용자: 휴대폰 기준으로만. PC · 가로 화면도 가운데 휴대폰 비율(9:16) 칸 하나, 양옆은 어둡게 + 치복 온라인 로고
  DPR = Math.min(2, devicePixelRatio || 1);
  const iw = innerWidth, ih = innerHeight, phone = iw / ih <= .7;
  H = ih; W = phone ? iw : Math.min(iw, Math.round(ih * 9 / 16)); SL = Math.round((iw - W) / 2); ST = 0;
  const st = $('#svStage'); st.style.left = SL + 'px'; st.style.width = W + 'px'; st.style.height = H + 'px';
  root.classList.toggle('pc', !phone); root.classList.toggle('narrow', SL < 150); root.style.setProperty('--side', SL + 'px');
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cv.style.width = W + 'px'; cv.style.height = H + 'px';
  TS = Math.min(H / SV_CFG.view, W / 9.5);   // 세로 18칸 · 가로 9.5칸 넘게 보임 (예전 14칸은 답답했음)
  SPR.clear();   // 크기가 바뀌면 외곽선 그림도 새로
  if (!R) heroSize();
}

// ───────── 입력 ─────────
const GAME_KEYS = /^(Arrow|Key[WASD]$|Digit[1-3]$|Escape)/;   // Space · Enter는 그대로 (고른 버튼 누르기)
function onKey(e) {
  if (!root) return;
  if (CHAT.open) { e.stopImmediatePropagation(); if (e.key === 'Escape') { e.preventDefault(); chatClose(); } return; }   // 2026-12-08 채팅 창: 글자는 입력칸으로
  if (e.key === 'F5' || e.key === 'F11' || e.key === 'F12' || (e.ctrlKey && e.code !== 'ControlLeft' && e.code !== 'ControlRight')) return;   // 브라우저 키는 그대로
  e.stopImmediatePropagation();   // 마을 게임 키(이동 · 채팅 · 단축키)로 안 넘어가게
  if (GAME_KEYS.test(e.code)) e.preventDefault();
  if (e.repeat) { KEYS.add(e.code); return; }
  KEYS.add(e.code);
  if ((R?.st === 'level' || R?.st === 'chest') && /^Digit[1-3]$/.test(e.code)) { const b = root.querySelectorAll('.sv-card')[+e.code.slice(5) - 1]; b?.click(); return; }
  if (e.code === 'Escape') { if (!R && LOBBY.sheet) sheetClose(); else if (R?.st === 'play') pauseMenu(); else if (R?.st === 'pause') resume(); }
}
function onKeyUp(e) { if (!root) return; KEYS.delete(e.code); e.stopImmediatePropagation(); }
function onVis() { if (document.hidden && R?.st === 'play') pauseMenu(); KEYS.clear(); JOY.on = false; JOY.id = null; }
// 휴대폰: 화면 아무 데나 누르고 끌면 그 자리에 조이스틱 (손을 떼면 바로 멈춤)
function onPDown(e) {
  if (R?.st !== 'play' || JOY.id != null) return;
  JOY.id = e.pointerId; JOY.on = true; JOY.x0 = JOY.x = e.clientX; JOY.y0 = JOY.y = e.clientY;
  try { cv.setPointerCapture(e.pointerId); } catch {}
  const j = $('#svJoy'); j.hidden = false; j.style.left = (JOY.x0 - SL) + 'px'; j.style.top = (JOY.y0 - ST) + 'px'; j.firstChild.style.transform = 'translate(0,0)';
}
function onPMove(e) {
  if (e.pointerId !== JOY.id) return;
  JOY.x = e.clientX; JOY.y = e.clientY;
  const dx = JOY.x - JOY.x0, dy = JOY.y - JOY.y0, d = Math.hypot(dx, dy), m = Math.min(d, 46), k = d ? m / d : 0;
  $('#svJoy').firstChild.style.transform = `translate(${dx * k}px,${dy * k}px)`;
}
function onPUp(e) { if (e.pointerId !== JOY.id) return; JOY.id = null; JOY.on = false; if (root) $('#svJoy').hidden = true; }
function moveDir() {
  let x = 0, y = 0;
  if (KEYS.has('ArrowLeft') || KEYS.has('KeyA')) x--; if (KEYS.has('ArrowRight') || KEYS.has('KeyD')) x++;
  if (KEYS.has('ArrowUp') || KEYS.has('KeyW')) y--; if (KEYS.has('ArrowDown') || KEYS.has('KeyS')) y++;
  if (JOY.on) { const dx = JOY.x - JOY.x0, dy = JOY.y - JOY.y0, d = Math.hypot(dx, dy); if (d > 8) { x = dx / Math.max(d, 46); y = dy / Math.max(d, 46); return [x, y]; } }
  const d = Math.hypot(x, y); return d ? [x / d, y / d] : [0, 0];   // 대각선도 같은 빠르기
}

// ───────── 로비 = 출격 대기실 (2026-12-06 사용자 개편안 '치복_서바이버즈_로비_UIUX_개편안.md') ─────────
// 고른 사냥터 배경 + 내 캐릭터가 주인공. 설정은 필요할 때만 여는 선택창(sheet). 어두운 바탕 + 금빛 한 가지 강조색
// 탭: 플레이(출격) · 성장(특성 공방) · 도감 · 랭킹. 프로필(휘장 · 해금 · 특성 · 기록 · 도감)은 서버 /api/surv
const LT = [['play', '플레이'], ['grow', '성장'], ['dex', '도감'], ['rank', '랭킹']];
const SEL_K = 'cbt-surv-sel';   // 마지막으로 고른 캐릭터 · 맵 · 난이도 (이 기기)
try { Object.assign(LOBBY, JSON.parse(localStorage.getItem(SEL_K) || '{}')); } catch {}
const selSave = () => { try { localStorage.setItem(SEL_K, JSON.stringify({ ch: LOBBY.ch, map: LOBBY.map, diff: LOBBY.diff })); } catch {} };
const recKey = () => LOBBY.map + ':' + LOBBY.diff;
const bgUrl = m => `assets/img/town/hbg-${m.f}.webp`;
async function profLoad(force) {
  if (LOBBY.P && !force) return LOBBY.P;
  if (!host.api) return (LOBBY.P = svProfile());
  try { LOBBY.P = svFix(await host.api('/api/surv')); LOBBY.err = ''; } catch (e) { LOBBY.err = e.message || '서버에 연결할 수 없어요'; LOBBY.P = null; }
  return LOBBY.P;
}
async function call(path, body, after) {   // 해금 · 특성: 결과 프로필로 다시 그림 (요청 중 버튼 막음)
  if (LOBBY.busy) return; LOBBY.busy = true; paintBusy();
  try { const j = await host.api(path, body); if (j.prof) LOBBY.P = svFix(j.prof); for (const a of j.ach || []) toastIn(`업적 「${a.n}」 +${a.g} 휘장`); host.sfx?.('buy'); after?.(); }
  catch (e) { toastIn(e.message || '문제가 생겼어요. 다시 해 주세요'); host.sfx?.('error'); }
  finally { LOBBY.busy = false; if (LOBBY.sheet) sheetRender(); else lobby(); }
}
const paintBusy = () => root?.querySelectorAll('.sv-lobby button[data-busy]').forEach(b => { b.disabled = true; b.textContent = '…'; });
function selFix(P) {   // 서버 해금 상태로 고른 것 다시 검사 → 안 되면 기본으로
  if (!SV_CHAR_BY[LOBBY.ch] || !P.chars.includes(LOBBY.ch)) LOBBY.ch = 'c01';
  if (!SV_MAP_BY[LOBBY.map] || !svOpen(P, LOBBY.map, 'normal')) LOBBY.map = 'plain';
  if (!SV_DIFF_BY[LOBBY.diff] || !svOpen(P, LOBBY.map, LOBBY.diff)) LOBBY.diff = 'normal';
}
async function lobby(tab) {
  R = null; $('.sv-hud').hidden = true; $('#svJoy').hidden = true; if (tab) LOBBY.tab = tab;
  const P = await profLoad();
  if (!root || R) return;
  if (!P) { $('#svLayer').innerHTML = `<div class="sv-lobby"><header class="sv-lt"><b class="sv-wm">치복 서바이버즈 <small>(테스트)</small></b><button type="button" class="sv-town" data-a="exit">마을로</button></header><div class="sv-lb"><div class="sv-empty"><p>😢 ${esc(LOBBY.err)}</p><button type="button" class="sv-btn" data-a="retry">다시 불러오기</button></div></div></div>`; $('#svLayer').onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'exit') survClose(); if (a === 'retry') profLoad(true).then(() => lobby()); }; return; }
  selFix(P); selSave();
  if (LOBBY.tab === 'adm' && !host.admin) LOBBY.tab = 'play';
  const snap = snapGet(P), body = { play: lobbyPlay, grow: lobbyGrow, dex: lobbyDex, rank: lobbyRank, adm: lobbyAdm }[LOBBY.tab](P, snap);
  const fade = !LOBBY.shown, mfade = LOBBY.lastMap && LOBBY.lastMap !== LOBBY.map; LOBBY.shown = 1; LOBBY.lastMap = LOBBY.map;
  $('#svLayer').innerHTML = `<div class="sv-lobby t-${LOBBY.tab}${fade ? ' fade' : ''}${mfade ? ' mfade' : ''}" style="--bg:url('${bgUrl(SV_MAP_BY[LOBBY.map])}')"><div class="sv-scene"></div><header class="sv-lt"><b class="sv-wm">치복 서바이버즈 <small>(테스트)</small></b><span class="sv-cur" title="생존 휘장 (서바이버즈 안에서만 써요)"><i class="sv-mdl"></i>${nf(P.medals)}</span>${host.test ? `<button type="button" class="sv-dev${LOBBY.short ? ' on' : ''}" data-a="short" title="테스트 서버 전용: 짧은 판 (3분)" aria-pressed="${!!LOBBY.short}">🧪${LOBBY.short ? ' 3분' : ''}</button>` : ''}${host.admin ? `<button type="button" class="sv-dev${LOBBY.tab === 'adm' ? ' on' : ''}" data-a="adm" title="관리자 통계">📊</button>` : ''}<button type="button" class="sv-town" data-a="exit">마을로</button></header>
    <nav class="sv-tabs" role="tablist">${LT.map(([k, n]) => `<button type="button" role="tab" data-tab="${k}"${LOBBY.tab === k ? ' aria-selected="true"' : ''}>${n}</button>`).join('')}</nav>
    <div class="sv-lb">${body}</div>${LOBBY.tab === 'play' ? playFoot(snap) : ''}</div><div class="sv-shwrap" id="svSheet" hidden></div>`;
  $('#svLayer').onclick = e => lobbyClick(e, P, snap);
  if (LOBBY.tab === 'play') heroSize();
  if (LOBBY.tab === 'rank' && !LOBBY.rank) rankLoad();
  if (LOBBY.tab === 'adm' && !ADM.d && !ADM.busy && !ADM.err) admLoad();
  if (LOBBY.sheet) sheetRender();
  host.bgm?.('town');
  // 2026-12-06 사용자: 다시 들어왔는데 하던 판이 있으면 먼저 물어봄 (한 번만, '나중에'면 로비의 이어 하기 버튼으로)
  if (snap && !LOBBY.asked) { LOBBY.asked = 1; const m = SV_MAP_BY[snap.map];
    askIn('하던 판이 있어요. 이어서 하시겠습니까?', `${m?.n || ''} · ${SV_DIFF_BY[snap.diff]?.n || ''} · ${SV_CHAR_BY[snap.ch]?.n || ''} · ${fmtT(snap.R.t / (snap.R.k || 1))}부터`, '이어 하기', '나중에').then(ok => { if (ok && root && !R && snapGet(LOBBY.P)) resumeRun(snap); }); }
}
function lobbyClick(e, P, snap) {
  const q = s => e.target.closest(s);
  const t = q('[data-tab]'); if (t) { host.sfx?.('click'); LOBBY.open = null; return lobby(t.dataset.tab); }
  const df = q('[data-diff]'); if (df) { const d = df.dataset.diff; if (svOpen(P, LOBBY.map, d)) { LOBBY.diff = d; selSave(); host.sfx?.('click'); return lobby(); } return toastIn(`🔒 ${SV_DIFF_BY[d].n}: ${svOpenWhy(P, LOBBY.map, d)} 하면 열려요`); }
  const tl = q('[data-tal]'); if (tl) return call('/api/surv/talent', { k: tl.dataset.tal });
  const on = q('[data-on]'); if (on) { const k = on.dataset.on, list = P.on.includes(k) ? P.on.filter(x => x !== k) : [...P.on, k]; if (list.length > SV_TALENT_ON) return toastIn(`특성은 ${SV_TALENT_ON}개까지 적용할 수 있어요. 하나를 먼저 해제해 주세요`); return call('/api/surv/equip', { on: list }); }
  const dx = q('[data-dex]'); if (dx) { LOBBY.dex = dx.dataset.dex; LOBBY.dexF = ''; return lobby(); }
  const dxf = q('[data-dexf]'); if (dxf) { LOBBY.dexF = dxf.dataset.dexf; return lobby(); }
  const di = q('[data-dexi]'); if (di) return sheetOpen({ k: 'dexi', id: di.dataset.dexi });
  const rd = q('[data-rdiff]'); if (rd) { LOBBY.rdiff = rd.dataset.rdiff; LOBBY.rank = null; return lobby(); }
  const rcd = q('[data-recd]'); if (rcd) { LOBBY.recDiff = rcd.dataset.recd; return lobby(); }
  const a = q('[data-a]')?.dataset.a; if (!a) return;
  if (q('[data-a="chat"]')) return chatOpen();
  host.sfx?.('click');
  if (a === 'exit') return survClose();
  if (a === 'short') { LOBBY.short = !LOBBY.short; return lobby(); }
  if (a === 'adm') return lobby('adm');
  if (a === 'admre') return admLoad(1);
  if (a === 'admall') { ADM.all = !ADM.all; return admLoad(); }
  if (a.startsWith('admd:')) { ADM.days = +a.slice(5); return admLoad(); }
  if (a === 'map') return sheetOpen({ k: 'map', pick: LOBBY.map });
  if (a === 'rmap') return sheetOpen({ k: 'map', pick: LOBBY.rmap, rank: 1 });
  if (a === 'char') return sheetOpen({ k: 'char', pick: LOBBY.ch });
  if (a === 'rew') return sheetOpen({ k: 'rew' });
  if (a === 'rec') { LOBBY.open = LOBBY.open === 'rec' ? null : 'rec'; return lobby(); }
  if (a === 'tal') return lobby('grow');
  if (a === 'resume') return resumeRun(snap);
  if (a === 'go') return goRun(snap);
}
// 출격: 진행 중인 판이 있으면 그 판은 보상 없이 끝난다는 확인 뒤 (서버도 새 판을 만들면 예전 판을 지움)
async function goRun(snap) {
  if (snap && !(await askIn('진행 중인 판을 그만두고 새로 시작할까요?', '그만둔 판은 보상을 받지 못해요.', '새로 시작'))) return;
  const b = $('.sv-start'); if (b) { b.disabled = true; b.innerHTML = '<b>출격 준비 중…</b>'; }
  await startRun();
  if (!R && root) lobby();
}
// ── 플레이: 출격 무대 ──
function lobbyPlay(P, snap) {
  const ch = SV_CHAR_BY[LOBBY.ch], w = SV_WEAPONS[ch.w], mp = SV_MAP_BY[LOBBY.map], df = SV_DIFF_BY[LOBBY.diff], rec = P.rec[recKey()];
  const bossIm = host.monImg?.(mp.boss.img), sil = [mp.m.normal, mp.m.heavy].filter((v, i, a) => a.indexOf(v) === i).map(k => host.monImg?.(k)).filter(Boolean);
  const run = snap && SV_MAP_BY[snap.map];
  return `<section class="sv-arena">
      ${sil.map((im, i) => `<img class="sv-sil s${i}" src="${im.src}" alt="">`).join('')}
      <div class="sv-plate map"><b>${mp.n}</b><small>${df.n} · 15분 생존</small></div>
      <button type="button" class="sv-chg map" data-a="map">사냥터 변경 ›</button>
      <button type="button" class="sv-mchat lob" data-a="chat" aria-label="마을 채팅 열기"></button>
      <canvas class="sv-hero" id="svHero"></canvas>
      ${bossIm ? `<div class="sv-aboss"><img src="${bossIm.src}" alt=""><span><small>최종 보스</small><b>${mp.boss.n}</b></span></div>` : ''}
      <div class="sv-plate ch"><b>${ch.n}</b><small><span class="sv-wi">${w.i}</span>${w.n}</small><button type="button" class="sv-chg" data-a="char">캐릭터 변경 ›</button></div>
    </section>
    <section class="sv-ctl">
      <div class="sv-seg" role="radiogroup" aria-label="난이도">${SV_DIFFS.map(d => { const op = svOpen(P, mp.id, d.id); return `<button type="button" role="radio" data-diff="${d.id}" aria-checked="${d.id === df.id}"${op ? '' : ' class="lk"'}>${op ? '' : '<i class="sv-lock"></i>'}${d.n}</button>`; }).join('')}</div>
      <button type="button" class="sv-row" data-a="rec" aria-expanded="${LOBBY.open === 'rec'}"><span>최고 기록</span><b>${rec ? `${fmtT(rec.t)} · ${nf(rec.k)}마리${rec.c ? ' · 클리어' : ''}` : '아직 없어요'}</b><em>${LOBBY.open === 'rec' ? '접기' : '상세'}</em></button>
      ${LOBBY.open === 'rec' && rec ? `<div class="sv-recd"><span>최고 레벨 <b>${rec.lv}</b></span><span>클리어 <b>${rec.c}번</b></span><span>보스 최단 <b>${rec.b != null ? fmtT(rec.b) : '—'}</b></span></div>` : ''}
      <div class="sv-two"><button type="button" class="sv-row" data-a="tal"><span>특성</span><b>${P.on.length}개 적용 중</b><em>›</em></button><button type="button" class="sv-row" data-a="rew"><span>보상</span><b>×${df.rew}${P.first[recKey()] ? '' : ' · 첫 클리어'}</b><em>›</em></button></div>
      ${run ? `<p class="sv-runinfo">진행 중인 판: ${run.n} · ${SV_DIFF_BY[snap.diff]?.n} · ${SV_CHAR_BY[snap.ch]?.n} · ${fmtT(snap.R.t / (snap.R.k || 1))}</p>` : ''}
    </section>`;
}
function playFoot(snap) {
  if (snap) return `<footer class="sv-lf two"><button type="button" class="sv-start" data-a="resume"><b>이어 하기</b><small>${fmtT(snap.R.t / (snap.R.k || 1))}부터</small></button><button type="button" class="sv-btn ghost" data-a="go">새로 시작</button></footer>`;
  return `<footer class="sv-lf"><button type="button" class="sv-start" data-a="go"><b>전투 시작</b></button></footer>`;
}
// 무대의 캐릭터: 본게임 그림(drawPlayer) 그대로, 가만히 숨쉬는 모습. 로비가 보이는 동안 매 장면 다시 그림
let HERO = null;
function heroSize() {
  const c = $('#svHero'); if (!c) { HERO = null; return; }
  const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
  c.width = Math.max(1, Math.round(r.width * d)); c.height = Math.max(1, Math.round(r.height * d));
  HERO = { c, x: c.getContext('2d'), d, w: r.width, h: r.height, ch: SV_CHAR_BY[LOBBY.ch] };
}
function drawHero(t) {
  if (!HERO || !HERO.c.isConnected) return;
  const { x, d, w, h } = HERO; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
  const s = Math.max(.8, Math.min(h * .5 / 78, w * .5 / 50, 7)), fy = Math.min(h - 16, h * .5 + 40 * s), cx = w * .5;   /* 2026-12-06 사용자: 가운데에 크게 (몸 키 약 78) */   /* 2026-12-06 사용자: 캐릭터는 가운데 */   /* 발은 아래 명판 위 · 모자는 위 명판 아래 · 무기가 오른쪽 보스 자리까지 안 닿게 */   // 큰 모자 · 무기까지 칸 안에 (모자 포함 키 약 90 · 무기 포함 반너비 약 50)
  x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(cx, fy, 20 * s, 5 * s, 0, 0, 7); x.fill();
  host.drawPlayer?.(x, cx, fy, { cls: HERO.ch.cls, dir: 1, moving: false, t, s });
}
// 작은 초상 (캐릭터 선택창): 한 번만 그림
function portraits() {
  root.querySelectorAll('canvas[data-por]').forEach(c => {
    const ch = SV_CHAR_BY[c.dataset.por], r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!ch || !r.width) return;
    c.width = r.width * d; c.height = r.height * d; const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0);
    host.drawPlayer?.(x, r.width / 2, r.height * .95, { cls: ch.cls, dir: 1, moving: false, t: 0, s: Math.min(r.height * .9 / 72, r.width * .8 / 50) });
  });
}
// ── 선택창 (아래에서 올라오는 시트, PC도 같은 칸 안) ──
function sheetOpen(o) { LOBBY.sheet = { ...o, anim: 1 }; sheetRender(); }
function sheetClose() { LOBBY.sheet = null; const el = $('#svSheet'); if (el) { el.hidden = true; el.innerHTML = ''; } }
function sheetRender() {
  const S = LOBBY.sheet, el = $('#svSheet'), P = LOBBY.P; if (!S || !el || !P) return;
  const v = { map: sheetMap, char: sheetChar, rew: sheetRew, dexi: sheetDex }[S.k](P, S);
  const sc = el.querySelector?.('.sv-shb')?.scrollTop || 0;   // 고를 때 다시 그려도 스크롤 그대로
  el.hidden = false;
  el.innerHTML = `<div class="sv-shbg" data-x="close"></div><div class="sv-sh${S.anim ? ' up' : ''}" role="dialog" aria-modal="true" aria-label="${v.t}"><header><b>${v.t}</b><button type="button" class="sv-shx" data-x="close" aria-label="닫기">✕</button></header><div class="sv-shb">${v.body}</div>${v.foot ? `<footer>${v.foot}</footer>` : ''}</div>`;
  el.onclick = e => {
    e.stopPropagation();
    const x = e.target.closest('[data-x]')?.dataset.x; if (!x) return;
    if (x === 'close') { host.sfx?.('close'); return sheetClose(); }
    if (x.startsWith('pick:')) { S.pick = x.slice(5); host.sfx?.('click'); return sheetRender(); }
    if (x === 'okmap') { if (S.rank) { LOBBY.rmap = S.pick; LOBBY.rank = null; } else { LOBBY.map = S.pick; if (!svOpen(P, LOBBY.map, LOBBY.diff)) LOBBY.diff = 'normal'; } selSave(); sheetClose(); host.sfx?.('buy'); return lobby(); }
    if (x === 'okchar') { LOBBY.ch = S.pick; selSave(); sheetClose(); host.sfx?.('buy'); return lobby(); }
    if (x === 'unlock') return call('/api/surv/unlock', { id: S.pick });
  };
  const first = S.anim; S.anim = 0;
  if (!first) { const b = el.querySelector?.('.sv-shb'); if (b) b.scrollTop = sc; }
  if (first) el.querySelector('.sv-shb .on')?.scrollIntoView?.({ block: 'nearest' });
  if (first) el.querySelector('.sv-shx')?.focus({ preventScroll: true });
  if (S.k === 'char') portraits();
}
function sheetMap(P, S) {
  const m = SV_MAP_BY[S.pick] || SV_MAPS[0], op = svOpen(P, m.id, 'normal'), bossIm = host.monImg?.(m.boss.img), d = S.rank ? SV_DIFF_BY[LOBBY.rdiff || 'normal'] : SV_DIFF_BY[LOBBY.diff];
  const recs = SV_DIFFS.map(dd => { const r = P.rec[m.id + ':' + dd.id]; return `<span>${dd.n} <b>${r ? (r.c ? `클리어 ${r.c}번` : fmtT(r.t)) : '—'}</b></span>`; }).join('');
  const list = SV_MAPS.map(x => { const o = svOpen(P, x.id, 'normal'), c = P.rec[x.id + ':normal']?.c; return `<button type="button" class="sv-mt${x.id === m.id ? ' on' : ''}${o ? '' : ' lk'}" data-x="pick:${x.id}" style="--bg:url('${bgUrl(x)}')"><b>${x.n}</b>${c ? '<i class="sv-ck">클리어</i>' : o ? '' : '<i class="sv-lock"></i>'}</button>`; }).join('');
  return { t: S.rank ? '랭킹 사냥터' : '사냥터 선택',
    body: `<div class="sv-mts">${list}</div><div class="sv-det"><div class="sv-dh">${bossIm ? `<img src="${bossIm.src}" alt="">` : ''}<div><small>최종 보스</small><b>${m.boss.n}</b><small>15분 버티면 나와요 · 2분 안에 쓰러뜨리면 클리어</small></div></div>
      ${op ? `<div class="sv-recs">${recs}</div>${S.rank ? '' : `<p class="sv-mute">${d.n} 보상 ×${d.rew}${P.first[m.id + ':' + d.id] ? '' : ` · 첫 클리어 +${d.first} 휘장`}</p>`}` : `<p class="sv-lkw"><i class="sv-lock"></i>${svOpenWhy(P, m.id, 'normal')} 하면 열려요</p>`}</div>`,
    foot: `<button type="button" class="sv-btn ghost" data-x="close">취소</button><button type="button" class="sv-btn main" data-x="okmap"${op || S.rank ? '' : ' disabled'}>${S.rank ? '이 사냥터 보기' : '이 사냥터로'}</button>` };
}
function sheetChar(P, S) {
  const c = SV_CHAR_BY[S.pick] || SV_CHARS[0], own = P.chars.includes(c.id), w = SV_WEAPONS[c.w], need = svCharNeed(P, c.id);
  const card = x => `<button type="button" class="sv-cc${x.id === c.id ? ' on' : ''}${P.chars.includes(x.id) ? '' : ' lk'}" data-x="pick:${x.id}"><canvas data-por="${x.id}"></canvas><b>${x.n}</b>${P.chars.includes(x.id) ? '' : '<i class="sv-lock"></i>'}</button>`;
  const mine = SV_CHARS.filter(x => P.chars.includes(x.id)), lock = SV_CHARS.filter(x => !P.chars.includes(x.id));
  const pas = SV_PASSIVES[Object.keys(SV_PASSIVES).find(k => SV_PASSIVES[k].w === c.w)];
  return { t: '캐릭터 선택',
    body: `<div class="sv-ccs">${mine.map(card).join('')}</div>${lock.length ? `<h5 class="sv-h5">잠긴 캐릭터 ${lock.length}</h5><div class="sv-ccs">${lock.map(card).join('')}</div>` : ''}
      <div class="sv-det"><div class="sv-dh"><div><b>${c.n}</b><small>${c.d}</small></div></div>
        <div class="sv-kv"><span>시작 무기</span><b>${w.i} ${w.n}</b><small>${w.d}</small></div>
        ${pas ? `<div class="sv-kv"><span>짝 패시브 (진화에 필요)</span><b>${pas.i} ${pas.n}</b></div>` : ''}
        ${own ? '' : `<div class="sv-kv"><span>해금</span><b>${c.needTx} ${need ? '<em class="ok">달성</em>' : '<em class="no">아직</em>'}</b><small>생존 휘장 ${nf(c.cost)}개 (지금 ${nf(P.medals)}개)</small><button type="button" class="sv-btn" data-x="unlock" data-busy${need && P.medals >= c.cost && !LOBBY.busy ? '' : ' disabled'}>휘장 ${nf(c.cost)}개로 해금</button></div>`}
      </div>`,
    foot: `<button type="button" class="sv-btn ghost" data-x="close">취소</button><button type="button" class="sv-btn main" data-x="okchar"${own ? '' : ' disabled'}>${own ? '이 캐릭터로' : '먼저 해금해 주세요'}</button>` };
}
function sheetRew(P) {
  const d = SV_DIFF_BY[LOBBY.diff], key = recKey(), first = P.first[key];
  return { t: '보상 상세',
    body: `<div class="sv-det"><div class="sv-kv"><span>받는 것</span><b>생존 휘장</b><small>서바이버즈 안에서만 써요 (특성 · 캐릭터 해금). 본게임에는 아무것도 주지 않아요.</small></div>
      <div class="sv-kv"><span>${SV_MAP_BY[LOBBY.map].n} · ${d.n}</span><b>보상 ×${d.rew}</b></div>
      <div class="sv-kv"><span>첫 클리어 보너스</span><b>${first ? '이미 받았어요' : `+${d.first} 휘장`}</b></div>
      <div class="sv-kv"><span>한 판 계산 (판이 끝난 뒤 서버가 정해요)</span><small>버틴 6초마다 1 · 20마리마다 1 · 엘리트 하나에 15 · 클리어 100 → × 난이도 배율<br>실패하면 60%, 2분 안에 끝나면 없음</small></div></div>`,
    foot: `<button type="button" class="sv-btn main" data-x="close">확인</button>` };
}
// ── 성장: 특성 공방 ──
function lobbyGrow(P) {
  const rows = SV_TALENTS.map(t => {
    const lv = P.tal[t.id] || 0, max = lv >= SV_TALENT_MAX, cost = SV_TALENT_COST[lv], on = P.on.includes(t.id), can = !max && P.medals >= cost;
    return `<div class="sv-tal${on ? ' on' : ''}${can ? ' can' : ''}"><span class="sv-ti">${t.i}</span><div class="sv-tm"><b>${t.n}</b><i class="sv-pips" aria-label="${lv}/${SV_TALENT_MAX}단계">${Array.from({ length: SV_TALENT_MAX }, (_, i) => `<em${i < lv ? ' class="f"' : ''}></em>`).join('')}</i><small>${lv ? t.d(lv) : '아직 배우지 않았어요'}</small>
      ${lv ? `<button type="button" class="sv-onb${on ? ' on' : ''}" data-on="${t.id}" aria-pressed="${on}">${on ? '적용 중' : '적용하기'}</button>` : ''}</div>
      <div class="sv-tb">${max ? '<span class="sv-max">최대 단계</span>' : `<small>다음 ${t.d(lv + 1)}</small><button type="button" class="sv-btn${can ? ' main' : ''}" data-tal="${t.id}" data-busy${can && !LOBBY.busy ? '' : ' disabled'}>휘장 ${nf(cost)}</button>${can ? '' : `<small class="sv-no">${nf(cost - P.medals)}개 모자라요</small>`}`}</div></div>`;
  }).join('');
  return `<div class="sv-gh"><span>보유 휘장 <b>${nf(P.medals)}</b></span><span>적용 <b>${P.on.length} / ${SV_TALENT_ON}</b></span></div><p class="sv-mute pad">적용한 특성은 판을 시작할 때 고정돼요.</p><div class="sv-tals">${rows}</div>`;
}
// ── 도감 ──
const DEX_T = [['w', '무기'], ['p', '패시브'], ['e', '진화'], ['m', '몬스터'], ['ach', '업적'], ['rec', '기록']];
function monList() { const seen = new Set(), out = []; for (const m of SV_MAPS) for (const i of [...Object.values(m.m), m.boss.img]) if (!seen.has(i)) { seen.add(i); out.push({ i, m, boss: i === m.boss.img }); } return out; }
function dexCount(P, k) {
  if (k === 'w') return [Object.keys(P.col.w).length, 12]; if (k === 'p') return [Object.keys(P.col.p).length, 13]; if (k === 'e') return [Object.keys(P.col.e).length, 12];
  if (k === 'm') { const L = monList(); return [L.filter(x => P.col.m[x.i]).length, L.length]; } if (k === 'ach') return [Object.keys(P.ach).length, SV_ACH.length];
  return [Object.keys(P.rec).length, SV_MAPS.length * SV_DIFFS.length];
}
function lobbyDex(P) {
  const k = LOBBY.dex || 'w', [n, all] = dexCount(P, k);
  const tabs = `<div class="sv-sub" role="tablist">${DEX_T.map(([t, nm]) => { const [a, b] = dexCount(P, t); return `<button type="button" role="tab" data-dex="${t}"${t === k ? ' aria-selected="true"' : ''}>${nm} <small>${a}/${b}</small></button>`; }).join('')}</div>`;
  let body = '';
  const tile = (id, got, ic, nm, extra = '') => `<button type="button" class="sv-dt${got ? '' : ' no'}" data-dexi="${k}:${id}"><span class="sv-dti">${ic}</span><b>${got ? nm : '???'}</b>${extra}</button>`;
  if (k === 'w') body = Object.entries(SV_WEAPONS).map(([id, D]) => tile(id, P.col.w[id], D.i, D.n)).join('');
  if (k === 'p') body = Object.entries(SV_PASSIVES).map(([id, D]) => tile(id, P.col.p[id], D.i, D.n)).join('');
  if (k === 'e') body = Object.entries(SV_EVOS).map(([id, E]) => tile(id, P.col.e[id], P.col.e[id] ? E.i : `<span class="sv-silh">${E.i}</span>`, E.n)).join('');
  if (k === 'm') body = monList().map(x => { const im = host.monImg?.(x.i), got = P.col.m[x.i]; return tile(x.i, got, im ? `<img src="${im.src}" alt="">` : '👾', x.boss ? x.m.boss.n : monName(x.i), x.boss ? '<em class="sv-bt">보스</em>' : ''); }).join('');
  if (k === 'ach') {
    const f = LOBBY.dexF || 'all', L = SV_ACH.filter(a => f === 'all' || (f === 'done' ? P.ach[a.id] : !P.ach[a.id]));
    return `${tabs}<div class="sv-seg sm">${[['all', '전체'], ['todo', '진행 중'], ['done', '완료']].map(([x, nm]) => `<button type="button" data-dexf="${x}" aria-checked="${x === f}">${nm}</button>`).join('')}</div><ul class="sv-list">${L.map(a => `<li class="${P.ach[a.id] ? 'done' : ''}"><b>${a.n}</b><span>${P.ach[a.id] ? '완료' : `휘장 ${a.g}`}</span></li>`).join('') || '<li class="sv-mute">없어요</li>'}</ul>`;
  }
  if (k === 'rec') {
    const dd = LOBBY.recDiff || 'normal';
    return `${tabs}<div class="sv-seg sm">${SV_DIFFS.map(d => `<button type="button" data-recd="${d.id}" aria-checked="${d.id === dd}">${d.n}</button>`).join('')}</div><ul class="sv-list">${SV_MAPS.map(m => { const r = P.rec[m.id + ':' + dd]; return `<li><b>${m.n}</b><span>${r ? `${fmtT(r.t)} · ${nf(r.k)}마리 · Lv.${r.lv}${r.c ? ` · 클리어 ${r.c}${r.b != null ? ` (보스 ${fmtT(r.b)})` : ''}` : ''}` : '—'}</span></li>`; }).join('')}</ul><p class="sv-mute pad">누적 ${nf(P.st.runs)}판 · ${nf(P.st.kills)}마리 · 클리어 ${nf(P.st.clears)}번</p>`;
  }
  return `${tabs}<p class="sv-mute pad">발견 ${n} / ${all} · 눌러서 자세히</p><div class="sv-dg">${body}</div>`;
}
function sheetDex(P, S) {
  const [k, id] = S.id.split(':');
  let t = '', b = '';
  if (k === 'w') { const D = SV_WEAPONS[id], got = P.col.w[id], ev = SV_EVOS[SV_EVO_OF[id]]; t = got ? `${D.i} ${D.n}` : '??? 무기'; b = got ? `<div class="sv-kv"><span>설명</span><small>${D.d}</small></div><div class="sv-kv"><span>사용</span><b>${got}판</b></div>${ev ? `<div class="sv-kv"><span>진화</span><b>${P.col.e[SV_EVO_OF[id]] ? `${ev.i} ${ev.n}` : '???'}</b></div>` : ''}` : '<p class="sv-mute">레벨업 선택에서 한 번 고르면 열려요.</p>'; }
  if (k === 'p') { const D = SV_PASSIVES[id], got = P.col.p[id]; t = got ? `${D.i} ${D.n}` : '??? 패시브'; b = got ? `<div class="sv-kv"><span>1단계 효과</span><small>${D.d(1)}</small></div>${D.w ? `<div class="sv-kv"><span>짝 무기</span><b>${SV_WEAPONS[D.w].i} ${SV_WEAPONS[D.w].n}</b></div>` : ''}<div class="sv-kv"><span>사용</span><b>${got}판</b></div>` : '<p class="sv-mute">레벨업 선택에서 한 번 고르면 열려요.</p>'; }
  if (k === 'e') { const E = SV_EVOS[id], got = P.col.e[id], W0 = SV_WEAPONS[E.w], P0 = SV_PASSIVES[E.pa]; t = got ? `${E.i} ${E.n}` : '??? 진화'; b = `<div class="sv-combo"><span>${W0.i}<small>${W0.n} Lv.${SV_CFG.wMax}</small></span><i>+</i><span>${P0.i}<small>${P0.n}</small></span><i>→</i><span>${got ? E.i : '?'}<small>${got ? E.n : '???'}</small></span></div><p class="sv-mute">${SV_CFG.evoMin}분 뒤 엘리트 상자에서 진화해요.</p>${got ? `<div class="sv-kv"><span>효과</span><small>${E.d}</small></div><div class="sv-kv"><span>진화</span><b>${got}번</b></div>` : ''}`; }
  if (k === 'm') { const x = monList().find(o => o.i === id), got = P.col.m[id], im = host.monImg?.(id); t = got ? (x.boss ? x.m.boss.n : monName(id)) : '???'; b = `<div class="sv-dh">${im ? `<img class="${got ? '' : 'no'}" src="${im.src}" alt="">` : ''}<div><small>${x.boss ? '최종 보스' : '몬스터'}</small><b>${x.m.n}</b><small>${got ? '만나서 쓰러뜨렸어요' : '아직 쓰러뜨리지 못했어요'}</small></div></div>`; }
  return { t, body: `<div class="sv-det">${b}</div>`, foot: `<button type="button" class="sv-btn main" data-x="close">확인</button>` };
}
const MON_NAME = { rat: '풀쥐', hen: '꼬꼬닭', boar: '멧돼지', wolf: '늑대', shroom: '버섯', eagle: '독수리', bear: '곰', vine: '덩굴', golem: '바위 골렘', turtle: '돌 거북', ogolem: '광석 골렘', drone: '녹슨 드론', fixbot: '수리 로봇', guard: '경비 로봇', bat: '박쥐', spider: '광산 거미', slime: '독성 슬라임', snake: '독 뱀', croc: '늪지 악어', gdrone: '톱니 드론', cdoll: '태엽 인형', cknight: '태엽 기사', inkm: '잉크 괴물', grimoire: '마법서', pgolem: '종이 골렘' };
const monName = i => MON_NAME[i] || i;
// ── 랭킹 ──
function lobbyRank() {
  LOBBY.rmap ||= LOBBY.map; LOBBY.rdiff ||= 'normal';
  const R0 = LOBBY.rank, m = SV_MAP_BY[LOBBY.rmap], sc = r => r.clear ? `<b>${fmtT(r.boss)}</b><small>보스 처치</small>` : `<b>${fmtT(r.t)}</b><small>버팀</small>`;
  const row = (r, i) => `<li class="${i <= 3 ? 'top t' + i : ''}"><span class="sv-rk">${i}</span><span class="sv-rn"><b>${esc(r.nick)}</b><small>${SV_CHAR_BY[r.ch]?.n || ''} · ${nf(r.kills)}마리</small></span><span class="sv-rv">${sc(r)}</span></li>`;
  const head = `<div class="sv-rh"><button type="button" class="sv-row" data-a="rmap"><span>사냥터</span><b>${m.n}</b><em>변경 ›</em></button><div class="sv-seg">${SV_DIFFS.map(d => `<button type="button" data-rdiff="${d.id}" aria-checked="${d.id === LOBBY.rdiff}">${d.n}</button>`).join('')}</div></div>`;
  let list;
  if (!R0) list = '<div class="sv-empty"><p>불러오는 중…</p></div>';
  else if (R0.err) list = `<div class="sv-empty"><p>😢 ${esc(R0.err)}</p><button type="button" class="sv-btn" data-rdiff="${LOBBY.rdiff}">다시 불러오기</button></div>`;
  else if (!R0.list.length) list = '<div class="sv-empty"><p>아직 기록이 없어요. 첫 번째가 되어 보세요!</p></div>';
  else list = `<div class="sv-me">${R0.me ? `내 순위 <b>${R0.me.rank}위</b> / ${nf(R0.total)}명 · ${R0.me.clear ? `보스 ${fmtT(R0.me.boss)}` : `${fmtT(R0.me.t)} 버팀`}` : '내 기록이 아직 없어요'}</div><ol class="sv-rank">${R0.list.map((r, i) => row(r, i + 1)).join('')}</ol>`;
  return `${head}<p class="sv-mute pad">클리어한 기록이 먼저(보스를 빨리 잡은 순), 그다음 오래 버틴 순</p>${list}`;
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
async function rankLoad() {
  const key = LOBBY.rmap + ':' + LOBBY.rdiff;
  try { const j = host.api ? await host.api(`/api/surv/rank?map=${LOBBY.rmap}&diff=${LOBBY.rdiff}`) : { list: [] }; if (key === LOBBY.rmap + ':' + LOBBY.rdiff) LOBBY.rank = j; }
  catch (e) { LOBBY.rank = { err: e.message || '불러오지 못했어요' }; }
  if (root && !R && LOBBY.tab === 'rank') lobby();
}
// ── 📊 관리자 통계 (2026-12-06 지시서): 열 때 · 기간 바꿀 때 · 새로 고침 누를 때만 서버에서 읽음 (자동 갱신 없음) ──
const ADM = { days: 7, all: false, d: null, busy: false, err: '' };
async function admLoad(fresh) {
  ADM.busy = true; ADM.err = ''; if (root && !R && LOBBY.tab === 'adm') lobby();
  try { ADM.d = await host.api(`/api/surv/admin?days=${ADM.days}&all=${ADM.all ? 1 : 0}${fresh ? '&fresh=1' : ''}`); }
  catch (e) { ADM.err = e.message || '불러오지 못했어요'; }
  ADM.busy = false; if (root && !R && LOBBY.tab === 'adm') lobby();
}
const CAUSE_N = { boss: '보스', shot: '적 투사체', timeout: '보스 시간 초과', hz: '보스 장판', '?': '알 수 없음' };
const causeN = k => CAUSE_N[k] || SV_ENEMIES[k]?.n || k;
const wN = k => { const D = SV_WEAPONS[k]; return D ? `${D.i} ${D.n}` : k; }, pN = k => { const D = SV_PASSIVES[k]; return D ? `${D.i} ${D.n}` : k; }, eN = k => { const D = SV_EVOS[k]; return D ? `${D.i} ${D.n}` : k; };
function lobbyAdm() {
  const D = ADM.d, top = `<div class="sv-adh"><div class="sv-seg sm">${[1, 7, 30, 90].map(n => `<button type="button" data-a="admd:${n}" aria-checked="${ADM.days === n}">${n === 1 ? '오늘' : n + '일'}</button>`).join('')}</div><button type="button" class="sv-btn" data-a="admre">새로 고침</button></div><label class="sv-adck"><input type="checkbox" data-a="admall"${ADM.all ? ' checked' : ''}> 짧은 판 · 테스트 계정도 보기</label>`;
  if (ADM.err) return `${top}<div class="sv-empty"><p>😢 ${esc(ADM.err)}</p></div>`;
  if (!D) return `${top}<div class="sv-empty"><p>불러오는 중…</p></div>`;
  if (!D.rows) return `${top}<div class="sv-empty"><p>이 기간에 끝난 판이 없어요</p></div>`;
  const bar = v => `<i class="sv-abar"><i style="width:${Math.min(100, v)}%"></i></i>`;
  const tbl = (h, rows) => `<div class="sv-atw"><table class="sv-at"><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr>${rows.join('')}</table></div>`;
  const sec = (t, body, note) => `<section class="sv-asec"><h4>${t}</h4>${body}${note ? `<p class="sv-mute">${note}</p>` : ''}</section>`;
  const T = D.tot, cs = D.cause.reduce((a, b) => a + b[1], 0) || 1;
  return `${top}
    <div class="sv-akpi"><span>판<b>${nf(D.rows)}${D.cap ? '+' : ''}</b></span><span>사람<b>${nf(D.users)}</b></span><span>클리어<b>${T.clear}%</b></span><span>사망<b>${T.dead}%</b></span><span>포기<b>${T.quit}%</b></span><span>평균 생존<b>${fmtT(T.t)}</b></span><span>평균 레벨<b>${T.lv}</b></span><span>평균 처치<b>${nf(T.kl)}</b></span><span>받은 피해<b>${nf(D.hurt)}</b></span><span>휘장/판<b>${nf(D.medals)}</b></span><span>보스전<b>${nf(D.boss.n)}판</b></span><span>보스 평균<b>${D.boss.t}초</b></span></div>
    ${sec('🗡️ 무기', tbl(['무기', '고른 판', '클리어', '평균 Lv', '피해 몫', '초당 피해', '진화'], D.w.map(o => `<tr><td>${wN(o.k)}</td><td>${o.pick}%<small>${nf(o.n)}</small></td><td>${o.clear}%</td><td>${o.lv}</td><td>${bar(o.share)}${o.share}%</td><td>${nf(o.dps)}</td><td>${o.evo}%</td></tr>`)), '피해 몫 = 그 무기를 고른 판에서 전체 피해 중 그 무기가 낸 비율 평균')}
    ${sec('🪶 패시브', tbl(['패시브', '고른 판', '클리어', '평균 Lv'], D.p.map(o => `<tr><td>${pN(o.k)}</td><td>${o.pick}%<small>${nf(o.n)}</small></td><td>${o.clear}%</td><td>${o.lv}</td></tr>`)))}
    ${sec('⭐ 진화', D.e.length ? tbl(['진화 무기', '판'], D.e.map(([k, n]) => `<tr><td>${eN(k)}</td><td>${nf(n)}</td></tr>`)) : '<p class="sv-mute">아직 없어요</p>')}
    ${sec('🧩 무기 조합 (많이 쓴 15개)', tbl(['조합', '판', '클리어', '평균 생존'], D.combo.map(o => `<tr><td class="sv-acb">${o.k.split('+').map(k => SV_WEAPONS[k]?.i || k).join(' ')}</td><td>${nf(o.n)}</td><td>${o.clear}%</td><td>${fmtT(o.t)}</td></tr>`)))}
    ${sec('🗺️ 사냥터 · 난이도', tbl(['사냥터', '판', '클리어', '사망', '평균 생존', 'Lv'], D.md.map(o => { const [m, d] = o.k.split(':'); return `<tr><td>${SV_MAP_BY[m]?.n || m} <small>${SV_DIFF_BY[d]?.n || d}</small></td><td>${nf(o.n)}</td><td>${o.clear}%</td><td>${o.dead}%</td><td>${fmtT(o.t)}</td><td>${o.lv}</td></tr>`; })))}
    ${sec('🧍 캐릭터', tbl(['캐릭터', '판', '클리어', '평균 생존', '처치'], D.ch.map(o => `<tr><td>${SV_CHAR_BY[o.k]?.n || o.k}</td><td>${nf(o.n)}</td><td>${o.clear}%</td><td>${fmtT(o.t)}</td><td>${nf(o.kl)}</td></tr>`)))}
    ${sec('💀 사망 원인', D.cause.length ? tbl(['원인', '판', '비율'], D.cause.map(([k, n]) => `<tr><td>${causeN(k)}</td><td>${nf(n)}</td><td>${bar(n / cs * 100)}${Math.round(n / cs * 100)}%</td></tr>`)) : '<p class="sv-mute">없어요</p>', '마지막으로 맞은 것 기준')}
    ${sec('🔥 영구 특성 (켠 판)', D.tal.length ? tbl(['특성', '판', '평균 단계'], D.tal.map(o => `<tr><td>${SV_TALENT_BY[o.k] ? `${SV_TALENT_BY[o.k].i || ''} ${SV_TALENT_BY[o.k].n}` : o.k}</td><td>${nf(o.n)}</td><td>${o.lv}</td></tr>`)) : '<p class="sv-mute">없어요</p>')}
    ${sec('🕘 최근 20판', tbl(['언제', '판', '결과', '무기'], D.recent.map(r => { let w = []; try { w = JSON.parse(r.w); } catch {} const ago = Math.round((Date.now() - r.at) / 60000); return `<tr><td>${ago < 60 ? ago + '분 전' : Math.round(ago / 60) + '시간 전'}</td><td>${SV_MAP_BY[r.map]?.n || r.map} · ${SV_CHAR_BY[r.ch]?.n || r.ch}<small>#${r.uid} · Lv.${r.lv} · ${nf(r.kills)}마리</small></td><td>${r.res === 'clear' ? '🏆 클리어' : r.res === 'quit' ? '🏳️ 포기' : '💀 ' + causeN(r.cause)}<small>${fmtT(r.t)}</small></td><td class="sv-acb">${w.map(x => (SV_WEAPONS[x[0]]?.i || '') + (x[3] ? '★' : x[1])).join(' ')}</td></tr>`; })))}
    ${D.ver.length > 1 ? sec('🔖 게임 버전', tbl(['버전', '판'], D.ver.map(([v, n]) => `<tr><td>${esc(v)}</td><td>${nf(n)}</td></tr>`))) : ''}
    <p class="sv-mute pad">판이 끝날 때 한 줄씩 저장 · 이 화면은 열거나 누를 때만 읽어요 (30초 기억)${D.cap ? ' · 기간 안 최근 5,000판만 셈' : ''}</p>`;
}
// 확인 창 (로비 안)
function askIn(title, sub, ok, no = '취소') {
  return new Promise(res => {
    const el = document.createElement('div'); el.className = 'sv-ask';
    el.innerHTML = `<div class="sv-askc" role="alertdialog"><b>${title}</b><small>${sub}</small><div><button type="button" class="sv-btn ghost" data-v="0">${no}</button><button type="button" class="sv-btn main" data-v="1">${ok}</button></div></div>`;
    el.onclick = e => { const v = e.target.closest('[data-v]')?.dataset.v; if (v == null && e.target !== el) return; el.remove(); res(v === '1'); };
    $('#svStage').append(el); el.querySelector('[data-v="1"]').focus();
  });
}

// ───────── 판 시작 · 이어 하기 ─────────
async function startRun() {
  if (LOBBY.busy) return;
  const P = LOBBY.P, ch = SV_CHAR_BY[LOBBY.ch] || SV_CHARS[0];
  let run = { id: 'local', tal: {}, k: LOBBY.short && host.test ? .2 : 1 };
  if (host.api) {
    LOBBY.busy = true;
    try { const j = await host.api('/api/surv/start', { map: LOBBY.map, diff: LOBBY.diff, ch: ch.id, short: LOBBY.short && host.test ? 1 : 0 }); run = j.run; if (j.prof) LOBBY.P = svFix(j.prof); }
    catch (e) { LOBBY.busy = false; toastIn(e.message || '시작하지 못했어요'); return; }
    LOBBY.busy = false;
  }
  snapDel();
  const map = SV_MAP_BY[LOBBY.map], diff = SV_DIFF_BY[LOBBY.diff];
  R = newRun(ch, map, diff, run);
  addWeapon(ch.w); stats(); R.hp = R.S.hp;
  beginPlay();
}
function newRun(ch, map, diff, run) {
  return {
    st: 'play', ch, map, diff, run: run.id, tal: run.tal || {}, tk: 0, t: 0, k: run.k || 1, runSec: SV_CFG.runSec * (run.k || 1), x: SV_CFG.map / 2, y: SV_CFG.map / 2, dir: 1, moving: false, face: [1, 0],
    hp: 0, lv: 1, xp: 0, need: svNeed(1), kills: 0, picks: 0, reroll: SV_CFG.reroll, skip: SV_CFG.skip, queue: 0, inv: 0, hurt: 0,
    w: [], p: [], bonusAtk: 0, en: [], shots: [], pools: [], marks: [], eb: [], bz: [], dl: [], gems: [], items: [], fx: [], nums: [], pt: [], flash: 0,
    acc: 0, eid: 0, cast: 0, boss: null, bossAt: 0, end: null, dmg: {}, eliteN: 0, eliteK: 0, sup: 0, evN: 0, evLast: '', evoN: 0, kinds: {}, obs: makeObs(map), mi: Math.max(0, SV_MAPS.indexOf(map)),
  };
}
function beginPlay() {
  $('#svLayer').innerHTML = ''; $('#svLayer').onclick = null; $('.sv-hud').hidden = false; $('#svBoss').hidden = !R.boss; if (R.boss) $('#svBossN').textContent = '👑 ' + R.map.boss.n;
  GRASS = null; PAT = null;   // 맵마다 바닥 색
  host.sfx?.('warp'); host.bgm?.('hunt-' + R.map.f); slotsHtml();
  try { if (!localStorage.getItem('cbt-surv-tip')) { localStorage.setItem('cbt-surv-tip', '1'); toastIn(matchMedia('(pointer: coarse)').matches ? '화면을 누르고 끌면 움직여요 · 공격은 저절로!' : '방향키 · WASD로 움직여요 · 공격은 저절로! (Esc 일시정지)'); } } catch {}
}
// 이어 하기: 이 기기에 5초마다 판 상태를 저장 (cbt-surv-snap). 30분 안 · 서버의 진행 중 판과 같으면 이어서
const SNAP_K = 'cbt-surv-snap', SNAP_MS = 30 * 60e3;
function snapGet(P) {
  let s = null; try { s = JSON.parse(localStorage.getItem(SNAP_K) || 'null'); } catch {}
  if (!s || Date.now() - s.at > SNAP_MS || (host.api && (!P.run || P.run.id !== s.run))) return null;
  return s;
}
function snapDel() { try { localStorage.removeItem(SNAP_K); } catch {} }
function snapSave() {
  if (!R || R.st === 'result' || R.run === 'local') return;
  const en = R.en.filter(e => e.hp > 0).map(e => ({ k: e.k, x: e.x, y: e.y, hp: e.hp, max: e.max, dmg: e.dmg, elite: e.elite || 0, summoned: e.summoned || 0 }));
  const s = { at: Date.now(), run: R.run, map: R.map.id, diff: R.diff.id, ch: R.ch.id, R: { tal: R.tal, t: R.t, k: R.k, x: R.x, y: R.y, hp: R.hp, lv: R.lv, xp: R.xp, kills: R.kills, picks: R.picks, reroll: R.reroll, skip: R.skip, queue: R.queue, w: R.w.map(w => ({ id: w.id, lv: w.lv, evo: w.evo })), p: R.p, bonusAtk: R.bonusAtk, eliteN: R.eliteN, eliteK: R.eliteK, sup: R.sup, evN: R.evN, evoN: R.evoN, kinds: R.kinds, dmg: R.dmg, items: R.items, gems: R.gems.slice(0, 200), en, obs: R.obs.list, boss: R.boss ? { x: R.boss.x, y: R.boss.y, hp: R.boss.hp, max: R.boss.max, dmg: R.boss.dmg } : null, bossT: R.boss ? R.t - R.bossAt : 0 } };
  try { localStorage.setItem(SNAP_K, JSON.stringify(s)); } catch {}
}
function resumeRun(s) {
  const map = SV_MAP_BY[s.map], diff = SV_DIFF_BY[s.diff], ch = SV_CHAR_BY[s.ch], D = s.R; if (!map || !diff || !ch) { snapDel(); return lobby(); }
  R = newRun(ch, map, diff, { id: s.run, tal: D.tal, k: D.k });
  Object.assign(R, { t: D.t, x: D.x, y: D.y, lv: D.lv, xp: D.xp, need: svNeed(D.lv), kills: D.kills, picks: D.picks, reroll: D.reroll, skip: D.skip, queue: D.queue, bonusAtk: D.bonusAtk, eliteN: D.eliteN, eliteK: D.eliteK || 0, sup: D.sup, evN: D.evN ?? SV_EVENT.at.filter(a => a <= D.t / 60 / (D.k || 1)).length, evoN: D.evoN, kinds: D.kinds || {}, dmg: D.dmg || {}, items: D.items || [], gems: D.gems || [] });
  R.w = D.w.map(w => ({ ...w, cd: .5 })); R.p = D.p || [];
  R.obs = obsFrom(D.obs || []);
  stats(); R.hp = Math.min(R.S.hp, D.hp);
  if (D.boss) { bossStart(true); Object.assign(R.boss, D.boss); R.bossAt = R.t - D.bossT; }
  for (const e of D.en || []) mkEnemy(e.k, e.x, e.y, { hp: e.hp, max: e.max, dmg: e.dmg, elite: e.elite, summoned: e.summoned });
  beginPlay(); R.st = 'play'; pauseMenu(); toastIn('⏸ 하던 판을 불러왔어요');
}

function addWeapon(id) { R.w.push({ id, lv: 1, cd: .4, evo: '' }); R.dmg[id] = 0; }
function stats() {
  const B = SV_CFG.base, C = SV_CFG.cap, s = { ...B, spdP: 0 }, add = f => { for (const k in f) s[k] = (s[k] || 0) + f[k]; };
  add(R.ch.fx); for (const p of R.p) add(SV_PASSIVES[p.id].fx(p.lv));
  for (const k in R.tal) { const T = SV_TALENT_BY[k]; if (T) s[T.k] = (s[T.k] || 0) + T.v * R.tal[k]; }   // 영구 특성 (판 시작 때 켠 것만, 서버가 정함)
  s.atk += R.bonusAtk;
  const old = R.S?.hp, S = {};
  for (const k in C) S[k] = Math.min(C[k], s[k] || 0);
  S.spd = Math.min(C.spd, B.spd * SV_TUNE.spd * (1 + s.spdP)); S.slowT = s.slowT || 0;   // 서리 기사: 둔화 지속 +25%
  R.S = S;
  if (old != null && S.hp > old) R.hp += S.hp - old;   // 최대 체력이 늘면 그만큼 회복
}
// 무기 하나의 지금 수치 (레벨 성장 · 패시브 · 진화)
function wp(w) {
  const S = R.S;
  if (w.evo) {
    const E = SV_EVOS[w.evo];
    return { ...E, dmg: E.dmg * SV_TUNE.dmg * (1 + (E.proj ? S.projDmg : 0)), cd: Math.max(.15, E.cd * (1 - S.cdr)), r: (E.r || 0) * (1 + S.area), dur: (E.dur || 0) * (1 + S.dur), cnt: (E.cnt || 1) + (E.proj ? S.proj : 0) };
  }
  const D = SV_WEAPONS[w.id], L = PROF[D.p][w.lv - 1], proj = D.p === 'B', o = { ...D };
  o.dmg = D.dmg * L[0] * SV_TUNE.dmg * (1 + (proj ? S.projDmg : 0)); o.cd = Math.max(.15, D.cd * L[2] * (1 - S.cdr));
  o.r = (D.r || 0) * (D.p === 'A' ? L[1] : 1) * (1 + S.area);
  o.cnt = (D.cnt || 1) + (proj || D.p === 'C' ? L[1] : 0) + (proj ? S.proj : 0);
  o.dur = (D.dur || 0) * (D.p === 'D' ? L[1] : 1) * (1 + S.dur);
  return o;
}
const wName = w => (w.evo ? SV_EVOS[w.evo] : SV_WEAPONS[w.id]);

// ───────── 메인 반복 ─────────
function loop(now) {
  raf = requestAnimationFrame(loop);
  const dt = Math.min(.25, (now - lastT) / 1000); lastT = now;
  if (R?.st === 'play') { acc += dt; let n = 0; while (acc >= SV_CFG.tick && n++ < 8) { step(SV_CFG.tick); acc -= SV_CFG.tick; if (R?.st !== 'play') { acc = 0; break; } } } else acc = 0;
  if (R) { fxTick(dt); draw(now / 1000); hud(); } else drawHero(now / 1000);   // 로비: 무대 캐릭터만 (로비가 화면을 다 덮음)
}

// ───────── 전투 한 틱 ─────────
function step(dt) {
  R.tk++; R.t += dt;
  const S = R.S, M = SV_CFG.map;
  // 이동 (장애물에 막힘)
  const [mx, my] = moveDir(); R.moving = !!(mx || my);
  if (R.moving) { R.face = [mx, my]; if (mx) R.dir = mx > 0 ? 1 : -1; }
  R.x = clamp(R.x + mx * S.spd * dt, .6, M - .6); R.y = clamp(R.y + my * S.spd * dt, .6, M - .6);
  pushOut(R, .28);
  if (S.regen) R.hp = Math.min(S.hp, R.hp + S.regen * dt);
  R.inv = Math.max(0, R.inv - dt); R.hurt = Math.max(0, R.hurt - dt); if (R.evWarn) R.evWarn.t -= dt;
  // 시간 → 엘리트 · 보조 상자 · 보스
  const m = minute();
  if (!R.boss) {
    while (R.eliteN < SV_ELITE.at.length && m >= SV_ELITE.at[R.eliteN]) spawnElite(R.eliteN++);
    while (R.sup < SV_ELITE.support.length && m >= SV_ELITE.support[R.sup]) supportChest(R.sup++);
    while (R.evN < SV_EVENT.at.length && m >= SV_EVENT.at[R.evN]) evStart(R.evN++);
  }
  if (!R.boss && R.t >= R.runSec) bossStart();
  if (R.boss && R.t - R.bossAt >= SV_CFG.bossSec) return finish(false, '시간 안에 보스를 잡지 못했어요');
  if (!R.boss) spawn(dt);
  for (const d of R.dl) { d.t -= dt; if (d.t <= 0) d.f(); } R.dl = R.dl.filter(d => d.t > 0);
  enemies(dt); weapons(dt); shots(dt); pools(dt); marks(dt); ebullets(dt); hazards(dt); pickups(dt); if (R.boss) bossTick(dt);
  if (R.tk % 150 === 0) snapSave();   // 5초마다 이어 하기 저장
  if (R.hp <= 0) return finish(false, '쓰러졌어요');
  if (R.boss && R.boss.hp <= 0) return finish(true);
}
const minute = () => R.t / 60 / R.k;   // 웨이브 · 배율은 '실제 분' 기준 (짧은 판은 5배 빨리)
function wave() { const m = minute(); return SV_WAVES.find(w => m < w[0]) || SV_WAVES[SV_WAVES.length - 1]; }
function spawn(dt) {
  const [, rate, mix, cap0] = wave(), cap = Math.round(cap0 * SV_TUNE.cap), alive = R.en.filter(e => !e.elite).length;
  R.acc += rate * SV_TUNE.spawn * R.diff.spawn * dt / R.k * (R.k < 1 ? .6 : 1);   // 짧은 판은 조금 덜 (시험용)
  if (alive >= cap) { R.acc = Math.min(R.acc, rate); return; }
  let n = alive; while (R.acc >= 1 && n < cap) { R.acc -= 1; if (spawnOne(pick(mix))) n++; }
}
function pick(mix) { let s = 0; for (const k in mix) s += mix[k]; let r = Math.random() * s; for (const k in mix) { r -= mix[k]; if (r < 0) return k; } return Object.keys(mix)[0]; }
function spawnPos(dMin = SV_CFG.spawnMin, dMax = SV_CFG.spawnMax) {
  const M = SV_CFG.map, vw = W / TS / 2 + 1, vh = H / TS / 2 + 1;
  for (let i = 0; i < 14; i++) {
    const a = Math.random() * Math.PI * 2, d = dMin + Math.random() * (dMax - dMin), x = R.x + Math.cos(a) * d, y = R.y + Math.sin(a) * d;
    if (x < 1 || y < 1 || x > M - 1 || y > M - 1 || inObs(x, y, .5)) continue;
    if (i < 9 && Math.abs(x - R.x) < vw && Math.abs(y - R.y) < vh) continue;   // 화면 밖을 먼저
    return [x, y];
  }
  return null;
}
function mkEnemy(k, x, y, o = {}) {
  const E = SV_ENEMIES[k], m = minute(), hm = (1 + .11 * m) * (o.hpK || 1) * (k === 'elite' ? 1 : SV_TUNE.hp) * R.diff.hp * (1 + .08 * R.mi), dm = (1 + .045 * m) * R.diff.dmg * (1 + .05 * R.mi);   // 뒤 맵일수록 조금씩 셈
  const e = { id: ++R.eid, k, E, img: R.map.m[k === 'chick' ? 'summon' : k] || E.img, x, y, hp: E.hp * hm, max: E.hp * hm, dmg: E.dmg * dm, spd: E.spd, r: E.r, hit: 0, slow: 0, slowP: 0, seed: Math.random() * 9, st: 'walk', st2: 0, cd: 1 + Math.random() * 2, ...o };
  R.en.push(e); return e;
}
function spawnOne(k) { const p = spawnPos(); if (!p) return false; mkEnemy(k, p[0], p[1]); return true; }
function spawnElite(i) {
  if (R.en.filter(e => e.elite).length >= SV_ELITE.max) return;
  const p = spawnPos(11, 14); if (!p) return;
  mkEnemy('elite', p[0], p[1], { elite: 1, hpK: SV_ELITE.hpK[i] || 1, cd: 4 });
  host.sfx?.('roar');
  const can = evoReady().length;
  toastIn(i >= 2 ? (can ? '⭐ 엘리트 등장! 잡으면 진화할 수 있어요' : '⭐ 엘리트 등장! (무기 Lv.6 + 짝 패시브면 상자로 진화)') : '⭐ 엘리트 등장! 잡으면 상자를 줘요');
}
// ── 돌발 사건 (2026-12-06 사용자: 단조로움) — 엘리트와 겹치지 않는 때에 하나씩: 포위 · 늑대 떼 · 보물 쥐 ──
const SV_EVENT = { at: [1.5, 4.5, 7.5, 10.5, 13.5], kinds: ['ring', 'stamp', 'gold'] };
function evStart() {
  const opts = SV_EVENT.kinds.filter(k => k !== R.evLast), k = opts[Math.floor(Math.random() * opts.length)]; R.evLast = k;
  const m = minute(), mix = wave()[2];
  if (k === 'ring') {   // 둘레를 빙 둘러싼 적 → 한쪽을 뚫고 나가야 함
    const n = Math.round(22 + m * 2.2), rad = 7.5; let made = 0;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x = R.x + Math.cos(a) * rad, y = R.y + Math.sin(a) * rad; if (x < 1 || y < 1 || x > SV_CFG.map - 1 || y > SV_CFG.map - 1 || inObs(x, y, .4)) continue; mkEnemy(pick({ small: mix.small || 0, small2: mix.small2 || 0, normal: mix.normal || 1 }), x, y); made++; }
    if (made) { toastIn('⚠️ 포위됐어요! 한쪽을 뚫고 나가요'); host.sfx?.('roar'); }
  } else if (k === 'stamp') {   // 화면 한쪽에서 늑대 떼가 일직선으로 지나감 (1.6초 예고)
    const a = Math.random() * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), n = Math.round(12 + m * 1.2), x0 = R.x - ca * 12, y0 = R.y - sa * 12;
    R.evWarn = { a, t: 1.6, x: R.x, y: R.y, w: n * .75 + 1 }; toastIn('🐺 늑대 떼가 몰려와요! 옆으로 비켜요'); host.sfx?.('roar');
    R.dl.push({ t: 1.6, f: () => { for (let i = 0; i < n; i++) { const off = (i - (n - 1) / 2) * .75, x = x0 - sa * off - ca * Math.random() * 1.5, y = y0 + ca * off - sa * Math.random() * 1.5; if (x < 1 || y < 1 || x > SV_CFG.map - 1 || y > SV_CFG.map - 1) continue; mkEnemy('sprint', x, y, { run: a, life: 9 }); } } });
  } else {   // 보물 쥐: 도망 다님, 15초 안에 잡으면 경험치 · 자석 · 고기
    const p = spawnPos(6, 8); if (!p) return;
    mkEnemy('small', p[0], p[1], { thief: 1, life: 15, hpK: 14 + m * 3, spd: 2.6 });
    toastIn('💰 보물 쥐 등장! 도망가기 전에 잡아요'); host.sfx?.('reveal');
  }
}
function supportChest(i) {   // 10분 · 13분: 진화할 무기가 있는데 필드에 진화 상자가 없으면 하나 (각 한 번)
  if (!evoReady().length || R.items.some(it => it.k === 'chest' && it.evo)) return;
  const a = Math.random() * Math.PI * 2; let x = clamp(R.x + Math.cos(a) * 4, 2, SV_CFG.map - 2), y = clamp(R.y + Math.sin(a) * 4, 2, SV_CFG.map - 2);
  if (inObs(x, y, .6)) { x = R.x; y = R.y - 2; }
  R.items.push({ k: 'chest', x, y, t: 0, evo: 1, sup: 1 }); toastIn('🎁 진화 상자가 나타났어요!'); host.sfx?.('reveal');
}
// 칸 나누기 (2칸씩): 가까운 적 찾기 · 겹침 풀기
let GRID = new Map();
const gkey = (cx, cy) => cx * 1000 + cy;
function buildGrid() {
  GRID = new Map();
  for (const e of R.en) { if (e.hp <= 0) continue; const k = gkey(Math.floor(e.x / 2), Math.floor(e.y / 2)); let a = GRID.get(k); if (!a) GRID.set(k, a = []); a.push(e); }
}
function near(x, y, r, fn) {
  const c0 = Math.floor((x - r) / 2), c1 = Math.floor((x + r) / 2), r0 = Math.floor((y - r) / 2), r1 = Math.floor((y + r) / 2);
  for (let cx = c0; cx <= c1; cx++) for (let cy = r0; cy <= r1; cy++) { const a = GRID.get(gkey(cx, cy)); if (a) for (const e of a) if (e.hp > 0) fn(e); }
}
// 범위 안 적 모두 (보스 포함)
function inRange(x, y, r, fn, pad = 1) {
  near(x, y, r + 1, e => { if (Math.hypot(e.x - x, e.y - y) <= r + e.r * pad) fn(e); });
  const b = R.boss; if (b && b.hp > 0 && Math.hypot(b.x - x, b.y - y) <= r + b.r * pad) fn(b);
}
function nearest(x, y, range, skip) {
  let best = null, bd = range * range;
  near(x, y, range, e => { if (skip?.has(e)) return; const d = (e.x - x) ** 2 + (e.y - y) ** 2; if (d < bd) { bd = d; best = e; } });
  if (R.boss && R.boss.hp > 0 && !skip?.has(R.boss)) { const d = (R.boss.x - x) ** 2 + (R.boss.y - y) ** 2; if (d < bd) best = R.boss; }
  return best;
}
// 장애물 (바위 · 나무): 동그란 몸, 4칸씩 나눠 찾음. 시작 자리 둘레 6칸은 비움 · 전체 넓이의 약 5%
function makeObs(map) {   // deco: tree 나무 많음 · rock 바위 많음 · mix 반반
  const M = SV_CFG.map, list = [], tp = map?.deco === 'tree' ? .85 : map?.deco === 'rock' ? .12 : .55; let s = 20261206 + Math.floor(Math.random() * 1e6);
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 420 && list.length < 150; i++) {
    const x = 2 + rnd() * (M - 4), y = 2 + rnd() * (M - 4); if (Math.hypot(x - M / 2, y - M / 2) < 6) continue;
    const tree = rnd() < tp, r = tree ? .55 : .45 + rnd() * .4;
    if (list.some(o => Math.hypot(o.x - x, o.y - y) < o.r + r + 1.6)) continue;   // 사이로 지나갈 수 있게
    list.push({ x, y, r, tree, v: 1 + Math.floor(rnd() * 5) });
  }
  return obsFrom(list);
}
function obsFrom(list) {
  const grid = new Map();
  for (const o of list) { const k = gkey(Math.floor(o.x / 4), Math.floor(o.y / 4)); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(o); }
  return { list, grid };
}
function obsNear(x, y, fn) {
  const cx = Math.floor(x / 4), cy = Math.floor(y / 4);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const a = R.obs.grid.get(gkey(cx + i, cy + j)); if (a) for (const o of a) fn(o); }
}
function inObs(x, y, r) { let hit = false; obsNear(x, y, o => { if (Math.hypot(o.x - x, o.y - y) < o.r + r) hit = true; }); return hit; }
function pushOut(e, r) {
  obsNear(e.x, e.y, o => { const dx = e.x - o.x, dy = e.y - o.y, d = Math.hypot(dx, dy), mn = o.r + r; if (d < mn) { const k = d ? (mn - d) / d : 1; e.x += (d ? dx : 1) * k; e.y += (d ? dy : 0) * k; } });
}
// 적 움직임
function enemies(dt) {
  buildGrid();
  for (const e of R.en) {
    if (e.hp <= 0) continue;
    e.hit = Math.max(0, e.hit - dt); e.slow = Math.max(0, e.slow - dt);
    const dx = R.x - e.x, dy = R.y - e.y, d = Math.hypot(dx, dy) || 1, ai = e.E.ai, sp = e.spd * (e.slow > 0 ? 1 - e.slowP : 1);
    let vx = dx / d * sp, vy = dy / d * sp;
    e.cd -= dt;
    if (e.life != null && (e.life -= dt) <= 0) { e.hp = 0; fxPush({ k: 'poof', x: e.x, y: e.y, t: 0, life: .4 }); if (e.thief) toastIn('💨 보물 쥐가 도망갔어요'); continue; }   // 사건 적: 시간이 지나면 사라짐 (보상 없음)
    if (e.run != null) { vx = Math.cos(e.run) * 7.5; vy = Math.sin(e.run) * 7.5; e.x += vx * dt; e.y += vy * dt; e.dir = vx < 0 ? -1 : 1; if (e.x < .5 || e.y < .5 || e.x > SV_CFG.map - .5 || e.y > SV_CFG.map - .5) e.hp = 0; else if (d < e.r + .28) hurtMe(e.dmg, e.k); continue; }   // 늑대 떼: 곧게 달려 지나감
    if (e.thief) { const f = d < 6 ? 1.15 : .4; vx = -vx * f; vy = -vy * f; }   // 보물 쥐: 나한테서 도망
    if (ai === 'ranged') {   // 4~6칸 거리를 두고 2.5초마다 예고 뒤 쏨
      if (d < 4) { vx = -vx; vy = -vy; } else if (d < 6) { vx *= .15; vy *= .15; }
      if (e.st === 'warn') { vx = vy = 0; e.st2 -= dt; if (e.st2 <= 0) { e.st = 'walk'; const a = Math.atan2(dy, dx); R.eb.push({ x: e.x, y: e.y - .5, vx: Math.cos(a) * 4.5, vy: Math.sin(a) * 4.5, life: 3, dmg: e.dmg }); } }   // 2026-12-06 피할 수 있게 조금 느리게 (5.5 → 4.5)
      else if (e.cd <= 0 && d < 7.5) { e.st = 'warn'; e.st2 = .5; e.cd = 2.5; }
    } else if (ai === 'charge' || ai === 'elite') {   // 예고(빨간 줄) 뒤 곧게 돌진 → 쉼
      const warn = ai === 'elite' ? .9 : .7, dsp = ai === 'elite' ? 10 : 9;
      if (e.st === 'warn') { vx = vy = 0; e.st2 -= dt; if (e.st2 <= 0) { e.st = 'dash'; e.st2 = .65; } }
      else if (e.st === 'dash') { vx = Math.cos(e.da) * dsp; vy = Math.sin(e.da) * dsp; e.st2 -= dt; if (e.st2 <= 0) { e.st = 'rest'; e.st2 = ai === 'elite' ? 1.2 : 3; } }
      else if (e.st === 'rest') { vx *= .5; vy *= .5; e.st2 -= dt; if (e.st2 <= 0) e.st = 'walk'; }
      else if (e.cd <= 0 && d < (ai === 'elite' ? 7 : 6)) { e.st = 'warn'; e.st2 = warn; e.da = Math.atan2(dy, dx); e.cd = ai === 'elite' ? 5 : 4; }
    } else if (ai === 'summon') {   // 6초마다 병아리 2마리 (한 마리가 모두 6마리까지)
      if (e.cd <= 0) { e.cd = 6; for (let i = 0; i < 2 && (e.sumN || 0) < 6 && R.en.length < 230; i++) { e.sumN = (e.sumN || 0) + 1; mkEnemy('chick', e.x + (Math.random() - .5), e.y + (Math.random() - .5), { summoned: 1 }); } fxPush({ k: 'poof', x: e.x, y: e.y, t: 0, life: .4 }); }
    }
    if (e.st !== 'dash') near(e.x, e.y, 1, o => { if (o === e) return; const ox = e.x - o.x, oy = e.y - o.y, od = Math.hypot(ox, oy), mn = e.r + o.r; if (od > 0 && od < mn) { const f = (mn - od) / mn * 2.2; vx += ox / od * f; vy += oy / od * f; } });   // 겹침 풀기
    e.x = clamp(e.x + vx * dt, .5, SV_CFG.map - .5); e.y = clamp(e.y + vy * dt, .5, SV_CFG.map - .5); pushOut(e, e.r * .8); e.dir = dx < 0 ? -1 : 1;
    if (d < e.r + .28) hurtMe(e.dmg, e.k);
  }
  if (R.tk % 15 === 0) R.en = R.en.filter(e => e.hp > 0 && (e.elite || (Math.abs(e.x - R.x) < 40 && Math.abs(e.y - R.y) < 40)));   // 너무 멀리 간 일반 적은 정리 (보상 없음)
}
function ebullets(dt) {   // 적 투사체 (빨강 · 주황, 내 공격과 다른 색)
  for (const b of R.eb) { if (b.home) { const a0 = Math.atan2(b.vy, b.vx), sp = Math.hypot(b.vx, b.vy); let da = Math.atan2(R.y - .5 - b.y, R.x - b.x) - a0; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2; const a1 = a0 + clamp(da, -b.home * dt, b.home * dt); b.vx = Math.cos(a1) * sp; b.vy = Math.sin(a1) * sp; }
    b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt; if (Math.hypot(b.x - R.x, b.y + .5 - R.y) < .4) { hurtMe(b.dmg, 'shot'); b.life = 0; } else if (inObs(b.x, b.y + .5, 0)) b.life = 0; }
  R.eb = R.eb.filter(b => b.life > 0);
}
function hurtMe(dmg, src = '?') {
  if (R.inv > 0) return;   // 맞은 뒤 0.6초 무적, 한 틱에 한 번만
  const v = Math.max(1, dmg * 100 / (100 + R.S.def));
  R.hp -= v; (R.hb ||= {})[src] = (R.hb[src] || 0) + v; R.lastSrc = src; R.inv = SV_CFG.iframe; R.hurt = .25; host.sfx?.('hurt');
  num(R.x, R.y - 1.4, v, '#ff6b6b');
}
// 피해 주기 (오버킬 빼고 무기 칸별로 셈)
function hitE(e, base, wid, o = {}) {
  if (!e || e.hp <= 0) return 0;
  const cr = Math.random() < R.S.crit, v = base * (1 + R.S.atk) * (cr ? R.S.critD : 1), real = Math.min(e.hp, v);
  e.hp -= v; e.hit = .12; R.dmg[wid] = (R.dmg[wid] || 0) + real;
  if (o.slow) { const tough = e.elite || e.boss, p = Math.min(.6, o.slow) * (tough ? .5 : 1), t = o.slowT * (1 + R.S.slowT) * (tough ? .5 : 1); if (p >= e.slowP || e.slow <= 0) e.slowP = p; e.slow = Math.max(e.slow, t); }   // 엘리트 · 보스는 둔화 효과 · 시간 반
  if (R.pt.length < 420) burst(e.x, e.y - .45, (WCOL[wid] || [])[1] || '#ffffff', cr ? 6 : 3, cr ? 4 : 2.5, .3, cr ? .2 : .13);
  if (R.nums.length < 70 || cr) num(e.x, e.y - (e.boss ? 2.6 : e.elite ? 1.8 : 1), v, cr ? '#ffd45a' : '#ffffff', cr);
  if (e.hp <= 0) kill(e);
  return v;
}
function kill(e) {
  if (e.boss) { fxPush({ k: 'boom', x: e.x, y: e.y, r: 4, t: 0, life: .9 }); burst(e.x, e.y - 1, '#ffb35a', 50, 9, .9, .35, 2); return; }
  R.kinds[e.img || e.E.img] = 1;
  if (e.summoned) { if (R.pt.length < 500) burst(e.x, e.y - .3, '#fff4dc', 3, 2, .3, .12); return; }   // 불려 나온 적은 경험치 · 처치 수 없음
  R.kills++;
  if (R.pt.length < 500) burst(e.x, e.y - .3, '#fff4dc', 4, 2, .35, .14, .6);
  gem(e.x, e.y, e.elite ? e.E.xp : e.E.xp * SV_TUNE.xp);
  if (e.thief) { for (let i = 0; i < 8; i++) gem(e.x + (Math.random() - .5) * 1.6, e.y + (Math.random() - .5) * 1.6, 6 + minute() * 1.5); R.items.push({ k: 'magnet', x: e.x + .6, y: e.y, t: 0 }, { k: 'food', x: e.x - .6, y: e.y, t: 0 }); toastIn('💰 보물 쥐를 잡았어요!'); host.sfx?.('coin'); burst(e.x, e.y - .6, '#ffd45a', 30, 5, .8, .25, 2); return; }
  if (e.elite) { R.eliteK = (R.eliteK || 0) + 1; R.items.push({ k: 'chest', x: e.x, y: e.y, t: 0, evo: minute() >= SV_CFG.evoMin ? 1 : 0 }); fxPush({ k: 'boom', x: e.x, y: e.y, r: 2.5, t: 0, life: .7 }); burst(e.x, e.y - 1, '#ffd45a', 30, 6, .8, .3, 2); host.sfx?.('reveal'); return; }
  const r = Math.random();
  if (r < DROP.food) item('food', e.x, e.y); else if (r < DROP.food + DROP.magnet) item('magnet', e.x, e.y); else if (r < DROP.food + DROP.magnet + DROP.bomb) item('bomb', e.x, e.y);
  if (R.kills % 3 === 0) host.sfx?.('kill');
}
function gem(x, y, v) {
  if (v <= 0) return;
  if (R.gems.length > 350) { const g0 = R.gems.reduce((a, b) => ((a.x - x) ** 2 + (a.y - y) ** 2 < (b.x - x) ** 2 + (b.y - y) ** 2 ? a : b)); g0.v += v; return; }   // 너무 많으면 가까운 결정에 합침 (경험치는 그대로)
  R.gems.push({ x: x + (Math.random() - .5) * .3, y: y + (Math.random() - .5) * .3, v, pull: false });
}
function item(k, x, y) {
  const n = R.items.filter(i => i.k === k).length, mx = { food: DROP.foodMax, magnet: DROP.magMax, bomb: DROP.bombMax }[k];
  if (n >= mx) return; R.items.push({ k, x, y, t: 0 });
}

// ───────── 무기 ─────────
function weapons(dt) {
  for (const w of R.w) {
    w.cd -= dt; if (w.cd > 0) continue;
    const P = wp(w), fired = fire(w, P);
    w.cd = fired ? P.cd : .15;   // 적이 없으면 0.15초마다 다시 찾음
  }
}
const ang = (x, y) => Math.atan2(y, x);
// 2026-12-06 사용자: 칼바람에 닿았는데 안 맞음 → 판정을 그림에 맞춤. 그림은 내 몸 가운데(발 위 0.3칸)에 그려지고 칼바람 두께만큼 바깥까지 보임,
//   적도 발이 아니라 몸 그림이 닿으면 맞은 것으로 (발 · 몸 가운데 중 가까운 쪽, 반경 ×1.15)
function auraHit(r, fn) {
  const cx = R.x, cy = R.y - .3, rr = r * 1.15;
  inRange(cx, cy, rr + 1, e => { const by = e.y - .45 * (e.E.s || 1), d = Math.min(Math.hypot(e.x - cx, e.y - cy), Math.hypot(e.x - cx, by - cy)); if (d <= rr + e.r) fn(e); });
}
function fire(w, P) {
  const id = w.id, col = (WCOL[id] || [])[1] || '#fff';
  if (P.k === 'aura') {
    const hitOnce = () => { auraHit(P.r, e => hitE(e, P.dmg, id)); fxPush({ k: P.fx, x: R.x, y: R.y, r: P.r, t: 0, life: P.fx === 'bell' ? .7 : .4, evo: !!w.evo }); if (P.fx === 'swing') ringBurst(R.x, R.y - .3, P.r, col, 22, 3.5); else ringBurst(R.x, R.y - .3, P.r * .9, col, 30, 4.5); };
    hitOnce(); for (let i = 1; i < (P.hits || 1); i++) R.dl.push({ t: P.gap * i, f: hitOnce });
    if (P.pull) for (const q of R.gems) if (Math.hypot(q.x - R.x, q.y - R.y) <= P.r) q.pull = true;
    host.sfx?.(P.fx === 'bell' ? 'reveal' : 'hit'); return true;
  }
  if (P.k === 'shot') {
    let base;
    if (P.aim === 'near') { const tg = nearest(R.x, R.y, P.range); if (!tg) return false; base = ang(tg.x - R.x, tg.y - R.y); }
    else if (P.aim === 'move') base = ang(R.face[0], R.face[1]);
    else { const tg = nearest(R.x, R.y, P.range); base = tg && !R.moving ? ang(tg.x - R.x, tg.y - R.y) : ang(R.face[0], R.face[1]); }   // 앞쪽: 움직이는 쪽, 멈추면 가까운 적 쪽
    const used = new Set(), n = Math.round(P.cnt);
    for (let i = 0; i < n; i++) {
      let a = base + (i - (n - 1) / 2) * P.spread, tg = null;
      if (P.home) { tg = nearest(R.x, R.y, P.range, used) || nearest(R.x, R.y, P.range); if (tg) { used.add(tg); a = ang(tg.x - R.x, tg.y - R.y) + (i - (n - 1) / 2) * P.spread * .6; } }
      R.shots.push({ k: P.sk, w: id, x: R.x, y: R.y - .5, vx: Math.cos(a) * P.spd, vy: Math.sin(a) * P.spd, spd: P.spd, life: P.home ? 2.4 : P.range / P.spd, dmg: P.dmg, pierce: P.pierce || 0, hit: new Set(), tg, home: P.home, slow: P.slow, slowT: P.slowT, hitR: P.hitR, boom: P.boom, range: P.range, out: true, go: 0, spin: Math.random() * 6 });
    }
    if (P.heal) R.hp = Math.min(R.S.hp, R.hp + P.heal);
    host.sfx?.({ arrow: 'arrow', orb: 'magic', axe: 'chop', ice: 'glass', shield: 'hammer' }[P.sk] || 'arrow'); return true;
  }
  if (P.k === 'rock') {   // 적이 몰린 곳 (서로 다른 곳 먼저)
    const pts = [], cand = []; near(R.x, R.y, 10, e => cand.push(e)); if (R.boss?.hp > 0 && Math.hypot(R.boss.x - R.x, R.boss.y - R.y) < 10) cand.push(R.boss);
    if (!cand.length) return false;
    const sample = cand.length > 40 ? cand.sort(() => Math.random() - .5).slice(0, 40) : cand;
    for (let i = 0; i < Math.round(P.cnt); i++) {
      let best = null, bs = -1;
      for (const e of sample) { if (pts.some(p => Math.hypot(p[0] - e.x, p[1] - e.y) < P.r)) continue; let c = 0; for (const o of sample) if (Math.hypot(o.x - e.x, o.y - e.y) < P.r) c++; if (c > bs) { bs = c; best = e; } }
      if (!best) break; pts.push([best.x, best.y]);
    }
    const cast = ++R.cast;
    for (const [x, y] of pts) R.marks.push({ x, y, r: P.r, t: 0, warn: P.warn, dmg: P.dmg, w: id, cast, big: !!w.evo });
    return true;
  }
  if (P.k === 'pool') {
    const tg = nearest(R.x, R.y, P.range); if (!tg) return false;
    const mine = R.pools.filter(p => p.w === id); if (mine.length >= SV_CFG.pool) R.pools.splice(R.pools.indexOf(mine[0]), 1);
    R.pools.push({ type: 'puddle', w: id, x: tg.x, y: tg.y, r: P.r, life: P.dur + .35, t: 0, land: .35, tick: .35, tk: P.tick, dmg: P.dmg, big: !!w.evo });   // 병이 날아가 떨어진 뒤(0.35초)부터
    R.shots.push({ k: 'bottle', w: id, x: R.x, y: R.y - .6, tx: tg.x, ty: tg.y, t: 0, life: .35, dmg: 0 });
    host.sfx?.('splash'); return true;
  }
  if (P.k === 'ring' || P.k === 'drone') {
    const mine = R.pools.filter(p => p.w === id); if (mine.length >= 3) R.pools.splice(R.pools.indexOf(mine[0]), 1);
    R.pools.push({ type: P.k, w: id, x: R.x, y: R.y, r: P.r, life: P.dur, t: 0, land: 0, tick: 0, tk: P.tick || .5, dmg: P.dmg, n: Math.round(P.cnt || 1), re: P.re, rh: new Map(), big: !!w.evo, a0: Math.random() * 6 });
    host.sfx?.(P.k === 'ring' ? 'fire' : 'cast'); return true;
  }
  if (P.k === 'bolt') {   // 사거리 안 무작위 적
    const list = []; near(R.x, R.y, P.range, e => { if (Math.hypot(e.x - R.x, e.y - R.y) <= P.range) list.push(e); }); if (R.boss?.hp > 0 && Math.hypot(R.boss.x - R.x, R.boss.y - R.y) <= P.range) list.push(R.boss);
    if (!list.length) return false;
    for (let i = 0; i < Math.round(P.cnt) && list.length; i++) { const tg = list.splice(Math.floor(Math.random() * list.length), 1)[0]; hitE(tg, P.dmg, id); fxPush({ k: 'bolt', x: tg.x, y: tg.y, t: 0, life: .35, path: boltPath(tg.x, tg.y) }); burst(tg.x, tg.y, '#8ff0ff', 12, 5, .45, .2, 1.5); }
    host.sfx?.('crit'); R.flash = Math.max(R.flash, .06); return true;
  }
  if (P.k === 'chain') {   // 첫 번째 사거리 10 → 3칸 안 다른 적으로 이어서 (같은 적 두 번 없음)
    let tg = nearest(R.x, R.y, P.range); if (!tg) return false;
    const used = new Set(), pts = [[R.x, R.y - .8]];
    for (let i = 0; i < Math.round(P.cnt) && tg; i++) { used.add(tg); hitE(tg, P.dmg, id); pts.push([tg.x, tg.y - .5]); burst(tg.x, tg.y - .5, '#9ff4ff', 8, 4, .4, .18, 1); tg = nearest(tg.x, tg.y, P.hop, used); }
    fxPush({ k: 'chain', x: R.x, y: R.y, t: 0, life: .4, pts }); fxPush({ k: 'bolt', x: pts[1][0], y: pts[1][1] + .5, t: 0, life: .35, path: boltPath(pts[1][0], pts[1][1] + .5) });
    host.sfx?.('crit'); R.flash = Math.max(R.flash, .08); return true;
  }
  return false;
}
function shots(dt) {
  for (const s of R.shots) {
    s.life -= dt; if (s.life <= 0 && !s.boom) continue;
    if (s.k === 'bottle') { s.t += dt; continue; }
    s.spin += dt * 14;
    if (s.home && s.tg && s.tg.hp > 0) {   // 따라가기
      const a = ang(s.tg.x - s.x, s.tg.y + .5 - s.y - .5), cur = ang(s.vx, s.vy);
      let da = a - cur; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
      const na = cur + clamp(da, -6 * dt, 6 * dt); s.vx = Math.cos(na) * s.spd; s.vy = Math.sin(na) * s.spd;
    } else if (s.home && (!s.tg || s.tg.hp <= 0)) { s.tg = nearest(s.x, s.y + .5, 6); }
    if (s.boom) {   // 왕복: 사거리만큼 가면 나에게 돌아옴 (가는 길 · 오는 길 각각 적마다 한 번)
      s.go += s.spd * dt;
      if (s.out && s.go >= s.range) { s.out = false; s.hit = new Set(); }
      if (!s.out) { const a = ang(R.x - s.x, R.y - .5 - s.y); s.vx = Math.cos(a) * s.spd * 1.15; s.vy = Math.sin(a) * s.spd * 1.15; if (Math.hypot(R.x - s.x, R.y - .5 - s.y) < .5) { s.life = 0; s.boom = 0; continue; } }
      if (s.go > s.range * 3.5) { s.life = 0; s.boom = 0; continue; }
    }
    (s.tr ||= []).push([s.x, s.y]); if (s.tr.length > (s.k === 'orb' ? 7 : 4)) s.tr.shift();   // 빛 꼬리 (그림용)
    s.x += s.vx * dt; s.y += s.vy * dt;
    const hy = s.y + .5, hr = s.k === 'shield' ? .45 : .25;   // 발 높이로 판정
    let hit = null;
    near(s.x, hy, 1.5, e => { if (!hit && !s.hit.has(e) && Math.hypot(e.x - s.x, e.y - hy) < e.r + hr) hit = e; });
    const b = R.boss; if (!hit && b && b.hp > 0 && !s.hit.has(b) && Math.hypot(b.x - s.x, b.y - hy) < b.r + hr) hit = b;
    if (hit) {
      s.hit.add(hit); hitE(hit, s.dmg, s.w, { slow: s.slow, slowT: s.slowT });
      if (s.hitR) inRange(s.x, hy, s.hitR, e => { if (e !== hit && !s.hit.has(e)) { s.hit.add(e); hitE(e, s.dmg * .5, s.w); } });   // 비전 성좌: 맞은 둘레 반 피해
      burst(s.x, hy - .4, (WCOL[s.w] || [])[1] || '#fff', s.k === 'orb' ? 12 : 7, s.k === 'orb' ? 4.5 : 3.5, .4, s.k === 'orb' ? .24 : .16);
      if (!s.boom) { if (s.pierce > 0) s.pierce--; else s.life = 0; }
    }
  }
  R.shots = R.shots.filter(s => s.life > 0 || s.boom);
}
function pools(dt) {
  const hits = new Map();   // 같은 무기의 지속 공격은 한 적에게 한 틱에 3개까지만
  const can = (e, w) => { const k = w + e.id, n = hits.get(k) || 0; if (n >= 3) return false; hits.set(k, n + 1); return true; };
  for (const p of R.pools) {
    p.t += dt;
    if (p.type !== 'puddle') { p.x = R.x; p.y = R.y; }   // 불 고리 · 드론은 나를 따라옴
    if (p.type === 'puddle' && p.t >= p.land && !p.sp) { p.sp = 1; fxPush({ k: 'splash', x: p.x, y: p.y, t: 0, life: .45 }); burst(p.x, p.y, '#e070ff', 16, 4.5, .5, .2, 1); }
    if (p.type === 'drone') {   // 도는 드론마다 닿은 적을 0.5초에 한 번
      const sp = 3.2;
      for (let i = 0; i < p.n; i++) {
        const a = p.a0 + p.t * sp + i / p.n * Math.PI * 2, dx = R.x + Math.cos(a) * p.r, dy = R.y + Math.sin(a) * p.r * .8;
        inRange(dx, dy, .55, e => { const k = e.id + ':' + i, nx = p.rh.get(k) || 0; if (p.t < nx || !can(e, p.w)) return; p.rh.set(k, p.t + p.re); hitE(e, p.dmg, p.w); });
      }
      continue;
    }
    p.tick -= dt; if (p.tick > 0) continue; p.tick = p.tk;
    inRange(p.x, p.y, p.r, e => { if (can(e, p.w)) hitE(e, p.dmg, p.w); }, .5);
    if (p.type === 'ring') ringBurst(p.x, p.y, p.r * .95, '#ff7a2a', 10, 1.5);
  }
  R.pools = R.pools.filter(p => p.t < p.life);
}
function marks(dt) {   // 낙석: 예고 뒤 쾅 (한 번 던질 때 같은 적은 2번까지)
  const cnt = new Map();
  for (const m of R.marks) {
    m.t += dt; if (m.t < m.warn || m.done) continue;
    m.done = 1;
    inRange(m.x, m.y, m.r, e => { const k = m.cast + ':' + (e.id || 'b'), n = cnt.get(k) || 0; if (n >= 2) return; cnt.set(k, n + 1); hitE(e, m.dmg, m.w); });
    fxPush({ k: 'quake', x: m.x, y: m.y, r: m.r, t: 0, life: .6 }); burst(m.x, m.y, '#d9a46a', m.big ? 26 : 16, m.big ? 7 : 5, .6, .22, 2.5); host.sfx?.('mine');
  }
  R.marks = R.marks.filter(m => !m.done);
}
function pickups(dt) {
  const S = R.S, mag = S.mag;
  for (const q of R.gems) {
    const dx = R.x - q.x, dy = R.y - q.y, d = Math.hypot(dx, dy);
    if (d < mag) q.pull = true;
    if (q.pull) { const sp = 9 + (q.sp = (q.sp || 0) + dt * 20); q.x += dx / (d || 1) * Math.min(d, sp * dt); q.y += dy / (d || 1) * Math.min(d, sp * dt); }
    if (d < .45) { q.got = true; gainXp(q.v); }
  }
  R.gems = R.gems.filter(q => !q.got);
  for (const it of R.items) {
    it.t += dt; if (it.k !== 'chest' && it.t > DROP.life) { it.gone = true; continue; }   // 상자는 판이 끝날 때까지
    if (Math.hypot(R.x - it.x, R.y - it.y) > (it.k === 'chest' ? .8 : .6)) continue;
    if (it.k === 'chest') { if (R.st !== 'play') continue; it.gone = true; openChest(it); continue; }
    it.gone = true;
    if (it.k === 'food') { R.hp = Math.min(S.hp, R.hp + S.hp * .15); host.sfx?.('pop'); num(R.x, R.y - 1.6, S.hp * .15, '#7ee08a'); burst(R.x, R.y - .8, '#7ee08a', 14, 3, .6, .2, 1.5); }
    else if (it.k === 'magnet') { for (const q of R.gems) q.pull = true; host.sfx?.('coin'); }
    else if (it.k === 'bomb') {
      host.sfx?.('boom'); fxPush({ k: 'boom', x: R.x, y: R.y, r: 9, t: 0, life: .8 }); burst(R.x, R.y, '#ffb35a', 60, 12, .8, .35, 1); R.flash = .1;
      near(R.x, R.y, 9, e => { if (Math.hypot(e.x - R.x, e.y - R.y) > 9) return; const dmg = e.elite ? 100 : 200, v = Math.min(e.hp, dmg); e.hp -= dmg; e.hit = .12; if (e.hp <= 0) { if (e.elite) kill(e); else if (!e.summoned) { R.kills++; gem(e.x, e.y, e.E.xp); } } else num(e.x, e.y - 1, v, '#ffb35a'); });   // 폭발로 쓰러지면 경험치만 (특수 드롭 없음)
      if (R.boss && Math.hypot(R.boss.x - R.x, R.boss.y - R.y) <= 9) R.boss.hp -= 100;
    }
  }
  R.items = R.items.filter(i => !i.gone);
}
function gainXp(v) {
  if (R.lv >= SV_CFG.lvMax) return;
  R.xp += v * (1 + R.S.xp);
  while (R.xp >= R.need && R.lv < SV_CFG.lvMax) { R.xp -= R.need; R.lv++; R.need = svNeed(R.lv); R.queue++; }
  if (R.queue && R.st === 'play') levelUp();
}

// ───────── 최종 보스 (맵마다 다른 보스 · 패턴 2~3개, 기획안 10장) ─────────
// 패턴은 모두 예고(0.7초 이상) 뒤에 맞음. 체력 50% 아래면 패턴 사이가 20% 빨라짐
// 큰 공격은 b.pat(돌진 · 부채꼴, 보스가 직접) 또는 바닥 위험 R.bz(원 c · 고리 · 줄 l, hazards) · 적 탄 R.eb
function bossStart(resumed) {
  R.bossAt = R.t;
  for (const e of R.en) if (e.hp > 0) fxPush({ k: 'poof', x: e.x, y: e.y, t: 0, life: .4 });   // 남은 적 · 엘리트는 사라짐 (떨어진 경험치 · 상자는 그대로)
  R.en = []; R.eb = []; R.bz = [];
  const a = Math.random() * Math.PI * 2, M = R.map.boss, B = { ...SV_BOSS, n: M.n, img: M.img };
  const hp = B.hp * SV_TUNE.boss * (R.k < 1 ? .4 : 1) * R.diff.hp * (1 + .08 * R.mi), dmg = B.dmg * R.diff.dmg * (1 + .05 * R.mi);
  R.boss = { boss: 1, id: 'boss', x: clamp(R.x + Math.cos(a) * 9, 3, SV_CFG.map - 3), y: clamp(R.y + Math.sin(a) * 9, 3, SV_CFG.map - 3), hp, max: hp, dmg, spd: B.spd, r: B.r, hit: 0, slow: 0, slowP: 0, pat: null, next: 3, dir: -1, last: '', E: B };
  $('#svBoss').hidden = false; $('#svBossN').textContent = '👑 ' + B.n;
  if (!resumed) { host.sfx?.('roar'); toastIn(`👑 ${B.n} 등장! 2분 안에 쓰러뜨려요`); }
}
function hz(o) { if (R.bz.length < 60) R.bz.push({ sh: 'c', t: 0, warn: 1, life: .35, dmg: R.boss?.dmg || 20, ...o }); }
function hzIn(h, x, y) {
  if (h.sh === 'c') { const d = Math.hypot(x - h.x, y - h.y); return d < h.r + .2 && (!h.r0 || d > h.r0 - .2); }
  const dx = x - h.x, dy = y - h.y, c = Math.cos(h.a), s = Math.sin(h.a), u = dx * c + dy * s, v = -dx * s + dy * c;
  return u >= -.3 && u <= h.len && Math.abs(v) <= h.w + .25;
}
function hazards(dt) {   // 바닥 위험: 예고가 끝나는 순간 한 번 맞음 · 독 웅덩이는 남아서 0.5초마다
  if (!R.bz.length) return;
  let snd = 0;
  for (const h of R.bz) {
    h.t += dt;
    if (!h.done && h.t >= h.warn) { h.done = 1; snd = 1; if (hzIn(h, R.x, R.y)) hurtMe(h.dmg, 'boss'); if (h.sh === 'c' && !h.linger) burst(h.x, h.y - .2, h.col === 'p' ? '#b46cff' : '#ffb35a', 8, 4, .45, .16, .8); }
    if (h.linger && h.done) { h.tk = (h.tk || 0) - dt; if (h.tk <= 0 && hzIn(h, R.x, R.y)) { h.tk = .5; hurtMe(h.ldmg, 'boss'); } }
  }
  if (snd) host.sfx?.('boom');
  R.bz = R.bz.filter(h => h.t < h.warn + (h.linger || h.life));
}
const BP = {   // 패턴: start(보스, 예고 초) → p, tick(보스, p, dt) → 끝났으면 true
  charge: { start: (b, w) => ({ warn: w, a: ang(R.x - b.x, R.y - b.y), len: 12, n: 1 }), tick: charge },
  charge2: { start: (b, w) => ({ k: 'charge', warn: w * .85, a: ang(R.x - b.x, R.y - b.y), len: 11, n: 2 }), tick: charge },
  wave: { start: (b, w) => ({ warn: w, a: ang(R.x - b.x, R.y - b.y), r: 6, w: .55 }), tick: (b, p) => {
    if (p.t >= p.warn && !p.done) {
      p.done = 1; host.sfx?.('boom'); fxPush({ k: 'cone', x: b.x, y: b.y, a: p.a, r: p.r, w: p.w, t: 0, life: .4 });
      const ex = R.x - b.x, ey = R.y - b.y, ed = Math.hypot(ex, ey); let da = ang(ex, ey) - p.a; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
      if (ed < p.r && Math.abs(da) < p.w) hurtMe(b.dmg * 1.3, 'boss');
    }
    return p.t >= p.warn + .5; } },
  stomp: { start: (b, w) => { hz({ x: b.x, y: b.y, r: 3.5, warn: w, dmg: b.dmg * 1.2 }); hz({ x: b.x, y: b.y, r0: 3.5, r: 7, warn: w + .55, dmg: b.dmg }); return { end: w + .9 }; } },   // 발 구르기: 안쪽 → 바깥 고리
  summon: { start: b => { for (let i = 0; i < 5 && R.en.length < 30; i++) { const a = i / 5 * Math.PI * 2; mkEnemy('normal', clamp(b.x + Math.cos(a) * 2, 1, SV_CFG.map - 1), clamp(b.y + Math.sin(a) * 2, 1, SV_CFG.map - 1), { summoned: 1 }); } fxPush({ k: 'poof', x: b.x, y: b.y, t: 0, life: .5 }); host.sfx?.('roar'); return { end: 1 }; } },
  rocks: { start: (b, w) => { hz({ x: R.x, y: R.y, r: 1.3, warn: w, dmg: b.dmg }); for (let i = 0; i < 6; i++) { const a = Math.random() * Math.PI * 2, d = 1.5 + Math.random() * 3.5; hz({ x: R.x + Math.cos(a) * d, y: R.y + Math.sin(a) * d, r: 1.3, warn: w + i * .12, dmg: b.dmg }); } return { end: w + 1 }; } },   // 낙석 비
  line: { start: (b, w) => { const a = ang(R.x - b.x, R.y - b.y); for (const o of [-.32, 0, .32]) hz({ sh: 'l', x: b.x, y: b.y, a: a + o, len: 15, w: .55, warn: w, dmg: b.dmg * 1.1 }); return { end: w + .6 }; } },   // 바위 줄 세 갈래
  laser: { start: (b, w) => { for (const a of [0, Math.PI / 2]) hz({ sh: 'l', x: R.x - Math.cos(a) * 12, y: R.y - Math.sin(a) * 12, a, len: 24, w: .5, warn: w, dmg: b.dmg * 1.1, col: 'c' }); const q = Math.PI / 4; for (const a of [q, 3 * q]) hz({ sh: 'l', x: R.x - Math.cos(a) * 12, y: R.y - Math.sin(a) * 12, a, len: 24, w: .5, warn: w + .7, dmg: b.dmg * 1.1, col: 'c' }); return { end: w + 1.2 }; } },   // 십자 레이저 → 엑스 레이저
  ring: { start: (b, w) => ({ warn: w * .7, n: b.hp < b.max / 2 ? 2 : 1, end: w * .7 + .8 }), tick: (b, p) => { for (let i = 0; i < p.n; i++) if (!p['f' + i] && p.t >= p.warn + i * .45) { p['f' + i] = 1; host.sfx?.('boom'); const o = i * Math.PI / 16; for (let j = 0; j < 16; j++) { const a = o + j / 16 * Math.PI * 2; R.eb.push({ x: b.x, y: b.y - .5, vx: Math.cos(a) * 4, vy: Math.sin(a) * 4, life: 4, dmg: b.dmg * .8 }); } } return p.t >= p.end; } },
  burrow: { start: (b, w) => { const x = R.x, y = R.y; hz({ x, y, r: 2.2, warn: w + .2, dmg: b.dmg * 1.3 }); return { warn: w + .2, x, y, end: w + .8, dig: 1 }; }, tick: (b, p) => { if (!p.up && p.t >= p.warn) { p.up = 1; b.x = p.x; b.y = p.y; fxPush({ k: 'boom', x: b.x, y: b.y, r: 2.2, t: 0, life: .6 }); } return p.t >= p.end; } },   // 땅속으로 → 내 자리에서 솟아오름
  pools: { start: (b, w) => { for (let i = 0; i < 4; i++) { const a = Math.random() * Math.PI * 2, d = i ? 1.5 + Math.random() * 3 : 0; hz({ x: R.x + Math.cos(a) * d, y: R.y + Math.sin(a) * d, r: 1.6, warn: w, dmg: b.dmg * .8, linger: 4, ldmg: b.dmg * .35, col: 'p' }); } return { end: w + .5 }; } },   // 독 웅덩이 (4초 남음)
  fan: { start: (b, w) => ({ warn: w * .7, end: w * .7 + 1 }), tick: (b, p) => { for (let i = 0; i < 2; i++) if (!p['f' + i] && p.t >= p.warn + i * .5) { p['f' + i] = 1; host.sfx?.('arrow'); const a0 = ang(R.x - b.x, R.y - b.y); for (let j = -3; j <= 3; j++) { const a = a0 + j * .2; R.eb.push({ x: b.x, y: b.y - .5, vx: Math.cos(a) * 5.5, vy: Math.sin(a) * 5.5, life: 3.5, dmg: b.dmg * .8 }); } } return p.t >= p.end; } },   // 독 뱉기 부채꼴 두 번
  spiral: { start: (b, w) => ({ warn: w * .6, a: Math.random() * 7, end: w * .6 + 2.2, nx: 0 }), tick: (b, p, dt) => { if (p.t >= p.warn && p.t < p.end) { p.nx -= dt; if (p.nx <= 0) { p.nx = .09; p.a += .55; for (const o of [0, Math.PI]) R.eb.push({ x: b.x, y: b.y - .5, vx: Math.cos(p.a + o) * 4, vy: Math.sin(p.a + o) * 4, life: 4.5, dmg: b.dmg * .7 }); } } return p.t >= p.end; } },   // 톱니 회오리
  cross: { start: (b, w) => { const a0 = Math.random() * Math.PI; for (let i = 0; i < 4; i++) hz({ sh: 'l', x: b.x, y: b.y, a: a0 + i * Math.PI / 2, len: 14, w: .6, warn: w, dmg: b.dmg * 1.1, col: 'c' }); for (let i = 0; i < 4; i++) hz({ sh: 'l', x: b.x, y: b.y, a: a0 + Math.PI / 4 + i * Math.PI / 2, len: 14, w: .6, warn: w + .75, dmg: b.dmg * 1.1, col: 'c' }); return { end: w + 1.2 }; } },   // 시곗바늘 십자 → 엑스
  circles: { start: (b, w) => { hz({ x: R.x, y: R.y, r: 1.5, warn: w, dmg: b.dmg, col: 'm' }); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; hz({ x: R.x + Math.cos(a) * 3, y: R.y + Math.sin(a) * 3, r: 1.5, warn: w + .25, dmg: b.dmg, col: 'm' }); } return { end: w + .8 }; } },   // 마법진 7개
  homing: { start: (b, w) => ({ warn: w * .6, end: w * .6 + .3 }), tick: (b, p) => { if (!p.f && p.t >= p.warn) { p.f = 1; host.sfx?.('arrow'); for (let j = 0; j < 4; j++) { const a = j / 4 * Math.PI * 2 + .4; R.eb.push({ x: b.x, y: b.y - .5, vx: Math.cos(a) * 3.2, vy: Math.sin(a) * 3.2, life: 5, dmg: b.dmg * .9, home: 1.6 }); } } return p.t >= p.end; } },   // 따라오는 책장
};
function charge(b, p, dt) {
  const go = p.len / 14;
  if (p.t > p.warn && p.t < p.warn + go) { b.x = clamp(b.x + Math.cos(p.a) * 14 * dt, 2, SV_CFG.map - 2); b.y = clamp(b.y + Math.sin(p.a) * 14 * dt, 2, SV_CFG.map - 2); if (!p.snd) { p.snd = 1; host.sfx?.('roar'); } }
  if (p.t >= p.warn + go + .3) { if (--p.n > 0) { p.t = 0; p.snd = 0; p.a = ang(R.x - b.x, R.y - b.y); return false; } return true; }
  return false;
}
function bossTick(dt) {
  const b = R.boss; if (b.hp <= 0) return;
  b.hit = Math.max(0, b.hit - dt); b.slow = Math.max(0, b.slow - dt);
  const half = b.hp < b.max / 2, gap = half ? .8 : 1, warn = Math.max(.7, half ? .85 : 1);
  const dx = R.x - b.x, dy = R.y - b.y, d = Math.hypot(dx, dy) || 1, sp = b.spd * (b.slow > 0 ? 1 - b.slowP : 1);
  if (!b.pat) {
    b.x += dx / d * sp * dt; b.y += dy / d * sp * dt; b.dir = dx < 0 ? -1 : 1;
    b.next -= dt;
    if (b.next <= 0) {
      const L = R.map.boss.pats, opts = L.length > 1 ? L.filter(k => k !== b.last) : L, k = opts[Math.floor(Math.random() * opts.length)];
      b.last = k; b.pat = { k, t: 0, ...BP[k].start(b, warn) }; b.pat.k = BP[k].tick === charge ? 'charge' : b.pat.k;
    }
  } else {
    const p = b.pat; p.t += dt;
    const done = BP[b.last].tick ? BP[b.last].tick(b, p, dt) : p.t >= p.end;
    if (done) { b.pat = null; b.next = (3.5 + Math.random() * 2) * gap; }
  }
  if (!b.pat?.dig && d < b.r + .28) hurtMe(b.dmg, 'boss');
}

// ───────── 레벨업 선택 ─────────
const pairOf = wid => Object.keys(SV_PASSIVES).find(k => SV_PASSIVES[k].w === wid);   // 무기 → 짝 패시브
function options() {
  const S = SV_CFG, out = [], groups = { nw: [], ow: [], np: [], op: [] };
  if (R.w.length < S.slots.w) for (const id in SV_WEAPONS) if (!R.w.some(w => w.id === id)) groups.nw.push({ t: 'w', id });
  for (const w of R.w) if (!w.evo && w.lv < S.wMax) groups.ow.push({ t: 'w', id: w.id, wt: R.p.some(p => p.id === pairOf(w.id)) ? 1.25 : 1 });   // 진화 짝 패시브가 있으면 강화가 조금 더 잘 나옴
  if (R.p.length < S.slots.p) for (const id in SV_PASSIVES) if (!R.p.some(p => p.id === id)) groups.np.push({ t: 'p', id });
  for (const p of R.p) if (p.lv < S.pMax) groups.op.push({ t: 'p', id: p.id });
  const wt = { nw: 25, ow: 35, np: 15, op: 25 }, avoid = new Set(R.lastOpts || []);
  const keyOf = o => o.t + o.id, taken = new Set();
  const draw1 = (filt) => {
    const live = Object.keys(groups).filter(k => groups[k].some(o => !taken.has(keyOf(o)) && (!filt || filt(o))));
    if (!live.length) return null;
    let s = 0; for (const k of live) s += wt[k]; let r = Math.random() * s, gk = live[0];
    for (const k of live) { r -= wt[k]; if (r < 0) { gk = k; break; } }
    let pool = groups[gk].filter(o => !taken.has(keyOf(o)) && (!filt || filt(o)));
    const fresh = pool.filter(o => !avoid.has(keyOf(o))); if (fresh.length) pool = fresh;   // 새로고침이면 방금 본 것 말고
    let tot = 0; for (const o of pool) tot += o.wt || 1; let q = Math.random() * tot, o = pool[0];
    for (const c of pool) { q -= c.wt || 1; if (q < 0) { o = c; break; } }
    taken.add(keyOf(o)); return o;
  };
  if (R.picks < 5) { const o = draw1(o => o.t === 'w'); if (o) out.push(o); }   // 처음 5번은 무기 하나는 꼭
  while (out.length < 3) { const o = draw1(); if (!o) break; out.push(o); }
  return out.sort(() => Math.random() - .5);
}
function levelUp() {
  R.st = 'level'; KEYS.clear(); host.sfx?.('levelup'); fxPush({ k: 'lvl', x: R.x, y: R.y, t: 0, life: .9 }); burst(R.x, R.y - .8, '#ffe680', 26, 4, .9, .2, 2);
  R.opts = options(); R.lastOpts = R.opts.map(o => o.t + o.id);
  renderLevel();
}
// 진화 조합을 한 줄 그림식으로: [무기 Lv.n/6] + [짝 패시브 ✓/✗] = [진화 무기] (2026-12-06 사용자: 조합이 이해가 안 됨)
function recipe(wid, wlv, givePas) {
  const D = SV_WEAPONS[wid], pid = pairOf(wid), pa = SV_PASSIVES[pid], E = SV_EVOS[SV_EVO_OF[wid]]; if (!pa || !E) return '';
  const cw = R.w.find(w => w.id === wid), lv = wlv ?? cw?.lv ?? 0, hasP = givePas || R.p.some(p => p.id === pid), okW = lv >= SV_CFG.wMax;
  const ready = okW && hasP;
  return `<span class="sv-rc${ready ? ' ok' : ''}"><em>진화</em><span class="${okW ? 'y' : ''}">${D.i} ${cw || wlv != null ? `Lv.${Math.min(lv, SV_CFG.wMax)}/${SV_CFG.wMax}` : `${D.n} Lv.${SV_CFG.wMax}`}</span>+<span class="${hasP ? 'y' : ''}">${pa.i} ${pa.n}</span>=<span class="ev">${E.i} ${E.n}</span>${ready ? `<b>${SV_CFG.evoMin}분 뒤 엘리트 상자로 진화!</b>` : ''}</span>`;
}
function cardHtml(o, i) {
  if (o.t === 'x') return `<button type="button" class="sv-card" data-i="${i}"><span class="sv-ci">${o.i}</span><div><b>${o.n}</b><small>${o.d}</small></div><em>${i + 1}</em></button>`;
  if (o.t === 'w') {
    const D = SV_WEAPONS[o.id], cur = R.w.find(w => w.id === o.id), lv = cur ? cur.lv + 1 : 1, P = PROF[D.p], A = P[lv - 1], Bv = P[lv - 2], pa = SV_PASSIVES[pairOf(o.id)], E = SV_EVOS[SV_EVO_OF[o.id]];
    let d = D.d;
    if (cur) { const ch = []; if (A[0] !== Bv[0]) ch.push(`피해 ${Math.round(D.dmg * SV_TUNE.dmg * Bv[0])} → ${Math.round(D.dmg * SV_TUNE.dmg * A[0])}`); if (A[1] !== Bv[1]) ch.push(D.p === 'A' || D.p === 'D' ? `${D.p === 'A' ? '범위' : '지속'} ×${A[1]}` : `${D.p === 'B' ? '발수' : '대상'} +${A[1] - Bv[1]}`); if (A[2] !== Bv[2]) ch.push(`쿨타임 ×${A[2]}`); d = ch.join(' · '); }
    const hint = pa && E ? recipe(o.id, lv) : '';
    return `<button type="button" class="sv-card${cur ? '' : ' new'}" data-i="${i}"><span class="sv-ci">${D.i}</span><div><b>${D.n} <span class="sv-lvtag">${cur ? `Lv.${cur.lv} → ${lv}` : '새 무기'}</span></b><small>${d}</small>${hint}</div><em>${i + 1}</em></button>`;
  }
  const P = SV_PASSIVES[o.id], cur = R.p.find(p => p.id === o.id), lv = cur ? cur.lv + 1 : 1, wd = SV_WEAPONS[P.w];
  const hint = wd ? recipe(P.w, null, 1) : '';
  return `<button type="button" class="sv-card${cur ? '' : ' new'} pas" data-i="${i}"><span class="sv-ci">${P.i}</span><div><b>${P.n} <span class="sv-lvtag">${cur ? `Lv.${cur.lv} → ${lv}` : '새 패시브'}</span></b><small>${P.d(lv)}</small>${hint}</div><em>${i + 1}</em></button>`;
}
function renderLevel() {
  let opts = R.opts;
  if (!opts.length) opts = R.opts = [{ t: 'x', id: 'heal', i: '🍖', n: '체력 회복', d: '최대 체력의 15% 회복' }, { t: 'x', id: 'atk', i: '💪', n: '공격력 +2%', d: '이번 판 동안 공격력 +2%' }];   // 고를 게 다 떨어지면
  R.lockAt = performance.now();
  $('#svLayer').innerHTML = `<div class="sv-dim"><div class="sv-lvbox"><h3>✨ 레벨 업! <small>Lv.${R.lv - R.queue + 1}${R.queue > 1 ? ` · 남은 선택 ${R.queue}` : ''}</small></h3>
    <div class="sv-cards">${opts.map(cardHtml).join('')}</div>
    <div class="sv-lvfoot"><button type="button" data-a="reroll"${R.reroll && R.opts[0]?.t !== 'x' ? '' : ' disabled'}>🔄 새로고침 ${R.reroll}</button><button type="button" data-a="skip"${R.skip ? '' : ' disabled'}>⏭ 건너뛰기 ${R.skip} <small>(체력 10%)</small></button></div></div></div>`;
  $('#svLayer').onclick = e => {
    if (performance.now() - R.lockAt < 200) return;   // 연타로 다음 선택이 저절로 되지 않게
    const c = e.target.closest('.sv-card'); if (c) return choose(R.opts[+c.dataset.i]);
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'reroll' && R.reroll) { R.reroll--; R.opts = options(); R.lastOpts = R.opts.map(o => o.t + o.id); host.sfx?.('click'); renderLevel(); }
    if (a === 'skip' && R.skip) { R.skip--; R.hp = Math.min(R.S.hp, R.hp + R.S.hp * .1); nextPick(); }
  };
}
function choose(o) {
  if (!o) return;
  applyPick(o);
  R.picks++; host.sfx?.('buy'); nextPick();
}
function applyPick(o) {
  if (o.t === 'w') { const w = R.w.find(q => q.id === o.id); if (w) w.lv++; else addWeapon(o.id); }
  else if (o.t === 'p') { const p = R.p.find(q => q.id === o.id); if (p) p.lv++; else R.p.push({ id: o.id, lv: 1 }); }
  else if (o.id === 'heal') R.hp = Math.min(R.S.hp, R.hp + R.S.hp * .15);
  else if (o.id === 'atk') R.bonusAtk += .02;
  stats(); slotsHtml();
}
function nextPick() {
  R.queue = Math.max(0, R.queue - 1);
  if (R.queue > 0) { R.opts = options(); R.lastOpts = R.opts.map(o => o.t + o.id); return renderLevel(); }
  resume();
}
function resume() { if (!R) return; R.st = 'play'; $('#svLayer').innerHTML = ''; $('#svLayer').onclick = null; lastT = performance.now(); }

// ───────── 상자 · 진화 (기획안 8.1 · 10장) ─────────
// 6분 뒤 생긴 엘리트 상자 · 보조 상자: 무기 Lv.6 + 짝 패시브면 진화 (여럿이면 고름). 아니면 가진 것 하나 강화, 그것도 없으면 체력 25%
function evoReady() { return R.w.filter(w => !w.evo && w.lv >= SV_CFG.wMax && SV_EVO_OF[w.id] && R.p.some(p => p.id === SV_EVOS[SV_EVO_OF[w.id]].pa)); }
function evolve(w) {
  w.evo = SV_EVO_OF[w.id]; w.cd = .2; R.evoN++;
  stats(); slotsHtml(); host.sfx?.('jobUp');
  fxPush({ k: 'lvl', x: R.x, y: R.y, t: 0, life: 1.2 }); burst(R.x, R.y - .8, (WCOL[w.id] || [])[1] || '#ffd45a', 50, 7, 1.1, .3, 3); R.flash = .15;
}
// 2026-12-06 사용자: 상자 = 룰렛. 기본 3개 · 운 좋으면 5개를 한 단계씩 올림 (진화 준비된 무기가 있고 6분 뒤 상자면 진화가 먼저)
const SV_CHEST = { base: 3, lucky: 5, p: .2 };
function chestRoll(it) {
  const n = Math.random() < SV_CHEST.p ? SV_CHEST.lucky : SV_CHEST.base, out = [];
  for (let i = 0; i < n; i++) {
    const ev = it.evo ? evoReady() : [];
    if (ev.length) { const w = ev[Math.floor(Math.random() * ev.length)], E = SV_EVOS[SV_EVO_OF[w.id]]; evolve(w); out.push({ i: E.i, n: E.n, tag: '진화!', evo: 1 }); continue; }
    const ups = [...R.w.filter(w => !w.evo && w.lv < SV_CFG.wMax).map(w => ({ t: 'w', id: w.id, lv: w.lv })), ...R.p.filter(p => p.lv < SV_CFG.pMax).map(p => ({ t: 'p', id: p.id, lv: p.lv }))];
    if (ups.length) { const o = ups[Math.floor(Math.random() * ups.length)], D = o.t === 'w' ? SV_WEAPONS[o.id] : SV_PASSIVES[o.id]; applyPick(o); out.push({ i: D.i, n: D.n, tag: `Lv.${o.lv} → ${o.lv + 1}`, pas: o.t === 'p' }); continue; }
    R.hp = Math.min(R.S.hp, R.hp + R.S.hp * .15); out.push({ i: '🍖', n: '체력 회복', tag: '+15%' });
  }
  return { n, out };
}
function openChest(it) {
  R.st = 'chest'; KEYS.clear(); JOY.on = false; JOY.id = null; $('#svJoy').hidden = true; host.sfx?.('gacha');
  burst(it.x, it.y - .5, '#ffd45a', 30, 5, .8, .25, 2);
  const { n, out } = chestRoll(it), lucky = n > SV_CHEST.base, pool = [...Object.values(SV_WEAPONS), ...Object.values(SV_PASSIVES)].map(d => d.i);
  const tok = (R.chestTok = (R.chestTok || 0) + 1), live = () => R && R.st === 'chest' && R.chestTok === tok;
  $('#svLayer').innerHTML = `<div class="sv-dim"><div class="sv-lvbox sv-chest"><h3>🎁 보물 상자</h3>
    <div class="sv-cnt" id="svCnt"><b>?</b><small>개 강화</small></div>
    <div class="sv-roul${n > 3 ? ' five' : ''}" id="svRoul" hidden>${out.map((o, k) => `<div class="sv-rs spin" data-k="${k}"><span class="ic">${pool[k % pool.length]}</span><b></b><small></small></div>`).join('')}</div>
    <div class="sv-lvfoot"><button type="button" class="main" data-a="ok" disabled>돌리는 중…</button></div></div></div>`;
  const cnt = $('#svCnt'), roul = $('#svRoul'), okB = root.querySelector?.('.sv-chest [data-a="ok"]');
  let stopped = 0, step = 0, done = false;
  const reveal = k => { const el = roul.querySelector?.(`[data-k="${k}"]`), o = out[k]; if (!el) return; el.className = 'sv-rs' + (o.evo ? ' evo' : o.pas ? ' pas' : ''); el.innerHTML = `<span class="ic">${o.i}</span><b>${o.n}</b><small>${o.tag}</small>`; host.sfx?.(o.evo ? 'jobUp' : 'buy'); };
  const finishAnim = () => { if (done) return; done = true; cnt.className = 'sv-cnt' + (lucky ? ' lucky' : ''); cnt.innerHTML = `<b>${n}</b><small>개 강화${lucky ? ' · 대박!' : ''}</small>`; roul.hidden = false; for (let k = stopped; k < n; k++) reveal(k); stopped = n; if (okB) { okB.disabled = false; okB.textContent = '확인'; } };
  // 1) 몇 개? 3 ↔ 5 번갈아 깜빡 → 멈춤  2) 칸마다 아이콘이 파바박 돌다 하나씩 멈춤
  const tick = () => {
    if (!live() || done) return; step++;
    if (step <= 14) { const v = step === 14 ? n : (step % 2 ? 5 : 3); cnt.innerHTML = `<b>${v}</b><small>개 강화${step === 14 && lucky ? ' · 대박!' : ''}</small>`; if (step === 14) { cnt.className = 'sv-cnt' + (lucky ? ' lucky' : ''); roul.hidden = false; host.sfx?.(lucky ? 'reveal' : 'coin'); } else host.sfx?.('click'); return setTimeout(tick, 40 + step * 7); }
    for (let k = stopped; k < n; k++) { const el = roul.querySelector?.(`[data-k="${k}"] .ic`); if (el) el.textContent = pool[Math.floor(Math.random() * pool.length)]; }
    if (step % 2 === 0) host.sfx?.('click');
    if (step > 20 && (step - 20) % 5 === 0) { reveal(stopped++); if (stopped >= n) return finishAnim(); }
    setTimeout(tick, 55);
  };
  setTimeout(tick, 250);
  R.lockAt = performance.now();
  const close = () => { if (R.queue > 0) levelUp(); else resume(); };
  $('#svLayer').onclick = e => {
    if (performance.now() - R.lockAt < 250) return;
    if (!done) return finishAnim();   // 누르면 바로 결과
    if (e.target.closest('[data-a="ok"]')) close();
  };
}

// ───────── 일시정지 · 끝 ─────────
function pauseMenu() {
  if (R?.st !== 'play') return;
  R.st = 'pause'; KEYS.clear(); JOY.on = false; JOY.id = null; $('#svJoy').hidden = true;
  const S = R.S;
  $('#svLayer').innerHTML = `<div class="sv-dim"><div class="sv-lvbox sv-pbox"><h3>⏸ 일시정지</h3>
    <div class="sv-stat"><span>최대 체력 <b>${Math.round(S.hp)}</b></span><span>이동 속도 <b>${S.spd.toFixed(1)}</b></span><span>공격력 <b>+${Math.round(S.atk * 100)}%</b></span><span>쿨타임 <b>−${Math.round(S.cdr * 100)}%</b></span><span>범위 <b>+${Math.round(S.area * 100)}%</b></span><span>자석 <b>${S.mag.toFixed(1)}칸</b></span></div>
    ${R.w.filter(w => !w.evo && SV_EVO_OF[w.id]).length ? `<div class="sv-rcs"><h4>진화 조합</h4>${R.w.filter(w => !w.evo && SV_EVO_OF[w.id]).map(w => recipe(w.id)).join('')}<small>무기를 Lv.${SV_CFG.wMax}까지 올리고 짝 패시브를 가지면, ${SV_CFG.evoMin}분 뒤 엘리트 상자를 열 때 진화해요</small></div>` : ''}
    <div class="sv-lvfoot"><button type="button" class="main" data-a="go">▶ 계속하기</button></div>
    <div class="sv-lvfoot"><button type="button" data-a="town">🏘️ 마을로 <small>(판은 저장)</small></button><button type="button" data-a="quit">🏳️ 포기하기</button></div></div></div>`;
  $('#svLayer').onclick = e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'go') resume();
    if (a === 'town') toTown();
    if (a === 'quit') { R.st = 'play'; finish(false, '포기했어요'); }
  };
}
function finish(win, why) {
  if (R.st === 'result') return;
  R.st = 'result'; KEYS.clear(); JOY.on = false; JOY.id = null; $('#svJoy').hidden = true; snapDel();
  R.end = { win, why, how: win ? 'clear' : why === '포기했어요' ? 'quit' : 'dead', cause: why === '쓰러졌어요' ? R.lastSrc || '?' : 'timeout', t: Math.min(R.t, R.runSec) / R.k, boss: R.boss ? R.t - R.bossAt : 0 };
  if (win) R.kinds[R.map.boss.img] = 1;
  host.sfx?.(win ? 'jobUp' : 'die');
  const sec = Math.max(1, R.t), rows = R.w.map(w => { const D = wName(w), v = R.dmg[w.id] || 0; return `<tr><td>${D.i} ${D.n} <small>${w.evo ? '진화' : 'Lv.' + w.lv}</small></td><td>${nf(v)}</td><td>${nf(v / sec)}</td></tr>`; }).join('');
  $('#svLayer').innerHTML = `<div class="sv-dim"><div class="sv-lvbox sv-res ${win ? 'win' : 'lose'}"><h3>${win ? '🏆 클리어!' : '💀 실패'}</h3><p class="sv-why">${R.map.i} ${R.map.n} · ${R.diff.n} — ${win ? `${R.map.boss.n}을(를) 쓰러뜨렸어요!` : why}</p>
    <div class="sv-stat big"><span>생존 시간 <b>${fmtT(R.end.t)}</b></span><span>처치 <b>${nf(R.kills)}</b></span><span>레벨 <b>${R.lv}</b></span><span>진화 <b>${R.evoN}</b></span>${win ? `<span>보스 처치 <b>${fmtT(R.end.boss)}</b></span>` : ''}</div>
    <div class="sv-rew" id="svRew">🎖️ 정산하는 중…</div>
    <details class="sv-dmg"><summary>무기별 피해 보기</summary><table><tr><th>무기</th><th>피해</th><th>초당</th></tr>${rows}</table></details>
    ${R.k < 1 ? '<p class="sv-note">짧은 판은 랭킹에 안 남아요.</p>' : ''}
    <div class="sv-lvfoot"><button type="button" class="main" data-a="again">🔁 다시 도전</button><button type="button" data-a="lobby">로비로</button></div></div></div>`;
  $('#svLayer').onclick = e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'again') startRun();
    if (a === 'lobby') lobby();
  };
  settle(R);
}
// 서버 정산: 휘장 · 첫 클리어 보너스 · 업적. 응답을 못 받으면 다시 보냄 (같은 판은 서버가 한 번만 셈)
async function settle(run, n = 0) {
  const body = { id: run.run, t: run.end.t, boss: run.end.boss, clear: run.end.win ? 1 : 0, kills: run.kills, elite: run.eliteK, lv: run.lv,
    w: run.w.map(w => w.id), p: run.p.map(p => p.id), e: run.w.filter(w => w.evo).map(w => w.evo), m: Object.keys(run.kinds),
    how: run.end.how, cause: run.end.cause, hurt: Math.round(Object.values(run.hb || {}).reduce((a, b) => a + b, 0)), wd: run.w.map(w => [w.id, w.lv, Math.round(run.dmg[w.id] || 0)]), pd: run.p.map(p => [p.id, p.lv]) };   // 관리자 통계 (판 끝에 한 번)
  const show = h => { if (R === run && root) { const el = $('#svRew'); if (el) el.innerHTML = h; } };
  if (!host.api || run.run === 'local') return show(`🎖️ 생존 휘장 <b>+${svReward(body.t, body.kills, body.elite, body.clear, run.diff.id)}</b> <small>(서버 없이 시험 중이라 저장 안 됨)</small>`);
  try {
    const j = await host.api('/api/surv/end', body), r = j.res || {};
    if (j.prof) LOBBY.P = svFix(j.prof);
    const tot = (r.got || 0) + (r.first || 0) + (r.ach || []).reduce((s, a) => s + a.g, 0);
    show(`<div class="sv-rewbig">🎖️ 생존 휘장 <b>+${nf(tot)}</b></div>${r.first ? `<small>🥇 첫 클리어 보너스 +${r.first}</small>` : ''}${(r.ach || []).map(a => `<small>🏅 업적 「${a.n}」 +${a.g}</small>`).join('')}${LOBBY.P ? `<small>지금 가진 휘장 ${nf(LOBBY.P.medals)}</small>` : ''}`);
    if (tot) host.sfx?.('coin');
  } catch (e) {
    if (n < 3 && !/끝난 판|오래된/.test(e.message || '')) { show('🎖️ 정산하는 중… (다시 보내는 중)'); return setTimeout(() => settle(run, n + 1), 2000 * (n + 1)); }
    show(`😢 정산하지 못했어요 <small>${e.message || ''}</small>`);
  }
}
// ───────── 2026-12-08 사용자: 마을 채팅 (로비 = 사냥터 명판 아래 · 게임 중 = 무기 칸 위 작은 채팅, 누르면 채팅 창 + 게임 멈춤) ─────────
const CHAT = { open: false, t: 0, sig: '', paused: false };
function chatWire() {
  const box = $('#svChatBox');
  box.onclick = e => { if (e.target === box || e.target.closest('[data-cb="x"]')) chatClose(); };
  $('#svMChatRun').onclick = () => chatOpen(); $('#svChatBtn').onclick = () => chatOpen();
  $('#svCbForm').onsubmit = e => { e.preventDefault(); const inp = $('#svCbIn'), t = inp.value.trim(); if (!t) return; const why = host.chatSend?.(t); if (why) return toastIn(why); inp.value = ''; chatTick(true); };
  clearInterval(CHAT.t); CHAT.t = setInterval(() => chatTick(), 700); chatTick(true);
}
function chatLines(n) { try { return host?.chatTail?.(n) || []; } catch { return []; } }
const chatLi = l => l.s ? `<li class="s">${esc(l.t)}</li>` : `<li${l.m ? ' class="m"' : ''}><b>${esc(l.n)}</b> ${esc(l.t)}</li>`;
function chatTick(force) {
  if (!root) return;
  const run = !!R && !$('.sv-hud').hidden && !$('#svLayer').children.length;   // 레벨 업 · 상자 선택지 · 일시정지 · 결과 창이 떠 있으면 숨김
  $('#svMChatRun').hidden = !run; $('#svChatBtn').hidden = !run;
  const L = chatLines(CHAT.open ? 40 : 3), sig = L.length + '|' + (L.length ? JSON.stringify(L[L.length - 1]) : '') + '|' + CHAT.open;
  if (!force && sig === CHAT.sig && !root.querySelector('.sv-mchat.lob:empty')) return; CHAT.sig = sig;
  const mini = L.slice(-3), mh = mini.length ? `<ul>${mini.map(chatLi).join('')}</ul>` : '<ul><li class="s">마을 채팅이 여기 보여요 · 누르면 채팅 창</li></ul>';
  for (const el of root.querySelectorAll('.sv-mchat')) el.innerHTML = mh;
  if (CHAT.open) { const ul = $('#svCbLog'), end = ul.scrollTop + ul.clientHeight >= ul.scrollHeight - 30; ul.innerHTML = L.map(chatLi).join('') || '<li class="s">아직 채팅이 없어요</li>'; if (end || force) ul.scrollTop = ul.scrollHeight; }
}
function chatOpen() {
  if (!root || CHAT.open) return;
  if (R?.st === 'play') { R.st = 'pause'; CHAT.paused = true; KEYS.clear(); JOY.on = false; JOY.id = null; $('#svJoy').hidden = true; }
  CHAT.open = true; host.sfx?.('click');
  $('#svCbNote').textContent = R ? '⏸ 게임 멈춤 · 닫으면 이어서' : '';
  $('#svChatBox').hidden = false; chatTick(true);
  if (matchMedia('(pointer: fine)').matches) setTimeout(() => $('#svCbIn')?.focus(), 30);
}
function chatClose() {
  if (!CHAT.open) return; CHAT.open = false; $('#svChatBox').hidden = true; $('#svCbIn')?.blur(); KEYS.clear();
  if (CHAT.paused) { CHAT.paused = false; if (R?.st === 'pause' && !$('#svLayer').children.length) resume(); }
  chatTick(true);
}
function toastIn(t) { const el = document.createElement('div'); el.className = 'sv-toast'; el.textContent = t; $('#svStage').append(el); setTimeout(() => el.remove(), 2600); }

// ───────── 화면 효과 (전투 계산과 따로) ─────────
// 2026-12-06 사용자: 바닥이랑 차이가 안 나서 스킬을 쓰는지 모르겠음 → 무기마다 색을 정하고, 어두운 그림자 위에 빛(lighter)을 겹쳐 또렷하게
const WCOL = { w01: ['#e9fbff', '#3fc6ff'], w02: ['#fff6c0', '#ffb020'], w03: ['#f6e6ff', '#b45cff'], w04: ['#ffe2c0', '#ff8a2a'], w05: ['#ffe8c8', '#d98a3a'], w06: ['#ffd6ff', '#d24cff'], w07: ['#effcff', '#7fdcff'], w08: ['#e6fff6', '#3fe0b0'], w09: ['#ffffff', '#5fe8ff'], w10: ['#fff2b0', '#ff5a1a'], w11: ['#fff8d8', '#ffcf3a'], w12: ['#fff4cc', '#ffbf30'] };
function fxPush(f) { if (R.fx.length < 220) R.fx.push(f); }
function num(x, y, v, c, big) { if (R.nums.length > 90) R.nums.shift(); R.nums.push({ x: x + (Math.random() - .5) * .4, y, v: Math.round(v), c, big, t: 0 }); }
// 빛 알갱이 (x, y 타일 · 속도 타일/초)
// 2026-12-06 사용자: 번쩍이기만 하고 실속이 없음 → 알갱이 수 · 빛 세기를 줄이고(FXK), 고리 알갱이는 판정 범위 밖으로 안 날아가게
const FXK = { n: .45, glow: .55 };
function burst(x, y, c, n = 8, sp = 4, life = .45, sz = .18, up = 0) {
  n = Math.max(1, Math.round(n * FXK.n));
  for (let i = 0; i < n && R.pt.length < 600; i++) {
    const a = Math.random() * Math.PI * 2, v = sp * (.35 + Math.random() * .75);
    R.pt.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7 - up, t: 0, life: life * (.6 + Math.random() * .6), c, s: sz * (.6 + Math.random() * .8) });
  }
}
function ringBurst(x, y, r, c, n = 18, sp = 3) {
  n = Math.max(4, Math.round(n * FXK.n)); sp = Math.min(sp, .8);   // 판정 경계에서 살짝만 퍼짐
  for (let i = 0; i < n && R.pt.length < 600; i++) { const a = i / n * Math.PI * 2 + Math.random() * .2; R.pt.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * .7, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * .7, t: 0, life: .35 + Math.random() * .2, c, s: .16 + Math.random() * .1 }); }
}
function boltPath(x, y) {   // 하늘에서 내리치는 지그재그 + 곁가지
  const top = y - 8.5, pts = [[x + (Math.random() - .5) * 2, top]], n = 9;
  for (let i = 1; i < n; i++) { const k = i / n; pts.push([x + (pts[0][0] - x) * (1 - k) + (Math.random() - .5) * .9, top + (y - top) * k]); }
  pts.push([x, y]);
  const br = [2, 5].map(j => { const [bx, by] = pts[j], d = Math.random() < .5 ? -1 : 1; return [[bx, by], [bx + d * .8, by + .9], [bx + d * 1.3, by + 1.6]]; });
  return { pts, br };
}
function fxTick(dt) {
  for (const f of R.fx) f.t += dt; R.fx = R.fx.filter(f => f.t < f.life);
  for (const n of R.nums) n.t += dt; R.nums = R.nums.filter(n => n.t < .7);
  for (const p of R.pt) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .9; p.vy = p.vy * .9 + .6 * dt; }
  R.pt = R.pt.filter(p => p.t < p.life);
  R.flash = Math.max(0, (R.flash || 0) - dt);
}

// ───────── 그리기 ─────────
let GRASS = null, PAT = null, GRASS_K = '';
const pal = () => (R?.map || SV_MAP_BY[LOBBY.map] || SV_MAPS[0]);
const grassPat = () => { if (GRASS_K !== pal().id) { GRASS = null; PAT = null; } return PAT || (PAT = g.createPattern(grassTex(), 'repeat')); };
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => clamp(Math.round(v * k), 0, 255); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
function grassTex() {   // 2026-12-06 스킬이 잘 보이게 바닥은 차분하게. 맵마다 색 (SV_MAPS.g)
  if (GRASS) return GRASS;
  const M = pal(), [c0, c1] = M.g; GRASS_K = M.id;
  const N = 256, c = mkC(N, N), x = c.getContext('2d');
  x.fillStyle = c0; x.fillRect(0, 0, N, N);
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26; i++) { const px = rnd() * N, py = rnd() * N, r = 18 + rnd() * 34; x.globalAlpha = rnd() < .5 ? .5 : .4; x.fillStyle = rnd() < .5 ? shade(c0, .88) : c1; for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { x.beginPath(); x.ellipse(px + ox, py + oy, r, r * .7, 0, 0, 7); x.fill(); } }
  x.globalAlpha = .5; x.fillStyle = shade(c0, .7);
  for (let i = 0; i < 60; i++) { const px = rnd() * N, py = rnd() * N; if (M.deco === 'rock') { x.fillRect(px, py, 3, 2); continue; } x.fillRect(px, py, 2, 5); x.fillRect(px + 3, py + 1, 2, 4); }
  x.globalAlpha = 1;
  if (M.id === 'plain' || M.id === 'forest') for (let i = 0; i < 9; i++) { const px = rnd() * N, py = rnd() * N; x.fillStyle = ['#f3ecd0', '#f0cfdc', '#efe2a0'][i % 3]; x.beginPath(); x.arc(px, py, 1.8, 0, 7); x.fill(); }
  return (GRASS = c);
}
function mkC(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }
const sx = x => (x - R.cx) * TS + W / 2, sy = y => (y - R.cy) * TS + H / 2;
// 바깥 검은 외곽선 그림 (본게임 inkImage와 같은 느낌): 화면 크기로 한 번 구워 두고 다시 씀 (크기가 바뀌면 SPR.clear)
const SPR = new Map();
function outl(key, w, h, paint) {
  let o = SPR.get(key); if (o) return o;
  if (SPR.size > 400) SPR.clear();
  const p = Math.max(2, Math.round(TS * .06)) + 1, D = DPR, cw = Math.ceil((w + p * 2) * D), ch = Math.ceil((h + p * 2) * D);
  const a = mkC(cw, ch), ax = a.getContext('2d'); ax.scale(D, D); ax.translate(p, p); paint(ax, w, h);
  const k = mkC(cw, ch), kx = k.getContext('2d'); kx.drawImage(a, 0, 0); kx.globalCompositeOperation = 'source-in'; kx.fillStyle = '#161a24'; kx.fillRect(0, 0, cw, ch);
  const c = mkC(cw, ch), x = c.getContext('2d'), r = (p - 1) * D;
  for (let i = 0; i < 16; i++) { const an = i / 16 * Math.PI * 2; x.drawImage(k, Math.cos(an) * r, Math.sin(an) * r); }
  x.drawImage(a, 0, 0);
  o = { c, w: w + p * 2, h: h + p * 2, p }; SPR.set(key, o); return o;
}
const emoSpr = (ch, sz) => outl('e:' + ch + sz, sz, sz, (x, w, h) => { x.font = `${Math.round(h * .86)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, w / 2, h * .54); });
const GEMC = { s: ['#7fe08a', '#3aa95a'], m: ['#6cd2ff', '#2a86d6'], l: ['#ff8ad8', '#c83aa0'] };
const gemSpr = (k, r) => outl('g:' + k + r, r * 2, r * 2.6, (x, w, h) => { const [c1, c2] = GEMC[k]; x.fillStyle = c2; x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w, h * .52); x.lineTo(w / 2, h); x.lineTo(0, h * .52); x.closePath(); x.fill(); x.fillStyle = c1; x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w, h * .52); x.lineTo(w / 2, h * .62); x.lineTo(0, h * .52); x.closePath(); x.fill(); x.fillStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.moveTo(w * .5, h * .12); x.lineTo(w * .66, h * .44); x.lineTo(w * .5, h * .4); x.closePath(); x.fill(); });
const arrowSpr = L => outl('a:' + L, L, L * .26, (x, w, h) => { x.fillStyle = '#7a5230'; x.fillRect(w * .12, h * .4, w * .7, h * .2); x.fillStyle = '#ff7a59'; x.beginPath(); x.moveTo(0, h * .1); x.lineTo(w * .2, h * .5); x.lineTo(0, h * .9); x.lineTo(w * .1, h * .5); x.closePath(); x.fill(); x.fillStyle = '#f4f4f4'; x.beginPath(); x.moveTo(w * .78, 0); x.lineTo(w, h * .5); x.lineTo(w * .78, h); x.closePath(); x.fill(); });
const GLOW = new Map();
function glowDot(c) {   // 부드러운 빛 점 (색마다 한 번)
  let o = GLOW.get(c); if (o) return o;
  o = mkC(64, 64); const x = o.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, '#ffffff'); gr.addColorStop(.22, c); gr.addColorStop(.6, c + '55'); gr.addColorStop(1, c + '00');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64); GLOW.set(c, o); return o;
}
const glow = (X, Y, sz, c, a = 1) => { g.globalAlpha = a * FXK.glow; g.drawImage(glowDot(c), X - sz / 2, Y - sz / 2, sz, sz); };
const DARK = new Map();
function darkOf(im) {
  let c = DARK.get(im); if (c) return c;
  c = mkC(im.width, im.height); const x = c.getContext('2d');
  x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(50,25,10,.38)'; x.fillRect(0, 0, c.width, c.height);
  DARK.set(im, c); return c;
}
function drawMon(e, t) {
  const E = e.E, img = e.img || E.img, im = host.monImg?.(img), X = sx(e.x), Y = sy(e.y), L = TS * 1.35 * (E.s || 1);
  g.fillStyle = 'rgba(20,30,20,.28)'; g.beginPath(); g.ellipse(X, Y, L * .32, L * .1, 0, 0, 7); g.fill();
  const hop = Math.abs(Math.sin(t * 9 + (e.seed || 0))) * TS * .05;
  if (!im) { g.fillStyle = E.dark ? '#7a4a2a' : '#c0392b'; g.strokeStyle = '#161a24'; g.lineWidth = 3; g.beginPath(); g.arc(X, Y - L * .35 - hop, L * .35, 0, 7); g.fill(); g.stroke(); return; }
  const a = im.height / im.width, w = Math.round(a > 1 ? L / a : L), h = Math.round(a > 1 ? L : L * a), hit = e.hit > 0;
  const sp = outl(`m:${img}:${E.dark ? 1 : 0}:${hit ? 1 : 0}:${w}`, w, h, (x, w2, h2) => { x.drawImage(E.dark ? darkOf(im) : im, 0, 0, w2, h2); if (hit) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(255,255,255,.78)'; x.fillRect(0, 0, w2, h2); } });
  g.save(); g.translate(X, Y - hop); if (R.x < e.x) g.scale(-1, 1);
  g.drawImage(sp.c, -sp.w / 2, -sp.h + sp.p, sp.w, sp.h); g.restore();
}
function drawObs(o) {   // 장애물: 나무(그림에 그림자 있음) · 바위(외곽선)
  const X = sx(o.x), Y = sy(o.y), im = host.art?.(o.tree ? 'tree-' + o.v : 'gather-rock-normal-' + o.v);
  if (!o.tree) { g.fillStyle = 'rgba(20,30,20,.3)'; g.beginPath(); g.ellipse(X, Y, o.r * TS * 1.1, o.r * TS * .45, 0, 0, 7); g.fill(); }
  if (!im) { g.fillStyle = o.tree ? '#3f7a35' : '#8a8f99'; g.strokeStyle = '#161a24'; g.lineWidth = 3; g.beginPath(); if (o.tree) g.arc(X, Y - TS * 1.1, TS * .9, 0, 7); else g.ellipse(X, Y - o.r * TS * .4, o.r * TS * 1.1, o.r * TS * .8, 0, 0, 7); g.fill(); g.stroke(); return; }
  const w = Math.round(o.tree ? TS * 2.3 : o.r * TS * 2.6), h = Math.round(w * im.height / im.width);
  if (o.tree) { const sp = outl('t:' + o.v + ':' + w, w, h, (x, w2, h2) => x.drawImage(im, 0, 0, w2, h2)); g.drawImage(sp.c, X - sp.w / 2, Y - sp.h + sp.p + h * .015, sp.w, sp.h); return; }
  const sp = outl('r:' + o.v + ':' + w, w, h, (x, w2, h2) => x.drawImage(im, 0, 0, w2, h2)); g.drawImage(sp.c, X - sp.w / 2, Y - sp.h + sp.p + h * .12, sp.w, sp.h);
}
function eliteAura(e, t) { g.save(); g.globalCompositeOperation = 'lighter'; glow(sx(e.x), sy(e.y) - TS * 1, TS * (3.2 + .3 * Math.sin(t * 6)), '#ff3020', .45); g.restore(); g.globalAlpha = 1; }
function hpBar(e) { const X = sx(e.x), Y = sy(e.y) - TS * 1.35 * (e.E.s || 1) - 8, w = TS * 1.6; g.fillStyle = '#161a24'; g.fillRect(X - w / 2 - 2, Y - 2, w + 4, 8); g.fillStyle = '#e8433a'; g.fillRect(X - w / 2, Y, w * clamp(e.hp / e.max, 0, 1), 4); }
function drawRing(p, t) {   // 화염 고리 · 태양 화환: 어두운 띠 위에 불길이 도는 고리
  const a = Math.min(1, (p.life - p.t) * 3, p.t * 6), X = sx(R.x), Y = sy(R.y) - TS * .1, rx = p.r * TS, ry = rx * .66, sun = p.big;
  g.save(); g.globalAlpha = a * .35; g.strokeStyle = '#2a0800'; g.lineWidth = TS * .55; g.beginPath(); g.ellipse(X, Y, rx, ry, 0, 0, 7); g.stroke();
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * .8; g.strokeStyle = sun ? '#ffd040' : '#ff6a1a'; g.lineWidth = TS * .34; g.beginPath(); g.ellipse(X, Y, rx, ry, 0, 0, 7); g.stroke();
  g.globalAlpha = a; g.strokeStyle = '#fff0a0'; g.lineWidth = TS * .1; g.beginPath(); g.ellipse(X, Y, rx, ry, 0, 0, 7); g.stroke();
  const n = sun ? 18 : 12;
  for (let i = 0; i < n; i++) { const an = t * 2.4 + i / n * Math.PI * 2, fx = X + Math.cos(an) * rx, fy = Y + Math.sin(an) * ry, fl = .7 + .3 * Math.sin(t * 14 + i * 1.7); glow(fx, fy - TS * .25 * fl, TS * (.9 + .4 * fl), sun ? '#ffc020' : '#ff5010', a * .9); glow(fx, fy - TS * .15, TS * .45, '#fff4c0', a * .8); }
  if (sun) glow(X, Y, rx * 1.2, '#ffb020', a * .25);
  g.restore(); g.globalAlpha = 1;
}
function drawDrones(p, t) {   // 톱니 드론 · 위성: 빛 꼬리를 끌며 도는 톱니
  const a = Math.min(1, (p.life - p.t) * 3, p.t * 6), isz = Math.round(TS * (p.big ? .7 : .6)), sp = emoSpr(p.big ? '🛰️' : '⚙️', isz);
  for (let i = 0; i < p.n; i++) {
    const an = p.a0 + p.t * 3.2 + i / p.n * Math.PI * 2, X = sx(R.x + Math.cos(an) * p.r), Y = sy(R.y + Math.sin(an) * p.r * .8) - TS * .3;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let k = 1; k <= 5; k++) { const a2 = an - k * .12; glow(sx(R.x + Math.cos(a2) * p.r), sy(R.y + Math.sin(a2) * p.r * .8) - TS * .3, TS * (.9 - k * .1), '#3fe0b0', a * (1 - k / 6) * .8); }
    glow(X, Y, TS * 1.3, '#5fffd0', a * .7); g.restore();
    g.globalAlpha = a; g.save(); g.translate(X, Y); g.rotate(t * 10); g.drawImage(sp.c, -sp.w / 2, -sp.h / 2, sp.w, sp.h); g.restore(); g.globalAlpha = 1;
  }
}
function drawPools(t) {   // 독 웅덩이: 풀밭과 확 다른 보라 독 + 어두운 테두리 + 끓는 거품
  for (const p of R.pools) {
    if (p.type === 'ring' || p.type === 'drone') continue;
    if (p.t < p.land) continue;
    const a = Math.min(1, (p.life - p.t) * 2, (p.t - p.land) * 6), X = sx(p.x), Y = sy(p.y), rx = p.r * TS, ry = rx * .62;
    g.globalAlpha = a * .7; g.fillStyle = '#2a0b3d'; g.beginPath(); g.ellipse(X, Y, rx + 4, ry + 3, 0, 0, 7); g.fill();
    const gr = g.createRadialGradient(X, Y, 0, X, Y, rx); gr.addColorStop(0, 'rgba(232,140,255,.85)'); gr.addColorStop(.7, 'rgba(170,60,230,.8)'); gr.addColorStop(1, 'rgba(100,20,150,.85)');
    g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.ellipse(X, Y, rx, ry, 0, 0, 7); g.fill();
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * .35; g.strokeStyle = '#ffb8ff'; g.lineWidth = 2;
    for (let i = 0; i < 2; i++) { const s0 = t * (1.4 + i * .5) + i * 2; g.beginPath(); g.ellipse(X, Y, rx * (.45 + i * .25), ry * (.45 + i * .25), 0, s0, s0 + 2.2); g.stroke(); }
    for (let i = 0; i < 5; i++) { const bb = (t * 1.3 + i / 5 + p.x) % 1, bx = X + Math.cos(i * 2.3 + p.y) * rx * .6, by = Y + Math.sin(i * 2.3 + p.y) * ry * .55 - bb * TS * .5; glow(bx, by, TS * (.25 + bb * .3), '#f080ff', a * (1 - bb)); }
    g.restore(); g.globalAlpha = 1;
  }
}
const HZC = { r: ['235,30,30', '#ff9a5a', '#3a0505'], p: ['150,40,220', '#d08aff', '#22063a'], c: ['40,160,255', '#9ae0ff', '#04203a'], m: ['200,60,255', '#f0b0ff', '#2a0640'] };
function drawHz(t) {   // 보스 바닥 위험: 예고(어두운 테두리 + 차오름) → 번쩍 → 독 웅덩이는 남음
  for (const h of R.bz) {
    const [rgb, hi, dk] = HZC[h.col || 'r'], q = Math.min(1, h.t / h.warn), pulse = .5 + .5 * Math.sin(t * 18);
    if (h.sh === 'c') {
      const X = sx(h.x), Y = sy(h.y), rx = h.r * TS, ry = rx * .62, ring = p => { g.beginPath(); g.ellipse(X, Y, rx * p, ry * p, 0, 0, 7); if (h.r0) g.ellipse(X, Y, h.r0 * TS, h.r0 * TS * .62, 0, 0, 7, true); };
      if (!h.done) { g.fillStyle = `rgba(${rgb},${.18 + q * .22 + pulse * .08})`; ring(1); g.fill('evenodd'); g.strokeStyle = dk; g.lineWidth = 5; ring(1); g.stroke(); g.strokeStyle = hi; g.lineWidth = 2; ring(1); g.stroke(); g.fillStyle = `rgba(${rgb},${.3 + q * .35})`; if (!h.r0) { ring(q); g.fill(); } continue; }
      if (h.linger) { const a = Math.min(1, (h.warn + h.linger - h.t) / .6); g.globalAlpha = .55 * a; g.fillStyle = `rgb(${rgb})`; ring(1); g.fill('evenodd'); g.globalAlpha = a; g.strokeStyle = dk; g.lineWidth = 4; ring(1); g.stroke(); g.save(); g.globalCompositeOperation = 'lighter'; glow(X + Math.sin(t * 5 + h.x) * rx * .4, Y - 4, TS * .9, hi, .4 * a); g.restore(); g.globalAlpha = 1; continue; }
      const f = (h.t - h.warn) / h.life; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.fillStyle = hi; ring(1); g.fill('evenodd'); g.restore(); g.globalAlpha = 1;
    } else {
      g.save(); g.translate(sx(h.x), sy(h.y)); g.rotate(h.a);
      if (!h.done) { g.fillStyle = `rgba(${rgb},${.18 + q * .2 + pulse * .08})`; g.strokeStyle = dk; g.lineWidth = 4; g.beginPath(); g.rect(0, -h.w * TS, h.len * TS, h.w * 2 * TS); g.fill(); g.stroke(); g.fillStyle = `rgba(${rgb},${.3 + q * .35})`; g.fillRect(0, -h.w * TS, h.len * TS * q, h.w * 2 * TS); }
      else { const f = (h.t - h.warn) / h.life; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.fillStyle = hi; g.fillRect(0, -h.w * TS * (1 - f * .5), h.len * TS, h.w * 2 * TS * (1 - f * .5)); }
      g.restore(); g.globalAlpha = 1;
    }
  }
}
function draw(t) {
  const M = SV_CFG.map;
  R.cx = R.x; R.cy = R.y - .6;
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  // 바닥 (반복 풀밭) + 맵 바깥
  g.fillStyle = shade(pal().g[0], .5); g.fillRect(0, 0, W, H);
  const k = TS / 48, pat = grassPat();
  g.save(); const ox = sx(0), oy = sy(0); g.beginPath(); g.rect(Math.max(0, ox), Math.max(0, oy), Math.min(W, sx(M)) - Math.max(0, ox), Math.min(H, sy(M)) - Math.max(0, oy)); g.clip();
  g.translate(ox, oy); g.scale(k, k); g.fillStyle = pat; g.fillRect(-ox / k, -oy / k, W / k, H / k); g.restore();
  g.strokeStyle = shade(pal().g[0], .35); g.lineWidth = 6; g.strokeRect(sx(0), sy(0), M * TS, M * TS);
  drawPools(t);
  // 바닥 효과: 충격파 · 그을림
  for (const f of R.fx) {
    if (f.t < 0) continue;
    const q = f.t / f.life, X = sx(f.x), Y = sy(f.y);
    if (f.k === 'boom' || f.k === 'bolt' || f.k === 'splash') {
      const r = (f.k === 'boom' ? f.r : f.k === 'bolt' ? 1.1 : 1.3) * TS;
      g.globalAlpha = (1 - q) * .45; g.fillStyle = f.k === 'splash' ? '#3a0f50' : '#1d1a14'; g.beginPath(); g.ellipse(X, Y, r * .7, r * .44, 0, 0, 7); g.fill();
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - q) * .9; g.strokeStyle = f.k === 'boom' ? '#ffb35a' : f.k === 'bolt' ? '#8ff0ff' : '#e07aff'; g.lineWidth = TS * .16 * (1 - q) + 1.5;
      g.beginPath(); g.ellipse(X, Y, r * (.3 + q * .9), r * (.3 + q * .9) * .62, 0, 0, 7); g.stroke(); g.restore(); g.globalAlpha = 1;
    }
  }
  for (const m of R.marks) {   // 낙석 예고: 어두운 원 + 차오르는 주황 테두리
    const q = Math.min(1, m.t / m.warn), X = sx(m.x), Y = sy(m.y), rx = m.r * TS, ry = rx * .62;
    g.globalAlpha = .35 + q * .3; g.fillStyle = '#3a1a05'; g.beginPath(); g.ellipse(X, Y, rx, ry, 0, 0, 7); g.fill();
    g.globalAlpha = 1; g.strokeStyle = '#1a0c02'; g.lineWidth = 5; g.beginPath(); g.ellipse(X, Y, rx, ry, 0, 0, 7); g.stroke(); g.strokeStyle = '#ffb35a'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(X, Y, rx, ry, 0, -Math.PI / 2, -Math.PI / 2 + q * Math.PI * 2); g.stroke();
    g.fillStyle = `rgba(255,150,60,${.25 + q * .35})`; g.beginPath(); g.ellipse(X, Y, rx * q, ry * q, 0, 0, 7); g.fill();
  }
  for (const e of R.en) {   // 적 돌진 예고 (빨간 줄) · 원거리 조준 (빛)
    if (e.hp <= 0 || e.st !== 'warn') continue;
    if (e.E.ai === 'ranged') continue;
    const L = (e.elite ? 10 : 9) * .65, pulse = .5 + .5 * Math.sin(t * 20); g.save(); g.translate(sx(e.x), sy(e.y)); g.rotate(e.da);
    g.fillStyle = `rgba(230,30,30,${.22 + pulse * .15})`; g.strokeStyle = '#3a0505'; g.lineWidth = 3; g.beginPath(); g.rect(0, -e.r * TS, L * TS, e.r * 2 * TS); g.fill(); g.stroke(); g.restore();
  }
  if (R.evWarn?.t > 0) {   // 늑대 떼 지나갈 길 (빨간 띠 + 화살표)
    const v = R.evWarn, pulse = .5 + .5 * Math.sin(t * 18); g.save(); g.translate(sx(v.x), sy(v.y)); g.rotate(v.a);
    g.fillStyle = `rgba(230,30,30,${.16 + pulse * .14})`; g.strokeStyle = '#3a0505'; g.lineWidth = 3; g.beginPath(); g.rect(-13 * TS, -v.w / 2 * TS, 26 * TS, v.w * TS); g.fill(); g.stroke();
    g.fillStyle = `rgba(255,255,255,${.5 + pulse * .3})`; for (let i = -2; i <= 2; i++) { const ax = i * 4 * TS; g.beginPath(); g.moveTo(ax + TS * .9, 0); g.lineTo(ax - TS * .5, -TS * .8); g.lineTo(ax - TS * .5, TS * .8); g.closePath(); g.fill(); }
    g.restore();
  }
  // 보스 예고 (빨갛게 깜빡 + 어두운 테두리)
  const b = R.boss;
  if (b?.pat && b.pat.t < b.pat.warn && b.pat.k !== 'charge' && b.pat.k !== 'wave') { g.save(); g.globalCompositeOperation = 'lighter'; glow(sx(b.x), sy(b.y) - TS * 1.6, TS * (4 + 2 * b.pat.t / b.pat.warn), '#ff5030', .35 + .25 * Math.sin(t * 16)); g.restore(); g.globalAlpha = 1; }
  if (b?.pat && b.pat.t < b.pat.warn && (b.pat.k === 'charge' || b.pat.k === 'wave')) {
    const p = b.pat, q = p.t / p.warn, pulse = .5 + .5 * Math.sin(t * 18); g.save(); g.translate(sx(b.x), sy(b.y)); g.rotate(p.a);
    g.fillStyle = `rgba(235,30,30,${.2 + q * .25 + pulse * .1})`; g.strokeStyle = '#3a0505'; g.lineWidth = 5;
    const shape = () => { g.beginPath(); if (p.k === 'charge') g.rect(0, -b.r * TS, p.len * TS, b.r * 2 * TS); else { g.moveTo(0, 0); g.arc(0, 0, p.r * TS, -p.w, p.w); g.closePath(); } };
    shape(); g.fill(); g.stroke(); g.strokeStyle = '#ff9a9a'; g.lineWidth = 2; shape(); g.stroke();
    g.fillStyle = `rgba(255,60,60,${.35 + q * .4})`; if (p.k === 'charge') g.fillRect(0, -b.r * TS, p.len * TS * q, b.r * 2 * TS); else { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, p.r * TS * q, -p.w, p.w); g.closePath(); g.fill(); }
    g.restore();
  }
  drawHz(t);
  // 경험치 결정 · 떨어진 물건 (외곽선)
  const gr0 = Math.max(4, Math.round(TS * .13));
  for (const q of R.gems) { const X = sx(q.x), Y = sy(q.y); if (X < -20 || Y < -20 || X > W + 20 || Y > H + 20) continue; const kk = q.v >= 10 ? 'l' : q.v >= 4 ? 'm' : 's', r = kk === 'l' ? gr0 * 1.6 : kk === 'm' ? gr0 * 1.3 : gr0, sp = gemSpr(kk, r); g.drawImage(sp.c, X - sp.w / 2, Y - sp.h / 2 + Math.sin(t * 5 + q.x * 3) * 1.5, sp.w, sp.h); }
  const isz = Math.round(TS * .62);
  for (const it of R.items) { if (it.t > DROP.life - 5 && Math.floor(t * 6) % 2) continue; const bob = Math.sin(t * 4 + it.x) * 3, X = sx(it.x), Y = sy(it.y); glow(X, Y - TS * .3 + bob, TS * 1.1, '#fff2a0', .45); g.globalAlpha = 1; if (it.k === 'chest') { const big = Math.round(TS * .95), sp = emoSpr('🎁', big); g.save(); g.globalCompositeOperation = 'lighter'; glow(X, Y - TS * .4 + bob, TS * (2.4 + .3 * Math.sin(t * 5)), it.evo ? '#ff60e0' : '#ffd040', .7); if (it.evo) glow(X, Y - TS * .4 + bob, TS * 1.6, '#60e0ff', .5 + .3 * Math.sin(t * 7)); g.restore(); g.globalAlpha = 1; g.drawImage(sp.c, X - sp.w / 2, Y - TS * .45 - sp.h / 2 + bob, sp.w, sp.h); continue; }
    const sp = emoSpr({ food: '🍖', magnet: '🧲', bomb: '💣' }[it.k], isz); g.drawImage(sp.c, X - sp.w / 2, Y - TS * .3 - sp.h / 2 + bob, sp.w, sp.h); }
  for (const it of R.items) {   // 상자가 화면 밖이면 가장자리에 화살표
    if (it.k !== 'chest') continue; const X = sx(it.x), Y = sy(it.y); if (X > 20 && Y > 60 && X < W - 20 && Y < H - 20) continue;
    const cx = W / 2, cy = H / 2, a = Math.atan2(Y - cy, X - cx), m = 30, ex = clamp(cx + Math.cos(a) * W, m, W - m), ey = clamp(cy + Math.sin(a) * H, m + 60, H - m - 70);
    g.save(); g.translate(ex, ey); g.rotate(a); g.fillStyle = it.evo ? '#ff60e0' : '#ffd040'; g.strokeStyle = '#161a24'; g.lineWidth = 3; g.beginPath(); g.moveTo(14, 0); g.lineTo(-8, -10); g.lineTo(-4, 0); g.lineTo(-8, 10); g.closePath(); g.stroke(); g.fill(); g.restore();
    const sp = emoSpr('🎁', 22); g.drawImage(sp.c, ex - Math.cos(a) * 26 - sp.w / 2, ey - Math.sin(a) * 26 - sp.h / 2, sp.w, sp.h);
  }
  for (const e of R.en) {   // 2026-12-09 사용자: 보물 쥐 위치 화살표 (화면 밖이면 가장자리, 안이면 머리 위에서 콕콕)
    if (!e.thief || e.hp <= 0) continue; const X = sx(e.x), Y = sy(e.y) - TS * .4;
    if (X > 20 && Y > 60 && X < W - 20 && Y < H - 20) { const bob = Math.abs(Math.sin(t * 6)) * 8, ty = Y - TS * 1.1 - bob; g.save(); g.translate(X, ty); g.fillStyle = '#ffd040'; g.strokeStyle = '#161a24'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 12); g.lineTo(-11, -6); g.lineTo(-4, -4); g.lineTo(-4, -14); g.lineTo(4, -14); g.lineTo(4, -4); g.lineTo(11, -6); g.closePath(); g.stroke(); g.fill(); g.restore(); continue; }
    const cx = W / 2, cy = H / 2, a = Math.atan2(Y - cy, X - cx), m = 34, ex = clamp(cx + Math.cos(a) * W, m, W - m), ey = clamp(cy + Math.sin(a) * H, m + 60, H - m - 70), pl = 1 + .12 * Math.sin(t * 10);
    g.save(); g.translate(ex, ey); g.rotate(a); g.scale(pl, pl); g.fillStyle = '#ffd040'; g.strokeStyle = '#161a24'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(18, 0); g.lineTo(-10, -13); g.lineTo(-5, 0); g.lineTo(-10, 13); g.closePath(); g.stroke(); g.fill(); g.restore();
    const sp = emoSpr('💰', 24); g.drawImage(sp.c, ex - Math.cos(a) * 30 - sp.w / 2, ey - Math.sin(a) * 30 - sp.h / 2, sp.w, sp.h);
  }
  // 적 · 나 · 보스 (아래쪽이 앞)
  const list = [];
  const vis = (x, y, m = 3) => Math.abs(x - R.cx) < W / TS / 2 + m && Math.abs(y - R.cy) < H / TS / 2 + m;
  for (const e of R.en) if (e.hp > 0 && vis(e.x, e.y)) list.push([e.y, () => { if (e.elite) eliteAura(e, t); if (e.thief) { g.save(); g.globalCompositeOperation = 'lighter'; glow(sx(e.x), sy(e.y) - TS * .4, TS * (1.6 + .3 * Math.sin(t * 8)), '#ffd040', .8); g.restore(); g.globalAlpha = 1; } if (e.E.ai === 'ranged' && e.st === 'warn') { g.save(); g.globalCompositeOperation = 'lighter'; glow(sx(e.x), sy(e.y) - TS * .6, TS * 1.8, '#ff4020', .8); g.restore(); g.globalAlpha = 1; } drawMon(e, t); if (e.elite) hpBar(e); }]);
  for (const o of R.obs.list) if (vis(o.x, o.y, 2)) list.push([o.y, () => drawObs(o)]);
  for (const p of R.pools) if (p.type === 'ring') drawRing(p, t);
  if (b && b.hp > 0) list.push([b.y, () => { if (b.pat?.dig && !b.pat.up) g.globalAlpha = Math.max(.15, 1 - b.pat.t * 1.5); if (b.hp < b.max / 2) { g.save(); g.globalCompositeOperation = 'lighter'; glow(sx(b.x), sy(b.y) - TS * 1.6, TS * 5, '#ff4020', .25 + .1 * Math.sin(t * 6)); g.restore(); g.globalAlpha = 1; } drawMon(b, t); g.globalAlpha = 1; }]);
  list.push([R.y, () => {
    if (R.inv > 0 && Math.floor(t * 16) % 2) g.globalAlpha = .45;
    host.drawPlayer?.(g, sx(R.x), sy(R.y), { cls: R.ch.cls, dir: R.dir, moving: R.moving, t, s: TS / 32 });
    g.globalAlpha = 1;
  }]);
  list.sort((a, c) => a[0] - c[0]); for (const [, f] of list) f();
  for (const p of R.pools) if (p.type === 'drone') drawDrones(p, t);
  for (const bl of R.eb) { const X = sx(bl.x), Y = sy(bl.y); g.fillStyle = '#2a0505'; g.beginPath(); g.arc(X, Y, TS * .2, 0, 7); g.fill(); g.save(); g.globalCompositeOperation = 'lighter'; glow(X, Y, TS * .9, '#ff3a1a', .9); g.restore(); g.globalAlpha = 1; g.fillStyle = '#ffd0a0'; g.beginPath(); g.arc(X, Y, TS * .09, 0, 7); g.fill(); }   // 적 투사체: 어두운 테두리 빨강 (내 공격과 다른 색)
  // 날아가는 것: 어두운 그림자 → 빛 꼬리(lighter) → 외곽선 그림
  for (const s of R.shots) {
    const X = sx(s.x), Y = sy(s.y);
    if (s.k === 'bottle') { const q = s.t / .35, x = s.x + (s.tx - s.x) * q, y = s.y + (s.ty - s.y) * q - Math.sin(q * Math.PI) * 1.4, sp = emoSpr('🧪', isz); g.save(); g.translate(sx(x), sy(y)); g.rotate(q * 9); g.drawImage(sp.c, -sp.w / 2, -sp.h / 2, sp.w, sp.h); g.restore(); continue; }
    const tr = s.tr || [], [c1, c2] = WCOL[s.w] || ['#fff', '#fff'];
    if (tr.length) { g.save(); g.globalAlpha = .35; g.strokeStyle = '#140a28'; g.lineWidth = TS * (s.k === 'orb' ? .5 : .24); g.lineCap = 'round'; g.beginPath(); g.moveTo(sx(tr[0][0]), sy(tr[0][1])); g.lineTo(X, Y); g.stroke(); g.restore(); }
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    if (tr.length) { const gr = g.createLinearGradient(sx(tr[0][0]), sy(tr[0][1]), X, Y); gr.addColorStop(0, c2 + '00'); gr.addColorStop(1, c2); g.strokeStyle = gr; g.lineWidth = TS * (s.k === 'orb' ? .42 : .2); g.beginPath(); g.moveTo(sx(tr[0][0]), sy(tr[0][1])); for (const [px, py] of tr) g.lineTo(sx(px), sy(py)); g.lineTo(X, Y); g.stroke(); g.strokeStyle = c1; g.lineWidth = TS * .07; g.stroke(); }
    if (s.k === 'orb') { glow(X, Y, TS * (1.7 + .15 * Math.sin(t * 20)), c2, .95); glow(X, Y, TS * .7, '#ffffff', .9); for (let i = 0; i < 3; i++) { const a = t * 9 + i * 2.1; glow(X + Math.cos(a) * TS * .42, Y + Math.sin(a) * TS * .3, TS * .35, c1, .9); } }
    else glow(X, Y, TS * .9, c2, .8);
    g.restore(); g.globalAlpha = 1;
    if (s.k === 'arrow') { const sp = arrowSpr(Math.round(TS * .85)); g.save(); g.translate(X, Y); g.rotate(Math.atan2(s.vy, s.vx)); g.drawImage(sp.c, -sp.w / 2, -sp.h / 2, sp.w, sp.h); g.restore(); }
    else if (s.k === 'axe' || s.k === 'shield') { const big = Math.round(TS * (s.k === 'shield' ? .75 : .7)), sp = emoSpr(s.k === 'axe' ? '🪓' : '🛡️', big); g.save(); g.translate(X, Y); g.rotate(s.k === 'axe' ? s.spin : Math.sin(s.spin) * .4); g.drawImage(sp.c, -sp.w / 2, -sp.h / 2, sp.w, sp.h); g.restore(); }
    else if (s.k === 'ice') { g.save(); g.translate(X, Y); g.rotate(Math.atan2(s.vy, s.vx)); const L = TS * .55; g.fillStyle = '#123a55'; g.beginPath(); g.moveTo(L * .65, 0); g.lineTo(0, -L * .26); g.lineTo(-L * .55, 0); g.lineTo(0, L * .26); g.closePath(); g.fill(); g.fillStyle = '#dff8ff'; g.beginPath(); g.moveTo(L * .55, 0); g.lineTo(0, -L * .17); g.lineTo(-L * .45, 0); g.lineTo(0, L * .17); g.closePath(); g.fill(); g.restore(); }
  }
  // 위 효과 (빛)
  for (const f of R.fx) {
    if (f.t < 0) continue;
    const q = f.t / f.life, X = sx(f.x), Y = sy(f.y);
    if (f.k === 'bell') {   // 심연의 종 · 영혼 공명: 겹겹이 퍼지는 금빛(진화는 보라) 파동
      const r = f.r * TS, c = f.evo ? '#c080ff' : '#ffc840';
      g.save(); g.globalAlpha = (1 - q) * .3; g.fillStyle = f.evo ? '#1a0630' : '#2a1a00'; g.beginPath(); g.ellipse(X, Y, r * q, r * q * .66, 0, 0, 7); g.fill();
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) { const qq = clamp(q * 1.4 - i * .18, 0, 1); if (qq <= 0 || qq >= 1) continue; g.globalAlpha = (1 - qq) * .95; g.strokeStyle = i ? c : '#ffffff'; g.lineWidth = TS * (.36 - i * .08) * (1 - qq) + 2; g.beginPath(); g.ellipse(X, Y - TS * .2, r * qq, r * qq * .66, 0, 0, 7); g.stroke(); }
      glow(X, Y - TS * 1.2, TS * 3 * (1 - q), c, 1 - q); const sp = emoSpr(f.evo ? '👻' : '🔔', Math.round(TS * .9)); g.restore(); g.globalAlpha = Math.max(0, 1 - q * 1.6); g.drawImage(sp.c, X - sp.w / 2, Y - TS * 1.9 - sp.h / 2 - q * TS, sp.w, sp.h); g.globalAlpha = 1;
    } else if (f.k === 'quake') {   // 낙석: 바위가 떨어져 쾅 + 흙먼지 고리
      const r = f.r * TS, fall = clamp(1 - q * 5, 0, 1), sp = emoSpr('🪨', Math.round(r * .9));
      if (fall > 0) g.drawImage(sp.c, X - sp.w / 2, Y - sp.h - fall * TS * 4, sp.w, sp.h);
      g.globalAlpha = (1 - q) * .5; g.fillStyle = '#2a1608'; g.beginPath(); g.ellipse(X, Y, r * .8, r * .5, 0, 0, 7); g.fill();
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - q); g.strokeStyle = '#ffb060'; g.lineWidth = TS * .2 * (1 - q) + 2; g.beginPath(); g.ellipse(X, Y, r * (.4 + q), r * (.4 + q) * .62, 0, 0, 7); g.stroke(); glow(X, Y - TS * .3, r * 1.8 * (1 - q), '#ffa040', (1 - q) * .8); g.restore(); g.globalAlpha = 1;
      if (q < .6) { g.globalAlpha = 1 - q / .6; g.drawImage(sp.c, X - sp.w / 2, Y - sp.h * .85, sp.w, sp.h); g.globalAlpha = 1; }
    } else if (f.k === 'chain') {   // 천둥 연쇄: 적에서 적으로 이어지는 번개
      const line = () => { g.beginPath(); f.pts.forEach(([px, py], i) => { const jx = i && i < f.pts.length ? (Math.random() - .5) * TS * .25 : 0; i ? g.lineTo(sx(px) + jx, sy(py) + jx) : g.moveTo(sx(px), sy(py)); }); g.stroke(); };
      g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha = (1 - q) * .45; g.strokeStyle = '#04132a'; g.lineWidth = TS * .4; line();
      g.globalCompositeOperation = 'lighter'; for (const [lw, c, a] of [[.38, '#3fd8ff', .5], [.18, '#bff6ff', .9], [.06, '#ffffff', 1]]) { g.globalAlpha = (1 - q) * a; g.strokeStyle = c; g.lineWidth = TS * lw; line(); }
      for (const [px, py] of f.pts.slice(1)) glow(sx(px), sy(py), TS * 1.8 * (1 - q * .5), '#7fefff', 1 - q);
      g.restore(); g.globalAlpha = 1;
    } else if (f.k === 'swing') {   // 회전검: 두꺼운 칼바람이 한 바퀴 + 퍼지는 고리 + 머리 빛 (진화 = 검무 폭풍, 금빛 섞임)
      const r = f.r * TS, cy = Y - TS * .3, head = -1.2 + q * Math.PI * 2.2;
      g.save(); g.globalAlpha = (1 - q) * .4; g.strokeStyle = '#06142e'; g.lineWidth = TS * .6; g.beginPath(); g.ellipse(X, cy + 3, r, r * .7, 0, head - 2.4, head); g.stroke();
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      for (let i = 0; i < 4; i++) { const a1 = head - i * .36; g.globalAlpha = (1 - q) * (1 - i / 4); g.strokeStyle = i < 2 ? '#ffffff' : f.evo && i % 2 ? '#ffd040' : '#45c8ff'; g.lineWidth = TS * (.5 - i * .055); g.beginPath(); g.ellipse(X, cy, r, r * .7, 0, a1 - .38, a1); g.stroke(); }
      g.globalAlpha = (1 - q) * .8; g.strokeStyle = '#9fe8ff'; g.lineWidth = 3; g.beginPath(); g.ellipse(X, cy, r * (.7 + q * .45), r * (.7 + q * .45) * .7, 0, 0, 7); g.stroke();
      glow(X + Math.cos(head) * r, cy + Math.sin(head) * r * .7, TS * 1.1, '#5fd8ff', (1 - q));
      g.restore(); g.globalAlpha = 1;
    } else if (f.k === 'bolt') {   // 번개: 굵은 빛줄기 3겹 + 곁가지 + 땅에 번쩍
      const P = f.path, line = pts => { g.beginPath(); g.moveTo(sx(pts[0][0]), sy(pts[0][1])); for (const [px, py] of pts) g.lineTo(sx(px), sy(py)); g.stroke(); };
      g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha = (1 - q) * .45; g.strokeStyle = '#04132a'; g.lineWidth = TS * .42; line(P.pts);
      g.globalCompositeOperation = 'lighter';
      for (const [lw, c, a] of [[.42, '#3fd8ff', .5], [.2, '#bff6ff', .9], [.07, '#ffffff', 1]]) { g.globalAlpha = (1 - q) * a; g.strokeStyle = c; g.lineWidth = TS * lw; line(P.pts); for (const bp of P.br) line(bp); }
      glow(X, Y, TS * 3.2 * (1 - q * .5), '#7fefff', 1 - q); glow(X, Y, TS * 1.4, '#ffffff', 1 - q);
      g.restore(); g.globalAlpha = 1;
    } else if (f.k === 'boom') { g.save(); g.globalCompositeOperation = 'lighter'; glow(X, Y - TS * .4, f.r * TS * 1.6 * (.4 + q * .6), '#ff9a3a', (1 - q)); glow(X, Y - TS * .4, f.r * TS * .7, '#fff0c0', (1 - q) * .9); g.restore(); g.globalAlpha = 1; }
    else if (f.k === 'splash') { g.save(); g.globalCompositeOperation = 'lighter'; glow(X, Y, TS * 2.6 * (.5 + q * .5), '#e060ff', (1 - q)); g.restore(); g.globalAlpha = 1; }
    else if (f.k === 'cone') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - q) * .8; g.translate(X, Y); g.rotate(f.a); const gr = g.createRadialGradient(0, 0, 0, 0, 0, f.r * TS); gr.addColorStop(0, '#fff6d0'); gr.addColorStop(1, 'rgba(255,140,60,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, f.r * TS * (.6 + q * .4), -f.w, f.w); g.closePath(); g.fill(); g.restore(); g.globalAlpha = 1; }
    else if (f.k === 'lvl') {   // 레벨 업: 빛기둥 + 고리
      g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(0, Y - TS * 4, 0, Y); gr.addColorStop(0, 'rgba(255,230,120,0)'); gr.addColorStop(1, 'rgba(255,220,100,.7)');
      g.globalAlpha = 1 - q; g.fillStyle = gr; g.fillRect(X - TS * .7 * (1 - q * .5), Y - TS * 4, TS * 1.4 * (1 - q * .5), TS * 4);
      g.strokeStyle = '#ffe680'; g.lineWidth = 4; g.beginPath(); g.ellipse(X, Y, TS * (.5 + q * 1.8), TS * (.5 + q * 1.8) * .6, 0, 0, 7); g.stroke(); g.restore(); g.globalAlpha = 1;
    } else if (f.k === 'poof') { g.globalAlpha = (1 - q) * .6; g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(X, Y, TS * (.3 + q * .6), TS * (.3 + q * .6) * .62, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
  }
  // 빛 알갱이
  if (R.pt.length) { g.save(); g.globalCompositeOperation = 'lighter'; for (const p of R.pt) { const q = p.t / p.life; glow(sx(p.x), sy(p.y), TS * p.s * 2.2 * (1 - q * .5), p.c, 1 - q); } g.restore(); g.globalAlpha = 1; }
  // 피해 숫자
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const n of R.nums) { const q = n.t / .7; g.globalAlpha = 1 - q * q; g.font = `800 ${Math.round(TS * (n.big ? .46 : .32))}px "IBM Plex Sans KR", sans-serif`; g.lineWidth = 3.5; g.strokeStyle = 'rgba(0,0,0,.75)'; const X = sx(n.x), Y = sy(n.y) - q * TS * .6; g.strokeText(nf(n.v), X, Y); g.fillStyle = n.c; g.fillText(nf(n.v), X, Y); }
  g.globalAlpha = 1;
  if (R.flash > 0) { g.fillStyle = `rgba(220,250,255,${R.flash * 1.6})`; g.fillRect(0, 0, W, H); }
  if (R.hurt > 0) { g.fillStyle = `rgba(220,40,40,${R.hurt * .9})`; g.fillRect(0, 0, W, H); }
}
// 위 정보 (1초에 10번만)
let hudAt = 0;
function hud() {
  const n = performance.now(); if (n - hudAt < 100) return; hudAt = n;
  const S = R.S;
  $('#svHpBar').style.width = clamp(R.hp / S.hp * 100, 0, 100) + '%'; $('#svHpTx').textContent = `${Math.max(0, Math.ceil(R.hp))} / ${Math.round(S.hp)}`;
  $('#svTime').textContent = R.boss ? `👑 ${fmtT(SV_CFG.bossSec - (R.t - R.bossAt))}` : `${fmtT(R.t / R.k)} / ${fmtT(SV_CFG.runSec)}`;
  $('#svLv').textContent = 'Lv.' + R.lv; $('#svXpBar').style.width = (R.lv >= SV_CFG.lvMax ? 100 : clamp(R.xp / R.need * 100, 0, 100)) + '%'; $('#svKill').textContent = '처치 ' + nf(R.kills);
  if (R.boss) { $('#svBossBar').style.width = clamp(R.boss.hp / R.boss.max * 100, 0, 100) + '%'; $('#svBossT').textContent = `${nf(Math.max(0, R.boss.hp))}`; }
}
function slotsHtml() {
  const S = SV_CFG.slots, w = Array.from({ length: S.w }, (_, i) => R.w[i]), p = Array.from({ length: S.p }, (_, i) => R.p[i]);
  $('#svSlots').innerHTML = `<div>${w.map(x => x ? `<span class="${x.evo ? 'evo' : ''}" title="${wName(x).n}">${wName(x).i}<b>${x.evo ? '★' : x.lv}</b></span>` : '<span class="e"></span>').join('')}</div><div>${p.map(x => x ? `<span class="p" title="${SV_PASSIVES[x.id].n}">${SV_PASSIVES[x.id].i}<b>${x.lv}</b></span>` : '<span class="e p"></span>').join('')}</div>`;
}

// ───────── 모양 ─────────
function injectCss() {
  if (document.getElementById('svCss')) return;
  const st = document.createElement('style'); st.id = 'svCss';
  st.textContent = `
#svRoot{position:fixed;inset:0;z-index:9000;background:#0b0f14;touch-action:none;user-select:none;-webkit-user-select:none;font-family:"IBM Plex Sans KR",sans-serif;color:#1f2a3a}
#svCv{position:absolute;inset:0;display:block}
.sv-stage{position:absolute;top:0;overflow:hidden;background:#2c3e2a}
#svRoot.pc .sv-stage{box-shadow:0 0 0 1px rgba(255,255,255,.06),0 0 60px rgba(0,0,0,.6)}
.sv-side{position:absolute;top:0;bottom:0;width:var(--side);display:none;place-items:center;pointer-events:none}
.sv-side.l{left:0}.sv-side.r{right:0}
#svRoot.pc:not(.narrow) .sv-side{display:grid}
.sv-side img{width:min(64%,260px);opacity:.14;filter:grayscale(.35) brightness(.75)}
.sv-hud{position:absolute;inset:0;pointer-events:none;padding:max(8px,env(safe-area-inset-top)) 10px 10px}
.sv-hud[hidden]{display:none}
.sv-top{display:flex;align-items:center;gap:8px}
.sv-hp{position:relative;flex:1;max-width:340px;height:22px;background:rgba(0,0,0,.45);border-radius:11px;overflow:hidden;border:2px solid rgba(255,255,255,.85)}
.sv-hp i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#ff7a7a,#d93a3a);transition:width .15s}
.sv-hp b{position:absolute;inset:0;display:grid;place-items:center;font-size:14px;color:#fff;text-shadow:0 1px 2px #000}
.sv-time{margin-left:auto;background:rgba(0,0,0,.5);color:#fff;font-weight:800;font-size:16px;padding:3px 12px;border-radius:12px;font-variant-numeric:tabular-nums}
.sv-pause{pointer-events:auto;width:40px;height:34px;border-radius:10px;border:2px solid rgba(255,255,255,.85);background:rgba(0,0,0,.5);color:#fff;font-weight:900;cursor:pointer}
.sv-row2{display:flex;align-items:center;gap:8px;margin-top:6px}
.sv-lv{background:#3b6fd6;color:#fff;font-weight:800;font-size:14px;padding:2px 8px;border-radius:9px}
.sv-xp{flex:1;height:9px;background:rgba(0,0,0,.4);border-radius:5px;overflow:hidden}
.sv-xp i{display:block;height:100%;background:linear-gradient(90deg,#59c7ff,#7fe08a);transition:width .15s}
.sv-kill{background:rgba(0,0,0,.45);color:#fff;font-size:14px;font-weight:700;padding:2px 8px;border-radius:9px}
.sv-boss{display:flex;align-items:center;gap:8px;margin:8px auto 0;max-width:520px;background:rgba(40,0,0,.55);padding:5px 10px;border-radius:10px;color:#fff;font-size:14px}
.sv-boss[hidden]{display:none}
.sv-bhp{flex:1;height:10px;background:rgba(0,0,0,.5);border-radius:5px;overflow:hidden}.sv-bhp i{display:block;height:100%;background:linear-gradient(90deg,#ffb35a,#e8433a)}
.sv-slots{position:absolute;left:10px;bottom:max(10px,env(safe-area-inset-bottom));display:grid;gap:4px}
.sv-slots div{display:flex;gap:4px}
.sv-slots span{position:relative;width:30px;height:30px;border-radius:8px;background:rgba(255,255,255,.88);border:2px solid #3b6fd6;display:grid;place-items:center;font-size:18px}
.sv-slots span.p{border-color:#8a5bd0;width:24px;height:24px;font-size:16px}
.sv-slots span.e{background:rgba(0,0,0,.25);border-color:rgba(255,255,255,.35)}
.sv-slots b{position:absolute;right:-4px;bottom:-4px;background:#1f2a3a;color:#fff;font-size:11px;line-height:1;padding:2px 3px;border-radius:5px}
.sv-joy{position:absolute;width:92px;height:92px;margin:-46px 0 0 -46px;border-radius:50%;background:rgba(255,255,255,.18);border:2px solid rgba(255,255,255,.5);pointer-events:none}
.sv-joy[hidden]{display:none}
.sv-joy i{position:absolute;left:28px;top:28px;width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,.8)}
.sv-layer{position:absolute;inset:0;pointer-events:none}
.sv-layer>*{pointer-events:auto}
.sv-toast{position:absolute;left:50%;top:30%;transform:translateX(-50%);background:rgba(40,0,0,.78);color:#fff;font-weight:800;padding:10px 18px;border-radius:12px;pointer-events:none;animation:svPop .25s}
@keyframes svPop{from{transform:translate(-50%,10px);opacity:0}}
.sv-dim{position:absolute;inset:0;background:rgba(10,16,24,.62);display:grid;place-items:center;padding:12px}
.sv-lvbox{width:min(460px,100%);background:#fbfcf7;border-radius:16px;padding:16px;display:grid;gap:12px;box-shadow:0 10px 40px rgba(0,0,0,.4);max-height:100%;overflow:auto}
.sv-lvbox h3{margin:0;font-size:21px;text-align:center}.sv-lvbox h3 small{font-size:14px;color:#6b7686;font-weight:600}
.sv-cards{display:grid;gap:8px}
.sv-card{display:grid;grid-template-columns:44px minmax(0,1fr) auto;align-items:center;gap:10px;text-align:left;padding:10px 12px;border-radius:12px;border:2px solid #d6dbe3;background:#fff;cursor:pointer;font:inherit;color:inherit;min-height:60px}
.sv-card:hover,.sv-card:focus-visible{border-color:#3b6fd6;background:#f2f6ff}
.sv-card.new{border-color:#f0b43a;background:#fffaf0}
.sv-ci{font-size:28px;text-align:center}
.sv-card b{font-size:17px;display:block}.sv-card small{font-size:14px;color:#5d6b7e}
.sv-card em{font-style:normal;font-size:13px;color:#9aa4b2;border:1px solid #d6dbe3;border-radius:6px;padding:1px 6px}
@media (pointer:coarse){.sv-card em{display:none}}
.sv-lvtag{font-size:13px;font-weight:700;color:#3b6fd6;background:#eef3ff;border-radius:6px;padding:1px 6px;margin-left:4px}
.sv-card.new .sv-lvtag{color:#b5760b;background:#fff1d0}.sv-card.pas .sv-lvtag{color:#7a4fc0;background:#f3ecff}
.sv-lvfoot{display:flex;gap:8px}
.sv-lvfoot button{flex:1;min-height:46px;border-radius:12px;border:2px solid #d6dbe3;background:#fff;font:700 17px "IBM Plex Sans KR",sans-serif;cursor:pointer;color:inherit}
.sv-lvfoot button.main{background:#3b6fd6;border-color:#3b6fd6;color:#fff}
.sv-lvfoot button:disabled{opacity:.45;cursor:default}
.sv-lvfoot small{font-size:13px;font-weight:500}
.sv-stat{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.sv-stat span{background:#fff;border:1px solid #e1e5ec;border-radius:10px;padding:7px 10px;font-size:14px;color:#5d6b7e;display:flex;justify-content:space-between;gap:6px}
.sv-stat b{color:#1f2a3a}.sv-stat.big span{font-size:16px}
.sv-res h3{font-size:24px}.sv-res.win h3{color:#c98a0b}.sv-res.lose h3{color:#b53a3a}
.sv-why{margin:0;text-align:center;color:#5d6b7e;font-size:16px}
.sv-dmg summary{cursor:pointer;font-size:16px;font-weight:700}
.sv-dmg table{width:100%;border-collapse:collapse;font-size:14px;margin-top:6px}.sv-dmg td,.sv-dmg th{padding:4px 6px;border-bottom:1px solid #eef0f4;text-align:right}.sv-dmg td:first-child,.sv-dmg th:first-child{text-align:left}
.sv-note{margin:0;font-size:13px;color:#8a94a3;text-align:center}
.sv-evo{display:block;font-style:normal;font-size:13px;color:#8a5bd0;margin-top:2px}
.sv-card.evo{border-color:#c060ff;background:linear-gradient(135deg,#fff6ff,#f3f0ff)}
.sv-evobig{display:grid;justify-items:center;gap:4px;text-align:center;padding:10px;border-radius:14px;background:radial-gradient(circle at 50% 30%,#fff3c0,#f6eaff);border:2px solid #c060ff}
.sv-evobig span{font-size:46px}.sv-evobig b{font-size:20px}.sv-evobig small{font-size:14px;color:#5d6b7e}
.sv-slots span.evo{border-color:#ffb020;background:linear-gradient(#fff6d0,#ffe08a)}
.sv-slots span.evo b{background:#c07a00}
.sv-lobby,.sv-shwrap,.sv-ask{--ac:#f2b134;--ac2:#ffcf6a;--bgd:#14161b;--pn:#1e2229;--pn2:#262b34;--ln:#323844;--tx:#eef0f4;--mu:#9aa3b2;color:var(--tx)}
.sv-shwrap button{font-family:"IBM Plex Sans KR",sans-serif;color:inherit}
.sv-lobby{position:absolute;inset:0;display:grid;grid-template-rows:auto auto minmax(0,1fr) auto;background:var(--bgd);color:var(--tx)}
.sv-lobby.fade{animation:svFade .22s ease-out}
@keyframes svFade{from{opacity:0}to{opacity:1}}
.sv-lobby button{font-family:"IBM Plex Sans KR",sans-serif;color:inherit}
.sv-lt{display:flex;align-items:center;gap:8px;padding:max(10px,env(safe-area-inset-top)) 14px 8px;min-height:52px}
.sv-wm{font-size:19px;font-weight:900;letter-spacing:-.02em;margin-right:auto;white-space:nowrap}
.sv-cur{display:flex;align-items:center;gap:6px;background:var(--pn);border:1px solid var(--ln);border-radius:999px;padding:5px 12px 5px 6px;font-weight:800;font-size:16px;white-space:nowrap}
.sv-mdl{width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#ffe39a,#e09a1a 60%,#a8640a);box-shadow:inset 0 0 0 2px #7a4a08;flex:none}
.sv-town,.sv-dev{border:1px solid var(--ln);background:var(--pn);border-radius:10px;padding:0 12px;min-height:44px;font-size:15px;font-weight:700;cursor:pointer;white-space:nowrap}
.sv-dev{font-size:13px;color:var(--mu)}.sv-dev.on{color:var(--ac);border-color:var(--ac)}
.sv-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-bottom:1px solid var(--ln);padding:0 6px}
.sv-tabs button{border:0;background:none;color:var(--mu);font-size:16px;font-weight:700;min-height:46px;cursor:pointer;border-bottom:3px solid transparent;margin-bottom:-1px}
.sv-tabs button[aria-selected=true]{color:var(--tx);border-bottom-color:var(--ac)}
.sv-lb{overflow:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:10px;padding:12px 12px 16px;min-height:0}
.sv-mute{color:var(--mu);font-size:14px;margin:0}.sv-mute.pad{padding:0 4px}
.sv-lock{display:inline-block;width:11px;height:12px;margin-right:5px;vertical-align:-1px;border-radius:2px;background:currentColor;position:relative;opacity:.85}
.sv-lock::before{content:'';position:absolute;left:2px;top:-6px;width:7px;height:7px;border:2px solid currentColor;border-bottom:0;border-radius:5px 5px 0 0;box-sizing:border-box}
/* 출격 무대 */
.sv-arena{position:relative;flex:1 1 auto;min-height:230px;max-height:440px;border-radius:16px;overflow:hidden;background:#222 center/cover no-repeat;isolation:isolate}
.sv-abg{position:absolute;inset:0;background:var(--bg) center/cover no-repeat;z-index:-2}.mfade .sv-abg{animation:svFade .22s ease-out}
.sv-abg::after{content:'';position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.45),rgba(0,0,0,0) 30%,rgba(0,0,0,0) 55%,rgba(0,0,0,.62))}
.sv-sil{position:absolute;bottom:20%;height:16%;filter:brightness(0);opacity:.28;z-index:-1;pointer-events:none}
.sv-sil.s0{left:4%}.sv-sil.s1{left:18%;bottom:26%;height:12%;opacity:.2}
.sv-plate{position:absolute;display:grid;gap:1px;background:rgba(14,16,20,.72);border-radius:12px;padding:8px 12px}
.sv-plate b{font-size:18px;font-weight:800}.sv-plate small{font-size:14px;color:#d5dae3;display:flex;align-items:center;gap:4px}
.sv-plate.map{left:10px;top:10px}
.sv-plate.ch{left:10px;bottom:10px;grid-template-columns:auto auto;column-gap:10px;align-items:center}.sv-plate.ch b,.sv-plate.ch small{grid-column:1}.sv-plate.ch .sv-chg{grid-column:2;grid-row:1/3;position:static}
.sv-wi{font-size:16px}
.sv-chg{border:1px solid rgba(255,255,255,.28);background:rgba(14,16,20,.72);color:#fff;border-radius:10px;padding:0 12px;min-height:44px;font-size:14px;font-weight:700;cursor:pointer;white-space:nowrap}
.sv-chg.map{position:absolute;right:10px;top:10px}
.sv-hero{position:absolute;left:22%;right:22%;top:18%;bottom:12%;width:56%;height:70%;pointer-events:none}
.sv-aboss{position:absolute;right:10px;bottom:10px;display:grid;justify-items:end;text-align:right;max-width:38%}
.sv-aboss img{height:clamp(60px,13vh,110px);max-width:100%;object-fit:contain;filter:drop-shadow(0 0 0 #000) drop-shadow(2px 2px 0 #000) drop-shadow(-2px -2px 0 #000)}
.sv-aboss small{font-size:12px;color:#ffb4a0;font-weight:700;margin-top:2px}.sv-aboss b{font-size:15px;background:rgba(14,16,20,.72);border-radius:8px;padding:2px 8px}
@media (max-height:640px){.sv-aboss img{height:48px}.sv-sil{display:none}}
/* 출격 제어부 */
.sv-ctl{display:grid;gap:8px;flex:none}
.sv-seg{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);background:var(--pn);border:1px solid var(--ln);border-radius:12px;padding:3px;gap:3px}
.sv-seg button{border:0;background:none;border-radius:9px;min-height:44px;font-size:16px;font-weight:700;color:var(--mu);cursor:pointer;white-space:nowrap}
.sv-seg button[aria-checked=true]{background:var(--pn2);color:var(--tx);box-shadow:inset 0 0 0 2px var(--ac)}
.sv-seg button.lk{color:#6c7482}
.sv-seg.sm button{min-height:40px;font-size:14px}
.sv-row{display:flex;align-items:center;gap:8px;width:100%;text-align:left;background:var(--pn);border:1px solid var(--ln);border-radius:12px;padding:0 12px;min-height:48px;cursor:pointer;font-size:15px}
.sv-row span{color:var(--mu);font-size:14px;white-space:nowrap}.sv-row b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:16px}.sv-row em{font-style:normal;color:var(--ac);font-weight:700;font-size:14px;white-space:nowrap}
.sv-two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}
.sv-recd{display:flex;flex-wrap:wrap;gap:6px 14px;padding:4px 6px;font-size:14px;color:var(--mu)}.sv-recd b{color:var(--tx)}
.sv-runinfo{margin:0;font-size:14px;color:var(--ac2);text-align:center}
.sv-lf{display:flex;gap:8px;padding:10px 12px max(12px,env(safe-area-inset-bottom));border-top:1px solid var(--ln);background:var(--bgd)}
.sv-start{flex:1;min-height:58px;border:0;border-radius:14px;background:linear-gradient(#ffc95a,#ec9f22);color:#2a1800 !important;cursor:pointer;display:grid;place-content:center;gap:0;box-shadow:0 3px 0 #a86a0c}
.sv-start b{font-size:21px;font-weight:900}.sv-start small{font-size:13px;font-weight:700;opacity:.8}
.sv-start:disabled{opacity:.6;cursor:default}
.sv-lf.two .sv-btn{flex:none;min-height:58px}
.sv-btn{border:1px solid var(--ln);background:var(--pn2);border-radius:11px;padding:0 14px;min-height:44px;font-size:15px;font-weight:700;cursor:pointer}
.sv-btn.main{background:var(--ac);border-color:var(--ac);color:#2a1800}.sv-btn.ghost{background:none}
.sv-btn:disabled{opacity:.45;cursor:default}
.sv-empty{display:grid;justify-items:center;gap:10px;padding:30px 10px;color:var(--mu);font-size:15px;text-align:center}.sv-empty p{margin:0}
/* 선택창 (시트) */
.sv-shwrap{position:absolute;inset:0;z-index:5}.sv-shwrap[hidden]{display:none}
.sv-shbg{position:absolute;inset:0;background:rgba(0,0,0,.55)}
.sv-sh{position:absolute;left:0;right:0;bottom:0;max-height:92%;display:grid;grid-template-rows:auto minmax(0,1fr) auto;background:var(--bgd);border-radius:18px 18px 0 0;border-top:1px solid var(--ln)}.sv-sh.up{animation:svUp .2s ease-out}
@keyframes svUp{from{transform:translateY(30px);opacity:0}to{transform:none;opacity:1}}
.sv-sh header{display:flex;align-items:center;padding:12px 10px 8px 16px}.sv-sh header b{font-size:18px;margin-right:auto}
.sv-shx{border:0;background:var(--pn);border-radius:10px;width:44px;height:44px;font-size:18px;cursor:pointer}
.sv-shb{overflow:auto;padding:4px 12px 12px;display:grid;gap:10px;align-content:start}
.sv-sh footer{display:flex;gap:8px;padding:10px 12px max(12px,env(safe-area-inset-bottom));border-top:1px solid var(--ln)}.sv-sh footer .sv-btn{flex:1;min-height:50px;font-size:16px}
.sv-mts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.sv-mt{position:relative;aspect-ratio:5/2;border:2px solid transparent;border-radius:12px;background:var(--bg) center/cover #333;cursor:pointer;overflow:hidden;display:flex;align-items:flex-end;padding:0}
.sv-mt::after{content:'';position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,0) 40%,rgba(0,0,0,.75))}
.sv-mt b{position:relative;z-index:1;font-size:15px;padding:6px 8px;text-align:left}
.sv-mt i{position:absolute;z-index:1;top:6px;right:6px;font-style:normal}
.sv-ck{font-size:12px;font-weight:800;background:var(--ac);color:#2a1800;border-radius:6px;padding:1px 6px}
.sv-mt.lk{filter:saturate(.35) brightness(.7)}.sv-mt.on{border-color:var(--ac)}
.sv-det{display:grid;gap:10px;background:var(--pn);border:1px solid var(--ln);border-radius:14px;padding:12px}
.sv-dh{display:flex;gap:12px;align-items:center}.sv-dh img{height:72px;width:72px;object-fit:contain;flex:none}.sv-dh img.no{filter:brightness(0);opacity:.5}
.sv-dh div{display:grid;gap:2px}.sv-dh b{font-size:18px}.sv-dh small{font-size:14px;color:var(--mu)}
.sv-recs{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:14px;color:var(--mu)}.sv-recs b{color:var(--tx)}
.sv-lkw{margin:0;font-size:15px;color:#ffb4a0}
.sv-kv{display:grid;gap:3px}.sv-kv span{font-size:13px;color:var(--mu)}.sv-kv b{font-size:16px}.sv-kv small{font-size:14px;color:#c7cdd8;line-height:1.5}
.sv-kv em{font-style:normal;font-size:13px;margin-left:6px;padding:1px 6px;border-radius:6px}.sv-kv em.ok{background:#1f5a32;color:#9ff0b8}.sv-kv em.no{background:#5a2a1f;color:#ffc0a8}
.sv-kv .sv-btn{justify-self:start;margin-top:4px}
.sv-ccs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.sv-cc{position:relative;display:grid;justify-items:center;gap:2px;border:2px solid var(--ln);background:var(--pn);border-radius:12px;padding:6px 4px 8px;cursor:pointer;min-height:44px}
.sv-cc canvas{width:100%;height:70px}.sv-cc b{font-size:13px;line-height:1.2;text-align:center}.sv-cc i{position:absolute;top:6px;right:4px;color:var(--mu)}
.sv-cc.lk canvas{filter:saturate(.25) brightness(.75)}.sv-cc.on{border-color:var(--ac)}
.sv-h5{margin:4px 2px 0;font-size:14px;color:var(--mu);font-weight:700}
/* 성장 */
.sv-gh{display:flex;gap:10px}.sv-gh span{flex:1;background:var(--pn);border:1px solid var(--ln);border-radius:12px;padding:8px 12px;font-size:14px;color:var(--mu)}.sv-gh b{color:var(--tx);font-size:18px;margin-left:4px}
.sv-tals{display:grid;gap:8px}
.sv-tal{display:flex;gap:10px;align-items:flex-start;background:var(--pn);border:1px solid var(--ln);border-radius:14px;padding:10px}
.sv-tal.can{border-color:#6a5420}.sv-tal.on{box-shadow:inset 3px 0 0 var(--ac)}
.sv-ti{font-size:26px;width:40px;text-align:center;flex:none}
.sv-tm{display:grid;gap:4px;min-width:0;flex:1}.sv-tm b{font-size:17px}.sv-tm small{font-size:14px;color:#c7cdd8}
.sv-pips{display:flex;gap:3px}.sv-pips em{width:18px;height:6px;border-radius:3px;background:#3a414e}.sv-pips em.f{background:var(--ac)}
.sv-onb{justify-self:start;border:1px solid var(--ln);background:none;border-radius:9px;padding:0 12px;min-height:40px;font-size:14px;font-weight:700;color:var(--mu);cursor:pointer}
.sv-onb.on{background:#3a2f12;border-color:var(--ac);color:var(--ac2)}
.sv-tb{display:grid;gap:4px;justify-items:end;text-align:right;flex:none;max-width:44%}.sv-tb small{font-size:13px;color:var(--mu)}.sv-tb .sv-no{color:#ff9c86}
.sv-max{font-size:14px;font-weight:800;color:var(--ac2);padding-top:8px}
/* 도감 · 랭킹 */
.sv-sub{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;flex:none;scrollbar-width:none}
.sv-sub button{flex:none;border:1px solid var(--ln);background:var(--pn);border-radius:999px;padding:0 14px;min-height:42px;font-size:15px;font-weight:700;color:var(--mu);cursor:pointer}
.sv-sub button small{font-size:12px;font-weight:600;margin-left:2px}.sv-sub button[aria-selected=true]{color:var(--tx);border-color:var(--ac)}
.sv-dg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.sv-dt{position:relative;display:grid;justify-items:center;gap:4px;background:var(--pn);border:1px solid var(--ln);border-radius:12px;padding:10px 4px 8px;cursor:pointer;min-height:44px}
.sv-dti{font-size:28px;height:44px;display:grid;place-items:center}.sv-dti img{height:44px;width:44px;object-fit:contain}
.sv-dt b{font-size:13px;line-height:1.25;text-align:center}.sv-dt.no{opacity:.55}.sv-dt.no img,.sv-silh{filter:brightness(0) invert(.35)}
.sv-bt{position:absolute;top:4px;right:4px;font-style:normal;font-size:11px;font-weight:800;background:#5a2a1f;color:#ffc0a8;border-radius:5px;padding:0 5px}
.sv-combo{display:flex;align-items:center;justify-content:center;gap:8px;text-align:center}.sv-combo span{display:grid;justify-items:center;font-size:30px;gap:2px}.sv-combo small{font-size:12px;color:var(--mu)}.sv-combo i{font-style:normal;color:var(--mu);font-size:18px}
.sv-list{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.sv-list li{display:flex;justify-content:space-between;gap:10px;background:var(--pn);border:1px solid var(--ln);border-radius:12px;padding:12px;font-size:15px}.sv-list li span{color:var(--mu);font-size:14px;text-align:right}
.sv-list li.done{border-color:#2f6a42}.sv-list li.done span{color:#9ff0b8}
.sv-rh{display:grid;gap:8px}
.sv-me{background:#2e2814;border:1px solid #6a5420;border-radius:12px;padding:10px 12px;font-size:15px;color:#f3e2b4}.sv-me b{color:var(--ac2)}
.sv-rank{list-style:none;margin:0;padding:0;display:grid;gap:4px}
.sv-rank li{display:flex;align-items:center;gap:10px;background:var(--pn);border-radius:10px;padding:8px 12px;min-height:52px}
.sv-rk{min-width:28px;font-weight:900;font-size:17px;color:var(--mu);text-align:center}
.sv-rank li.t1 .sv-rk{color:#ffcf4a}.sv-rank li.t2 .sv-rk{color:#d8dee8}.sv-rank li.t3 .sv-rk{color:#e0a070}
.sv-rn{display:grid;min-width:0}.sv-rn b{font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sv-rn small{font-size:13px;color:var(--mu)}
.sv-rv{margin-left:auto;display:grid;justify-items:end}.sv-rv b{font-size:17px}.sv-rv small{font-size:12px;color:var(--mu)}
/* 확인 창 */
.sv-ask{position:absolute;inset:0;z-index:20;background:rgba(0,0,0,.6);display:grid;place-items:center;padding:20px}
.sv-askc{background:#1e2229;color:#eef0f4;border:1px solid #323844;border-radius:16px;padding:18px;display:grid;gap:8px;max-width:340px;width:100%}
.sv-askc b{font-size:18px}.sv-askc small{font-size:15px;color:#9aa3b2}.sv-askc div{display:flex;gap:8px;margin-top:6px}.sv-askc .sv-btn{flex:1;--ac:#f2b134;--pn2:#262b34;--ln:#323844;color:#eef0f4}.sv-askc .sv-btn.main{color:#2a1800}
/* 2026-12-06 사용자 2차: 회색 설정 화면 같음 → 사냥터가 화면 전체 배경, 본게임처럼 크림색 판 + 굵은 먹선 + 눌리는 버튼 */
.sv-lobby,.sv-shwrap,.sv-ask{--ac:#ffc23a;--ac2:#b87400;--bgd:#fdf5e2;--pn:#fffaf0;--pn2:#f6e7c4;--ln:#2b1f14;--tx:#2b1f14;--mu:#7a6650}
.sv-lobby{grid-template-columns:minmax(0,1fr);background:#1d2a1a;color:#fff}
.sv-scene{position:absolute;inset:0;background:var(--bg) center/cover no-repeat;z-index:0}
.sv-scene::after{content:'';position:absolute;inset:0;background:linear-gradient(rgba(10,14,10,.55),rgba(10,14,10,0) 22%,rgba(10,14,10,0) 50%,rgba(10,14,10,.5))}
.sv-lobby:not(.t-play) .sv-scene{filter:blur(6px) brightness(.55);transform:scale(1.06)}
.sv-lobby>*:not(.sv-scene){position:relative;z-index:1}
.mfade .sv-scene{animation:svFade .22s ease-out}
.sv-lt{min-width:0}.sv-wm{min-width:0;overflow:hidden;text-overflow:ellipsis;color:#fff;text-shadow:0 2px 0 #1b130b,0 0 6px rgba(0,0,0,.6);font-size:18px}
.sv-cur{background:rgba(20,14,8,.72);border:2px solid var(--ac);color:#fff;padding:3px 10px 3px 4px;flex:none}
.sv-lobby .sv-town,.sv-lobby .sv-dev{background:var(--pn);color:var(--tx);border:2px solid var(--ln);box-shadow:0 3px 0 var(--ln);flex:none;padding:0 10px}
.sv-dev{color:var(--mu)}.sv-dev[aria-pressed=true]{background:#ffe9a8;color:var(--tx)}
.sv-tabs{border:0;padding:0 8px;gap:6px}
.sv-tabs button{color:#e8eadf;text-shadow:0 1px 2px #000;border:0;border-radius:12px 12px 0 0;margin:0;min-height:44px}
.sv-tabs button[aria-selected=true]{background:var(--bgd);color:var(--tx);text-shadow:none;box-shadow:inset 0 3px 0 var(--ac)}
.sv-lobby:not(.t-play) .sv-lb{background:var(--bgd);color:var(--tx)}
.t-play .sv-lb{padding:0;gap:0;overflow:hidden}
.sv-arena{background:none;border-radius:0;min-height:230px;max-height:none;flex:1 1 auto;overflow:visible}
.sv-hero{inset:0;left:0;top:0;width:100%;height:100%}
.sv-plate{background:rgba(24,16,8,.78);border:2px solid rgba(255,194,58,.75);color:#fff}
.sv-plate.map{left:12px;top:10px}.sv-plate.ch{left:12px;bottom:12px}
.sv-lobby .sv-chg{background:var(--pn);color:var(--tx);border:2px solid var(--ln);box-shadow:0 3px 0 var(--ln)}
.sv-chg.map{right:12px;top:10px}
.sv-aboss{right:12px;bottom:16px;top:auto;display:grid;justify-items:center;max-width:32%;text-align:center}
.sv-aboss img{height:clamp(56px,15vh,112px);filter:drop-shadow(2px 0 0 #1b130b) drop-shadow(-2px 0 0 #1b130b) drop-shadow(0 2px 0 #1b130b) drop-shadow(0 -2px 0 #1b130b)}
.sv-aboss span{display:grid;justify-items:center;background:rgba(60,10,6,.82);border:2px solid #ff8a5c;border-radius:10px;padding:2px 8px;margin-top:-4px}
.sv-aboss small{color:#ffcbb6;margin:0}.sv-aboss b{background:none;padding:0;color:#fff;font-size:14px}
.sv-sil{display:none}
.t-play .sv-ctl{background:var(--bgd);color:var(--tx);border-top:3px solid var(--ln);border-radius:18px 18px 0 0;padding:12px 12px 4px;gap:8px}
.sv-seg,.sv-row,.sv-det,.sv-tal,.sv-dt,.sv-list li,.sv-gh span,.sv-cc,.sv-rank li,.sv-me{border:2px solid var(--ln) !important;box-shadow:0 3px 0 var(--ln)}
.sv-row,.sv-seg{background:var(--pn)}.sv-row span{color:var(--mu)}.sv-row em{color:var(--ac2)}
.sv-seg button{color:var(--mu)}.sv-seg button[aria-checked=true]{background:var(--ac);color:var(--tx);box-shadow:inset 0 -3px 0 rgba(0,0,0,.18)}.sv-seg button.lk{color:#b3a48f}
.sv-lf{background:var(--bgd);border-top:0}
.sv-start{background:linear-gradient(#ffd86a,#ffb21e);border:3px solid var(--ln);box-shadow:0 5px 0 var(--ln);border-radius:16px}
.sv-start b{font-size:23px;color:#2b1f14;text-shadow:0 2px 0 rgba(255,255,255,.55)}
.sv-start:active{transform:translateY(3px);box-shadow:0 2px 0 var(--ln)}
.sv-btn{background:var(--pn);color:var(--tx);border:2px solid var(--ln);box-shadow:0 3px 0 var(--ln)}.sv-btn.main{background:var(--ac);border-color:var(--ln)}.sv-btn.ghost{background:var(--pn)}
.sv-runinfo{color:var(--ac2);font-weight:700}
.sv-recd b,.sv-recs b,.sv-gh b{color:var(--tx)}
.sv-sh{border-top:3px solid var(--ln);color:var(--tx)}.sv-shx{background:var(--pn2);border:2px solid var(--ln)}
.sv-kv small{color:#5a4a38}.sv-kv em.ok{background:#d8f3dc;color:#1f6a32}.sv-kv em.no{background:#ffe0d6;color:#a4381c}
.sv-tm small{color:#5a4a38}.sv-pips em{background:#e3d4b4}.sv-tal.can{border-color:var(--ln) !important;background:#fff3cf}
.sv-onb{border:2px solid var(--ln);color:var(--tx);background:var(--pn)}.sv-onb.on{background:#ffe9a8;border-color:var(--ln);color:var(--tx)}
.sv-max{color:var(--ac2)}.sv-tb .sv-no{color:#c0432a}
.sv-sub button{background:var(--pn);border:2px solid var(--ln);color:var(--mu)}.sv-sub button[aria-selected=true]{background:var(--ac);color:var(--tx);border-color:var(--ln)}
.sv-dt.no{opacity:.6;background:var(--pn2)}.sv-dt.no img,.sv-silh{filter:brightness(0) opacity(.45)}
.sv-bt{background:#ffe0d6;color:#a4381c}
.sv-list li.done{background:#eaf8ec}.sv-list li.done span{color:#1f6a32}
.sv-me{background:#fff3cf;color:var(--tx)}.sv-me b{color:var(--ac2)}
.sv-rk{color:var(--mu)}.sv-rank li.t1 .sv-rk{color:#d99a00}.sv-rank li.t2 .sv-rk{color:#8a96a8}.sv-rank li.t3 .sv-rk{color:#b8693a}
.sv-mt{border:2px solid var(--ln)}.sv-mt b{color:#fff;text-shadow:0 1px 0 #000,0 0 4px #000}.sv-mt.on{border:3px solid var(--ac);box-shadow:0 0 0 2px var(--ln)}
.sv-cc canvas{height:80px}.sv-cc.on{border-color:var(--ac2) !important;background:#fff3cf}
.sv-lkw{color:#c0432a}
.sv-askc{background:#fdf5e2;color:#2b1f14;border:3px solid #2b1f14}.sv-askc small{color:#7a6650}.sv-askc .sv-btn{--ac:#ffc23a;--pn:#fffaf0;--ln:#2b1f14;color:#2b1f14}
@media (max-height:700px){.sv-aboss img{height:58px}.sv-plate b{font-size:16px}.sv-start{min-height:52px}}
@media (prefers-reduced-motion:reduce){.sv-lobby,.sv-scene,.sv-sh{animation:none !important}}
.sv-rew{display:grid;gap:3px;justify-items:center;background:#fff7e0;border:2px solid #f0c24a;border-radius:12px;padding:10px;font-size:17px;text-align:center}
.sv-rew small{font-size:14px;color:#6b5a2a}.sv-rewbig{font-size:19px;font-weight:800}.sv-rewbig b{color:#c98a0b;font-size:22px}
/* 2026-12-06 사용자 3차: 위 메뉴는 맵과 확실히 나눔 · 레벨 업 · 상자 · 일시정지 · 결과 · 전투 화면도 로비와 같은 크림색 판 + 먹선 */
.sv-lt{background:#2b1f14;min-height:50px}
.sv-wm{text-shadow:none;color:#fff}.sv-wm small{font-size:13px;font-weight:700;color:#ffc23a;margin-left:2px}
.sv-tabs{background:#2b1f14;padding:0 10px 8px;gap:6px;border-bottom:3px solid #ffc23a;box-shadow:0 4px 0 rgba(0,0,0,.25)}
.sv-tabs button{border-radius:10px;min-height:40px;color:#e9dcc4;text-shadow:none;background:rgba(255,255,255,.06)}
.sv-tabs button[aria-selected=true]{background:#ffc23a;color:#2b1f14;box-shadow:inset 0 -3px 0 rgba(0,0,0,.2)}
.sv-scene::after{background:linear-gradient(rgba(10,14,10,0) 55%,rgba(10,14,10,.45))}
.sv-dim{background:rgba(20,14,8,.66)}
.sv-lvbox{background:#fdf5e2;color:#2b1f14;border:3px solid #2b1f14;border-radius:18px;box-shadow:0 6px 0 #2b1f14,0 12px 40px rgba(0,0,0,.45)}
.sv-lvbox h3{background:#ffc23a;border:2px solid #2b1f14;border-radius:12px;padding:6px 10px;box-shadow:0 3px 0 #2b1f14;color:#2b1f14}.sv-lvbox h3 small{color:#6a4a10}
.sv-res.win h3{color:#2b1f14}.sv-res.lose h3{background:#e9d6cf;color:#8a2a1a}.sv-pbox h3{background:#f6e7c4}
.sv-card{background:#fffaf0;border:2px solid #2b1f14;box-shadow:0 3px 0 #2b1f14;color:#2b1f14}
.sv-card:hover,.sv-card:focus-visible{background:#fff3cf;border-color:#2b1f14;transform:translateY(-1px)}
.sv-card:active{transform:translateY(2px);box-shadow:0 1px 0 #2b1f14}
.sv-card.new{background:#fff3cf;border-color:#2b1f14}.sv-card.evo{background:#f6ecff;border-color:#2b1f14}
.sv-card small{color:#5a4a38}.sv-card em{border-color:#c9b48e;color:#9a8466}
.sv-lvtag{background:#e8eefc;color:#2f5fc0}.sv-card.new .sv-lvtag{background:#ffe08a;color:#6a4a00}.sv-card.pas .sv-lvtag{background:#efe4ff;color:#6a35a8}
.sv-lvfoot button{background:#fffaf0;border:2px solid #2b1f14;box-shadow:0 3px 0 #2b1f14;color:#2b1f14;border-radius:14px}
.sv-lvfoot button.main{background:linear-gradient(#ffd86a,#ffb21e);border:3px solid #2b1f14;color:#2b1f14;font-weight:900}
.sv-lvfoot button:active:not(:disabled){transform:translateY(2px);box-shadow:0 1px 0 #2b1f14}
.sv-stat span{background:#fffaf0;border:2px solid #2b1f14;color:#7a6650}.sv-stat b{color:#2b1f14}
.sv-why{color:#7a6650}.sv-note{color:#9a8466}
.sv-evobig{background:#fff3cf;border:2px solid #2b1f14;box-shadow:0 3px 0 #2b1f14}.sv-evobig small{color:#5a4a38}
.sv-rew{background:#fff3cf;border:2px solid #2b1f14}.sv-rew small{color:#7a6650}.sv-rewbig b{color:#b87400}
.sv-dmg summary{color:#2b1f14}.sv-dmg td,.sv-dmg th{border-color:#ecdcbc}
/* 진화 조합 줄 */
.sv-rc{display:flex;flex-wrap:wrap;align-items:center;gap:3px 4px;margin-top:5px;font-size:13px;font-style:normal;color:#9a8466;font-weight:700}
.sv-rc em{font-style:normal;background:#2b1f14;color:#ffc23a;border:0;border-radius:6px;padding:1px 6px;font-size:12px}
.sv-rc span{background:#efe4cc;border:1.5px solid #c9b48e;border-radius:7px;padding:1px 6px;color:#7a6650;white-space:nowrap}
.sv-rc span.y{background:#d8f3dc;border-color:#2f8a4a;color:#1f6a32}
.sv-rc span.ev{background:#f3e6ff;border-color:#9a5bd0;color:#6a35a8}
.sv-rc b{flex-basis:100%;font-size:13px;color:#b87400}
.sv-rcs{display:grid;gap:8px;background:#fffaf0;border:2px solid #2b1f14;border-radius:12px;padding:10px}.sv-rcs h4{margin:0;font-size:15px}.sv-rcs .sv-rc{margin:0}.sv-rcs small{font-size:13px;color:#7a6650}
/* 전투 화면 */
.sv-hp{border:3px solid #2b1f14;background:rgba(43,31,20,.6)}
.sv-time{background:#2b1f14;border:2px solid #ffc23a;border-radius:12px}
.sv-pause{background:#fffaf0;color:#2b1f14;border:2px solid #2b1f14;box-shadow:0 3px 0 #2b1f14}
.sv-lv{background:#ffc23a;color:#2b1f14;border:2px solid #2b1f14}
.sv-xp{border:2px solid #2b1f14;height:12px;background:rgba(43,31,20,.55)}
.sv-kill{background:#2b1f14;border:2px solid rgba(255,194,58,.7)}
.sv-boss{background:#2b1f14;border:2px solid #ff8a5c}
.sv-slots span{background:#fffaf0;border:2px solid #2b1f14}.sv-slots span.p{border-color:#6a35a8}.sv-slots span.e{background:rgba(43,31,20,.35);border-color:rgba(255,250,240,.4)}
.sv-slots b{background:#2b1f14}
.sv-cnt{display:flex;align-items:baseline;justify-content:center;gap:4px;padding:6px 0}
.sv-cnt b{font-size:46px;font-weight:900;line-height:1;color:#2b1f14;min-width:36px;text-align:center}.sv-cnt small{font-size:18px;font-weight:800;color:#7a6650}
.sv-cnt.lucky b{color:#d0451a;text-shadow:0 3px 0 #ffc23a}.sv-cnt.lucky small{color:#d0451a}
.sv-roul{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.sv-roul[hidden]{display:none}
.sv-roul.five{grid-template-columns:repeat(6,minmax(0,1fr))}.sv-roul.five .sv-rs{grid-column:span 2}.sv-roul.five .sv-rs:nth-child(4){grid-column:2/span 2}
.sv-rs{display:grid;justify-items:center;gap:2px;text-align:center;background:#fffaf0;border:2px solid #2b1f14;border-radius:12px;box-shadow:0 3px 0 #2b1f14;padding:8px 4px;min-height:96px;align-content:center}
.sv-rs .ic{font-size:32px;line-height:1.1}.sv-rs b{font-size:14px;line-height:1.2}.sv-rs small{font-size:13px;font-weight:700;color:#2f5fc0}
.sv-rs.spin{background:#2b1f14}.sv-rs.spin .ic{filter:blur(.6px)}
.sv-rs.pas small{color:#6a35a8}.sv-rs.evo{background:#f3e6ff;animation:svPopIn .35s}.sv-rs.evo small{color:#c0432a}
.sv-rs:not(.spin){animation:svPopIn .25s}
@keyframes svPopIn{from{transform:scale(1.25)}to{transform:none}}
.sv-adh{display:flex;gap:8px;align-items:center}.sv-adh .sv-seg{flex:1}
.sv-adck{display:flex;gap:6px;align-items:center;font-size:14px;color:var(--mu)}
.sv-akpi{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.sv-akpi span{display:grid;background:var(--pn);border:2px solid var(--ln);border-radius:10px;padding:6px 8px;font-size:12px;color:var(--mu)}.sv-akpi b{font-size:17px;color:var(--tx)}
.sv-asec{display:grid;gap:6px;background:var(--pn);border:2px solid var(--ln);border-radius:12px;box-shadow:0 3px 0 var(--ln);padding:10px}.sv-asec h4{margin:0;font-size:16px}
.sv-atw{overflow-x:auto}
.sv-at{width:100%;border-collapse:collapse;font-size:13px;white-space:nowrap}.sv-at th{text-align:right;color:var(--mu);font-weight:700;padding:4px 6px;border-bottom:2px solid var(--ln)}.sv-at td{text-align:right;padding:5px 6px;border-bottom:1px solid #ecdcbc}
.sv-at th:first-child,.sv-at td:first-child{text-align:left}.sv-at small{display:block;font-size:11px;color:var(--mu)}
.sv-acb{letter-spacing:1px}
.sv-abar{display:inline-block;width:42px;height:7px;border-radius:4px;background:#ecdcbc;margin-right:5px;vertical-align:1px;overflow:hidden}.sv-abar i{display:block;height:100%;background:var(--ac2)}
.sv-toast{background:#fdf5e2;color:#2b1f14;border:3px solid #2b1f14;box-shadow:0 4px 0 #2b1f14;white-space:nowrap;max-width:92%;overflow:hidden;text-overflow:ellipsis}
/* 2026-12-08 사용자: 마을 채팅 — 작은 채팅(로비 사냥터 명판 아래 · 게임 중 무기 칸 위) + 채팅 창 */
.sv-mchat{position:absolute;display:block;text-align:left;border:0;padding:5px 9px;border-radius:10px;background:rgba(10,12,16,.5);color:#fff;font:600 12.5px/1.35 "IBM Plex Sans KR",sans-serif;cursor:pointer;overflow:hidden;z-index:3}
.sv-mchat ul{list-style:none;margin:0;padding:0;display:grid;gap:1px}
.sv-mchat li{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 2px rgba(0,0,0,.8)}
.sv-mchat li b{color:#ffe08a}.sv-mchat li.m b{color:#9fe0ff}.sv-mchat li.s{color:#c9d2de;font-weight:500}
.sv-mchat.lob{left:10px;top:96px;width:min(62%,250px)}
.sv-mchat.run{left:10px;right:62px;bottom:calc(max(10px,env(safe-area-inset-bottom)) + 70px);max-width:300px;pointer-events:auto}
.sv-mchat[hidden],.sv-chatbtn[hidden],.sv-chatbox[hidden]{display:none}
#svRoot:has(.sv-layer>*) .sv-mchat.run,#svRoot:has(.sv-layer>*) .sv-chatbtn{display:none}
.sv-chatbtn{position:absolute;right:10px;bottom:max(10px,env(safe-area-inset-bottom));width:46px;height:46px;border-radius:50%;border:2px solid rgba(255,255,255,.7);background:rgba(20,24,30,.72);color:#fff;font-size:22px;display:grid;place-items:center;cursor:pointer;z-index:3;box-shadow:0 3px 10px rgba(0,0,0,.4)}
.sv-chatbox{position:absolute;inset:0;z-index:30;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;padding:10px 10px max(10px,env(safe-area-inset-bottom))}
.sv-cbin{width:100%;max-width:460px;height:min(70%,520px);display:flex;flex-direction:column;background:#fffaf0;border:2px solid #3a2a1a;border-radius:16px;overflow:hidden;color:#1f2a3a}
.sv-cbin header{display:flex;align-items:center;gap:8px;padding:10px 12px;background:#5a3a22;color:#fff}.sv-cbin header b{font-size:16px}.sv-cbin header small{flex:1;font-size:12px;color:#ffe08a}
.sv-cbx{border:0;background:rgba(255,255,255,.18);color:#fff;width:36px;height:36px;border-radius:10px;font-size:18px;cursor:pointer}
#svCbLog{flex:1;list-style:none;margin:0;padding:8px 12px;overflow-y:auto;display:flex;flex-direction:column;gap:4px;font-size:14px;line-height:1.4;user-select:text;-webkit-user-select:text;touch-action:pan-y}
#svCbLog li{word-break:break-all}#svCbLog li b{color:#8a4b12}#svCbLog li.m b{color:#1f6fb3}#svCbLog li.s{color:#7a8594;font-size:13px}
#svCbForm{display:flex;gap:6px;padding:8px;border-top:1px solid #e3d6bf;background:#fff}
#svCbIn{flex:1;min-width:0;border:1px solid #cdbb9c;border-radius:10px;padding:0 10px;min-height:44px;font-size:15px;user-select:text;-webkit-user-select:text}
#svCbForm button{border:0;border-radius:10px;background:#d98a2b;color:#fff;font-weight:800;padding:0 16px;min-height:44px;cursor:pointer}
`;
  document.head.append(st);
}
// 시험용 (node 시뮬레이션에서 한 판을 끝까지 돌려 봄)
export const _svTest = { q: s => $(s), step, levelUp, pauseMenu, openChest, choose, startRun, finish, stats, draw, fxTick, lobby, sheetOpen, sheetRender, drawHero, heroSize, snapSave, resumeRun, snapGet, LOBBY, BP, layer: () => $('#svLayer'), evoReady, get R() { return R; } };
