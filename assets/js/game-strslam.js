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
export const slamOn = v => { ON = !!v; if (!ON) { L.length = 0; K.length = 0; } }, slamLevel = v => { LV = v; }, slamClear = () => { L.length = 0; K.length = 0; };
const qual = () => Math.max(.3, LV * (PH ? .62 : 1));
// 뛰는 순간. o.H 높이 · o.dim 어두워지는 정도 (처음 · 마지막만 진하게)
export function slamStart(x, y, dir, o = {}) { const e = slamMake(x, y, dir < 0 ? -1 : 1, ++no, qual()); Object.assign(e, { t: 0, body: 1, H: o.H ?? SL.H, dim: o.dim ?? 1 }); if (L.length > 2) L.shift(); L.push(e); return e; }
// 레이드: 보스 자리에 빛줄기와 함께 충돌만 (피할 곳을 가리지 않게 가운데만)
export function slamDrop(x, y) { const e = slamMake(x, y, 1, ++no, qual() * .7); e.cx = x; e.wall = e.wall.filter(w => w.d < 130); e.slab = e.slab.filter(s => s.d < 105); Object.assign(e, { t: SL.hit - .001, dim: 0, H: 260 }); if (L.length > 2) L.shift(); L.push(e); return e; }
export const slamWarm = () => { if (!ART) setTimeout(art, 300); for (let i = 0; i < DN; i++) if (!DEC[i]) setTimeout(() => decal(i), 450 + i * 160); };   // 돌 · 먼지 그림을 미리 만들어 첫 번째에 멈칫하지 않게
export const slamNow = () => { for (let i = L.length - 1; i >= 0; i--) if (L[i].body && L[i].t < SL.hit + .34) return L[i]; return null; };   // 지금 몸을 움직이는 것
export const slamAir = () => { const e = slamNow(); return !!e && e.t > SL.go && e.t < SL.hit; };
export const slamLift = () => { const e = slamNow(); return e ? slamPose(e.t, e).h : 0; };
export function slamTick(dt, x, y) {   // 닿기 전까지는 나를 따라다님
  for (let i = L.length - 1; i >= 0; i--) { const e = L[i]; if (e.body && !e.down) { e.t = Math.min(e.t + dt, SL.hit - .001); e.x = x; e.y = y; e.cx = x + e.dir * 24; e.cy = y + 5; if ((e.late = (e.late || 0) + dt) > SL.hit + .4) L.splice(i, 1); } else e.t += dt; if (e.t > SL.end) L.splice(i, 1); }
  for (let i = K.length - 1; i >= 0; i--) if ((K[i].u += dt) > .62) K.splice(i, 1);
}
export function slamLand(x, y) { for (let i = L.length - 1; i >= 0; i--) { const e = L[i]; if (e.body && !e.down) { e.down = 1; e.t = SL.hit; e.x = x; e.y = y; e.cx = x + e.dir * 24; e.cy = y + 5; return e; } } return null; }
export const slamDelay = d => .015 + d / 1250;   // 충격파가 닿는 데 걸리는 시간
export function slamHit(m, dir) { const max = PH ? 8 : 14; m.slm = { u: 0, dir: dir < 0 ? -1 : 1, s: ++no % 97 }; if (ON && K.length < max) K.push({ m, u: 0, dir: m.slm.dir, s: m.slm.s, x: m.x, y: m.y }); }
export function slamPaint(g, layer, o = {}) {
  if (!ON && layer !== 'body') return;
  if (layer === 'ground') for (const e of L) slamGround(g, e, e.t);
  else if (layer === 'back') for (const e of L) slamDebris(g, e, e.t, 0);
  else if (layer === 'front') for (const e of L) slamDebris(g, e, e.t, 1);
  else if (layer === 'dim') { let k = 0; for (const e of L) k = Math.max(k, slamDim(e.t) * e.dim); if (k > .01) { g.fillStyle = `rgba(12,9,24,${k})`; g.fillRect(o.x, o.y, o.w, o.h); } }
  else if (layer === 'body') { const e = slamNow(); if (!e) return; if (!ON) return bodyAt(g, e, slamPose(e.t, e), o.draw); for (const q of L) slamBack(g, q, q.t); slamBody(g, e, e.t, o.draw); slamArc(g, e, e.t); }
  else if (layer === 'behind') { if (!slamNow()) for (const e of L) slamBack(g, e, e.t); }
  else if (layer === 'light') { for (const e of L) slamLight(g, e, e.t); for (const k of K) { const m = k.m, d = m.dead; if (!d) { k.x = m.x; k.y = m.y; } const F = slamFlinch(k.u, k.dir, k.s), s = m.d?.s || 1; slamPuk(g, k.u, k.x + F.ox, k.y - 24 * s - F.z, Math.min(1.8, s), k.s, k.dir); } }
}
