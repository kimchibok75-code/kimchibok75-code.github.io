// 2026-12-14 💪 스트랭스 (마법사 전직, 사용자): 마법으로 몸을 강화해 싸우는 전사 컨셉 → 마법 빛 대신 흙먼지 · 돌 파편 · 충격파 · 큰 휘두르기
// 다른 직업 연출(game-vfx.js · game-jobfx.js)은 하나도 건드리지 않으려고 따로 만든 파일. game.html이 스트랭스일 때만 부름
//   strCast(id, o) 스킬을 쓰는 순간 · strHit(id, o) 맞는 순간 · strQuake(x, y, R) Lv.100 땅 치기 · strShock(x, y) Lv.110 낙하 충격파
//   strSwing(x, y, dir, i) 빅 스윙 · strShot(g, p, now) 날아가는 돌 · 지팡이 · 풍압 · strDraw(g, layer) 매 장면 (layer 0 바닥 / 1 위)
const PHONE = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
let ON = true, LV = 1, MAX = PHONE ? 220 : 480, last = 0;
const L = [];   // { k, x, y, t, life, ... }
export function strOn(on) { ON = !!on; if (!ON) L.length = 0; }
export function strLevel(k) { LV = k; MAX = Math.round((PHONE ? 220 : 480) * k); }
export function strClear() { L.length = 0; }
const rnd = (a, b) => a + Math.random() * (b - a);
const add = o => { if (!ON || L.length >= MAX) return; L.push({ t: 0, ...o }); };
const C = { dust: '#d8c19c', dustD: '#9c8462', rock: ['#8a6d4f', '#a3845f', '#6e5640', '#b89870'], fire: '#ffb15a', hot: '#ffe2a8', white: '#fff6e6' };

// ── 바닥 · 공중 조각들 ──
function dust(x, y, n, sp, r = 14, life = .7) { for (let i = 0; i < Math.round(n * LV); i++) { const a = rnd(0, 6.283), v = rnd(.3, 1) * sp; add({ k: 'dust', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .5 - rnd(0, 20), r: r * rnd(.6, 1.2), life: life * rnd(.7, 1.2), c: Math.random() < .5 ? C.dust : C.dustD }); } }
function rocks(x, y, n, sp, s = 5) { for (let i = 0; i < Math.round(n * LV); i++) { const a = rnd(0, 6.283), v = rnd(.4, 1) * sp; add({ k: 'rock', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .55, z: 0, vz: rnd(160, 380) * (sp / 260), s: s * rnd(.6, 1.4), rot: rnd(0, 6), vr: rnd(-12, 12), life: rnd(.7, 1.1), c: C.rock[i % 4], n: 5 + (i % 3) }); } }
function sparks(x, y, n, sp, c = C.hot) { for (let i = 0; i < Math.round(n * LV); i++) { const a = rnd(0, 6.283), v = rnd(.4, 1) * sp; add({ k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(.2, .4), c }); } }
function crack(x, y, r, life = 1.4, w = 1) {   // 둥글게 부서진 땅: 들쭉날쭉한 고리 + 바깥으로 뻗는 금
  const n = 26, pts = []; for (let i = 0; i < n; i++) pts.push(r * rnd(.9, 1.08));
  const rays = []; for (let i = 0; i < 9; i++) rays.push({ a: rnd(0, 6.283), l: r * rnd(.2, .45) });
  add({ k: 'crack', x, y, r, pts, rays, life, w });
}
function ring(x, y, r0, r1, life, c = C.dust, w = 10) { add({ k: 'ring', x, y, r0, r1, life, c, w }); }
function flash(x, y, r, life = .18, c = C.hot) { add({ k: 'flash', x, y, r, life, c }); }

// ── 스킬 쓰는 순간 ──
export function strCast(id, o) {
  const { x, y } = o, dir = o.dir || 1;
  switch (id) {
    case 'm_fire': add({ k: 'slash', x: x + dir * 4, y: y - 30, r: 74, dir, life: .36, a0: -2.5, sweep: 3.2, w: 32 }); dust(x, y, 6, 90, 10, .5); break;   // 충격파 스윙: 지팡이를 크게 휘두름
    case 'm_ice': dust(x, y, 8, 120, 12, .6); rocks(x, y, 4, 120, 4); break;   // 돌 던지기: 땅을 박차 돌을 뜯어 냄
    case 'm_shield': add({ k: 'aura', x, y, life: 1.6, r: 34 }); ring(x, y, 10, 70, .5, C.fire, 8); dust(x, y, 10, 160, 12, .7); flash(x, y - 26, 46, .25); break;   // 근성 방어: 힘을 주며 주황 기운
    case 'm_bolt': flash(x + dir * 20, y - 26, 30, .14, C.white); dust(x, y, 5, 80, 9, .4); break;   // 풍압 펀치: 주먹 끝 번쩍
    case 'm_heal': dust(x, y, 10, 140, 12, .6); ring(x, y, 8, 50, .4, C.dust, 6); break;   // 순간 투척: 자세 잡기
    case 'm_meteor': dust(x, y, 14, 200, 14, .7); ring(x, y, 10, 60, .35, C.dust, 8); break;   // 스매쉬: 뛰어오르며 흙먼지
  }
}
// ── 맞는 순간 ──
export function strHit(id, o) {
  const { tx, ty } = o, gy = o.gy ?? ty + 18;
  if ((id === 'm_fire' || id === 'm_ice') && !o.land) return;   // 날아가는 것은 닿을 때(land) 그림
  switch (id) {
    case 'wave': ring(tx, ty, 6, 46, .24, C.white, 7); ring(tx, ty, 4, 30, .2, C.fire, 5); flash(tx, ty, 34, .12, C.white); sparks(tx, ty, 7, 230); dust(tx, gy, 4, 90, 10, .45); break;   // 기본 공격 풍압: 퍽!
    case 'm_fire': ring(tx, ty, 6, 44, .3, C.white, 6); sparks(tx, ty, 8, 200); dust(tx, gy, 4, 70, 9, .4); break;
    case 'm_ice': rocks(tx, ty, 9, 220, 5); flash(tx, ty, 34, .16, C.white); dust(tx, gy, 6, 110, 11, .55); break;   // 돌이 부서짐
    case 'm_bolt': {   // 풍압: 앞 사람(px, py) → 목표로 바람 줄 + 둥근 충격
      const sx = o.px ?? o.x, sy = o.py ?? o.y; add({ k: 'wind', x: sx, y: sy, x1: tx, y1: ty, life: .28 }); ring(tx, ty, 8, 52, .3, C.white, 7); dust(tx, gy, 5, 90, 10, .45); break; }
    case 'm_meteor': crack(tx, gy, 62, 1.6, 1.3); ring(tx, gy, 14, 120, .5, C.dust, 14); ring(tx, gy, 10, 80, .35, C.white, 6); rocks(tx, gy, 16, 300, 6); dust(tx, gy, 16, 220, 16, .9); flash(tx, ty, 70, .2); break;   // 스매쉬
    case 'throw': rocks(tx, ty, 5, 150, 4); flash(tx, ty, 22, .12, C.white); break;   // 순간 투척 한 발
    case 'boom': crack(tx, gy, o.r * .8, 1.5, 1.2); ring(tx, gy, 16, o.r * 1.1, .5, C.dust, 16); ring(tx, gy, 12, o.r * .8, .32, C.white, 7); rocks(tx, gy, 20, 320, 6); dust(tx, gy, 20, 260, 17, 1); flash(tx, ty, o.r * .7, .22); break;   // Lv.120 지팡이가 꽂힌 자리
    case 'catch': ring(tx, gy, 8, 60, .3, C.fire, 7); dust(tx, gy, 8, 120, 12, .5); break;   // 지팡이를 낚아챔 · 날아온 몬스터가 떨어짐
    case 'bounce': { const s = o.s || 1; add({ k: 'slab', x: tx, y: gy, r: 20 * s + 8, life: .55 }); crack(tx, gy, 22 * s + 10, .9, .8); ring(tx, gy, 6, 34 * s + 10, .3, C.dust, 8); rocks(tx, gy, 6, 200, 5); dust(tx, gy, 6, 110, 11, .55); break; }   // 대지 진동: 몬스터 발밑 땅이 솟구쳐 튕김
  }
}
// Lv.100 대지 진동: 큰 원부터 안쪽으로 쿵 · 쿵 · 쿵 (i = 0 바깥 → 2 안쪽)
export function strQuake(x, y, R, i) {
  const r = R * [1, .68, .4][i] || R * .4;
  crack(x, y, r, 1.3, 1 + (2 - i) * .15); ring(x, y, r * .85, r * 1.08, .45, C.dust, 16 - i * 3); ring(x, y, r * .9, r * 1.02, .25, C.white, 5);
  for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283 + i; const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * .55; rocks(px, py, 1, 160, 5); dust(px, py, 1, 50, 14, .8); }
}
// 2026-12-14 사용자: 대지 진동 = 몸에서 땅을 타고 충격파가 파바바박 달려가 몬스터를 튕김. 한 번 땅을 찍고 → 몬스터마다 땅 위로 터지는 줄
export const STR_LINE_SP = 760;   // 충격파가 달려가는 속도 (px/초)
export function strSlam(x, y) { crack(x, y, 42, 1.1, 1.2); ring(x, y, 10, 90, .4, C.dust, 14); ring(x, y, 8, 60, .25, C.white, 6); rocks(x, y, 10, 260, 6); dust(x, y, 12, 200, 14, .8); flash(x, y - 10, 70, .2, C.white); }
export function strLine(x0, y0, x1, y1) {   // 땅을 따라 달려가는 충격파 (닿는 시간 = 거리 ÷ STR_LINE_SP)
  const d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(d / 26)), pts = [];
  for (let i = 1; i <= n; i++) { const k = i / n; pts.push({ x: x0 + (x1 - x0) * k + rnd(-6, 6), y: y0 + (y1 - y0) * k + rnd(-4, 4), at: d * k / STR_LINE_SP, hit: 0 }); }
  add({ k: 'qline', x: x0, y: y0, pts, life: d / STR_LINE_SP + .7 });
}
export function strFlyDust(x, y) { dust(x, y, 1, 30, 9, .5); }   // 날아가는 몬스터 꼬리
// Lv.110 낙하 강타: 바닥에 엄청난 충격파
export function strShock(x, y) {
  crack(x, y, 120, 2, 1.6); crack(x, y, 60, 1.8, 1.2);
  ring(x, y, 20, 300, .7, C.dust, 26); ring(x, y, 16, 220, .45, C.white, 10); ring(x, y, 10, 150, .35, C.fire, 8);
  rocks(x, y, 30, 420, 7); dust(x, y, 30, 340, 20, 1.2); flash(x, y - 20, 160, .28, C.white); sparks(x, y - 10, 20, 420);
}
// Lv.110 빅 스윙 (i 번째, 방향 번갈아)
export function strSwing(x, y, dir, i) {
  const d = i % 2 ? -dir : dir; add({ k: 'slash', x, y: y - 24, r: 110 + i * 8, dir: d, life: .4, a0: -2.6 + (i % 2) * .4, sweep: 3.6, w: 44 });
  add({ k: 'swing', x, y: y - 24, r: 92 + i * 6, dir: d, life: .26, a0: -2, w: 12, white: 1 });
  dust(x, y, 10, 220, 14, .6);
}
export function strSwingHit(tx, ty) { sparks(tx, ty, 6, 240); dust(tx, ty + 18, 3, 80, 9, .4); }
// 기본 공격: 지팡이를 위에서 크게 내려 휘두름 (두꺼운 주황 호 + 흰 칼바람 + 발밑 먼지)
export function strBasic(x, y, dir) {
  add({ k: 'slash', x: x + dir * 4, y: y - 30, r: 66, dir, life: .34, a0: -2.5, sweep: 3.1, w: 26 });   // 2026-12-14 사용자: 휘두름 흔적을 남겨 타격감 있게 → 두꺼운 흔적 + 잔상 줄 + 앞쪽 하얀 날
  dust(x + dir * 30, y + 2, 6, 120, 10, .45); sparks(x + dir * 40, y - 8, 4, 160);
}
// Lv.120 지팡이 투척 (던지는 순간)
export function strThrow(x, y, dir) { add({ k: 'swing', x, y: y - 26, r: 56, dir, life: .22, a0: -1.8, w: 20 }); dust(x, y, 10, 160, 12, .6); flash(x + dir * 18, y - 36, 40, .15, C.white); }

// ── 날아가는 것 (HT.shots의 st): 'rock' 돌 · 'staff' 지팡이 · 'wave' 풍압 ──
export function strShot(g, p, now) {
  g.save(); g.translate(p.x, p.y);
  if (p.st === 'staff') {   // 빙글빙글 도는 큰 지팡이 + 바람 꼬리
    g.rotate(now * 22); g.globalCompositeOperation = 'lighter';
    for (const [w, a] of [[26, .12], [14, .22]]) { g.strokeStyle = `rgba(255,190,110,${a})`; g.lineWidth = w; g.beginPath(); g.arc(0, 0, 30, 0, 6.283); g.stroke(); }
    g.globalCompositeOperation = 'source-over'; g.lineCap = 'round';
    g.strokeStyle = '#1f2a3a'; g.lineWidth = 9; g.beginPath(); g.moveTo(-34, 0); g.lineTo(34, 0); g.stroke();
    g.strokeStyle = '#7a5434'; g.lineWidth = 5.5; g.beginPath(); g.moveTo(-33, 0); g.lineTo(33, 0); g.stroke();
    g.fillStyle = '#1f2a3a'; g.beginPath(); g.arc(34, 0, 8.5, 0, 6.283); g.fill(); g.fillStyle = '#ffcf7a'; g.beginPath(); g.arc(34, 0, 6, 0, 6.283); g.fill();
  } else if (p.st === 'wave') {   // 지팡이를 휘둘러 생긴 풍압 (초승달)
    g.rotate(p.a); g.globalCompositeOperation = 'lighter'; if (p.big) g.scale(1.6, 1.6);
    for (const [w, a, r] of [[16, .14, 18], [10, .22, 16], [5, .55, 13]]) { g.strokeStyle = `rgba(255,236,200,${a})`; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(-6, 0, r, -1.1, 1.1); g.stroke(); }
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-34, -5); g.lineTo(-10, -5); g.moveTo(-30, 5); g.lineTo(-10, 5); g.stroke();
  } else {   // 돌: 테두리 있는 바위 덩이가 돌며 날아감 + 흙 꼬리
    const s = p.big ? 11 : 7; g.globalAlpha = .35; g.fillStyle = C.dust; g.beginPath(); g.ellipse(-s * 1.6 * Math.cos(p.a), -s * 1.6 * Math.sin(p.a), s * 1.3, s * .9, 0, 0, 6.283); g.fill(); g.globalAlpha = 1;
    g.rotate(now * 9 + (p.seed || 0)); g.fillStyle = '#1f2a3a'; poly(g, 0, 0, s + 2.2, 7, p.seed || 1); g.fill(); g.fillStyle = '#8f7152'; poly(g, 0, 0, s, 7, p.seed || 1); g.fill(); g.fillStyle = '#b39472'; poly(g, -s * .25, -s * .25, s * .45, 5, (p.seed || 1) + 3); g.fill();
  }
  g.restore();
}
function poly(g, x, y, r, n, seed) { g.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * 6.283, k = .75 + ((Math.sin(seed * 12.9 + i * 78.2) * 43758.5) % 1 + 1) % 1 * .3; const px = x + Math.cos(a) * r * k, py = y + Math.sin(a) * r * k; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); }
// 날아가는 중 흙먼지 꼬리 (돌 · 지팡이)
export function strShotTrail(p) { if (Math.random() < (p.st === 'staff' ? .7 : .35)) add({ k: 'dust', x: p.x, y: p.y, vx: rnd(-15, 15), vy: rnd(-15, 15), r: p.st === 'staff' ? 12 : 7, life: .35, c: C.dust }); }

// Lv.110 낙하 강타: 높이 뛰어 거꾸로 떨어지는 나를 그림 (draw = 캐릭터를 (0, 0)에 그리는 함수). k = 0 → 1 진행 (0 ~ .55 오름 · .55 ~ .8 떨어짐)
export function strLeapDraw(g, x, y, k, draw) {
  const up = k < .55 ? Math.sin(k / .55 * Math.PI / 2) : Math.max(0, 1 - (k - .55) / .25), h = up * 190, rot = k < .55 ? (k / .55) * Math.PI : Math.PI;
  g.save(); g.fillStyle = `rgba(31,42,58,${.25 * (1 - up * .6)})`; g.beginPath(); g.ellipse(x, y, 16 * (1 - up * .4), 5 * (1 - up * .4), 0, 0, 6.283); g.fill(); g.restore();
  g.save(); g.translate(x, y - h - 24); g.rotate(rot); g.translate(0, 24); draw(); g.restore();
  if (k > .55 && k < .8) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,220,170,.35)'; g.lineWidth = 6; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(x + i * 10, y - h - 60); g.lineTo(x + i * 10, y - h - 140); g.stroke(); } g.restore(); }
}

export function strDraw(g, layer) {
  const now = performance.now() / 1000; let dt = 0;
  if (layer === 0) { dt = last ? Math.min(.05, now - last) : 0; last = now; }
  for (const o of L) {
    if (layer === 0 && o.k === 'qline') for (const p of o.pts) if (!p.hit && o.t >= p.at) { p.hit = 1; rocks(p.x, p.y, 2, 150, 4); dust(p.x, p.y, 2, 70, 10, .5); add({ k: 'spike', x: p.x, y: p.y, life: .32, s: rnd(.8, 1.2) }); }
    if (layer === 0) { o.t += dt; if (o.vx != null) { o.x += o.vx * dt; o.y += o.vy * dt; o.vx *= Math.exp(-2.6 * dt); o.vy *= Math.exp(-2.6 * dt); } if (o.k === 'rock') { o.vz -= 900 * dt; o.z = Math.max(0, o.z + o.vz * dt); if (o.z === 0 && o.vz < 0) { o.vz *= -.3; o.vx *= .5; o.vy *= .5; } o.rot += o.vr * dt; } }
    const k = Math.min(1, o.t / o.life), fade = 1 - k;
    const ground = o.k === 'crack' || o.k === 'ring' || o.k === 'qline';
    if ((layer === 0) !== ground) continue;
    g.save();
    if (o.k === 'crack') {   // 들쭉날쭉한 금 + 패인 자국 (처음 0.1초에 쫙)
      const gr = Math.min(1, o.t / .1), a = k < .7 ? 1 : (1 - k) / .3; g.translate(o.x, o.y); g.scale(1, .55);
      g.globalAlpha = .28 * a; g.fillStyle = '#3c2c1c'; g.beginPath(); o.pts.forEach((r, i) => { const an = i / o.pts.length * 6.283, rr = r * gr; i ? g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr) : g.moveTo(Math.cos(an) * rr, Math.sin(an) * rr); }); g.closePath(); g.fill();
      g.globalAlpha = .85 * a; g.strokeStyle = '#2b1f14'; g.lineWidth = 4 * o.w; g.lineJoin = 'round'; g.stroke();
      g.strokeStyle = `rgba(255,190,110,${.6 * (1 - Math.min(1, o.t / .5))})`; g.lineWidth = 2 * o.w; g.stroke();
      g.strokeStyle = '#2b1f14'; g.lineWidth = 3 * o.w; for (const r of o.rays) { const r0 = o.r * gr, r1 = (o.r + r.l) * gr; g.beginPath(); g.moveTo(Math.cos(r.a) * r0, Math.sin(r.a) * r0); g.lineTo(Math.cos(r.a + .08) * (r0 + r1) / 2, Math.sin(r.a + .08) * (r0 + r1) / 2); g.lineTo(Math.cos(r.a) * r1, Math.sin(r.a) * r1); g.stroke(); }
    } else if (o.k === 'ring') {
      const r = o.r0 + (o.r1 - o.r0) * (1 - (1 - k) ** 2); g.translate(o.x, o.y); g.scale(1, .55); g.globalAlpha = .55 * fade; g.strokeStyle = o.c; g.lineWidth = o.w * fade + 1; g.beginPath(); g.arc(0, 0, r, 0, 6.283); g.stroke();
    } else if (o.k === 'dust') {
      g.globalAlpha = .55 * fade; g.fillStyle = o.c; g.beginPath(); g.arc(o.x, o.y, o.r * (1 + k * .9), 0, 6.283); g.fill();
    } else if (o.k === 'rock') {
      g.translate(o.x, o.y); g.globalAlpha = .25 * fade; g.fillStyle = '#1f2a3a'; g.beginPath(); g.ellipse(0, 0, o.s, o.s * .35, 0, 0, 6.283); g.fill();
      g.globalAlpha = Math.min(1, fade * 2); g.translate(0, -o.z); g.rotate(o.rot); g.fillStyle = '#1f2a3a'; poly(g, 0, 0, o.s + 1.6, o.n, o.s); g.fill(); g.fillStyle = o.c; poly(g, 0, 0, o.s, o.n, o.s); g.fill();
    } else if (o.k === 'spark') {
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = fade; g.strokeStyle = o.c; g.lineWidth = 2; g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(o.x - o.vx * .04, o.y - o.vy * .04); g.stroke();
    } else if (o.k === 'flash') {
      const gr = g.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r); gr.addColorStop(0, o.c); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.globalCompositeOperation = 'lighter'; g.globalAlpha = fade * fade; g.fillStyle = gr; g.beginPath(); g.arc(o.x, o.y, o.r, 0, 6.283); g.fill();
    } else if (o.k === 'swing') {   // 큰 휘두르기: 두꺼운 초승달이 펼쳐지며 사라짐
      const sweep = Math.min(1, o.t / (o.life * .45)), a0 = o.a0, a1 = a0 + 3.2 * sweep; g.translate(o.x, o.y); g.scale(o.dir, 1);
      if (!o.white) { g.globalCompositeOperation = 'lighter'; }
      for (const [w, al, c] of o.white ? [[o.w, .6 * fade, '#ffffff']] : [[o.w * 1.6, .16 * fade, '#ff9a3c'], [o.w, .38 * fade, '#ffc27a'], [o.w * .35, .8 * fade, '#fff2d8']]) { g.globalAlpha = al; g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, o.r, a0, a1); g.stroke(); }
    } else if (o.k === 'slash') {   // 휘두름 흔적: 앞날이 지나간 자리를 두꺼운 초승달로 남기고, 뒤로 갈수록 가늘고 흐리게 + 잔상 줄
      const lead = o.a0 + o.sweep * Math.min(1, (1 - (1 - Math.min(1, o.t / (o.life * .35))) ** 3)), tail = o.a0 + o.sweep * Math.max(0, (o.t - o.life * .3) / (o.life * .7)); g.translate(o.x, o.y); g.scale(o.dir, 1);
      if (lead > tail) {
        const cres = (wk, col, al, comp) => { g.globalCompositeOperation = comp; g.globalAlpha = al * fade; g.fillStyle = col; g.beginPath(); const N = 24;   // 꼬리는 가늘고 앞날은 두꺼운 초승달 면
          for (let i = 0; i <= N; i++) { const a = tail + (lead - tail) * i / N, f = (i / N) ** 1.4, rr = o.r + o.w * wk * f * .5; i ? g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
          for (let i = N; i >= 0; i--) { const a = tail + (lead - tail) * i / N, f = (i / N) ** 1.4, rr = o.r - o.w * wk * f * .5; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
          g.closePath(); g.fill(); };
        cres(1.25, '#a8401a', .55, 'source-over'); cres(1, '#f07a2c', .85, 'source-over'); cres(.62, '#ffc070', .95, 'source-over'); cres(.28, '#fff6e2', .95, 'source-over');   // 밝은 바닥에서도 잘 보이게 덮어 칠함
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = .95 * fade; g.strokeStyle = '#ffffff'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, o.r + o.w * .42, tail + (lead - tail) * .45, lead); g.stroke();   // 바깥 하얀 날
        g.globalAlpha = .45 * fade; g.strokeStyle = '#ffe2b8'; g.lineWidth = 2;   // 잔상 줄 (안 · 바깥)
        for (const k of [-.5, -.28, .38, .6]) { g.beginPath(); g.arc(0, 0, o.r + o.w * k, tail + (lead - tail) * .25, lead); g.stroke(); }
        const ex = Math.cos(lead) * o.r, ey = Math.sin(lead) * o.r, gr = g.createRadialGradient(ex, ey, 0, ex, ey, o.w * .8); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,190,110,0)');   // 앞날 번쩍
        g.globalAlpha = fade; g.fillStyle = gr; g.beginPath(); g.arc(ex, ey, o.w * .8, 0, 6.283); g.fill();
      }
    } else if (o.k === 'qline') {   // 지나간 자리: 갈라진 금 줄
      g.globalAlpha = .8 * (k < .7 ? 1 : (1 - k) / .3); g.strokeStyle = '#2b1f14'; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(o.x, o.y);
      for (const p of o.pts) { if (o.t < p.at) break; g.lineTo(p.x, p.y); } g.stroke();
      g.strokeStyle = `rgba(255,190,110,${.5 * fade})`; g.lineWidth = 1.5; g.stroke();
    } else if (o.k === 'spike') {   // 땅이 툭 솟구치는 돌 송곳 (파바바박)
      const up = Math.sin(Math.min(1, k * 1.8) * Math.PI) * 22 * o.s, w = 9 * o.s; g.translate(o.x, o.y);
      g.globalAlpha = Math.min(1, fade * 2); g.fillStyle = '#1f2a3a'; g.beginPath(); g.moveTo(-w - 2, 1); g.lineTo(0, -up - 3); g.lineTo(w + 2, 1); g.closePath(); g.fill();
      g.fillStyle = '#9b7b57'; g.beginPath(); g.moveTo(-w, 0); g.lineTo(0, -up); g.lineTo(w, 0); g.closePath(); g.fill(); g.fillStyle = '#b8996f'; g.beginPath(); g.moveTo(-w * .5, 0); g.lineTo(0, -up); g.lineTo(-w * .1, 0); g.closePath(); g.fill();
    } else if (o.k === 'slab') {   // 튕겨 오른 땅판: 순간 솟았다 떨어짐
      const up = Math.sin(Math.min(1, k * 1.6) * Math.PI) * o.r * .9; g.translate(o.x, o.y);
      g.globalAlpha = .3 * fade; g.fillStyle = '#1f2a3a'; g.beginPath(); g.ellipse(0, 0, o.r, o.r * .42, 0, 0, 6.283); g.fill();
      g.globalAlpha = Math.min(1, fade * 2); g.translate(0, -up); g.rotate(Math.sin(k * 9) * .15); g.fillStyle = '#1f2a3a'; g.beginPath(); g.ellipse(0, 0, o.r + 2, o.r * .45 + 2, 0, 0, 6.283); g.fill();
      g.fillStyle = '#9b7b57'; g.beginPath(); g.ellipse(0, 0, o.r, o.r * .45, 0, 0, 6.283); g.fill(); g.fillStyle = '#7a5e42'; g.fillRect(-o.r, 0, o.r * 2, o.r * .25); g.fillStyle = '#b8996f'; g.beginPath(); g.ellipse(-o.r * .2, -o.r * .08, o.r * .5, o.r * .16, 0, 0, 6.283); g.fill();
    } else if (o.k === 'aura') {   // 근성 방어: 몸에서 솟는 주황 기운
      g.globalCompositeOperation = 'lighter'; const a = Math.min(1, o.t / .15) * fade;
      for (let i = 0; i < 7; i++) { const an = i / 7 * 6.283 + o.t * 2, px = o.x + Math.cos(an) * o.r * .6, h = 26 + 14 * Math.sin(o.t * 9 + i); g.globalAlpha = .3 * a; g.strokeStyle = i % 2 ? '#ffb15a' : '#ffe2a8'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(px, o.y - 6); g.lineTo(px, o.y - 6 - h); g.stroke(); }
    } else if (o.k === 'wind') {   // 풍압: 굵은 바람 줄 몇 가닥
      g.globalCompositeOperation = 'lighter'; const dx = o.x1 - o.x, dy = o.y1 - o.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, pr = Math.min(1, o.t / (o.life * .5));
      for (let i = -2; i <= 2; i++) { g.globalAlpha = (.5 - Math.abs(i) * .1) * fade; g.strokeStyle = i ? '#fff0d8' : '#ffffff'; g.lineWidth = i ? 3 : 6; g.lineCap = 'round'; const ox = nx * i * 7, oy = ny * i * 7; g.beginPath(); g.moveTo(o.x + ox, o.y + oy); g.lineTo(o.x + dx * pr + ox * .4, o.y + dy * pr + oy * .4); g.stroke(); }
    }
    g.restore();
  }
  if (layer === 1) { for (let i = L.length - 1; i >= 0; i--) if (L[i].t >= L[i].life) L.splice(i, 1); }
}
