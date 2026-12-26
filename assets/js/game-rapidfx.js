// 2026-12-27 래피드슈터 전직 스킬 연출 (미리보기로 먼저 확인받은 그대로): 윈드 가디스 · 애로우 템페스트 · 리미트 브레이크
//  시간 t(초)만으로 모든 모양이 정해짐. 재료 그림 = assets/img/town/rp-*.webp (만들기 scripts/img-export/rapid-fx.py), 그 직업으로 들어갈 때만 받음 (rpWarm)
//  쓰는 법: rpLure · rpBarr/rpVolley · rpLimit(시작) → rpTick(매 장면) → rpPaint(g, 'ground' | 'top') · rpList(여신 — 몬스터와 깊이 순서) · rpBody(내 몸)
//  피격 효과에 검은 테두리는 쓰지 않음 (사용자)
let ON = true, LV = 1; const PH = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, qual = () => LV * (PH ? .7 : 1), N = n => Math.max(4, Math.round(n * qual()));
const TAU = Math.PI * 2, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), pr = (t, a, b) => cl((t - a) / (b - a)), out3 = k => 1 - (1 - k) ** 3, out5 = k => 1 - (1 - k) ** 5, io = k => k * k * (3 - 2 * k), back = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2, mix = (a, b, k) => a + (b - a) * k;
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const C = { d: '#2b86ad', m: '#46aed0', l: '#9adcee', w: '#effbff', g: '#e9a935', gl: '#ffd873', gw: '#fff3cf', lf: '#7fb23a', lf2: '#b2d65a' };
const WIND = [C.m, C.l, C.w], GOLD = [C.g, C.gl, C.gw];
// ── 바람 리본: P = [x, y, 반너비]… 세 톤으로 납작하게 ──
function ribbon(g, P, a = 1, col = WIND, side = 1) {
  const n = P.length; if (n < 3 || a <= .01) return; const N = []; for (let i = 0; i < n; i++) { const p = P[Math.max(0, i - 1)], q = P[Math.min(n - 1, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1; N.push([-dy / d * side, dx / d * side]); }
  const band = (o0, o1, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < n; i++) { const w = P[i][2] * o0; i ? g.lineTo(P[i][0] + N[i][0] * w, P[i][1] + N[i][1] * w) : g.moveTo(P[i][0] + N[i][0] * w, P[i][1] + N[i][1] * w); } for (let i = n - 1; i >= 0; i--) { const w = P[i][2] * o1; g.lineTo(P[i][0] + N[i][0] * w, P[i][1] + N[i][1] * w); } g.fill(); };
  const A = g.globalAlpha; g.globalAlpha = A * a; band(-1, 1, col[0]); band(-1, .45, col[1]); band(-.82, -.12, col[2]); g.globalAlpha = A;
}
const taper = (k, p = .8) => Math.sin(Math.PI * cl(k) ** p) ** .9;
// ── 미리 그려 두는 그림 ──
let ART = null;
function art() {
  if (ART) return ART; const S = 4;
  const mk = (w, h, f) => { const c = cv(w * S, h * S), g = c.getContext('2d'); g.setTransform(S, 0, 0, S, w * S / 2, h * S / 2); g.lineJoin = g.lineCap = 'round'; f(g); c.W = w; c.H = h; return c; };
  const glow = (r, st) => { const c = cv(r * 2, r * 2), g = c.getContext('2d'), G = g.createRadialGradient(r, r, 0, r, r, r); st.forEach(([o, k]) => G.addColorStop(o, k)); g.fillStyle = G; g.fillRect(0, 0, r * 2, r * 2); return c; };
  const leaf = mk(26, 14, g => { g.fillStyle = C.lf; g.beginPath(); g.moveTo(-11, 2); g.quadraticCurveTo(-2, -8, 11, -2); g.quadraticCurveTo(3, 7, -11, 2); g.fill(); g.fillStyle = C.lf2; g.beginPath(); g.moveTo(-11, 2); g.quadraticCurveTo(-2, -8, 11, -2); g.quadraticCurveTo(0, -1, -11, 2); g.fill(); });
  const feather = (a, b, c) => mk(34, 14, g => { g.fillStyle = a; g.beginPath(); g.moveTo(-15, 1); g.quadraticCurveTo(-4, -7.5, 14, -2.5); g.quadraticCurveTo(7, 1, 9, 2.4); g.quadraticCurveTo(-2, 6.5, -15, 1); g.fill(); g.fillStyle = b; g.beginPath(); g.moveTo(-15, 1); g.quadraticCurveTo(-4, -7.5, 14, -2.5); g.quadraticCurveTo(0, -1.5, -15, 1); g.fill(); g.strokeStyle = c; g.lineWidth = .9; g.beginPath(); g.moveTo(-16, 1.4); g.quadraticCurveTo(-3, -1.8, 9, -1); g.stroke(); });
  const poly = (g, P, c) => { g.fillStyle = c; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.fill(); };
  const rose = (() => {   // 2026-12-27 바닥 문양: 바람 (사용자: 별 문양은 바람 같지 않음 → 가운데에서 휘어 나가 끝이 동그랗게 말리는 바람 갈래)
    const c = cv(560, 560), g = c.getContext('2d'); g.setTransform(1.4, 0, 0, 1.4, 280, 280);
    const line = (P, W, col, p = .8) => { const n = P.length - 1; ribbon(g, P.map((q, i) => [q[0], q[1], W * taper(i / n, p) + .25]), 1, col); };
    // 갈래 하나: 나선으로 나가다가(r0 → r1, 도는 각 tw) 끝에서 안쪽으로 말림(반지름 cr)
    const gust = (r0, r1, tw, cr, turn, W, col) => { const P = []; for (let i = 0; i <= 26; i++) { const k = i / 26, r = mix(r0, r1, k ** .9), a = tw * k; P.push([Math.cos(a) * r, Math.sin(a) * r]); } const e = P[26], q = P[25], h = Math.atan2(e[1] - q[1], e[0] - q[0]), cx = e[0] - Math.sin(h) * cr, cy = e[1] + Math.cos(h) * cr, b0 = h - Math.PI / 2; for (let i = 1; i <= 30; i++) { const k = i / 30, b = b0 + turn * k, r = cr * (1 - .8 * k); P.push([cx + Math.cos(b) * r, cy + Math.sin(b) * r]); } line(P, W, col, 1.15); };
    for (let i = 0; i < 4; i++) { g.save(); g.rotate(i / 4 * TAU); gust(12, 132, 2.2, 36, 6.4, 12, WIND); g.rotate(.5); gust(52, 164, 1.5, 17, 5.6, 7, WIND); g.restore(); }
    for (let i = 0; i < 4; i++) { const P = []; for (let j = 0; j <= 30; j++) { const b = i / 4 * TAU + 1.5 * j / 30; P.push([Math.cos(b) * 190, Math.sin(b) * 190]); } line(P, 7, WIND, 1.6); }   // 둘레: 끊어진 바람 띠
    return c;
  })();
  const beam = (() => { const c = cv(256, 512), g = c.getContext('2d'), I = g.createImageData(256, 512), Z = rng(9), ry = Array.from({ length: 7 }, () => [Z() * 1.5 - .75, .05 + Z() * .12, .35 + Z() * .5]); for (let y = 0; y < 512; y++) for (let x = 0; x < 256; x++) { const v = y / 511, W = .42 + .5 * v, u = (x - 127.5) / 127.5 / W; if (Math.abs(u) >= 1) continue; let b = (1 - u * u) ** 2 * .42; for (const [p, w, q] of ry) b += q * Math.exp(-(((u - p) / w) ** 2)) * (1 - u * u) * .5; b *= Math.min(1, v * 3.2) * (1 - Math.max(0, v - .86) / .14 * .75); const i = (y * 256 + x) * 4; I.data[i] = 196; I.data[i + 1] = 238; I.data[i + 2] = 255; I.data[i + 3] = 255 * Math.min(1, b); } g.putImageData(I, 0, 0); return c; })();
  return ART = { leaf, fw: feather('#cfe9ef', '#ffffff', '#8cc7d6'), fg: feather(C.g, C.gl, C.gw), rose, beam,
    sky: glow(96, [[0, 'rgba(214,246,255,.95)'], [.25, 'rgba(120,210,238,.55)'], [.6, 'rgba(70,170,215,.17)'], [1, 'rgba(50,140,200,0)']]), white: glow(64, [[0, 'rgba(255,255,255,1)'], [.35, 'rgba(236,251,255,.7)'], [1, 'rgba(170,230,250,0)']]), gold: glow(64, [[0, 'rgba(255,250,225,1)'], [.3, 'rgba(255,222,130,.6)'], [1, 'rgba(240,170,60,0)']]) };
}
const spr = (g, c, x, y, s, rot = 0, a = 1, sy = 1) => { if (a <= .01 || s <= .01) return; g.save(); g.globalAlpha *= a; g.translate(x, y); if (rot) g.rotate(rot); g.scale(s, s * sy); g.drawImage(c, -c.W / 2, -c.H / 2, c.W, c.H); g.restore(); };
const glo = (g, c, x, y, w, h, a) => { if (a <= .01 || w <= 0) return; const A = g.globalAlpha, o = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; g.globalAlpha = A * a; g.drawImage(c, x - w / 2, y - h / 2, w, h); g.globalAlpha = A; g.globalCompositeOperation = o; };
const star = (g, x, y, L, w, rot, c, a = 1) => { g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? w : i % 4 ? L * .55 : L, b = i / 8 * TAU; g[i ? 'lineTo' : 'moveTo'](Math.cos(b) * r, Math.sin(b) * r); } g.fill(); g.restore(); };
// 바람이 둥글게 퍼지거나 모이는 고리: 끊어진 초승달 리본 여러 줄 (한 줄짜리 원보다 바람처럼 보임)
// ═════════ 1. 질풍 유인 — 바람의 여신 ═════════
//  0 하늘로 화살 → .36 가운데 하늘이 열림 → 여신이 기도하며 내려옴 → 1.3 눈부신 바람과 함께 지팡이를 듦 → 끝날 때까지 바람으로 모음 → 깃털이 되어 하늘로
const GD = { shot: .1, open: .36, land: 1.12, cast: 1.3, H: 212, z: 34, out: .95 };

let GC = null;   // 옷 · 머리카락이 바람에 나부낌: 세로줄마다 조금씩 위아래로 (가운데 얼굴은 그대로, 바깥일수록 크게)
function gdCloth(im, t, key) { const w = im.width, h = im.height; GC ||= {}; const c = GC[key] ||= cv(w, h + 40), g = c.getContext('2d'), cx = w * (key === 'p' ? .503 : .49), st = Math.max(4, Math.round(w / 110)); g.clearRect(0, 0, w, h + 40);
  for (let x = 0; x < w; x += st) { const d = Math.abs(x + st / 2 - cx) / (w / 2), k = Math.max(0, d - .16) ** 1.25; g.drawImage(im, x, 0, st, h, x, 20 + k * w * .024 * Math.sin(t * 2.6 - d * 3.4 + (x < cx ? .6 : 0)), st, h); } return c; }
function goddess(g, x, y, t, key, H, a, wh, sx = 1, sy = 1, glow = 0) { const im = FXI[key === 'p' ? 'gdp' : 'gdc']; if (!im || a <= .01) return; const c = gdCloth(im, t, key), h = H * (c.height / im.height), w = H * im.width / im.height, cx = key === 'p' ? .503 : .49; g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(sx, sy); const A = g.globalAlpha, top = -h + H * 20 / im.height;
  if (glow > .01) { const B = GC['g' + key] ||= (() => { const S = .5, P = 40, b = cv(im.width * S + P * 2, im.height * S + P * 2), k = b.getContext('2d'); k.filter = 'blur(12px)'; for (let i = 0; i < 2; i++) k.drawImage(im, P, P, im.width * S, im.height * S); k.filter = 'none'; k.globalCompositeOperation = 'source-in'; const q = k.createLinearGradient(0, 0, 0, b.height); q.addColorStop(0, '#fff3c4'); q.addColorStop(.45, '#d9f6ff'); q.addColorStop(1, '#8fdcff'); k.fillStyle = q; k.fillRect(0, 0, b.width, b.height); b.S = S; b.P = P; return b; })(), u = w / im.width / B.S;   // 몸 모양 그대로 뒤에서 번지는 빛 (한 번만 만듦)
    g.globalAlpha = A * glow; g.drawImage(B, -w * cx - B.P * u, top + H * 20 / im.height - B.P * u, B.width * u, B.height * u); g.globalAlpha = A; }
  g.drawImage(c, -w * cx, top, w, h); if (glow > .01) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = A * glow * .05; g.drawImage(c, -w * cx, top, w, h); g.globalAlpha = A; g.globalCompositeOperation = 'source-over'; }
  if (wh > .01) { const W = GC.w ||= cv(8, 8); if (W.width !== c.width || W.height !== c.height) { W.width = c.width; W.height = c.height; } const q = W.getContext('2d'); q.globalCompositeOperation = 'copy'; q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#f2fcff'; q.fillRect(0, 0, W.width, W.height); g.globalAlpha *= wh; g.drawImage(W, -w * cx, -h + H * 20 / im.height, w, h); } g.restore(); }
function lureMake(x, y, sx, sy, end, seed = 1) { const R = rng(seed * 997), r = (a, b) => a + R() * (b - a);
  return { x, y, sx, sy, end, seed, bit: Array.from({ length: N(24) }, (_, i) => ({ a: r(0, TAU), o: R(), v: r(.3, .5), r: r(190, 330), z: r(16, 120), s: r(.55, 1), k: i % 2 ? 'leaf' : 'fw', rot: r(0, TAU), rv: r(-5, 5) })), sk: Array.from({ length: N(45) }, (_, i) => ({ a: r(0, TAU), o: R(), v: r(.55, .95), r: r(200, 330), l: r(46, 100), t: r(8, 17), z: r(0, 70) ** 1.1, g: i % 9 === 0 })), up: Array.from({ length: N(17) }, (_, i) => ({ a: r(0, TAU), d: r(20, 170), z: r(20, 190), vz: r(60, 190), vr: r(20, 120), s: r(.6, 1.15), rot: r(0, TAU), rv: r(-4, 4), k: ['fw', 'fw', 'leaf', 'fg'][i % 4] })) }; }
const lurePow = (e, t) => io(pr(t, GD.cast, GD.cast + .35)) * (1 - io(pr(t, e.end - .1, e.end + .25)));   // 바람 세기
function lureGround(g, e, t) { const A = art(), op = out3(pr(t, GD.open, GD.open + .6)), fa = 1 - io(pr(t, e.end + .1, e.end + .7)), pw = lurePow(e, t); if (op <= 0 || fa <= 0) return;
  glo(g, A.sky, e.x, e.y, 460 * op, 230 * op, (.3 + .3 * pw) * fa);
  g.save(); g.translate(e.x, e.y); g.scale(1, .5); const R = 118 * back(pr(t, GD.open, GD.open + .6)); g.rotate(-t * .5); g.globalAlpha *= .82 * fa * Math.min(1, op * 1.6); g.drawImage(A.rose, -R, -R, R * 2, R * 2); g.restore();
  // 부피 있는 회오리 바닥: 결이 안으로 감겨 듦
  { const w = Math.max(pw, .5 * op * (1 - pr(t, GD.cast - .1, GD.cast))) * fa, in1 = (t * .55) % 1, in2 = (t * .55 + .5) % 1; if (w > .01) {
    disc(g, FXI.sw0, e.x, e.y + 2, 250 * (.6 + .4 * w), .5, -t * 2.6, .55 * w); if (pw > .01) for (const p of [in1, in2]) disc(g, FXI.sw1, e.x, e.y, mix(330, 96, p ** 1.2), .5, -t * 3.4 - p * 2, Math.sin(p * Math.PI) * .95 * pw); disc(g, FXI.sw1, e.x, e.y, 128, .5, -t * 5, .9 * w); } }
  for (const s of e.sk) { const T = t - GD.cast - s.o * .4; if (T < 0 || pw <= .01) continue; const p = (T * s.v + s.o) % 1, q = p ** 1.5, r = mix(s.r, 36, q), a = s.a + 3 * q, b = a + .07, r2 = r - 9, X = e.x + Math.cos(a) * r, Y = e.y + Math.sin(a) * r * .5 - s.z * (1 - q), X2 = e.x + Math.cos(b) * r2, Y2 = e.y + Math.sin(b) * r2 * .5 - s.z * (1 - q) + s.z * .06; comet(g, s.g ? FXI.skg : FXI.sk0, X, Y, Math.atan2(Y2 - Y, X2 - X), s.l * (.6 + .6 * q), s.t, Math.min(1, p / .15, (1 - p) / .1) * pw); }
  
  const c = t - GD.cast; if (c > 0 && c < .75) { const q = c / .75; disc(g, FXI.sw0, e.x, e.y, 90 + 380 * out3(q), .5, -c * 5, (1 - q) * 1.3); disc(g, FXI.sw1, e.x, e.y, 60 + 270 * out3(q), .5, -c * 7, (1 - q) * 1.2); burst(g, FXI.bu0, c, .6, e.x, e.y, 640, .5, .5); burst(g, FXI.bug, c, .5, e.x, e.y, 440, 1.7, .5); }
}
function lureGoddess(g, e, t) { const A = art(), x = e.x, u = t - GD.open; if (u < 0) return; const o = pr(t, e.end, e.end + GD.out), dn = out3(pr(t, GD.open + .06, GD.land)), bob = Math.sin(t * 2.1) * 4 * dn, z = GD.z + 120 * (1 - dn) + bob + 90 * io(o), y = e.y - z, pw = lurePow(e, t), a = Math.min(1, u / .3) * (1 - io(pr(o, .3, 1)));
  // 하늘에서 내리는 빛기둥
  const bm = out3(pr(u, 0, .22)) * (1 - .72 * pr(t, GD.land - .1, GD.cast)) * (1 - io(pr(t, GD.cast, GD.cast + .25))) + .9 * Math.sin(Math.PI * pr(o, 0, 1)); if (bm > .01) { const W = 250 * (.75 + .25 * bm); glo(g, A.beam, x, e.y - 196, W, 440, .62 * bm); glo(g, A.sky, x, e.y, W * .95, W * .4, .7 * bm); }
  const cy = y - GD.H * .5; glo(g, A.sky, x, cy, 350, 330, a * (.3 + .08 * Math.sin(t * 3)));
  const vor = Math.max(pw, .55 * dn * (1 - pr(t, GD.cast, GD.cast + .3)) * (1 - o)); const VR = L => { if (vor <= .02) return; for (let i = 0; i < 7; i++) { const z = 6 + i * 15, r = (150 - i * 9 + 6 * Math.sin(t * 2.6 + i)) * (.5 + .5 * Math.min(1, vor * 1.2)); disc(g, i % 2 ? FXI.sw1 : FXI.sw0, x + Math.sin(t * 2 + i * .6) * i * .8, e.y - z, r, .3, -t * (5 - i * .3) + i * 1.4, vor * (L ? .5 - i * .045 : .75), L); } };
  VR(0); { const q = pr(t, GD.cast, GD.cast + .4); if (q > 0 && q < 1) { star(g, x, cy - 10, 260 * out3(q), 11 * (1 - q), .1, C.w, 1 - q); star(g, x, cy - 10, 190 * out3(q), 8 * (1 - q), .9, C.gl, 1 - q); } }
  const cs = pr(t, GD.cast - .13, GD.cast), c = t - GD.cast, wh = Math.max(1 - pr(u, .12, .75), cs * (c < 0 ? .85 : 0), c >= 0 ? .55 * (1 - pr(c, 0, .14)) : 0, io(pr(o, .15, .7)) * .9);
  const pop = c >= 0 ? 1 + .16 * Math.exp(-c * 7) * Math.cos(c * 16) : 1 - .07 * io(cs), key = c >= 0 && o <= 0 ? 'c' : 'p', beat = pw > .3 ? .02 * Math.exp(-((t - GD.cast) % 2) * 5) : 0;
  goddess(g, x, y, t, key, GD.H, a, wh, pop + beat, pop - beat, (.62 + .16 * Math.sin(t * 2.4)) * dn * (1 - o));   // 은은하게 스스로 빛남 (사용자)
  if (key === 'c') { const ox = x - GD.H * .318, oy = y - GD.H * .672, b = (t - GD.cast) % 2, f = Math.exp(-b * 3.2); glo(g, A.sky, ox, oy, 70 + 60 * f, 70 + 60 * f, .22 + .5 * f); if (b < .5) star(g, ox, oy, 46 * out3(b / .5), 5 * (1 - b / .5), .4 + b, C.w, 1 - b / .5); }   // 지팡이 구슬
  if (c > -.02 && c < .4) { const q = cl(c / .4); glo(g, A.sky, x, cy, 480, 440, .42 * (1 - q));  }
  VR(1);
}
function lureTop(g, e, t) { const A = art(), pw = lurePow(e, t);
  if (t < GD.open + .3) {   // 하늘로 올라가 가운데에서 터지는 유인 화살
    const k = pr(t, GD.shot, GD.open); if (t > GD.shot && k < 1) { const f = q => [mix(e.sx, e.x, q), mix(e.sy, e.y - 190, q) - Math.sin(q * Math.PI) * 90], p = f(k), q = f(Math.max(0, k - .04)), Q = []; for (let i = 0; i <= 10; i++) { const j = f(Math.max(0, k - .45 + i * .045)); Q.push([j[0], j[1], 5 * taper(i / 10, 1.6)]); } ribbon(g, Q, 1); comet(g, FXI.hag, p[0], p[1], Math.atan2(p[1] - q[1], p[0] - q[0]), 120, 44); }
    const c = pr(t, GD.open, GD.open + .3); if (c > 0 && c < 1) { glo(g, A.sky, e.x, e.y - 190, 260, 260, 1 - c); glo(g, A.white, e.x, e.y - 190, 120 * (1 - c * .5), 120 * (1 - c * .5), .8 * (1 - c)); star(g, e.x, e.y - 190, 120 * out3(c), 10 * (1 - c), .2, C.gw, 1); } }
  if (pw > .01) for (const b of e.bit) { const T = t - GD.cast - b.o * .4; if (T < 0) continue; const p = (T * b.v + b.o) % 1, q = p ** 1.3, r = mix(b.r, 34, q), a = b.a + 3.4 * q, al = Math.min(1, p / .12) * Math.min(1, (1 - p) / .15) * pw; spr(g, A[b.k], e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * .5 - 10 - b.z * (.3 + .7 * Math.sin(p * Math.PI)), b.s, b.rot + b.rv * T, al, .5 + .5 * Math.abs(Math.sin(T * 4 + b.rot))); }
  for (const [t0, m] of [[GD.cast, 1], [e.end + .1, .8]]) { const u = t - t0; if (u > 0 && u < 1.3) for (const b of e.up) { const k = u / 1.3, d = b.d + b.vr * out3(k) * (m === 1 ? 1.5 : .5); spr(g, A[b.k], e.x + Math.cos(b.a + u) * d, e.y - 40 - b.z * .5 + Math.sin(b.a + u) * d * .4 - b.vz * u * (m === 1 ? .35 : 1), b.s, b.rot + b.rv * u, (1 - k) * m, .5 + .5 * Math.abs(Math.sin(u * 5 + b.rot))); } }
}

// ── 미리 구운 재료: 회오리 결 2 · 빛줄기 2 · 빛의 화살 2 · 충돌 10장면 2 ──
const FXI = {};
// 회오리 한 겹 (half: 0 뒤쪽 절반 · 1 앞쪽 절반 · 2 전체)
function disc(g, im, x, y, r, sq, rot, a, half = 2) { if (!im || a <= .01 || r < 3) return; g.save(); if (half < 2) { g.beginPath(); g.rect(x - r, half ? y : y - r * sq, r * 2, r * sq); g.clip(); } g.globalAlpha *= Math.min(1, a); g.translate(x, y); g.scale(1, sq); g.rotate(rot); g.drawImage(im, -r, -r, r * 2, r * 2); g.restore(); }
// 빛줄기 (머리 = x, y)
function comet(g, im, x, y, rot, len, w, a = 1) { if (!im || a <= .01) return; if (im === FXI.ha0 || im === FXI.hag) { len *= .61; w = len * im.height / im.width; }   /* 2026-12-27 사용자 그림 화살은 늘 제 비율로 · 크기는 절반 (사용자: 너무 큼) */ const A = g.globalAlpha; g.save(); g.globalAlpha = A * Math.min(1, a); g.translate(x, y); g.rotate(rot); g.drawImage(im, -len * .92, -w / 2, len, w); g.restore(); }
function burst(g, im, u, life, x, y, s, rot = 0, sq = 1, a = 1) { if (!im || u < 0 || u >= life) return; const n = im.height, k = Math.min(9, Math.floor(u / life * 10)); g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(1, sq); g.rotate(rot); g.drawImage(im, k * n, 0, n, n, -s / 2, -s / 2, s, s); g.restore(); }
// 굽은 길을 따라가는 굵은 빛 꼬리: 바깥 번짐 → 하늘빛 → 하얀 심
function tail(g, f, k, span, W, gold, a = 1) { const P = []; for (let i = 0; i <= 12; i++) { const p = f(cl(k - span + span * i / 12)); P.push([p[0], p[1], W * (i / 12) ** 1.3 * (1 - .5 * (i / 12) ** 8)]); } const band = (z, c, q) => { g.globalAlpha = A * q * a; g.fillStyle = c; g.beginPath(); const N = P.map((p, i) => { const b = P[Math.max(0, i - 1)], e = P[Math.min(12, i + 1)], dx = e[0] - b[0], dy = e[1] - b[1], d = Math.hypot(dx, dy) || 1; return [-dy / d, dx / d]; }); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0] + N[i][0] * p[2] * z, p[1] + N[i][1] * p[2] * z)); for (let i = 12; i >= 0; i--) g.lineTo(P[i][0] - N[i][0] * P[i][2] * z, P[i][1] - N[i][1] * P[i][2] * z); g.fill(); }, A = g.globalAlpha; band(1.9, gold ? '#d98a1c' : '#2a78d8', .28); band(1.1, gold ? '#ffb93a' : '#55c4f4', .7); band(.42, '#ffffff', .95); g.globalAlpha = A; }

// ═════════ 2. 애로우 템페스트 — 화살의 폭풍 ═════════
//  바람이 솟아 부피 있는 회오리가 되고, 수백 줄기 빛의 화살이 그 안을 휘돎 → 0.3초마다 굵은 빛줄기가 몬스터에게 휘어 꽂히고, 하늘로 솟은 화살은 비처럼 쏟아짐 → 끝에 모두 빨려 들었다가 터짐
const BA = { up: .42, gap: .3, fly: .2, h: 22, sl: 9, out: 1.32 };
function barrMake(at, end, seed = 1) { const R = rng(seed * 131), r = (a, b) => a + R() * (b - a);
  return { at, end, seed, v: [], a: Array.from({ length: N(85) }, (_, i) => { const z = R() ** .8; return { z: z * 178, r: mix(58, 128, z) * r(.8, 1.2), a: r(0, TAU), w: r(4.6, 7.4) * (1.25 - z * .35), l: r(46, 104), t: r(9, 19) * (i % 9 ? 1 : 1.5), o: R(), up: r(16, 60), g: i % 13 === 0 }; }),
    rain: Array.from({ length: N(64) }, (_, i) => ({ o: i / N(64) * 1.9 + r(-.02, .02), a: r(0, TAU), d: r(.34, 1) ** .7 * 285, s: r(.7, 1.15), g: i % 8 === 0, rot: r(0, TAU) })), bu: Array.from({ length: Math.max(40, N(60)) }, (_, i) => ({ i, a: i * 2.39996, v: r(.55, 1.1), l: r(70, 170), t: r(12, 26), g: i % 6 === 0, z: r(-16, 60) })) }; }
const barrVol = (e, t0, n, tg) => { const [x, y] = e.at(t0); e.v.push({ t0, n, x, y, tg }); };
const barrIn = (e, t) => io(pr(t, e.end - .42, e.end - .02));   // 끝: 빨려 듦
const barrOn = (e, t) => out3(pr(t, 0, .5)) * (t < e.end ? 1 : 0);
const barrLift = (e, t) => BA.h * back(pr(t, .05, .45)) * (1 - io(pr(t, e.end + .2, e.end + .55))) + Math.sin(t * 5) * 1.8 * pr(t, .3, .6) * (1 - pr(t, e.end, e.end + .3));
function barrGround(g, e, t) { const [x, y] = e.at(t), on = barrOn(e, t), fa = 1 - pr(t, e.end + .15, e.end + .7), q = barrIn(e, t), A = art();
  if (on > 0) { const k = 1 - .5 * q; disc(g, FXI.sw0, x, y + 4, 232 * on * k, .47, -t * 3.1, .72 * on); disc(g, FXI.sw1, x, y + 2, 158 * on * k, .47, -t * 5.2 + 1, .95 * on); glo(g, A.sky, x, y, 210 * k, 100 * k, .75 * on); }
  if (t > 0 && t < .55) { const k = t / .55; disc(g, FXI.sw1, x, y, 60 + 240 * out3(k), .48, -k * 3, (1 - k) * 1.3); }
  // 비처럼 꽂히는 화살의 바닥 충돌
  for (const b of e.rain) { const [u, X, Y] = rainAt(e, b, t); if (u > 0) burst(g, b.g ? FXI.bug : FXI.bu0, u, .36, X, Y, 74 * b.s, b.rot, .5); }
  const c = t - e.end; if (c > 0 && c < 1.1) { const k = c / 1.1, [x, y] = e.at(e.end), r = (24 + 430 * Math.min(1, c / .8) ** .92) * .66; disc(g, FXI.sw0, x, y - 14, r, .56, -c * 4, (1 - k) ** 1.3 * .75); disc(g, FXI.sw1, x, y - 14, r * .7, .56, -c * 6, (1 - k) ** 1.3 * .7); burst(g, FXI.bug, c, .24, x, y, 240, 1, .5); }   /* 2026-12-27 사용자: 바람이 화살보다 앞서 나가 화살이 안 보임 → 맨 앞 화살의 66% 안에서만 뒤따라감 */
}
function rainAt(e, b, t) { const T = t - .75 - b.o; if (T < 0) return [-1]; const n = Math.floor(T / 1.9), t0 = .75 + b.o + n * 1.9; if (t0 > e.end - .5) return [-1]; const [x, y] = e.at(t0 - .7), a = b.a + n * 2.1;   /* 0.7초 전에 솟은 자리 (2026-12-27 사용자: 이미 쏜 화살이 나를 따라다니면 안 됨) */ return [t - t0 - .24, x + Math.cos(a) * b.d, y + Math.sin(a) * b.d * .56, t - t0]; }
// 회오리 몸통: 층층이 쌓은 결 + 그 안을 도는 화살 (front 0 뒤 · 1 앞)
function storm(g, e, t, front) { const [x, y] = e.at(t), on = barrOn(e, t), q = barrIn(e, t); if (on <= .01) return; const S = 1 - .72 * q;
  for (let i = 1; i <= BA.sl; i++) { const z = i * 17.5, k = pr(t, .04 + i * .03, .34 + i * .04), r = (60 + i * 9.5 + 7 * Math.sin(t * 3 + i)) * S * k, sw = Math.sin(t * 2.3 + i * .55) * i * .9; disc(g, i % 2 ? FXI.sw1 : FXI.sw0, x + sw, y - z * (1 - .25 * q) + 6, r * 1.3, .36, -t * (6.4 - i * .3) + i * 1.3, k * (front ? (i < 6 ? .09 : .42) : .66) * (1 + q * (front ? .2 : .5)), front); }
  for (const b of e.a) { const k = pr(t, .06 + b.o * .4, .3 + b.o * .4); if (!k) continue; const a = b.a + b.w * t, s = Math.sin(a); if ((s >= 0 ? 1 : 0) !== front) continue; const zz = (b.z + b.up * Math.sin(t * 1.7 + b.o * 9)) * (1 - .45 * q) * k + 8, R = b.r * S * (.45 + .55 * k), X = x + Math.cos(a) * R, Y = y - zz + s * R * .36, vx = -Math.sin(a), vy = Math.cos(a) * .36, fs = Math.hypot(vx, vy), d = .66 + .34 * (s * .5 + .5); comet(g, b.g ? FXI.skg : FXI.sk0, X, Y, Math.atan2(vy, vx), b.l * (.35 + .75 * fs) * d, b.t * d * (1 + q * .5), k * (front ? (Math.abs(X - x) < 34 && Y > y - 84 - BA.h && Y < y - 8 ? .16 : .95) : .75)); } }
function barrBody(g, e, t, draw) { const [x, y] = e.at(t), z = barrLift(e, t), A = art(); storm(g, e, t, 0);
  const u = t - e.v.reduce((m, v) => v.t0 <= t && v.t0 > m ? v.t0 : m, -9), n = e.v.reduce((m, v) => v.t0 <= t && v.n >= m ? v.n + 1 : m, 0), dir = n % 2 ? 1 : -1, fl = cl(u / .07), sx = t > e.end + .1 ? 1 : fl < .5 ? -dir * (1 - fl * 1.1) : dir * (.45 + Math.min(1, fl * 2 - 1) * .55), on = barrOn(e, t);
  g.fillStyle = `rgba(4,10,28,${.4 * on})`; g.beginPath(); g.ellipse(x, y, 14, 4.6, 0, 0, TAU); g.fill(); glo(g, A.sky, x, y - z - 26, 116, 124, .55 * on);
  for (let i = 3; i > 0; i--) { const [X, Y] = e.at(Math.max(0, t - i * .055)); if (Math.hypot(X - x, Y - y) > 3) draw(g, X, Y - z, sx, 0, .16 * (4 - i) * on, 1); }
  draw(g, x, y - z, sx, u < .2 ? u : null, 1, 0, 1 + .1 * Math.exp(-u * 20)); if (u < .12) { const k = u / .12; burst(g, FXI.bu0, u, .12, x + dir * 20, y - z - 18, 60, n, 1, 1 - k * .3); }
  storm(g, e, t, 1); if (t < e.end) draw(g, x, y - z, sx, u < .2 ? u : null, .6 * on, 0, 1 + .1 * Math.exp(-u * 20)); }
function barrTop(g, e, t) { const [x, y] = e.at(t), A = art(), on = barrOn(e, t), q = barrIn(e, t);
  // 꼭대기에서 하늘로 솟는 화살 → 비로 쏟아짐
  if (t > .5 && t < e.end - .4) for (let i = 0; i < 9; i++) { const T = t * 2.5 + i / 9, k = T % 1, h = Math.floor(T) * 5 + i, a = h * 2.4, [ux, uy] = e.at(t - k / 2.5), X = ux + Math.cos(a) * (62 + 74 * k), Y = uy - 165 + Math.sin(a) * 26 - 210 * k; comet(g, i % 4 ? FXI.ha0 : FXI.hag, X, Y, Math.atan2(-210, Math.cos(a) * 74), 108, 50, Math.min(1, k * 5) * (1 - k ** 3)); }
  for (const b of e.rain) { const [u, X, Y, w] = rainAt(e, b, t); if (w > 0 && u < .02) { const k = pr(w, 0, .24), sx = 74; comet(g, b.g ? FXI.hag : FXI.ha0, X + sx * (1 - k), Y - 330 * (1 - k), Math.atan2(330, -sx), 136 * b.s, 62 * b.s, Math.min(1, k * 4)); } else if (u > 0 && u < .16) { glo(g, b.g ? A.gold : A.sky, X, Y - 16, 34, 90, 1 - u / .16); } }
  for (const v of e.v) { const u = t - v.t0; if (u < 0 || u > BA.fly + .5) continue; const gd = v.n % 5 === 4; v.tg.forEach((m, i) => { const M = m(v.t0 + BA.fly); for (let z = 0; z < 3; z++) { const w = u - z * .045, k = w / BA.fly, sd = (i + z + v.n) % 2 ? 1 : -1, a0 = Math.atan2(M[1] - v.y, M[0] - v.x) + sd * (.7 + z * .25), b0 = [v.x + Math.cos(a0) * 78, v.y - 62 - z * 26 + Math.sin(a0) * 30], q0 = [M[0] + (z - 1) * 7, M[1] + (z % 2 ? 6 : -4)], dx = q0[0] - b0[0], dy = q0[1] - b0[1], cx = b0[0] + dx * .42 - dy * .3 * sd, cy = b0[1] + dy * .42 + dx * .3 * sd - 34, f = p => [(1 - p) ** 2 * b0[0] + 2 * p * (1 - p) * cx + p * p * q0[0], (1 - p) ** 2 * b0[1] + 2 * p * (1 - p) * cy + p * p * q0[1]]; if (w < 0) continue; const big = z === 0, W = big ? 6.4 : 3.6;
        if (k < 1.45) tail(g, f, k, .62, W * (k > 1 ? 1 - (k - 1) / .45 : 1), gd && big); if (k < 1) { const p = f(k), o = f(Math.max(0, k - .05)); comet(g, gd && big ? FXI.hag : FXI.ha0, p[0], p[1], Math.atan2(p[1] - o[1], p[0] - o[0]), big ? 92 : 60, big ? 34 : 22, 1); } } }); }
  // 빨려 드는 순간
  if (q > 0 && q < 1) { glo(g, A.white, x, y - 60, 190 * q, 230 * q, .9 * q); for (let i = 0; i < 40; i++) { const b = e.bu[i], k = (q * 1.5 + b.v) % 1, r = 270 * (1 - k) ** 1.3 + 14; comet(g, b.g ? FXI.skg : FXI.sk0, x + Math.cos(b.a) * r, y - 56 + Math.sin(b.a) * r * .62, Math.atan2(-Math.sin(b.a) * .62, -Math.cos(b.a)), b.l * .8, b.t * .8, Math.min(1, k * 3) * Math.sin(q * Math.PI)); } }
  const c = t - e.end; if (c > -.02 && c < .95) { const [x, y] = e.at(Math.min(t, e.end)); const u = Math.max(0, c), k = u / .95; const bm = 1 - pr(u, .02, .24); if (bm > 0) { comet(g, FXI.sk0, x, y - 430, -Math.PI / 2, 480, 190 * bm, bm); glo(g, A.sky, x, y - 56, 420, 330, .7 * bm); glo(g, A.white, x, y - 56, 200 * bm, 180 * bm, .8 * bm); }
    burst(g, FXI.bu0, u, .22, x, y - 52, 250, .4, .8); }
  // 2026-12-27 사용자: 전 방향 말고 세 가닥으로 촤라락 (중간에 보면 태극 문양) + 화살촉은 밖을 향하게 → 세 방향으로 빙글 돌며 연사, 화살은 쏜 쪽으로 곧장 날아감
  if (c > 0 && c < BA.out) { const [x, y] = e.at(e.end), n = e.bu.length, m = Math.ceil(n / 3), SPAN = .5, FLY = .8, ang = (arm, v) => arm / 3 * TAU + .5 - 2.35 * v ** 1.12, pos = (h, q) => { const r = 24 + 430 * q ** .92; return [x + Math.cos(h) * r, y - 46 * (1 - q * .6) + Math.sin(h) * r * .6]; }, fat = v => Math.sin(Math.PI * cl(v) ** .6) ** .8, gn = PH ? 10 : 18;
    for (let k = 0; k < 3; k++) for (let i = 0; i <= gn; i++) { const v = i / gn, q = (c - v * SPAN) / FLY; if (q <= 0 || q >= 1) continue; const [X, Y] = pos(ang(k, v), q), z = (50 + 130 * q) * (.55 + .6 * fat(v)); glo(g, A.sky, X, Y, z, z * .75, .16 * Math.min(1, q * 6, (1 - q) * 3)); }   // 가닥을 받치는 부드러운 빛
    for (const b of e.bu) { const J = Math.floor(b.i / 3), v = J / m, q = (c - v * SPAN) / FLY; if (q <= 0 || q >= 1) continue; const h = ang(b.i % 3, v), P = pos(h, q), S = .8 + .55 * fat(v); comet(g, J < 1 ? FXI.hag : FXI.ha0, P[0], P[1], Math.atan2(Math.sin(h) * .6, Math.cos(h)), 104 * S * (.72 + .28 * Math.abs(Math.cos(h))), 50 * S, Math.min(1, q * 9, (1 - q) * 5)); } }
}
// 큰 충돌: 터지는 결 + 위로 솟는 빛 (몬스터에 가리지 않게 짧게)
function smash(g, u, x, y, s, seed, gold) { const A = art(); burst(g, gold ? FXI.bug : FXI.bu0, u, .3, x, y, 122 * s, seed * 1.7); if (u > 0 && u < .12) { const k = u / .12; glo(g, gold ? A.gold : A.white, x, y, 64 * Math.min(1.1, s), 64 * Math.min(1.1, s), .6 * (1 - k)); } }

// ═════════ 3. 한계 돌파 — 서른 발 ═════════
//  숨을 멈추고 바람을 활에 모음 → 서른 발이 소용돌이치며 한 점으로 → 마지막은 날개 달린 큰 화살이 꿰뚫음
const LM = { go: .2, gap: .03, n: 30, fly: .17 };
function limitMake(x, y, tx, ty, seed = 1) { const R = rng(seed * 57), r = (a, b) => a + R() * (b - a), dir = tx < x ? -1 : 1; return { x, y, tx, ty, dir, seed, bx: x + dir * 19, by: y - 19, last: LM.go + LM.gap * LM.n + .08, s: Array.from({ length: LM.n }, (_, i) => ({ o: Math.sin(i * 1.9) * r(18, 34), p: r(-5, 5), e: r(-9, 9) })), sh: Array.from({ length: 22 }, () => ({ a: r(-.75, .75), d: r(60, 190), s: r(.5, 1), v: r(-7, 7), k: R() < .5 ? 'fw' : 'fg' })) }; }
const limAt = (e, i, k) => { const s = e.s[i], dx = e.tx - e.bx, dy = e.ty - e.by, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, w = Math.sin(k * Math.PI) ** .8 * s.o + mix(s.p + [0, -26, 26][i % 3], s.e, k); return [e.bx - (i % 3 ? 26 * e.dir * (1 - k) : 0) + dx * k + nx * w, e.by + dy * k + ny * w]; };
const limHit = (e, i) => LM.go + i * LM.gap + e.fly;
function limPose(e, t) { const w = pr(t, 0, LM.go), a = t - LM.go, on = a > 0 && t < e.last, l = t - e.last; return { x: e.x - e.dir * (4 * io(w) * (1 - pr(a, 0, .05)) + (on ? 9 * out3(pr(a, 0, .5)) + (Math.floor(a / LM.gap) % 2) * 1.6 : 0) + (l > 0 ? 9 + 13 * out3(pr(l, 0, .16)) - 22 * io(pr(l, .3, .6)) : 0)), y: e.y, lean: e.dir * (-.1 * io(w) * (1 - pr(a, 0, .05)) - (on ? .06 : 0) - (l > 0 ? .2 * (1 - io(pr(l, .1, .45))) : 0)), sw: a > 0 && l < .3 ? (on ? (a % LM.gap) * 1.5 : 0) : null, on, l }; }
function limGround(g, e, t) { const A = art(), w = pr(t, 0, LM.go), f = 1 - pr(t, e.last + .1, e.last + .5), p = limPose(e, t); if (f <= 0) return; glo(g, A.sky, p.x, e.y, 190 * w, 90 * w, .6 * f); if (t < LM.go) disc(g, FXI.sw1, e.x, e.y, mix(170, 50, io(w)), .48, -t * 14, Math.sin(w * Math.PI) ** .5 * 1.2);
  if (p.on || (p.l > 0 && p.l < .4)) { const k = p.on ? 1 : 1 - p.l / .4; disc(g, FXI.sw0, p.x, e.y + 2, 92, .46, -t * 12, .95 * k); disc(g, FXI.sw1, p.x, e.y, 60, .46, -t * 17, k); for (let i = 0; i < 5; i++) { const q = (t * 3.4 + i / 5) % 1, X = p.x - e.dir * (12 + q * 62), Q = []; for (let j = 0; j <= 7; j++) Q.push([X - e.dir * j * 4.4, e.y + (i - 2) * 6.5 - Math.sin(j / 7 * 2 + q * 3) * 6 * q, 3.8 * taper(j / 7) * (1 - q)]); ribbon(g, Q, k); } }
  for (const [t0, m] of [[LM.go, .7], [e.last, 1.25]]) { const u = t - t0; if (u > 0 && u < .4) { const k = u / .4; disc(g, FXI.sw0, p.x, e.y, 40 + 150 * m * out3(k), .48, -k * 4, (1 - k) * 1.3); burst(g, m > 1 ? FXI.bug : FXI.bu0, u, .36, p.x, e.y, 190 * m, m, .42); } } }
function limBody(g, e, t, draw) { const p = limPose(e, t), k = p.on ? Math.min(1, pr(t, LM.go, LM.go + .12)) : p.l > 0 ? 1 - pr(p.l, 0, .22) : 0;
  if (k > 0) for (const [ox, oy, a, q] of [[-26, -26, .8, 1], [-26, 26, .8, 2], [-52, 0, .5, 0]]) draw(g, p.x + e.dir * ox * k, e.y + oy * k, e.dir, ((t + q * .01) % LM.gap) * 1.5, a * k, 1, 1, p.lean);   // 너무 빨라 셋 넷으로 보이는 잔상
  draw(g, p.x, p.y, e.dir, p.sw, 1, 0, 1, p.lean); }
// 화살 길을 감싸는 바람 터널 한 겹 (길에 수직으로 선 회오리)
function hoop(g, im, x, y, rot, r, spin, a, th = .3) { if (!im || a <= .01 || r < 3) return; g.save(); g.globalAlpha *= Math.min(1, a); g.translate(x, y); g.rotate(rot); g.scale(th, 1); g.rotate(spin); g.drawImage(im, -r, -r, r * 2, r * 2); g.restore(); }
function limTop(g, e, t) { const A = art(), w = pr(t, 0, LM.go), a = t - LM.go, rot = Math.atan2(e.ty - e.by, e.tx - e.bx), p = limPose(e, t), mx = p.x + e.dir * 22, my = e.by, cx = Math.cos(rot), sy = Math.sin(rot), L = Math.hypot(e.tx - e.bx, e.ty - e.by), nx = -sy, ny = cx, f = q => [mx + cx * q, my + sy * q];
  if (t > 0 && a < 0) { for (let i = 0; i < 26; i++) { const b = i * 2.4 + 1, k = cl(w * 1.5 - (i % 6) * .09), r = mix(130, 4, k ** 1.6); comet(g, i % 5 ? FXI.sk0 : FXI.skg, mx + Math.cos(b) * r, my + Math.sin(b) * r * .85, Math.atan2(-Math.sin(b) * .85, -Math.cos(b)), 58, 13, Math.sin(k * Math.PI) ** .5); } hoop(g, FXI.sw1, mx, my, rot, mix(74, 20, w), t * 24, w, .5); glo(g, A.sky, mx, my, 130 * w, 130 * w, w); glo(g, A.white, mx, my, 54 * w, 54 * w, w); }
  const sf = pr(a, 0, .08) * (1 - pr(t, e.last - .06, e.last + .04)), fr = Math.min(1, a / e.fly);
  if (sf > .01) { g.save(); g.translate(e.bx, e.by); g.rotate(rot); const H = g.createLinearGradient(0, -46, 0, 46); H.addColorStop(0, 'rgba(24,96,200,0)'); H.addColorStop(.5, `rgba(40,140,235,${.5 * sf})`); H.addColorStop(1, 'rgba(24,96,200,0)'); g.fillStyle = H; g.beginPath(); g.moveTo(0, -12); g.quadraticCurveTo(L * .5, -62, L * fr, -10); g.lineTo(L * fr, 10); g.quadraticCurveTo(L * .5, 62, 0, 12); g.fill(); g.restore();
    for (let i = 0; i < 8; i++) { const k = ((i + t * 5) % 8) / 8; if (k > fr) continue; hoop(g, i % 2 ? FXI.sw0 : FXI.sw1, e.bx + cx * L * k, e.by + sy * L * k, rot, 20 + 34 * Math.sin(k * Math.PI), t * 22 + i, Math.min(1, k * 8, (1 - k) * 8) * sf * .95, .34); } }
  // 화살 폭주: 한 발마다 큰 화살 1 + 빛줄기 4
  for (let i = 0; i < LM.n; i++) { const k0 = (a - i * LM.gap) / e.fly; if (k0 <= 0 || k0 >= 1.5) continue; for (let z = qual() > .5 ? 4 : 2; z >= 0; z--) { const j = (i * 7 + z * 11) % LM.n, k = k0 * (1 + z * .06) - z * .09, G = z ? (i + z) % 7 === 0 : i % 5 === 4; if (k <= 0 || k >= 1) continue; const q = limAt(e, z ? j : i, k), b = limAt(e, z ? j : i, Math.max(0, k - .06)); comet(g, z ? (G ? FXI.skg : FXI.sk0) : G ? FXI.hag : FXI.ha0, q[0], q[1], Math.atan2(q[1] - b[1], q[0] - b[0]), z ? 104 : 104, z ? 17 : 36, Math.min(1, k * 7)); } }
  if (p.on) { burst(g, FXI.bu0, a % .1, .16, mx + cx * 6, my + sy * 6, 96, Math.floor(a / .1) * 1.3); glo(g, A.white, mx + cx * 4, my, 52, 52, .8); }
  for (let i = 0; i < LM.n; i += 2) { const u = t - limHit(e, i); if (u > 0 && u < .26) { burst(g, i % 10 === 4 ? FXI.bug : FXI.bu0, u, .26, e.tx + e.s[i].e, e.ty + e.s[i].o * .3, 104, i * 1.9); const s = e.s[i]; comet(g, FXI.sk0, e.tx + cx * (30 + 420 * u) + nx * s.o * u * 9, e.ty + sy * (30 + 420 * u) + ny * s.o * u * 9, rot + s.o * .02, 62, 11, 1 - u / .26); } }   // 뚫고 튀는 빛
  const l = t - e.last; if (l > -.16 && l < 0) { const k = pr(l, -.16, 0); glo(g, A.gold, mx, my, 170 * k, 170 * k, k); hoop(g, FXI.sw1, mx, my, rot, mix(90, 26, k), t * 26, k, .5); }
  if (l > 0 && l < .75) { const d = 1500 * l, k = pr(l, .2, .4), z = pr(l, .04, .36);
    if (z < 1) { const e1 = Math.min(d, 620), F = q => f(e1 * q); tail(g, F, 1, 1, 34 * (1 - z), 1, 1 - z * .5); }
    for (let i = 0; i < 9; i++) { const s = 20 + i * 52, u = l - s / 1500; if (u < 0 || u > .42) continue; const q = u / .42, [X, Y] = f(s); hoop(g, i % 2 ? FXI.sw1 : FXI.sw0, X, Y, rot, (26 + 74 * out3(q)) * (1 - i * .035), u * 16 + i, (1 - q) * 1.2, .34); }
    if (k < 1) { const [X, Y] = f(d); comet(g, FXI.skg, X, Y, rot, 380, 130, 1 - k); comet(g, FXI.hag, X, Y, rot, 250, 104, 1 - k); }
    burst(g, FXI.bug, l, .26, mx + cx * 34, my, 170, .7);
    const h = l - L / 1500; if (h > 0) { burst(g, FXI.bug, h, .5, e.tx, e.ty, 400, rot); burst(g, FXI.bu0, h, .42, e.tx, e.ty, 280, 2.1); if (h < .16) glo(g, A.white, e.tx, e.ty, 190 * (1 - h / .16), 190 * (1 - h / .16), .9); for (let i = 0; i < 34; i++) { const s = e.sh[i % 22], b = rot + s.a * (i > 21 ? 2.2 : 1), q = h / .5, r = 20 + (120 + s.d * 1.5) * out3(cl(q)); if (q < 1) comet(g, i % 3 ? FXI.sk0 : FXI.skg, e.tx + Math.cos(b) * r, e.ty + Math.sin(b) * r * .8, Math.atan2(Math.sin(b) * .8, Math.cos(b)), 90 * (1 - q * .6), 16, 1 - q); } } } }

// ═════════ 게임과 이어지는 곳 ═════════
let G1 = null, B1 = null, no = 0, vn = 0; const LL = [], K = [];
export { LM as RLM, BA as RBA, GD as RGD };
export const rpClear = () => { G1 = B1 = null; LL.length = K.length = 0; }, rpOn = v => { ON = !!v; }, rpLevel = v => { LV = v; };
let WM = 0; export function rpWarm() {   // 그림을 받고 한 번씩 그려 둠 (첫 장면 멈칫 막기)
  if (WM) return; WM = 1; const u = new URL('../img/town/', import.meta.url), v = new URL(import.meta.url).search; let left = 10;
  for (const k of ['sw0', 'sw1', 'sk0', 'skg', 'ha0', 'hag', 'bu0', 'bug', 'gdp', 'gdc']) { const im = new Image(); im.onload = () => { const ok = () => { FXI[k] = im; if (!--left) setTimeout(() => { art(); const g = cv(16, 16).getContext('2d'); for (const q in FXI) g.drawImage(FXI[q], 0, 0, 16, 16); for (const q in ART) g.drawImage(ART[q], 0, 0, 16, 16); }, 60); }; im.decode ? im.decode().then(ok, ok) : ok(); }; im.onerror = () => { WM = 0; }; im.src = u.href + 'rp-' + k + '.webp' + v; } }
export function rpLure(x, y, sx, sy, dur) { G1 = { e: lureMake(x, y, sx, sy, dur, ++no), t: 0 }; }
export const rpLurePull = () => (G1 ? io(pr(G1.t, GD.cast - .35, GD.cast + .3)) : 1);   // 여신이 지팡이를 들 때부터 끌려옴
export function rpBarr(x, y, dur) { const S = { t: 0, h: [[0, x, y]] }; S.e = barrMake(t => { const h = S.h; for (let i = h.length - 1; i > 0; i--) if (h[i - 1][0] <= t) { const a = h[i - 1], b = h[i], k = cl((t - a[0]) / (b[0] - a[0] || 1)); return [mix(a[1], b[1], k), mix(a[2], b[2], k)]; } return [h[0][1], h[0][2]]; }, dur, ++no); vn = 0; B1 = S; }
export function rpVolley(L) { if (!B1) return 0; const n = vn++; barrVol(B1.e, B1.t, n, L.map(m => () => [m.x, m.y - 18 * (m.d?.s || 1) - (m.stz || 0)])); return n % 5 === 4 ? 1 : 0; }   // 돌려주는 값: 금빛(크게)
export const rpHit = (m, gold) => { if (ON && K.length < (PH ? 10 : 18)) K.push({ m, u: 0, s: ++no, g: gold, x: m.x, y: m.y }); };
export function rpLimit(x, y, tg) { const [tx, ty] = tg(), e = limitMake(x, y, tx, ty, ++no); Object.assign(e, { t: 0, tg, fly: cl(Math.hypot(tx - x, ty - y) / 1500, .09, .3) }); if (LL.length > 1) LL.shift(); LL.push(e); return e; }
export const rpFlying = () => LL.some(e => e.t < e.last + .45), rpStorm = () => !!B1 && B1.t < B1.e.end + .5;
export const rpLift = () => (ON && rpStorm() ? barrLift(B1.e, B1.t) : 0);
// 2026-12-27 사용자: 몬스터가 정중앙에 뭉치지 않고 살짝 떠서 여신 둘레를 빙빙 돎 (dx · dy = 여신까지, all = 같이 도는 몬스터들)
const OB = { sq: .52, w: 1.35, z: 22 }, obR = m => 80 + (Math.abs(Math.sin((m.seed || 0) * 12.9)) * 43.7 % 1) * 34;
export function rpOrbit(m, X, Y, dt, all) { const p = rpLurePull(); if (p <= 0) return; let ex = m.x - X, ey = (m.y - Y) / OB.sq, r = Math.hypot(ex, ey) || 1, a = Math.atan2(ey, ex); const R = obR(m), v = Math.min(420, 130 + Math.abs(r - R) * 2) * dt * p, near = cl(1.6 - r / 260, .12, 1); r += cl(R - r, -v, v); let w = -OB.w * near;
  for (const o of all) if (o !== m && !o.dead && o.rpz) { let d = a - Math.atan2((o.y - Y) / OB.sq, o.x - X); d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) < .62) w += (d >= 0 ? 1 : -1) * (.62 - Math.abs(d)) * 1.5 * near; }   // 겹치면 서로 비켜 감
  a += w * dt * p; m.x = X + Math.cos(a) * r; m.y = Y + Math.sin(a) * r * OB.sq; m.rpz = 1; const lift = (OB.z + 5 * Math.sin((G1?.t || 0) * 2.3 + (m.seed || 0))) * p * cl((300 - r) / 130); m.stz = mix(m.stz || 0, lift, 1 - Math.exp(-dt * 7)); m.stR = .13 * Math.sin((G1?.t || 0) * 1.9 + (m.seed || 0) * 2) * (m.stz / OB.z); }
export function rpDrop(m, dt) { m.stz = Math.max(0, (m.stz || 0) - 130 * dt); m.stR = (m.stR || 0) * Math.exp(-dt * 12); if (m.stz <= 0) m.rpz = m.stz = m.stR = 0; }   // 바람이 멎으면 내려앉음
export function rpTick(dt, x, y) {
  if (G1 && (G1.t += dt) > G1.e.end + 1.4) G1 = null;
  if (B1) { B1.t += dt; const h = B1.h, t = B1.t; h.push([t, x, y]); while (h.length > 3 && h[1][0] < t - 2.2) h.shift(); const v = B1.e.v; while (v.length > 1 && v[0].t0 < t - 1.1) v.shift(); if (t > B1.e.end + BA.out + .05) B1 = null; }
  for (const e of LL) { e.t += dt; if (e.t < e.last) { e.x = x; e.y = y; } const q = e.t < e.last + .1 && e.tg(); if (q) { const k = 1 - Math.exp(-dt * 22); e.tx = mix(e.tx, q[0], k); e.ty = mix(e.ty, q[1], k); } if (e.t < e.last && Math.abs(e.tx - e.x) > 6) e.dir = e.tx < e.x ? -1 : 1; e.bx = e.x + e.dir * 19; e.by = e.y - 19; }
  while (LL.length && LL[0].t > LL[0].last + 1) LL.shift();
  for (const k of K) { k.u += dt; if (!k.m.dead) { k.x = k.m.x; k.y = k.m.y; } } while (K.length && K[0].u > .32) K.shift();
}
export function rpPaint(g, layer) {
  if (!ON) return; g.save();
  if (layer === 'ground') { if (G1) lureGround(g, G1.e, G1.t); if (B1) barrGround(g, B1.e, B1.t); for (const e of LL) limGround(g, e, e.t); }
  else { if (G1) lureTop(g, G1.e, G1.t); if (B1) barrTop(g, B1.e, B1.t); for (const e of LL) limTop(g, e, e.t); for (const k of K) smash(g, k.u, k.x, k.y - 18 * (k.m.d?.s || 1) - (k.m.stz || 0), (k.g ? 1.2 : .92) * Math.min(1.5, .7 + .3 * (k.m.d?.s || 1)), k.s, k.g); }
  g.restore();
}
export function rpList(g, list) { if (!G1) return; const e = G1.e; list.push({ y: e.y, f: () => { g.save(); if (ON) lureGoddess(g, e, G1.t); else { const t = G1.t, a = pr(t, GD.open, GD.land) * (1 - pr(t, e.end, e.end + .8)); goddess(g, e.x, e.y - GD.z, 0, t > GD.cast && t < e.end ? 'c' : 'p', GD.H, a, 0); } g.restore(); } }); }
// 내 몸 (draw(g, x, y, sx, 쏜 뒤 초 | null, 진하기, 잔상, 눌림, 기울기)). 그렸으면 true
export function rpBody(g, draw) { if (!ON) return false; if (rpStorm()) { g.save(); barrBody(g, B1.e, B1.t, draw); g.restore(); return true; } const e = LL[LL.length - 1]; if (e && e.t < e.last + .6) { g.save(); limBody(g, e, e.t, draw); g.restore(); return true; } return false; }
