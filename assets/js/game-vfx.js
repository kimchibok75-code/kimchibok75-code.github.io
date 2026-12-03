// 치복 온라인 스킬 이펙트 (2026-11-21, 사용자 요청: 모든 스킬 이펙트를 더 화려하고 진짜 게임 이펙트처럼)
// 사냥터·레이드가 같이 씀. 위치는 월드 좌표 → 각 장면의 카메라 변환 안에서 vfxDraw(ctx)
// 빛은 미리 그려 둔 부드러운 빛 점(glow)을 'lighter'(더하기)로 겹쳐 그림 → 화려하지만 가벼움 (shadowBlur·filter 안 씀)
// vfxCast(스킬 id, {x, y: 발, tx, ty: 목표, dir}) : 쓰는 순간 / vfxHit(스킬 id, {x, y: 손, tx, ty, i: 몇 번째 타격, px, py: 앞 목표}) : 맞는 순간
const PHONE = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
let MAXP = PHONE ? 240 : 520, MAXS = PHONE ? 50 : 110;
export function vfxLevel(k) { MAXP = Math.round((PHONE ? 240 : 520) * k); MAXS = Math.round((PHONE ? 50 : 110) * k); }   // 2026-11-22 그래픽 설정 (1 = 높음, .6 보통, .3 낮음)
const P = [], S = [], Q = [], DK = [];   // P = 알갱이, S = 모양(고리·줄기·번개·마법진…), Q = 시간 예약, DK = 어두운 연기 (더하기 말고 보통으로 그림)
let last = 0, T0 = 0;
const rnd = (a, b) => a + Math.random() * (b - a);
const GL = new Map();
function glow(c) {   // 가운데가 하얗고 바깥으로 그 색 → 투명. 색마다 한 번만 만듦
  let g = GL.get(c); if (g) return g;
  g = document.createElement('canvas'); g.width = g.height = 64; const x = g.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.22, c); r.addColorStop(.55, c + '55'); r.addColorStop(1, c + '00'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); GL.set(c, g); return g;
}
const GLG = new Map();
function glowG(c, mid = '#d8ffb4') {   // 가운데가 하얗지 않고 밝은 연두인 빛 점 (와일드헌터) · 2026-12-03 래피드슈터는 하늘색 가운데
  let g = GLG.get(c + mid); if (g) return g;
  g = document.createElement('canvas'); g.width = g.height = 64; const x = g.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, mid); r.addColorStop(.22, c); r.addColorStop(.55, c + '55'); r.addColorStop(1, c + '00'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); GLG.set(c + mid, g); return g;
}
const SF = new Map();
function soft(c) {   // 가운데가 하얗지 않은 부드러운 점 (연기·안개용)
  let g = SF.get(c); if (g) return g;
  g = document.createElement('canvas'); g.width = g.height = 64; const x = g.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, c); r.addColorStop(.5, c + '88'); r.addColorStop(1, c + '00'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); SF.set(c, g); return g;
}
const smoke = o => { if (DK.length < (PHONE ? 40 : 90)) DK.push({ t: 0, life: 1.4, vx: 0, vy: -30, g: 0, drag: 1.2, s: 18, c: '#3a302c', a: .45, ...o }); };
// 2026-11-23 사용자: 팔라딘으로 전직하면 모든 스킬 이펙트가 빛노란색 (전직의 특징) → vfxTint(1)인 동안 새로 만드는 빛의 색을 밝기에 맞춰 빛노란 색으로 바꿈
// 2026-11-23 워록도: 모든 스킬 이펙트 보라색 → vfxTint('lite' 빛노랑 | 'purple' 보라 | '' 원래 색). 예전처럼 true면 빛노랑
let TINT = '';
export function vfxTint(on) { TINT = on === true || on === 1 ? 'lite' : on || ''; }
const PAL_T = { lite: ['#fff4c8', '#ffe79a', '#ffd968', '#f5c44a', '#e3a93a'], purple: ['#9a6ae0', '#7440c4', '#5a2a9e', '#3d1873', '#24103f'], green: ['#c4ff9a', '#9cf06a', '#6fd544', '#4caf2f', '#2f7d1f'], sky: ['#a6e0ff', '#74cbff', '#42b0f5', '#2690e0', '#1a6cba'] }, LM = new Map();   // green = 2026-11-23 와일드헌터 · 2026-11-23 사용자: 하얗기만 하면 빛 같지 않음 → 노란색을 섞음
export function lite(c, mode = 'lite') {
  if (!c || typeof c !== 'string' || c[0] !== '#' || !PAL_T[mode]) return c;
  const key = mode + c; let r = LM.get(key); if (r) return r;
  const h = c.length === 4 ? c.slice(1).split('').map(x => x + x).join('') : c.slice(1, 7), v = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255), L = .3 * v[0] + .59 * v[1] + .11 * v[2];
  r = PAL_T[mode][Math.max(0, Math.min(4, Math.round((1 - L) * 5.5 - .5)))]; LM.set(key, r); return r;
}
// 2026-11-23 사용자: 워록은 '보라 다크다크' → 보라일 때는 dk 표시: 빛(더하기) 대신 보통 섞기, 흰 심 없는 부드러운 점, 흰 줄은 어두운 보라로
const tint = o => (TINT ? { ...o, c: lite(o.c, TINT), tc: o.tc && lite(o.tc, TINT), dk: TINT === 'purple' ? 1 : 0, gm: TINT === 'green' ? 1 : TINT === 'sky' ? 2 : 0 } : o);
let DKM = false, GRM = false; const DKW = '#2a1048', GRW = '#c8ff9a';   // GRM: 와일드헌터 초록 (2026-11-23 사용자: 하얀 심·하얀 줄도 초록 발광으로)
const SKC = '#8fd8ff', SKW = '#6cc6ff';   // 2026-12-03 래피드슈터: 하얀 심 대신 하늘색 (사용자: 하얀 빛에 가까움 → 더 하늘하늘)
const GW = c => (DKM ? soft(c) : GRM ? glowG(c, GRM === 2 ? SKC : undefined) : glow(c)), WHT = () => (DKM ? DKW : GRM === 2 ? SKW : GRM ? GRW : '#ffffff');
const part = o => { if (P.length < MAXP) P.push({ t: 0, life: .6, vx: 0, vy: 0, g: 0, drag: 2.2, s: 6, c: '#ffffff', ...tint(o) }); };
const shape = o => { if (S.length < MAXS) S.push({ t: 0, life: .5, ...tint(o) }); };
const later = (t, f) => Q.push({ t, f });
function burst(x, y, c, n, sp, o = {}) {
  if (PHONE) n = Math.ceil(n * .6);
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = sp * rnd(.3, 1); part({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .75, c, life: rnd(.3, .7), s: rnd(3, 8), ...o }); }
}
const ring = (x, y, c, r0, r1, life = .45, w = 8, sy = .55) => shape({ k: 'ring', x, y, c, r0, r1, life, w, sy });
const flash = (x, y, c, r, life = .25) => shape({ k: 'flash', x, y, c, r, life });
const streak = (x0, y0, x1, y1, c, w = 10, life = .3, grow = .25) => shape({ k: 'streak', x0, y0, x1, y1, c, w, life, grow });
const bolt = (x0, y0, x1, y1, c, life = .3, w = 5) => shape({ k: 'bolt', x0, y0, x1, y1, c, life, w, pts: null, rt: 0 });
const slash = (x, y, r, a, c, life = .28, span = 1.4, flip = 1) => shape({ k: 'slash', x, y, r, a, c, life, span, flip });
const circle = (x, y, r, c, life = .8, sy = .5) => shape({ k: 'circle', x, y, r, c, life, sy, rot: Math.random() * 6 });
const pillar = (x, y, w, h, c, life = .7) => shape({ k: 'pillar', x, y, w, h, c, life });
function crack(x, y, r, c, n = 8, life = 1) {
  const lines = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rnd(-.25, .25), L = r * rnd(.55, 1); let px = 0, py = 0; const pts = [[0, 0]]; for (let k = 1; k <= 5; k++) { const d = L * k / 5, b = a + rnd(-.35, .35); px = Math.cos(b) * d; py = Math.sin(b) * d * .5; pts.push([px, py]); } lines.push(pts); }
  shape({ k: 'crack', x, y, c, life, lines });
}
// 날아가는 것 (불덩이·얼음 창·화살·운석): 머리 빛 + 꼬리 알갱이, 도착하면 hit()
function proj(o) { shape({ k: 'proj', life: o.dur + .02, arc: 0, size: 14, trail: 2, tc: o.c, ...o }); }

// ───── 쓰는 순간 ─────
let FXON = true;   // 2026-11-23 설정 → 스킬 이펙트 끄기 (요정은 소환수라 그대로 보임)
export function vfxOn(on) { FXON = !!on; if (!FXON) { P.length = 0; S.length = 0; Q.length = 0; DK.length = 0; } }
export function vfxCast(id, o) {
  if (!FXON) return;
  const { x, y } = o, tx = o.tx ?? x, ty = o.ty ?? y - 22, hy = y - 24;
  switch (id) {
    case 's_bash': {   // 돌진 베기: 지나간 길에 빛 줄기 + 먼지
      streak(x, hy, tx, ty, '#ffe08a', 16, .32, .15); streak(x, hy, tx, ty, '#ffffff', 5, .22, .15);
      for (let k = 0; k < 8; k++) { const f = k / 8; part({ x: x + (tx - x) * f, y: y + (ty + 22 - y) * f, vx: rnd(-40, 40), vy: rnd(-60, -10), c: '#e8d7b0', s: rnd(5, 9), life: rnd(.3, .5) }); }
      break;
    }
    case 's_whirl':   // 회오리 베기: 몸 둘레를 도는 빛 고리 3개 + 바람
      shape({ k: 'spin', x, y: y - 16, r: 62, c: '#ffe7a0', n: 3, life: .55, sp: 16 }); ring(x, y - 4, '#fff3c4', 20, 90, .5, 7);
      for (let k = 0; k < 18; k++) { const a = Math.random() * 6.283, r = rnd(30, 70); part({ x: x + Math.cos(a) * r, y: y - 16 + Math.sin(a) * r * .55, vx: -Math.sin(a) * 260, vy: Math.cos(a) * 140, c: '#fff8dc', s: rnd(3, 6), life: rnd(.25, .45), drag: 4 }); }
      break;
    case 's_guard':   // 철벽 방패: 금빛 육각 방패 + 빛 기둥
      shape({ k: 'hex', x, y: y - 26, r: 44, c: '#ffd35a', life: .7 }); pillar(x, y, 60, 150, '#ffd35a', .55); ring(x, y, '#ffe9a0', 18, 70, .45, 6); flash(x, y - 26, '#ffe9a0', 70, .3);
      break;
    case 's_roar':   // 전투 함성: 붉은 충격파 세 겹 + 솟구치는 불꽃
      for (let k = 0; k < 3; k++) later(k * .12, () => ring(x, y - 10, k ? '#ff7a3a' : '#ffd0a0', 20, 150 + k * 30, .5, 10 - k * 2));
      flash(x, y - 30, '#ff5a3a', 90, .35);
      for (let k = 0; k < 26; k++) part({ x: x + rnd(-26, 26), y: y - rnd(0, 20), vx: rnd(-50, 50), vy: rnd(-320, -140), g: 260, c: k % 3 ? '#ff6a3a' : '#ffd35a', s: rnd(4, 8), life: rnd(.45, .8), drag: 1.5 });
      break;
    case 's_will': {   // 검기 날리기: 손에서 시작하는 큰 초승달 + 날아가는 길을 따라 빛 가루
      const a = Math.atan2(ty - hy, tx - x); slash(x + Math.cos(a) * 20, hy + Math.sin(a) * 20, 46, a, '#fff3c4', .3, 1.5);
      shape({ k: 'emit', x0: x, y0: hy, a, sp: o.sp || 900, life: o.life || .5, c: '#ffe8a0' }); flash(x, hy, '#fff3c4', 60, .25);
      break;
    }
    case 'b_roll':   // 뒤로 구르기: 먼지 + 잔상 줄기
      for (let k = 0; k < 16; k++) part({ x: x + rnd(-20, 20), y: y - rnd(0, 8), vx: rnd(-150, 150), vy: rnd(-90, -10), g: 200, c: '#d9d2c4', s: rnd(5, 10), life: rnd(.35, .6) });
      streak(x - (o.dir || 1) * 50, y - 20, x, y - 20, '#e7eef5', 14, .3, 0);
      break;
    case 'b_eye':   // 매의 눈: 목표에 금빛 조준선 + 머리에 번쩍
      shape({ k: 'reticle', x: tx, y: ty, r: 30, c: '#ffd35a', life: .8 }); flash(x, y - 48, '#ffe28a', 50, .35);
      for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283; part({ x: x + Math.cos(a) * 40, y: y - 40 + Math.sin(a) * 40, vx: -Math.cos(a) * 120, vy: -Math.sin(a) * 120, c: '#ffe28a', s: 4, life: .35, drag: 0 }); }
      break;
    case 'b_pierce':   // 관통 화살: 활에 빛이 모임
      for (let k = 0; k < 16; k++) { const a = Math.random() * 6.283, r = rnd(30, 60); part({ x: x + Math.cos(a) * r, y: hy + Math.sin(a) * r, vx: -Math.cos(a) * r * 4, vy: -Math.sin(a) * r * 4, c: '#9fe8ff', s: rnd(3, 6), life: .25, drag: 0 }); }
      flash(x, hy, '#bff0ff', 50, .3);
      break;
    case 'b_rain':   // 화살비: 목표 위 하늘에 파란 마법진
      circle(tx, ty - 120, 70, '#7fd0ff', 1.1, .35); flash(tx, ty - 120, '#9fdcff', 80, .4);
      break;
    case 'm_fire': case 'm_ice': case 'm_bolt':   // 마법사 공통: 발밑 마법진
      circle(x, y, 34, { m_fire: '#ff8a3a', m_ice: '#8fe0ff', m_bolt: '#c9a8ff' }[id], .55);
      break;
    case 'm_shield':   // 마법 보호막: 발밑 큰 마법진 + 파란 육각 방패 + 떠오르는 빛
      circle(x, y, 50, '#7fc8ff', .9); shape({ k: 'hex', x, y: y - 26, r: 46, c: '#7fc8ff', life: .8 }); flash(x, y - 26, '#bfe4ff', 70, .3);
      for (let k = 0; k < 14; k++) part({ x: x + rnd(-40, 40), y: y - rnd(0, 10), vx: 0, vy: rnd(-120, -50), c: '#bfe4ff', s: rnd(3, 6), life: rnd(.5, .9), drag: .5 });
      break;
    case 'm_heal':   // 2026-11-22 요정 소환: 발밑 분홍 마법진 + 빛 기둥에서 요정이 톡 튀어나옴 (요정 자체는 fairyStart)
      circle(x, y, 44, '#ff9fe0', .8); pillar(x, y, 46, 150, '#ffc6f0', .5); flash(x, y - 40, '#ffd6f6', 60, .35); ring(x, y, '#ffb8ec', 14, 70, .5, 5);
      for (let k = 0; k < 22; k++) { const a = Math.random() * 6.283; part({ x: x + Math.cos(a) * 18, y: y - 40 + Math.sin(a) * 12, vx: Math.cos(a) * rnd(60, 160), vy: Math.sin(a) * rnd(40, 120) - 40, c: k % 3 ? '#ffb8ec' : '#fff2a8', s: rnd(2.5, 5), life: rnd(.4, .8), drag: 2 }); }
      break;
    case 'm_meteor': {   // 메테오: 목표 바닥에 붉은 마법진 → 왼쪽 위에서 운석이 불꼬리를 끌며 떨어짐 (맞는 순간 vfxHit에서 폭발)
      circle(tx, ty + 18, 70, '#ff7a3a', .95); circle(tx, ty + 18, 44, '#ffd35a', .95);
      proj({ x0: tx - 190, y0: ty - 420, x1: tx, y1: ty, dur: o.dur ?? .35, c: '#ff8a3a', size: 34, trail: 5, tc: '#ffb35a', fire: 1 });
      break;
    }
  }
}

// ───── 맞는 순간 ─────
// ───── 2026-11-24 ⭐ 전직 Lv.120 강화 스킬 전용 이펙트 (예전 스킬보다 약 3배 화려하게) ─────
// vfxUp('spin', {x, y, r}) 회전 베기 · ('spinHit', {tx, ty}) 회전 베기에 맞은 몬스터 · ('arrowShot', {x, y}) 강화 화살 쏠 때 · ('arrowHit', {tx, ty}) 맞을 때
// ('boomCast', {x, y, hx, hy}) 폭발 불덩이 던질 때 · ('boom', {tx, ty, r}) 폭발 (r = 실제 피해 범위와 같은 크기)
export function vfxUp(k, o) {
  if (!FXON) return;
  const ang = n => Array.from({ length: n }, (_, i) => i / n * 6.283);
  if (k === 'spin') {
    const { x, y, r } = o, cy = y - 16;
    shape({ k: 'spin', x, y: cy, r: r * .92, c: '#ffe7a0', n: 5, life: .7, sp: 22 }); later(.1, () => shape({ k: 'spin', x, y: cy, r: r * .7, c: '#ffffff', n: 3, life: .55, sp: -26 }));
    flash(x, cy, '#fff3c4', r * .9, .3); ring(x, y - 4, '#fff3c4', 20, r * 1.15, .6, 12); later(.08, () => ring(x, y - 4, '#ffd35a', 10, r * 1.3, .6, 8)); later(.18, () => ring(x, y - 4, '#ffffff', 10, r * 1.45, .5, 4));
    crack(x, y + 10, r * .8, '#ffcf8a', 10, 1);
    for (const a of ang(8)) slash(x + Math.cos(a) * r * .62, cy + Math.sin(a) * r * .36, 36, a + 1.57, '#fff3c4', .32, 1.6, 1);
    for (let n = 0; n < 48; n++) { const a = Math.random() * 6.283, rr = r * (.5 + Math.random() * .6); part({ x: x + Math.cos(a) * rr, y: cy + Math.sin(a) * rr * .55, vx: -Math.sin(a) * 420, vy: Math.cos(a) * 220, c: n % 3 ? '#fff8dc' : '#ffd35a', s: rnd(3, 7), life: rnd(.3, .6), drag: 3.5 }); }
    for (let n = 0; n < 16; n++) part({ x: x + rnd(-r * .6, r * .6), y: y + 6, vx: rnd(-200, 200), vy: rnd(-320, -120), g: 800, c: '#c9a06a', s: rnd(3, 6), life: rnd(.4, .7), drag: .5 });
    return;
  }
  if (k === 'spinHit') {
    const { tx, ty } = o; slash(tx, ty, 34, rnd(0, 6.28), '#fff3c4', .26, 1.5, 1); slash(tx, ty, 30, rnd(0, 6.28), '#ffd35a', .26, 1.4, -1);
    flash(tx, ty, '#fff3c4', 46, .2); burst(tx, ty, '#ffe8a0', 14, 280); ring(tx, ty, '#ffffff', 6, 40, .25, 4, 1); return;
  }
  if (k === 'arrowShot') {
    const { x, y } = o; flash(x, y, '#dff4ff', 34, .18); ring(x, y, '#bfe8ff', 4, 30, .25, 4, 1); burst(x, y, '#bfe8ff', 10, 200); return;
  }
  if (k === 'arrowHit') {
    const { tx, ty } = o; flash(tx, ty, '#dff4ff', 56, .22); ring(tx, ty, '#bfe8ff', 6, 52, .3, 6, 1); later(.06, () => ring(tx, ty, '#ffffff', 4, 34, .22, 3, 1));
    burst(tx, ty, '#bfe8ff', 22, 320); burst(tx, ty, '#ffffff', 8, 180);
    for (const a of ang(4)) streak(tx, ty, tx + Math.cos(a + .4) * 40, ty + Math.sin(a + .4) * 40, '#dff4ff', 5, .2, .2); return;
  }
  if (k === 'boomCast') {
    const { x, y, hx, hy } = o; circle(x, y + 2, 46, '#ff9a3a', .7, .45); flash(hx, hy, '#ffb35a', 40, .2); burst(hx, hy, '#ffd34d', 12, 180); return;
  }
  if (k === 'boom') {
    const { tx, ty, r } = o;
    flash(tx, ty, '#ff9a3a', r * 1.3, .45); flash(tx, ty, '#ffffff', r * .55, .18);
    ring(tx, ty + 10, '#ffcf8a', 10, r, .55, 14); later(.07, () => ring(tx, ty + 10, '#ff7a3a', 10, r * .85, .5, 9)); later(.15, () => ring(tx, ty + 10, '#ffe08a', 6, r * 1.1, .45, 4));
    crack(tx, ty + 14, r * .75, '#ff8a3a', 9, 1.1); pillar(tx, ty + 10, 46, 170, '#ff8a3a', .5);
    burst(tx, ty, '#ff8a3a', 46, 460, { g: -40 }); burst(tx, ty, '#ffe08a', 24, 300);
    for (let n = 0; n < 18; n++) part({ x: tx + rnd(-20, 20), y: ty, vx: rnd(-300, 300), vy: rnd(-480, -180), g: 900, c: '#a07850', s: rnd(4, 8), life: rnd(.5, .9), drag: .3 });
    for (let n = 0; n < 14; n++) part({ x: tx + rnd(-r * .5, r * .5), y: ty + rnd(-10, 10), vx: rnd(-40, 40), vy: rnd(-140, -60), c: '#ff6a2a', s: rnd(12, 20), life: rnd(.45, .7), drag: 1, grow: 1 });
    for (let n = 0; n < 18; n++) later(rnd(.1, .7), () => part({ x: tx + rnd(-r * .6, r * .6), y: ty + rnd(-10, 20), vx: rnd(-20, 20), vy: rnd(-80, -30), c: '#ffb35a', s: rnd(3, 5), life: rnd(.6, 1), drag: .2 }));
    return;
  }
}
export function vfxHit(id, o) {
  if (!FXON) return;
  const { x, y, tx, ty } = o, i = o.i || 0, a = Math.atan2(ty - y, tx - x), d = Math.hypot(tx - x, ty - y), dur = o.dur ?? Math.min(.35, d / 620);
  const sparks = (c, n = 14, sp = 260) => burst(tx, ty, c, n, sp);
  switch (id) {
    case 's_bash':   // X자 두 번 베기 + 번쩍
      slash(tx, ty, 34, -.8, '#fff3c4', .25, 1.2); later(.05, () => slash(tx, ty, 34, .8 + Math.PI, '#ffd35a', .25, 1.2, -1));
      flash(tx, ty, '#ffe08a', 70, .22); ring(tx, ty + 14, '#fff3c4', 10, 60, .35, 6); sparks('#ffe9a0', 18, 320);
      break;
    case 's_whirl': slash(tx, ty, 30, rnd(0, 6.28), i % 2 ? '#ffd35a' : '#fff3c4', .22, 1.3, i % 2 ? -1 : 1); sparks('#fff3c4', 8, 220); flash(tx, ty, '#fff3c4', 40, .15); break;
    case 's_quake':   // 대지 가르기: 갈라지는 땅(빛나는 금) + 튀는 돌 + 큰 먼지 고리
      if (i) break;
      crack(tx, ty + 18, 120, '#ffae4a', 9, 1.1); flash(tx, ty + 10, '#ff9a3a', 110, .35); ring(tx, ty + 18, '#ffcf8a', 20, 160, .6, 12); ring(tx, ty + 18, '#ffffff', 10, 90, .35, 5);
      for (let k = 0; k < 26; k++) part({ x: tx + rnd(-30, 30), y: ty + 14, vx: rnd(-220, 220), vy: rnd(-420, -160), g: 900, c: k % 2 ? '#c9a06a' : '#ffb35a', s: rnd(4, 9), life: rnd(.5, .9), drag: .4 });
      break;
    case 's_will': slash(tx, ty, 30, a, '#fff3c4', .22, 1.2); sparks('#ffe8a0', 12, 260); flash(tx, ty, '#fff3c4', 50, .18); break;
    case 'b_multi':   // 빛 화살 + 맞으면 하늘색 불꽃
      proj({ x0: x, y0: y, x1: tx, y1: ty, dur, c: '#bfe8ff', size: 10, trail: 2, tc: '#9fdcff', streak: 1, hit: () => { sparks('#bfe8ff', 10, 240); ring(tx, ty, '#dff4ff', 6, 34, .25, 4, 1); } });
      break;
    case 'b_poison':   // 초록 화살 → 독구름이 퍼지고 거품이 올라옴
      proj({ x0: x, y0: y, x1: tx, y1: ty, dur, c: '#9be86a', size: 11, trail: 2, tc: '#7ed957', streak: 1, hit: () => {
        for (let k = 0; k < 7; k++) part({ x: tx + rnd(-20, 20), y: ty + rnd(-10, 10), vx: rnd(-40, 40), vy: rnd(-30, 10), c: '#6fd34a', s: rnd(18, 30), life: rnd(.8, 1.3), drag: 1.5, grow: 1 });
        for (let k = 0; k < 12; k++) part({ x: tx + rnd(-22, 22), y: ty + rnd(-6, 12), vx: rnd(-10, 10), vy: rnd(-90, -30), c: '#c8ff9a', s: rnd(3, 5), life: rnd(.6, 1), drag: .3 });
        flash(tx, ty, '#9be86a', 60, .25); } });
      break;
    case 'b_pierce': {   // 관통 화살: 목표를 뚫고 지나가는 굵은 빛줄기 + 충격 고리 + 나선 빛
      const ex = x + Math.cos(a) * (d + 160), ey = y + Math.sin(a) * (d + 160);
      streak(x, y, ex, ey, '#7fd8ff', 22, .4, .12); streak(x, y, ex, ey, '#ffffff', 7, .3, .12);
      later(.05, () => { ring(tx, ty, '#bff0ff', 8, 70, .4, 8, 1); flash(tx, ty, '#bff0ff', 90, .25); sparks('#bff0ff', 20, 340); });
      for (let k = 0; k < 18; k++) { const f = k / 18, px = x + (ex - x) * f, py = y + (ey - y) * f, n = Math.sin(f * 18) * 10; part({ x: px - Math.sin(a) * n, y: py + Math.cos(a) * n, vx: 0, vy: 0, c: '#9fe8ff', s: rnd(3, 5), life: rnd(.25, .45) }); }
      break;
    }
    case 'b_rain':   // 하늘에서 빛 화살 세 줄기씩 쏟아짐
      for (let k = 0; k < 3; k++) later(k * .04, () => { const ox = rnd(-36, 36); proj({ x0: tx + ox + 40, y0: ty - 260, x1: tx + ox, y1: ty + rnd(-6, 10), dur: .16, c: '#a8e0ff', size: 8, trail: 1, tc: '#7fd0ff', streak: 1, hit: () => { burst(tx + ox, ty, '#bfe8ff', 6, 160); ring(tx + ox, ty + 12, '#dff4ff', 4, 22, .25, 3); } }); });
      break;
    case 'm_fire':   // 불덩이: 불꼬리를 끄는 불덩이 → 폭발
      proj({ x0: x, y0: y, x1: tx, y1: ty, dur, c: '#ff8a3a', size: 20, trail: 3, tc: '#ffb35a', fire: 1, hit: () => {
        flash(tx, ty, '#ff7a2a', 90, .3); ring(tx, ty, '#ffcf8a', 10, 80, .4, 8, 1); burst(tx, ty, '#ff8a3a', 24, 300, { g: -60 }); burst(tx, ty, '#ffe08a', 12, 200);
        for (let k = 0; k < 8; k++) part({ x: tx + rnd(-16, 16), y: ty + rnd(-10, 10), vx: rnd(-30, 30), vy: rnd(-120, -60), c: '#ff6a2a', s: rnd(10, 16), life: rnd(.4, .6), drag: 1, grow: 1 }); } });
      break;
    case 'm_ice':   // 얼음 창: 빛나는 창 → 얼음 조각이 튀고 서리 고리 + 얼음 가시
      proj({ x0: x, y0: y, x1: tx, y1: ty, dur: Math.min(dur, .2), c: '#bff0ff', size: 12, trail: 2, tc: '#8fe0ff', streak: 1, hit: () => {
        flash(tx, ty, '#bff0ff', 80, .3); ring(tx, ty + 14, '#dff8ff', 10, 70, .5, 6); crack(tx, ty + 16, 50, '#9fe8ff', 7, .7);
        for (let k = 0; k < 18; k++) part({ x: tx, y: ty, vx: rnd(-260, 260), vy: rnd(-300, -40), g: 700, c: k % 2 ? '#dff8ff' : '#8fe0ff', s: rnd(3, 6), life: rnd(.4, .7), drag: .5, sq: 1 }); } });
      break;
    case 'm_bolt': {   // 번개 사슬: 굵은 번개 + 번쩍 + 튀는 전기
      const fx = i && o.px != null ? o.px : x, fy = i && o.px != null ? o.py : y;
      bolt(fx, fy, tx, ty, '#c9a8ff', .3, 7); bolt(fx, fy, tx, ty, '#ffffff', .2, 2.5); flash(tx, ty, '#d8c4ff', 70, .2); sparks('#e6d8ff', 10, 300);
      break;
    }
    case 'm_meteor':   // 운석이 떨어진 순간: 큰 폭발 + 충격파 두 겹 + 돌 파편 + 남는 불씨
      if (i) break;
      flash(tx, ty, '#ff9a3a', 170, .45); flash(tx, ty, '#ffffff', 80, .18); ring(tx, ty + 16, '#ffcf8a', 20, 200, .6, 14); later(.08, () => ring(tx, ty + 16, '#ff7a3a', 10, 140, .5, 8));
      crack(tx, ty + 18, 110, '#ff8a3a', 10, 1.2); burst(tx, ty, '#ff8a3a', 40, 420, { g: -40 }); burst(tx, ty, '#ffe08a', 20, 260);
      for (let k = 0; k < 18; k++) part({ x: tx + rnd(-20, 20), y: ty, vx: rnd(-260, 260), vy: rnd(-460, -180), g: 900, c: '#a07850', s: rnd(4, 8), life: rnd(.5, .9), drag: .3 });
      for (let k = 0; k < 16; k++) later(rnd(.1, .6), () => part({ x: tx + rnd(-60, 60), y: ty + rnd(-10, 20), vx: rnd(-20, 20), vy: rnd(-70, -30), c: '#ffb35a', s: rnd(3, 5), life: rnd(.6, 1), drag: .2 }));
      break;
  }
}

// 2026-11-23 워록 요정: 빛 없이 어두운 보라 구체 + 보라 날개, 쏘는 구슬도 어두운 보라 (보통 섞기)
function fairyDrawDark(g, dt) {
  g.save(); g.globalCompositeOperation = 'source-over';
  for (let i = FY.shots.length - 1; i >= 0; i--) {
    const s = FY.shots[i]; s.t += dt; const k = Math.min(1, s.t / s.dur), x = s.x0 + (s.tx - s.x0) * k, y = s.y0 + (s.ty - s.y0) * k - Math.sin(k * Math.PI) * 16;
    g.globalAlpha = .6; g.drawImage(soft('#3d1873'), x - 11, y - 11, 22, 22); g.globalAlpha = 1; g.fillStyle = '#5a2a9e'; g.beginPath(); g.arc(x, y, 3.6, 0, 6.283); g.fill(); g.fillStyle = '#1a0830'; g.beginPath(); g.arc(x, y, 1.8, 0, 6.283); g.fill();
    if (Math.random() < .6) part({ x, y, vx: rnd(-20, 20), vy: rnd(-20, 20), c: '#5a2a9e', s: rnd(1.5, 3), life: .25, drag: 3, dk: 1 });
    if (k >= 1) { FY.shots.splice(i, 1); burst(s.tx, s.ty, '#5a2a9e', 6, 120, { life: .35, dk: 1 }); s.hit && s.hit(); }
  }
  if (FY.on) { const x = FY.x, y = FY.y, fl = Math.sin(performance.now() / 1000 * 38), end = Math.min(1, FY.t * 2);
    g.globalAlpha = .5 * end; g.drawImage(soft('#24103f'), x - 22, y - 22, 44, 44);
    g.translate(x, y); g.globalAlpha = .9 * end;
    for (const sd of [-1, 1]) { g.save(); g.scale(sd * (.55 + .45 * Math.abs(fl)), 1); g.fillStyle = 'rgba(90,42,158,.85)'; g.beginPath(); g.ellipse(8, -5.5, 9, 5, -.55, 0, 6.283); g.fill(); g.fillStyle = 'rgba(61,24,115,.9)'; g.beginPath(); g.ellipse(6.5, 3.5, 5.6, 3.2, .45, 0, 6.283); g.fill(); g.restore(); }
    g.fillStyle = '#5a2a9e'; g.beginPath(); g.arc(0, 0, 5.2, 0, 6.283); g.fill(); g.fillStyle = '#24103f'; g.beginPath(); g.arc(.4, .4, 3, 0, 6.283); g.fill(); }
  g.restore();
}
// ───── 2026-11-22 요정 소환 (마법사): 작은 빛 구체 + 요정 날개가 내 둘레를 빙글빙글 날며 목표에 빛 구슬을 쏨 ─────
// fairyStart(초) · fairyFollow(x, y 발) 매 장면 · fairyShot(tx, ty, 맞을 때) · 그리기는 vfxDraw가 같이 함
const FY = { on: 0, t: 0, a: 0, x: 0, y: 0, px: 0, py: 0, ready: 0, shots: [] };
export function fairyStart(dur) { if (!FY.on) { FY.a = Math.random() * 6.283; FY.ready = 0; } FY.on = 1; FY.t = dur; FY.dk = TINT === 'purple'; }   // 2026-11-23 워록이면 어두운 보라 요정
export const fairyActive = () => !!FY.on;
export function fairyFollow(x, y) { FY.px = x; FY.py = y; }
export function fairyShot(tx, ty, hit) {
  if (!FY.on) return;
  FY.shots.push({ x0: FY.x, y0: FY.y, tx, ty, t: 0, dur: Math.min(.32, Math.hypot(tx - FY.x, ty - FY.y) / 700 + .08), hit });
  flash(FY.x, FY.y, '#ffd6f6', 22, .15);
}
function fairyStep(dt) {
  if (FY.on) { FY.t -= dt; if (FY.t <= 0) { FY.on = 0; burst(FY.x, FY.y, '#ffb8ec', 14, 120, { life: .5 }); flash(FY.x, FY.y, '#ffd6f6', 40, .3); } }
  if (!FY.on) return;
  FY.a += dt * 3.4;   // 몸 둘레를 빙글빙글
  const tx = FY.px + Math.cos(FY.a) * 34, ty = FY.py - 46 + Math.sin(FY.a) * 13 + Math.sin(FY.a * 2.7) * 5;
  if (!FY.ready) { FY.x = FY.px; FY.y = FY.py - 40; FY.ready = 1; }
  const k = 1 - Math.exp(-dt * 14); FY.x += (tx - FY.x) * k; FY.y += (ty - FY.y) * k;
  if (Math.random() < dt * 26) part({ x: FY.x + rnd(-3, 3), y: FY.y + rnd(-2, 4), vx: rnd(-14, 14), vy: rnd(8, 30), c: Math.random() < .3 ? '#fff2a8' : '#ffb8ec', s: rnd(1.6, 3.2), life: rnd(.35, .7), drag: 1.5 });
}
function fairyDraw(g, dt) {
  if (FY.dk) return fairyDrawDark(g, dt);
  for (let i = FY.shots.length - 1; i >= 0; i--) {   // 빛 구슬
    const s = FY.shots[i]; s.t += dt; const k = Math.min(1, s.t / s.dur), x = s.x0 + (s.tx - s.x0) * k, y = s.y0 + (s.ty - s.y0) * k - Math.sin(k * Math.PI) * 16;
    g.globalAlpha = .8; g.drawImage(glow('#ff6fd0'), x - 10, y - 10, 20, 20);
    g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#ff7fd6'; g.beginPath(); g.arc(x, y, 3.4, 0, 6.283); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - .8, y - .8, 1.4, 0, 6.283); g.fill(); g.restore();
    if (Math.random() < .6) part({ x, y, vx: rnd(-20, 20), vy: rnd(-20, 20), c: '#ffb8ec', s: rnd(1.5, 3), life: .25, drag: 3 });
    if (k >= 1) { FY.shots.splice(i, 1); burst(s.tx, s.ty, '#ffb8ec', 6, 120, { life: .35 }); flash(s.tx, s.ty, '#ffd6f6', 26, .15); s.hit && s.hit(); }
  }
  if (!FY.on) return;
  const x = FY.x, y = FY.y, fl = Math.sin(performance.now() / 1000 * 38), end = Math.min(1, FY.t * 2);   // 날개 파닥 · 사라지기 전 흐려짐
  g.globalAlpha = .45 * end; g.drawImage(glow('#ff6fd0'), x - 24, y - 24, 48, 48);   // 둘레 빛
  g.save(); g.globalCompositeOperation = 'source-over'; g.translate(x, y); g.globalAlpha = .9 * end;
  for (const sd of [-1, 1]) {   // 작은 요정 날개 (위 큰 날개 + 아래 작은 날개, 파닥이며 접혔다 펴짐)
    g.save(); g.scale(sd * (.55 + .45 * Math.abs(fl)), 1);
    g.fillStyle = 'rgba(200,236,255,.8)'; g.strokeStyle = '#ffffff'; g.lineWidth = 1.1;
    g.beginPath(); g.ellipse(8, -5.5, 9, 5, -.55, 0, 6.283); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,170,230,.85)'; g.beginPath(); g.ellipse(6.5, 3.5, 5.6, 3.2, .45, 0, 6.283); g.fill(); g.stroke();
    g.restore();
  }
  // 빛 구체 몸: 분홍 공 + 하얀 하이라이트 (더하기로 그리면 하얗게 날아가서 보통으로 칠함)
  g.fillStyle = '#ff7fd6'; g.beginPath(); g.arc(0, 0, 5.2, 0, 6.283); g.fill();
  g.fillStyle = '#ffd1f1'; g.beginPath(); g.arc(-.6, -.6, 3, 0, 6.283); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(-1.6, -1.8, 1.4, 0, 6.283); g.fill();
  g.restore();
  g.globalAlpha = .7 * end; g.drawImage(glow('#ff9fe0'), x - 11, y - 11, 22, 22);
  const r = performance.now() / 1000 * 5;   // 몸 둘레를 도는 작은 반짝이 두 개
  for (let k = 0; k < 2; k++) { const b = r + k * Math.PI; g.globalAlpha = .9 * end; g.drawImage(glow('#fff2a8'), x + Math.cos(b) * 12 - 3, y + Math.sin(b) * 5 - 3, 6, 6); }
}

// ───── 2026-11-22 화산·설원 사냥터 효과 (몬스터 기믹 · 맵 사건 · 내 상태) ─────
// vfxEnv(이름, {x, y, …}) : 월드 좌표. 단단한 그림(고드름·얼음 가시·용암 웅덩이)은 game.html이 그리고, 빛·알갱이·연기는 여기서
const FIRE = ['#fff2b0', '#ffd25a', '#ff9a2a', '#ff5a1a', '#d8301a'], ICE = ['#ffffff', '#dff6ff', '#a8e4ff', '#6cc8ff'];
const pick = a => a[Math.floor(Math.random() * a.length)];
export function vfxEnv(kind, o) {
  const { x, y } = o, r = o.r || 40;
  switch (kind) {
    case 'flame':   // 화염 숨결 (o.a 방향, o.L 길이, o.spr 퍼짐)
      shape({ k: 'cone', x, y, a: o.a, L: o.L, spr: o.spr || .45, life: o.life || .55 }); flash(x, y, '#ffb43a', 50, .3);
      break;
    case 'emberUp':   // 땅에서 올라오는 불티 (예고)
      part({ x: x + rnd(-r, r), y: y + rnd(-r, r) * .5, vx: rnd(-14, 14), vy: rnd(-90, -40), c: pick(FIRE.slice(1)), s: rnd(2.5, 4.5), life: rnd(.5, .9), drag: .6 });
      break;
    case 'frostUp':   // 바닥에서 피어오르는 냉기 (예고)
      part({ x: x + rnd(-r, r), y: y + rnd(-r, r) * .5, vx: rnd(-10, 10), vy: rnd(-50, -20), c: pick(ICE), s: rnd(2, 3.5), life: rnd(.5, .9), drag: .8 });
      break;
    case 'lavaSplash':   // 용암 덩이가 떨어진 자리
      flash(x, y - 6, '#ff8a2a', r * 1.6, .3); ring(x, y, '#ff7a2a', r * .3, r * 1.2, .4, 7);
      for (let i = 0; i < 18; i++) { const a = rnd(Math.PI * 1.05, Math.PI * 1.95), v = rnd(120, 300); part({ x, y: y - 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 900, c: pick(FIRE), s: rnd(3, 6), life: rnd(.4, .7), drag: .8 }); }
      for (let i = 0; i < 5; i++) smoke({ x: x + rnd(-r * .5, r * .5), y: y - rnd(0, 10), vx: rnd(-20, 20), vy: rnd(-70, -35), s: rnd(14, 22), life: rnd(1, 1.6) });
      break;
    case 'geyser': {   // 화산 분출: 빛 기둥 두 겹 + 솟구치는 용암 + 금 + 연기 + 늦게 떨어지는 불티
      flash(x, y - 30, '#ffb43a', r * 2.6, .45); flash(x, y - 80, '#fff2b0', r * 1.4, .3);
      pillar(x, y, r * 1.7, 260, '#ff6a1f', .75); pillar(x, y, r * .7, 300, '#fff2b0', .5);
      ring(x, y, '#ff8a2a', r * .3, r * 1.8, .55, 10); ring(x, y, '#ffd25a', r * .2, r * 1.2, .4, 5);
      crack(x, y, r * 1.5, '#ff7a2a', 9, 1.4);
      for (let i = 0; i < 46; i++) { const a = -Math.PI / 2 + rnd(-.45, .45), v = rnd(260, 620); part({ x: x + rnd(-r * .3, r * .3), y: y - 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 1100, c: pick(FIRE), s: rnd(3.5, 7.5), life: rnd(.7, 1.15), drag: .5 }); }
      for (let i = 0; i < 9; i++) smoke({ x: x + rnd(-r * .6, r * .6), y: y - rnd(10, 80), vx: rnd(-30, 30), vy: rnd(-110, -60), s: rnd(22, 34), life: rnd(1.4, 2.2), a: .5 });
      later(.35, () => { for (let i = 0; i < 16; i++) part({ x: x + rnd(-r * 1.4, r * 1.4), y: y - rnd(140, 260), vx: rnd(-20, 20), vy: rnd(20, 80), g: 260, c: pick(FIRE.slice(2)), s: rnd(2, 4), life: rnd(.6, 1), drag: .4 }); });
      break;
    }
    case 'pillarFire':   // 용암 기둥 하나 (대분화)
      pillar(x, y, r * 1.6, 170, '#ff5a1a', .55); pillar(x, y, r * .6, 190, '#fff2b0', .35); flash(x, y - 20, '#ff9a2a', r * 1.8, .3); crack(x, y, r * 1.1, '#ff7a2a', 6, .9);
      for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + rnd(-.5, .5), v = rnd(200, 420); part({ x, y: y - 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 1000, c: pick(FIRE), s: rnd(3, 6), life: rnd(.5, .8), drag: .6 }); }
      smoke({ x, y: y - 30, vy: -60, s: 22, life: 1.4 });
      break;
    case 'slamFire':   // 보스가 땅을 내려침 (화산)
      flash(x, y - 10, '#ff9a2a', r * 2, .4); ring(x, y, '#ff6a1f', r * .4, r * 2.4, .6, 12); ring(x, y, '#fff2b0', r * .3, r * 1.6, .45, 5); crack(x, y, r * 2.2, '#ff5a1a', 12, 1.3);
      for (let i = 0; i < 12; i++) smoke({ x: x + rnd(-r, r), y: y - rnd(0, 20), vx: rnd(-80, 80), vy: rnd(-60, -20), s: rnd(20, 30), life: rnd(1.2, 1.8) });
      break;
    case 'burn':   // 화상: 몸에서 작은 불꽃이 올라감 (매 장면 조금씩)
      part({ x: x + rnd(-11, 11), y: y - rnd(4, 34), vx: rnd(-12, 12), vy: rnd(-90, -50), c: pick(FIRE.slice(1)), s: rnd(3.5, 6), life: rnd(.3, .5), drag: 1, grow: true });
      if (Math.random() < .2) smoke({ x: x + rnd(-8, 8), y: y - 40, vy: -40, s: 9, life: .9, a: .3 });
      break;
    case 'burnHit':   // 화상 틱
      flash(x, y - 24, '#ff7a2a', 34, .22); for (let i = 0; i < 8; i++) part({ x: x + rnd(-10, 10), y: y - rnd(10, 30), vx: rnd(-60, 60), vy: rnd(-140, -60), c: pick(FIRE), s: rnd(3, 5), life: .4 });
      break;
    case 'tailTrail':
      part({ x: x + rnd(-6, 6), y: y - rnd(4, 18), vx: rnd(-20, 20), vy: rnd(-60, -20), c: pick(FIRE.slice(1)), s: rnd(4, 7), life: rnd(.25, .4), grow: true });
      break;
    case 'frost':   // 얼음 맞음: 차가운 빛 + 눈송이 + 얼음 조각
      flash(x, y - 20, '#9fe2ff', r * 1.5, .3); ring(x, y, '#7fd6ff', r * .3, r * 1.3, .42, 7, .55);
      for (let i = 0; i < 16; i++) { const a = Math.random() * 6.283, v = rnd(90, 260); part({ x, y: y - 18, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7, c: pick(ICE), s: rnd(2.5, 5), life: rnd(.4, .75), drag: 2.4 }); }
      for (let i = 0; i < (PHONE ? 4 : 8); i++) { const a = rnd(-Math.PI, 0), v = rnd(140, 300); shape({ k: 'shard', x, y: y - 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(0, 6), vr: rnd(-10, 10), w: rnd(5, 8), h: rnd(12, 20), c: '#9fe2ff', life: rnd(.45, .7) }); }
      smoke({ x, y: y - 10, vy: -20, s: 26, life: 1, c: '#e8f6ff', a: .35 });
      break;
    case 'freeze':   // 얼어붙음: 큰 결정 폭발
      flash(x, y - 24, '#dff6ff', 90, .4); ring(x, y - 4, '#a8e4ff', 10, 80, .5, 9); ring(x, y - 4, '#ffffff', 10, 55, .38, 4);
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; shape({ k: 'shard', x: x + Math.cos(a) * 6, y: y - 24 + Math.sin(a) * 6, vx: Math.cos(a) * 220, vy: Math.sin(a) * 160 - 120, r: a, vr: rnd(-6, 6), w: 7, h: 18, c: '#bfeeff', life: .6 }); }
      for (let i = 0; i < 4; i++) smoke({ x: x + rnd(-20, 20), y: y - rnd(0, 30), vy: -25, s: 24, life: 1.3, c: '#eef9ff', a: .4 });
      break;
    case 'shatter':   // 고드름·얼음 가시가 부서짐
      flash(x, y - 8, '#bfeeff', r * 1.2, .25); ring(x, y, '#9fe2ff', r * .2, r, .35, 5);
      for (let i = 0; i < (PHONE ? 5 : 9); i++) { const a = rnd(-Math.PI * .95, -Math.PI * .05), v = rnd(120, 280); shape({ k: 'shard', x, y: y - 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(0, 6), vr: rnd(-12, 12), w: rnd(4, 7), h: rnd(9, 16), c: '#a8e4ff', life: rnd(.4, .65) }); }
      for (let i = 0; i < 10; i++) part({ x: x + rnd(-r * .4, r * .4), y: y - rnd(0, 14), vx: rnd(-60, 60), vy: rnd(-90, -20), c: pick(ICE), s: rnd(2, 4), life: rnd(.4, .8) });
      smoke({ x, y: y - 6, vy: -15, s: 22, life: .9, c: '#eef9ff', a: .35 });
      break;
    case 'slamIce':   // 보스가 땅을 내려침 (설원)
      flash(x, y - 10, '#bfeeff', r * 2, .4); ring(x, y, '#7fd6ff', r * .4, r * 2.4, .6, 12); ring(x, y, '#ffffff', r * .3, r * 1.5, .45, 5); crack(x, y, r * 2.2, '#8fe0ff', 12, 1.3);
      for (let i = 0; i < 14; i++) smoke({ x: x + rnd(-r, r), y: y - rnd(0, 20), vx: rnd(-120, 120), vy: rnd(-50, -10), s: rnd(22, 34), life: rnd(1.2, 2), c: '#f2f9ff', a: .5 });
      break;
    case 'chill':   // 빙결: 몸 둘레 차가운 반짝임 (매 장면 조금씩)
      part({ x: x + rnd(-14, 14), y: y - rnd(2, 38), vx: rnd(-8, 8), vy: rnd(-20, 10), c: pick(ICE), s: rnd(2, 3.5), life: rnd(.4, .7), drag: 2 });
      break;
    case 'snowPuff':   // 돌풍에 날리는 눈보라 덩이
      smoke({ x, y, vx: Math.cos(o.a) * 260, vy: Math.sin(o.a) * 60 - 10, drag: .4, s: rnd(16, 28), life: rnd(.9, 1.4), c: '#f4faff', a: .35 });
      break;
  }
}
// ───── 그리기 (각 장면의 카메라 변환 안에서, 매 장면 한 번) ─────
export function vfxClear() { P.length = 0; S.length = 0; Q.length = 0; DK.length = 0; FY.on = 0; FY.shots.length = 0; }
export function vfxBusy() { return P.length + S.length + Q.length + DK.length > 0; }
export function vfxDraw(g) {
  const now = performance.now() / 1000; let dt = last ? now - last : 0; last = now; if (dt > .05) dt = .05; if (dt <= 0 && !T0) { T0 = 1; }
  fairyStep(dt);
  if (!P.length && !S.length && !Q.length && !DK.length && !FY.on && !FY.shots.length) return;
  for (let k = Q.length - 1; k >= 0; k--) { const q = Q[k]; q.t -= dt; if (q.t <= 0) { Q.splice(k, 1); q.f(); } }
  if (DK.length) {   // 연기: 커지며 옅어짐 (보통 그리기)
    g.save();
    for (let k = DK.length - 1; k >= 0; k--) {
      const p = DK[k]; p.t += dt; if (p.t >= p.life) { DK.splice(k, 1); continue; }
      const f = Math.exp(-p.drag * dt); p.vx *= f; p.vy *= f; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      const kk = p.t / p.life, r = p.s * (.6 + kk * 1.6); g.globalAlpha = p.a * Math.min(1, kk * 6) * (1 - kk); g.drawImage(soft(p.c), p.x - r, p.y - r, r * 2, r * 2);
    }
    g.restore();
  }
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
  for (let k = S.length - 1; k >= 0; k--) {
    const s = S[k]; s.t += dt; if (s.t >= s.life) { if (s.k === 'proj' && s.hit) s.hit(); S.splice(k, 1); continue; }
    DKM = !!s.dk; GRM = s.gm || 0; g.globalCompositeOperation = DKM ? 'source-over' : 'lighter'; drawShape(g, s, s.t / s.life, dt);
  }
  DKM = false; GRM = false; g.globalCompositeOperation = 'lighter';
  for (let k = P.length - 1; k >= 0; k--) {
    const p = P[k]; p.t += dt; if (p.t >= p.life) { P.splice(k, 1); continue; }
    const f = Math.exp(-p.drag * dt); p.vx *= f; p.vy *= f; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    const kk = p.t / p.life, s = p.grow ? p.s * (.6 + kk * .9) : p.s * (1 - kk * .6), al = p.grow ? (1 - kk) * .45 : 1 - kk * kk;
    const dk = !!p.dk; g.globalCompositeOperation = dk ? 'source-over' : 'lighter'; g.globalAlpha = al * (dk ? .75 : 1); const im = dk ? soft(p.c) : p.gm ? glowG(p.c, p.gm === 2 ? SKC : undefined) : glow(p.c); if (p.sq) g.drawImage(im, p.x - s * .6, p.y - s * 1.6, s * 1.2, s * 3.2); else g.drawImage(im, p.x - s * 2, p.y - s * 2, s * 4, s * 4);
  }
  g.globalCompositeOperation = 'lighter'; fairyDraw(g, dt);
  g.restore();
}
function drawShape(g, s, k, dt) {
  const fade = 1 - k;
  switch (s.k) {
    case 'flash': { const r = s.r * (.7 + k * .6); g.globalAlpha = fade * fade; g.drawImage(GW(s.c), s.x - r, s.y - r, r * 2, r * 2); break; }
    case 'ring': {
      const r = s.r0 + (s.r1 - s.r0) * (1 - (1 - k) * (1 - k)); g.save(); g.translate(s.x, s.y); g.scale(1, s.sy);
      g.globalAlpha = fade * .35; g.strokeStyle = s.c; g.lineWidth = s.w * 2.4 * fade + 1; g.beginPath(); g.arc(0, 0, r, 0, 6.283); g.stroke();
      g.globalAlpha = fade; g.strokeStyle = WHT(); g.lineWidth = Math.max(1, s.w * .45 * fade); g.beginPath(); g.arc(0, 0, r, 0, 6.283); g.stroke(); g.restore(); break;
    }
    case 'streak': {
      const h = s.grow ? Math.min(1, k / s.grow) : 1, t0 = Math.max(0, (k - .35) / .65), x0 = s.x0 + (s.x1 - s.x0) * t0, y0 = s.y0 + (s.y1 - s.y0) * t0, x1 = s.x0 + (s.x1 - s.x0) * h, y1 = s.y0 + (s.y1 - s.y0) * h;
      for (const [w, al, c] of [[s.w * 2.2, .28, s.c], [s.w, .7, s.c], [s.w * .35, 1, WHT()]]) { g.globalAlpha = al * fade; g.strokeStyle = c; g.lineWidth = Math.max(1, w * (.5 + fade * .5)); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
      break;
    }
    case 'bolt': {
      if (!s.pts || (s.rt -= dt) <= 0) {   // 0.05초마다 다시 꺾음 (지지직)
        s.rt = .05; const n = 9, dx = s.x1 - s.x0, dy = s.y1 - s.y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; s.pts = [];
        for (let i = 0; i <= n; i++) { const f = i / n, o = i && i < n ? rnd(-1, 1) * Math.min(26, L * .12) : 0; s.pts.push([s.x0 + dx * f + nx * o, s.y0 + dy * f + ny * o]); }
        const b = s.pts[3 + Math.floor(Math.random() * 4)]; s.br = [b, [b[0] + rnd(-40, 40), b[1] + rnd(-40, 40)]];
      }
      for (const [w, al, c] of [[s.w * 3, .3, s.c], [s.w, 1, s.c]]) { g.globalAlpha = al * fade; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); s.pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.moveTo(...s.br[0]); g.lineTo(...s.br[1]); g.stroke(); }
      break;
    }
    case 'slash': {   // 초승달 베기: 휘두르는 방향으로 펼쳐지며 사라짐
      const sw = Math.min(1, k / .35), a0 = s.a - s.span / 2 * s.flip, a1 = a0 + s.span * sw * s.flip, r = s.r * (1 + k * .25), n = 14;
      g.save(); g.translate(s.x, s.y);
      for (const [rr, w, al, c] of [[r, .3, .45, s.c], [r, .14, 1, WHT()]]) {
        g.globalAlpha = al * fade; g.fillStyle = c; g.beginPath();
        for (let i = 0; i <= n; i++) { const t = a0 + (a1 - a0) * i / n; g.lineTo(Math.cos(t) * rr, Math.sin(t) * rr * .8); }
        for (let i = n; i >= 0; i--) { const t = a0 + (a1 - a0) * i / n, th = Math.sin(i / n * Math.PI) * rr * w; g.lineTo(Math.cos(t) * (rr - th), Math.sin(t) * (rr - th) * .8); }
        g.fill();
      }
      g.restore(); break;
    }
    case 'circle': {   // 마법진: 두 겹 원 + 도는 눈금 + 육망성. 나타날 때 커지며, 끝에 흐려짐
      const inA = Math.min(1, k / .15), outA = k > .7 ? (1 - k) / .3 : 1, sc = .6 + .4 * Math.min(1, k / .2); s.rot += dt * 1.6;
      g.save(); g.translate(s.x, s.y); g.scale(sc, sc * s.sy); g.globalAlpha = inA * outA; g.strokeStyle = s.c;
      g.lineWidth = 3; g.beginPath(); g.arc(0, 0, s.r, 0, 6.283); g.stroke(); g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, s.r * .78, 0, 6.283); g.stroke();
      g.save(); g.rotate(s.rot); g.beginPath(); for (let i = 0; i < 16; i++) { const t = i / 16 * 6.283; g.moveTo(Math.cos(t) * s.r * .8, Math.sin(t) * s.r * .8); g.lineTo(Math.cos(t) * s.r * .94, Math.sin(t) * s.r * .94); } g.stroke(); g.restore();
      g.save(); g.rotate(-s.rot * .7); g.lineWidth = 2; for (const o of [0, Math.PI / 3]) { g.beginPath(); for (let i = 0; i <= 3; i++) { const t = o + i / 3 * 6.283 - Math.PI / 2; g.lineTo(Math.cos(t) * s.r * .74, Math.sin(t) * s.r * .74); } g.stroke(); } g.restore();
      g.globalAlpha = inA * outA * .5; g.drawImage(GW(s.c), -s.r, -s.r, s.r * 2, s.r * 2); g.restore(); break;
    }
    case 'pillar': {   // 빛 기둥: 늘인 빛 점 (위에서 내려와 사라짐)
      const inA = Math.min(1, k / .15), h = s.h * Math.min(1, k / .2); g.globalAlpha = inA * fade; g.drawImage(GW(s.c), s.x - s.w / 2, s.y - h, s.w, h + s.w * .3); break;
    }
    case 'crack': {   // 갈라지는 땅: 금이 퍼져 나가며(처음 25%) 빛나다 사라짐
      const rev = Math.min(1, k / .25); g.save(); g.translate(s.x, s.y);
      for (const [w, al, c] of [[7, .35, s.c], [2.5, 1, WHT()]]) {
        g.globalAlpha = al * fade; g.strokeStyle = c; g.lineWidth = w; g.beginPath();
        for (const L of s.lines) { const m = Math.max(1, Math.round((L.length - 1) * rev)); g.moveTo(L[0][0], L[0][1]); for (let i = 1; i <= m; i++) g.lineTo(L[i][0], L[i][1]); }
        g.stroke();
      }
      g.restore(); break;
    }
    case 'spin': {   // 몸 둘레를 도는 빛 고리
      g.save(); g.translate(s.x, s.y); g.scale(1, .55); const r = s.r * (.8 + k * .4);
      for (let i = 0; i < s.n; i++) { const a = s.t * s.sp + i / s.n * 6.283; for (const [w, al, c] of [[12, .35, s.c], [4, 1, WHT()]]) { g.globalAlpha = al * fade; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, a, a + 1.3); g.stroke(); } }
      g.restore(); break;
    }
    case 'hex': {   // 육각 방패: 튀어나오듯 커졌다가 자리 잡고 흐려짐
      const sc = k < .15 ? .6 + k / .15 * .55 : 1.15 - Math.min(.15, (k - .15) * .6); g.save(); g.translate(s.x, s.y); g.scale(sc, sc);
      const hx = () => { g.beginPath(); for (let i = 0; i <= 6; i++) { const t = i / 6 * 6.283 + Math.PI / 6; g.lineTo(Math.cos(t) * s.r, Math.sin(t) * s.r); } };
      g.globalAlpha = fade * .25; g.fillStyle = s.c; hx(); g.fill(); g.globalAlpha = fade; g.strokeStyle = s.c; g.lineWidth = 5; hx(); g.stroke(); g.strokeStyle = WHT(); g.lineWidth = 1.6; hx(); g.stroke();
      g.globalAlpha = fade * .6; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i < 6; i++) { const t = i / 6 * 6.283 + Math.PI / 6; g.moveTo(0, 0); g.lineTo(Math.cos(t) * s.r, Math.sin(t) * s.r); } g.stroke(); g.restore(); break;
    }
    case 'reticle': {   // 조준선: 크게 나타나 목표로 조여 듦
      const r = s.r * (1.8 - Math.min(1, k / .3) * .8); g.save(); g.translate(s.x, s.y); g.rotate(k * 3); g.globalAlpha = fade; g.strokeStyle = s.c; g.lineWidth = 3;
      g.beginPath(); g.arc(0, 0, r, 0, 6.283); g.stroke(); g.beginPath(); for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2; g.moveTo(Math.cos(t) * r * .55, Math.sin(t) * r * .55); g.lineTo(Math.cos(t) * r * 1.3, Math.sin(t) * r * 1.3); } g.stroke(); g.restore(); break;
    }
    case 'cone': {   // 불길 뿜기: 입에서 부채꼴로 불 알갱이를 계속 뿜음 (하얀 속불 → 노랑 → 주황 → 빨강)
      const n = PHONE ? 3 : 6, on = k < .8;
      if (on) for (let i = 0; i < n; i++) { const a = s.a + rnd(-s.spr, s.spr) * .9, v = s.L / .42 * rnd(.75, 1.05), hot = Math.random();
        part({ x: s.x + rnd(-4, 4), y: s.y + rnd(-4, 4), vx: Math.cos(a) * v, vy: Math.sin(a) * v * .8, c: hot < .2 ? '#fff2b0' : hot < .55 ? '#ffb43a' : hot < .85 ? '#ff6a1f' : '#e0301a', s: rnd(6, 11), life: rnd(.32, .48), drag: 1.6, grow: hot > .5 });
        if (Math.random() < .25) smoke({ x: s.x + Math.cos(a) * s.L * .7, y: s.y + Math.sin(a) * s.L * .55, vx: Math.cos(a) * 40, vy: -40, s: 14, life: 1, a: .3 }); }
      g.globalAlpha = (on ? .55 : .55 * (1 - (k - .8) / .2)); g.drawImage(GW('#ff8a2a'), s.x - 30, s.y - 30, 60, 60); break;
    }
    case 'shard': {   // 얼음 조각 반짝임 (가늘고 긴 빛, 돌면서 날아감)
      s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 520 * dt; s.r += s.vr * dt; g.save(); g.translate(s.x, s.y); g.rotate(s.r); g.globalAlpha = fade;
      g.drawImage(GW(s.c), -s.w * 1.2, -s.h * 1.2, s.w * 2.4, s.h * 2.4); g.fillStyle = WHT(); g.beginPath(); g.moveTo(0, -s.h * .5); g.lineTo(s.w * .3, 0); g.lineTo(0, s.h * .5); g.lineTo(-s.w * .3, 0); g.fill(); g.restore(); break;
    }
    case 'emit': {   // 검기 길: 머리 자리에 빛 가루를 뿌림
      const d = s.sp * s.t, hx = s.x0 + Math.cos(s.a) * d, hy = s.y0 + Math.sin(s.a) * d;
      for (let i = 0; i < 2; i++) part({ x: hx + rnd(-10, 10), y: hy + rnd(-16, 16), vx: rnd(-30, 30), vy: rnd(-40, 10), c: s.c, s: rnd(3, 6), life: rnd(.25, .45) });
      g.globalAlpha = .5 * fade; g.drawImage(GW(s.c), hx - 40, hy - 40, 80, 80); break;
    }
    case 'proj': {   // 날아가는 것: 머리 빛 + 꼬리
      const f = Math.min(1, s.t / s.dur), ee = s.fire ? f * f : f, px = s.x0 + (s.x1 - s.x0) * ee, py = s.y0 + (s.y1 - s.y0) * ee - Math.sin(f * Math.PI) * (s.arc || 0);
      if (s.lx != null && s.streak) { for (const [w, al, c] of [[s.size * 1.2, .35, s.c], [s.size * .35, 1, WHT()]]) { g.globalAlpha = al; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(s.lx, s.ly); g.lineTo(px, py); g.stroke(); } }
      for (let i = 0; i < s.trail; i++) part({ x: px + rnd(-4, 4), y: py + rnd(-4, 4), vx: rnd(-30, 30), vy: s.fire ? rnd(-90, -20) : rnd(-20, 20), c: s.tc, s: s.size * rnd(.25, .5), life: rnd(.18, .35), drag: 2 });
      g.globalAlpha = 1; g.drawImage(GW(s.c), px - s.size * 1.6, py - s.size * 1.6, s.size * 3.2, s.size * 3.2);
      if (s.lx == null || s.streak) { s.lx = s.streak && s.lx != null ? s.lx + (px - s.lx) * .5 : px; s.ly = s.streak && s.ly != null ? s.ly + (py - s.ly) * .5 : py; }
      if (s.t >= s.dur) { s.t = s.life; }   // 도착 → 다음 장면에서 hit()
      break;
    }
  }
}
