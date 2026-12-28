// 2026-12-29 생활 모션 (벌목 · 채광 · 낚시 · 농사): 자세를 시간으로만 계산 (화면 그리기는 game.html)
//   자세 = [arm 오른팔 각도, ta 손목(도구) 각도, lean 몸 기울기(+ 앞), sx, sy 납작/길쭉, hop 뜸, hd 머리 늦게 따라옴(+ 아래), la 왼팔 각도]
//   순서는 늘 같음: 준비(뒤로 · 길쭉) → 휙(아주 빠르게) → 맞는 순간 납작 + 잠깐 멈춤 → 튕겨 나옴
const cl = (k, a = 0, b = 1) => Math.max(a, Math.min(b, k));
const EASE = { l: k => k, i: k => k * k * k, o: k => 1 - (1 - k) ** 3, io: k => k * k * (3 - 2 * k), b: k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2 };
// 0 → 1로 튕기며 자리 잡음 (1을 넘었다 돌아옴)
export const spring = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.exp(-5.5 * k) * Math.cos(k * 13) * (1 - k * k * .4);
function kf(K, u) {
  if (u <= K[0][0]) return K[0][2].slice();
  for (let i = 1; i < K.length; i++) if (u < K[i][0]) { const a = K[i - 1], b = K[i], k = EASE[b[1]]((u - a[0]) / (b[0] - a[0])); return a[2].map((v, j) => v + (b[2][j] - v) * k); }
  return K.at(-1)[2].slice();
}
const pose = v => ({ arm: v[0], ta: v[1], lean: v[2], sx: v[3], sy: v[4], hop: v[5], hd: v[6], la: v[7] });

// ── 도끼 · 곡괭이: u 0 → 1, 1(= 0)에서 맞음
const HIT = [-.62, 1.72, .17, 1.1, .87, 0, 2.6, -.45];
const CHOPK = [[0, 'l', HIT], [.11, 'l', [-.58, 1.7, .185, 1.115, .855, 0, 3, -.5]], [.32, 'o', [-1.05, 1.72, .02, .975, 1.035, 0, -1, .2]],
  [.68, 'io', [-2.6, 1.72, -.14, .955, 1.06, 0, -1.6, .95]], [.85, 'o', [-2.9, 1.78, -.185, .945, 1.08, 0, -2, 1.1]], [1, 'i', HIT]];
export const CHOP_HITS = [0, 1];
export const chopMo = (u, now = 0) => { const v = kf(CHOPK, cl(u)); if (u < .11) v[0] += Math.sin(now / 9) * .035; return pose(v); };

// ── 호미: 심기 = 톡톡 두 번 / 수확 = 웅크렸다가 뽁!
const HN = [-.75, 1.7, 0, 1, 1, 0, 0, .25], HD = [-.8, 2.95, .2, 1.09, .87, 0, 2.6, -.35];
const PLANTK = [[0, 'l', HN], [.13, 'o', [-2.1, 1.5, -.07, .96, 1.06, 0, -1.5, .7]], [.24, 'i', HD], [.32, 'l', HD], [.5, 'io', [-1.8, 1.55, -.03, .97, 1.045, 0, -1, .55]],
  [.61, 'i', HD], [.7, 'l', HD], [1, 'b', HN]];
const HARVK = [[0, 'l', HN], [.09, 'o', [-.7, 2.95, .2, 1.1, .86, 0, 2, -.3]], [.2, 'o', [-.62, 3.05, .25, 1.13, .81, 0, 3.4, -.45]], [.36, 'o', [-2.75, 1.6, -.17, .9, 1.15, 10, -2.6, 2.2]],
  [.53, 'i', [-2.3, 1.7, .02, 1.09, .89, 0, 2.6, 1.3]], [.7, 'o', [-1.7, 1.7, -.02, .975, 1.035, 0, -1, .6]], [1, 'io', HN]];
export const HOE_SEC = .8, HOE_HITS = { p: [.24, .61], h: [.22] };
export const hoeMo = (kind, u, now = 0) => { const v = kf(kind === 'h' ? HARVK : PLANTK, cl(u)); if (kind === 'h' && u > .08 && u < .2) { v[2] += Math.sin(now / 14) * .02; v[0] += Math.sin(now / 11) * .04; } return pose(v); };

// ── 낚시: 자세 + 낚싯대(a 각도 · b 휨, 위가 0 · 앞이 +)
export const CAST = { go: .27, land: .7 };   // 찌가 떠나는 때 · 물에 닿는 때 (초)
export const PULL = { go: .12, up: .7 };     // 물고기가 튀어 오르는 때 · 머리 위에 닿는 때
const F0 = [-1.25, 0, 0, 1, 1, 0, 0, .25, .41, 0];
const CASTK = [[0, 'l', F0], [.2, 'o', [-2.7, 0, -.17, .95, 1.06, 0, -1.6, .9, -1.05, -.15]], [.25, 'l', [-2.5, 0, -.08, .96, 1.05, 0, -1.5, .7, -.7, -.95]], [.32, 'i', [-1.0, 0, .17, 1.08, .9, 0, 2.4, -.5, 1.15, -.35]],
  [.42, 'o', [-1.02, 0, .15, 1.05, .93, 0, 1.6, -.4, 1.02, .5]], [.6, 'io', [-1.15, 0, .05, .99, 1.02, 0, -.6, .1, .62, -.22]], [.78, 'io', [-1.24, 0, .01, 1, 1, 0, 0, .25, .44, .1]], [1, 'io', F0]];
const BITEK = [[0, 'l', F0], [.07, 'o', [-1.0, 0, .12, 1.04, .94, 0, 2, -.2, .75, .95]], [.2, 'o', [-1.55, 0, -.13, 1.06, .91, 0, 1, .55, .12, 1.15]], [.6, 'l', [-1.6, 0, -.15, 1.07, .9, 0, 1.2, .6, .08, 1.22]]];
const GOTK = [[0, 'l', [-1.6, 0, -.15, 1.07, .9, 0, 1.2, .6, .08, 1.2]], [.12, 'o', [-1.0, 0, .1, 1.13, .82, 0, 3.6, -.3, .45, 1.3]], [.26, 'o', [-2.85, 0, -.24, .9, 1.15, 9, -2.6, 1.9, -.75, .75]],
  [.42, 'i', [-2.6, 0, -.08, 1.09, .89, 0, 2.6, 1.2, -.5, -.5]], [.58, 'io', [-2.4, 0, -.05, .975, 1.035, 0, -1, .8, -.35, .28]], [.9, 'io', [-1.9, 0, 0, 1, 1, 0, 0, .3, -.1, 0]]];
const MISSK = [[0, 'l', [-1.6, 0, -.15, 1.07, .9, 0, 1.2, .6, .08, 1.15]], [.13, 'o', [-2.5, 0, -.26, .95, 1.07, 4, -2, 1.7, -.6, -.7]], [.28, 'i', [-2.0, 0, -.16, 1.06, .92, 0, 2, 1.1, -.2, .5]],
  [.5, 'io', [-1.1, 0, .09, 1.04, .92, 0, 4, .1, .62, -.15]], [1.15, 'l', [-1.1, 0, .1, 1.04, .915, 0, 4.4, .1, .64, 0]], [1.5, 'io', F0]];
export function fishMo(z, now) {
  const t = (now - z.t0) / 1000; let v, nib = 0;
  if (z.ph === 'bite') { z.bt ||= now; const k = (now - z.bt) / 1000; v = kf(BITEK, k); if (k > .1) { v[9] += Math.sin(now / 26) * .13; v[2] += Math.sin(now / 21) * .016; v[0] += Math.sin(now / 24) * .05; } }
  else if (z.ph === 'got' || z.ph === 'miss') v = kf(z.ph === 'got' ? GOTK : MISSK, (now - z.at) / 1000);
  else {
    v = kf(CASTK, t);
    if (t > 1) { const n = (t + z.bx % 1.7) % 2.9; nib = n < .5 ? Math.sin(n / .5 * Math.PI * 3) ** 2 * (1 - n) : 0; v[9] += nib * .28 + Math.sin(t * 2.1) * .03; v[8] += Math.sin(t * 1.6) * .018; v[2] += Math.sin(t * 1.6) * .012; v[6] += Math.sin(t * 1.6 - .7) * .5; }   // 기다림: 숨쉬기 + 가끔 톡 건드림
  }
  return { ...pose(v), ra: v[8], rb: v[9], nib, fish: 1 };
}
// 자세가 적용된 몸 안의 점(발 기준) → 화면 쪽 점 (d = 보는 쪽)
export function poseAt(M, d, x, y) { const X = x * M.sx, Y = y * M.sy, c = Math.cos(M.lean), s = Math.sin(M.lean); return [d * (X * c - Y * s), X * s + Y * c - M.hop]; }
// 낚싯대: 손에서 끝까지 휘는 점들 [[x, y, 각도]…] (발 기준, 앞이 +x)
export function rodPts(M, L, n = 10) {
  const [hx, hy] = poseAt(M, 1, 9 - Math.sin(M.arm) * 9, -17 + Math.cos(M.arm) * 9), a0 = M.ra + M.lean; let x = hx - Math.sin(a0) * 7, y = hy + Math.cos(a0) * 7;
  const P = [[x, y, a0]];
  for (let i = 0; i < n; i++) { const s = (i + .5) / n, a = a0 + M.rb * s * s * 1.5; x += Math.sin(a) * L / n; y -= Math.cos(a) * L / n; P.push([x, y, a]); }
  return P;
}
// 휘두른 자국: 맞기 직전 ~ 직후에만. f(u) = 그때 자세, r = 도구 끝까지 길이
export function smear(g, f, u, hits, r, col = '255,255,255') {
  const h = hits.find(h => u > h - .1 && u < h + .09); if (h == null) return;
  const e = Math.min(u, h), s = h - .115, n = 16, a = u > h ? 1 - (u - h) / .09 : 1, O = [], I = []; if (e <= s) return;
  for (let i = 0; i <= n; i++) { const k = i / n, M = f(s + (e - s) * k), hx = 9 - Math.sin(M.arm) * 9, hy = -17 + Math.cos(M.arm) * 9, w = M.arm + M.ta, R = r * (1 - .62 * k); O.push([hx + Math.sin(w) * r, hy - Math.cos(w) * r]); I.push([hx + Math.sin(w) * (r - (r - R) * .8), hy - Math.cos(w) * (r - (r - R) * .8)]); }
  g.save(); g.globalAlpha = a; g.fillStyle = `rgba(${col},.62)`; g.beginPath(); O.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); I.reverse().forEach(p => g.lineTo(p[0], p[1])); g.closePath(); g.fill(); g.strokeStyle = 'rgba(31,42,58,.28)'; g.lineWidth = 1.2; g.stroke(); g.restore();
}
