// 2026-12-27 래피드슈터 전직 스킬 연출 3차: 윈드 가디스 · 애로우 템페스트 · 리미트 브레이크
//  사용자: "정신없고 조잡" → 토네이도 결(sw0 · sw1)은 좋으니 살리되 과하게 겹치지 말 것 (바닥 2장 + 몸통 3~5겹까지), 파티클은 열 몇 개까지. 너무 연하게도 하지 말 것
//  시간 t(초)만으로 모든 모양이 정해짐. 재료 그림 = assets/img/town/rp-*.webp (만들기 scripts/img-export/rapid-fx.py), 그 직업으로 들어갈 때만 받음 (rpWarm)
//  쓰는 법: rpLure · rpBarr/rpVolley · rpLimit(시작) → rpTick(매 장면) → rpPaint(g, 'ground' | 'top') · rpList(여신 — 몬스터와 깊이 순서) · rpBody(내 몸) · rpOrbit(몬스터가 여신 둘레를 돎)
//  피격 효과에 검은 테두리는 쓰지 않음 (사용자)
let ON = true, LV = 1; const PH = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, qual = () => LV * (PH ? .7 : 1), N = n => Math.max(4, Math.round(n * qual()));
const TAU = Math.PI * 2, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), pr = (t, a, b) => cl((t - a) / (b - a)), out3 = k => 1 - (1 - k) ** 3, out5 = k => 1 - (1 - k) ** 5, io = k => k * k * (3 - 2 * k), back = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2, mix = (a, b, k) => a + (b - a) * k;
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const taper = (k, p = .8) => Math.sin(Math.PI * cl(k) ** p) ** .9;
const glo = (g, c, x, y, w, h, a) => { if (a <= .01 || w <= 0) return; const A = g.globalAlpha, o = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; g.globalAlpha = A * a; g.drawImage(c, x - w / 2, y - h / 2, w, h); g.globalAlpha = A; g.globalCompositeOperation = o; };
const FXI = {}, TI = {};
let ART = null;
function art() { if (ART) return ART; const glow = (r, st) => { const c = cv(r * 2, r * 2), g = c.getContext('2d'), G = g.createRadialGradient(r, r, 0, r, r, r); st.forEach(([o, k]) => G.addColorStop(o, k)); g.fillStyle = G; g.fillRect(0, 0, r * 2, r * 2); return c; };
  const fe = cv(136, 56), g = fe.getContext('2d'); g.scale(4, 4); g.translate(17, 7); g.fillStyle = '#d6eefb'; g.beginPath(); g.moveTo(-15, 1); g.quadraticCurveTo(-4, -7.5, 14, -2.5); g.quadraticCurveTo(7, 1, 9, 2.4); g.quadraticCurveTo(-2, 6.5, -15, 1); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-15, 1); g.quadraticCurveTo(-4, -7.5, 14, -2.5); g.quadraticCurveTo(0, -1.5, -15, 1); g.fill();
  return ART = { fe, beam: (() => { const c = cv(256, 512), g = c.getContext('2d'), I = g.createImageData(256, 512), Z = rng(9), ry = Array.from({ length: 7 }, () => [Z() * 1.5 - .75, .05 + Z() * .12, .35 + Z() * .5]); for (let y = 0; y < 512; y++) for (let x = 0; x < 256; x++) { const v = y / 511, W = .42 + .5 * v, u = (x - 127.5) / 127.5 / W; if (Math.abs(u) >= 1) continue; let b = (1 - u * u) ** 2 * .42; for (const [p, w, q] of ry) b += q * Math.exp(-(((u - p) / w) ** 2)) * (1 - u * u) * .5; b *= Math.min(1, v * 3.2) * (1 - Math.max(0, v - .86) / .14 * .75); const i = (y * 256 + x) * 4; I.data[i] = 196; I.data[i + 1] = 238; I.data[i + 2] = 255; I.data[i + 3] = 255 * Math.min(1, b); } g.putImageData(I, 0, 0); return c; })(),
    sky: glow(96, [[0, 'rgba(176,230,255,.9)'], [.35, 'rgba(110,196,245,.42)'], [.7, 'rgba(80,170,235,.12)'], [1, 'rgba(70,160,230,0)']]), white: glow(64, [[0, 'rgba(255,255,255,1)'], [.35, 'rgba(236,250,255,.6)'], [1, 'rgba(180,230,255,0)']]) }; }
// 따뜻한 빛깔 (리미트 브레이크의 마지막 한 발에만)
const warm = k => !FXI[k] ? null : TI[k] ||= (() => { const s = FXI[k], c = cv(s.width, s.height), g = c.getContext('2d'); g.drawImage(s, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#ffdc93'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(s, 0, 0); return c; })();
// 납작하게 누운 그림 (half: 0 뒤 · 1 앞 · 2 전체)
function disc(g, im, x, y, r, sq, rot, a, half = 2) { if (!im || a <= .01 || r < 3) return; g.save(); if (half < 2) { g.beginPath(); g.rect(x - r, half ? y : y - r * sq, r * 2, r * sq); g.clip(); } g.globalAlpha *= Math.min(1, a); g.translate(x, y); g.scale(1, sq); g.rotate(rot); g.drawImage(im, -r, -r, r * 2, r * 2); g.restore(); }
// 빛줄기 · 화살 (머리 = x, y)
function comet(g, im, x, y, rot, len, w, a = 1) { if (!im || a <= .01) return; g.save(); g.globalAlpha *= Math.min(1, a); g.translate(x, y); g.rotate(rot); g.drawImage(im, -len * .97, -w / 2, len, w); g.restore(); }
const flash = (g, x, y, s, rot, a, im = FXI.fl) => { if (!im || a <= .01 || s < 2) return; g.save(); g.globalAlpha *= Math.min(1, a); g.translate(x, y); g.rotate(rot); g.drawImage(im, -s / 2, -s / 2, s, s); g.restore(); };
const fea = (g, x, y, s, rot, a, fl) => { if (a <= .01) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.scale(s, s * fl); g.drawImage(art().fe, -17, -7, 34, 14); g.restore(); };
// 굽은 띠 (P = [x, y, 반너비]…): 하늘빛 + 하얀 심
function band(g, P, a, core = 1) { const n = P.length; if (n < 3 || a <= .01) return; const N = P.map((p, i) => { const b = P[Math.max(0, i - 1)], e = P[Math.min(n - 1, i + 1)], dx = e[0] - b[0], dy = e[1] - b[1], d = Math.hypot(dx, dy) || 1; return [-dy / d, dx / d]; }), A = g.globalAlpha;
  const fill = (z, c, q) => { g.globalAlpha = A * a * q; g.fillStyle = c; g.beginPath(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0] + N[i][0] * p[2] * z, p[1] + N[i][1] * p[2] * z)); for (let i = n - 1; i >= 0; i--) g.lineTo(P[i][0] - N[i][0] * P[i][2] * z, P[i][1] - N[i][1] * P[i][2] * z); g.fill(); }; fill(1, '#5cc2f7', .7); if (core) fill(.42, '#ffffff', .95); g.globalAlpha = A; }
// 몸 둘레를 도는 바람 한 줄 (layer 0 뒤 · 1 앞)
function orbit(g, layer, x, y, r, sq, a0, len, W, a, rise = 0) { let run = []; const f = () => { band(g, run, a); run = []; }; for (let i = 0; i <= 26; i++) { const k = i / 26, b = a0 + len * k, p = [x + Math.cos(b) * r, y + Math.sin(b) * r * sq - rise * k, W * taper(k, 1.3)]; if ((Math.sin(b) >= 0 ? 1 : 0) !== layer) { if (run.length) { run.push(p); f(); } continue; } run.push(p); } f(); }
const ring = (g, x, y, r, rot, a, sq = .5) => disc(g, FXI.rg, x, y, r, sq, rot, a);
const shade = (g, x, y, w, h, a) => { if (a <= .01) return; g.save(); g.translate(x, y); g.scale(w, h); const H = g.createRadialGradient(0, 0, 0, 0, 0, 1); H.addColorStop(0, `rgba(8,30,66,${a})`); H.addColorStop(.6, `rgba(8,30,66,${a * .6})`); H.addColorStop(1, 'rgba(8,30,66,0)'); g.fillStyle = H; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); };   // 바람 결이 또렷해지는 옅은 그늘
// 회오리 몸통 (L = [높이, 반지름]…): layer 0 뒤 · 1 앞
const twist = (g, layer, x, y, L, sq, t, sp, a, fa) => L.forEach(([z, r], i) => disc(g, i % 2 ? FXI.sw1 : FXI.sw0, x + Math.sin(t * 2 + i * .7) * i * 1.4, y - z, r, sq, -t * (sp - i * .35) + i * 1.5, a * (layer ? fa : 1), layer));
let QT = 0;   // 다른 스킬이 같이 켜져 있으면 여신의 바람은 뒤로 물러남 (0 ~ 1)

// ═════════ 1. 윈드 가디스 ═════════
//  0 하늘로 화살 → .36 빛이 내려오며 여신이 나타남 → 1.3 지팡이를 들면 바람 고리가 퍼짐 → 끝날 때까지 느린 소용돌이 하나 · 깃털 몇 장, 몬스터는 여신 둘레를 빙빙 → 깃털과 함께 하늘로
const GD = { shot: .1, open: .36, land: 1.12, cast: 1.3, H: 212, z: 40, out: .95 };
let GC = null;   // 옷 · 머리카락이 바람에 나부낌: 세로줄마다 조금씩 위아래로 (가운데 얼굴은 그대로, 바깥일수록 크게)
function gdCloth(im, t, key) { const w = im.width, h = im.height; GC ||= {}; const c = GC[key] ||= cv(w, h + 40), g = c.getContext('2d'), cx = w * (key === 'p' ? .503 : .49), st = Math.max(4, Math.round(w / 110)); g.clearRect(0, 0, w, h + 40);
  for (let x = 0; x < w; x += st) { const d = Math.abs(x + st / 2 - cx) / (w / 2), k = Math.max(0, d - .16) ** 1.25; g.drawImage(im, x, 0, st, h, x, 20 + k * w * .024 * Math.sin(t * 2 - d * 3.4 + (x < cx ? .6 : 0)), st, h); } return c; }
function goddess(g, x, y, t, key, H, a, wh, sx = 1, sy = 1) { const im = FXI[key === 'p' ? 'gdp' : 'gdc']; if (!im || a <= .01) return; const c = gdCloth(im, t, key), h = H * (c.height / im.height), w = H * im.width / im.height, cx = key === 'p' ? .503 : .49; g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(sx, sy); g.drawImage(c, -w * cx, -h + H * 20 / im.height, w, h);
  if (wh > .01) { const W = GC.w ||= cv(8, 8); if (W.width !== c.width || W.height !== c.height) { W.width = c.width; W.height = c.height; } const q = W.getContext('2d'); q.globalCompositeOperation = 'copy'; q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#f2fcff'; q.fillRect(0, 0, W.width, W.height); g.globalAlpha *= wh; g.drawImage(W, -w * cx, -h + H * 20 / im.height, w, h); } g.restore(); }

function lureMake(x, y, sx, sy, end, seed = 1) { const R = rng(seed * 997), r = (a, b) => a + R() * (b - a); return { x, y, sx, sy, end, sk: Array.from({ length: 10 }, (_, i) => ({ a: i / 10 * TAU + r(-.25, .25), o: (i * .618) % 1, v: r(.5, .7), z: r(0, 46) })), fe: Array.from({ length: 7 }, (_, i) => ({ a: i / 7 * TAU + r(-.3, .3), o: i / 7, r: r(120, 210), z: r(30, 150), s: r(.7, 1), rot: r(0, TAU), rv: r(-1.6, 1.6) })), up: Array.from({ length: 12 }, (_, i) => ({ a: i / 12 * TAU + r(-.2, .2), d: r(90, 210), vz: r(30, 110), s: r(.6, 1), rot: r(0, TAU), rv: r(-3, 3) })) }; }
const lurePow = (e, t) => io(pr(t, GD.cast, GD.cast + .5)) * (1 - io(pr(t, e.end - .1, e.end + .35)));   // 바람 세기
function lureGround(g, e, t) { const A = art(), op = out3(pr(t, GD.open, GD.open + .6)), fa = 1 - io(pr(t, e.end + .1, e.end + .7)), pw = lurePow(e, t), q = 1 - .5 * QT; if (op <= 0 || fa <= 0) return;
  glo(g, A.sky, e.x, e.y, 460 * op, 230 * op, (.3 + .22 * pw) * fa * q);
  shade(g, e.x, e.y, 270, 140, .34 * pw * q); disc(g, FXI.sw0, e.x, e.y, 262 * (.8 + .2 * pw), .5, -t * 2.2, .85 * pw * q); disc(g, FXI.sw1, e.x, e.y, 150 * (.7 + .3 * pw), .5, -t * 3.6, 1 * pw * q);
  if (pw > .01) for (const b of e.sk) { const p = ((t - GD.cast) * b.v + b.o) % 1, k = p ** 1.4, r = mix(270, 60, k), a = b.a - 2.6 * k, c = a - .08, r2 = r - 9, X = e.x + Math.cos(a) * r, Y = e.y + Math.sin(a) * r * .5 - b.z * (1 - k), X2 = e.x + Math.cos(c) * r2, Y2 = e.y + Math.sin(c) * r2 * .5 - b.z * (1 - k); comet(g, FXI.tr, X, Y, Math.atan2(Y2 - Y, X2 - X), 84 * Math.min(1, .15 + Math.hypot(X2 - X, Y2 - Y) / (r * .09 + 8)), 11, Math.min(1, p / .15, (1 - p) / .15) * pw * q); }
  if (pw > .01) { const k = (t - GD.cast) / 2.2 % 1; ring(g, e.x, e.y, mix(235, 70, io(k)), -t * .8, Math.sin(k * Math.PI) ** 1.4 * .6 * pw * q); }   // 천천히 모여드는 고리 하나
  for (const [d, m] of [[0, 1], [.16, .55]]) { const c = (t - GD.cast - d) / .8; if (d === 0 && c > 0 && c < 1) disc(g, FXI.sw0, e.x, e.y, 90 + 300 * out3(c), .5, -c * 4, 1 - c); if (c > 0 && c < 1) ring(g, e.x, e.y, 60 + 300 * out3(c), c, (1 - c) ** 1.2 * m); }
  const o = (t - e.end) / .7; if (o > 0 && o < 1) ring(g, e.x, e.y, 60 + 200 * out3(o), o, (1 - o) * .7); }
function lureGoddess(g, e, t) { const A = art(), x = e.x, u = t - GD.open; if (u < 0) return; const o = pr(t, e.end, e.end + GD.out), dn = out3(pr(t, GD.open + .06, GD.land)), bob = Math.sin(t * 1.7) * 5 * dn, z = GD.z + 90 * (1 - dn) + bob + 90 * io(o), y = e.y - z, pw = lurePow(e, t), a = Math.min(1, u / .3) * (1 - io(pr(o, .3, 1))), c = t - GD.cast;
  const bm = out3(pr(u, 0, .22)) * (1 - io(pr(t, GD.land - .1, GD.cast + .3))) + .7 * Math.sin(Math.PI * o); if (bm > .01) glo(g, A.beam, x, e.y - 196, 230 * (.7 + .3 * bm), 440, .55 * bm);
  const cy = y - GD.H * .5; glo(g, A.sky, x, cy, 330, 330, a * (.32 + .05 * Math.sin(t * 1.7)));
  const TW = [[14, 146], [42, 126], [70, 106]], sash = L => { twist(g, L, x, e.y, TW, .3, t, 4.6, .9 * pw * (1 - .35 * QT), .72); };
  sash(0); const cs = pr(t, GD.cast - .13, GD.cast), wh = Math.max(1 - pr(u, .12, .75), cs * (c < 0 ? .85 : 0), c >= 0 ? .55 * (1 - pr(c, 0, .18)) : 0, io(pr(o, .15, .7)) * .9), pop = c >= 0 ? 1 + .1 * Math.exp(-c * 7) * Math.cos(c * 14) : 1 - .05 * io(cs), key = c >= 0 && o <= 0 ? 'c' : 'p';
  goddess(g, x, y, t, key, GD.H, a, wh, pop, pop);
  if (key === 'c') { const ox = x - GD.H * .318, oy = y - GD.H * .672, f = Math.exp(-(c % 2.2) * 2.4); glo(g, A.sky, ox, oy, 76 + 40 * f, 76 + 40 * f, .2 + .35 * f); if (c < .55) flash(g, ox, oy, 60 + 190 * out3(c / .55), .2 + c, 1 - c / .55); }   // 지팡이 구슬
  sash(1); }
function lureTop(g, e, t) { const A = art(), pw = lurePow(e, t), k = pr(t, GD.shot, GD.open);
  if (t > GD.shot && t < GD.open + .3) { const f = q => [mix(e.sx, e.x, q), mix(e.sy, e.y - 190, q) - Math.sin(q * Math.PI) * 90]; if (k < 1) { const p = f(k), q = f(Math.max(0, k - .04)); comet(g, FXI.ar, p[0], p[1], Math.atan2(p[1] - q[1], p[0] - q[0]), 130, 34); } else { const c = pr(t, GD.open, GD.open + .3); flash(g, e.x, e.y - 190, 90 + 130 * out3(c), .1, 1 - c); } }
  if (pw > .01) for (const b of e.fe) { const T = t - GD.cast, p = (T * .16 + b.o) % 1, a = b.a - T * .75, r = b.r * (1 - .35 * p); fea(g, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * .5 - b.z * (.35 + .65 * p), b.s, b.rot + b.rv * T, Math.sin(p * Math.PI) ** .6 * pw * .95, .45 + .55 * Math.abs(Math.sin(T * 1.6 + b.rot))); }
  for (const t0 of [GD.cast, e.end + .1]) { const u = t - t0; if (u > 0 && u < 1.4) for (const b of e.up) { const q = u / 1.4, d = 26 + b.d * out3(q); fea(g, e.x + Math.cos(b.a - u) * d, e.y - 60 + Math.sin(b.a - u) * d * .45 - b.vz * u, b.s, b.rot + b.rv * u, (1 - q) ** .8, .45 + .55 * Math.abs(Math.sin(u * 3 + b.rot))); } } }

// ═════════ 2. 애로우 템페스트 ═════════
//  몸이 떠오르고 바람 띠 두 줄이 감김 → 0.3초마다 빛줄기가 몬스터에게 매끈하게 휘어 꽂힘 → 끝에 고리가 모였다가 화살이 꽃처럼 퍼짐
const BA = { up: .42, gap: .3, fly: .2, h: 22 };
const barrMake = (at, end) => ({ at, end, v: [] });
const barrVol = (e, t0, n, tg) => { const [x, y] = e.at(t0); e.v.push({ t0, n, x, y, tg }); };
const barrIn = (e, t) => io(pr(t, e.end - .42, e.end - .02));   // 끝: 모여듦
const barrOn = (e, t) => out3(pr(t, 0, .5)) * (t < e.end ? 1 : 0);
const barrLift = (e, t) => BA.h * back(pr(t, .05, .45)) * (1 - io(pr(t, e.end + .2, e.end + .55))) + Math.sin(t * 3) * 1.8 * pr(t, .3, .6) * (1 - pr(t, e.end, e.end + .3));
function barrGround(g, e, t) { const [x, y] = e.at(t), on = barrOn(e, t), q = barrIn(e, t), A = art();
  if (on > 0) { glo(g, A.sky, x, y, 210, 105, .42 * on); shade(g, x, y, 200, 105, .36 * on); disc(g, FXI.sw0, x, y, 188 * (.6 + .4 * on) * (1 - .45 * q), .48, -t * 3.4, .9 * on); disc(g, FXI.sw1, x, y, 112 * (.6 + .4 * on) * (1 - .45 * q), .48, -t * 5.4, 1 * on); }
  if (t < .6) ring(g, x, y, 30 + 150 * out3(t / .6), t * 2, (1 - t / .6)); if (q > 0 && q < 1) ring(g, x, y, mix(200, 24, q), -t * 2, Math.sin(q * Math.PI) ** .7);
  const c = t - e.end; for (const [d, r, m] of [[0, 330, 1], [.1, 230, .6]]) { const k = (c - d) / .75; if (d === 0 && k > 0 && k < 1) disc(g, FXI.sw0, x, y, 80 + 320 * out3(k), .48, -k * 4, (1 - k) * 1.1); if (k > 0 && k < 1) ring(g, x, y, 40 + r * out3(k), k, (1 - k) ** 1.2 * m, .48); } }
function barrBody(g, e, t, draw) { const [x, y] = e.at(t), z = barrLift(e, t), A = art(), on = barrOn(e, t), q = barrIn(e, t), S = 1 - .4 * q;
  const u = t - e.v.reduce((m, v) => v.t0 <= t && v.t0 > m ? v.t0 : m, -9), n = e.v.reduce((m, v) => v.t0 <= t && v.n >= m ? v.n + 1 : m, 0), dir = n % 2 ? 1 : -1, fl = cl(u / .07), sx = t > e.end + .1 ? 1 : fl < .5 ? -dir * (1 - fl * 1.1) : dir * (.45 + Math.min(1, fl * 2 - 1) * .55);
  const TW = [[12, 78], [38, 88], [64, 100], [90, 114], [116, 130]].map(([z, r], i) => [z * (1 - .25 * q), r * S * out3(pr(t, .05 + i * .05, .4 + i * .05))]), wind = L => { twist(g, L, x, y, TW, .34, t, 6.2, .85 * on, .5); for (let i = 0; i < 8; i++) { const a = i * 2.4 + t * -5.4, s = Math.sin(a); if ((s >= 0 ? 1 : 0) !== L) continue; const h = i / 8, r = mix(64, 118, h) * S, X = x + Math.cos(a) * r, Y = y - 10 - h * 118 + s * r * .34; if (L && Math.abs(X - x) < 30 && Y < y - 10 && Y > y - 92) continue; comet(g, FXI.tr, X, Y, Math.atan2(-Math.cos(a) * .34, Math.sin(a)), 84 * (.12 + .88 * Math.abs(s)), 10, .9 * on * (.25 + .75 * Math.abs(s))); } };
  g.fillStyle = `rgba(20,40,70,${.3 * on})`; g.beginPath(); g.ellipse(x, y, 14, 4.6, 0, 0, TAU); g.fill(); glo(g, A.sky, x, y - z - 24, 120, 130, .5 * on); wind(0);
  draw(g, x, y - z, sx, u < .2 ? u : null, 1, 0, 1 + .08 * Math.exp(-u * 20)); wind(1); }
function barrTop(g, e, t) { const [x, y] = e.at(t), A = art();
  for (const v of e.v) { const u = t - v.t0; if (u < 0 || u > BA.fly + .26) continue; v.tg.forEach((m, i) => { const M = m(v.t0 + BA.fly), sd = (i + v.n) % 2 ? 1 : -1, x0 = v.x, y0 = v.y - 44, dx = M[0] - x0, dy = M[1] - y0, L = Math.hypot(dx, dy) || 1, bow = sd * Math.min(120, 46 + L * .32), cx = x0 + dx * .4 - dy / L * bow, cy = y0 + dy * .4 + dx / L * bow * .8 - 26, f = p => [(1 - p) ** 2 * x0 + 2 * p * (1 - p) * cx + p * p * M[0], (1 - p) ** 2 * y0 + 2 * p * (1 - p) * cy + p * p * M[1]];
      const k = u / BA.fly, h = Math.min(1, io(Math.min(1, k)) * .5 + Math.min(1, k) * .5), lo = k < 1 ? Math.max(0, h - .7) : io(Math.min(1, (k - 1) / 1.2)), W = 6 * (k < 1 ? 1 : 1 - (k - 1) / 1.3), P = []; if (h - lo > .02) { for (let j = 0; j <= 16; j++) { const w = j / 16, p = f(mix(lo, h, w)); P.push([p[0], p[1], W * w ** .8 * (k < 1 ? 1 : 1 - w ** 6)]); } band(g, P, k < 1 ? 1 : 1 - (k - 1) / 1.3); } if (k < 1) { const p = f(h), o = f(Math.max(0, h - .05)); comet(g, FXI.ar, p[0], p[1], Math.atan2(p[1] - o[1], p[0] - o[0]), 86, 28, Math.min(1, k * 5)); } }); }
  const q = barrIn(e, t); if (q > 0 && q < 1) glo(g, A.white, x, y - 46, 120 * q, 130 * q, .7 * q);
  const c = t - e.end; if (c > 0 && c < .8) { const k = c / .8, r = 24 + 300 * out3(k), a = (1 - k) ** .9; if (c < .4) flash(g, x, y - 46, 160 + 380 * out3(c / .4), .4, 1 - c / .4); glo(g, A.sky, x, y - 46, 380, 300, .5 * (1 - k)); for (let i = 0; i < 18; i++) { const b = (i + .5) / 18 * TAU, R = r * (i % 2 ? 1 : .72); comet(g, i % 2 ? FXI.ar : FXI.tr, x + Math.cos(b) * R, y - 40 + Math.sin(b) * R * .58, Math.atan2(Math.sin(b) * .58, Math.cos(b)), (i % 2 ? 110 : 90) * (.6 + .4 * Math.abs(Math.cos(b))), i % 2 ? 32 : 13, a); } } }
// 맞은 자리: 짧은 반짝임 하나
function smash(g, u, x, y, s, seed) { const k = u / .24; if (k >= 1) return; flash(g, x, y, (62 + 52 * out3(k)) * s, (seed * 1.7) % 1.57, (1 - k) ** .8); }

// ═════════ 3. 리미트 브레이크 ═════════
//  바람 고리가 활에 모임 → 서른 발이 한 줄기 빛의 길로 → 마지막은 따뜻한 빛의 큰 화살 하나
const LM = { go: .2, gap: .03, n: 30, fly: .17 };
function limitMake(x, y, tx, ty, seed = 1) { const R = rng(seed * 57), dir = tx < x ? -1 : 1; return { x, y, tx, ty, dir, bx: x + dir * 19, by: y - 19, last: LM.go + LM.gap * LM.n + .08, s: Array.from({ length: LM.n }, (_, i) => ((i * .618 + R() * .12) % 1 - .5) * 26) }; }
const limHit = (e, i) => LM.go + i * LM.gap + e.fly;
function limPose(e, t) { const w = pr(t, 0, LM.go), a = t - LM.go, on = a > 0 && t < e.last, l = t - e.last; return { x: e.x - e.dir * (4 * io(w) * (1 - pr(a, 0, .05)) + (on ? 9 * out3(pr(a, 0, .5)) + (Math.floor(a / LM.gap) % 2) * 1.6 : 0) + (l > 0 ? 9 + 13 * out3(pr(l, 0, .16)) - 22 * io(pr(l, .3, .6)) : 0)), y: e.y, lean: e.dir * (-.1 * io(w) * (1 - pr(a, 0, .05)) - (on ? .06 : 0) - (l > 0 ? .2 * (1 - io(pr(l, .1, .45))) : 0)), sw: a > 0 && l < .3 ? (on ? (a % LM.gap) * 1.5 : 0) : null, on, l }; }

const limDir = e => Math.atan2(e.ty - e.by, e.tx - e.bx);
function limGround(g, e, t) { const f = 1 - pr(t, e.last + .1, e.last + .5), p = limPose(e, t), w = pr(t, 0, LM.go); if (f <= 0) return; shade(g, p.x, e.y, 110, 56, .3 * w * f); disc(g, FXI.sw0, p.x, e.y, mix(130, 100, w), .46, -t * 9, .95 * w * f); glo(g, art().sky, p.x, e.y, 150, 72, .45 * pr(t, 0, LM.go) * f); for (const [t0, r] of [[LM.go, 80], [e.last, 170]]) { const k = (t - t0) / .45; if (k > 0 && k < 1) ring(g, p.x, e.y, 24 + r * out3(k), k, 1 - k, .46); } }
function limBody(g, e, t, draw) { const p = limPose(e, t), k = p.on ? pr(t, LM.go, LM.go + .12) : p.l > 0 ? 1 - pr(p.l, 0, .22) : 0; if (k > 0) draw(g, p.x - e.dir * 24 * k, e.y, e.dir, (t % LM.gap) * 1.5, .4 * k, 1, 1, p.lean); draw(g, p.x, p.y, e.dir, p.sw, 1, 0, 1, p.lean); }
function limTop(g, e, t) { const A = art(), w = pr(t, 0, LM.go), a = t - LM.go, rot = limDir(e), p = limPose(e, t), mx = p.x + e.dir * 22, my = e.by, cx = Math.cos(rot), sy = Math.sin(rot), L = Math.hypot(e.tx - e.bx, e.ty - e.by), hoop = (d, r, al, im = FXI.rg) => { g.save(); g.translate(mx + cx * d, my + sy * d); g.rotate(rot); g.scale(.32, 1); disc(g, im, 0, 0, r, 1, t * 14, al); g.restore(); };
  if (a < 0) { hoop(6, mix(84, 20, io(w)), Math.sin(w * Math.PI) ** .5 * 1.2, FXI.sw1); glo(g, A.white, mx, my, 60 * w, 60 * w, w * .9); }
  // 빛의 길: 부드러운 띠 하나 + 그 안을 달리는 화살
  const sf = pr(a, 0, .08) * (1 - pr(t, e.last - .04, e.last + .12)), fr = Math.min(1, a / e.fly);
  if (sf > .01) { g.save(); g.translate(e.bx, e.by); g.rotate(rot); const H = g.createLinearGradient(0, -22, 0, 22); H.addColorStop(0, 'rgba(120,205,250,0)'); H.addColorStop(.5, `rgba(150,220,255,${.42 * sf})`); H.addColorStop(1, 'rgba(120,205,250,0)'); g.fillStyle = H; g.beginPath(); g.moveTo(0, -3); g.quadraticCurveTo(L * fr * .45, -24, L * fr, -8); g.lineTo(L * fr, 8); g.quadraticCurveTo(L * fr * .45, 24, 0, 3); g.fill(); g.restore(); }
  for (let i = 0; i < LM.n; i++) { const k = (a - i * LM.gap) / e.fly; if (k <= 0 || k >= 1) continue; const o = e.s[i] * Math.sin((.12 + .76 * k) * Math.PI), d = L * k, X = e.bx + cx * d - sy * o, Y = e.by + sy * d + cx * o, big = i % 3 === 0; comet(g, big ? FXI.ar : FXI.tr, X, Y, rot, big ? 96 : 110, big ? 28 : 12, Math.min(1, k * 6)); }
  if (sf > .01) for (let i = 0; i < 3; i++) { const k = (i / 3 + t * 1.6) % 1; if (k < fr) hoop(L * k, 24 + 26 * Math.sin(k * Math.PI), Math.min(1, k * 6, (1 - k) * 6) * sf * .95, i % 2 ? FXI.sw0 : FXI.sw1); }   // 길을 감싸는 바람 세 겹
  if (p.on) glo(g, A.white, mx, my, 44, 44, .75);
  const hit = a - e.fly; if (hit > 0 && t < e.last + .1) { const b = hit % .12 / .12; glo(g, A.sky, e.tx, e.ty, 120, 120, .55); flash(g, e.tx, e.ty, 66 + 44 * out3(b), Math.floor(hit / .12) * .7, 1 - b * .75); }
  // 마지막 한 발
  const l = t - e.last; if (l > -.14 && l < 0) { const k = pr(l, -.14, 0); hoop(6, mix(90, 22, k), k, FXI.sw1); glo(g, A.white, mx, my, 90 * k, 90 * k, k); }
  if (l > 0 && l < .75) { const d = 1500 * l, h = l - L / 1500, k = pr(l, .2, .4); if (l < .34) for (const [d0, r] of [[30, 84], [96, 62], [160, 44]]) hoop(d0, 16 + r * out3(l / .34), (1 - l / .34) * 1.2, FXI.sw1); if (k < 1) { const X = mx + cx * d, Y = my + sy * d; comet(g, warm('tr'), X, Y, rot, Math.min(d + 60, 420), 46, (1 - k) * .9); comet(g, warm('ar'), X, Y, rot, 270, 80, 1 - k); }
    if (h > 0 && h < .5) { const q = h / .5; if (h < .32) flash(g, e.tx, e.ty, 150 + 240 * out3(h / .32), rot + .5, 1 - h / .32, warm('fl')); ring(g, e.tx, e.ty, 20 + 105 * out3(q), q * 2, (1 - q) ** 1.1, 1); for (let i = 0; i < 9; i++) { const b = rot + (i - 4) * .3, r = 26 + (120 + (i % 3) * 38) * out3(q); comet(g, FXI.tr, e.tx + Math.cos(b) * r, e.ty + Math.sin(b) * r, b, 74 * (1 - q * .5), 9, 1 - q); } } } }

// ═════════ 게임과 이어지는 곳 ═════════
let G1 = null, B1 = null, no = 0, vn = 0; const LL = [], K = [];
export { LM as RLM, BA as RBA, GD as RGD };
export const rpClear = () => { G1 = B1 = null; LL.length = K.length = 0; }, rpOn = v => { ON = !!v; }, rpLevel = v => { LV = v; };
let WM = 0; export function rpWarm() {   // 그림을 받고 한 번씩 그려 둠 (첫 장면 멈칫 막기)
  if (WM) return; WM = 1; const u = new URL('../img/town/', import.meta.url), v = new URL(import.meta.url).search; let left = 8;
  for (const k of ['sw0', 'sw1', 'rg', 'tr', 'ar', 'fl', 'gdp', 'gdc']) { const im = new Image(); im.onload = () => { const ok = () => { FXI[k] = im; if (!--left) setTimeout(() => { art(); for (const k of ['tr', 'ar', 'fl']) warm(k); const g = cv(16, 16).getContext('2d'); for (const q in FXI) g.drawImage(FXI[q], 0, 0, 16, 16); for (const q in ART) g.drawImage(ART[q], 0, 0, 16, 16); for (const q in TI) g.drawImage(TI[q], 0, 0, 16, 16); }, 60); }; im.decode ? im.decode().then(ok, ok) : ok(); }; im.onerror = () => { WM = 0; }; im.src = u.href + 'rp-' + k + '.webp' + v; } }
export function rpLure(x, y, sx, sy, dur) { G1 = { e: lureMake(x, y, sx, sy, dur, ++no), t: 0 }; }
export const rpLurePull = () => (G1 ? io(pr(G1.t, GD.cast - .35, GD.cast + .3)) : 1);   // 여신이 지팡이를 들 때부터 끌려옴
export function rpBarr(x, y, dur) { const S = { t: 0, h: [[0, x, y]] }; S.e = barrMake(t => { const h = S.h; for (let i = h.length - 1; i > 0; i--) if (h[i - 1][0] <= t) { const a = h[i - 1], b = h[i], k = cl((t - a[0]) / (b[0] - a[0] || 1)); return [mix(a[1], b[1], k), mix(a[2], b[2], k)]; } return [h[0][1], h[0][2]]; }, dur); vn = 0; B1 = S; }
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
  if (B1) { B1.t += dt; const h = B1.h, t = B1.t; h.push([t, x, y]); while (h.length > 3 && h[1][0] < t - 1.5) h.shift(); const v = B1.e.v; while (v.length > 1 && v[0].t0 < t - 1.1) v.shift(); if (t > B1.e.end + 1.1) B1 = null; }
  for (const e of LL) { e.t += dt; if (e.t < e.last) { e.x = x; e.y = y; } const q = e.t < e.last + .1 && e.tg(); if (q) { const k = 1 - Math.exp(-dt * 22); e.tx = mix(e.tx, q[0], k); e.ty = mix(e.ty, q[1], k); } if (e.t < e.last && Math.abs(e.tx - e.x) > 6) e.dir = e.tx < e.x ? -1 : 1; e.bx = e.x + e.dir * 19; e.by = e.y - 19; }
  while (LL.length && LL[0].t > LL[0].last + 1) LL.shift();
  for (const k of K) { k.u += dt; if (!k.m.dead) { k.x = k.m.x; k.y = k.m.y; } } while (K.length && K[0].u > .32) K.shift();
}
export function rpPaint(g, layer) {
  if (!ON) return; if (layer === 'ground') { const w = rpStorm() || rpFlying() ? 1 : 0; QT += (w - QT) * .06; } g.save();
  if (layer === 'ground') { if (G1) lureGround(g, G1.e, G1.t); if (B1) barrGround(g, B1.e, B1.t); for (const e of LL) limGround(g, e, e.t); }
  else { if (G1) lureTop(g, G1.e, G1.t); if (B1) barrTop(g, B1.e, B1.t); for (const e of LL) limTop(g, e, e.t); for (const k of K) smash(g, k.u, k.x, k.y - 18 * (k.m.d?.s || 1) - (k.m.stz || 0), (k.g ? 1.3 : 1) * Math.min(1.5, .7 + .3 * (k.m.d?.s || 1)), k.s); }
  g.restore();
}
export function rpList(g, list) { if (!G1) return; const e = G1.e; list.push({ y: e.y, f: () => { g.save(); if (ON) lureGoddess(g, e, G1.t); else { const t = G1.t, a = pr(t, GD.open, GD.land) * (1 - pr(t, e.end, e.end + .8)); goddess(g, e.x, e.y - GD.z, 0, t > GD.cast && t < e.end ? 'c' : 'p', GD.H, a, 0); } g.restore(); } }); }
// 내 몸 (draw(g, x, y, sx, 쏜 뒤 초 | null, 진하기, 잔상, 눌림, 기울기)). 그렸으면 true
export function rpBody(g, draw) { if (!ON) return false; if (rpStorm()) { g.save(); barrBody(g, B1.e, B1.t, draw); g.restore(); return true; } const e = LL[LL.length - 1]; if (e && e.t < e.last + .6) { g.save(); limBody(g, e, e.t, draw); g.restore(); return true; } return false; }
