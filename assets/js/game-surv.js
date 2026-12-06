// 🎮 치복 서바이버즈 (미니 게임 센터) — 2단계: 전투 완성 (기획안 17번)
// 마을 · 본게임과 완전히 따로 노는 미니 게임 (2026-12-06 사용자: 본게임 연동 · 칭호 없음). 화면 전체를 덮는 창 하나에 로비 · 전투 · 레벨업 · 결과가 다 있음
// 2단계 범위: 무기 12 · 패시브 13 · 진화 12 · 적 원형 8(원거리 · 돌진 · 소환 · 엘리트 포함) · 엘리트 상자 · 보조 진화 상자 · 장애물
//   맵은 아직 바람 들판 하나, 캐릭터 3. 재화 · 서버 정산 · 영구 성장은 3단계 → 지금은 보상 없음, 기록은 이 기기에만 (cbt-surv)
// 좌표 단위 = 타일. 전투 계산은 1초에 30번 고정 (그리기와 따로)
// game.html이 host로 넘겨줌: drawPlayer(g, x, y, o) · monImg(k) · art(k) · sfx(n) · bgm(n) · test(테스트 서버) · onExit()

// ───────── 숫자 (기획안 4 · 5 · 6 · 7 · 8 · 9 · 10장) ─────────
export const SV_CFG = {
  ver: 'sv2-2026-12-06', tick: 1 / 30, map: 96, view: 18,
  runSec: 900, bossSec: 120, iframe: .6, spawnMin: 13, spawnMax: 18,
  base: { hp: 100, spd: 4, atk: 0, cdr: 0, area: 0, dur: 0, def: 0, mag: 1.2, xp: 0, crit: .05, critD: 1.5, proj: 0, projDmg: 0, regen: 0 },
  cap: { hp: 300, spd: 7, atk: 2, cdr: .6, area: 1, dur: 1, def: 100, mag: 6, xp: .6, crit: .5, critD: 2.5, proj: 3, projDmg: 1, regen: 5 },
  slots: { w: 5, p: 5 }, wMax: 6, pMax: 4, lvMax: 80, reroll: 2, skip: 1, evoMin: 6, pool: 8,
};
// 시험 조정 (기획안 값 그대로면 Lv.1 무기 하나가 0~3분 몰이를 못 따라가 봇 시험에서 3분 안에 쓰러짐):
//   무기 피해 ×1.6 · 일반 적 생성 ×0.6 · 이동 ×1.15 (2026-12-06 사용자 '답답함'). 기획안 값으로 되돌리려면 모두 1 (boss = 최종 보스 체력 배율)
export const SV_TUNE = { dmg: 1.6, spawn: .6, boss: 1, spd: 1.15 };
export const SV_CHARS = [
  { id: 'c01', n: '견습 기사', cls: 'sword', w: 'w01', d: '최대 체력 +20', fx: { hp: 20 } },
  { id: 'c02', n: '숲의 사수', cls: 'bow', w: 'w02', d: '이동 속도 +8%', fx: { spdP: .08 } },
  { id: 'c03', n: '수습 마법사', cls: 'staff', w: 'w03', d: '쿨타임 감소 5%', fx: { cdr: .05 } },
];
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
const LOBBY = { ch: 'c01', short: false };
const loadRec = () => { try { return JSON.parse(localStorage.getItem('cbt-surv') || '{}') || {}; } catch { return {}; } };
const saveRec = r => { try { localStorage.setItem('cbt-surv', JSON.stringify(r)); } catch {} };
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
    <div class="sv-layer" id="svLayer"></div><div class="sv-joy" id="svJoy" hidden><i></i></div></div>`;
  document.body.append(root);
  cv = $('#svCv'); g = cv.getContext('2d'); PAT = null;
  resize(); addEventListener('resize', resize);
  addEventListener('keydown', onKey, true); addEventListener('keyup', onKeyUp, true);
  document.addEventListener('visibilitychange', onVis);
  cv.addEventListener('pointerdown', onPDown); addEventListener('pointermove', onPMove, true); addEventListener('pointerup', onPUp, true); addEventListener('pointercancel', onPUp, true);
  $('#svPauseBtn').onclick = () => pauseMenu();
  lobby();
  lastT = performance.now(); raf = requestAnimationFrame(loop);
}
function survClose() {
  cancelAnimationFrame(raf); raf = 0;
  removeEventListener('resize', resize); removeEventListener('keydown', onKey, true); removeEventListener('keyup', onKeyUp, true);
  document.removeEventListener('visibilitychange', onVis);
  removeEventListener('pointermove', onPMove, true); removeEventListener('pointerup', onPUp, true); removeEventListener('pointercancel', onPUp, true);
  root?.remove(); root = null; R = null; KEYS.clear(); JOY.on = false; JOY.id = null;
  const h = host; host = null; h?.onExit?.();
}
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
}

// ───────── 입력 ─────────
const GAME_KEYS = /^(Arrow|Key[WASD]$|Digit[1-3]$|Escape)/;   // Space · Enter는 그대로 (고른 버튼 누르기)
function onKey(e) {
  if (!root) return;
  if (e.key === 'F5' || e.key === 'F11' || e.key === 'F12' || (e.ctrlKey && e.code !== 'ControlLeft' && e.code !== 'ControlRight')) return;   // 브라우저 키는 그대로
  e.stopImmediatePropagation();   // 마을 게임 키(이동 · 채팅 · 단축키)로 안 넘어가게
  if (GAME_KEYS.test(e.code)) e.preventDefault();
  if (e.repeat) { KEYS.add(e.code); return; }
  KEYS.add(e.code);
  if ((R?.st === 'level' || R?.st === 'chest') && /^Digit[1-3]$/.test(e.code)) { const b = root.querySelectorAll('.sv-card')[+e.code.slice(5) - 1]; b?.click(); return; }
  if (e.code === 'Escape') { if (R?.st === 'play') pauseMenu(); else if (R?.st === 'pause') resume(); }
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

// ───────── 로비 ─────────
function lobby() {
  R = null; $('.sv-hud').hidden = true; $('#svJoy').hidden = true;
  const rec = loadRec(), ch = SV_CHARS.find(c => c.id === LOBBY.ch) || SV_CHARS[0], w = SV_WEAPONS[ch.w], b = rec.plain || {};
  $('#svLayer').innerHTML = `<div class="sv-lobby"><header class="sv-lh"><div><b>🎮 치복 서바이버즈</b><small>미니 게임 센터 · 시험판</small></div><button type="button" class="sv-x" data-a="exit">나가기</button></header>
    <div class="sv-lbody">
      <h4>캐릭터</h4><div class="sv-chars">${SV_CHARS.map(c => `<button type="button" class="sv-ch${c.id === ch.id ? ' on' : ''}" data-ch="${c.id}"><span class="sv-chi">${SV_WEAPONS[c.w].i}</span><b>${c.n}</b><small>${c.d}</small></button>`).join('')}</div>
      <div class="sv-info"><div><span>시작 무기</span><b>${w.i} ${w.n}</b><small>${w.d}</small></div><div><span>맵</span><b>🌄 바람 들판</b><small>난이도 일반 · 15분 버티면 최종 보스</small></div></div>
      <div class="sv-rec"><span>최고 기록</span><b>${b.t ? `${fmtT(b.t)} · ${nf(b.k || 0)}마리 · Lv.${b.lv || 1} · 클리어 ${b.c || 0}번` : '아직 없어요'}</b></div>
      ${host.test ? `<label class="sv-short"><input type="checkbox" id="svShort"${LOBBY.short ? ' checked' : ''}> 🧪 짧은 판 (3분 · 테스트 서버만)</label>` : ''}
      <p class="sv-tip">${matchMedia('(pointer: coarse)').matches ? '화면을 누르고 끌면 움직여요. 공격은 저절로!' : '방향키 · WASD로 움직여요. 공격은 저절로! (Esc = 일시정지)'}<br>이번 시험판은 보상이 없어요. 기록은 이 기기에만 남아요.</p>
    </div><div class="sv-lfoot"><button type="button" class="sv-go" data-a="go">⚔️ 전투 시작</button></div></div>`;
  $('#svLayer').onclick = e => {
    const c = e.target.closest('[data-ch]'); if (c) { LOBBY.ch = c.dataset.ch; host.sfx?.('click'); return lobby(); }
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'exit') return survClose();
    if (a === 'go') { LOBBY.short = !!$('#svShort')?.checked; return startRun(); }
  };
  host.bgm?.('town');
}

// ───────── 판 시작 ─────────
function startRun() {
  const ch = SV_CHARS.find(c => c.id === LOBBY.ch) || SV_CHARS[0], k = LOBBY.short && host.test ? .2 : 1;
  R = {
    st: 'play', ch, tk: 0, t: 0, k, run: SV_CFG.runSec * k, x: SV_CFG.map / 2, y: SV_CFG.map / 2, dir: 1, moving: false, face: [1, 0],
    hp: 0, lv: 1, xp: 0, need: svNeed(1), kills: 0, picks: 0, reroll: SV_CFG.reroll, skip: SV_CFG.skip, queue: 0, inv: 0, hurt: 0,
    w: [], p: [], bonusAtk: 0, en: [], shots: [], pools: [], marks: [], eb: [], dl: [], gems: [], items: [], fx: [], nums: [], pt: [], flash: 0,
    acc: 0, eid: 0, cast: 0, boss: null, bossAt: 0, end: null, dmg: {}, eliteN: 0, sup: 0, evoN: 0, obs: makeObs(),
  };
  addWeapon(ch.w); stats(); R.hp = R.S.hp;
  $('#svLayer').innerHTML = ''; $('#svLayer').onclick = null; $('.sv-hud').hidden = false; $('#svBoss').hidden = true;
  host.sfx?.('warp'); host.bgm?.('hunt-plain'); slotsHtml();
}
function addWeapon(id) { R.w.push({ id, lv: 1, cd: .4, evo: '' }); R.dmg[id] = 0; }
function stats() {
  const B = SV_CFG.base, C = SV_CFG.cap, s = { ...B, spdP: 0 }, add = f => { for (const k in f) s[k] = (s[k] || 0) + f[k]; };
  add(R.ch.fx); for (const p of R.p) add(SV_PASSIVES[p.id].fx(p.lv));
  s.atk += R.bonusAtk;
  const old = R.S?.hp, S = {};
  for (const k in C) S[k] = Math.min(C[k], s[k] || 0);
  S.spd = Math.min(C.spd, B.spd * SV_TUNE.spd * (1 + s.spdP));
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
  if (R) { fxTick(dt); draw(now / 1000); hud(); } else drawLobbyBg(now / 1000);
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
  R.inv = Math.max(0, R.inv - dt); R.hurt = Math.max(0, R.hurt - dt);
  // 시간 → 엘리트 · 보조 상자 · 보스
  const m = minute();
  if (!R.boss) {
    while (R.eliteN < SV_ELITE.at.length && m >= SV_ELITE.at[R.eliteN]) spawnElite(R.eliteN++);
    while (R.sup < SV_ELITE.support.length && m >= SV_ELITE.support[R.sup]) supportChest(R.sup++);
  }
  if (!R.boss && R.t >= R.run) bossStart();
  if (R.boss && R.t - R.bossAt >= SV_CFG.bossSec) return finish(false, '시간 안에 보스를 잡지 못했어요');
  if (!R.boss) spawn(dt);
  for (const d of R.dl) { d.t -= dt; if (d.t <= 0) d.f(); } R.dl = R.dl.filter(d => d.t > 0);
  enemies(dt); weapons(dt); shots(dt); pools(dt); marks(dt); ebullets(dt); pickups(dt); if (R.boss) bossTick(dt);
  if (R.hp <= 0) return finish(false, '쓰러졌어요');
  if (R.boss && R.boss.hp <= 0) return finish(true);
}
const minute = () => R.t / 60 / R.k;   // 웨이브 · 배율은 '실제 분' 기준 (짧은 판은 5배 빨리)
function wave() { const m = minute(); return SV_WAVES.find(w => m < w[0]) || SV_WAVES[SV_WAVES.length - 1]; }
function spawn(dt) {
  const [, rate, mix, cap] = wave(), alive = R.en.filter(e => !e.elite).length;
  R.acc += rate * SV_TUNE.spawn * dt / R.k * (R.k < 1 ? .6 : 1);   // 짧은 판은 조금 덜 (시험용)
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
  const E = SV_ENEMIES[k], m = minute(), hm = (1 + .11 * m) * (o.hpK || 1), dm = 1 + .045 * m;
  const e = { id: ++R.eid, k, E, x, y, hp: E.hp * hm, max: E.hp * hm, dmg: E.dmg * dm, spd: E.spd, r: E.r, hit: 0, slow: 0, slowP: 0, seed: Math.random() * 9, st: 'walk', st2: 0, cd: 1 + Math.random() * 2, ...o };
  R.en.push(e); return e;
}
function spawnOne(k) { const p = spawnPos(); if (!p) return false; mkEnemy(k, p[0], p[1]); return true; }
function spawnElite(i) {
  if (R.en.filter(e => e.elite).length >= SV_ELITE.max) return;
  const p = spawnPos(11, 14); if (!p) return;
  mkEnemy('elite', p[0], p[1], { elite: 1, hpK: SV_ELITE.hpK[i] || 1, cd: 4 });
  host.sfx?.('roar');
  const can = evoReady().length;
  toastIn(i >= 2 ? (can ? '🐻 엘리트 등장! 잡으면 진화할 수 있어요' : '🐻 엘리트 등장! (무기 Lv.6 + 짝 패시브면 상자로 진화)') : '🐻 엘리트 등장! 잡으면 상자를 줘요');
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
function makeObs() {
  const M = SV_CFG.map, list = [], grid = new Map(); let s = 20261206 + Math.floor(Math.random() * 1e6);
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 420 && list.length < 150; i++) {
    const x = 2 + rnd() * (M - 4), y = 2 + rnd() * (M - 4); if (Math.hypot(x - M / 2, y - M / 2) < 6) continue;
    const tree = rnd() < .55, r = tree ? .55 : .45 + rnd() * .4;
    if (list.some(o => Math.hypot(o.x - x, o.y - y) < o.r + r + 1.6)) continue;   // 사이로 지나갈 수 있게
    const o = { x, y, r, tree, v: 1 + Math.floor(rnd() * 5) }; list.push(o);
    const k = gkey(Math.floor(x / 4), Math.floor(y / 4)); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(o);
  }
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
  for (const b of R.eb) { b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt; if (Math.hypot(b.x - R.x, b.y + .5 - R.y) < .4) { hurtMe(b.dmg, 'shot'); b.life = 0; } else if (inObs(b.x, b.y + .5, 0)) b.life = 0; }
  R.eb = R.eb.filter(b => b.life > 0);
}
function hurtMe(dmg, src = '?') {
  if (R.inv > 0) return;   // 맞은 뒤 0.6초 무적, 한 틱에 한 번만
  const v = Math.max(1, dmg * 100 / (100 + R.S.def));
  R.hp -= v; (R.hb ||= {})[src] = (R.hb[src] || 0) + v; R.inv = SV_CFG.iframe; R.hurt = .25; host.sfx?.('hurt');
  num(R.x, R.y - 1.4, v, '#ff6b6b');
}
// 피해 주기 (오버킬 빼고 무기 칸별로 셈)
function hitE(e, base, wid, o = {}) {
  if (!e || e.hp <= 0) return 0;
  const cr = Math.random() < R.S.crit, v = base * (1 + R.S.atk) * (cr ? R.S.critD : 1), real = Math.min(e.hp, v);
  e.hp -= v; e.hit = .12; R.dmg[wid] = (R.dmg[wid] || 0) + real;
  if (o.slow) { const tough = e.elite || e.boss, p = Math.min(.6, o.slow) * (tough ? .5 : 1), t = o.slowT * (tough ? .5 : 1); if (p >= e.slowP || e.slow <= 0) e.slowP = p; e.slow = Math.max(e.slow, t); }   // 엘리트 · 보스는 둔화 효과 · 시간 반
  if (R.pt.length < 420) burst(e.x, e.y - .45, (WCOL[wid] || [])[1] || '#ffffff', cr ? 6 : 3, cr ? 4 : 2.5, .3, cr ? .2 : .13);
  if (R.nums.length < 70 || cr) num(e.x, e.y - (e.boss ? 2.6 : e.elite ? 1.8 : 1), v, cr ? '#ffd45a' : '#ffffff', cr);
  if (e.hp <= 0) kill(e);
  return v;
}
function kill(e) {
  if (e.boss) { fxPush({ k: 'boom', x: e.x, y: e.y, r: 4, t: 0, life: .9 }); burst(e.x, e.y - 1, '#ffb35a', 50, 9, .9, .35, 2); return; }
  if (e.summoned) { if (R.pt.length < 500) burst(e.x, e.y - .3, '#fff4dc', 3, 2, .3, .12); return; }   // 불려 나온 적은 경험치 · 처치 수 없음
  R.kills++;
  if (R.pt.length < 500) burst(e.x, e.y - .3, '#fff4dc', 4, 2, .35, .14, .6);
  gem(e.x, e.y, e.E.xp);
  if (e.elite) { R.items.push({ k: 'chest', x: e.x, y: e.y, t: 0, evo: minute() >= SV_CFG.evoMin ? 1 : 0 }); fxPush({ k: 'boom', x: e.x, y: e.y, r: 2.5, t: 0, life: .7 }); burst(e.x, e.y - 1, '#ffd45a', 30, 6, .8, .3, 2); host.sfx?.('reveal'); return; }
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
function fire(w, P) {
  const id = w.id, col = (WCOL[id] || [])[1] || '#fff';
  if (P.k === 'aura') {
    const hitOnce = () => { inRange(R.x, R.y, P.r, e => hitE(e, P.dmg, id)); fxPush({ k: P.fx, x: R.x, y: R.y, r: P.r, t: 0, life: P.fx === 'bell' ? .7 : .4, evo: !!w.evo }); if (P.fx === 'swing') ringBurst(R.x, R.y - .3, P.r, col, 22, 3.5); else ringBurst(R.x, R.y - .3, P.r * .9, col, 30, 4.5); };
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

// ───────── 최종 보스 ─────────
function bossStart() {
  R.bossAt = R.t;
  for (const e of R.en) if (e.hp > 0) fxPush({ k: 'poof', x: e.x, y: e.y, t: 0, life: .4 });   // 남은 적 · 엘리트는 사라짐 (떨어진 경험치 · 상자는 그대로)
  R.en = []; R.eb = [];
  const a = Math.random() * Math.PI * 2, B = SV_BOSS, hp = B.hp * SV_TUNE.boss * (R.k < 1 ? .4 : 1);
  R.boss = { boss: 1, id: 'boss', x: clamp(R.x + Math.cos(a) * 9, 3, SV_CFG.map - 3), y: clamp(R.y + Math.sin(a) * 9, 3, SV_CFG.map - 3), hp, max: hp, dmg: B.dmg, spd: B.spd, r: B.r, hit: 0, slow: 0, slowP: 0, pat: null, next: 3, dir: -1, E: B };
  $('#svBoss').hidden = false; $('#svBossN').textContent = '👑 ' + B.n;
  host.sfx?.('roar'); toastIn('👑 최종 보스 등장! 2분 안에 쓰러뜨려요');
}
function bossTick(dt) {
  const b = R.boss; if (b.hp <= 0) return;
  b.hit = Math.max(0, b.hit - dt); b.slow = Math.max(0, b.slow - dt);
  const half = b.hp < b.max / 2, gap = half ? .8 : 1, warn = Math.max(.7, half ? .85 : 1);
  const dx = R.x - b.x, dy = R.y - b.y, d = Math.hypot(dx, dy) || 1, sp = b.spd * (b.slow > 0 ? 1 - b.slowP : 1);
  if (!b.pat) {
    b.x += dx / d * sp * dt; b.y += dy / d * sp * dt; b.dir = dx < 0 ? -1 : 1;
    b.next -= dt;
    if (b.next <= 0) b.pat = Math.random() < .5 ? { k: 'charge', t: 0, warn, a: ang(dx, dy), len: 12 } : { k: 'wave', t: 0, warn, a: ang(dx, dy), r: 6, w: .55 };   // 돌진 또는 부채꼴 충격파 (예고 뒤)
  } else {
    const p = b.pat; p.t += dt;
    if (p.k === 'charge') {
      if (p.t > p.warn && p.t < p.warn + p.len / 14) { b.x = clamp(b.x + Math.cos(p.a) * 14 * dt, 2, SV_CFG.map - 2); b.y = clamp(b.y + Math.sin(p.a) * 14 * dt, 2, SV_CFG.map - 2); if (!p.snd) { p.snd = 1; host.sfx?.('roar'); } }
      if (p.t >= p.warn + p.len / 14 + .3) { b.pat = null; b.next = (4 + Math.random() * 2) * gap; }
    } else if (p.k === 'wave') {
      if (p.t >= p.warn && !p.done) {
        p.done = 1; host.sfx?.('boom'); fxPush({ k: 'cone', x: b.x, y: b.y, a: p.a, r: p.r, w: p.w, t: 0, life: .4 });
        const ex = R.x - b.x, ey = R.y - b.y, ed = Math.hypot(ex, ey); let da = ang(ex, ey) - p.a; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
        if (ed < p.r && Math.abs(da) < p.w) hurtMe(b.dmg * 1.3, 'boss');
      }
      if (p.t >= p.warn + .5) { b.pat = null; b.next = (4 + Math.random() * 2) * gap; }
    }
  }
  if (d < b.r + .28) hurtMe(b.dmg, 'boss');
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
function cardHtml(o, i) {
  if (o.t === 'x') return `<button type="button" class="sv-card" data-i="${i}"><span class="sv-ci">${o.i}</span><div><b>${o.n}</b><small>${o.d}</small></div><em>${i + 1}</em></button>`;
  if (o.t === 'w') {
    const D = SV_WEAPONS[o.id], cur = R.w.find(w => w.id === o.id), lv = cur ? cur.lv + 1 : 1, P = PROF[D.p], A = P[lv - 1], Bv = P[lv - 2], pa = SV_PASSIVES[pairOf(o.id)], E = SV_EVOS[SV_EVO_OF[o.id]];
    let d = D.d;
    if (cur) { const ch = []; if (A[0] !== Bv[0]) ch.push(`피해 ${Math.round(D.dmg * SV_TUNE.dmg * Bv[0])} → ${Math.round(D.dmg * SV_TUNE.dmg * A[0])}`); if (A[1] !== Bv[1]) ch.push(D.p === 'A' || D.p === 'D' ? `${D.p === 'A' ? '범위' : '지속'} ×${A[1]}` : `${D.p === 'B' ? '발수' : '대상'} +${A[1] - Bv[1]}`); if (A[2] !== Bv[2]) ch.push(`쿨타임 ×${A[2]}`); d = ch.join(' · '); }
    const hint = pa && E ? `<i class="sv-evo">${lv >= SV_CFG.wMax ? '최고 레벨! ' : ''}${pa.i} ${pa.n} → ${E.i} ${E.n}${R.p.some(p => p.id === pairOf(o.id)) ? ' ✓' : ''}</i>` : '';
    return `<button type="button" class="sv-card${cur ? '' : ' new'}" data-i="${i}"><span class="sv-ci">${D.i}</span><div><b>${D.n} <span class="sv-lvtag">${cur ? `Lv.${cur.lv} → ${lv}` : '새 무기'}</span></b><small>${d}</small>${hint}</div><em>${i + 1}</em></button>`;
  }
  const P = SV_PASSIVES[o.id], cur = R.p.find(p => p.id === o.id), lv = cur ? cur.lv + 1 : 1, wd = SV_WEAPONS[P.w];
  const hint = wd ? `<i class="sv-evo">🔗 ${wd.i} ${wd.n}의 짝${R.w.some(w => w.id === P.w) ? ' ✓' : ''}</i>` : '';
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
function openChest(it) {
  R.st = 'chest'; KEYS.clear(); JOY.on = false; JOY.id = null; $('#svJoy').hidden = true; host.sfx?.('gacha');
  burst(it.x, it.y - .5, '#ffd45a', 30, 5, .8, .25, 2);
  const list = it.evo ? evoReady() : [];
  let body, pickEvo = null;
  if (list.length > 1) {
    pickEvo = list;
    body = `<p class="sv-why">진화할 무기를 하나 골라요</p><div class="sv-cards">${list.map((w, i) => { const E = SV_EVOS[SV_EVO_OF[w.id]], D = SV_WEAPONS[w.id]; return `<button type="button" class="sv-card evo" data-i="${i}"><span class="sv-ci">${E.i}</span><div><b>${E.n} <span class="sv-lvtag">진화</span></b><small>${E.d}</small><i class="sv-evo">${D.i} ${D.n} + ${SV_PASSIVES[E.pa].i} ${SV_PASSIVES[E.pa].n}</i></div><em>${i + 1}</em></button>`; }).join('')}</div>`;
  } else if (list.length === 1) {
    const w = list[0], E = SV_EVOS[SV_EVO_OF[w.id]], D = SV_WEAPONS[w.id]; evolve(w);
    body = `<div class="sv-evobig"><span>${E.i}</span><b>${E.n}</b><small>${E.d}</small><i class="sv-evo">${D.i} ${D.n} + ${SV_PASSIVES[E.pa].i} ${SV_PASSIVES[E.pa].n}</i></div>`;
  } else {
    const ups = [...R.w.filter(w => !w.evo && w.lv < SV_CFG.wMax).map(w => ({ t: 'w', id: w.id })), ...R.p.filter(p => p.lv < SV_CFG.pMax).map(p => ({ t: 'p', id: p.id }))];
    if (ups.length) { const o = ups[Math.floor(Math.random() * ups.length)]; body = `<p class="sv-why">${it.evo ? '진화할 무기가 없어서 하나를 강화했어요' : '6분 전에 나온 상자라 강화 1번이에요'}</p><div class="sv-cards">${cardHtml(o, 0).replace('<em>1</em>', '')}</div>`; applyPick(o); }
    else { R.hp = Math.min(R.S.hp, R.hp + R.S.hp * .25); body = `<p class="sv-why">더 키울 게 없어서 체력을 25% 채웠어요</p>`; }
  }
  R.lockAt = performance.now();
  $('#svLayer').innerHTML = `<div class="sv-dim"><div class="sv-lvbox sv-chest"><h3>🎁 상자 열기</h3>${body}${pickEvo ? '' : '<div class="sv-lvfoot"><button type="button" class="main" data-a="ok">확인</button></div>'}</div></div>`;
  const done = () => { if (R.queue > 0) levelUp(); else resume(); };
  $('#svLayer').onclick = e => {
    if (performance.now() - R.lockAt < 250) return;
    if (pickEvo) { const c = e.target.closest('.sv-card'); if (!c) return; evolve(pickEvo[+c.dataset.i]); return done(); }
    if (e.target.closest('[data-a="ok"]')) done();
  };
}

// ───────── 일시정지 · 끝 ─────────
function pauseMenu() {
  if (R?.st !== 'play') return;
  R.st = 'pause'; KEYS.clear(); JOY.on = false; JOY.id = null; $('#svJoy').hidden = true;
  const S = R.S;
  $('#svLayer').innerHTML = `<div class="sv-dim"><div class="sv-lvbox sv-pbox"><h3>⏸ 일시정지</h3>
    <div class="sv-stat"><span>최대 체력 <b>${Math.round(S.hp)}</b></span><span>이동 속도 <b>${S.spd.toFixed(1)}</b></span><span>공격력 <b>+${Math.round(S.atk * 100)}%</b></span><span>쿨타임 <b>−${Math.round(S.cdr * 100)}%</b></span><span>범위 <b>+${Math.round(S.area * 100)}%</b></span><span>자석 <b>${S.mag.toFixed(1)}칸</b></span></div>
    <div class="sv-lvfoot"><button type="button" class="main" data-a="go">▶ 계속하기</button><button type="button" data-a="quit">🏳️ 포기하기</button></div></div></div>`;
  $('#svLayer').onclick = e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'go') resume();
    if (a === 'quit') { R.st = 'play'; finish(false, '포기했어요'); }
  };
}
function finish(win, why) {
  if (R.st === 'result') return;
  R.st = 'result'; KEYS.clear(); JOY.on = false; JOY.id = null; $('#svJoy').hidden = true;
  R.end = { win, why, t: Math.min(R.t, R.run) / R.k, boss: R.boss ? R.t - R.bossAt : 0 };
  host.sfx?.(win ? 'jobUp' : 'die');
  // 기록 (이 기기에만, 짧은 판은 안 남김)
  if (R.k === 1) {
    const rec = loadRec(), b = rec.plain || {};
    b.t = Math.max(b.t || 0, Math.floor(R.end.t)); b.k = Math.max(b.k || 0, R.kills); b.lv = Math.max(b.lv || 0, R.lv);
    if (win) { b.c = (b.c || 0) + 1; b.bs = b.bs ? Math.min(b.bs, R.end.boss) : R.end.boss; }
    rec.plain = b; rec.runs = (rec.runs || 0) + 1; saveRec(rec);
  }
  const sec = Math.max(1, R.t), rows = R.w.map(w => { const D = wName(w), v = R.dmg[w.id] || 0; return `<tr><td>${D.i} ${D.n} <small>${w.evo ? '진화' : 'Lv.' + w.lv}</small></td><td>${nf(v)}</td><td>${nf(v / sec)}</td></tr>`; }).join('');
  $('#svLayer').innerHTML = `<div class="sv-dim"><div class="sv-lvbox sv-res ${win ? 'win' : 'lose'}"><h3>${win ? '🏆 클리어!' : '💀 실패'}</h3><p class="sv-why">${win ? `${SV_BOSS.n}을 쓰러뜨렸어요!` : why}</p>
    <div class="sv-stat big"><span>생존 시간 <b>${fmtT(R.end.t)}</b></span><span>처치 <b>${nf(R.kills)}</b></span><span>레벨 <b>${R.lv}</b></span><span>진화 <b>${R.evoN}</b></span>${win ? `<span>보스 처치 <b>${fmtT(R.end.boss)}</b></span>` : ''}</div>
    <details class="sv-dmg"><summary>무기별 피해 보기</summary><table><tr><th>무기</th><th>피해</th><th>초당</th></tr>${rows}</table></details>
    <p class="sv-note">시험판이라 보상은 아직 없어요.${R.k < 1 ? ' 짧은 판은 기록에 안 남아요.' : ''}</p>
    <div class="sv-lvfoot"><button type="button" class="main" data-a="again">🔁 다시 도전</button><button type="button" data-a="lobby">로비로</button></div></div></div>`;
  $('#svLayer').onclick = e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'again') startRun();
    if (a === 'lobby') lobby();
  };
}
function toastIn(t) { const el = document.createElement('div'); el.className = 'sv-toast'; el.textContent = t; $('#svStage').append(el); setTimeout(() => el.remove(), 2600); }

// ───────── 화면 효과 (전투 계산과 따로) ─────────
// 2026-12-06 사용자: 바닥이랑 차이가 안 나서 스킬을 쓰는지 모르겠음 → 무기마다 색을 정하고, 어두운 그림자 위에 빛(lighter)을 겹쳐 또렷하게
const WCOL = { w01: ['#e9fbff', '#3fc6ff'], w02: ['#fff6c0', '#ffb020'], w03: ['#f6e6ff', '#b45cff'], w04: ['#ffe2c0', '#ff8a2a'], w05: ['#ffe8c8', '#d98a3a'], w06: ['#ffd6ff', '#d24cff'], w07: ['#effcff', '#7fdcff'], w08: ['#e6fff6', '#3fe0b0'], w09: ['#ffffff', '#5fe8ff'], w10: ['#fff2b0', '#ff5a1a'], w11: ['#fff8d8', '#ffcf3a'], w12: ['#fff4cc', '#ffbf30'] };
function fxPush(f) { if (R.fx.length < 220) R.fx.push(f); }
function num(x, y, v, c, big) { if (R.nums.length > 90) R.nums.shift(); R.nums.push({ x: x + (Math.random() - .5) * .4, y, v: Math.round(v), c, big, t: 0 }); }
// 빛 알갱이 (x, y 타일 · 속도 타일/초)
function burst(x, y, c, n = 8, sp = 4, life = .45, sz = .18, up = 0) {
  for (let i = 0; i < n && R.pt.length < 600; i++) {
    const a = Math.random() * Math.PI * 2, v = sp * (.35 + Math.random() * .75);
    R.pt.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7 - up, t: 0, life: life * (.6 + Math.random() * .6), c, s: sz * (.6 + Math.random() * .8) });
  }
}
function ringBurst(x, y, r, c, n = 18, sp = 3) {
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
let GRASS = null, PAT = null;
const grassPat = () => PAT || (PAT = g.createPattern(grassTex(), 'repeat'));
function grassTex() {   // 2026-12-06 스킬이 잘 보이게 풀밭은 조금 차분하게 (덜 쨍한 초록 · 꽃 적게)
  if (GRASS) return GRASS;
  const N = 256, c = mkC(N, N), x = c.getContext('2d');
  x.fillStyle = '#78ad57'; x.fillRect(0, 0, N, N);
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26; i++) { const px = rnd() * N, py = rnd() * N, r = 18 + rnd() * 34; x.fillStyle = rnd() < .5 ? 'rgba(104,160,72,.5)' : 'rgba(136,186,100,.4)'; for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { x.beginPath(); x.ellipse(px + ox, py + oy, r, r * .7, 0, 0, 7); x.fill(); } }
  for (let i = 0; i < 60; i++) { const px = rnd() * N, py = rnd() * N; x.fillStyle = 'rgba(70,122,50,.5)'; x.fillRect(px, py, 2, 5); x.fillRect(px + 3, py + 1, 2, 4); }
  for (let i = 0; i < 9; i++) { const px = rnd() * N, py = rnd() * N; x.fillStyle = ['#f3ecd0', '#f0cfdc', '#efe2a0'][i % 3]; x.beginPath(); x.arc(px, py, 1.8, 0, 7); x.fill(); }
  return (GRASS = c);
}
function mkC(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }
function drawLobbyBg(t) {
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.fillStyle = grassPat(); g.save(); g.translate(-t * 12 % 256, 0); g.fillRect(0, 0, W + 256, H); g.restore();
  g.fillStyle = 'rgba(20,32,24,.35)'; g.fillRect(0, 0, W, H);
}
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
const glow = (X, Y, sz, c, a = 1) => { g.globalAlpha = a; g.drawImage(glowDot(c), X - sz / 2, Y - sz / 2, sz, sz); };
const DARK = new Map();
function darkOf(im) {
  let c = DARK.get(im); if (c) return c;
  c = mkC(im.width, im.height); const x = c.getContext('2d');
  x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(50,25,10,.38)'; x.fillRect(0, 0, c.width, c.height);
  DARK.set(im, c); return c;
}
function drawMon(e, t) {
  const E = e.E, im = host.monImg?.(E.img), X = sx(e.x), Y = sy(e.y), L = TS * 1.35 * (E.s || 1);
  g.fillStyle = 'rgba(20,30,20,.28)'; g.beginPath(); g.ellipse(X, Y, L * .32, L * .1, 0, 0, 7); g.fill();
  const hop = Math.abs(Math.sin(t * 9 + (e.seed || 0))) * TS * .05;
  if (!im) { g.fillStyle = E.dark ? '#7a4a2a' : '#c0392b'; g.strokeStyle = '#161a24'; g.lineWidth = 3; g.beginPath(); g.arc(X, Y - L * .35 - hop, L * .35, 0, 7); g.fill(); g.stroke(); return; }
  const a = im.height / im.width, w = Math.round(a > 1 ? L / a : L), h = Math.round(a > 1 ? L : L * a), hit = e.hit > 0;
  const sp = outl(`m:${E.img}:${E.dark ? 1 : 0}:${hit ? 1 : 0}:${w}`, w, h, (x, w2, h2) => { x.drawImage(E.dark ? darkOf(im) : im, 0, 0, w2, h2); if (hit) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(255,255,255,.78)'; x.fillRect(0, 0, w2, h2); } });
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
function draw(t) {
  const M = SV_CFG.map;
  R.cx = R.x; R.cy = R.y - .6;
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  // 바닥 (반복 풀밭) + 맵 바깥
  g.fillStyle = '#34592d'; g.fillRect(0, 0, W, H);
  const k = TS / 48, pat = grassPat();
  g.save(); const ox = sx(0), oy = sy(0); g.beginPath(); g.rect(Math.max(0, ox), Math.max(0, oy), Math.min(W, sx(M)) - Math.max(0, ox), Math.min(H, sy(M)) - Math.max(0, oy)); g.clip();
  g.translate(ox, oy); g.scale(k, k); g.fillStyle = pat; g.fillRect(-ox / k, -oy / k, W / k, H / k); g.restore();
  g.strokeStyle = 'rgba(30,55,25,.7)'; g.lineWidth = 6; g.strokeRect(sx(0), sy(0), M * TS, M * TS);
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
  // 보스 예고 (빨갛게 깜빡 + 어두운 테두리)
  const b = R.boss;
  if (b?.pat && b.pat.t < b.pat.warn) {
    const p = b.pat, q = p.t / p.warn, pulse = .5 + .5 * Math.sin(t * 18); g.save(); g.translate(sx(b.x), sy(b.y)); g.rotate(p.a);
    g.fillStyle = `rgba(235,30,30,${.2 + q * .25 + pulse * .1})`; g.strokeStyle = '#3a0505'; g.lineWidth = 5;
    const shape = () => { g.beginPath(); if (p.k === 'charge') g.rect(0, -b.r * TS, p.len * TS, b.r * 2 * TS); else { g.moveTo(0, 0); g.arc(0, 0, p.r * TS, -p.w, p.w); g.closePath(); } };
    shape(); g.fill(); g.stroke(); g.strokeStyle = '#ff9a9a'; g.lineWidth = 2; shape(); g.stroke();
    g.fillStyle = `rgba(255,60,60,${.35 + q * .4})`; if (p.k === 'charge') g.fillRect(0, -b.r * TS, p.len * TS * q, b.r * 2 * TS); else { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, p.r * TS * q, -p.w, p.w); g.closePath(); g.fill(); }
    g.restore();
  }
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
  // 적 · 나 · 보스 (아래쪽이 앞)
  const list = [];
  const vis = (x, y, m = 3) => Math.abs(x - R.cx) < W / TS / 2 + m && Math.abs(y - R.cy) < H / TS / 2 + m;
  for (const e of R.en) if (e.hp > 0 && vis(e.x, e.y)) list.push([e.y, () => { if (e.elite) eliteAura(e, t); if (e.E.ai === 'ranged' && e.st === 'warn') { g.save(); g.globalCompositeOperation = 'lighter'; glow(sx(e.x), sy(e.y) - TS * .6, TS * 1.8, '#ff4020', .8); g.restore(); g.globalAlpha = 1; } drawMon(e, t); if (e.elite) hpBar(e); }]);
  for (const o of R.obs.list) if (vis(o.x, o.y, 2)) list.push([o.y, () => drawObs(o)]);
  for (const p of R.pools) if (p.type === 'ring') drawRing(p, t);
  if (b && b.hp > 0) list.push([b.y, () => { if (b.hp < b.max / 2) { g.save(); g.globalCompositeOperation = 'lighter'; glow(sx(b.x), sy(b.y) - TS * 1.6, TS * 5, '#ff4020', .25 + .1 * Math.sin(t * 6)); g.restore(); g.globalAlpha = 1; } drawMon(b, t); }]);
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
      for (let i = 0; i < 7; i++) { const a1 = head - i * .36; g.globalAlpha = (1 - q) * (1 - i / 7); g.strokeStyle = i < 2 ? '#ffffff' : f.evo && i % 2 ? '#ffd040' : '#45c8ff'; g.lineWidth = TS * (.5 - i * .055); g.beginPath(); g.ellipse(X, cy, r, r * .7, 0, a1 - .38, a1); g.stroke(); }
      g.globalAlpha = (1 - q) * .8; g.strokeStyle = '#9fe8ff'; g.lineWidth = 3; g.beginPath(); g.ellipse(X, cy, r * (.7 + q * .55), r * (.7 + q * .55) * .7, 0, 0, 7); g.stroke();
      glow(X + Math.cos(head) * r, cy + Math.sin(head) * r * .7, TS * 1.8, '#5fd8ff', (1 - q));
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
.sv-hp b{position:absolute;inset:0;display:grid;place-items:center;font-size:12px;color:#fff;text-shadow:0 1px 2px #000}
.sv-time{margin-left:auto;background:rgba(0,0,0,.5);color:#fff;font-weight:800;font-size:15px;padding:3px 12px;border-radius:12px;font-variant-numeric:tabular-nums}
.sv-pause{pointer-events:auto;width:40px;height:34px;border-radius:10px;border:2px solid rgba(255,255,255,.85);background:rgba(0,0,0,.5);color:#fff;font-weight:900;cursor:pointer}
.sv-row2{display:flex;align-items:center;gap:8px;margin-top:6px}
.sv-lv{background:#3b6fd6;color:#fff;font-weight:800;font-size:12px;padding:2px 8px;border-radius:9px}
.sv-xp{flex:1;height:9px;background:rgba(0,0,0,.4);border-radius:5px;overflow:hidden}
.sv-xp i{display:block;height:100%;background:linear-gradient(90deg,#59c7ff,#7fe08a);transition:width .15s}
.sv-kill{background:rgba(0,0,0,.45);color:#fff;font-size:12px;font-weight:700;padding:2px 8px;border-radius:9px}
.sv-boss{display:flex;align-items:center;gap:8px;margin:8px auto 0;max-width:520px;background:rgba(40,0,0,.55);padding:5px 10px;border-radius:10px;color:#fff;font-size:12px}
.sv-boss[hidden]{display:none}
.sv-bhp{flex:1;height:10px;background:rgba(0,0,0,.5);border-radius:5px;overflow:hidden}.sv-bhp i{display:block;height:100%;background:linear-gradient(90deg,#ffb35a,#e8433a)}
.sv-slots{position:absolute;left:10px;bottom:max(10px,env(safe-area-inset-bottom));display:grid;gap:4px}
.sv-slots div{display:flex;gap:4px}
.sv-slots span{position:relative;width:30px;height:30px;border-radius:8px;background:rgba(255,255,255,.88);border:2px solid #3b6fd6;display:grid;place-items:center;font-size:16px}
.sv-slots span.p{border-color:#8a5bd0;width:24px;height:24px;font-size:13px}
.sv-slots span.e{background:rgba(0,0,0,.25);border-color:rgba(255,255,255,.35)}
.sv-slots b{position:absolute;right:-4px;bottom:-4px;background:#1f2a3a;color:#fff;font-size:9px;line-height:1;padding:2px 3px;border-radius:5px}
.sv-joy{position:absolute;width:92px;height:92px;margin:-46px 0 0 -46px;border-radius:50%;background:rgba(255,255,255,.18);border:2px solid rgba(255,255,255,.5);pointer-events:none}
.sv-joy[hidden]{display:none}
.sv-joy i{position:absolute;left:28px;top:28px;width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,.8)}
.sv-layer{position:absolute;inset:0;pointer-events:none}
.sv-layer>*{pointer-events:auto}
.sv-toast{position:absolute;left:50%;top:30%;transform:translateX(-50%);background:rgba(40,0,0,.78);color:#fff;font-weight:800;padding:10px 18px;border-radius:12px;pointer-events:none;animation:svPop .25s}
@keyframes svPop{from{transform:translate(-50%,10px);opacity:0}}
.sv-lobby{position:absolute;inset:0;display:grid;grid-template-rows:auto minmax(0,1fr) auto;background:#fbfcf7}
.sv-lh{display:flex;align-items:center;gap:10px;padding:max(14px,env(safe-area-inset-top)) 16px 12px;background:#3b6fd6;color:#fff}
.sv-lh b{display:block;font-size:19px}.sv-lh small{opacity:.85;font-size:12px}
.sv-x{margin-left:auto;border:0;border-radius:10px;padding:8px 14px;background:rgba(255,255,255,.2);color:#fff;font-weight:700;cursor:pointer;min-height:40px}
.sv-lbody{overflow:auto;padding:14px 16px;display:grid;gap:12px;align-content:start}
.sv-lbody h4{margin:0;font-size:14px}
.sv-chars{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.sv-ch{display:grid;justify-items:center;gap:3px;padding:10px 6px;border-radius:12px;border:2px solid #d6dbe3;background:#fff;cursor:pointer;min-height:44px;font:inherit;color:inherit}
.sv-ch.on{border-color:#3b6fd6;background:#eef3ff;box-shadow:0 0 0 2px rgba(59,111,214,.2)}
.sv-chi{font-size:26px}.sv-ch b{font-size:13px}.sv-ch small{font-size:11px;color:#5d6b7e;text-align:center}
.sv-info{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.sv-info>div,.sv-rec{background:#fff;border:1px solid #e1e5ec;border-radius:12px;padding:10px;display:grid;gap:2px}
.sv-info span,.sv-rec span{font-size:11px;color:#6b7686}.sv-info b{font-size:14px}.sv-info small{font-size:11px;color:#5d6b7e}
.sv-rec b{font-size:13px}
.sv-short{font-size:13px;display:flex;gap:6px;align-items:center}
.sv-tip{margin:0;font-size:12px;color:#5d6b7e;line-height:1.6}
.sv-lfoot{padding:10px 16px max(12px,env(safe-area-inset-bottom));border-top:1px solid #e6e9ef;background:#fff}
.sv-go{width:100%;min-height:52px;border:0;border-radius:14px;background:#e8553a;color:#fff;font:800 17px "IBM Plex Sans KR",sans-serif;cursor:pointer;box-shadow:0 3px 0 #b8402b}
.sv-dim{position:absolute;inset:0;background:rgba(10,16,24,.62);display:grid;place-items:center;padding:12px}
.sv-lvbox{width:min(460px,100%);background:#fbfcf7;border-radius:16px;padding:16px;display:grid;gap:12px;box-shadow:0 10px 40px rgba(0,0,0,.4);max-height:100%;overflow:auto}
.sv-lvbox h3{margin:0;font-size:19px;text-align:center}.sv-lvbox h3 small{font-size:12px;color:#6b7686;font-weight:600}
.sv-cards{display:grid;gap:8px}
.sv-card{display:grid;grid-template-columns:44px minmax(0,1fr) auto;align-items:center;gap:10px;text-align:left;padding:10px 12px;border-radius:12px;border:2px solid #d6dbe3;background:#fff;cursor:pointer;font:inherit;color:inherit;min-height:60px}
.sv-card:hover,.sv-card:focus-visible{border-color:#3b6fd6;background:#f2f6ff}
.sv-card.new{border-color:#f0b43a;background:#fffaf0}
.sv-ci{font-size:28px;text-align:center}
.sv-card b{font-size:14px;display:block}.sv-card small{font-size:12px;color:#5d6b7e}
.sv-card em{font-style:normal;font-size:11px;color:#9aa4b2;border:1px solid #d6dbe3;border-radius:6px;padding:1px 6px}
@media (pointer:coarse){.sv-card em{display:none}}
.sv-lvtag{font-size:11px;font-weight:700;color:#3b6fd6;background:#eef3ff;border-radius:6px;padding:1px 6px;margin-left:4px}
.sv-card.new .sv-lvtag{color:#b5760b;background:#fff1d0}.sv-card.pas .sv-lvtag{color:#7a4fc0;background:#f3ecff}
.sv-lvfoot{display:flex;gap:8px}
.sv-lvfoot button{flex:1;min-height:46px;border-radius:12px;border:2px solid #d6dbe3;background:#fff;font:700 14px "IBM Plex Sans KR",sans-serif;cursor:pointer;color:inherit}
.sv-lvfoot button.main{background:#3b6fd6;border-color:#3b6fd6;color:#fff}
.sv-lvfoot button:disabled{opacity:.45;cursor:default}
.sv-lvfoot small{font-size:11px;font-weight:500}
.sv-stat{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.sv-stat span{background:#fff;border:1px solid #e1e5ec;border-radius:10px;padding:7px 10px;font-size:12px;color:#5d6b7e;display:flex;justify-content:space-between;gap:6px}
.sv-stat b{color:#1f2a3a}.sv-stat.big span{font-size:13px}
.sv-res h3{font-size:24px}.sv-res.win h3{color:#c98a0b}.sv-res.lose h3{color:#b53a3a}
.sv-why{margin:0;text-align:center;color:#5d6b7e;font-size:13px}
.sv-dmg summary{cursor:pointer;font-size:13px;font-weight:700}
.sv-dmg table{width:100%;border-collapse:collapse;font-size:12px;margin-top:6px}.sv-dmg td,.sv-dmg th{padding:4px 6px;border-bottom:1px solid #eef0f4;text-align:right}.sv-dmg td:first-child,.sv-dmg th:first-child{text-align:left}
.sv-note{margin:0;font-size:11px;color:#8a94a3;text-align:center}
.sv-evo{display:block;font-style:normal;font-size:11px;color:#8a5bd0;margin-top:2px}
.sv-card.evo{border-color:#c060ff;background:linear-gradient(135deg,#fff6ff,#f3f0ff)}
.sv-evobig{display:grid;justify-items:center;gap:4px;text-align:center;padding:10px;border-radius:14px;background:radial-gradient(circle at 50% 30%,#fff3c0,#f6eaff);border:2px solid #c060ff}
.sv-evobig span{font-size:46px}.sv-evobig b{font-size:18px}.sv-evobig small{font-size:12px;color:#5d6b7e}
.sv-slots span.evo{border-color:#ffb020;background:linear-gradient(#fff6d0,#ffe08a)}
.sv-slots span.evo b{background:#c07a00}
`;
  document.head.append(st);
}
// 시험용 (node 시뮬레이션에서 한 판을 끝까지 돌려 봄)
export const _svTest = { step, choose, startRun, finish, stats, draw, fxTick, layer: () => $('#svLayer'), evoReady, get R() { return R; } };
