// 2026-12-27 사용자: 내려찍기를 훨씬 멋있게 (미리보기로 먼저 확인받은 그대로). 시간 t(초)만으로 모든 모양이 정해짐 → 어떤 기기에서도 같은 박자
//  웅크림 → 팍 튀어 오름 → 몸을 돌리며 빛이 팟 → 순식간에 낙하 → 충격파 · 솟는 땅판 · 튀는 돌 → 몬스터가 닿는 순서대로 퍽 퍽 퍽
//  테두리 선은 쓰지 않음 (사용자: 피격 효과의 검은 테두리가 어색함) — 빛과 면으로만
//  쓰는 법: slamStart(뛰는 순간) · slamTick(매 장면) · slamLand(닿은 순간) · slamHit(맞은 몬스터) · slamPaint(그리기, layer 이름)
//  웅크림 0 ~ .17 → 튀어 오름 ~ .46 → 몸을 돌림 · 빛 .56 → 낙하 .67 → 충돌 .75
export const SL = { go: .17, top: .46, glint: .56, drop: .67, hit: .75, end: 2.35, H: 205 };
const TAU = Math.PI * 2, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), pr = (t, a, b) => cl((t - a) / (b - a)), out3 = k => 1 - (1 - k) ** 3, out5 = k => 1 - (1 - k) ** 5, io = k => k * k * (3 - 2 * k), back = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2, mix = (a, b, k) => a + (b - a) * k;
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };

// ── 한 번만 그려 두는 그림: 먼지 덩이 (모양 5 × 사라지는 단계 8) · 바위 10 · 빛 ──
let ART = null;
function art() {
  if (ART) return ART; const R = rng(77), puff = [], rock = [];
  for (let v = 0; v < 5; v++) {
    const lobes = [[0, 0, 27]]; const n = 7 + v % 3; for (let i = 0; i < n; i++) { const a = i / n * TAU + R() * .5, d = 17 + R() * 9; lobes.push([Math.cos(a) * d, Math.sin(a) * d * .86, 11 + R() * 9]); }
    const die = lobes.map((_, i) => i ? .42 + R() * .5 : .5);
    const row = []; for (let s = 0; s < 8; s++) { const k = s / 7, c = cv(112, 112), g = c.getContext('2d'); g.translate(56, 56);
      const L = (dx, dy, f, col) => { g.fillStyle = col; g.beginPath(); lobes.forEach(([x, y, r], i) => { const z = cl((k - die[i] + .3) / .42), rr = Math.max(0, r * f * (1 - z * z) * (1 - k * .12)); if (rr < .4) return; const X = x * (1 + k * .22) + dx * (1 - z), Y = y * (1 + k * .22) + dy * (1 - z); g.moveTo(X + rr, Y); g.arc(X, Y, rr, 0, TAU); }); g.fill(); };
      L(0, 0, 1, '#7a6753'); g.globalCompositeOperation = 'source-atop'; L(-2.5, -5, .93, '#a8927a'); L(-5, -10, .78, '#cdbb9f'); L(-8, -15, .52, '#eee1c8');
      row.push(c); }
    puff.push(row);
  }
  for (let v = 0; v < 10; v++) {   // 바위: 윗면 · 앞면 · 옆면으로 나눈 덩이 + 먹색 테두리
    const c = cv(72, 72), g = c.getContext('2d'); g.translate(36, 36); const n = 6 + v % 3, P = []; for (let i = 0; i < n; i++) { const a = i / n * TAU + (R() - .5) * .45, r = 20 + R() * 8; P.push([Math.cos(a) * r, Math.sin(a) * r * .88]); }
    const m = [-3 + R() * 6, -5 + R() * 5], path = Q => { g.beginPath(); Q.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); };
    g.lineJoin = 'round'; const pal = v % 2 ? ['#d8c3a0', '#a98c69', '#7b614a', '#523e31'] : ['#c9bcae', '#988a7d', '#6c6058', '#473e3a']; g.strokeStyle = pal[3]; g.lineWidth = 3; path(P); g.stroke();
    for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n], a = Math.atan2(p[1] + q[1], p[0] + q[0]), l = Math.cos(a + 2.1); g.fillStyle = pal[l > .55 ? 0 : l > -.1 ? 1 : l > -.7 ? 2 : 3]; path([p, q, m]); g.fill(); g.strokeStyle = g.fillStyle; g.lineWidth = .8; g.stroke(); }
    rock.push(c);
  }
  const glow = (r, st) => { const c = cv(r * 2, r * 2), g = c.getContext('2d'), G = g.createRadialGradient(r, r, 0, r, r, r); st.forEach(([o, k]) => G.addColorStop(o, k)); g.fillStyle = G; g.fillRect(0, 0, r * 2, r * 2); return c; };
  return ART = { puff, rock, gold: glow(128, [[0, 'rgba(255,250,232,1)'], [.16, 'rgba(255,232,170,.78)'], [.42, 'rgba(255,170,72,.3)'], [1, 'rgba(230,100,30,0)']]), white: glow(64, [[0, 'rgba(255,255,255,1)'], [.35, 'rgba(255,248,226,.7)'], [1, 'rgba(255,225,160,0)']]) };
}
// ── 쪼개진 땅 (2026-12-27 사용자가 후보 3개 중 1번을 고름): 큰 판으로 갈라지고 판마다 다르게 기울어 빛을 받음. 틈은 가운데일수록 깊고 안쪽 벽이 보임. 몇 장만 미리 그려 두고 돌려 씀
const DR = 310, PHD = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, DN = PHD ? 2 : 4, DEC = [];
function decal(v) {
  if (DEC[v]) return DEC[v]; const K = PHD ? 1.25 : 2, R = rng((v + 1) * 911 + 5), r = (a, b) => a + R() * (b - a), W = cv(DR * 2 * K, DR * K), H = cv(DR * 2 * K, DR * K), g = W.getContext('2d'), h = H.getContext('2d');
  for (const c of [g, h]) { c.setTransform(K, 0, 0, K * .5, DR * K, DR * K / 2); c.lineJoin = 'round'; }
  const poly = (Q, p = new Path2D()) => { let ar = 0; Q.forEach((q, i) => { const n = Q[(i + 1) % Q.length]; ar += q[0] * n[1] - n[0] * q[1]; }); if (ar < 0) Q = [...Q].reverse(); Q.forEach((q, i) => i ? p.lineTo(...q) : p.moveTo(...q)); p.closePath(); return p; }, rad = (c, a, b, S) => { const G = c.createRadialGradient(0, 0, a, 0, 0, b); S.forEach(([o, k]) => G.addColorStop(o, k)); return G; };
  const rift = (path, P, w0, w1, j = .12, st = 17) => { const Q = []; P.forEach((p, i) => { Q.push(p); const n = P[i + 1]; if (n) { const d = Math.hypot(n[0] - p[0], n[1] - p[1]), c = Math.max(1, Math.round(d / st)); for (let q = 1; q < c; q++) { const k = q / c, o = r(-j, j) * d / c * 2; Q.push([mix(p[0], n[0], k) - (n[1] - p[1]) / d * o, mix(p[1], n[1], k) + (n[0] - p[0]) / d * o]); } } });
  const n = Q.length - 1, A = [], B = []; Q.forEach((p, i) => { const q = Q[Math.min(n, i + 1)], b = Q[Math.max(0, i - 1)], dx = q[0] - b[0], dy = q[1] - b[1], d = Math.hypot(dx, dy) || 1, w = mix(w0, w1, i / n) * r(.72, 1.28); A.push([p[0] - dy / d * w, p[1] + dx / d * w]); B.push([p[0] + dy / d * w * r(.7, 1), p[1] - dx / d * w * r(.7, 1)]); }); poly(A.concat(B.reverse()), path); return Q; };
  const branch = (path, x, y, a, len, w, n, gen) => { const P = [[x, y]]; let c = a; for (let i = 0; i < n; i++) { c = a + r(-.42, .42); const s = len / n * r(.75, 1.25); x += Math.cos(c) * s; y += Math.sin(c) * s; P.push([x, y]); if (gen && i > 0 && i < n - 1 && R() < .72) branch(path, x, y, c + (R() < .5 ? -1 : 1) * r(.5, 1.05), len * r(.22, .4), w * (1 - i / n) * .62, 3, gen - 1); } rift(path, P, w, .4); };
  const carve = (gap, d1, d2, cols, lip) => {   // 틈을 입체로: 앞턱 빛 · 뒤턱 그늘 · 보이는 안쪽 벽 · 어둠 (가운데일수록 깊게)
  g.save(); g.translate(0, -2.6); g.fillStyle = 'rgba(22,13,8,.42)'; g.fill(gap); g.restore(); const B = [0, 62, 98, 134, 172, 214, 400];
  for (let i = 5; i >= 0; i--) { const f = [1, .84, .66, .5, .36, .24][i], C = new Path2D(); C.arc(0, 0, B[i + 1], 0, TAU); if (i) C.arc(0, 0, B[i], 0, TAU, true); g.save(); g.clip(C); g.save(); g.translate(0, d1 * f * .8 + 1.1); g.fillStyle = `rgba(250,228,188,${lip * (.45 + .55 * f)})`; g.fill(gap); g.restore(); g.save(); g.clip(gap); g.fillStyle = cols[0]; g.fillRect(-DR, -DR, DR * 2, DR * 2); g.translate(0, d1 * f); g.fillStyle = cols[1]; g.fill(gap); g.translate(0, d2 * f); g.fillStyle = cols[2]; g.fill(gap); g.restore(); g.restore(); } };
  const pebbles = (n, d0, d1, s0, s1) => { g.save(); g.setTransform(K, 0, 0, K, DR * K, DR * K / 2); const rk = art().rock; for (let i = 0; i < n; i++) { const a = r(0, TAU), d = r(d0, d1), s = r(s0, s1) * (R() < .12 ? 1.7 : 1), x = Math.cos(a) * d, y = Math.sin(a) * d * .5; g.fillStyle = 'rgba(16,10,6,.42)'; g.beginPath(); g.ellipse(x + 1, y + s * .34, s * .7, s * .32, 0, 0, TAU); g.fill(); g.save(); g.translate(x, y); g.rotate(r(0, 6)); g.drawImage(rk[R() * 10 | 0], -s * .8, -s * .8, s * 1.6, s * 1.6); g.restore(); } g.restore(); };
  const glow = (gap, S, blur, reach) => { h.shadowColor = 'rgba(255,120,30,.95)'; h.shadowBlur = blur * K; h.fillStyle = rad(h, 0, reach, S); h.fill(gap); h.fill(gap); h.shadowBlur = 0; };
  const HOT = [[0, '#fff8e0'], [.18, '#ffdf94'], [.45, '#ff9d3a'], [.75, 'rgba(240,96,24,.75)'], [1, 'rgba(210,60,10,0)']];
  const M = 9, RG = [30, 74, 128, 190, 262], ang = Array.from({ length: M }, (_, i) => (i + r(-.24, .24)) / M * TAU), pt = ang.map(a0 => RG.map(d => { const a = a0 + r(-.1, .1), q = d * r(.88, 1.12); return [Math.cos(a) * q, Math.sin(a) * q]; })), end = ang.map((_, i) => i % 3 === 0 ? 4 : i % 3 === 1 ? 3 : 2), gap = new Path2D(), cells = [];
  for (let i = 0; i < M; i++) { const n = (i + 1) % M, e = Math.min(end[i], end[n]); branch(gap, ...pt[i][end[i]], ang[i] + r(-.2, .2), r(40, 80), 2.4, 3, 1); rift(gap, [[Math.cos(ang[i]) * 14, Math.sin(ang[i]) * 14], ...pt[i].slice(0, end[i] + 1)], 10, 2.4);
    for (let k = 1; k <= 3; k++) { if (k > e) break; const f = r(.3, .7), b = r(.9, 1.12), m = [mix(pt[i][k][0], pt[n][k][0], f) * b, mix(pt[i][k][1], pt[n][k][1], f) * b]; const cut = k < 3 || R() < .5; if (cut) rift(gap, [pt[i][k], m, pt[n][k]], [0, 6, 4.4, 2.4][k], [0, 5, 3.4, 1.4][k]); if (cut) cells.push({ P: [pt[i][k - 1], pt[n][k - 1], pt[n][k], m, pt[i][k]], k }); } }
  poly(Array.from({ length: 12 }, (_, i) => { const d = r(24, 38); return [Math.cos(i / 12 * TAU) * d, Math.sin(i / 12 * TAU) * d]; }), gap);
  g.fillStyle = rad(g, 0, 215, [[0, 'rgba(20,12,8,.5)'], [.5, 'rgba(34,22,14,.26)'], [1, 'rgba(50,34,22,0)']]); g.beginPath(); g.arc(0, 0, 215, 0, TAU); g.fill();
  for (const c of cells) { let x = 0, y = 0; c.P.forEach(p => { x += p[0] / 5; y += p[1] / 5; }); const a = Math.atan2(y, x) + (R() < .35 ? Math.PI : 0) + r(-.5, .5), d = 24 + c.k * 9, f = [0, 1, .85, .55][c.k] * r(.75, 1.15), G = g.createLinearGradient(x + Math.cos(a) * d, y + Math.sin(a) * d, x - Math.cos(a) * d, y - Math.sin(a) * d); G.addColorStop(0, `rgba(255,240,210,${.52 * f})`); G.addColorStop(.42, `rgba(255,236,204,${.1 * f})`); G.addColorStop(.62, `rgba(22,13,8,${.12 * f})`); G.addColorStop(1, `rgba(18,10,6,${.62 * f})`); g.fillStyle = G; g.fill(poly(c.P)); }
  carve(gap, 7, 8, [rad(g, 0, 240, [[0, '#b98a5c'], [.4, '#94694a'], [1, '#614734']]), '#53392a', '#120b07'], .85); pebbles(54, 30, 235, 3, 7); glow(gap, HOT, PHD ? 7 : 12, 275);
  return DEC[v] = { cold: W, hot: H };
}
const img = (g, c, x, y, w, h = w, rot = 0, a = 1) => { if (a <= .004 || w <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x, y); if (rot) g.rotate(rot); g.drawImage(c, -w / 2, -h / 2, w, h); g.restore(); };
const puffAt = (g, v, k, x, y, r, rot, a = 1) => { if (k < 0 || k >= 1) return; img(g, art().puff[v][Math.min(7, Math.floor(k * 8))], x, y, r * 2.5, r * 2.5, rot, a); };

// ── 자세: h 높이 · sx, sy 눌림 · rot 몸 돌리기(발밑이 아니라 몸 가운데 기준) · sw 지팡이 (null 그냥 듦 · 1 머리 뒤 → 0 앞 아래) ──
export function slamPose(t, E) {
  const H = E?.H ?? SL.H, P = { h: 0, sx: 1, sy: 1, rot: 0, sw: null, lean: 0 };
  if (t < 0) return P;
  if (t < SL.go) { const k = t < .11 ? out3(t / .11) : 1, q = t > .11 ? Math.sin(t * 190) * .012 : 0; P.sy = 1 - .4 * k + q; P.sx = 1 + .3 * k - q; P.lean = -.1 * k; P.sw = mix(.5, .92, k); return P; }   // 꾸욱
  if (t < SL.hit) {
    const u = pr(t, SL.go, SL.top), st = pr(t, SL.go, SL.go + .05) * (1 - pr(t, SL.go + .07, SL.top)); P.h = H * out3(u) + 9 * io(pr(t, SL.top, SL.drop)); P.sy = 1 + .5 * st; P.sx = 1 - .3 * st;
    P.sw = .97; P.rot = TAU * io(pr(t, .3, .59)) - .38 * io(pr(t, .57, .64));   // 앞으로 한 바퀴 돌고 몸을 젖힘
    if (t > SL.drop) { const d = pr(t, SL.drop, SL.hit), f = d ** 1.7; P.h *= 1 - f; P.sy = 1 + .55 * Math.sin(Math.min(1, d * 1.15) * Math.PI) ** .7; P.sx = 1 - .28 * Math.sin(Math.min(1, d) * Math.PI); P.rot += .62 * d; P.sw = .97 * (1 - d ** 2.2) + .3 * d ** 2.2; }
    return P;
  }
  const a = t - SL.hit, q = Math.exp(-a * 13) * Math.cos(a * 30); P.sy = 1 - .42 * q; P.sx = 1 + .36 * q; P.lean = .24 * (1 - io(pr(a, .3, .5))); P.sw = a < .34 ? .3 : a < .52 ? mix(.3, .5, io(pr(a, .34, .52))) : null;
  return P;
}
// 지팡이 끝 자리 (몸 기준, 게임의 지팡이 2배와 같은 식)
const tipOf = sw => { const s = sw ?? .5, arm = -3.5 + (1 - s * s) * 3, b = arm + 2.85; return [9 - 9 * Math.sin(arm) + 66 * Math.sin(b), -17 + 9 * Math.cos(arm) - 66 * Math.cos(b)]; };
const bodyAt = (g, e, P, draw, a = 1) => { g.save(); g.globalAlpha *= a; g.translate(e.x, e.y - P.h); g.scale(e.dir, 1); if (P.lean) g.rotate(P.lean); g.translate(0, -24); g.rotate(P.rot); g.scale(P.sx, P.sy); g.translate(0, 24 + (P.h ? 0 : 24 * (1 / P.sy - 1))); draw(g, P.sw, a < 1, P); g.restore(); };
function tipWorld(e, P) { const [tx, ty] = tipOf(P.sw), x = tx * P.sx, y = (ty + 24) * P.sy, c = Math.cos(P.rot), s = Math.sin(P.rot); return [e.x + e.dir * (x * c - y * s), e.y - P.h - 24 + x * s + y * c]; }

// ── 한 번의 내려찍기: 돌 · 땅판 · 틈 · 먼지 자리를 미리 뽑아 둠 ──
export function slamMake(x, y, dir = 1, seed = 1, q = 1) {
  const R = rng(seed * 9973 + 5), r = (a, b) => a + R() * (b - a), e = { x, y, ox: x, oy: y, H: SL.H, dim: 1, dir, cx: x + dir * 24, cy: y + 5, q, seed }; const N = n => Math.max(2, Math.round(n * q));
  e.mote = Array.from({ length: N(16) }, () => ({ a: r(0, TAU), d: r(34, 88), s: r(2, 4.6), at: r(0, .09), v: R() * 10 | 0 }));
  e.jet = Array.from({ length: N(16) }, (_, i) => ({ a: i / 16 * TAU + r(-.15, .15), d: r(34, 74), r: r(9, 16), v: R() * 5 | 0, l: r(.34, .52), rot: r(0, TAU) }));
  e.trail = Array.from({ length: N(9) }, (_, i) => ({ k: i / 9, x: r(-7, 7), r: r(7, 13), v: R() * 5 | 0, l: r(.26, .4) }));
  e.wall = []; for (let j = 0; j < 2; j++) for (let i = 0, n = N(j ? 18 : 26); i < n; i++) e.wall.push({ a: i / n * TAU + r(-.1, .1), d: j ? r(70, 120) : r(165, 225), r: j ? r(22, 34) : r(17, 27), z: j ? r(16, 46) : r(4, 20), v: R() * 5 | 0, l: j ? r(.75, 1.15) : r(.5, .8), rot: r(-.6, .6), vr: r(-.8, .8) });
  const rk = (n, s0, s1, d0, d1, v0, v1) => { for (let i = 0, m = N(n); i < m; i++) { const v = r(v0, v1); e.rock.push({ a: s0 > 10 ? (i % 2 ? Math.PI : 0) + r(-.95, s0 > 20 ? .35 : .7) * (i % 2 ? -1 : 1) : r(0, TAU), d: r(d0, d1), s: r(s0, s1), vz: v, T: 2 * v / 980, v: R() * 10 | 0, rot: r(0, TAU), vr: r(-11, 11), at: r(0, .035) }); } }; e.rock = [];
  rk(26, 5, 10, 60, 230, 170, 430); rk(13, 11, 18, 50, 180, 260, 520); rk(5, 21, 29, 90, 190, 330, 500);
  e.slab = []; [[42, 8, 30, 46, 0], [80, 12, 20, 36, .03], [124, 14, 13, 25, .075], [172, 15, 8, 17, .125]].forEach(([d, n, h0, h1, at]) => { for (let i = 0; i < n; i++) { const a = (i + r(-.28, .28)) / n * TAU + d; e.slab.push({ a, d: d * r(.9, 1.14), w: r(11, 19) * (d > 150 ? .62 : d > 100 ? .8 : 1), h: r(h0, h1) * (Math.sin(a) > .45 ? .55 : 1), at: at + r(0, .02), lean: r(.45, .95), p: r(-.35, .35), l: r(.36, .6), c: R() }); } });
  e.slab.sort((p, q) => Math.sin(p.a) * p.d - Math.sin(q.a) * q.d);
  e.nz = Array.from({ length: 48 }, () => r(-1, 1));
  e.ray = Array.from({ length: 19 }, (_, i) => ({ a: -Math.PI / 2 + (i - 9) / 9 * 2.05 + r(-.08, .08), l: r(90, i % 3 ? 165 : 265), w: r(5, 14) })); e.flat = Array.from({ length: 18 }, (_, i) => ({ a: i / 18 * TAU + r(-.12, .12), l: r(130, 290), w: r(5, 12) }));
  e.em = Array.from({ length: N(26) }, () => ({ a: r(0, TAU), d: r(20, 170), z: r(40, 150), s: r(1.6, 3.6), l: r(.5, 1.05), w: r(0, 6) }));
  return e;
}
const ring = (g, e, rad, th, col, a, wob = .035, sq = .5) => { if (a <= 0 || rad <= 1) return; const n = 84, z = e.nz, W = p => Math.sin(p * 3 + z[0] * 6) * .5 + Math.sin(p * 7 + z[1] * 6) * .32 + Math.sin(p * 13 + z[2] * 6) * .18; g.fillStyle = col; g.globalAlpha = a; g.beginPath(); for (let i = 0; i <= n; i++) { const p = i / n * TAU, R = rad * (1 + W(p) * wob); g.lineTo(e.cx + Math.cos(p) * R, e.cy + Math.sin(p) * R * sq); } for (let i = n; i >= 0; i--) { const p = i / n * TAU, R = Math.max(0, rad * (1 + W(p) * wob) - th * (.6 + .4 * W(p * 2 + 2))); g.lineTo(e.cx + Math.cos(p) * R, e.cy + Math.sin(p) * R * sq); } g.closePath(); g.fill('evenodd'); g.globalAlpha = 1; };
const star = (g, x, y, L, w, rot, n = 4, sh = .42) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i / (n * 2) * TAU, r = i % 2 ? w : L * (n === 4 && i % 4 === 2 ? sh : 1); const p = [x + Math.cos(a) * r, y + Math.sin(a) * r]; if (!i) { g.moveTo(...p); continue; } g.lineTo(...p); } g.closePath(); g.fill(); };

// ── 바닥 (몬스터 · 캐릭터 밑) ──
export function slamGround(g, e, t) {
  if (t < 0 || t > SL.end) return; const A = art(), a = t - SL.hit;
  if (t < SL.go + .3) {   // 웅크릴 때 기운이 발밑으로 모이고, 뛰는 순간 고리가 팍
    const k = pr(t, 0, SL.go), sv = [e.cx, e.cy]; e.cx = e.ox; e.cy = e.oy;
    if (t < SL.go) { ring(g, e, mix(84, 20, io(k)), 5 + 5 * k, '#ffe2a6', .5 * k, .02); g.save(); g.globalCompositeOperation = 'lighter'; img(g, A.gold, e.ox, e.oy, 130 * k, 56 * k, 0, .7 * k); g.restore(); }
    else { const j = pr(t, SL.go, SL.go + .26); ring(g, e, 14 + 92 * out3(j), 15 * (1 - j) + 1, '#fff3d6', .9 * (1 - j)); ring(g, e, 10 + 62 * out3(j), 11 * (1 - j) + 1, '#c9ab7e', .7 * (1 - j)); }
    [e.cx, e.cy] = sv;
  }
  if (t > SL.go && t < SL.hit) { const s = mix(1, .5, out3(pr(t, SL.go, SL.top))), d = pr(t, SL.drop - .06, SL.hit); g.fillStyle = 'rgba(20,16,22,.3)'; g.beginPath(); g.ellipse(e.x, e.y, 16 * s + 12 * d, 5.5 * s + 4 * d, 0, 0, TAU); g.fill(); if (d > 0) ring(g, e, mix(120, 40, d), 6, '#ffd98f', .55 * d, .02); }
  if (a < 0) return;
  const fade = 1 - io(pr(a, .85, 1.45)), gr = out5(pr(a, 0, .2)), D = decal(e.seed % DN), fx = e.seed % 2 ? -1 : 1;   // 쪼개진 땅: 가운데부터 쫙 퍼짐
  g.save(); g.translate(e.cx, e.cy); if (gr < 1) { g.beginPath(); g.ellipse(0, 0, 20 + DR * gr, (20 + DR * gr) * .5, 0, 0, TAU); g.clip(); } g.scale(fx, 1);
  g.globalAlpha = fade; g.drawImage(D.cold, -DR, -DR / 2, DR * 2, DR);
  const hot = (1 - pr(a, .08, .8)) ** 1.3; if (hot > .01) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = hot; g.drawImage(D.hot, -DR, -DR / 2, DR * 2, DR); g.globalAlpha = hot * .8; g.drawImage(A.gold, -130, -65, 260, 130); }
  g.restore();
  // 충격파: 하얀 앞날 → 흙빛 물결 → 늦게 따라가는 고리
  const s1 = pr(a, 0, .34), s2 = pr(a, .02, .5), s3 = pr(a, .1, .62);
  ring(g, e, 24 + 250 * out3(s2), 46 * (1 - s2) + 3, '#6b523b', .42 * (1 - s2)); ring(g, e, 20 + 238 * out3(s2), 26 * (1 - s2) + 2, '#e9d3a8', .72 * (1 - s2)); ring(g, e, 20 + 350 * out3(s1), 17 * (1 - s1) + 1.5, '#fffaf0', .95 * (1 - s1) ** .7, .02); ring(g, e, 14 + 170 * out3(s3), 13 * (1 - s3) + 1, '#fff0cf', a > .1 ? .55 * (1 - s3) : 0, .05);
  const fl = pr(a, 0, .2); if (fl < 1) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - fl) ** 1.4; g.fillStyle = '#ffd793'; const L = out3(pr(a, 0, .1)), s = out3(pr(a, .05, .2)); for (const f of e.flat) { const c = Math.cos(f.a), d = Math.sin(f.a), r0 = f.l * s * .85, r1 = 26 + f.l * L; g.beginPath(); g.moveTo(e.cx + c * r0 - d * f.w, e.cy + (d * r0 + c * f.w) * .5); g.lineTo(e.cx + c * r1, e.cy + d * r1 * .5); g.lineTo(e.cx + c * r0 + d * f.w, e.cy + (d * r0 - c * f.w) * .5); g.fill(); } g.restore(); }
}
// ── 어두워짐: 몬스터 위 · 캐릭터 밑 (빛이 팟 하는 순간을 살림) ──
export function slamDim(t) { return .42 * io(pr(t, .47, .56)) * (1 - pr(t, SL.hit - .01, SL.hit + .05)); }
// ── 솟는 땅판 · 튀는 돌 · 먼지. front = 0 캐릭터 뒤 / 1 앞 ──
function slabDraw(g, e, s, a) {
  const u = a - s.at; if (u <= 0) return; const up = back(pr(u, 0, .1)), dn = io(pr(u, s.l, s.l + .3)), k = up * (1 - dn); if (k <= .02) return;
  const c = Math.cos(s.a), d = Math.sin(s.a), o = s.d + 7 * out3(pr(u, 0, .12)), x = e.cx + c * o, y = e.cy + d * o * .5, tx = -d * s.w, ty = c * s.w * .5, h = s.h * k, px = x + c * s.h * s.lean * k + tx * s.p, py = y + d * s.h * s.lean * .5 * k - h, bx = c * 9, by = d * 4.5;
  const pal = s.c > .5 ? ['#dcc6a2', '#a58763', '#6c533d'] : ['#cdbfae', '#94836f', '#5d4f44'], F = (Q, col) => { g.fillStyle = col; g.beginPath(); Q.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fill(); };
  const L = [x - tx, y - ty], Rr = [x + tx, y + ty], T1 = [px - tx * .22, py - ty * .2 + h * .1], T2 = [px + tx * .34, py + ty * .3], B1 = [L[0] + bx, L[1] + by], B2 = [Rr[0] + bx, Rr[1] + by];
  g.lineJoin = 'round'; g.strokeStyle = pal[2]; g.lineWidth = 1.6; g.beginPath(); (d > 0 ? [L, T1, T2, Rr, B2, B1] : [L, T1, T2, Rr]).forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.stroke();
  if (d > 0) { F([B1, T1, T2, B2], pal[2]); F([L, T1, T2, Rr], pal[1]); F([B1, T1, [(B1[0] + B2[0]) / 2, (B1[1] + B2[1]) / 2]], pal[1]); F([T1, T2, [mix(T1[0], B1[0], .22), mix(T1[1], B1[1], .22)]], pal[0]); }   // 앞쪽: 바깥면이 보임
  else { F([L, T1, T2, Rr], pal[1]); F([[mix(L[0], Rr[0], .5), mix(L[1], Rr[1], .5)], T2, Rr], pal[2]); F([L, T1, [mix(L[0], Rr[0], .3), mix(L[1], Rr[1], .3)]], pal[0]); }
}
export function slamDebris(g, e, t, front) {
  if (t < 0 || t > SL.end) return; const A = art(), a = t - SL.hit, side = y => (y >= 0 ? 1 : 0) === front;
  if (t < SL.go) for (const m of e.mote) if (side(Math.sin(m.a))) {   // 작은 돌이 떠오르며 빨려 듦
    const k = pr(t, m.at, SL.go + .02); if (k <= 0) continue; const d = m.d * (1 - k * k * .75); img(g, A.rock[m.v], e.ox + Math.cos(m.a) * d, e.oy + Math.sin(m.a) * d * .5 - 15 * Math.sin(k * 2.2), m.s * 2.6, m.s * 2.6, k * 5 + m.a, Math.min(1, k * 5)); }
  if (t > SL.go) {
    const u = t - SL.go;
    for (const j of e.jet) if (side(Math.sin(j.a))) { const k = u / j.l; if (k < 1) puffAt(g, j.v, k * .95 + .02, e.ox + Math.cos(j.a) * (10 + j.d * out3(k)), e.oy + Math.sin(j.a) * (10 + j.d * out3(k)) * .5 - 7 * k, j.r * (.6 + .7 * out3(k)), j.rot + k); }
    if (u < .45) for (const m of e.mote) if (side(Math.sin(m.a))) { const z = 330 * (.6 + m.s * .12) * u - 490 * u * u; if (z > 0) img(g, A.rock[m.v], e.ox + Math.cos(m.a) * (12 + m.d * 1.5 * u * 2.4), e.oy + Math.sin(m.a) * (12 + m.d * 1.5 * u * 2.4) * .5 - z, m.s * 3.2, m.s * 3.2, u * 14 + m.a); }
    if (!front) for (const p of e.trail) { const s = SL.go + .02 + p.k * .17, k = (t - s) / p.l; if (k > 0 && k < 1) puffAt(g, p.v, k * .95, e.ox + p.x, e.oy - slamPose(s, e).h - 6 + 10 * k, p.r * (1 - p.k * .35) * (.7 + .6 * k), p.x); }
  }
  if (a < 0) return;
  for (const s of e.slab) if (side(Math.sin(s.a)) && !(front && s.d < 105 && Math.abs(Math.cos(s.a)) < .55)) slabDraw(g, e, s, a);
  for (const w of e.wall) if (side(Math.sin(w.a))) { if (front && w.d < 130 && Math.abs(Math.cos(w.a)) < .62) continue; const k = a / w.l; if (k >= 1) continue; const d = 18 + w.d * out5(k); puffAt(g, w.v, k ** 1.15, e.cx + Math.cos(w.a) * d, e.cy + Math.sin(w.a) * d * .5 - w.z * out3(k) - 5, w.r * (.55 + .75 * out3(k)), w.rot + w.vr * k); }
  for (const r of e.rock) if (side(Math.sin(r.a))) {   // 포물선 → 한 번 튕김 → 멈췄다 사라짐
    const u = a - r.at; if (u <= 0) continue; const T2 = r.T * .42, m = r.T + T2; let z = 0; if (u < r.T) z = r.vz * u - 490 * u * u; else if (u < m) { const w = u - r.T; z = r.vz * .42 * w - 490 * w * w; }
    const mv = Math.min(u, m), d = 14 + r.d * (1 - Math.exp(-3.2 * mv)) * 1.12, x = e.cx + Math.cos(r.a) * d, y = e.cy + Math.sin(r.a) * d * .5, al = 1 - pr(u, m + .16, m + .42); if (al <= 0) continue;
    g.globalAlpha = .26 * al * (1 - Math.min(.7, z / 240)); g.fillStyle = '#14100f'; g.beginPath(); g.ellipse(x, y, r.s * .62, r.s * .26, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
    if (r.s > 10 && u < r.T * .8) for (let i = 3; i > 0; i--) { const w = Math.max(0, u - i * .026), zz = r.vz * w - 490 * w * w, dd = 14 + r.d * (1 - Math.exp(-3.2 * w)) * 1.12; puffAt(g, i, .22 + i * .19, e.cx + Math.cos(r.a) * dd, e.cy + Math.sin(r.a) * dd * .5 - zz, r.s * (.62 - i * .08), i); }
    const G = 1 + Math.min(.35, z / 420); img(g, A.rock[r.v], x, y - z - r.s * .3, r.s * 1.3 * G, r.s * 1.3 * G, r.rot + r.vr * mv, al); if (u > r.T && u < r.T + .22 && r.s > 10) puffAt(g, r.v % 5, (u - r.T) / .22, x, y - 2, r.s * .75, r.rot);
  }
}
// ── 캐릭터 (draw(g, sw)로 그림) + 잔상 ──
export function slamBody(g, e, t, draw) {
  const P = slamPose(t, e), G = e.q < .5 ? 0 : e.q < .8 ? .5 : 1;
  if (G) {
  if (t > SL.go + .02 && t < SL.top) for (let i = 3; i > 0; i--) bodyAt(g, e, slamPose(t - i * .024, e), draw, .13 * (4 - i) * (1 - pr(t, SL.go + .1, SL.top)));
  if (t > .33 && t < SL.drop) for (let i = 3; i > 0; i--) bodyAt(g, e, slamPose(t - i * .017, e), draw, .11 * (4 - i));
  if (t > SL.drop && t < SL.hit + .03) { const T = Math.min(t, SL.hit - .001); for (let i = G < 1 ? 3 : 5; i > 0; i--) bodyAt(g, e, slamPose(Math.max(SL.drop, T - i * .011), e), draw, .1 * (6 - i) * (1 - pr(t, SL.hit, SL.hit + .03))); }
  }
  bodyAt(g, e, P, draw);
}
// ── 빛 (맨 위) ──
export function slamLight(g, e, t) {
  if (t < 0 || t > SL.end) return; const A = art(), a = t - SL.hit; g.save(); g.globalCompositeOperation = 'lighter';
  const u = t - SL.go; if (u > 0 && u < .16) { const k = u / .16; img(g, A.gold, e.ox, e.oy - 6, 150 * (.5 + k), 80 * (.5 + k), 0, (1 - k) ** 1.5); g.fillStyle = '#fff2cc'; g.globalAlpha = (1 - k); for (let i = 0; i < 9; i++) { const p = -Math.PI / 2 + (i - 4) * .36, L = (30 + (i * 37 % 34)) * (.5 + out3(k)), r0 = 12 + L * k * .8, c = Math.cos(p), s = Math.sin(p) * .8, w = 3.6 * (1 - k) + .4; g.beginPath(); g.moveTo(e.ox + c * r0 - s * w, e.oy + s * r0 + c * w); g.lineTo(e.ox + c * (r0 + L), e.oy + s * (r0 + L)); g.lineTo(e.ox + c * r0 + s * w, e.oy + s * r0 - c * w); g.fill(); } g.globalAlpha = 1; }
  if (t > .4 && t < SL.hit) {   // 지팡이 끝에 빛이 모였다가 팟!
    const [x, y] = tipWorld(e, slamPose(t, e)), c = pr(t, .4, .53), f = pr(t, .53, .565), z = pr(t, .565, .69); img(g, A.gold, x, y, 40 + 34 * c, 40 + 34 * c, 0, .75 * c * (1 - z * .5));
    for (let i = 0; i < 7; i++) { const p = i * 2.4 + t * 9, d = 46 * (1 - pr(t, .4 + i * .008, .54)); if (d > 1) img(g, A.white, x + Math.cos(p) * d, y + Math.sin(p) * d, 9, 9, 0, c); }
    if (f > 0) { const S = back(f) * (1 - io(z)) , rot = .12 + (t - .53) * 1.4; img(g, A.gold, x, y, 330 * S, 330 * S, 0, .9 * (1 - z)); img(g, A.white, x, y, 420 * S, 15 * S, 0, .85); g.fillStyle = '#ffdf9e'; star(g, x, y, 128 * S, 9 * S, rot, 4, .62); g.fillStyle = '#fff'; star(g, x, y, 92 * S, 6 * S, rot, 4, .62); star(g, x, y, 40 * S, 5 * S, rot + Math.PI / 4, 4, 1); img(g, A.white, x, y, 60 * S); g.globalAlpha = .7 * (1 - z); g.strokeStyle = '#fff'; g.lineWidth = 5 * (1 - z); g.beginPath(); g.arc(x, y, 14 + 66 * out3(pr(t, .55, .66)), 0, TAU); if (t > .55) g.stroke(); g.globalAlpha = 1; }
  }
  if (a >= 0) {
    if (a < .12) img(g, A.white, e.cx, e.cy - 4, 300 * (1 - a * 5), 70 * (1 - a * 5), 0, .9); img(g, A.gold, e.cx, e.cy - 14, 330, 230, 0, .42 * (1 - pr(a, 0, .26)));
    const dm = pr(a, .01, .26); if (dm > 0 && dm < 1) { const R = 40 + 190 * out3(dm); g.globalAlpha = .34 * (1 - dm); g.fillStyle = '#ffeccb'; g.beginPath(); g.ellipse(e.cx, e.cy, R, R * .8, 0, Math.PI, 0); g.ellipse(e.cx, e.cy, R * .9, R * .66, 0, 0, Math.PI, true); g.fill(); g.globalAlpha = 1; }   // 공기가 밀려나는 돔
    for (const m of e.em) { const k = a / m.l; if (k < 1) { const d = 20 + m.d * out3(k); img(g, A.gold, e.cx + Math.cos(m.a) * d + Math.sin(k * 7 + m.w) * 5, e.cy + Math.sin(m.a) * d * .5 - m.z * out3(k), m.s * 5, m.s * 5, 0, (1 - k) * .95); } }
  }
  g.restore();
}
// ── 캐릭터 뒤의 빛: 떨어지는 빛줄기 · 지팡이가 그리는 궤적 · 충돌 빛살 ──
export function slamBack(g, e, t) {
  if (t < SL.go || t > SL.end) return; const A = art(), a = t - SL.hit; g.save(); g.globalCompositeOperation = 'lighter';
  if (t > SL.drop && a < .055) {   // 떨어지는 빛줄기: 위는 가늘고 아래는 굵은 칼날
    const P = slamPose(Math.min(t, SL.hit - .001), e), w = a > 0 ? 1 - a / .055 : 1, y1 = e.y - P.h * (a > 0 ? 0 : 1) - 8, y0 = e.y - e.H - 62, x = e.x + e.dir * 2; for (const [ww, col, al] of [[44, '#ff9d3c', .42], [28, '#ffd68a', .6], [12, '#ffffff', .95]]) { g.globalAlpha = al * w; g.fillStyle = col; g.beginPath(); g.moveTo(x - e.dir * 5, y0 + (a > 0 ? a * 900 : 0)); g.quadraticCurveTo(x + ww * w * .8, mix(y0, y1, .75), x + ww * w * .35, y1 + 14); g.quadraticCurveTo(x, y1 + 26, x - ww * w * .35, y1 + 14); g.quadraticCurveTo(x - ww * w * .8, mix(y0, y1, .75), x - e.dir * 5, y0 + (a > 0 ? a * 900 : 0)); g.fill(); } g.globalAlpha = 1; img(g, A.gold, x, y1, 120, 120, 0, .8 * w);
  }
  if (a >= 0) {
    const f = pr(a, 0, .3); img(g, A.gold, e.cx, e.cy - 12, 600 * (.75 + .35 * out3(f)), 400 * (.75 + .35 * out3(f)), 0, .9 * (1 - f) ** 1.9); if (a < .08) img(g, A.white, e.cx, e.cy - 14, 230 * (1 - a * 6), 170 * (1 - a * 6));
    const rk = pr(a, 0, .19); if (rk < 1) { const L = out5(pr(a, 0, .09)), s = io(pr(a, .05, .19)); for (const [m, col, al] of [[1, '#ffb657', .7], [.5, '#ffffff', 1]]) { g.fillStyle = col; g.globalAlpha = al * (1 - rk) ** .7; for (const q of e.ray) { const c = Math.cos(q.a), d = Math.sin(q.a), r0 = 12 + q.l * s * .9, r1 = 16 + q.l * L, w = q.w * m * (1 - s * .7); g.beginPath(); g.moveTo(e.cx + c * r0 - d * w, e.cy - 6 + d * r0 + c * w); g.lineTo(e.cx + c * r1, e.cy - 6 + d * r1); g.lineTo(e.cx + c * r0 + d * w, e.cy - 6 + d * r0 - c * w); g.fill(); } } g.globalAlpha = 1; }
  }
  g.restore();
}
// 지팡이 궤적: 끝이 지나간 길을 굵은 앞날 → 가는 꼬리 면으로 (캐릭터 위)
export function slamArc(g, e, t) {
  const a = t - SL.hit; if (t < SL.drop || a > .16) return; const T = Math.min(t, SL.hit - .001), al = a > 0 ? 1 - a / .16 : 1, N = 16, L = []; const t0 = Math.max(SL.drop - .012, T - .062 + Math.max(0, a) * .3);
  if (t0 >= T) return; for (let i = 0; i <= N; i++) { const P = slamPose(mix(t0, T, i / N), e), [x, y] = tipWorld(e, P), bx = e.x, by = e.y - P.h - 24, d = Math.hypot(x - bx, y - by) || 1; L.push([x, y, (bx - x) / d, (by - y) / d]); }
  g.save(); g.globalCompositeOperation = 'lighter'; for (const [w, o, col, k] of [[46, 7, '#ff8f2e', .55], [31, 5, '#ffd07a', .8], [13, 3, '#ffffff', 1]]) { g.fillStyle = col; g.globalAlpha = k * al; g.beginPath(); L.forEach(([x, y, nx, ny], i) => { const f = (i / N) ** .8; g.lineTo(x - nx * o * f, y - ny * o * f); }); for (let i = N; i >= 0; i--) { const [x, y, nx, ny] = L[i], f = (i / N) ** 1.5; g.lineTo(x + nx * w * f, y + ny * w * f); } g.closePath(); g.fill(); } g.restore();
}
// ── 맞는 몬스터: 충격파가 닿은 순서대로 퍽 · 퍽 · 퍽 (움찔 세 번, 갈수록 작게) ──
export const slamAt = (e, x, y) => SL.hit + .015 + Math.hypot(x - e.cx, (y - e.cy) * 1.6) / 1250;
const PK = [[0, 1], [.125, .62], [.25, .42]];
export function slamFlinch(u, dir, seed = 0) {   // u = 닿은 뒤 시간. ox · z 밀림 · 뜸 / sx · sy 눌림 / w 하얗게 / r 기울기
  const F = { ox: 0, z: 0, sx: 1, sy: 1, w: 0, r: 0 }; if (u < 0 || u > .75) return F;
  for (const [at, p] of PK) { const v = u - at; if (v < 0) continue; const d = Math.exp(-v * 15); F.sx += .27 * p * d * Math.cos(v * 34); F.sy -= .28 * p * d * Math.cos(v * 34); F.r += dir * .2 * p * d * Math.cos(v * 30 + seed); F.ox += Math.sin(v * 95 + seed) * 3.6 * p * d; F.w = Math.max(F.w, v < .06 ? .8 * p * (1 - v / .075) : 0); }
  F.ox += dir * 19 * Math.sin(Math.min(1, u / .5) * Math.PI) ** .8 * (u < .5 ? 1 : 0); F.z = 27 * Math.max(0, Math.sin(Math.min(1, u / .3) * Math.PI)) + (u > .3 ? 8 * Math.max(0, Math.sin(Math.min(1, (u - .3) / .17) * Math.PI)) : 0); return F;
}
export function slamPuk(g, u, x, y, s, seed, dir = 1) {   // 퍽! 맞은 자리 (충격이 온 쪽)
  if (u < 0 || u > .62) return; const A = art(), R = rng(seed * 71 + 3), th = [0, 1, 2].map(() => [R(), R(), R()]);
  PK.forEach(([at, p], i) => { const v = (u - at) / .24; if (v < 0 || v >= 1) return; const [q0, q1, q2] = th[i], X = x - dir * (13 + 6 * q0) * s, Y = y + ([3, -13, 9][i] + (q1 - .5) * 8) * s, k = v / .5, S = 22 * s * (.6 + .4 * p) * back(Math.min(1, k * 2.6)) * (1 - io(pr(k, .4, 1))), rot = q2 * 6;
    g.save(); g.globalCompositeOperation = 'lighter'; if (k < 1) { img(g, A.gold, X, Y, S * 3.1, S * 3.1, 0, .7 * (1 - k)); const sp = (m, col, al) => { g.fillStyle = col; g.globalAlpha = al; g.beginPath(); for (let j = 0; j < 14; j++) { const c = rot + j / 14 * TAU, L = j % 2 ? S * .26 : S * (.7 + .85 * (((j * 7 + seed * 3) % 5) / 4)); g.lineTo(X + Math.cos(c) * L * m, Y + Math.sin(c) * L * m); } g.closePath(); g.fill(); g.globalAlpha = 1; }; sp(1.15, '#ff8a2a', .5); sp(.9, '#ffce72', .75); sp(.62, '#ffffff', 1); img(g, A.white, X, Y, S * .95); }
    img(g, A.gold, X, Y, 56 * s * p, 56 * s * p, 0, .55 * (1 - v)); for (const [m, col] of [[1, '#ff9a3c'], [.5, '#fff6de']]) { g.fillStyle = col; g.globalAlpha = (1 - v) ** .6; for (let j = 0; j < 8; j++) { const h = ((j * 13 + seed * 7) % 10) / 10, c = Math.atan2(-.35, dir) + (j - 3.5) * .3, r0 = 8 + (30 + 34 * h) * s * p * out3(v), L = (12 + 12 * h) * s * p * (1 - v), w = 2.7 * s * m * (1 - v * .7); g.beginPath(); g.moveTo(X + Math.cos(c) * r0 - Math.sin(c) * w, Y + Math.sin(c) * r0 + Math.cos(c) * w); g.lineTo(X + Math.cos(c) * (r0 + L), Y + Math.sin(c) * (r0 + L)); g.lineTo(X + Math.cos(c) * r0 + Math.sin(c) * w, Y + Math.sin(c) * r0 - Math.cos(c) * w); g.lineTo(X + Math.cos(c) * (r0 - L * .5), Y + Math.sin(c) * (r0 - L * .5)); g.fill(); } } g.restore(); });
}

// ───────── 게임에서 쓰는 부분 ─────────
let ON = true, LV = 1, no = 0; const PH = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, L = [], K = [];   // L 내려찍기 · K 맞은 자리
export const slamOn = v => { ON = !!v; if (!ON) { L.length = 0; K.length = 0; } }, slamLevel = v => { LV = v; }, slamClear = () => { L.length = 0; K.length = 0; QL.length = 0; TL.length = 0; FL.length = 0; PB.length = 0; };
const qual = () => Math.max(.3, LV * (PH ? .62 : 1));
// 뛰는 순간. o.H 높이 · o.dim 어두워지는 정도 (처음 · 마지막만 진하게)
export function slamStart(x, y, dir, o = {}) { const e = slamMake(x, y, dir < 0 ? -1 : 1, ++no, qual()); Object.assign(e, { t: 0, body: 1, H: o.H ?? SL.H, dim: o.dim ?? 1 }); if (L.length > 2) L.shift(); L.push(e); return e; }
// 레이드: 보스 자리에 빛줄기와 함께 충돌만 (피할 곳을 가리지 않게 가운데만)
export function slamDrop(x, y) { const e = slamMake(x, y, 1, ++no, qual() * .7); e.cx = x; e.wall = e.wall.filter(w => w.d < 130); e.slab = e.slab.filter(s => s.d < 105); Object.assign(e, { t: SL.hit - .001, dim: 0, H: 260 }); if (L.length > 2) L.shift(); L.push(e); return e; }
export const slamWarm = () => { if (!ART) setTimeout(art, 300); for (let i = 0; i < DN; i++) if (!DEC[i]) setTimeout(() => decal(i), 450 + i * 160); for (let i = 0; i < 3; i++) if (!MD_[i]) setTimeout(() => miniArt(i), 1200 + i * 60); };   // 돌 · 먼지 그림을 미리 만들어 첫 번째에 멈칫하지 않게
export const slamNow = () => { for (let i = L.length - 1; i >= 0; i--) if (L[i].body && L[i].t < SL.hit + .34) return L[i]; return null; };   // 지금 몸을 움직이는 것
export const slamAir = () => { const e = slamNow(); return !!e && e.t > SL.go && e.t < SL.hit; };
export const slamLift = () => { const e = slamNow(); return e ? slamPose(e.t, e).h : 0; };
export function slamTick(dt, x, y, jz = 0, swing = 0) {   // 닿기 전까지는 나를 따라다님
  packTick(dt, x, y - jz, swing > 0); fiveTick(dt, x, y - jz, swing > 0);
  for (let i = L.length - 1; i >= 0; i--) { const e = L[i]; if (e.body && !e.down) { e.t = Math.min(e.t + dt, SL.hit - .001); e.x = x; e.y = y; e.cx = x + e.dir * 24; e.cy = y + 5; if ((e.late = (e.late || 0) + dt) > SL.hit + .4) L.splice(i, 1); } else e.t += dt; if (e.t > SL.end) L.splice(i, 1); }
  for (let i = K.length - 1; i >= 0; i--) if ((K[i].u += dt) > .62) K.splice(i, 1);
}
export function slamLand(x, y) { for (let i = L.length - 1; i >= 0; i--) { const e = L[i]; if (e.body && !e.down) { e.down = 1; e.t = SL.hit; e.x = x; e.y = y; e.cx = x + e.dir * 24; e.cy = y + 5; return e; } } return null; }
export const slamDelay = d => .015 + d / 1250;   // 충격파가 닿는 데 걸리는 시간
export function slamHit(m, dir) { const max = PH ? 8 : 14; m.slm = { u: 0, dir: dir < 0 ? -1 : 1, s: ++no % 97 }; if (ON && K.length < max) K.push({ m, u: 0, dir: m.slm.dir, s: m.slm.s, x: m.x, y: m.y }); }
export function slamPaint(g, layer, o = {}) {
  if (!ON && layer !== 'body') return;
  if (layer === 'ground') { fiveGround(g); for (const e of QL) quakeGround(g, e, e.t); for (const e of TL) throwGround(g, e, e.t); for (const e of L) slamGround(g, e, e.t); }
  else if (layer === 'back') for (const e of L) slamDebris(g, e, e.t, 0);
  else if (layer === 'front') for (const e of L) slamDebris(g, e, e.t, 1);
  else if (layer === 'dim') { let k = 0; for (const e of L) k = Math.max(k, slamDim(e.t) * e.dim); if (k > .01) { g.fillStyle = `rgba(12,9,24,${k})`; g.fillRect(o.x, o.y, o.w, o.h); } }
  else if (layer === 'body') { const e = slamNow(); if (!e) return; if (!ON) return bodyAt(g, e, slamPose(e.t, e), o.draw); for (const q of L) slamBack(g, q, q.t); slamBody(g, e, e.t, o.draw); slamArc(g, e, e.t); }
  else if (layer === 'behind') { if (!slamNow()) for (const e of L) slamBack(g, e, e.t); }
  else if (layer === 'light') { fiveLight(g); for (const e of QL) quakeLight(g, e, e.t); for (const e of TL) throwLight(g, e, e.t); for (const e of L) slamLight(g, e, e.t); for (const k of K) { const m = k.m, d = m.dead; if (!d) { k.x = m.x; k.y = m.y; } const F = slamFlinch(k.u, k.dir, k.s), s = m.d?.s || 1; slamPuk(g, k.u, k.x + F.ox, k.y - 24 * s - F.z, Math.min(1.8, s), k.s, k.dir); } }
}

// ───────── 대지 진동: 땅을 찍으면 충격이 땅을 타고 파바바박 → 닿은 몬스터가 튕겨 올라 내 앞으로 떨어짐 ─────────
export const QK = { up: .17, hit: .24, sp: 760, end: 2.3 };
function quakePose(t) {
  const P = { h: 0, sx: 1, sy: 1, rot: 0, sw: null, lean: 0 }; if (t < 0) return P;
  if (t < QK.up) { const k = out3(t / QK.up); P.sw = mix(.5, .98, k); P.lean = -.3 * k; P.sy = 1 - .16 * Math.sin(k * Math.PI) + .14 * k; P.sx = 1 + .12 * Math.sin(k * Math.PI) - .1 * k; P.h = 15 * io(pr(t, .07, QK.up)); return P; }   // 지팡이를 뒤로 번쩍
  if (t < QK.hit) { const d = pr(t, QK.up, QK.hit); P.h = 15 * (1 - d * d); P.sw = mix(.98, .24, d ** 1.6); P.lean = mix(-.3, .34, d); P.sy = 1 + .22 * Math.sin(d * Math.PI); P.sx = 1 - .12 * Math.sin(d * Math.PI); return P; }
  const a = t - QK.hit, q = Math.exp(-a * 12) * Math.cos(a * 28); P.sy = 1 - .3 * q; P.sx = 1 + .26 * q; P.lean = .3 * (1 - io(pr(a, .4, .62))); P.sw = a < .44 ? .24 : a < .64 ? mix(.24, .5, io(pr(a, .44, .64))) : null; return P;
}
const shard = (cx, cy, a, d, w, h, at, l, c, lean = .7, p = 0) => ({ o: { cx, cy }, s: { a, d, w, h, at, l, c, lean, p } });
function quakeLand(e, x, y, dir, mons, q) {   // 찍는 순간. mons: { m 몬스터, x, y, tx, ty(떨어질 곳), s }
  const R = rng(e.seed * 7717 + 3), r = (a, b) => a + R() * (b - a), cx = x + dir * 44, cy = y + 3; Object.assign(e, { down: 1, t: QK.hit, x, y, hx: x, hy: y, dir, cx, cy }); const X = e.X = slamMake(cx, cy, 1, e.seed, .55 * Math.max(.6, q)); X.cx = cx; X.cy = cy; X.wall = X.wall.filter((w, i) => w.d > 130 && i % 2); X.slab = X.slab.filter(s => s.d < 105); e.nz = X.nz;
  const cnt = m => Math.max(3, Math.round(Math.hypot(m.x - cx, m.y - cy) / 21)), tot = mons.reduce((n, m) => n + cnt(m), 0), SP = Math.min(.8, 100 * q / Math.max(1, tot)), RQ = q < .5 ? 5 : q < .8 ? 7 : 9; let end = QK.end;
  for (const m of mons) {
    const dx = m.x - cx, dy = m.y - cy, D = Math.hypot(dx, dy) || 1, n = cnt(m), ux = dx / D, uy = dy / D, P = []; let o = 0;
    for (let i = 0; i <= n; i++) { o = i === 0 || i === n ? 0 : o * .3 + r(-9, 9); P.push([cx + dx * i / n - uy * o, cy + dy * i / n + ux * o * .6, D * i / n / QK.sp]); }
    const path = new Path2D(), lip = new Path2D(), A = [], B = []; P.forEach((p, i) => { const q = P[Math.min(n, i + 1)], b = P[Math.max(0, i - 1)], X = q[0] - b[0], Y = q[1] - b[1], d = Math.hypot(X, Y) || 1, w = mix(5.2, 3.4, i / n) * r(.6, 1.35); A.push([p[0] - Y / d * w, p[1] + X / d * w * .62]); B.push([p[0] + Y / d * w, p[1] - X / d * w * .62]); });
    const poly = (pt, Q, oy) => { Q.forEach((q, i) => i ? pt.lineTo(q[0], q[1] + oy) : pt.moveTo(q[0], q[1] + oy)); pt.closePath(); }, Q = A.concat(B.reverse()); poly(path, Q, 0); poly(lip, Q, 2.6);
    const arr = QK.hit + D / QK.sp, fl = { m, D, arr, path, lip, P, dur: .56 + Math.min(.3, D / 1100), h: 78 + Math.min(105, D * .26), dir: ux < 0 ? -1 : 1, s: 1 + (R() * 90 | 0), rot: R() < .5 ? -1 : 1 }; e.lines.push(fl); end = Math.max(end, arr + fl.dur + 1.32);
    for (let i = 1; i < n; i++) { const [px, py, at] = P[i], base = Math.atan2(uy, ux); for (const sd of [-1, 1]) if (i > 2 && R() < SP) e.sh.push(shard(px, py, base + sd * (Math.PI / 2 + r(-.5, .3)), r(5, 10), r(5, 9), r(13, 27) * (sd * ux > 0 ? .8 : 1), QK.hit + at, r(.16, .32), R(), r(.35, .8), r(-.3, .3))); if (i > 3 && i % 2 && R() < SP * 1.4) e.pf.push({ x: px + r(-5, 5), y: py + r(-3, 3), at: QK.hit + at, r: r(10, 17), l: r(.36, .62), v: R() * 5 | 0, z: r(8, 24), vx: r(-16, 16) }); }
    for (let i = 0; i < RQ; i++) { const a = i / RQ * TAU + r(-.2, .2); e.sh.push(shard(m.x, m.y + 2, a, r(15, 22), r(8, 13), r(18, 34) * (Math.sin(a) > .4 ? .55 : 1), arr + r(0, .02), r(.24, .42), R(), r(.4, .85), r(-.3, .3))); }   // 몬스터 발밑이 솟음
    for (let i = 0; i < RQ - 1; i++) { const a = i / (RQ - 1) * TAU; e.pf.push({ x: m.x + Math.cos(a) * 14, y: m.y + Math.sin(a) * 7, at: arr, r: r(11, 18), l: r(.45, .8), v: R() * 5 | 0, z: r(12, 34), vx: Math.cos(a) * r(24, 52) }); }
    const T = arr + fl.dur; for (let i = 0; i < RQ - 2; i++) { const a = i / (RQ - 2) * TAU; e.pf.push({ fl, x: m.tx, y: m.ty, at: T, r: r(8, 13), l: r(.3, .5), v: R() * 5 | 0, z: r(4, 14), vx: Math.cos(a) * r(26, 44), y2: Math.sin(a) * 14 }); }
    fl.trail = Array.from({ length: q < .8 ? 3 : 6 }, (_, i, L) => ({ k: .06 + i * (q < .8 ? .24 : .12), r: r(6, 10), v: R() * 5 | 0, l: r(.22, .34) })); fl.rk = Array.from({ length: q < .8 ? 4 : 7 }, () => ({ a: r(0, TAU), d: r(18, 64), vz: r(180, 380), s: r(4, 9), v: R() * 10 | 0, w: r(-10, 10) }));
  }
  e.end = end; return e.lines;
}
function quakeMon(f, t) {   // 몬스터 자리 · 높이 · 회전 · 눌림
  const m = f.m, u = t - f.arr, O = { x: m.x, y: m.y, z: 0, rot: 0, sx: 1, sy: 1, w: 0 }; if (u < 0) { const b = pr(t, QK.hit, f.arr); O.x += Math.sin(t * 130) * 1.6 * b * b; return O; }
  if (u < f.dur) { const k = u / f.dur, e = io(k) * .6 + k * .4; O.x = mix(m.x, m.tx, e); O.y = mix(m.y, m.ty, e); O.z = Math.sin(k * Math.PI) ** .85 * f.h; O.rot = f.rot * TAU * io(cl(k * 1.12 - .06)); const s = Math.exp(-u * 11); O.sy = 1 + .5 * s * Math.cos(u * 20); O.sx = 1 - .3 * s * Math.cos(u * 20); O.w = u < .07 ? .85 * (1 - u / .08) : 0; return O; }
  O.x = m.tx; O.y = m.ty; return O;
}
const sub = (g, x, y, k, f) => { g.save(); g.translate(x, y); g.scale(k, k); g.translate(-x, -y); f(); g.restore(); };
const MD_ = [], MR = 92;
function miniArt(v) {   // 작은 자리용 균열: 굵은 가지 일곱 + 패인 가운데
  if (MD_[v]) return MD_[v]; const R = rng(v * 57 + 11), r = (a, b) => a + R() * (b - a), K = 2, mk = () => { const c = cv(MR * 2 * K, MR * K), g = c.getContext('2d'); g.setTransform(K, 0, 0, K * .5, MR * K, MR * K / 2); return [c, g]; }, [cold, g] = mk(), [hot, h] = mk(), gap = new Path2D();
  const add = Q => { let ar = 0; Q.forEach((q, i) => { const n = Q[(i + 1) % Q.length]; ar += q[0] * n[1] - n[0] * q[1]; }); if (ar < 0) Q.reverse(); Q.forEach((q, i) => i ? gap.lineTo(...q) : gap.moveTo(...q)); gap.closePath(); }, arm = (x, y, a, len, w, n) => { const A = [[x - Math.sin(a) * w, y + Math.cos(a) * w]], B = [[x + Math.sin(a) * w, y - Math.cos(a) * w]]; for (let i = 1; i <= n; i++) { a += r(-.5, .5); x += Math.cos(a) * len / n; y += Math.sin(a) * len / n; const q = i === n ? .3 : w * (1 - i / n) * r(.8, 1.25); A.push([x - Math.sin(a) * q, y + Math.cos(a) * q]); B.push([x + Math.sin(a) * q, y - Math.cos(a) * q]); if (n > 3 && i === 2) arm(x, y, a + (R() < .5 ? -.8 : .8), len * .34, q * .7, 2); } add(A.concat(B.reverse())); };
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + r(-.25, .25); arm(Math.cos(a) * 10, Math.sin(a) * 10, a, r(38, 68), 5.4, 4); } add(Array.from({ length: 12 }, (_, i) => { const d = i % 2 ? r(13, 16) : r(17, 22), a = i / 12 * TAU; return [Math.cos(a) * d, Math.sin(a) * d]; }));
  const G = g.createRadialGradient(0, 0, 0, 0, 0, 70); G.addColorStop(0, 'rgba(22,13,8,.55)'); G.addColorStop(1, 'rgba(40,26,17,0)'); g.fillStyle = G; g.fillRect(-MR, -MR, MR * 2, MR * 2); g.save(); g.translate(0, 6); g.fillStyle = 'rgba(250,228,188,.75)'; g.fill(gap); g.restore(); g.save(); g.clip(gap); g.fillStyle = '#b08460'; g.fillRect(-MR, -MR, MR * 2, MR * 2); for (const [d, c] of [[5, '#7d583d'], [5, '#523826'], [5, '#2e1e14']]) { g.translate(0, d); g.fillStyle = c; g.fill(gap); } g.restore();
  const H = h.createRadialGradient(0, 0, 0, 0, 0, 84); [[0, '#fff8e0'], [.3, '#ffdf94'], [.65, '#ff9d3a'], [1, 'rgba(230,80,20,.2)']].forEach(([o, c]) => H.addColorStop(o, c)); h.shadowColor = 'rgba(255,120,30,.95)'; h.shadowBlur = 9 * K; h.fillStyle = H; h.fill(gap); h.fill(gap); return MD_[v] = { cold, hot };
}
const miniDecal = (g, x, y, k, seed, a) => { const fade = (1 - io(pr(a, .8, 1.3))) * Math.min(1, a / .03), D = miniArt(seed % 3), hot = (1 - pr(a, .04, .55)) ** 1.2, q = k * out5(pr(a, 0, .12)); if (fade <= 0) return; g.save(); g.translate(x, y); g.scale(seed % 2 ? -q : q, q); g.globalAlpha = fade; g.drawImage(D.cold, -MR, -MR / 2, MR * 2, MR); if (hot > .01) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = hot; g.drawImage(D.hot, -MR, -MR / 2, MR * 2, MR); } g.restore(); };
function quakeGround(g, e, t) {
  const a = t - QK.hit; if (!e.down && t > 0) { const k = pr(t, 0, QK.up); ring(g, { ...e, cx: e.x, cy: e.y }, mix(76, 22, io(k)), 5, '#ffe2a6', .45 * k, .02); }
  if (!e.down) return; sub(g, e.cx, e.cy, .56, () => slamGround(g, e.X, SL.hit + a));
  for (const f of e.lines) {   // 땅을 타고 달려가는 균열: 달아올랐다가 식음
    const len = a * QK.sp; if (len <= 0) continue; const fade = 1 - io(pr(t, f.arr + .75, f.arr + 1.2)); if (fade <= 0) continue; g.save(); if (len < f.D) { g.beginPath(); g.arc(e.cx, e.cy, len, 0, TAU); g.clip(); }
    g.globalAlpha = .7 * fade; g.fillStyle = '#f3dcb4'; g.fill(f.lip); g.globalAlpha = fade; g.fillStyle = '#7a5438'; g.fill(f.path); g.save(); g.clip(f.path); g.translate(0, 2.2); g.fillStyle = '#160d08'; g.fill(f.path); g.restore();
    const hot = 1 - pr(t, f.arr, f.arr + .5); if (hot > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = hot; g.fillStyle = `rgb(255,${mix(110, 216, hot) | 0},${mix(30, 130, hot) | 0})`; g.fill(f.path); } g.restore();
    if (len < f.D + 30) { const k = Math.min(1, len / f.D), i = Math.min(f.P.length - 1, Math.floor(k * (f.P.length - 1))), p = f.P[i]; g.save(); g.globalCompositeOperation = 'lighter'; img(g, art().gold, p[0], p[1], 92, 48, 0, .95); g.restore(); }
    miniDecal(g, f.m.x, f.m.y + 2, 1, f.s, t - f.arr); if (!f.off) miniDecal(g, f.m.tx, f.m.ty + 2, .62, f.s + 1, t - f.arr - f.dur);
    for (const [x, y, u, k] of [[f.m.x, f.m.y, t - f.arr, 1], [f.m.tx, f.m.ty, f.off ? -1 : t - f.arr - f.dur, .7]]) if (u > 0 && u < .34) { const q = out3(u / .34); ring(g, { nz: e.nz, cx: x, cy: y }, 12 + 66 * k * q, 13 * (1 - q) + 1, '#fff3d6', .85 * (1 - q)); }
  }
}
function quakeList(e, t) {   // 깊이 순서로 그릴 것들 [y, 그리기]
  const L = [], A = art(), a = t - QK.hit;
  if (!e.down) for (const m of e.mote) { const k = pr(t, 0, QK.hit); L.push([e.y + Math.sin(m.a) * m.d * .5, g => img(g, A.rock[m.v], e.x + Math.cos(m.a) * m.d, e.y + Math.sin(m.a) * m.d * .5 - 20 * Math.sin(k * 2.4), m.s * 2.4, m.s * 2.4, k * 4 + m.a, Math.min(1, k * 5))]); }
  if (e.down) { L.push([e.hy - 1, g => sub(g, e.cx, e.cy, .56, () => slamDebris(g, e.X, SL.hit + a, 0))], [e.cy + 30, g => sub(g, e.cx, e.cy, .56, () => slamDebris(g, e.X, SL.hit + a, 1))]); }
  for (const { o, s } of e.sh) if (t > s.at && t < s.at + s.l + .32) L.push([o.cy + Math.sin(s.a) * s.d * .5, g => slabDraw(g, o, s, t)]);
  for (const p of e.pf) { const k = (t - p.at) / p.l; if (k > 0 && k < 1 && !p.fl?.off) L.push([p.y + 3, g => puffAt(g, p.v, k, p.x + p.vx * out3(k), p.y + (p.y2 || 0) * out3(k) - p.z * out3(k) - 4, p.r * (.6 + .7 * out3(k)), p.vx * .02)]); }
  for (const f of e.lines) { const u = t - f.arr; if (u > 0 && u < .95) for (const q of f.rk) { const z = q.vz * u - 490 * u * u; if (z > 0) L.push([f.m.y + Math.sin(q.a) * 12, g => { const d = q.d * (1 - Math.exp(-3 * u)); img(g, A.rock[q.v], f.m.x + Math.cos(q.a) * d, f.m.y + Math.sin(q.a) * d * .5 - z, q.s * 1.5, q.s * 1.5, u * q.w); }]); }
    if (!f.off) for (const q of f.trail) { const s = f.arr + q.k * f.dur, k = (t - s) / q.l; if (k > 0 && k < 1) { const M = quakeMon(f, s); L.push([M.y - 1, g => puffAt(g, q.v, k, M.x, M.y - M.z - 16, q.r * (.7 + .6 * k), q.k * 9)]); } } }
  return L;
}
function quakeBody(g, e, t, draw) { const P = quakePose(t); if (t > QK.up && t < QK.hit + .02) for (let i = 3; i > 0; i--) bodyAt(g, e, quakePose(t - i * .011), draw, .12 * (4 - i)); bodyAt(g, e, P, draw); swingArc(g, e, t, quakePose, QK.up, QK.hit); }
function swingArc(g, e, t, pose, t0, t1, W = 1) {   // 지팡이가 지나간 빛의 궤적
  const a = t - t1; if (t < t0 || a > .14) return; const T = Math.min(t, t1 - .001), al = a > 0 ? 1 - a / .14 : 1, N = 14, L = [], s0 = Math.max(t0, T - .06 + Math.max(0, a) * .3); if (s0 >= T) return;
  for (let i = 0; i <= N; i++) { const P = pose(mix(s0, T, i / N)), [tx, ty] = tipOf(P.sw), c = Math.cos(P.lean), s = Math.sin(P.lean), x0 = tx * c - ty * s, y0 = tx * s + ty * c, x = e.x + e.dir * x0, y = e.y - P.h + y0, bx = e.x, by = e.y - P.h - 20, d = Math.hypot(x - bx, y - by) || 1; L.push([x, y, (bx - x) / d, (by - y) / d]); }
  g.save(); g.globalCompositeOperation = 'lighter'; for (const [w, o, col, k] of [[42, 6, '#ff8f2e', .5], [28, 4, '#ffd07a', .75], [11, 2, '#ffffff', 1]]) { g.fillStyle = col; g.globalAlpha = k * al; g.beginPath(); L.forEach(([x, y, nx, ny], i) => { const f = (i / N) ** .8; g.lineTo(x - nx * o * f, y - ny * o * f); }); for (let i = N; i >= 0; i--) { const [x, y, nx, ny] = L[i], f = (i / N) ** 1.4; g.lineTo(x + nx * w * W * f, y + ny * w * W * f); } g.closePath(); g.fill(); } g.restore();
}
function quakeLight(g, e, t) {
  const a = t - QK.hit, A = art(); g.save(); if (t > .05 && t < QK.hit) { const [x, y] = knob(e, quakePose(t)); g.globalCompositeOperation = 'lighter'; img(g, A.white, x, y, 26, 26, 0, pr(t, .05, .16)); img(g, A.gold, x, y, 84, 84, 0, .8 * pr(t, .05, .16)); } g.restore();
  if (e.down) { sub(g, e.cx, e.cy, .56, () => { slamBack(g, { ...e.X, H: 0 }, SL.hit + Math.max(.056, a)); slamLight(g, e.X, SL.hit + a); }); }
  for (const f of e.lines) {
    const u = t - f.arr; g.save(); g.globalCompositeOperation = 'lighter';
    if (u > 0 && u < .3) { const k = u / .3, w = 1 - k; for (const [m, col, al] of [[1, '#ff9a3c', .5], [.6, '#ffd98a', .75], [.26, '#ffffff', 1]]) { g.fillStyle = col; g.globalAlpha = al * w; g.beginPath(); const H = 118 * out5(cl(k * 2.4)), W = 25 * m * w; g.moveTo(f.m.x, f.m.y - H); g.quadraticCurveTo(f.m.x + W * .5, f.m.y - H * .4, f.m.x + W, f.m.y); g.quadraticCurveTo(f.m.x, f.m.y + W * .5, f.m.x - W, f.m.y); g.quadraticCurveTo(f.m.x - W * .5, f.m.y - H * .4, f.m.x, f.m.y - H); g.fill(); } g.globalAlpha = 1; img(g, A.gold, f.m.x, f.m.y - 6, 150, 96, 0, w); }   // 솟구치는 빛
    g.restore(); slamPuk(g, u, f.m.x, f.m.y - 16, 1, f.s, f.dir);
  }
}

// ───────── 지팡이 투척: 몸을 비틀어 던짐 → 빛의 톱날처럼 날아감 → 꽂히며 폭발 → 잔상을 남기고 달려가 낚아챔 ─────────
export const TH = { wind: .17, go: .24, sp: 900, dash: .2, end: 2.3 };
const knob = (e, P) => { const s = P.sw ?? .5, arm = -3.5 + (1 - s * s) * 3, b = arm + 2.85, x = (9 - 9 * Math.sin(arm) + 51 * Math.sin(b)) * P.sx, y = (-17 + 9 * Math.cos(arm) - 51 * Math.cos(b)) * P.sy, c = Math.cos(P.lean), q = Math.sin(P.lean); return [e.x + e.dir * (x * c - y * q), e.y - P.h + x * q + y * c]; };
const TK = .62;   // 폭발 크기 (피해가 들어가는 거리에 맞춤)
function throwGo(e, x, y, tx, ty, q) {   // 손을 떠나는 순간
  const R = rng(e.seed * 5519 + 9), r = (a, b) => a + R() * (b - a), D = Math.hypot(tx - x, ty - y), n = Math.max(3, Math.round(D / 24)), base = Math.atan2(ty - y, tx - x), T = D / TH.sp; Object.assign(e, { go: 1, t: TH.go, x, y, gx: x, gy: y, tx, ty, sx: x + e.dir * 20, sy: y - 38, hist: [[TH.go, x + e.dir * 20, y - 38]] });
  for (let i = 1; i < n; i++) { const k = i / n, px = mix(x, tx, k), py = mix(y, ty, k) + 4, at = TH.go + T * k; for (const sd of [-1, 1]) if (R() < .6 * q) e.sh.push(shard(px, py, base + sd * (Math.PI / 2 - r(.2, .7)), r(8, 14), r(4, 7), r(8, 16), at, r(.1, .2), R(), r(.6, 1), 0)); if (R() < q + .3) e.pf.push({ x: px, y: py, at: at + .01, r: r(9, 15), l: r(.32, .55), v: R() * 5 | 0, z: r(6, 18), vx: -e.dir * r(4, 26) }); }
  for (let i = 0; i < 9 * Math.max(.6, q); i++) e.pf.push({ x: x - e.dir * 6, y: y + r(-4, 5), at: TH.go - .02, r: r(9, 15), l: r(.35, .6), v: R() * 5 | 0, z: r(2, 16), vx: -e.dir * r(16, 62) });
}
function throwLand(e, tx, ty, ex, ey, q) {   // 꽂히는 순간. ex · ey = 내가 달려갈 자리 (없으면 그 자리에서 받음)
  const R = rng(e.seed * 313 + 1), r = (a, b) => a + R() * (b - a), X = e.X = slamMake(tx, ty + 2, 1, e.seed + 3, .8 * Math.max(.6, q)); X.cx = tx; X.cy = ty + 2; X.wall = X.wall.filter((w, i) => w.d > 130 || i % 2); Object.assign(e, { down: 1, hit: e.t, tx, ty, nz: X.nz, x0: e.x, y0: e.y, ex: ex ?? e.x, ey: ey ?? e.y, stay: ex == null });
  if (ex != null) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; e.pf.push({ x: ex, y: ey, at: e.hit + TH.dash, r: r(8, 13), l: r(.3, .5), v: R() * 5 | 0, z: r(3, 12), vx: Math.cos(a) * r(24, 46) + e.dir * 16, y2: Math.sin(a) * 14 }); }
}
const throwAt = (e, t) => { const h = e.hist; if (!h) return [e.x, e.y]; let i = h.length - 1; while (i > 0 && h[i - 1][0] >= t) i--; const b = h[i], a = h[Math.max(0, i - 1)], k = b[0] > a[0] ? cl((t - a[0]) / (b[0] - a[0])) : 1; return [mix(a[1], b[1], k), mix(a[2], b[2], k)]; };
function throwPose(e, t) {   // no = 손에 지팡이 없음
  const P = { h: 0, sx: 1, sy: 1, rot: 0, sw: null, lean: 0 }; if (t < 0) return P;
  if (t < TH.wind) { const k = out3(t / TH.wind); P.sw = mix(.5, 1, k); P.lean = -.48 * k; P.sy = 1 - .16 * k; P.sx = 1 + .13 * k; return P; }
  if (t < TH.go) { const d = pr(t, TH.wind, TH.go); P.sw = mix(1, .42, d ** 1.4); P.lean = mix(-.48, .42, d); P.sy = 1 + .2 * Math.sin(d * Math.PI); P.sx = 1 - .1 * Math.sin(d * Math.PI); P.h = 8 * Math.sin(d * Math.PI); return P; }
  const c = e.hit + TH.dash; if (t < e.hit) { P.no = 1; P.fw = 1; P.lean = .42 * Math.exp(-(t - TH.go) * 9) + .1; return P; }
  if (t < c) { P.no = 1; P.fw = 1; P.lean = .62; P.sx = 1.28; P.sy = .82; return P; }
  const a = t - c; P.sw = a < .1 ? mix(.12, .3, a / .1) : a < .26 ? mix(.3, 1, back(cl((a - .1) / .16))) : a < .4 ? 1 : a < .6 ? mix(1, .5, io((a - .4) / .2)) : null; P.sw = P.sw == null ? null : cl(P.sw); const q = Math.exp(-a * 11) * Math.cos(a * 26); P.sy = 1 - .26 * q; P.sx = 1 + .22 * q; P.lean = .3 * Math.exp(-a * 9); return P;
}
const throwXY = (e, t) => { if (!e.down || e.stay) return [e.x, e.y]; const k = 1 - (1 - pr(t, e.hit, e.hit + TH.dash)) ** 2; return [mix(e.x0, e.ex, k), mix(e.y0, e.ey, k)]; };
function throwBody(g, e, t, draw) {
  const c = e.hit + TH.dash, at = q => { const [x, y] = q === t && t >= c ? [e.x, e.y] : throwXY(e, q); return { x, y, dir: e.dir }; };
  if (!e.stay && t > e.hit && t < c + .16) { const A = art(), T = Math.min(t, c), al = 1 - pr(t, c, c + .16), [x1, y1] = throwXY(e, T), [x0, y0] = throwXY(e, Math.max(e.hit, T - .15 + Math.max(0, t - c) * .6)); g.save(); g.globalCompositeOperation = 'lighter'; const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d; for (const [w, col, k] of [[21, '#ff9a3c', .45], [12, '#ffd98a', .7], [5, '#fff', .95]]) { g.fillStyle = col; g.globalAlpha = k * al; g.beginPath(); g.moveTo(x0, y0 - 22); g.quadraticCurveTo(mix(x0, x1, .6) + nx * w, mix(y0, y1, .6) - 22 + ny * w, x1 + nx * w * .8, y1 - 22 + ny * w * .8); g.lineTo(x1 - nx * w * .8, y1 - 22 - ny * w * .8); g.quadraticCurveTo(mix(x0, x1, .6) - nx * w, mix(y0, y1, .6) - 22 - ny * w, x0, y0 - 22); g.fill(); } g.restore();   // 달려간 빛줄기
    for (let i = 6; i > 0; i--) { const q = T - i * .021; if (q > e.hit - .02) bodyAt(g, at(q), { ...throwPose(e, Math.min(t, c - .001)), sw: null }, draw, .085 * (7 - i) * al); } }
  if (t > TH.wind && t < TH.go) for (let i = 2; i > 0; i--) bodyAt(g, at(t), throwPose(e, t - i * .012), draw, .16 * (3 - i));
  bodyAt(g, at(t), throwPose(e, t), draw); if (t < TH.go + .14) swingArc(g, e, t, q => throwPose(e, q), TH.wind, TH.go, 1.1); if (t > c + .1) swingArc(g, at(t), t, q => throwPose(e, q), c + .1, c + .26, .8);
}
function throwGround(g, e, t) { const a = t - e.hit; if (!e.go && t > 0) { const k = pr(t, 0, TH.wind); ring(g, { nz: e.nz, cx: e.x, cy: e.y }, mix(66, 20, io(k)), 4, '#ffe2a6', .45 * k, .02); }
  if (e.go && t < TH.go + .3) { const q = out3((t - TH.go) / .3); ring(g, { nz: e.nz, cx: e.gx, cy: e.gy }, 12 + 60 * q, 12 * (1 - q) + 1, '#fff3d6', .8 * (1 - q)); }
  if (e.down) sub(g, e.tx, e.ty + 2, TK, () => slamGround(g, e.X, SL.hit + a)); const b = a - TH.dash; if (!e.stay && b > 0 && b < .32) { const q = out3(b / .32); ring(g, { nz: e.nz, cx: e.ex, cy: e.ey }, 10 + 74 * q, 14 * (1 - q) + 1, '#fff3d6', .9 * (1 - q)); } }
function throwList(e, t, staff) {
  const L = [], a = t - e.hit; if (e.down) L.push([e.ty - 2, g => sub(g, e.tx, e.ty + 2, TK, () => slamDebris(g, e.X, SL.hit + a, 0))], [e.ty + 40, g => sub(g, e.tx, e.ty + 2, TK, () => slamDebris(g, e.X, SL.hit + a, 1))]);
  for (const { o, s } of e.sh) if (t > s.at && t < s.at + s.l + .32) L.push([o.cy, g => slabDraw(g, o, s, t)]); for (const p of e.pf) { const k = (t - p.at) / p.l; if (k > 0 && k < 1) L.push([p.y + 2, g => puffAt(g, p.v, k, p.x + p.vx * out3(k), p.y + (p.y2 || 0) * out3(k) - p.z * out3(k) - 5, p.r * (.6 + .7 * out3(k)), p.vx * .02)]); }
  if (e.down && a < TH.dash) L.push([e.ty + 1, g => { g.save(); g.translate(e.tx, e.ty); g.scale(e.dir, 1); g.rotate(2.62 + Math.sin(a * 85) * .2 * Math.exp(-a * 11)); g.translate(0, 58); staff(g); g.restore(); }]);   // 꽂혀서 부르르
  return L;
}
function throwFly(g, e, t, staff) {   // 날아가는 지팡이: 빛의 톱날
  if (!e.go || e.down) return; const A = art(), [x, y] = throwAt(e, t), u = t - TH.go, rot = e.dir * u * 34, [ox, oy] = throwAt(e, Math.max(TH.go, t - .05)), an = Math.atan2(y - oy, x - ox), S = Math.min(1, u / .05);
  g.save(); g.globalCompositeOperation = 'lighter'; const [x0, y0] = throwAt(e, Math.max(TH.go, t - .17)), d = Math.hypot(x - x0, y - y0);   // 꼬리: 굵은 앞 → 가는 뒤
  g.save(); g.translate(x, y); g.rotate(an); for (const [w, col, al] of [[34, '#ff8a2a', .42], [21, '#ffcf7a', .6], [8, '#ffffff', .9]]) { g.fillStyle = col; g.globalAlpha = al; g.beginPath(); g.moveTo(-d, 0); g.quadraticCurveTo(-d * .35, -w, 4, -w * .72); g.quadraticCurveTo(16, 0, 4, w * .72); g.quadraticCurveTo(-d * .35, w, -d, 0); g.fill(); } g.restore();
  for (let i = 1; i < 4; i++) { const q = t - i * .045; if (q < TH.go) break; const [X, Y] = throwAt(e, q), k = i / 4; g.save(); g.translate(X, Y); g.rotate(an); g.scale(.3, 1); g.globalAlpha = .5 * (1 - k); g.fillStyle = '#ffe6b4'; g.beginPath(); g.arc(0, 0, 30 + 30 * k, 0, TAU); g.arc(0, 0, 25 + 30 * k, 0, TAU, true); g.fill(); g.restore(); }   // 뚫고 간 공기 고리
  g.translate(x, y); img(g, A.gold, 0, 0, 215 * S, 215 * S, 0, .85); for (const [r0, w, col, al, o] of [[58, 26, '#ff962f', .75, -.22], [58, 17, '#ffdc92', .9, -.1], [58, 8, '#ffffff', 1, 0]]) for (const h of [0, Math.PI]) { g.fillStyle = col; g.globalAlpha = al; g.beginPath(); const N = 16, sp = 2.5; for (let i = 0; i <= N; i++) { const f = i / N, b = rot + h + o * e.dir - e.dir * sp * (1 - f), R = r0 * S; g.lineTo(Math.cos(b) * R, Math.sin(b) * R); } for (let i = N; i >= 0; i--) { const f = i / N, b = rot + h + o * e.dir - e.dir * sp * (1 - f), R = (r0 - w * f ** 1.3) * S; g.lineTo(Math.cos(b) * R, Math.sin(b) * R); } g.closePath(); g.fill(); } g.restore();
  g.save(); g.translate(x, y); g.rotate(rot + Math.PI / 2); g.translate(0, 19); staff(g); g.restore();
}
function throwLight(g, e, t) {
  const A = art(), a = t - e.hit, u = t - TH.go; g.save(); g.globalCompositeOperation = 'lighter';
  if (t > .04 && !e.go) { const [x, y] = knob(e, throwPose(e, t)), k = pr(t, .04, TH.wind); img(g, A.gold, x, y, 96 * k, 96 * k, 0, .9); g.fillStyle = '#fff'; const z = 34 * Math.sin(pr(t, .1, TH.go) * Math.PI); if (z > 1) star(g, x, y, z, 3.4, t * 3); }
  if (e.go && u < .16) { const k = u / .16, x = e.sx + e.dir * 8, an = Math.atan2(e.ty - 14 - e.sy, e.tx - e.sx); img(g, A.gold, x, e.sy, 170, 170, 0, 1 - k); g.fillStyle = '#fff'; g.globalAlpha = 1 - k; star(g, x, e.sy, 66 * (.6 + .5 * k), 6 * (1 - k), .3, 4, .6); for (const q of [0, .12]) { const K = cl(k * 1.3 - q); g.save(); g.translate(x + Math.cos(an) * 44 * K, e.sy + Math.sin(an) * 44 * K); g.rotate(an); g.scale(.32, 1); g.globalAlpha = .8 * (1 - K); g.beginPath(); g.arc(0, 0, 16 + 46 * out3(K), 0, TAU); g.arc(0, 0, 10 + 46 * out3(K), 0, TAU, true); g.fill(); g.restore(); } }
  g.restore();
  if (e.down) { sub(g, e.tx, e.ty + 2, TK, () => { slamBack(g, { ...e.X, H: 0 }, SL.hit + Math.max(.056, a)); slamLight(g, e.X, SL.hit + a); });
    if (a < .36) { const k = a / .36, q = out3(k); g.save(); g.globalCompositeOperation = 'lighter'; g.translate(e.tx, e.ty + 2); g.scale(1, .5); for (const [w, col, al] of [[24, '#ff9a34', .6], [12, '#fff0cc', .95]]) { g.fillStyle = col; g.globalAlpha = al * (1 - k); for (let i = 0; i < 5; i++) { const b0 = i / 5 * TAU + e.dir * (a * 13), N = 12, Ro = 30 + 78 * q; g.beginPath(); for (let j = 0; j <= N; j++) { const b = b0 - e.dir * 1.05 * (1 - j / N); g.lineTo(Math.cos(b) * Ro, Math.sin(b) * Ro); } for (let j = N; j >= 0; j--) { const b = b0 - e.dir * 1.05 * (1 - j / N), v = Ro - w * (j / N) ** 1.2 * (1 - k * .6); g.lineTo(Math.cos(b) * v, Math.sin(b) * v); } g.closePath(); g.fill(); } } g.restore(); } }   // 바닥을 휩쓰는 회전 칼바람
  const b = a - TH.dash; if (!e.stay && b > 0 && b < .24) { const k = b / .24, x = e.ex + e.dir * 12, y = e.ey - 24; g.save(); g.globalCompositeOperation = 'lighter'; img(g, A.gold, x, y, 190, 190, 0, (1 - k) ** 1.3); g.fillStyle = '#ffdf9e'; star(g, x, y, 92 * back(cl(k * 3)) * (1 - io(k)), 8 * (1 - k), .2, 4, .6); g.fillStyle = '#fff'; star(g, x, y, 64 * back(cl(k * 3)) * (1 - io(k)), 5 * (1 - k), .2, 4, .6); g.restore(); }   // 낚아채는 순간 팟
}
// ── 게임에서 쓰는 부분 (대지 진동 · 지팡이 투척) ──
const QL = [], TL = [], NZ = Array.from({ length: 48 }, () => Math.random() * 2 - 1);
export function quakeStart(x, y, dir) { const e = { t: 0, x, y, dir: dir < 0 ? -1 : 1, cx: x, cy: y, seed: ++no, nz: NZ, lines: [], sh: [], pf: [], end: 9 }; e.mote = Array.from({ length: Math.round(12 * qual()) }, () => ({ a: Math.random() * TAU, d: 26 + Math.random() * 44, s: 2 + Math.random() * 2.4, v: Math.random() * 10 | 0 })); if (QL.length > 1) QL.shift(); QL.push(e); return e; }
export const quakeHit = (e, x, y, mons) => quakeLand(e, x, y, e.dir, mons, qual());
export function staffStart(x, y, dir) { const e = { t: 0, x, y, dir: dir < 0 ? -1 : 1, seed: ++no, nz: NZ, sh: [], pf: [], hit: Infinity }; if (TL.length > 2) TL.shift(); TL.push(e); return e; }
export const staffGo = (e, x, y, tx, ty, o) => { throwGo(e, x, y, tx, ty, qual()); Object.assign(e, o); };   // o.shot 날아가는 것 · o.fly 초 (레이드: 스스로 날아감)
export const staffLand = (e, tx, ty, ex, ey) => throwLand(e, tx, ty, ex, ey, qual());
export const staffOut = () => TL.some(e => e.go && e.t < e.hit + TH.dash);   // 지팡이가 손에 없음
export const strBodyNow = () => { for (let i = TL.length - 1; i >= 0; i--) { const e = TL[i]; if (!e.free && e.t < e.hit + TH.dash + .6) return e; } const F = fiveBodyNow(); if (F) return F; for (let i = QL.length - 1; i >= 0; i--) { const e = QL[i]; if (!e.free && e.t < QK.hit + .64) return e; } return null; };
export const strBodyBack = e => (e.five ? e.k !== 'smash' || e.t < .37 : e.lines ? !e.down : !(e.t > e.hit));   // 아직 땅이 터지기 전 (몸이 돌 앞으로 나오지 않음)
export function strBodyPaint(g, e, draw) { if (e.five) return fiveBody(g, e, draw); if (!ON) return bodyAt(g, e, e.lines ? quakePose(e.t) : throwPose(e, e.t), draw); (e.lines ? quakeBody : throwBody)(g, e, e.t, draw); }
function packTick(dt, x, y, swing) {   // x · y = 지금 내 발 자리
  for (let i = QL.length - 1; i >= 0; i--) { const e = QL[i]; if (!e.down) { e.t = Math.min(e.t + dt, QK.hit - .001); e.x = x; e.y = y; if ((e.late = (e.late || 0) + dt) > .8) QL.splice(i, 1); continue; } e.t += dt; if (Math.hypot(x - e.hx, y - e.hy) > 9 || (swing && e.t > QK.hit + .3)) e.free = 1; if (e.t > e.end) QL.splice(i, 1); }
  for (let i = TL.length - 1; i >= 0; i--) { const e = TL[i]; e.x = x; e.y = y; if (!e.go) { e.t = Math.min(e.t + dt, TH.go - .001); if ((e.late = (e.late || 0) + dt) > .8) TL.splice(i, 1); continue; }
    e.t += dt; if (!e.down) { const s = e.shot, k = e.fly ? Math.min(1, (e.t - TH.go) / e.fly) : 0; if (e.fly) e.hist.push([e.t, mix(e.sx, e.tx, k), mix(e.sy, e.ty - (e.up || 14), k)]); else if (!s || s.done || e.t > TH.go + 1.6) { TL.splice(i, 1); continue; } else e.hist.push([e.t, s.x, s.y]); if (e.hist.length > 40) e.hist.shift(); }
    else if (e.t > e.hit + TH.dash && (Math.hypot(x - e.ex, y - e.ey) > 9 || (swing && e.t > e.hit + TH.dash + .3))) e.free = 1; if (e.t > e.hit + 1.7) TL.splice(i, 1); }
}
export function strPackList(g, list, staff) { if (!ON) { for (const e of TL) if (e.down && e.t < e.hit + TH.dash) for (const [y, f] of throwList({ ...e, sh: [], pf: [] }, e.t, staff).slice(2)) list.push({ y, f: () => f(g) }); return; } for (const e of QL) for (const [y, f] of quakeList(e, e.t)) list.push({ y, f: () => f(g) }); for (const e of TL) for (const [y, f] of throwList(e, e.t, staff)) list.push({ y, f: () => f(g) }); const F = []; fiveList(F); for (const [y, f] of F) list.push({ y, f: () => f(g) }); }
export function strPackFly(g, staff) { fiveOver(g); for (const e of TL) if (ON) throwFly(g, e, e.t, staff); else if (e.go && !e.down) { const [x, y] = throwAt(e, e.t); g.save(); g.translate(x, y); g.rotate(e.dir * (e.t - TH.go) * 34); g.translate(0, 19); staff(g); g.restore(); } }

// ───────── 기본 스킬 다섯 (돌 던지기 · 근성 방어 · 풍압 펀치 · 순간 투척 · 스매쉬) ─────────
const P0 = () => ({ h: 0, sx: 1, sy: 1, rot: 0, sw: null, lean: 0 }), wob = (P, a, k, f = 27, d = 12) => { const q = Math.exp(-a * d) * Math.cos(a * f) * k; P.sy = 1 - q; P.sx = 1 + q * .85; };
const BD = []; function boulder(v) {   // 큰 바위: 윗면이 밝고 옆면이 어두운 덩이
  if (BD[v]) return BD[v]; const R = rng(v * 91 + 17), c = cv(176, 176), g = c.getContext('2d'), n = 9, O = [], I = []; g.translate(88, 88); for (let i = 0; i < n; i++) { const a = i / n * TAU + (R() - .5) * .3, r = 62 + R() * 18; O.push([Math.cos(a) * r, Math.sin(a) * r * .92]); I.push([Math.cos(a + .2) * r * .5 - 7 + R() * 8, Math.sin(a + .2) * r * .46 - 13 + R() * 8]); }
  const F = (Q, col) => { g.fillStyle = g.strokeStyle = col; g.lineWidth = 1.6; g.lineJoin = 'round'; g.beginPath(); Q.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); g.stroke(); }, pal = ['#eadabd', '#cdb894', '#a98d6b', '#846a50', '#63503f'];
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = Math.atan2(O[i][1] + O[j][1], O[i][0] + O[j][0]), l = Math.cos(a + 2.1), k = l > .6 ? 1 : l > .05 ? 2 : l > -.55 ? 3 : 4; F([O[i], O[j], I[j]], pal[k]); F([O[i], I[j], I[i]], pal[Math.max(0, k - (R() < .5 ? 1 : 0))]); } F(I, pal[0]); F([I[1], I[2], I[3], I[4], [(I[0][0] + I[4][0]) / 2, (I[0][1] + I[4][1]) / 2]], pal[1]);
  g.fillStyle = 'rgba(99,80,63,.55)'; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse((R() - .5) * 84, (R() - .5) * 74, 2 + R() * 4, 1.4 + R() * 2.6, 0, 0, TAU); g.fill(); } return BD[v] = c;
}
const burst = (g, x, y, k, r, seed, n = 11, w = 5) => { if (k < 0 || k >= 1) return; const A = art(), R = rng(seed * 31 + 7); g.save(); g.globalCompositeOperation = 'lighter'; img(g, A.gold, x, y, r * 2.6, r * 2.6, 0, (1 - k) ** 1.6); if (k < .4) img(g, A.white, x, y, r * 1.1 * (1 - k * 2), r * 1.1 * (1 - k * 2)); for (const [m, col, al] of [[1, '#ffb257', .7], [.5, '#fff', 1]]) { g.fillStyle = col; const Q = rng(seed * 31 + 7); for (let i = 0; i < n; i++) { const a = i / n * TAU + Q() * .5, l = r * (.7 + Q() * .8), r0 = 6 + l * out3(k) * .8, r1 = 8 + l * out5(k), q = w * m * (1 - k) + .3, c = Math.cos(a), s = Math.sin(a); g.globalAlpha = al * (1 - k) ** .8; g.beginPath(); g.moveTo(x + c * r0 - s * q, y + s * r0 + c * q); g.lineTo(x + c * r1, y + s * r1); g.lineTo(x + c * r0 + s * q, y + s * r0 - c * q); g.fill(); } } g.restore(); };
const chunks = (n, seed, d0, d1, s0, s1, v0, v1) => { const R = rng(seed), r = (a, b) => a + R() * (b - a); return Array.from({ length: n }, () => ({ a: r(0, TAU), d: r(d0, d1), s: r(s0, s1), vz: r(v0, v1), v: R() * 10 | 0, w: r(-12, 12) })); };
const chunkPush = (L, C, x, y, z0, u, y0 = y) => { if (u <= 0 || u > 1.1) return; const A = art(); for (const q of C) { const T = (q.vz + Math.sqrt(q.vz * q.vz + 1960 * z0)) / 980, w = Math.min(u, T), z = z0 + q.vz * w - 490 * w * w, d = q.d * (1 - Math.exp(-3.4 * w)), al = 1 - pr(u, T + .12, T + .36); if (al > 0) L.push([y0 + Math.sin(q.a) * d * .5, g => img(g, A.rock[q.v], x + Math.cos(q.a) * d, y + Math.sin(q.a) * d * .5 - z - q.s * .3, q.s * 1.5, q.s * 1.5, w * q.w, al)]); } };
const puffRing = (L, x, y, u, n, d, r, l, seed, z = 14) => { const k = u / l; if (k <= 0 || k >= 1) return; for (let i = 0; i < n; i++) { const a = (i + (seed % 7) * .13) / n * TAU; L.push([y + Math.sin(a) * d * .5 * out3(k) + 2, g => puffAt(g, (i + seed) % 5, k, x + Math.cos(a) * d * out3(k), y + Math.sin(a) * d * .5 * out3(k) - z * (i % 3 + 1) / 2 * k - 5, r * (.8 + (i % 3) * .2) * (.6 + .6 * out3(k)), a)]); } };
const slabRing = (L, x, y, t, at, n, d, w, h, l, seed) => { const R = rng(seed * 13 + 1), r = (a, b) => a + R() * (b - a); for (let i = 0; i < n; i++) { const a = i / n * TAU + r(-.25, .25), q = shard(x, y, a, d * r(.85, 1.15), w * r(.8, 1.2), h * r(.65, 1.2) * (Math.sin(a) > .4 ? .55 : 1), at + r(0, .02), l * r(.8, 1.2), R(), r(.4, .9), r(-.3, .3)); if (t > at && t < q.s.at + q.s.l + .32) L.push([y + Math.sin(a) * d * .5, g => slabDraw(g, q.o, q.s, t)]); } };
const dizzy = (g, x, y, u, l = 1) => { if (u < .1 || u > l) return; const al = Math.min(1, (u - .1) / .1, (l - u) / .2); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const a = u * 6 + i * TAU / 3; g.globalAlpha = al * (.65 + .35 * Math.sin(a)); img(g, art().gold, x + Math.cos(a) * 17, y + Math.sin(a) * 5, 20, 20); g.fillStyle = '#fff3cf'; star(g, x + Math.cos(a) * 17, y + Math.sin(a) * 5, 6.5, 1.8, u * 3 + i, 4, 1); } g.restore(); };
const ghosts = (g, e, t, pose, draw, n, dt, al, at) => { for (let i = n; i > 0; i--) bodyAt(g, at ? at(t - i * dt) : e, pose(t - i * dt), draw, al * (n + 1 - i)); };
const S5 = {};

// ── 돌 던지기: 땅을 쥐어 바위를 뽑아 → 머리 위로 → 던져서 산산조각 ──
S5.rock = { x: -120, end: 1.75, go: .26, make(e, M) { const m = M[0], X = e.x + 22, Y = e.y - 62; e.sx = X; e.sy = Y; e.m = m; e.hit = .26 + Math.hypot(m.x - X, m.y - 22 - Y) / 820; e.C = chunks(16, e.seed * 5 + 1, 40, 120, 8, 21, 90, 300); e.D = chunks(8, e.seed * 5 + 2, 20, 56, 4, 9, 120, 240); return [[m, e.hit, 1, 1.35]]; },
  pose(e, t) { const P = P0(); P.no = 1; if (t < .08) { const k = out3(t / .08); P.ar = mix(.4, .1, k); P.lean = .5 * k; P.sy = 1 - .2 * k; P.sx = 1 + .16 * k; } else if (t < .2) { const k = back(cl((t - .08) / .12)); P.ar = mix(.1, .92, cl(k)); P.lean = mix(.5, -.34, k); P.sy = .8 + .28 * k; P.sx = 1.16 - .2 * k; } else if (t < .26) { const k = pr(t, .22, .26); P.ar = mix(.92, .3, k * k); P.lean = mix(-.34, .5, k * k); P.h = 7 * Math.sin(k * Math.PI); } else { const a = t - .26; P.ar = a < .25 ? .3 : null; P.lean = .5 * Math.exp(-a * 8); wob(P, a, .16); } return P; },
  at(e, t) { if (t < .26) { const k = io(pr(t, .08, .2)), q = pr(t, .22, .26); return [mix(mix(e.x + 30, e.x - 6, k), e.sx, q), mix(mix(e.y + 4, e.y - 82, k), e.sy, q) - 16 * Math.sin(k * Math.PI)]; } const k = pr(t, .26, e.hit); return [mix(e.sx, e.m.x, k), mix(e.sy, e.m.y - 22, k) - 20 * Math.sin(k * Math.PI)]; },
  ground(g, e, t) { if (t > .08) miniDecal(g, e.x + 30, e.y + 4, .62, e.seed, t - .08); if (t > e.hit) { miniDecal(g, e.m.x, e.m.y + 2, .95, e.seed + 1, t - e.hit); const q = (t - e.hit) / .32; if (q < 1) ring(g, { nz: NZ, cx: e.m.x, cy: e.m.y }, 14 + 74 * out3(q), 14 * (1 - q) + 1, '#fff3d6', .85 * (1 - q)); } if (t > .08 && t < .34) { const q = (t - .08) / .26; ring(g, { nz: NZ, cx: e.x + 30, cy: e.y + 4 }, 8 + 40 * out3(q), 9 * (1 - q) + 1, '#fff3d6', .7 * (1 - q)); } },
  list(L, e, t) { slabRing(L, e.x + 30, e.y + 4, t, .08, 7, 17, 8, 24, .24, e.seed); puffRing(L, e.x + 30, e.y + 4, t - .08, 6, 30, 12, .45, e.seed); chunkPush(L, e.D, e.x + 30, e.y + 4, 0, t - .08); slabRing(L, e.m.x, e.m.y + 2, t, e.hit, 9, 24, 9, 27, .3, e.seed + 3); puffRing(L, e.m.x, e.m.y, t - e.hit, 9, 58, 17, .7, e.seed + 1, 22); chunkPush(L, e.C, e.m.x, e.m.y, 24, t - e.hit, e.m.y + 6); if (t > .3 && t < e.hit + .35) for (let i = 1; i < 6; i++) { const s = .26 + (e.hit - .26) * i / 6, k = (t - s) / .32; if (k > 0 && k < 1) { const [x, y] = this.at(e, s); L.push([e.m.y - 1, g => puffAt(g, i % 5, k, x, y, 13 * (.7 + .5 * k), i)]); } } },
  over(g, e, t) { if (t < .08 || t >= e.hit) return; const [x, y] = this.at(e, t), u = t - .26, S = back(cl((t - .08) / .1)) * 58; if (u > 0) { const [x0, y0] = this.at(e, Math.max(.26, t - .09)), d = Math.hypot(x - x0, y - y0); g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.rotate(Math.atan2(y - y0, x - x0)); for (const [w, col, al] of [[30, '#ff962f', .4], [19, '#ffdc92', .55], [8, '#fff', .7]]) { g.fillStyle = col; g.globalAlpha = al; g.beginPath(); g.moveTo(-d * 1.25, 0); g.quadraticCurveTo(-d * .4, -w, 6, -w * .8); g.quadraticCurveTo(22, 0, 6, w * .8); g.quadraticCurveTo(-d * .4, w, -d * 1.25, 0); g.fill(); } g.restore(); } img(g, boulder(e.seed % 3), x, y, S, S, u > 0 ? u * 15 : -.5 + t * 2); },
  light(g, e, t) { burst(g, e.x + 30, e.y, (t - .08) / .2, 34, e.seed, 8, 4); burst(g, e.sx + 14, e.sy, (t - .26) / .16, 36, e.seed + 1, 8, 4); burst(g, e.m.x, e.m.y - 22, (t - e.hit) / .26, 78, e.seed + 2, 14, 8); dizzy(g, (e.h || e.m).x, (e.h || e.m).y - 62, t - e.hit, 1.1); },
  shake: (e, t) => (t > .08 ? 3 * Math.exp(-(t - .08) * 16) : 0) + (t > e.hit ? 8 * Math.exp(-(t - e.hit) * 10) : 0) };

// ── 풍압 펀치: 주먹 모양 바람이 몬스터에서 몬스터로 ──
const fist = (g, x, y, a, S, al) => { g.save(); g.translate(x, y); g.rotate(a); if (Math.cos(a) < 0) g.scale(1, -1); g.scale(S, S); g.globalAlpha *= al; const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  g.save(); g.globalCompositeOperation = 'lighter'; img(g, art().gold, 0, 0, 128, 128, 0, .8); g.restore();
  g.fillStyle = '#e88a35'; rr(-22, -19.5, 25, 39, 10); for (let i = 0; i < 4; i++) rr(-4, -20 + i * 9.9, 25 - [2, 0, 1, 4][i], 10.4, 5);   // 그늘진 바깥
  g.fillStyle = '#ffd392'; rr(-20, -18, 22, 34, 8.5); for (let i = 0; i < 4; i++) rr(-1.5, -18.8 + i * 9.9, 20.5 - [2, 0, 1, 4][i], 7.6, 3.8);   // 손가락 마디 넷
  g.fillStyle = '#fffaf0'; for (let i = 0; i < 4; i++) rr(6, -18 + i * 9.9, 11 - [2, 0, 1, 4][i], 4, 2); rr(-17, -15.5, 15, 7, 3.5);
  g.fillStyle = '#e88a35'; rr(-10, -3.4, 20.5, 13, 6.5); g.fillStyle = '#ffe2b0'; rr(-9, -2.6, 18, 9.6, 4.8); g.fillStyle = '#fffaf0'; rr(-5, -1.4, 11, 3.6, 1.8);   // 감싼 엄지
  g.restore(); };
S5.punch = { x: -120, end: 1.75, make(e, M) { const n = e.n = [[e.x + 18, e.y - 26], ...M.slice(0, 4).map(m => [m.x, m.y - 24])], T = e.T = [.13]; for (let i = 1; i < n.length; i++) T.push(T[i - 1] + (i === 1 ? .15 : .13)); e.ms = M.slice(0, 4); e.hit = T[1]; return e.ms.map((m, i) => [m, T[i + 1], Math.sign(n[i + 1][0] - n[i][0]) || 1, 1.05]); },
  pose(e, t) { const P = P0(); P.no = 1; if (t < .1) { const k = out3(t / .1); P.ar = mix(.5, .95, k); P.lean = -.34 * k; P.sy = 1 - .14 * k; P.sx = 1 + .11 * k; } else { const k = out3(pr(t, .1, .14)), b = io(pr(t, .42, .6)); P.ar = t < .6 ? mix(.95, .55, k) : null; P.lean = mix(-.34, .36, k) * (1 - b); P.dx = 17 * k * (1 - b); if (t > .14) wob(P, t - .14, .14); } return P; },
  ground(g, e, t) { if (t > .13 && t < .42) { const q = (t - .13) / .29; ring(g, { nz: NZ, cx: e.x, cy: e.y }, 10 + 48 * out3(q), 10 * (1 - q) + 1, '#fff3d6', .75 * (1 - q)); } e.ms.forEach((m, i) => { const q = (t - e.T[i + 1]) / .3; if (q > 0 && q < 1) ring(g, { nz: NZ, cx: m.x, cy: m.y }, 10 + 44 * out3(q), 9 * (1 - q) + 1, '#fff3d6', .7 * (1 - q)); }); },
  list(L, e, t) { puffRing(L, e.x - 8, e.y, t - .12, 6, 34, 12, .45, e.seed); e.ms.forEach((m, i) => { puffRing(L, m.x, m.y, t - e.T[i + 1], 6, 38, 12, .5, e.seed + i); slabRing(L, m.x, m.y + 2, t, e.T[i + 1], 5, 18, 6, 14, .16, e.seed + i); }); },
  light(g, e, t) { const A = art(), n = e.n, T = e.T; if (t < .13 && t > .02) { const k = pr(t, .02, .12); g.save(); g.globalCompositeOperation = 'lighter'; const x = e.x - 16, y = e.y - 34; img(g, A.gold, x, y, 70 * k, 70 * k, 0, .9); for (let i = 0; i < 6; i++) { const a = i * 1.05 + t * 12, d = 34 * (1 - k); img(g, A.white, x + Math.cos(a) * d, y + Math.sin(a) * d, 8, 8, 0, k); } g.restore(); }
    burst(g, e.x + 30, e.y - 26, (t - .13) / .18, 46, e.seed, 9, 5);
    for (let i = 0; i + 1 < n.length; i++) { const [x0, y0] = n[i], [x1, y1] = n[i + 1], a = Math.atan2(y1 - y0, x1 - x0), D = Math.hypot(x1 - x0, y1 - y0), k = pr(t, T[i], T[i + 1]), f = 1 - pr(t, T[i + 1], T[i + 1] + .2); if (t < T[i] || f <= 0) continue; const h = D * k, s = D * Math.max(0, k - .75 + (1 - f) * .75);
      g.save(); g.translate(x0, y0); g.rotate(a); g.globalCompositeOperation = 'lighter'; for (const [w, col, al] of [[26, '#ffa648', .34], [16, '#ffe2a4', .5], [6, '#fff', .85]]) { g.fillStyle = col; g.globalAlpha = al * f; g.beginPath(); g.moveTo(s, 0); g.quadraticCurveTo(mix(s, h, .6), -w, h, -w * .7); g.lineTo(h, w * .7); g.quadraticCurveTo(mix(s, h, .6), w, s, 0); g.fill(); }
      for (let j = 1; j < 5; j++) { const q = j / 5; if (q > k) break; const u = cl((t - mix(T[i], T[i + 1], q)) / .22); if (u >= 1) continue; g.save(); g.translate(D * q, 0); g.scale(.32, 1); g.globalAlpha = .75 * (1 - u); g.fillStyle = '#fff1cf'; g.beginPath(); g.arc(0, 0, 13 + 20 * out3(u), 0, TAU); g.arc(0, 0, Math.max(0, 9 + 21 * out3(u) + 3 * u), 0, TAU, true); g.fill(); g.restore(); } g.restore();
      if (k > 0 && k < 1) fist(g, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, a, .95 + .25 * Math.sin(k * Math.PI), 1);
      const u = t - T[i + 1]; if (u > 0 && u < .14) fist(g, x1 + Math.cos(a) * 8, y1 + Math.sin(a) * 8, a, 1.2 + u * 5, 1 - u / .14); burst(g, x1, y1, u / .22, 52, e.seed + i, 10, 6); } },
  shake: (e, t) => (t > .13 ? 4 * Math.exp(-(t - .13) * 16) : 0) + e.ms.reduce((s, _, i) => s + (t > e.T[i + 1] ? 3.5 * Math.exp(-(t - e.T[i + 1]) * 18) : 0), 0) };

// ── 순간 투척: 돌 여섯 개가 몸 둘레를 돌다가 하나씩 쏘아짐 (켜져 있는 동안 나를 따라다님) ──
S5.rapid = { init(e) { e.last = [0, 0, 0, 0, 0, 0]; e.ni = 0; }, orb(e, i, t) { const a = i / 6 * TAU + t * 3.2, k = out3(pr(t, .1 + i * .03, .38 + i * .03)); return [e.px + Math.cos(a) * 36 * k, e.py + Math.sin(a) * 13 * k - 34 * k - 3 * Math.sin(t * 5 + i), Math.sin(a)]; },
  size: (e, i, t) => (e.last[i] ? back(pr(t, e.last[i] + .16, e.last[i] + .36)) : pr(t, .1 + i * .03, .2 + i * .03)) * (e.off ? 1 - pr(t, e.off, e.off + .25) : 1),
  pose(e, t) { const P = P0(); P.no = 1; P.ar = .3; if (t < .1) { const k = out3(t / .1); P.sy = 1 - .2 * k; P.sx = 1 + .15 * k; } else wob(P, t - .1, .2); return P; },
  ground(g, e, t) { if (t > .1 && t < 1.5) miniDecal(g, e.x, e.y + 2, .72, e.seed, t - .1); if (t > .1 && t < .44) { const q = (t - .1) / .34; ring(g, { nz: NZ, cx: e.x, cy: e.y }, 12 + 60 * out3(q), 11 * (1 - q) + 1, '#fff3d6', .8 * (1 - q)); } if (t > .3) ring(g, { nz: NZ, cx: e.px, cy: e.py + 1 }, 36, 3, '#ffd994', (.32 + .1 * Math.sin(t * 6)) * Math.min(1, (t - .3) * 4) * (e.off ? 1 - pr(t, e.off, e.off + .25) : 1)); },
  list(L, e, t) { const A = art(); slabRing(L, e.x, e.y + 2, t, .1, 8, 26, 7, 17, .2, e.seed); puffRing(L, e.x, e.y, t - .1, 8, 46, 13, .5, e.seed); for (let i = 0; i < 6; i++) { const s = this.size(e, i, t), [x, y, z] = this.orb(e, i, t); if (s > .02) L.push([e.py + (z > 0 ? 3 : -3), g => { g.save(); g.globalCompositeOperation = 'lighter'; img(g, A.gold, x, y, 34 * s, 34 * s, 0, .5); g.restore(); img(g, A.rock[(i * 3 + 1) % 10], x, y, 19 * s, 19 * s, t * 2 + i); }]); } },
  light(g, e, t) { burst(g, e.x, e.y - 6, (t - .1) / .2, 44, e.seed, 9, 5); if (e.sx != null) burst(g, e.sx, e.sy, (t - e.st) / .12, 22, e.seed, 7, 3); } };

// ── 근성 방어: 힘을 모아 팍! → 몸을 기운이 감싸고, 맞으면 튕겨 냄 (막는 횟수가 남아 있는 동안 나를 따라다님) ──
S5.guard = { init(e) { e.bk = []; e.R = chunks(8, e.seed * 3 + 1, 26, 46, 6, 12, 0, 1); },
  pose(e, t) { const P = P0(); if (t < .2) { const k = out3(pr(t, 0, .13)), j = Math.sin(t * 150) * 1.2 * k; P.no = 1; P.ar = mix(.4, .7, k); P.sy = 1 - .24 * k; P.sx = 1 + .17 * k; P.dx = j; return P; } const a = t - .2; P.sw = a < .5 ? .5 : null; const q = Math.exp(-a * 9) * Math.cos(a * 26); P.sy = 1 + .28 * q; P.sx = 1 + .2 * q; for (const [b] of e.bk) { const v = t - b; P.sx += .13 * Math.exp(-v * 14) * Math.cos(v * 34); P.sy -= .1 * Math.exp(-v * 14) * Math.cos(v * 34); } return P; },
  on: (e, t) => (e.off ? 1 - pr(t, e.off, e.off + .3) : 1),
  ground(g, e, t) { if (t < .2) { const k = t / .2; ring(g, { nz: NZ, cx: e.x, cy: e.y }, mix(74, 20, io(k)), 5, '#ffd48a', .6 * k, .02); return; } for (const [d, w, l] of [[0, 18, .4], [.07, 9, .45]]) { const q = (t - .2 - d) / l; if (q > 0 && q < 1) ring(g, { nz: NZ, cx: e.x, cy: e.y }, 14 + 104 * out3(q), w * (1 - q) + 1, '#fff3d6', .9 * (1 - q)); } g.save(); g.globalCompositeOperation = 'lighter'; img(g, art().gold, e.px, e.py, 150, 66, 0, (.6 + .1 * Math.sin(t * 9)) * this.on(e, t) * mix(1, .6, pr(t, .8, 1.4))); g.restore(); },
  flame(g, e, t, front) { const k = back(cl(pr(t, .2, .34))) * this.on(e, t); if (k <= 0) return; const cx = e.px, by = e.py + 3, dim = mix(1, .62, pr(t, .8, 1.4)), hit = e.bk.reduce((s, [b]) => s + .22 * Math.exp(-(t - b) * 9), 0) + .35 * Math.exp(-(t - .2) * 7); g.save(); g.globalCompositeOperation = 'lighter';
    if (!front) for (const [m, col, al, ph] of [[1, '#ff8a2c', .3, 0], [.84, '#ffc05a', .36, 2], [.66, '#fff0c8', .42, 4]]) {   // 몸을 둥글게 감싸는 기운: 윗가장자리만 작은 혀처럼 일렁임
      g.fillStyle = col; g.globalAlpha = al * dim; g.beginPath(); const N = 72, W = (39 + hit * 30) * k * m + 4, H = (43 + hit * 34) * k * m + 4, cy = by - 31; for (let i = 0; i <= N; i++) { const a = i / N * TAU, c = Math.cos(a), s = Math.sin(a), up = pr(-s, -.35, 1), saw = Math.abs(((a * 11 / TAU * 1 + t * (c < 0 ? 1.9 : -1.9) + ph) % 1 + 1) % 1 - .5) * 2, w = 1 + up * (.05 + .2 * saw ** 1.6 + .05 * Math.sin(t * 17 + a * 4)); const x = cx + c * W * w, y = cy + s * H * w - up * up * 7; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.fill(); }
    else for (let i = 0; i < 9; i++) { const ph = (t * (1.1 + (i * 37 % 10) / 16) + i * .37) % 1, a = (i + .5) / 9 * 2 - 1, x = cx + a * 38 * k + Math.sin(t * 6 + i) * 3, y = by - 6 - ph * 84 * k, z = 9 * (1 - ph) * k; if (z < 1) continue; g.fillStyle = i % 2 ? '#ffd27a' : '#fff'; g.globalAlpha = .8 * Math.sin(ph * Math.PI); g.beginPath(); g.moveTo(x, y - z * 1.7); g.quadraticCurveTo(x + z * .32, y, x, y + z); g.quadraticCurveTo(x - z * .32, y, x, y - z * 1.7); g.fill(); }   // 위로 튀는 빛
    g.restore(); },
  list(L, e, t) { const A = art(); slabRing(L, e.x, e.y + 2, t, .2, 10, 34, 9, 25, .34, e.seed); puffRing(L, e.x, e.y, t - .2, 12, 88, 17, .65, e.seed, 18); L.push([e.py - 6.6, g => this.flame(g, e, t, 0)], [e.py - 5, g => this.flame(g, e, t, 1)]); if (t > .2) e.R.forEach((q, i) => { const k = out3(pr(t, .2, .5)), z = (26 + (i * 29 % 40)) * k + Math.sin(t * 4 + i) * 3, d = e.off ? pr(t, e.off, e.off + .25) : 0, a = q.a + t * .5; L.push([e.py + Math.sin(a) * q.d * .5 - 6, g => img(g, A.rock[q.v], e.px + Math.cos(a) * q.d, e.py + Math.sin(a) * q.d * .5 - z * (1 - d * d), q.s * 1.4, q.s * 1.4, t + i, 1 - d ** 3)]); }); },
  light(g, e, t) { const A = art(); if (t < .2) { g.save(); g.globalCompositeOperation = 'lighter'; const k = pr(t, 0, .18); for (let i = 0; i < 10; i++) { const a = i * .63 + .3, d = 66 * (1 - pr(t, i * .006, .17)); img(g, A.gold, e.x + Math.cos(a) * d, e.y - 24 + Math.sin(a) * d * .8, 18, 18, 0, k); } img(g, A.gold, e.x, e.y - 24, 100 * k, 100 * k, 0, .7 * k); g.restore(); } burst(g, e.x, e.y - 24, (t - .2) / .26, 84, e.seed, 15, 8);
    e.bk.forEach(([b, s], i) => { const u = t - b; if (u < 0 || u > .34) return; const k = u / .34, x = e.px + s * 25, y = e.py - 26; g.save(); g.globalCompositeOperation = 'lighter'; g.translate(e.px, y); g.scale(s, 1); for (const [r, w, col, al] of [[36, 17, '#ff9a34', .7], [37, 10, '#ffe0a0', .9], [38, 5, '#fff', 1]]) { g.globalAlpha = al * (1 - k); g.fillStyle = col; const R = r + 12 * out3(k); g.beginPath(); g.arc(0, 0, R, -1.15, 1.15); g.arc(-w * (1 - k * .5), 0, R * .93, 1.02, -1.02, true); g.fill(); } g.restore(); burst(g, x + s * 8, y, u / .24, 46, e.seed + i, 11, 5); }); } };

// ── 스매쉬: 몬스터에게 뛰어들어 머리 위에서 내려찍음 → 돌기둥이 앞으로 솟음 ──
S5.smash = { x: -130, end: 2, make(e, M) { const m = e.m = M[0]; e.hit = .37; e.ex = m.x - 40; e.ey = m.y + 3; e.X = slamMake(m.x - 4, m.y + 4, 1, e.seed + 2, .7); e.X.cx = m.x - 4; e.X.cy = m.y + 4; e.X.wall = e.X.wall.filter((w, i) => w.d < 130 ? i % 2 : i % 3 === 0); const R = rng(e.seed * 77), r = (a, b) => a + R() * (b - a); e.sp = []; for (let i = 0; i < 6; i++) for (let j = -1; j <= 1; j++) if (i > 0 || !j) { const d = 24 + i * 19; e.sp.push(shard(m.x + d, m.y + 3 + j * (8 + i * 4.6) + r(-3, 3), r(-.3, .3) + j * .25, 0, r(9, 14) * (1 - i * .06), r(46, 62) * (1 - i * .115) * (j ? .72 : 1), .37 + i * .032 + r(0, .012), r(.36, .5), R(), r(.35, .6), r(-.3, .3))); } return [[m, .37, 1, 1.5]]; },
  pose(e, t) { const P = P0(); if (t < .08) { const k = out3(t / .08); P.sw = mix(.5, .85, k); P.sy = 1 - .26 * k; P.sx = 1 + .19 * k; P.lean = -.12 * k; } else if (t < .37) { const k = pr(t, .08, .37), d = pr(t, .29, .37); P.h = 92 * Math.sin(Math.min(1, k * 1.02) ** .8 * Math.PI) * (1 - d * .15); P.sw = t < .29 ? mix(.85, 1, pr(t, .08, .18)) : mix(1, .2, d ** 1.5); P.lean = t < .29 ? mix(-.12, -.42, pr(t, .08, .22)) : mix(-.42, .42, d); P.sy = 1 + .16 * Math.sin(k * Math.PI); P.sx = 1 - .1 * Math.sin(k * Math.PI); } else { const a = t - .37; P.sw = a < .42 ? .2 : a < .62 ? mix(.2, .5, io((a - .42) / .2)) : null; P.lean = .36 * (1 - io(pr(a, .4, .6))); wob(P, a, .3); } return P; },
  at(e, t) { const k = pr(t, .08, .35); return { x: mix(e.x, e.ex, k), y: mix(e.y, e.ey, k), dir: 1 }; },
  ground(g, e, t) { if (t > .08 && t < .4) { const q = (t - .08) / .32; ring(g, { nz: NZ, cx: e.x, cy: e.y }, 10 + 52 * out3(q), 12 * (1 - q) + 1, '#fff3d6', .85 * (1 - q)); } if (t > .37) sub(g, e.m.x - 4, e.m.y + 4, .58, () => slamGround(g, e.X, SL.hit + t - .37)); },
  list(L, e, t) { puffRing(L, e.x, e.y, t - .08, 8, 42, 14, .5, e.seed); const a = t - .37; if (a > 0) { L.push([e.m.y - 2, g => sub(g, e.m.x - 4, e.m.y + 4, .58, () => slamDebris(g, e.X, SL.hit + a, 0))], [e.m.y + 30, g => sub(g, e.m.x - 4, e.m.y + 4, .58, () => slamDebris(g, e.X, SL.hit + a, 1))]); for (const { o, s } of e.sp) { if (t > s.at && t < s.at + s.l + .32) L.push([o.cy + 1, g => slabDraw(g, o, s, t)]); const k = (t - s.at) / .4; if (k > 0 && k < 1) L.push([o.cy + 3, g => puffAt(g, (o.cx | 0) % 5, k, o.cx + 8 * k, o.cy - 10 * k, 11 * (.7 + .5 * k), k)]); } } },
  light(g, e, t) { const a = t - .37; burst(g, e.x, e.y - 4, (t - .08) / .16, 34, e.seed, 8, 4); if (t > .16 && t < .37) { const P = this.pose(e, t), [x, y] = knob({ ...this.at(e, t) }, P); g.save(); g.globalCompositeOperation = 'lighter'; const k = pr(t, .16, .28); img(g, art().gold, x, y, 110 * k, 110 * k, 0, .9); g.fillStyle = '#fff'; const z = 40 * Math.sin(pr(t, .2, .33) * Math.PI); if (z > 1) star(g, x, y, z, 3.6, t * 4); g.restore(); } if (a > 0) sub(g, e.m.x - 4, e.m.y + 4, .58, () => { slamBack(g, { ...e.X, H: 0 }, SL.hit + Math.max(.056, a)); slamLight(g, e.X, SL.hit + a); }); dizzy(g, (e.h || e.m).x, (e.h || e.m).y - 62, a, 1.3); },
  body(g, e, t, draw) { const pose = q => this.pose(e, q), at = q => this.at(e, q); if (t > .1 && t < .4) ghosts(g, e, t, pose, draw, 4, .017, .07, at); bodyAt(g, at(t), pose(t), draw); swingArc(g, at(t), t, pose, .28, .37, 1.25); },
  shake: (e, t) => (t > .08 ? 3 * Math.exp(-(t - .08) * 16) : 0) + (t > .37 ? 13 * Math.exp(-(t - .37) * 8.5) : 0) };

// ── 게임에서 쓰는 부분 (기본 스킬 다섯) ──  왼쪽을 볼 때는 전체를 거울처럼 뒤집어 그림 (그림은 모두 오른쪽 기준)
const FL = [], PB = [], F_ACT = { rock: .3, guard: .22, punch: .2, rapid: .12, smash: .38 }, F_BODY = { rock: .62, guard: .7, punch: .62, rapid: .32, smash: 1 }, F_END = { rock: 1.5, punch: 1.3, smash: 1.62 };
const loc = (e, x) => e.x + (x - e.x) * e.dir, mir = (g, e, f) => { if (e.dir > 0) return f(g); g.save(); g.translate(e.x, 0); g.scale(-1, 1); g.translate(-e.x, 0); f(g); g.restore(); };
export function fiveStart(k, x, y, dir) { const keep = k === 'rapid' || k === 'guard', e = { k, five: 1, t: 0, x, y, px: x, py: y, dir: keep || dir >= 0 ? 1 : -1, seed: ++no, m: { x: x + 200, y }, ms: [], n: [[x + 18, y - 26]], T: [.13], hit: Infinity, end: 9 }; if (keep) for (let i = FL.length - 1; i >= 0; i--) if (FL[i].k === k) FL.splice(i, 1);
  if (k === 'rock') { const q = qual(); e.sx = x + 22; e.sy = y - 62; e.C = chunks(Math.round(6 + 10 * q), e.seed * 5 + 1, 40, 120, 8, 21, 90, 300); e.D = chunks(Math.round(3 + 5 * q), e.seed * 5 + 2, 20, 56, 4, 9, 120, 240); } S5[k].init?.(e); if (FL.length > 6) FL.shift(); FL.push(e); return e; }
const fiveLive = e => ({ ...e, x: loc(e, e.px), y: e.py, sx: loc(e, e.px) + 22, sy: e.py - 62 });
export function fiveRock(e, m) { const E = fiveLive(e); Object.assign(e, { go: 1, t: .26, sx: E.sx, sy: E.sy, tm: m, m: { x: loc(e, m.x), y: m.y } }); e.hit = .26 + Math.max(60, Math.hypot(e.m.x - e.sx, e.m.y - 22 - e.sy)) / 820; return e.hit - .26; }   // 손을 떠남 → 닿기까지 초
export function fiveSmash(e, m) { S5.smash.make(e, [{ x: loc(e, m.x), y: m.y }]); e.tm = m; return [e.x + (e.ex - e.x) * e.dir, e.ey - 6]; }   // 내려설 자리
export function fiveLand(e, m) { const x = loc(e, m.x); e.tm = m; if (e.k === 'smash') S5.smash.make(e, [{ x, y: m.y }]); else e.m = { x, y: m.y }; e.t = e.hit; e.down = 1; e.end = e.t + F_END[e.k]; }
export function fivePunch(e, x, y, w) { if (e.n.length < 2) e.n[0] = [loc(e, e.px) + 18, e.py - 26]; e.n.push([loc(e, x), y - 24]); e.T.push(e.t + w); e.ms.push({ x: loc(e, x), y }); e.end = e.t + w + F_END.punch; }
export const fiveDrop = e => { const i = FL.indexOf(e); if (i >= 0) FL.splice(i, 1); }, fiveOn = k => ON && FL.some(e => e.k === k && !e.off);
export function fiveKeep(k, on) { for (const e of FL) if (e.k === k && !on && !e.off && e.t > .3) { e.off = e.t; e.end = e.t + .32; } }   // 순간 투척 · 근성 방어가 끝남
export function fiveBlock(s) { const e = FL.find(e => e.k === 'guard'); if (!e) return false; e.bk.push([e.t, s]); if (e.bk.length > 4) e.bk.shift(); return ON; }
export function fivePeb() { const e = FL.find(e => e.k === 'rapid' && !e.off); if (!e || e.t < .3) return null; const i = e.ni++ % 6, [x, y] = S5.rapid.orb(e, i, e.t); e.last[i] = e.t; e.sx = x; e.sy = y; e.st = e.t; return [x, y]; }   // 돌 하나가 떠남 (떠난 자리)
export const pebHit = (x, y) => { if (ON && PB.length < 8) PB.push({ x, y, u: 0, s: ++no, C: chunks(5, no * 9, 16, 54, 4, 9, 70, 210) }); };
export function pebDraw(g, p) { const A = art(), x0 = p.x0 ?? p.x, l = Math.min(96, Math.hypot(p.x - x0, p.y - (p.y0 ?? p.y))); if (ON) { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(p.x, p.y); g.rotate(p.a); for (const [w, col, al] of [[12, '#ff962f', .55], [7, '#ffe09c', .8], [3, '#fff', 1]]) { g.fillStyle = col; g.globalAlpha = al; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(-l * .3, -w, 4, -w * .8); g.quadraticCurveTo(14, 0, 4, w * .8); g.quadraticCurveTo(-l * .3, w, -l, 0); g.fill(); } g.restore(); } img(g, A.rock[4], p.x, p.y, 21, 21, (p.t || 0) * 26); }
function fiveTick(dt, x, y, swing) { for (let i = PB.length - 1; i >= 0; i--) if ((PB[i].u += dt) > .9) PB.splice(i, 1);
  for (let i = FL.length - 1; i >= 0; i--) { const e = FL[i], k = e.k, a = F_ACT[k]; e.t += dt; e.px = x; e.py = y; if (k === 'rock') { if (!e.go) { e.t = Math.min(e.t, .259); if ((e.late = (e.late || 0) + dt) > .7) { FL.splice(i, 1); continue; } } else if (!e.down) { e.t = Math.min(e.t, e.hit - .001); if ((e.late = (e.late || 0) + dt) > 2.4) { FL.splice(i, 1); continue; } } } if (k === 'smash' && !e.down) { e.t = Math.min(e.t, .369); if ((e.late = (e.late || 0) + dt) > .9) { FL.splice(i, 1); continue; } }
    if (e.tm && !e.tm.dead && (e.down || k === 'rock')) { const p = { x: loc(e, e.tm.x), y: e.tm.y }; if (e.down) e.h = p; else e.m = p; } if (e.down && e.tm?.dead) e.h = { x: 1e6, y: 0 };
    if (e.t > a) { if (e.ax == null) { e.ax = x; e.ay = y; } if (Math.hypot(x - e.ax, y - e.ay) > 9 || (swing && e.t > a + .12)) e.free = 1; } if (e.t > e.end && (k !== 'rapid' && k !== 'guard' || e.off) || e.t > 60) FL.splice(i, 1); } }
const fiveBodyNow = () => { for (let i = FL.length - 1; i >= 0; i--) { const e = FL[i]; if (!e.free && !e.nob && e.t < F_BODY[e.k]) return e; } return null; };
function fiveBody(g, e, draw) { const S = S5[e.k]; mir(g, e, g => { if (e.k === 'smash' && e.t < .37) { if (ON) return S.body(g, e, e.t, draw); return bodyAt(g, { ...S.at(e, e.t) }, S.pose(e, e.t), draw); } const P = S.pose(e, e.t); bodyAt(g, { x: loc(e, e.px) + (P.dx || 0), y: e.py, dir: 1 }, P, draw); if (e.k === 'smash' && ON) swingArc(g, S.at(e, e.t), e.t, q => S.pose(e, q), .28, .37, 1.25); }); }
const fiveGround = g => { for (const e of FL) mir(g, e, g => S5[e.k].ground(g, e, e.t)); };
const fiveList = list => { for (const e of FL) { const L = []; S5[e.k].list(L, e, e.t); for (const [y, f] of L) list.push([y, g => mir(g, e, f)]); } for (const p of PB) { const L = []; chunkPush(L, p.C, p.x, p.y, 22, p.u, p.y + 5); puffRing(L, p.x, p.y - 12, p.u, 4, 26, 10, .38, p.s); list.push(...L); } };
const fiveOver = g => { for (const e of FL) if (e.k === 'rock') mir(g, e, g => S5.rock.over(g, e.go ? e : fiveLive(e), e.t)); };
const fiveLight = g => { for (const e of FL) mir(g, e, g => S5[e.k].light(g, e.k === 'rock' && !e.go ? { ...e, sx: 1e6 } : e, e.t)); for (const p of PB) burst(g, p.x, p.y - 22, p.u / .2, 38, p.s, 9, 4.5); };
