// 2026-12-14 💪 스트랭스 (마법사 전직, 사용자): 마법으로 몸을 강화해 싸우는 전사 컨셉 → 마법 빛 대신 흙먼지 · 돌 파편 · 충격파 · 큰 휘두르기
// 다른 직업 연출(game-vfx.js · game-jobfx.js)은 하나도 건드리지 않으려고 따로 만든 파일. game.html이 스트랭스일 때만 부름
// 2026-12-14 사용자: 유치해 보이면 안 됨 · 선을 쓰면 허접해 보임 → 모두 면(채운 모양)으로, 색은 흙 · 황토 · 상아 위주로 차분하게 다시 그림
//   strCast(id, o) 스킬을 쓰는 순간 · strHit(id, o) 맞는 순간 · strSlam · strLine Lv.100 땅 찍기 · strShock(x, y) Lv.110 착지 충격파
//   strSwing(x, y, dir, i) 빅 스윙 · strShot(g, p, now) 날아가는 돌 · 지팡이 · 풍압 · strDraw(g, layer) 매 장면 (layer 0 바닥 / 1 위)
const PHONE = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
let ON = true, LV = 1, MAX = PHONE ? 220 : 480, last = 0;
const L = [];   // { k, x, y, t, life, ... }
export function strOn(on) { ON = !!on; if (!ON) L.length = 0; }
export function strLevel(k) { LV = k; MAX = Math.round((PHONE ? 220 : 480) * k); }
export function strClear() { L.length = 0; }
const rnd = (a, b) => a + Math.random() * (b - a);
const add = o => { if (!ON || L.length >= MAX) return; L.push({ t: 0, ...o }); };
// 색: 먹 · 고동 · 흙 · 황토 · 모래 · 상아 + 아주 살짝 데운 황토 (주황 원색은 안 씀)
const C = { ink: '#211811', umber: '#4a3322', earth: '#6e5038', ochre: '#a47a4c', sand: '#c8ad86', bone: '#ece2cd', heat: '#c98f55', dust: '#b9a587', dustD: '#8c775b', rock: ['#7d6449', '#94785a', '#665139', '#a98d6b'] };
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

// ── 조각들 ──
function dust(x, y, n, sp, r = 14, life = .7) { for (let i = 0; i < Math.round(n * LV); i++) { const a = rnd(0, 6.283), v = rnd(.3, 1) * sp; add({ k: 'dust', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .5 - rnd(0, 20), r: r * rnd(.7, 1.25), life: life * rnd(.75, 1.2), c: Math.random() < .6 ? C.dust : C.dustD }); } }
function rocks(x, y, n, sp, s = 5) { for (let i = 0; i < Math.round(n * LV); i++) { const a = rnd(0, 6.283), v = rnd(.4, 1) * sp; add({ k: 'rock', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .55, z: 0, vz: rnd(160, 380) * (sp / 260), s: s * rnd(.6, 1.4), rot: rnd(0, 6), vr: rnd(-12, 12), life: rnd(.7, 1.1), c: C.rock[i % 4], n: 5 + (i % 3) }); } }
function chips(x, y, n, sp) { for (let i = 0; i < Math.round(n * LV); i++) { const a = rnd(0, 6.283), v = rnd(.5, 1) * sp; add({ k: 'chip', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7, life: rnd(.18, .32), s: rnd(2.5, 4.5) }); } }   // 작은 돌 부스러기 (마름모 면)
function crater(x, y, r, life = 1.4, w = 1) {   // 패인 자리 + 갈라진 틈(쐐기 면) + 들린 땅 조각
  const n = 22, pts = []; for (let i = 0; i < n; i++) pts.push(r * rnd(.86, 1.08));
  const rays = []; for (let i = 0; i < 7; i++) {   // 땅이 찢어진 틈: 지그재그로 꺾이며 가늘어지는 길 + 잔가지 (단위 = r)
    const path = (a0, r0, len, n) => { const P = [[Math.cos(a0) * r0, Math.sin(a0) * r0, 1]]; let a = a0, x = P[0][0], y = P[0][1]; for (let s = 1; s <= n; s++) { a += (s % 2 ? 1 : -1) * rnd(.25, .6); const st = len / n * rnd(.7, 1.3); x += Math.cos(a) * st; y += Math.sin(a) * st; P.push([x, y, rnd(.55, 1.15)]); } return P; };
    const a0 = i / 7 * 6.283 + rnd(-.3, .3), main = path(a0, .04, rnd(1.35, 1.75), 5), br = [];
    for (let b = 0; b < (Math.random() < .5 ? 1 : 0); b++) { const at = main[3]; const ba = a0 + (Math.random() < .5 ? -1 : 1) * rnd(.5, 1); const P = path(ba, 0, rnd(.15, .25), 2); br.push(P.map(q => [q[0] + at[0], q[1] + at[1], q[2] * .6])); }
    rays.push({ main, br, b: r * rnd(.2, .27) });
  }
  const plates = []; for (let i = 0; i < 7; i++) plates.push({ a: rnd(0, 6.283), s: r * rnd(.09, .15) });
  add({ k: 'crater', x, y, r, pts, rays, plates, life, w });
}
function shock(x, y, r0, r1, life, c = C.sand, band = 14) { add({ k: 'shock', x, y, r0, r1, life, c, band }); }   // 퍼지는 충격파 띠 (면)
function flash(x, y, r, life = .16) { add({ k: 'flash', x, y, r, life }); }

// ── 스킬 쓰는 순간 ──
export function strCast(id, o) {
  const { x, y } = o, dir = o.dir || 1;
  switch (id) {
    case 'm_fire': add({ k: 'slash', x: x + dir * 4, y: y - 30, r: 74, dir, life: .38, a0: -2.5, sweep: 3.2, w: 30 }); dust(x + dir * 20, y, 6, 90, 11, .5); break;   // 충격파 스윙
    case 'm_ice': dust(x, y, 8, 120, 12, .6); rocks(x, y, 4, 120, 4); break;   // 돌 던지기: 땅을 박차 돌을 뜯어 냄
    case 'm_shield': add({ k: 'aura', x, y, life: 1.6, r: 30 }); shock(x, y, 8, 64, .5, C.heat, 12); dust(x, y, 10, 150, 13, .7); break;   // 근성 방어
    case 'm_bolt': dust(x + dir * 14, y, 5, 80, 10, .4); break;   // 풍압 펀치
    case 'm_heal': dust(x, y, 8, 120, 12, .6); shock(x, y, 6, 44, .35, C.dust, 8); break;   // 순간 투척
    case 'm_meteor': dust(x, y, 12, 190, 15, .7); shock(x, y, 8, 56, .35, C.dust, 10); break;   // 스매쉬: 뛰어오름
  }
}
// ── 맞는 순간 ──
export function strHit(id, o) {
  const { tx, ty } = o, gy = o.gy ?? ty + 18;
  if ((id === 'm_fire' || id === 'm_ice') && !o.land) return;   // 날아가는 것은 닿을 때(land) 그림
  switch (id) {
    case 'wave': add({ k: 'burst', x: tx, y: ty, r: 30, life: .22 }); chips(tx, ty, 6, 220); dust(tx, gy, 3, 80, 10, .45); break;   // 기본 공격 풍압: 퍽
    case 'm_fire': add({ k: 'burst', x: tx, y: ty, r: 36, life: .26 }); chips(tx, ty, 8, 220); dust(tx, gy, 4, 80, 10, .45); break;
    case 'm_ice': rocks(tx, ty, 9, 220, 5); add({ k: 'burst', x: tx, y: ty, r: 30, life: .2 }); dust(tx, gy, 6, 110, 12, .55); break;   // 돌이 부서짐
    case 'm_bolt': { const sx = o.px ?? o.x, sy = o.py ?? o.y; add({ k: 'wind', x: sx, y: sy, x1: tx, y1: ty, life: .3 }); add({ k: 'burst', x: tx, y: ty, r: 34, life: .24 }); dust(tx, gy, 5, 90, 11, .45); break; }   // 풍압
    case 'm_meteor': crater(tx, gy, 58, 1.6, 1.2); shock(tx, gy, 12, 120, .5, C.sand, 18); rocks(tx, gy, 16, 300, 6); dust(tx, gy, 16, 220, 17, .9); flash(tx, ty, 60, .18); break;   // 스매쉬
    case 'throw': rocks(tx, ty, 5, 150, 4); add({ k: 'burst', x: tx, y: ty, r: 22, life: .18 }); break;   // 순간 투척 한 발
    case 'boom': crater(tx, gy, o.r * .8, 1.5, 1.1); shock(tx, gy, 14, o.r * 1.15, .5, C.sand, 20); rocks(tx, gy, 20, 320, 6); dust(tx, gy, 20, 260, 18, 1); flash(tx, ty, o.r * .6, .2); break;   // Lv.120 지팡이가 꽂힌 자리
    case 'catch': shock(tx, gy, 8, 56, .3, C.dust, 10); dust(tx, gy, 8, 120, 12, .5); break;   // 지팡이를 낚아챔 · 날아온 몬스터가 떨어짐
    case 'bounce': { const s = o.s || 1; add({ k: 'slab', x: tx, y: gy, r: 20 * s + 8, life: .55 }); crater(tx, gy, 22 * s + 10, .9, .8); shock(tx, gy, 6, 34 * s + 10, .3, C.dust, 10); rocks(tx, gy, 6, 200, 5); dust(tx, gy, 6, 110, 12, .55); break; }   // 대지 진동: 발밑 땅이 튕김
  }
}
// (예전) 큰 원부터 안쪽으로 — 지금은 안 씀 (strSlam · strLine)
export function strQuake(x, y, R, i) { const r = R * ([1, .68, .4][i] || .4); crater(x, y, r * .5, 1.3, 1); shock(x, y, r * .8, r, .45, C.dust, 16); }
// 대지 진동: 땅을 찍으면 몸에서 땅을 타고 충격파가 파바바박 몬스터까지
export const STR_LINE_SP = 760;   // 충격파가 달려가는 속도 (px/초)
export function strSlam(x, y) { crater(x, y, 40, 1.1, 1.1); shock(x, y, 10, 92, .42, C.sand, 16); rocks(x, y, 10, 260, 6); dust(x, y, 12, 200, 15, .8); flash(x, y - 10, 60, .18); }
export function strLine(x0, y0, x1, y1) {   // 닿는 시간 = 거리 ÷ STR_LINE_SP
  const d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(d / 26)), pts = [];
  for (let i = 1; i <= n; i++) { const k = i / n; pts.push({ x: x0 + (x1 - x0) * k + rnd(-6, 6), y: y0 + (y1 - y0) * k + rnd(-4, 4), at: d * k / STR_LINE_SP, hit: 0 }); }
  add({ k: 'qline', x: x0, y: y0, pts, life: d / STR_LINE_SP + .7 });
}
export function strFlyDust(x, y) { dust(x, y, 1, 30, 10, .5); }   // 날아가는 몬스터 꼬리
// Lv.110 낙하 강타: 착지할 때 충격파
export function strShock(x, y) {
  crater(x, y, 110, 2, 1.5); crater(x, y, 54, 1.8, 1.1);
  shock(x, y, 20, 300, .7, C.sand, 30); shock(x, y, 16, 200, .45, C.bone, 14);
  rocks(x, y, 30, 420, 7); dust(x, y, 30, 340, 22, 1.2); flash(x, y - 20, 140, .24); chips(x, y - 10, 16, 380);
}
// Lv.110 (예전) 빅 스윙
export function strSwing(x, y, dir, i) { const d = i % 2 ? -dir : dir; add({ k: 'slash', x, y: y - 24, r: 110 + i * 8, dir: d, life: .42, a0: -2.6 + (i % 2) * .4, sweep: 3.6, w: 42 }); dust(x, y, 10, 220, 15, .6); }
export function strSwingHit(tx, ty) { chips(tx, ty, 6, 240); dust(tx, ty + 18, 3, 80, 10, .4); }
// 기본 공격: 지팡이를 위에서 크게 내려 휘두름 (휘두름 흔적)
export function strBasic(x, y, dir) { add({ k: 'slash', x: x + dir * 4, y: y - 30, r: 66, dir, life: .34, a0: -2.5, sweep: 3.1, w: 26 }); dust(x + dir * 30, y + 2, 5, 120, 11, .45); }
// Lv.120 지팡이 투척 (던지는 순간)
export function strThrow(x, y, dir) { add({ k: 'slash', x: x + dir * 4, y: y - 30, r: 60, dir, life: .28, a0: -2.2, sweep: 2.6, w: 24 }); dust(x, y, 10, 160, 13, .6); }

// ── 날아가는 것 (HT.shots의 st): 'rock' 돌 · 'staff' 지팡이 · 'wave' 풍압 ──
function staffShape(g, len, w) {   // 지팡이: 둥근 막대 면 + 머리 장식
  const r = w / 2; g.beginPath(); g.moveTo(-len, -r); g.lineTo(len, -r); g.arc(len, 0, r, -Math.PI / 2, Math.PI / 2); g.lineTo(-len, r); g.arc(-len, 0, r, Math.PI / 2, Math.PI * 1.5); g.closePath();
}
export function strShot(g, p, now) {
  g.save(); g.translate(p.x, p.y);
  if (p.st === 'staff') {   // 빙글빙글 도는 큰 지팡이: 지나간 각도에 흐린 잔상 면 + 바람 원판
    const rot = now * 22, gr = g.createRadialGradient(0, 0, 0, 0, 0, 44); gr.addColorStop(0, rgba(C.bone, .32)); gr.addColorStop(.7, rgba(C.sand, .14)); gr.addColorStop(1, rgba(C.sand, 0));
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 44, 0, 6.283); g.fill();
    for (const [da, a] of [[-.5, .18], [-.25, .3]]) { g.save(); g.rotate(rot + da); g.globalAlpha = a; g.fillStyle = C.sand; staffShape(g, 36, 10); g.fill(); g.restore(); }
    g.rotate(rot); g.fillStyle = '#5e3f27'; staffShape(g, 36, 8); g.fill(); g.fillStyle = '#8d6440'; g.fillRect(-34, -3, 68, 2);
    g.fillStyle = '#c9a36a'; g.beginPath(); g.arc(38, 0, 7, 0, 6.283); g.fill(); g.fillStyle = rgba(C.bone, .8); g.beginPath(); g.arc(36, -2.5, 2.5, 0, 6.283); g.fill();
  } else if (p.st === 'wave') {   // 풍압: 반투명 초승달 면 (앞이 진하고 뒤로 흐린 잔상 두 겹)
    g.rotate(p.a); if (p.big) g.scale(1.5, 1.5);
    const cres = (ox, r, th, a, col) => { g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.arc(ox, 0, r, -1.15, 1.15); g.arc(ox - th, 0, r * .92, 1.05, -1.05, true); g.closePath(); g.fill(); };
    cres(-16, 15, 7, .18, C.sand); cres(-8, 16, 8, .32, C.sand); cres(0, 17, 9, .75, C.bone); cres(0, 17, 4, .9, '#fffaf0');
  } else {   // 돌: 면을 나눈 바위 덩이 + 흙 꼬리
    const s = p.big ? 11 : 7, gr = g.createRadialGradient(-s * 1.6 * Math.cos(p.a), -s * 1.6 * Math.sin(p.a), 0, -s * 1.6 * Math.cos(p.a), -s * 1.6 * Math.sin(p.a), s * 1.8); gr.addColorStop(0, rgba(C.dust, .45)); gr.addColorStop(1, rgba(C.dust, 0));
    g.fillStyle = gr; g.beginPath(); g.arc(-s * 1.6 * Math.cos(p.a), -s * 1.6 * Math.sin(p.a), s * 1.8, 0, 6.283); g.fill();
    g.rotate(now * 9 + (p.seed || 0)); rockFace(g, s, p.seed || 1, '#8a6f52');
  }
  g.restore();
}
function poly(g, x, y, r, n, seed) { g.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * 6.283, k = .75 + ((Math.sin(seed * 12.9 + i * 78.2) * 43758.5) % 1 + 1) % 1 * .3; const px = x + Math.cos(a) * r * k, py = y + Math.sin(a) * r * k; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); }
function rockFace(g, s, seed, col) {   // 바위: 어두운 바탕 면 + 본 색 + 윗면 밝은 면 (빛 받는 쪽)
  g.fillStyle = col; poly(g, 0, 0, s, 7, seed); g.fill();
  g.fillStyle = rgba(C.bone, .35); g.beginPath(); g.moveTo(-s * .7, -s * .1); g.lineTo(-s * .1, -s * .75); g.lineTo(s * .45, -s * .35); g.lineTo(-s * .05, -s * .05); g.closePath(); g.fill();
  g.fillStyle = rgba(C.ink, .35); g.beginPath(); g.moveTo(s * .7, 0); g.lineTo(s * .1, s * .7); g.lineTo(-s * .3, s * .35); g.closePath(); g.fill();
}
// 날아가는 중 흙먼지 꼬리 (돌 · 지팡이)
export function strShotTrail(p) { if (Math.random() < (p.st === 'staff' ? .7 : .35)) add({ k: 'dust', x: p.x, y: p.y, vx: rnd(-15, 15), vy: rnd(-15, 15), r: p.st === 'staff' ? 13 : 8, life: .35, c: C.dust }); }

// Lv.110 낙하 강타: 높이 뛰어 거꾸로 떨어지는 나를 그림 (draw = 캐릭터를 (0, 0)에 그리는 함수). k = 0 → 1 (0 ~ .55 오름 · .55 ~ .8 떨어짐)
export function strLeapDraw(g, x, y, k, draw) {
  const up = k < .55 ? Math.sin(k / .55 * Math.PI / 2) : Math.max(0, 1 - (k - .55) / .25), h = up * 190, rot = k < .55 ? (k / .55) * Math.PI : Math.PI;
  g.save(); g.fillStyle = `rgba(31,42,58,${.25 * (1 - up * .6)})`; g.beginPath(); g.ellipse(x, y, 16 * (1 - up * .4), 5 * (1 - up * .4), 0, 0, 6.283); g.fill(); g.restore();
  if (k > .55 && k < .8) {   // 떨어질 때 몸 위로 남는 흐린 잔상 면 (선 대신)
    g.save(); const gr = g.createLinearGradient(x, y - h - 150, x, y - h - 20); gr.addColorStop(0, rgba(C.bone, 0)); gr.addColorStop(1, rgba(C.bone, .45)); g.fillStyle = gr;
    g.beginPath(); g.moveTo(x - 6, y - h - 150); g.lineTo(x + 6, y - h - 150); g.lineTo(x + 18, y - h - 20); g.lineTo(x - 18, y - h - 20); g.closePath(); g.fill(); g.restore();
  }
  g.save(); g.translate(x, y - h - 24); g.rotate(rot); g.translate(0, 24); draw(); g.restore();
}

export function strDraw(g, layer) {
  const now = performance.now() / 1000; let dt = 0;
  if (layer === 0) { dt = last ? Math.min(.05, now - last) : 0; last = now; }
  for (const o of L) {
    if (layer === 0 && o.k === 'qline') for (const p of o.pts) if (!p.hit && o.t >= p.at) { p.hit = 1; rocks(p.x, p.y, 2, 150, 4); dust(p.x, p.y, 2, 70, 11, .5); add({ k: 'spike', x: p.x, y: p.y, life: .34, s: rnd(.8, 1.2), f: Math.random() < .5 ? 1 : -1 }); }
    if (layer === 0) { o.t += dt; if (o.vx != null) { o.x += o.vx * dt; o.y += o.vy * dt; o.vx *= Math.exp(-2.6 * dt); o.vy *= Math.exp(-2.6 * dt); } if (o.k === 'rock') { o.vz -= 900 * dt; o.z = Math.max(0, o.z + o.vz * dt); if (o.z === 0 && o.vz < 0) { o.vz *= -.3; o.vx *= .5; o.vy *= .5; } o.rot += o.vr * dt; } }
    const k = Math.min(1, o.t / o.life), fade = 1 - k;
    const ground = o.k === 'crater' || o.k === 'shock' || o.k === 'qline';
    if ((layer === 0) !== ground) continue;
    g.save();
    if (o.k === 'crater') {   // 패인 자리: 가운데 어둡고 가장자리로 흙색 · 갈라진 틈은 끝이 뾰족한 쐐기 면 · 들린 땅 조각
      const gr0 = Math.min(1, o.t / .1), a = k < .7 ? 1 : (1 - k) / .3; g.translate(o.x, o.y); g.scale(1, .55);
      const R = o.r * gr0, pg = g.createRadialGradient(0, 0, 0, 0, 0, R); pg.addColorStop(0, rgba(C.ink, .55 * a)); pg.addColorStop(.6, rgba(C.umber, .4 * a)); pg.addColorStop(1, rgba(C.earth, 0));
      g.fillStyle = pg; g.beginPath(); o.pts.forEach((r, i) => { const an = i / o.pts.length * 6.283, rr = r * gr0; i ? g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr) : g.moveTo(Math.cos(an) * rr, Math.sin(an) * rr); }); g.closePath(); g.fill();
      g.fillStyle = rgba(C.umber, .6 * a);
      for (const r of o.rays) for (const P of [r.main, ...r.br]) {   // 찢어진 틈: 아래 어두운 틈 면 + 한쪽에 밝은 턱 면
        const grow = Math.min(1, o.t / .18), pts = P.map(q => [q[0] * o.r * grow, q[1] * o.r * grow, .8 + q[2] * .3]), n = pts.length;
        const edge = (wk, sh) => { const L = [], Rr = []; for (let i = 0; i < n; i++) { const p = pts[i], q = pts[Math.min(n - 1, i + 1)], s = pts[Math.max(0, i - 1)], dx = q[0] - s[0], dy = q[1] - s[1], d = Math.hypot(dx, dy) || 1, w = r.b * wk * p[2] * (1 - i / (n - 1)) ** .7 * .5; L.push([p[0] - dy / d * w + sh, p[1] + dx / d * w - sh]); Rr.push([p[0] + dy / d * w * .6 + sh, p[1] - dx / d * w * .6 - sh]); }
          g.beginPath(); L.forEach((v, i) => i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])); for (let i = n - 1; i >= 0; i--) g.lineTo(Rr[i][0], Rr[i][1]); g.closePath(); g.fill(); };
        g.fillStyle = rgba(C.sand, .45 * a); edge(1.5, -1.6);   // 들린 턱 (빛 받는 쪽)
        g.fillStyle = rgba(C.umber, .75 * a); edge(1.1, 0); g.fillStyle = rgba(C.ink, .7 * a); edge(.55, .4);   // 틈 · 깊은 속
      }
      for (const p of o.plates) {   // 가장자리에 밀려 쌓인 흙 둔덕: 둥글고 불규칙한 덩이 (그늘 아래 · 빛 위)
        const px = Math.cos(p.a) * R * 1.02, py = Math.sin(p.a) * R * 1.02, s = p.s * gr0 * 1.1; g.save(); g.translate(px, py);
        g.fillStyle = rgba(C.umber, .45 * a); poly(g, 0, s * .2, s, 9, p.a * 7); g.fill();
        g.fillStyle = rgba(C.ochre, .6 * a); poly(g, -s * .1, 0, s * .82, 9, p.a * 7 + 2); g.fill();
        g.fillStyle = rgba(C.sand, .5 * a); poly(g, -s * .25, -s * .2, s * .45, 8, p.a * 7 + 5); g.fill(); g.restore(); }
    } else if (o.k === 'shock') {   // 퍼지는 충격파 띠: 안 · 밖으로 흐려지는 고리 면
      const r = o.r0 + (o.r1 - o.r0) * (1 - (1 - k) ** 2), b = o.band * (1 - k * .5) + 2; g.translate(o.x, o.y); g.scale(1, .55);
      const rin = Math.max(0, r - b), gr = g.createRadialGradient(0, 0, rin, 0, 0, r + b); gr.addColorStop(0, rgba(o.c, 0)); gr.addColorStop(.5, rgba(o.c, .55 * fade)); gr.addColorStop(1, rgba(o.c, 0));
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r + b, 0, 6.283); g.arc(0, 0, rin, 0, 6.283, true); g.fill();
    } else if (o.k === 'dust') {   // 흙먼지: 가장자리가 흐린 덩이
      const r = o.r * (1 + k * .9), gr = g.createRadialGradient(o.x, o.y, 0, o.x, o.y, r); gr.addColorStop(0, rgba(o.c, .5 * fade)); gr.addColorStop(.6, rgba(o.c, .32 * fade)); gr.addColorStop(1, rgba(o.c, 0));
      g.fillStyle = gr; g.beginPath(); g.arc(o.x, o.y, r, 0, 6.283); g.fill();
    } else if (o.k === 'rock') {
      g.translate(o.x, o.y); g.globalAlpha = .22 * fade; g.fillStyle = '#1f2a3a'; g.beginPath(); g.ellipse(0, 0, o.s, o.s * .35, 0, 0, 6.283); g.fill();
      g.globalAlpha = Math.min(1, fade * 2); g.translate(0, -o.z); g.rotate(o.rot); rockFace(g, o.s, o.s * 3 + o.n, o.c);
    } else if (o.k === 'chip') {   // 작은 부스러기: 날아가는 방향으로 긴 마름모 면
      const a = Math.atan2(o.vy, o.vx); g.translate(o.x, o.y); g.rotate(a); g.globalAlpha = fade; g.fillStyle = C.bone; g.beginPath(); g.moveTo(o.s * 1.8, 0); g.lineTo(0, o.s * .5); g.lineTo(-o.s * 1.2, 0); g.lineTo(0, -o.s * .5); g.closePath(); g.fill();
    } else if (o.k === 'flash') {   // 아주 짧고 은은한 번쩍임
      const gr = g.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r); gr.addColorStop(0, rgba(C.bone, .55 * fade * fade)); gr.addColorStop(1, rgba(C.bone, 0)); g.fillStyle = gr; g.beginPath(); g.arc(o.x, o.y, o.r, 0, 6.283); g.fill();
    } else if (o.k === 'burst') {   // 맞은 자리: 바깥으로 벌어지는 별 모양 면 (상아) + 가운데 흐린 원
      const r = o.r * (.5 + k * .8); g.translate(o.x, o.y); g.rotate(o.x * .01);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, rgba(C.bone, .7 * fade)); gr.addColorStop(1, rgba(C.bone, 0)); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 6.283); g.fill();
      g.fillStyle = rgba(C.bone, .85 * fade); g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, a2 = a + .39, R1 = r * (i % 2 ? .85 : 1.15); g.lineTo(Math.cos(a) * R1, Math.sin(a) * R1); g.lineTo(Math.cos(a2) * r * .3, Math.sin(a2) * r * .3); } g.closePath(); g.fill();
    } else if (o.k === 'slash') {   // 휘두름 흔적: 꼬리는 가늘고 앞날은 굵은 초승달 면 (흙 → 황토 → 상아), 안쪽에 흐린 잔상 면 두 겹
      const lead = o.a0 + o.sweep * Math.min(1, (1 - (1 - Math.min(1, o.t / (o.life * .35))) ** 3)), tail = o.a0 + o.sweep * Math.max(0, (o.t - o.life * .3) / (o.life * .7)); g.translate(o.x, o.y); g.scale(o.dir, 1);
      if (lead > tail) {
        const cres = (rr0, wk, col, al) => { g.globalAlpha = al * fade; g.fillStyle = col; g.beginPath(); const N = 26;
          for (let i = 0; i <= N; i++) { const a = tail + (lead - tail) * i / N, f = (i / N) ** 1.5, rr = rr0 + o.w * wk * f * .5; i ? g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
          for (let i = N; i >= 0; i--) { const a = tail + (lead - tail) * i / N, f = (i / N) ** 1.5, rr = rr0 - o.w * wk * f * .5; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
          g.closePath(); g.fill(); };
        cres(o.r - o.w * .95, .55, C.sand, .2); cres(o.r - o.w * .5, .75, C.sand, .3);   // 잔상
        cres(o.r, 1.3, C.umber, .5); cres(o.r, 1.05, C.ochre, .85); cres(o.r + o.w * .12, .62, C.sand, .9); cres(o.r + o.w * .2, .26, C.bone, .95);
        const ex = Math.cos(lead) * o.r, ey = Math.sin(lead) * o.r, gr = g.createRadialGradient(ex, ey, 0, ex, ey, o.w * .75); gr.addColorStop(0, rgba(C.bone, .8 * fade)); gr.addColorStop(1, rgba(C.bone, 0));   // 앞날 끝
        g.globalAlpha = 1; g.fillStyle = gr; g.beginPath(); g.arc(ex, ey, o.w * .75, 0, 6.283); g.fill();
      }
    } else if (o.k === 'qline') {   // 지나간 자리: 끝으로 갈수록 가늘어지는 갈라진 틈 면
      const reach = o.pts.filter(p => o.t >= p.at); if (reach.length) {
        const a = .85 * (k < .7 ? 1 : (1 - k) / .3), P = [{ x: o.x, y: o.y }, ...reach], side = (i, s) => { const p = P[i], q = P[Math.min(P.length - 1, i + 1)], r = P[Math.max(0, i - 1)], dx = q.x - r.x, dy = q.y - r.y, d = Math.hypot(dx, dy) || 1, w = (6 - 4 * i / P.length) * (i % 2 ? .7 : 1); return [p.x - dy / d * w * s, p.y + dx / d * w * s]; };
        for (const [wk, col, al] of [[1, C.ink, a], [.45, C.umber, a]]) { g.fillStyle = rgba(col, al); g.beginPath(); for (let i = 0; i < P.length; i++) { const [x, y] = side(i, wk); i ? g.lineTo(x, y) : g.moveTo(x, y); } for (let i = P.length - 1; i >= 0; i--) { const [x, y] = side(i, -wk); g.lineTo(x, y); } g.closePath(); g.fill(); }
      }
    } else if (o.k === 'spike') {   // 땅이 툭 솟구치는 돌 송곳: 빛 받는 면 · 그늘 면 두 쪽
      const up = Math.sin(Math.min(1, k * 1.8) * Math.PI) * 24 * o.s, w = 9 * o.s; g.translate(o.x, o.y); g.scale(o.f, 1);
      g.globalAlpha = Math.min(1, fade * 2);
      g.fillStyle = '#5c4632'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-1, -up); g.lineTo(w, 0); g.closePath(); g.fill();
      g.fillStyle = '#a3876a'; g.beginPath(); g.moveTo(-w, 0); g.lineTo(-1, -up); g.lineTo(0, 0); g.closePath(); g.fill();
    } else if (o.k === 'slab') {   // 튕겨 오른 땅판: 윗면 · 옆면
      const up = Math.sin(Math.min(1, k * 1.6) * Math.PI) * o.r * .9; g.translate(o.x, o.y);
      g.globalAlpha = .28 * fade; g.fillStyle = '#1f2a3a'; g.beginPath(); g.ellipse(0, 0, o.r, o.r * .42, 0, 0, 6.283); g.fill();
      g.globalAlpha = Math.min(1, fade * 2); g.translate(0, -up); g.rotate(Math.sin(k * 9) * .15);
      g.fillStyle = '#4e3b2a'; g.beginPath(); g.ellipse(0, o.r * .14, o.r, o.r * .45, 0, 0, Math.PI); g.fill();
      g.fillStyle = '#9a7e5c'; g.beginPath(); g.ellipse(0, 0, o.r, o.r * .42, 0, 0, 6.283); g.fill();
      g.fillStyle = rgba(C.bone, .25); g.beginPath(); g.ellipse(-o.r * .25, -o.r * .1, o.r * .45, o.r * .14, 0, 0, 6.283); g.fill();
    } else if (o.k === 'aura') {   // 근성 방어: 몸을 감싸고 솟는 열기 (불꽃 혀 면, 데운 황토 · 상아)
      const a = Math.min(1, o.t / .15) * fade; g.translate(o.x, o.y);
      const base = g.createRadialGradient(0, -16, 0, 0, -16, o.r * 1.5); base.addColorStop(0, rgba(C.heat, .4 * a)); base.addColorStop(1, rgba(C.heat, 0)); g.fillStyle = base; g.beginPath(); g.ellipse(0, -16, o.r * 1.5, o.r * 1.7, 0, 0, 6.283); g.fill();
      for (let i = 0; i < 6; i++) { const px = (i - 2.5) * o.r * .32, h = (30 + 16 * Math.sin(o.t * 8 + i * 1.7)) * (1 - Math.abs(i - 2.5) * .12), w = 7, sw = Math.sin(o.t * 6 + i) * 4;
        g.fillStyle = rgba(i % 2 ? C.heat : C.bone, (i % 2 ? .55 : .45) * a); g.beginPath(); g.moveTo(px - w, -2); g.quadraticCurveTo(px - w * .6 + sw, -h * .6, px + sw * 1.5, -h); g.quadraticCurveTo(px + w * .6 + sw, -h * .55, px + w, -2); g.closePath(); g.fill(); }
    } else if (o.k === 'wind') {   // 풍압: 손에서 목표로 넓어지는 바람 원뿔 면 (세 겹)
      const dx = o.x1 - o.x, dy = o.y1 - o.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, pr = Math.min(1, o.t / (o.life * .5)), ex = o.x + dx * pr, ey = o.y + dy * pr;
      for (const [w0, w1, al, col] of [[5, 30, .32, C.sand], [3, 18, .6, C.bone], [1.5, 8, .9, '#fffaf0']]) { g.fillStyle = rgba(col, al * fade); g.beginPath(); g.moveTo(o.x + nx * w0, o.y + ny * w0); g.lineTo(ex + nx * w1, ey + ny * w1); g.quadraticCurveTo(ex + dx / d * w1 * .8, ey + dy / d * w1 * .8, ex - nx * w1, ey - ny * w1); g.lineTo(o.x - nx * w0, o.y - ny * w0); g.closePath(); g.fill(); }
    }
    g.restore();
  }
  if (layer === 1) { for (let i = L.length - 1; i >= 0; i--) if (L[i].t >= L[i].life) L.splice(i, 1); }
}
