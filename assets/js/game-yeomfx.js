// 2026-12-14 👺 염라 (검사 전직, 사용자): 망자의 영혼을 거느리고 생사를 판결하는 명계의 군주
// 다른 직업 연출(game-vfx.js · game-jobfx.js · game-strfx.js)은 하나도 건드리지 않으려고 따로 만든 파일. game.html이 염라일 때만 부름
// 사용자 디자인: 선 없이 면으로만 · 색은 칠흑(명계의 기운) · 암적(검격 · 균열) · 핏빛(순간 타격) · 탁한 금(판결 · 권위) + 회백 영혼
//   화염 · 해골 대신 동양풍 명계의 문 · 생사부 · 거대한 영체 · 검붉은 검격 · 판결 문양
//   ymCast(id, o) · ymHit(id, o) 검사 기본 스킬 · ymBasic 기본 공격 · ymGateCast/ymGate 황천개문 · ymVerdictCast/ymVerdictHit 생사판결
//   ymSpin 아비규환 · ymGuard 생존 효과 · ymDraw(g, layer) 매 장면 (layer 0 바닥 / 1 위)
const PHONE = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
let ON = true, LV = 1, MAX = PHONE ? 220 : 480, last = 0;
const L = [];
export function ymOn(on) { ON = !!on; if (!ON) L.length = 0; }
export function ymLevel(k) { LV = k; MAX = Math.round((PHONE ? 220 : 480) * k); }
export function ymClear() { L.length = 0; }
const rnd = (a, b) => a + Math.random() * (b - a);
const add = o => { if (!ON || L.length >= MAX) return null; ymPreload(); const p = { t: 0, ...o }; L.push(p); return p; };
const C = { jet: '#120b0d', jet2: '#25161a', dark: '#4b1016', blood: '#9b1622', crim: '#c03440', gold: '#9a8150', goldL: '#c8ad73', ash: '#ddd3c8', ashD: '#9a8f86' };
// 2026-12-14 사용자 그림 (텍스쳐 템플릿/내 디자인3 → scripts/img-export/yeomra-art.py → assets/img/town/ym-*.webp). 공개 전이라 염라 연출이 처음 생길 때만 불러옴
let BASE = 'assets/img/town/'; export function ymBase(b) { BASE = b; }
const IM = {}, img = k => { let o = IM[k]; if (!o) { o = IM[k] = new Image(); o.decoding = 'async'; o.src = BASE + k + '.webp'; } return o.complete && o.naturalWidth ? o : null; };
export const YM_ART = ['ym-atk', 'ym-idle', 'ym-roar', 'ym-vortex', 'ym-chain', 'ym-ghost1', 'ym-ghost2', 'ym-ghost3', 'ym-ghost4', 'ym-circle', 'ym-gate', 'ym-roll', 'ym-scroll', 'ym-cloud', 'ym-seal', 'ym-claw', 'ym-talis', 'ym-sword', 'ym-smoke'];
let PRE = 0; export function ymPreload() { if (PRE) return; PRE = 1; for (const k of YM_ART) img(k); }
function dimg(g, k, x, y, w, o = {}) {   // 그림 하나: 가로 w, 기준점 (ax, ay), 회전 · 뒤집기 · 세로 늘이기 · 진하기
  const im = img(k); if (!im) return false; const h = w * im.naturalHeight / im.naturalWidth;
  g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); g.scale((o.flip || 1) * (o.sx || 1), o.sy || 1); if (o.a != null) g.globalAlpha *= Math.max(0, Math.min(1, o.a)); if (o.op) g.globalCompositeOperation = o.op;
  g.drawImage(im, -w * (o.ax ?? .5), -h * (o.ay ?? .5), w, h); g.restore(); return true;
}
function ghost(g, x, y, vx, vy, size, a, seed) {   // 망자의 영혼 그림: 옆으로 나는 것(1 · 3) · 서 있는 것(2 · 4)
  const side = Math.abs(vx) > Math.abs(vy) * .6, k = side ? (seed % 2 ? 'ym-ghost1' : 'ym-ghost3') : (seed % 2 ? 'ym-ghost2' : 'ym-ghost4');
  return dimg(g, k, x, y, size * (side ? 1.5 : 1), { flip: vx < 0 ? -1 : 1, rot: side ? Math.max(-.5, Math.min(.5, Math.atan2(vy, Math.abs(vx) || 1))) * (vx < 0 ? -1 : 1) : 0, a });
}
let SOFT = null;   // 사슬 둘레 은은한 검붉은 기운 (한 번 만들어 둠)
function softDot() { if (SOFT) return SOFT; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.5, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return SOFT = c; }
function ymChain(g, x0, y0, x1, y1, s = 1, sag = 0, a = 1) {   // 2026-12-14 사용자: 워록 사슬 디자인 참고 — 검은 고리 (출렁임 없음)
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 4) return;
  const n = Math.max(2, Math.floor(L / (10 * s))), nx = -dy / L, ny = dx / L, at = f => { const sg = Math.sin(f * Math.PI) * sag; return [x0 + dx * f + nx * sg, y0 + dy * f + ny * sg]; };
  g.save(); const m = Math.max(4, Math.floor(L / (12 * s))), gs = 15 * s; g.globalAlpha = a * .35;
  for (let k = 0; k <= m; k++) { const [px, py] = at(k / m); g.drawImage(softDot(), px - gs, py - gs, gs * 2, gs * 2); }
  g.globalAlpha = a;
  for (let i = 0; i < n; i++) { const f = (i + .5) / n, [px, py] = at(f), flat = i % 2, ds = Math.PI * Math.cos(f * Math.PI) * sag, tg = Math.atan2(dy + ny * ds, dx + nx * ds);
    g.save(); g.translate(px, py); g.rotate(tg); const rx = 6.5 * s, ry = flat ? 1.4 * s : 3.6 * s;
    g.strokeStyle = '#141012'; g.lineWidth = 2.8 * s; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.stroke(); g.restore(); }   // 2026-12-14 사용자: 그냥 검은 사슬
  g.restore();
}
function imgfx(o) { return add({ k: 'imgfx', ...o }); }   // { img, x, y, w, life, ay, grow, rise, a0, rot, vr, gl(바닥이면 1), flip }
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${Math.max(0, a)})`; };

// ── 조각들 ──
function smoke(x, y, n, sp, r = 14, life = .8) { for (let i = 0; i < Math.round(n * LV); i++) { const a = rnd(0, 6.283), v = rnd(.2, 1) * sp; add({ k: 'smoke', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .5 - rnd(10, 40), r: r * rnd(1, 1.6), life: life * rnd(.75, 1.25), c: Math.random() < .65 ? C.jet2 : C.dark }); } }
function flecks(x, y, n, sp) { for (let i = 0; i < Math.round(n * LV); i++) { const a = rnd(0, 6.283), v = rnd(.5, 1) * sp; add({ k: 'fleck', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7, life: rnd(.16, .3), s: rnd(2.5, 4.5) }); } }   // 핏빛 파편 (마름모 면)
function souls(x, y, n, sp, life = 1) { for (let i = 0; i < Math.round(n * LV); i++) { const a = rnd(0, 6.283), v = rnd(.4, 1) * sp; add({ k: 'soul', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .6 - rnd(20, 50), r: rnd(7, 10), life: life * rnd(.7, 1.2), w: rnd(0, 6) }); } }
function orbit(cx, cy, n, R, life, sp = 5, shrink = 0) { for (let i = 0; i < n; i++) add({ k: 'orbit', cx, cy, R, a: i / n * 6.283, sp, life, shrink, r: rnd(8, 11) }); }
function rift(x, y, r, life = 1.5, glow = 1) {   // 지옥의 균열: 가운데서부터 찢어지는 틈 (속은 검붉게 빛남)
  const rays = []; for (let i = 0; i < 7; i++) {
    const P = [[0, 0, 1]]; let a = i / 7 * 6.283 + rnd(-.3, .3), px = 0, py = 0, len = rnd(1.1, 1.5);
    for (let s = 1; s <= 5; s++) { a += (s % 2 ? 1 : -1) * rnd(.2, .55); const st = len / 5 * rnd(.7, 1.3); px += Math.cos(a) * st; py += Math.sin(a) * st; P.push([px, py, rnd(.8, 1.1)]); }
    rays.push({ P, b: r * rnd(.18, .25) });
  }
  add({ k: 'rift', x, y, r, rays, life, glow });
}
function shock(x, y, r0, r1, life, c = C.blood, band = 14) { add({ k: 'shock', x, y, r0, r1, life, c, band }); }
function dflash(x, y, r, life = .18) { add({ k: 'dflash', x, y, r, life }); }   // 검붉은 순간 빛 (밝게 더하지 않음)
function slash(x, y, r, dir, a0, sweep, w, life) { add({ k: 'slash', x, y, r, dir, a0, sweep, w, life }); }
function plume(x, y, h, life = .7) { add({ k: 'plume', x, y, h, life, w: rnd(10, 16), sd: rnd(0, 9) }); }   // 균열에서 솟는 검붉은 기운

// ── 기본 공격: 검붉은 짧은 검격 ──
export function ymBasic(x, y, dir, tx, ty) { slash(x + dir * 6, y - 26, 34, dir, -2.2, 2.6, 18, .26); if (tx != null) { flecks(tx, ty, 4, 160); dflash(tx, ty, 26, .12); } }
// ── 검사 기본 스킬 (스킬 쓰는 순간) ──
export function ymCast(id, o) {
  const { x, y } = o, dir = o.dir || 1;
  switch (id) {
    case 's_bash': {   // 귀신참: 지나간 길에 검은 연기
      const tx = o.tx ?? x + dir * 60, ty = (o.ty ?? y - 22) + 22; add({ k: 'trail', x, y: y - 20, x1: tx, y1: ty - 20, life: .5 }); for (let k = 0; k <= 3; k++) smoke(x + (tx - x) * k / 3, y + (ty - y) * k / 3 - 10, 1, 30, 16, .7); break; }
    case 's_whirl': orbit(x, y - 24, 4, 42, .9, 7); break;   // 윤회참: 영혼이 둘레를 돎
    case 's_guard': ymGuard(x, y, 1.2); break;   // 명계의 가호
    case 's_roar': add({ k: 'spirit', img: 'ym-idle', x, y: y + 4, w: 150, life: 1.6, dir }); add({ k: 'aura', x, y, life: 6, r: 32 }); shock(x, y, 8, 80, .55, C.blood, 16); smoke(x, y, 8, 110, 16, .9); break;   // 염라의 위엄
    case 's_quake': smoke(x, y, 6, 90, 14, .6); break;
    case 's_will': {   // 혼백참: 영혼이 뒤엉킨 초승달 검기가 날아감
      const tx = o.tx ?? x + dir * 200, ty = o.ty ?? y - 22, a = Math.atan2(ty - (y - 22), tx - x), sp = o.sp || 600, life = o.life || .45;
      add({ k: 'wave', x: x, y: y - 22, a, sp, life }); slash(x + dir * 4, y - 26, 40, dir, -2.4, 2.9, 22, .3); break; }
  }
}
// ── 맞는 순간 ──
export function ymHit(id, o) {
  const { tx, ty } = o, gy = o.gy ?? ty + 18, dir = (o.x != null && tx < o.x) ? -1 : 1;
  switch (id) {
    case 's_bash': imgfx({ img: 'ym-claw', x: tx, y: ty, w: 62, life: .32, grow: .2, fin: .04, flip: dir }); slash(tx - dir * 10, ty, 40, dir, -2.5, 3.1, 24, .32); dflash(tx, ty, 40, .16); flecks(tx, ty, 8, 220); smoke(tx, gy, 3, 60, 12, .5); break;   // 귀신참
    case 's_whirl': { const i = o.i || 0; add({ k: 'ringslash', x: tx, y: ty + 6, r: 36 + i * 6, dir: i % 2 ? -1 : 1, life: .3, w: 16 }); flecks(tx, ty, 5, 180); break; }   // 윤회참: 원형 검격
    case 's_quake': imgfx({ img: 'ym-circle', gl: 1, x: tx, y: gy + 4, w: 175, life: 1.7, grow: .08, fin: .12, hold: .6 }); rift(tx, gy, 54, 1.7); shock(tx, gy, 10, 110, .5, C.blood, 18); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283 + rnd(-.3, .3); plume(tx + Math.cos(a) * 40, gy + Math.sin(a) * 22, rnd(50, 80), .7); } plume(tx, gy, 95, .8); smoke(tx, gy, 10, 160, 16, .8); dflash(tx, ty, 60, .2); break;   // 지옥개방
    case 's_will': dflash(tx, ty, 30, .14); flecks(tx, ty, 6, 200); souls(tx, ty, 2, 60, .7); break;   // 혼백참
    default: dflash(tx, ty, 26, .12); flecks(tx, ty, 4, 160);
  }
}
// ── 명계의 가호 · 아비규환 생존 효과: 검은 영혼이 모여 방벽 ──
export function ymGuard(x, y, life = 1.2, big) { if (big) add({ k: 'spirit', img: 'ym-roar', x, y: y + 6, w: 210, life: life + .5, a0: .85 }); orbit(x, y - 24, 6, 70, life, 4, 1); add({ k: 'dome', x, y, life: life + .4 }); }
// ── Lv.120 아비규환: 캐릭터 뒤에 거대한 염라의 영체가 순간 나타나 원형 검격 ──
export function ymSpin(x, y, r, dir = 1) {
  add({ k: 'giant', x, y, life: .9, dir, r });
  add({ k: 'ringslash', x, y: y - 14, r: r * .8, dir, life: .38, w: 30, big: 1 });
  shock(x, y, 14, r * 1.1, .45, C.blood, 22); rift(x, y, 40, 1.2); smoke(x, y, 14, 200, 18, .9); souls(x, y - 20, 5, 120, 1);
}
export function ymDashSmoke(x, y) { smoke(x, y - 6, 1, 30, 14, .6); }

// ── Lv.100 황천개문: 전장 가운데 명계의 문 (Z = { x, y, age }) ──
export function ymGateCast(x, y) { imgfx({ img: 'ym-vortex', x, y: y - 70, w: 110, life: .9, grow: 1.8, vr: 7, fin: .05, hold: .3, a0: .9 }); rift(x, y + 10, 90, 2.2); shock(x, y + 10, 20, 240, .8, C.blood, 26); smoke(x, y, 20, 260, 22, 1.3); souls(x, y - 60, 8, 160, 1.4); }
export function ymGateEnd(x, y) { smoke(x, y - 40, 14, 200, 20, 1); souls(x, y - 60, 6, 140, 1); }
function gateShape(g, s) {   // 동양풍 문: 기둥 둘 · 위로 휜 지붕 보 · 가로대 (모두 면)
  const W = 110 * s, H = 170 * s, pw = 16 * s;
  g.fillStyle = C.jet; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * W / 2 - pw / 2, 0); g.lineTo(sx * W / 2 + pw / 2, 0); g.lineTo(sx * W / 2 + pw * .4, -H); g.lineTo(sx * W / 2 - pw * .4, -H); g.closePath(); g.fill(); }
  g.fillStyle = C.dark; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * W / 2 - pw * .1, 0); g.lineTo(sx * W / 2 + pw * .45, 0); g.lineTo(sx * W / 2 + pw * .35, -H); g.lineTo(sx * W / 2 - pw * .05, -H); g.closePath(); g.fill(); }
  g.fillStyle = C.blood; g.fillRect(-W / 2 - pw * .3, -H * .78, W + pw * .6, 11 * s);   // 가로대
  g.fillStyle = C.jet; g.beginPath(); g.moveTo(-W * .78, -H - 6 * s); g.quadraticCurveTo(0, -H + 14 * s, W * .78, -H - 6 * s); g.lineTo(W * .74, -H - 20 * s); g.quadraticCurveTo(0, -H - 4 * s, -W * .74, -H - 20 * s); g.closePath(); g.fill();   // 지붕 보
  g.fillStyle = C.blood; g.beginPath(); g.moveTo(-W * .7, -H - 12 * s); g.quadraticCurveTo(0, -H + 4 * s, W * .7, -H - 12 * s); g.lineTo(W * .68, -H - 17 * s); g.quadraticCurveTo(0, -H - 3 * s, -W * .68, -H - 17 * s); g.closePath(); g.fill();
  g.fillStyle = C.gold; g.fillRect(-12 * s, -H * .95, 24 * s, 26 * s); g.fillStyle = C.jet; g.font = `bold ${16 * s}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('冥', 0, -H * .95 + 13 * s);   // 현판
  return { W, H };
}
// layer 0 바닥(균열 원 · 문 그림자) / 1 문 · 소용돌이 · 사슬 · 영혼. left = 남은 초, mons = 끌려오는 몬스터
export function ymGate(g, layer, Z, left, mons, now) {
  const up = Math.min(1, Z.age / .45), out = Math.min(1, left / .5), a = up * out, s = 1;
  g.save(); g.translate(Z.x, Z.y);
  if (layer === 0) {
    { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(214,120,118,${.4 * a})`; g.fillRect(-4000, -4000, 8000, 8000);   // 2026-12-14 사용자: 문이 열려 있는 동안 맵 전체가 조금 핏빛으로 물듦 (바닥에만, 캐릭터 · 몬스터는 그대로)
      g.globalCompositeOperation = 'source-over'; const vg = g.createRadialGradient(0, 0, 120, 0, 0, 900); vg.addColorStop(0, 'rgba(60,8,12,0)'); vg.addColorStop(1, `rgba(60,8,12,${.22 * a})`); g.fillStyle = vg; g.fillRect(-4000, -4000, 8000, 8000); g.restore(); }
    if (img('ym-circle')) {   // 2026-12-14 사용자 그림: 갈라진 명계의 바닥 문양 + 둘레를 감는 검은 사슬
      const gw = g.createRadialGradient(0, 4, 0, 0, 4, 190); gw.addColorStop(0, rgba(C.blood, (.45 + .15 * Math.sin(now * 3)) * a)); gw.addColorStop(1, rgba(C.blood, 0)); g.save(); g.scale(1, .5); g.fillStyle = gw; g.beginPath(); g.arc(0, 8, 190, 0, 6.283); g.fill(); g.restore();
      dimg(g, 'ym-circle', 0, 6, 300 * (.6 + .4 * up), { a });
      dimg(g, 'ym-chain', 0, -6, 330 * (.6 + .4 * up), { a: .75 * a, rot: Math.sin(now * .8) * .05, sy: .75 });
      g.restore(); return;
    }
    const R = 150 * up; g.save(); g.scale(1, .5);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, R); gr.addColorStop(0, rgba(C.blood, .32 * a)); gr.addColorStop(.55, rgba(C.dark, .3 * a)); gr.addColorStop(1, rgba(C.jet, 0)); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R, 0, 6.283); g.fill();
    for (let i = 0; i < 3; i++) { const r = R * (.45 + .25 * i), b = 7 - i * 1.5, sp = (now * (i % 2 ? -.3 : .25)) % 6.283; g.fillStyle = rgba(i === 1 ? C.gold : C.blood, (.35 - i * .06) * a);   // 판결 고리 (도는 끊긴 고리 면)
      for (let k = 0; k < 6; k++) { const a0 = sp + k / 6 * 6.283, a1 = a0 + .7; g.beginPath(); g.arc(0, 0, r + b, a0, a1); g.arc(0, 0, Math.max(0, r - b), a1, a0, true); g.closePath(); g.fill(); } }
    g.restore();
  } else {
    const rise = up < 1 ? (1 - (1 - up) ** 3) : 1; g.globalAlpha = out; g.translate(0, (1 - rise) * 60);
    if (img('ym-gate')) {   // 2026-12-14 사용자 그림: 땅에서 솟는 명계의 문 + 문 안 소용돌이가 돎
      const GW = 230, GH = GW * img('ym-gate').naturalHeight / img('ym-gate').naturalWidth;
      const bg = g.createRadialGradient(0, -GH * .45, 0, 0, -GH * .45, GW * .9); bg.addColorStop(0, rgba(C.blood, .45 * a)); bg.addColorStop(1, rgba(C.blood, 0)); g.fillStyle = bg; g.beginPath(); g.arc(0, -GH * .45, GW * .9, 0, 6.283); g.fill();
      g.save(); g.scale(1, rise); dimg(g, 'ym-gate', 0, 8, GW, { ay: 1 });
      g.beginPath(); g.rect(-GW * .135, 8 - GH * .64, GW * .29, GH * .6); g.clip(); dimg(g, 'ym-vortex', GW * .01, 8 - GH * .33, GW * .5, { rot: now * 2.4, a: .7 }); g.restore();
      if (Math.random() < .04 * LV) add({ k: 'orbit', cx: Z.x, cy: Z.y - GH * .45, R: GW * .62, a: rnd(0, 6.283), sp: 2.2, life: 2.4, shrink: 1, r: rnd(8, 10) });   // 문 둘레를 맴도는 망자들
      g.restore(); g.save();
      const ms = (mons || []).filter(m => !m.dead && !m.boss).map(m => [m, Math.hypot(m.x - Z.x, m.y - Z.y)]).filter(([, d]) => d > 40).sort((p, q) => p[1] - q[1]).slice(0, 6);
      const gx = Z.x, gyy = Z.y - GH * .35;
      for (const [m] of ms) ymChain(g, gx, gyy, m.x, m.y - 16 * (m.d?.s || 1), 1.15, 14, a);   // 문에서 몬스터까지 사슬 (워록 사슬 방식)
      g.restore();
      if (Math.random() < .5 * LV && ms.length) { const [m] = ms[Math.floor(Math.random() * ms.length)]; add({ k: 'seek', x: m.x, y: m.y - 20, tx: Z.x, ty: Z.y - GH * .35, t: 0, life: .9, r: rnd(7, 9) }); }
      return;
    }
    g.save(); g.scale(1, rise);
    const { W, H } = gateShape(g, s); g.restore();
    const cx = 0, cy = -H * .42 * rise, pr = W * .38;   // 문 안쪽 소용돌이
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, pr); gr.addColorStop(0, rgba(C.jet, .95 * a)); gr.addColorStop(.7, rgba(C.dark, .85 * a)); gr.addColorStop(1, rgba(C.blood, 0)); g.fillStyle = gr; g.beginPath(); g.ellipse(cx, cy, pr, pr * 1.35 * rise, 0, 0, 6.283); g.fill();
    for (let k = 0; k < 5; k++) { const sp = now * 2.2 + k / 5 * 6.283; g.fillStyle = rgba(k % 2 ? C.blood : C.ash, (k % 2 ? .45 : .22) * a); g.beginPath();   // 나선 팔 (면)
      for (let i = 0; i <= 14; i++) { const t = i / 14, rr = pr * (1 - t) * .95, an = sp + t * 3.2, w = 5 * (1 - t) + 1; const px = cx + Math.cos(an) * rr, py = cy + Math.sin(an) * rr * 1.35 * rise; i ? g.lineTo(px + Math.cos(an + 1.57) * w, py + Math.sin(an + 1.57) * w) : g.moveTo(px + Math.cos(an + 1.57) * w, py + Math.sin(an + 1.57) * w); }
      for (let i = 14; i >= 0; i--) { const t = i / 14, rr = pr * (1 - t) * .95, an = sp + t * 3.2, w = 5 * (1 - t) + 1; const px = cx + Math.cos(an) * rr, py = cy + Math.sin(an) * rr * 1.35 * rise; g.lineTo(px - Math.cos(an + 1.57) * w, py - Math.sin(an + 1.57) * w); }
      g.closePath(); g.fill(); }
    g.restore(); g.save();
    // 검은 사슬: 문에서 끌려오는 몬스터까지 (고리 = 채운 타원), 가까운 6마리
    const ms = (mons || []).filter(m => !m.dead && !m.boss).map(m => [m, Math.hypot(m.x - Z.x, m.y - Z.y)]).filter(([, d]) => d > 40).sort((p, q) => p[1] - q[1]).slice(0, 6);
    const gx = Z.x, gyy = Z.y - 70;
    for (const [m, d] of ms) { const tx = m.x, ty = m.y - 16 * (m.d?.s || 1), dx = tx - gx, dy = ty - gyy, L2 = Math.hypot(dx, dy), n = Math.max(3, Math.floor(L2 / 14)), an = Math.atan2(dy, dx);
      for (let i = 0; i < n; i++) { const k = (i + .5) / n, px = gx + dx * k, py = gyy + dy * k + Math.sin(k * Math.PI) * 10; g.save(); g.translate(px, py); g.rotate(an + (i % 2 ? Math.PI / 2 : 0));
        g.fillStyle = rgba(C.jet, .85 * a); g.beginPath(); g.ellipse(0, 0, 8, i % 2 ? 2.6 : 4.5, 0, 0, 6.283); g.fill(); g.fillStyle = rgba(C.dark, .9 * a); g.beginPath(); g.ellipse(-1, -1, 5, i % 2 ? 1.4 : 2.6, 0, 0, 6.283); g.fill(); g.restore(); } }
    g.restore();
    if (Math.random() < .5 * LV && ms.length) { const [m] = ms[Math.floor(Math.random() * ms.length)]; add({ k: 'seek', x: m.x, y: m.y - 20, tx: Z.x, ty: Z.y - 70, t: 0, life: .9, r: rnd(7, 9) }); }   // 영혼이 문으로 빨려 듦
    return;
  }
  g.restore();
}

// ── Lv.110 생사판결: 생사부를 펼치고 · 적 발밑 판결 문양 · 하늘에서 검붉은 영체 대검이 수직으로 꽂힘 ──
export function ymVerdictCast(x, y) { add({ k: 'scroll', x, y: y - 100, life: 1.8 }); shock(x, y, 10, 120, .6, C.gold, 14); smoke(x, y, 6, 90, 14, .8); }
export function ymVerdictHit(i, n, m) {
  const x = m.x, y = m.y, s = Math.max(1, m.d?.s || 1); add({ k: 'seal', x, y, life: .9, s });
  // 2026-12-14 사용자: 0.5초 동안 아무 때나 시작해 검이 우수수 쏟아짐 · 꽂힌 검은 날 끝이 땅에 묻힘 · 1.2초 그대로 보이다 사라짐
  const N = i < 6 ? 4 : 2;
  for (let j = 0; j < N; j++) { const dl = j ? rnd(0, .5) : rnd(0, .12), a = rnd(0, 6.283), r = j ? rnd(26, 62) * s : 0;
    add({ k: 'blade', x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * .5, life: dl + 2, s: s * (j ? rnd(.6, .85) : 1), at: .26, dl, fx: 0, tilt: j ? rnd(-.12, .12) : 0, main: !j }); }
}

// ── 날아가는 것 · 매 장면 ──
function cres(g, o, lead, tail, rr0, wk, col, al, fade) { g.globalAlpha = al * fade; g.fillStyle = col; g.beginPath(); const N = 26;
  for (let i = 0; i <= N; i++) { const a = tail + (lead - tail) * i / N, f = (i / N) ** 1.5, rr = rr0 + o.w * wk * f * .5; i ? g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  for (let i = N; i >= 0; i--) { const a = tail + (lead - tail) * i / N, f = (i / N) ** 1.5, rr = rr0 - o.w * wk * f * .5; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  g.closePath(); g.fill(); }
function soulShape(g, r, al, core = 1) {   // 영혼: 둥근 머리 + 뒤로 흐르는 꼬리 (+x가 앞)
  const gr = g.createLinearGradient(-r * 3, 0, r, 0); gr.addColorStop(0, rgba(C.ash, 0)); gr.addColorStop(.6, rgba(C.ash, .5 * al)); gr.addColorStop(1, rgba(C.ash, .85 * al));
  g.fillStyle = gr; g.beginPath(); g.moveTo(-r * 3, 0); g.quadraticCurveTo(-r, -r * 1.2, 0, -r); g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); g.quadraticCurveTo(-r, r * 1.2, -r * 3, 0); g.closePath(); g.fill();
  if (core) { const cg = g.createRadialGradient(r * .15, 0, 0, r * .15, 0, r * .7); cg.addColorStop(0, rgba(C.blood, .5 * al)); cg.addColorStop(1, rgba(C.blood, 0)); g.fillStyle = cg; g.beginPath(); g.arc(r * .15, 0, r * .7, 0, 6.283); g.fill(); }
}
export function ymDraw(g, layer) {
  const now = performance.now() / 1000; let dt = 0;
  if (layer === 0) { dt = last ? Math.min(.05, now - last) : 0; last = now; }
  for (const o of L) {
    if (layer === 0) { o.t += dt; if (o.vx != null) { o.x += o.vx * dt; o.y += o.vy * dt; o.vx *= Math.exp(-2.4 * dt); o.vy *= Math.exp(-2.4 * dt); } if (o.k === 'wave') { o.x += Math.cos(o.a) * o.sp * dt; o.y += Math.sin(o.a) * o.sp * dt; if (Math.random() < .6 * LV) add({ k: 'soul', x: o.x, y: o.y, vx: -Math.cos(o.a) * 60 + rnd(-20, 20), vy: -Math.sin(o.a) * 60 + rnd(-20, 20), r: rnd(3.5, 5.5), life: .5, w: rnd(0, 6) }); }
      if (o.k === 'blade' && !o.fx && o.t >= (o.dl || 0) + o.at) { o.fx = 1; if (!o.main) { shock(o.x, o.y, 4, 34 * o.s, .3, C.blood, 8); smoke(o.x, o.y - 4, 2, 40, 10, .5); } else { imgfx({ img: 'ym-claw', x: o.x, y: o.y - 18 * o.s, w: 70 * o.s, life: .4, grow: .25, fin: .03 }); imgfx({ img: 'ym-cloud', x: o.x, y: o.y - 6, w: 90 * o.s + 30, life: .9, grow: .5, rise: 14, a0: .75, fin: .1, hold: .2 }); imgfx({ img: 'ym-smoke', x: o.x, y: o.y - 30 * o.s, w: 46 * o.s + 14, life: 1.2, grow: .3, rise: 40, a0: .55, fin: .2, hold: .3 }); rift(o.x, o.y, 26 * o.s + 14, 1.1); shock(o.x, o.y, 8, 60 * o.s + 20, .4, C.blood, 14); flecks(o.x, o.y - 20, 8, 240); smoke(o.x, o.y, 5, 120, 14, .6); souls(o.x, o.y - 30, 2, 80, .8); } } }
    const k = Math.min(1, o.t / o.life), fade = 1 - k;
    const ground = o.k === 'rift' || o.k === 'shock' || o.k === 'seal' || (o.k === 'imgfx' && !!o.gl);
    if ((layer === 0) !== ground) continue;
    g.save();
    if (o.k === 'rift') {   // 찢어진 틈: 바깥 어두운 틈 + 속은 검붉게 빛남 · 가운데서부터 쫙
      const grow = Math.min(1, o.t / .18), a = k < .7 ? 1 : (1 - k) / .3; g.translate(o.x, o.y); g.scale(1, .55);
      const pg = g.createRadialGradient(0, 0, 0, 0, 0, o.r * grow); pg.addColorStop(0, rgba(C.jet, .55 * a)); pg.addColorStop(1, rgba(C.jet, 0)); g.fillStyle = pg; g.beginPath(); g.arc(0, 0, o.r * grow, 0, 6.283); g.fill();
      for (const r of o.rays) { const pts = r.P.map(q => [q[0] * o.r * grow, q[1] * o.r * grow, q[2]]), n = pts.length;
        const edge = wk => { const Lp = [], Rp = []; for (let i = 0; i < n; i++) { const p = pts[i], q = pts[Math.min(n - 1, i + 1)], s = pts[Math.max(0, i - 1)], dx = q[0] - s[0], dy = q[1] - s[1], d = Math.hypot(dx, dy) || 1, w = r.b * wk * p[2] * (1 - i / (n - 1)) ** .7 * .5; Lp.push([p[0] - dy / d * w, p[1] + dx / d * w]); Rp.push([p[0] + dy / d * w, p[1] - dx / d * w]); }
          g.beginPath(); Lp.forEach((v, i) => i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])); for (let i = n - 1; i >= 0; i--) g.lineTo(Rp[i][0], Rp[i][1]); g.closePath(); g.fill(); };
        g.fillStyle = rgba(C.jet, .85 * a); edge(1); g.fillStyle = rgba(C.blood, .8 * a * o.glow * (.55 + .45 * Math.sin(o.t * 14 + r.b))); edge(.42); }
    } else if (o.k === 'shock') {
      const r = o.r0 + (o.r1 - o.r0) * (1 - (1 - k) ** 2), b = o.band * (1 - k * .5) + 2; g.translate(o.x, o.y); g.scale(1, .55);
      const rin = Math.max(0, r - b), gr = g.createRadialGradient(0, 0, rin, 0, 0, r + b); gr.addColorStop(0, rgba(o.c, 0)); gr.addColorStop(.5, rgba(o.c, .5 * fade)); gr.addColorStop(1, rgba(o.c, 0));
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r + b, 0, 6.283); g.arc(0, 0, rin, 0, 6.283, true); g.fill();
    } else if (o.k === 'seal' && img('ym-seal')) {   // 2026-12-14 사용자 그림: 적 발밑 판결 고리
      const ap = Math.min(1, o.t / .12), a = ap * (k < .7 ? 1 : (1 - k) / .3), W = (62 + 16 * o.s) * (1.25 - .25 * ap);
      const gl = g.createRadialGradient(o.x, o.y, 0, o.x, o.y, W * .6); gl.addColorStop(0, rgba(C.blood, .45 * a)); gl.addColorStop(1, rgba(C.blood, 0)); g.save(); g.translate(o.x, o.y); g.scale(1, .5); g.translate(-o.x, -o.y); g.fillStyle = gl; g.beginPath(); g.arc(o.x, o.y, W * .6, 0, 6.283); g.fill(); g.restore();
      dimg(g, 'ym-seal', o.x, o.y, W, { a });
    } else if (o.k === 'seal') {   // 판결 문양: 붉은 바탕 원 + 탁한 금 고리 조각 + 가운데 '判'
      const ap = Math.min(1, o.t / .12), a = ap * (k < .7 ? 1 : (1 - k) / .3), R = (30 + 10 * o.s) * (.7 + .3 * ap); g.translate(o.x, o.y); g.scale(1, .5);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, R); gr.addColorStop(0, rgba(C.blood, .5 * a)); gr.addColorStop(1, rgba(C.dark, .15 * a)); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R, 0, 6.283); g.fill();
      g.fillStyle = rgba(C.gold, .85 * a); for (let i = 0; i < 8; i++) { const a0 = i / 8 * 6.283 + o.t * .8, a1 = a0 + .55; g.beginPath(); g.arc(0, 0, R + 5, a0, a1); g.arc(0, 0, R - 1, a1, a0, true); g.closePath(); g.fill(); }
      g.scale(1, 1.6); g.fillStyle = rgba(C.goldL, .9 * a); g.font = `bold ${Math.round(R * .9)}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('判', 0, 1);
    } else if (o.k === 'smoke') {
      const r = o.r * (1 + k * 1.4), gr = g.createRadialGradient(o.x, o.y, 0, o.x, o.y, r); gr.addColorStop(0, rgba(o.c, .32 * fade)); gr.addColorStop(.5, rgba(o.c, .18 * fade)); gr.addColorStop(1, rgba(o.c, 0));
      g.fillStyle = gr; g.beginPath(); g.arc(o.x, o.y, r, 0, 6.283); g.fill();
    } else if (o.k === 'imgfx') {   // 그림 하나가 커지며 떠오르고 사라짐
      const ap = Math.min(1, o.t / (o.fin ?? .08)), a = (o.a0 ?? 1) * ap * (k < (o.hold ?? .4) ? 1 : (1 - k) / (1 - (o.hold ?? .4)));
      dimg(g, o.img, o.x, o.y - (o.rise || 0) * k, o.w * (1 + (o.grow || 0) * k), { ay: o.ay, a, rot: (o.rot || 0) + (o.vr || 0) * o.t, flip: o.flip, sy: o.sy, op: o.op });
    } else if (o.k === 'spirit') {   // 캐릭터 뒤로 떠오르는 염라 영체 (그림)
      const ap = Math.min(1, o.t / .14), a = ap * (k < .55 ? 1 : (1 - k) / .45), up = (1 - ap) * 20, by = o.y - 58 + up + Math.sin(o.t * 3) * 3, H = o.w * img(o.img)?.naturalHeight / (img(o.img)?.naturalWidth || 1) || o.w;   // 2026-12-14 사용자: 염라는 머리 위에 떠오름
      const gl = g.createRadialGradient(o.x, by - H * .5, 0, o.x, by - H * .5, o.w * .75); gl.addColorStop(0, rgba(C.blood, .35 * a)); gl.addColorStop(1, rgba(C.blood, 0)); g.fillStyle = gl; g.beginPath(); g.arc(o.x, by - H * .5, o.w * .75, 0, 6.283); g.fill();
      dimg(g, o.img, o.x, by, o.w * (.9 + .1 * ap), { ay: 1, a: a * (o.a0 ?? .9), flip: o.dir || 1 });
    } else if (o.k === 'trail') {   // 귀신참이 지나간 자리: 뒤로 갈수록 가늘고 옅은 검은 연기 띠
      const dx = o.x1 - o.x, dy = o.y1 - o.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, N = 18;
      for (const [wk, col, al] of [[1, C.jet2, .35], [.55, C.dark, .5]]) { g.fillStyle = rgba(col, al * fade); g.beginPath();
        for (let i = 0; i <= N; i++) { const f = i / N, w = (4 + 16 * f) * wk * (1 + .25 * Math.sin(f * 9 + o.t * 12)); const px = o.x + dx * f, py = o.y + dy * f; i ? g.lineTo(px + nx * w, py + ny * w) : g.moveTo(px + nx * w, py + ny * w); }
        for (let i = N; i >= 0; i--) { const f = i / N, w = (4 + 16 * f) * wk * (1 + .25 * Math.sin(f * 9 + o.t * 12)); g.lineTo(o.x + dx * f - nx * w, o.y + dy * f - ny * w); } g.closePath(); g.fill(); }
    } else if (o.k === 'fleck') {
      const a = Math.atan2(o.vy, o.vx); g.translate(o.x, o.y); g.rotate(a); g.globalAlpha = fade; g.fillStyle = C.crim; g.beginPath(); g.moveTo(o.s * 1.9, 0); g.lineTo(0, o.s * .5); g.lineTo(-o.s * 1.1, 0); g.lineTo(0, -o.s * .5); g.closePath(); g.fill();
    } else if (o.k === 'soul') {
      const wob = Math.sin(o.t * 8 + o.w) * 4; if (!ghost(g, o.x + wob, o.y, o.vx, o.vy, o.r * 3.4, Math.min(1, fade * 1.6), Math.floor(o.w * 10))) { g.translate(o.x + wob, o.y); g.rotate(Math.atan2(o.vy, o.vx || .01)); soulShape(g, o.r, Math.min(1, fade * 1.6)); }
    } else if (o.k === 'seek') {   // 몬스터에게서 빠져나와 문으로 빨려 드는 영혼
      const e = 1 - (1 - k) ** 2, x = o.x + (o.tx - o.x) * e, y = o.y + (o.ty - o.y) * e - Math.sin(k * Math.PI) * 30; if (!ghost(g, x, y, o.tx - o.x, o.ty - o.y, o.r * 3.6 * (1 - k * .45), Math.min(1, fade * 2), Math.floor(o.x))) { g.translate(x, y); g.rotate(Math.atan2(o.ty - o.y, o.tx - o.x)); soulShape(g, o.r * (1 - k * .5), Math.min(1, fade * 2)); }
    } else if (o.k === 'orbit') {
      const R = o.R * (o.shrink ? 1 - k * .55 : 1), an = o.a + o.t * o.sp, x = o.cx + Math.cos(an) * R, y = o.cy + Math.sin(an) * R * .45; if (!ghost(g, x, y, -Math.sin(an) * o.sp, Math.cos(an) * o.sp * .45, o.r * 3.4, Math.min(1, o.t / .15) * fade, Math.floor(o.a * 3))) { g.translate(x, y); g.rotate(an + Math.PI / 2); soulShape(g, o.r, Math.min(1, o.t / .15) * fade); }
    } else if (o.k === 'dflash') {
      const gr = g.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r); gr.addColorStop(0, rgba(C.crim, .6 * fade * fade)); gr.addColorStop(.5, rgba(C.blood, .3 * fade)); gr.addColorStop(1, rgba(C.dark, 0)); g.fillStyle = gr; g.beginPath(); g.arc(o.x, o.y, o.r, 0, 6.283); g.fill();
    } else if (o.k === 'slash') {   // 검붉은 검격: 칠흑 → 암적 → 핏빛 → 회백 날
      const lead = o.a0 + o.sweep * Math.min(1, (1 - (1 - Math.min(1, o.t / (o.life * .35))) ** 3)), tail = o.a0 + o.sweep * Math.max(0, (o.t - o.life * .3) / (o.life * .7)); g.translate(o.x, o.y); g.scale(o.dir, 1);
      if (lead > tail) { cres(g, o, lead, tail, o.r - o.w * .8, .6, C.jet2, .35, fade); cres(g, o, lead, tail, o.r, 1.35, C.jet, .7, fade); cres(g, o, lead, tail, o.r, 1.05, C.dark, .95, fade); cres(g, o, lead, tail, o.r + o.w * .12, .62, C.blood, .95, fade); cres(g, o, lead, tail, o.r + o.w * .24, .22, C.ash, .8, fade); }
    } else if (o.k === 'ringslash') {   // 원형 검격: 한 바퀴 도는 굵은 고리 면 (앞이 진하고 뒤로 사라짐)
      const lead = 6.6 * Math.min(1, o.t / (o.life * .55)), tail = Math.max(0, lead - 4.2) + 6.6 * Math.max(0, (o.t - o.life * .55) / (o.life * .45)); g.translate(o.x, o.y); g.scale(o.dir, .55);
      if (lead > tail) { const q = { w: o.w }; cres(g, q, lead, tail, o.r, 1.3, C.jet, .7, fade); cres(g, q, lead, tail, o.r, 1, C.dark, .95, fade); cres(g, q, lead, tail, o.r + o.w * .1, .55, C.blood, .95, fade); cres(g, q, lead, tail, o.r + o.w * .2, .2, C.ash, .75, fade); }
    } else if (o.k === 'wave') {   // 혼백참: 초승달 검기 (면 여러 겹) + 안에 엉킨 영혼
      g.translate(o.x, o.y); g.rotate(o.a); g.scale(1.6, 1.6);
      const cr = (ox, r, th, al, col) => { g.globalAlpha = al * Math.min(1, fade * 3); g.fillStyle = col; g.beginPath(); g.arc(ox, 0, r, -1.2, 1.2); g.arc(ox - th, 0, r * .9, 1.1, -1.1, true); g.closePath(); g.fill(); };
      cr(-16, 18, 9, .22, C.dark); cr(-7, 19, 10, .5, C.dark); cr(0, 20, 10, .95, C.jet); cr(1, 20, 6.5, .95, C.dark); cr(2, 20, 3.5, .95, C.blood); cr(3, 20, 1.4, .8, C.crim);
      for (let i = 0; i < 3; i++) { g.save(); g.translate(-6 - i * 3, (i - 1) * 9); g.globalAlpha = 1; soulShape(g, 3.2, .8 * Math.min(1, fade * 3), 0); g.restore(); }
    } else if (o.k === 'plume') {   // 균열에서 솟는 검붉은 기운 (불꽃 혀 면, 위로 올라가며 사라짐)
      const h = o.h * Math.sin(Math.min(1, k * 1.6) * Math.PI * .5), sw = Math.sin(o.t * 10 + o.sd) * 4; g.translate(o.x, o.y);
      for (const [wk, col, al] of [[1, C.jet, .5], [.68, C.dark, .8], [.38, C.blood, .85]]) { const w = o.w * wk * 1.3, hh = h * (.55 + wk * .45), tx = sw * 1.6, r = w * .45; g.globalAlpha = al * fade; g.fillStyle = col; g.beginPath(); g.moveTo(-w, 0); g.bezierCurveTo(-w * 1.1, -hh * .45, tx - r, -hh * .7, tx - r * .2, -hh + r); g.arc(tx, -hh + r, r * .8, Math.PI, 0); g.bezierCurveTo(tx + r, -hh * .7, w * 1.1, -hh * .45, w, 0); g.closePath(); g.fill(); }
    } else if (o.k === 'aura') {   // 염라의 위엄: 몸을 감싸는 검붉은 기운 (안개 + 혀 모양 면)
      const a = Math.min(1, o.t / .15) * (k < .85 ? 1 : (1 - k) / .15); g.translate(o.x, o.y);
      const base = g.createRadialGradient(0, -20, 0, 0, -20, o.r * 1.6); base.addColorStop(0, rgba(C.blood, .14 * a)); base.addColorStop(.6, rgba(C.dark, .12 * a)); base.addColorStop(1, rgba(C.jet, 0)); g.fillStyle = base; g.beginPath(); g.ellipse(0, -20, o.r * 1.5, o.r * 1.8, 0, 0, 6.283); g.fill();
      for (let i = 0; i < 6; i++) { const px = (i - 2.5) * o.r * .3, h = (30 + 14 * Math.sin(o.t * 7 + i * 1.9)) * (1 - Math.abs(i - 2.5) * .12), w = 6.5, sw = Math.sin(o.t * 5 + i) * 4;
        g.fillStyle = rgba(i % 2 ? C.blood : C.jet2, (i % 2 ? .38 : .3) * a); g.beginPath(); g.moveTo(px - w, -2); g.quadraticCurveTo(px - w * .6 + sw, -h * .6, px + sw * 1.5, -h); g.quadraticCurveTo(px + w * .6 + sw, -h * .55, px + w, -2); g.closePath(); g.fill(); }
    } else if (o.k === 'dome') {   // 명계의 가호: 검은 영혼이 모여 생긴 방벽
      const ap = Math.min(1, o.t / .35), a = ap * fade; g.translate(o.x, o.y - 24);
      const gr = g.createRadialGradient(0, 0, 10, 0, 0, 44); gr.addColorStop(0, rgba(C.jet, 0)); gr.addColorStop(.7, rgba(C.jet2, .3 * a)); gr.addColorStop(.92, rgba(C.dark, .55 * a)); gr.addColorStop(1, rgba(C.blood, 0)); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 40, 46, 0, 0, 6.283); g.fill();
    } else if (o.k === 'giant' && img('ym-atk')) {   // 2026-12-14 아비규환: 사용자 그림 — 등 뒤에서 거대한 염라가 튀어나와 검을 휘두름
      const ap = Math.min(1, o.t / .1), a = ap * (k < .5 ? 1 : (1 - k) / .5), lunge = Math.sin(Math.min(1, o.t / .3) * Math.PI / 2) * 26;
      const by = o.y - 54 - (1 - ap) * 20;   // 2026-12-14 사용자: 머리 위에 떠서 휘두름
      const gl = g.createRadialGradient(o.x, by - 80, 0, o.x, by - 80, 200); gl.addColorStop(0, rgba(C.blood, .4 * a)); gl.addColorStop(1, rgba(C.blood, 0)); g.fillStyle = gl; g.beginPath(); g.arc(o.x, by - 80, 200, 0, 6.283); g.fill();
      dimg(g, 'ym-atk', o.x + o.dir * lunge * .5, by, 320 * (.88 + .12 * ap), { ay: 1, ax: .5, a, flip: o.dir });
    } else if (o.k === 'giant') {   // 아비규환: 등 뒤 거대한 염라 영체 (면류관 · 넓은 어깨 · 검을 휘두르는 팔)
      const ap = Math.min(1, o.t / .12), a = ap * (k < .5 ? 1 : (1 - k) / .5), S = 1 + k * .12; g.translate(o.x, o.y - 10); g.scale(o.dir * S, S); g.globalAlpha = .5 * a;
      const body = g.createLinearGradient(0, -170, 0, 0); body.addColorStop(0, rgba(C.dark, .95)); body.addColorStop(.6, rgba(C.jet, .8)); body.addColorStop(1, rgba(C.jet, 0));
      g.fillStyle = body; g.beginPath(); g.moveTo(-70, 0); g.quadraticCurveTo(-78, -80, -46, -112); g.quadraticCurveTo(0, -124, 46, -112); g.quadraticCurveTo(78, -80, 70, 0); g.closePath(); g.fill();   // 어깨 · 도포
      g.fillStyle = rgba(C.dark, 1); g.beginPath(); g.ellipse(0, -138, 22, 26, 0, 0, 6.283); g.fill();   // 머리
      g.fillStyle = rgba(C.blood, .9); g.beginPath(); g.ellipse(-8, -140, 5, 2.6, -.3, 0, 6.283); g.ellipse(8, -140, 5, 2.6, .3, 0, 6.283); g.fill();   // 눈빛
      g.fillStyle = rgba(C.jet, 1); g.fillRect(-34, -170, 68, 8); g.fillStyle = rgba(C.gold, .9); g.fillRect(-34, -172, 68, 3);   // 면류관 판
      g.fillStyle = rgba(C.goldL, .85); for (let i = -3; i <= 3; i++) for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(i * 10, -158 + j * 7 + Math.sin(o.t * 12 + i) * 1.5, 2.1, 0, 6.283); g.fill(); }   // 구슬 줄
      const sw = -1.2 + Math.min(1, o.t / .3) * 4.2, ax = 46, ay = -100; g.save(); g.translate(ax, ay); g.rotate(sw);   // 검을 든 팔: 한 바퀴 휘두름
      g.fillStyle = rgba(C.jet, .95); g.beginPath(); g.moveTo(-8, -8); g.lineTo(60, -5); g.lineTo(60, 5); g.lineTo(-8, 8); g.closePath(); g.fill();
      g.fillStyle = rgba(C.blood, .9); g.beginPath(); g.moveTo(58, -6); g.lineTo(150, -2); g.lineTo(162, 0); g.lineTo(150, 3); g.lineTo(58, 6); g.closePath(); g.fill(); g.fillStyle = rgba(C.ash, .7); g.beginPath(); g.moveTo(64, -1.5); g.lineTo(156, 0); g.lineTo(64, 1.5); g.closePath(); g.fill();
      g.restore();
    } else if (o.k === 'scroll' && img('ym-scroll')) {   // 2026-12-14 사용자 그림: 말린 생사부가 돌며 나타나 쫙 펼쳐지고, 부적이 흩날림
      const a = k < .75 ? 1 : (1 - k) / .25;
      if (o.t < .28) dimg(g, 'ym-roll', o.x, o.y, 46, { rot: (1 - o.t / .28) * 6 + .6, a: Math.min(1, o.t / .08) });
      else { const u = Math.min(1, (o.t - .28) / .22), e = 1 - (1 - u) ** 3; if (!o.tl) { o.tl = 1; imgfx({ img: 'ym-talis', x: o.x, y: o.y + 6, w: 130, life: 1.1, grow: .5, rise: 26, fin: .1, hold: .3 }); }
        const gl = g.createRadialGradient(o.x, o.y, 0, o.x, o.y, 120); gl.addColorStop(0, rgba(C.goldL, .35 * a * e)); gl.addColorStop(1, rgba(C.goldL, 0)); g.fillStyle = gl; g.beginPath(); g.arc(o.x, o.y, 120, 0, 6.283); g.fill();
        dimg(g, 'ym-scroll', o.x, o.y + Math.sin(o.t * 3) * 3, 170, { sx: .08 + .92 * e, a }); }
    } else if (o.k === 'scroll') {   // 생사부: 공중에서 두루마리가 펼쳐짐
      const op = Math.min(1, o.t / .3), a = k < .75 ? 1 : (1 - k) / .25, w = 18 + 110 * (1 - (1 - op) ** 3), h = 62; g.translate(o.x, o.y); g.globalAlpha = a;
      g.fillStyle = rgba(C.jet, .35); g.fillRect(-w / 2 + 3, -h / 2 + 5, w, h);
      const pg = g.createLinearGradient(0, -h / 2, 0, h / 2); pg.addColorStop(0, '#e4d7bf'); pg.addColorStop(1, '#c6b493'); g.fillStyle = pg; g.fillRect(-w / 2, -h / 2, w, h);
      g.fillStyle = rgba(C.blood, .85); g.fillRect(-w / 2, -h / 2, w, 6); g.fillRect(-w / 2, h / 2 - 6, w, 6);
      if (op > .6) { g.globalAlpha = a * (op - .6) / .4; g.fillStyle = C.jet; g.font = 'bold 18px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('生 死', 0, -9); g.fillStyle = C.blood; g.font = 'bold 22px serif'; g.fillText('判', 0, 15); g.globalAlpha = a; }
      g.fillStyle = C.jet; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * w / 2, 0, 6, h / 2 + 6, 0, 0, 6.283); g.fill(); } g.fillStyle = C.gold; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * w / 2, -h / 2 - 7, 5, 4, 0, 0, 6.283); g.ellipse(sx * w / 2, h / 2 + 7, 5, 4, 0, 0, 6.283); g.fill(); }
    } else if (o.k === 'blade' && img('ym-sword')) {   // 2026-12-14 사용자 그림: 처형의 대검이 하늘에서 수직으로 꽂힘
      const te = o.t - (o.dl || 0); if (te < 0) { g.restore(); continue; }
      const S = o.s * .9 + .3, fall = Math.min(1, te / o.at), y = -440 * (1 - fall * fall), stay = Math.min(1, Math.max(0, (o.life - o.t) / .45)), al = Math.min(1, te / .06) * stay, BW = 40 * S, BH = BW * img('ym-sword').naturalHeight / img('ym-sword').naturalWidth, sink = te >= o.at ? BH * .2 : 0;
      if (te < o.at) { const tg = g.createLinearGradient(0, o.y + y - BH - 160, 0, o.y + y - BH * .4); tg.addColorStop(0, rgba(C.blood, 0)); tg.addColorStop(1, rgba(C.blood, .4 * al)); g.fillStyle = tg; g.fillRect(o.x - BW * .22, o.y + y - BH - 160, BW * .44, 160 + BH * .6); }
      else { const gl = g.createRadialGradient(o.x, o.y - BH * .4, 0, o.x, o.y - BH * .4, BH * .7); gl.addColorStop(0, rgba(C.blood, .4 * al)); gl.addColorStop(1, rgba(C.blood, 0)); g.fillStyle = gl; g.beginPath(); g.arc(o.x, o.y - BH * .4, BH * .7, 0, 6.283); g.fill(); }
      if (te >= o.at) { g.fillStyle = rgba(C.jet, .55 * al); g.beginPath(); g.ellipse(o.x, o.y + 1, BW * .32, BW * .1, 0, 0, 6.283); g.fill(); }   // 박힌 자리 패인 그림자
      g.save(); g.beginPath(); g.rect(o.x - BW * 2, o.y - 2000, BW * 4, 2002); g.clip();   // 발밑 선 아래는 안 그림 = 날 끝이 땅에 묻힘
      dimg(g, 'ym-sword', o.x, o.y + y + sink + (te >= o.at ? Math.min(1, (te - o.at) / .05) * 4 * S : 0), BW, { ay: 1, a: al, rot: o.tilt || 0 }); g.restore();
    } else if (o.k === 'blade') {   // 처형의 대검: 위에서 수직으로 떨어져 꽂힌 뒤 사라짐
      const S = o.s * .9 + .3, fall = Math.min(1, o.t / o.at), y = -420 * (1 - fall * fall), stay = o.t < o.at ? 1 : Math.max(0, 1 - (o.t - o.at) / (o.life - o.at)), al = Math.min(1, o.t / .08) * stay;
      g.translate(o.x, o.y + y); g.scale(S, S); g.globalAlpha = al;
      if (o.t < o.at) { const tg = g.createLinearGradient(0, -260, 0, -120); tg.addColorStop(0, rgba(C.blood, 0)); tg.addColorStop(1, rgba(C.blood, .35)); g.fillStyle = tg; g.fillRect(-14, -260, 28, 140); }   // 떨어지는 잔상 면
      const BL = 120; g.fillStyle = rgba(C.jet, .85); g.beginPath(); g.moveTo(-15, -BL); g.lineTo(15, -BL); g.lineTo(11, -10); g.lineTo(0, 6); g.lineTo(-11, -10); g.closePath(); g.fill();   // 날
      g.fillStyle = rgba(C.blood, .9); g.beginPath(); g.moveTo(-10, -BL); g.lineTo(10, -BL); g.lineTo(7, -14); g.lineTo(0, 0); g.lineTo(-7, -14); g.closePath(); g.fill();
      g.fillStyle = rgba(C.ash, .55); g.beginPath(); g.moveTo(-2, -BL); g.lineTo(2, -BL); g.lineTo(0, -10); g.closePath(); g.fill();
      g.fillStyle = C.gold; g.beginPath(); g.moveTo(-30, -BL - 2); g.quadraticCurveTo(0, -BL + 8, 30, -BL - 2); g.lineTo(26, -BL - 10); g.quadraticCurveTo(0, -BL - 2, -26, -BL - 10); g.closePath(); g.fill();   // 코등이
      g.fillStyle = C.jet; g.fillRect(-5, -BL - 46, 10, 38); g.fillStyle = C.gold; g.beginPath(); g.arc(0, -BL - 50, 7, 0, 6.283); g.fill();   // 손잡이 · 머리
    }
    g.restore();
  }
  if (layer === 1) { for (let i = L.length - 1; i >= 0; i--) if (L[i].t >= L[i].life) L.splice(i, 1); }
}
