// ☕ 카페 타이쿤 그림 (2026-12-27): 기물 · 바닥 · 벽 · 장식을 코드로 그림. 마을 가구 그림처럼 나무 · 굵은 검은 테두리 · 위에서 본 3/4
// 사용자 그림으로 바꾸기: 텍스쳐 템플릿/카페타이쿤/<이름>.png → PYTHONUTF8=1 python scripts/img-export/tycoon-art.py (이름 목록 · 크기는 그 폴더 README.md)
// 단위: 한 칸 = 32. 기물은 아래 가운데가 (0, 0), 앞으로 1칸 깊이
import { TY_IMG } from './game-tycoon-img.js?v=__BUILD__';
export const T = 32, INK = '#1d1410';
const IM = {};
export function artLoad() { for (const k of TY_IMG) if (!IM[k]) { const im = new Image(); im.src = `assets/img/tycoon/${k}.webp?v=__BUILD__`; IM[k] = im; } return Promise.all(TY_IMG.map(k => IM[k].decode().catch(() => { delete IM[k]; }))); }
export const artOf = k => (IM[k]?.naturalWidth ? IM[k] : null);

const R = (x, y, w, h, r = 0) => g => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const E = (x, y, rx, ry = rx, a = 0) => g => { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); };
const PG = (...p) => g => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
export const sh = (hex, k) => { if (hex.length === 4) hex = '#' + [...hex.slice(1)].map(c => c + c).join(''); const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); };
// 조각: [모양, 색, 1 = 테두리 없음]. 테두리 있는 조각의 바깥을 먼저 검게 → 색 면
function ink(g, P, O = 1.7) {
  g.save(); g.lineJoin = g.lineCap = 'round'; g.fillStyle = g.strokeStyle = INK; g.lineWidth = O * 2;
  for (const p of P) if (!p[2]) { p[0](g); g.fill(); g.stroke(); }
  for (const p of P) { p[0](g); g.fillStyle = p[1]; g.fill(); } g.restore();
}
const W1 = '#c98a4b', STEEL = '#c9d2da', DARK = '#3b4350', CREAM = '#fff3dc', GOLD = '#f3b93f';
const TRIM = ['#8a5a30', '#dfe7ee', '#f0b429', '#ffd34a'];   // 등급 장식 색: 나무 → 은 → 금 → 황금
const BASE = ['', '#7a4a35', '#f1e3c8', '#5a4592'], BASE2 = ['', '#5f7f95', '#e9eef4', '#5a4592'];   // 등급마다 받침 장이 통째로 바뀜: 나무 → 짙은 호두 → 크림 + 금 → 보라 + 금 (주방 기물은 BASE2)
// 등급 머리 장식: Lv.50 별 · Lv.200 왕관
function topper(P, y, t) { if (t === 2) { const s = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 3 : 6.6, a = i * Math.PI / 5 - Math.PI / 2; s.push([Math.cos(a) * r, y - 5 + Math.sin(a) * r]); } P.push([PG(...s), GOLD], [E(-1, y - 6.4, 1.6), '#fff3b8', 1]); } if (t === 3) P.push([PG([-9, y], [-10, y - 10], [-4.6, y - 5.6], [0, y - 12.6], [4.6, y - 5.6], [10, y - 10], [9, y]), '#ffd34a'], [E(0, y - 3.4, 1.8), '#e5483c', 1], [E(-5.6, y - 3, 1.3), '#58c8ff', 1], [E(5.6, y - 3, 1.3), '#58c8ff', 1]); }
const TOP = { coffee: 39, grind: 45, steam: 34, auto: 44, brew: 45, blend: 45, juice: 43, ice: 40, prep: 36, pan: 41, toast: 34, dough: 42, choco: 39, kiln: 50, indus: 50, robot: 46, till: 31 };
// 받침 장: 윗면 + 앞면
function base(P, W, c = W1, tr = 0, h = 17) {
  const x = -W / 2 + 1.5, w = W - 3;
  P.push([R(x, -h, w, h - 1, [0, 0, 4, 4]), sh(c, -.2)], [R(x, -h - 13, w, 15, 4), sh(c, .16)]);
  P.push([R(x + 2, -h - 11, w - 4, 4, 2), 'rgba(255,255,255,.22)', 1], [R(x, -h + 1.5, w, 2, 0), 'rgba(0,0,0,.18)', 1]);
  const n = Math.max(1, Math.round(w / 28)), q = w / n; for (let i = 0; i < n; i++) P.push([R(x + i * q + 3, -h + 5.5, q - 6, h - 9.5, 2), sh(c, -.09), 1], [E(x + (i + .5) * q, -h + 8, 1.3), TRIM[tr], 1]);
  P.push([R(x, -h - .5, w, 2.2, 1), TRIM[tr], 1]);
  return -h - 4;   // 물건을 올릴 높이
}
const cup = (P, x, y, c = '#fff', d = '#7a4526') => P.push([R(x - 3.4, y - 6, 6.8, 6.4, [1, 1, 3, 3]), c], [E(x, y - 5.6, 2.8, 1.2), d, 1]);
const D = {
  coffee(P, y, t) { P.push([R(-20, y - 31, 40, 27, 5), '#d8493a'], [R(-20, y - 35, 40, 9, 4), STEEL], [R(-16, y - 23, 32, 15, 3), DARK, 1], [R(-20, y - 6, 40, 6, 2), sh(STEEL, -.1)], [R(-12, y - 23, 7, 5, 1), STEEL, 1], [R(5, y - 23, 7, 5, 1), STEEL, 1], [E(0, y - 27.5, 2.6), '#fff', 1], [R(-18, y - 33.5, 36, 2, 1), 'rgba(255,255,255,.5)', 1]); cup(P, -8.5, y - 6); cup(P, 8.5, y - 6); for (const x of [-12, -4, 4, 12]) P.push([R(x - 2.6, y - 39, 5.2, 5, [1, 1, 2, 2]), '#fff', 0]); },
  grind(P, y) { P.push([PG([-10, y - 42], [10, y - 42], [5, y - 26], [-5, y - 26]), '#bfe0ee'], [PG([-8, y - 36], [8, y - 36], [4.6, y - 27], [-4.6, y - 27]), '#5b3420', 1], [R(-11, y - 45, 22, 4.5, 2), DARK], [R(-9, y - 27, 18, 24, 4), '#3f7f74'], [R(-5, y - 17, 10, 8, 2), DARK, 1], [R(-11, y - 5, 22, 5, 2), STEEL], [E(0, y - 22, 2), GOLD, 1]); },
  steam(P, y) { P.push([R(-11, y - 34, 14, 31, 5), STEEL], [R(-9, y - 31, 3, 24, 1.5), 'rgba(255,255,255,.6)', 1], [E(-4, y - 27, 3), '#fff', 1], [R(1, y - 31, 11, 3, 1.5), STEEL], [R(9.5, y - 31, 2.6, 14, 1), STEEL], [PG([4, y - 13], [15, y - 13], [13.5, y], [5.5, y]), '#e9eef2'], [E(9.5, y - 12.6, 4.6, 1.6), '#fff', 1], [R(-12, y - 5, 16, 5, 2), sh(STEEL, -.15)]); },
  auto(P, y) { P.push([R(-17, y - 44, 34, 42, 5), '#454f60'], [R(-13, y - 40, 26, 14, 2.5), '#8fd6ff', 1], [R(-11, y - 38, 9, 3, 1), '#fff', 1], [R(-11, y - 33, 15, 2, 1), 'rgba(255,255,255,.7)', 1], [R(-12, y - 22, 24, 15, 2), '#262d39', 1], [R(-3, y - 22, 6, 4, 1), STEEL, 1], [R(-17, y - 5, 34, 5, 2), STEEL], [E(12.5, y - 23.7, 1.3), '#6df08a', 1]); cup(P, 0, y - 6); },
  brew(P, y) { P.push([R(-15, y - 45, 3, 43, 1.5), GOLD], [R(-15, y - 45, 22, 3, 1.5), GOLD], [E(3, y - 34, 8.5, 9), '#d9f0f7'], [E(3, y - 31, 6.6, 5.4), '#8a4a22', 1], [R(1.3, y - 27, 3.4, 9, 1), '#d9f0f7'], [E(3, y - 11, 9.5, 8.5), '#d9f0f7'], [E(3, y - 8.6, 7.6, 5.4), '#b0642e', 1], [E(0, y - 14, 1.8, 2.6), 'rgba(255,255,255,.8)', 1], [R(-16, y - 4, 32, 4, 2), sh(GOLD, -.2)]); },
  blend(P, y) { P.push([PG([-9, y - 40], [9, y - 40], [6.5, y - 14], [-6.5, y - 14]), '#dff2fa'], [PG([-7.4, y - 32], [7.4, y - 32], [5.6, y - 15], [-5.6, y - 15]), '#ff8fb0', 1], [R(-10, y - 45, 20, 5.5, 2.5), DARK], [R(-10, y - 14, 20, 14, 4), '#ef5b7a'], [E(0, y - 7, 3), '#fff', 1], [R(8, y - 35, 6, 13, 3), '#dff2fa'], [E(-3, y - 26, 1.6), '#fff', 1], [E(3, y - 21, 1.3), '#fff', 1]); },
  juice(P, y) { P.push([R(-12, y - 27, 24, 25, 5), '#f4a62a'], [R(-8, y - 18, 16, 12, 2), DARK, 1], [E(0, y - 34, 10, 9), '#ff9d2e'], [E(0, y - 34, 6.6, 6), '#ffd27a', 1], [R(-1, y - 40, 2, 12, 1), '#ff9d2e', 1], [R(-6.5, y - 35, 13, 2, 1), '#ff9d2e', 1], [R(-13, y - 5, 26, 5, 2), STEEL], [R(-3.6, y - 14, 7.2, 9, 1.5), '#ffe08a', 0]); },
  ice(P, y) { P.push([R(-17, y - 40, 34, 38, 6), '#fdf5ff'], [R(-17, y - 40, 34, 10, 6), '#f7a8c8'], [R(-12, y - 27, 24, 5, 2), STEEL], [E(0, y - 14, 5.4, 3), '#fff6e0'], [E(0, y - 17.6, 4, 2.6), '#ffc4d8'], [E(0, y - 20.6, 2.4, 2), '#fff6e0'], [PG([-4.6, y - 12], [4.6, y - 12], [0, y - 2]), '#d99a4e'], [E(-9, y - 35, 2), '#fff', 1], [E(0, y - 35, 2), '#fff', 1], [E(9, y - 35, 2), '#fff', 1]); },
  prep(P, y) { P.push([R(-19, y - 10, 38, 11, 3), '#e8c48a'], [R(-15, y - 14, 17, 6, 2.5), '#f3d39a'], [R(-15, y - 15.5, 17, 3, 1.5), '#6cb84c', 1], [R(-15, y - 19, 17, 5, 2.5), '#f3d39a'], [E(9, y - 8, 4.6), '#e5483c'], [E(9, y - 8, 2.8), '#ff8a6e', 1], [R(-19, y - 34, 3, 24, 1), TRIM[0]], [R(-19, y - 36, 38, 4, 2), TRIM[0]], [R(16, y - 34, 3, 24, 1), TRIM[0]], [R(-9, y - 32, 3.4, 11, 1.5), STEEL], [R(-1, y - 32, 5, 9, 2), STEEL], [E(9, y - 26, 3.6), STEEL]); },
  pan(P, y) { P.push([R(-15, y - 34, 30, 28, 2), '#dbe4ea'], [R(-12, y - 27, 24, 1.6, 0), '#b9c6cf', 1], [R(-12, y - 21, 24, 1.6, 0), '#b9c6cf', 1], [R(-19, y - 9, 38, 10, 3), DARK], [E(-3, y - 9, 13, 5.4), '#2a2f38'], [E(-3, y - 10, 10, 3.8), '#e6a23c', 1], [E(-3, y - 11, 6.5, 2.2), '#ffd98a', 1], [R(8, y - 12, 14, 4, 2), '#8a5a30'], [E(-3, y - 16.5, 8, 3.2), '#e6a23c'], [E(-3, y - 17.4, 5.6, 2), '#ffd98a', 1], [R(-6, y - 20.5, 4.6, 3.6, 1), '#ffe98a', 1], [R(-19, y - 40, 38, 9, 3), STEEL], [R(-12, y - 31, 24, 3, 0), sh(STEEL, -.25), 1]); },
  toast(P, y) { P.push([R(-9, y - 31, 9, 14, 3), '#e8b25e'], [R(1, y - 34, 9, 16, 3), '#d99a4e'], [R(-7, y - 29, 5, 9, 2), '#ffdf9e', 1], [R(3, y - 32, 5, 10, 2), '#ffd27a', 1], [R(-16, y - 21, 32, 20, 6), '#5fb0c9'], [R(-12, y - 19, 24, 3, 1.5), DARK, 1], [R(-13, y - 13, 8, 3, 1.5), 'rgba(255,255,255,.6)', 1], [E(10, y - 9, 2.6), '#fff', 1], [R(14, y - 16, 5, 3.4, 1.6), DARK]); },
  dough(P, y) { P.push([R(-15, y - 42, 28, 11, 5), '#e85d5d'], [R(-15, y - 40, 10, 38, 4), '#e85d5d'], [R(4, y - 32, 3.6, 9, 1), STEEL], [PG([-7, y - 24], [17, y - 24], [13, y - 2], [-3, y - 2]), STEEL], [E(5, y - 24, 11, 4), '#fff1cf'], [E(3, y - 26, 6, 3.4), '#fff9e8', 1], [R(-16, y - 4, 33, 5, 2), sh('#e85d5d', -.25)], [E(-10, y - 36, 2), '#fff', 1]); },
  choco(P, y) { P.push([E(0, y - 4, 17, 6), '#f3dcc0'], [E(0, y - 5, 14, 4.4), '#6b3a20', 1], [R(-2.6, y - 36, 5.2, 32, 2), '#6b3a20'], [E(0, y - 17, 11, 4.4), '#7d4626'], [E(0, y - 27, 7.6, 3.4), '#7d4626'], [E(0, y - 36, 4.6, 2.6), '#7d4626'], [E(0, y - 18, 8, 2.4), '#a3643c', 1], [E(0, y - 28, 5, 1.8), '#a3643c', 1], [E(-13, y - 8, 3), '#e5483c'], [E(13, y - 8, 3), '#fff1cf']); },
  kiln(P, y) { P.push([g => { g.beginPath(); g.moveTo(-21, y + 2); g.lineTo(-21, y - 16); g.arc(0, y - 16, 21, Math.PI, 0); g.lineTo(21, y + 2); g.closePath(); }, '#c9694a'], [R(-6, y - 50, 12, 15, 2), '#b05638'], [g => { g.beginPath(); g.moveTo(-12, y - 1); g.lineTo(-12, y - 11); g.arc(0, y - 11, 12, Math.PI, 0); g.lineTo(12, y - 1); g.closePath(); }, '#3a1d14', 1], [PG([-8, y - 1], [-5, y - 11], [-1, y - 5], [2, y - 15], [5, y - 6], [8, y - 1]), '#ff9d2e', 1], [PG([-4, y - 1], [0, y - 8], [4, y - 1]), '#ffe27a', 1]); for (const [a, b] of [[-17, -8], [14, -8], [-15, -23], [11, -24], [-3, -33]]) P.push([R(a, y + b, 6, 3, 1), '#e58c68', 1]); },
  indus(P, y) { P.push([R(-16, y - 42, 32, 34, 1), '#dbe4ea'], [R(-13, y - 34, 26, 1.6, 0), '#b9c6cf', 1], [PG([-20, y - 50], [20, y - 50], [14, y - 39], [-14, y - 39]), STEEL], [R(-21, y - 12, 42, 13, 3), '#dfe6ec'], [R(-16, y - 27, 14, 15, 2), '#aeb8c2'], [R(-18, y - 29, 18, 3.6, 1.8), '#8a95a1'], [R(3, y - 23, 14, 11, 2), '#e8794a'], [R(1, y - 25, 18, 3.6, 1.8), '#c95f34'], [E(-14, y - 6, 2), DARK, 1], [E(-7, y - 6, 2), DARK, 1], [E(7, y - 6, 2), '#ff7a3a', 1], [E(14, y - 6, 2), DARK, 1]); },
  robot(P, y) { P.push([R(-21, y - 8, 42, 9, 4), '#eef4ff'], [g => { g.beginPath(); g.moveTo(-19, y - 8); g.lineTo(-19, y - 27); g.arc(0, y - 27, 19, Math.PI, 0); g.lineTo(19, y - 8); g.closePath(); }, '#cfefff'], [R(-9, y - 18, 18, 9, 2), '#ffd9e6'], [R(-6, y - 25, 12, 8, 2), '#fff'], [E(0, y - 27, 2.4), '#e5483c'], [R(-2, y - 46, 4, 9, 1), '#8ea6c8', 1], [R(-10, y - 38, 20, 3, 1.5), '#8ea6c8', 1], [R(-15, y - 4.5, 30, 2.4, 1.2), '#58c8ff', 1], [E(-11, y - 31, 3, 6, .5), 'rgba(255,255,255,.75)', 1]); },
  till(P, y) { P.push([R(-13, y - 14, 26, 14, 3), '#f7efe0'], [R(-11, y - 31, 22, 16, 3), DARK], [R(-9, y - 29, 18, 12, 2), '#9fe0ff', 1], [R(-7, y - 27, 9, 2, 1), '#fff', 1], [R(-7, y - 23.5, 12, 2, 1), 'rgba(255,255,255,.7)', 1], [R(-13, y - 5, 26, 5, 2), '#e58c4a', 1]); for (let i = 0; i < 4; i++) P.push([R(-9 + i * 5, y - 11, 3.4, 2.6, .8), i === 3 ? '#e5483c' : '#8a95a1', 1]); },
};
const ART = {
  cake(g, W, t) { const P = [], x = -W / 2 + 1.5, w = W - 3; P.push([R(x, -15, w, 14, [0, 0, 4, 4]), '#e98aa8'], [R(x, -52, w, 38, [6, 6, 0, 0]), '#dff3fb'], [R(x, -55, w, 6, 3), TRIM[t]], [R(x + 2, -34, w - 4, 2, 0), '#fff', 1], [R(x + 2, -17, w - 4, 3, 0), '#fff', 1], [R(x, -9, w, 2, 0), '#fff', 1]); if (t) P[0][1] = ['', '#7a4a35', '#f1e3c8', '#5a4592'][t]; topper(P, -56, t);
    const n = Math.max(2, Math.floor(w / 13)); for (let i = 0; i < n; i++) { const cx = x + (i + .5) * w / n, c = ['#fff1cf', '#8a4a2a', '#ff9db8', '#ffe08a'][i % 4]; P.push([PG([cx - 4.6, -34], [cx + 4.6, -34], [cx + 4.6, -40], [cx - 4.6, -42.5]), c, 1], [E(cx + 1, -43, 1.9), '#e5483c', 1], [E(cx, -20.4, 4.6, 3.4), ['#b59af0', '#ffc46b', '#8ed6a0', '#ff9db8'][i % 4], 1], [R(cx - 4.4, -21, 8.8, 1.4, 0), '#fff', 1]); }
    P.push([PG([x + 5, -50], [x + 11, -50], [x + 4, -19], [x + 2, -19]), 'rgba(255,255,255,.55)', 1]); ink(g, P); },
  fridge(g, W, t) { const P = [], w = Math.min(W - 3, 34), x = -w / 2; topper(P, -67, t); P.push([R(x, -66, w, 65, 5), ['#7fb8d6', '#5f7f95', '#f1e3c8', '#5a4592'][t]], [R(x + 3.5, -57, w - 7, 47, 3), '#e6f7ff', 1], [R(x, -66, w, 7, 4), TRIM[t]]); for (const y of [-41, -26, -11.5]) { P.push([R(x + 3.5, y, w - 7, 1.8, 0), '#9cc4d8', 1]); for (let i = 0; i < 4; i++) P.push([R(x + 6 + i * (w - 11) / 4, y - 10, 4.6, 10, 1.6), ['#ffcf6e', '#ff9db8', '#8a4a2a', '#8ed6a0', '#fff'][(i + Math.abs(Math.round(y))) % 5], 1]); } P.push([R(x + w - 6.5, -42, 2.4, 14, 1), '#fff', 1]); ink(g, P); },
  proof(g, W, t) { const P = [], w = Math.min(W - 3, 42), x = -w / 2; topper(P, -63, t); P.push([R(x, -62, w, 61, 5), [STEEL, '#8fa6b5', '#f1e3c8', '#5a4592'][t]], [R(x + 4, -54, w - 8, 44, 3), '#6b4a34', 1], [R(x, -62, w, 6, 4), TRIM[t]]); for (const y of [-40, -26, -12]) { P.push([R(x + 4, y, w - 8, 2, 0), '#aeb8c2', 1]); for (let i = 0, n = Math.floor((w - 8) / 9); i < n; i++) P.push([E(x + 8.5 + i * 9, y - 3, 4, 3.4), '#f7dfb0', 1]); } ink(g, P); },
  oven(g, W, t) { const P = [], w = Math.min(W - 3, 54), x = -w / 2; const oc = ['#59616e', '#8a4a3a', '#e9dcc0', '#5a4592'][t]; topper(P, -61, t); P.push([R(x, -60, w, 59, 6), oc], [R(x, -60, w, 11, 5), sh(oc, .2)], [R(x + 5, -45, w - 10, 17, 3), '#ffb347', 1], [R(x + 5, -23, w - 10, 15, 3), '#ff9330', 1], [R(x + 4, -47.5, w - 8, 2.4, 1), TRIM[t], 1], [R(x + 4, -26, w - 8, 2.4, 1), TRIM[t], 1]); for (let i = 0, n = Math.floor((w - 10) / 11); i < n; i++) P.push([E(x + 11 + i * 11, -32, 4.6, 3.4), '#d98a3a', 1], [E(x + 11 + i * 11, -12, 4.6, 3), '#c9772c', 1]); for (let i = 0; i < 3; i++) P.push([E(x + 8 + i * 7, -54.5, 2), i ? '#fff' : '#ff6b4a', 1]); ink(g, P); },
  kiosk(g, W, t) { const P = []; P.push([E(0, -3, 12, 4.4), DARK], [R(-5, -20, 10, 17, 2), STEEL], [R(-13, -64, 26, 46, 5), ['#fff', '#cfdbe6', '#f3d27a', '#8a6fe0'][t]], [R(-10, -60, 20, 31, 2.5), '#3a78d8', 1], [R(-10, -60, 20, 7, 2.5), '#ffcf4a', 1], [R(-13, -64, 26, 3, 3), TRIM[t]]); for (let i = 0; i < 4; i++) P.push([R(-8 + (i % 2) * 8.6, -50 + Math.floor(i / 2) * 9.4, 7.4, 7.6, 1.6), '#fff', 1], [E(-4.3 + (i % 2) * 8.6, -46.2 + Math.floor(i / 2) * 9.4, 2.2), ['#8a4a2a', '#ff8fb0', '#e6a23c', '#6cb84c'][i], 1]); P.push([R(-7, -25, 14, 3, 1), DARK, 1]); ink(g, P); },
  // 탁자 한 벌 (3칸 폭: 의자 · 탁자 · 의자). 손님은 의자 자리에 앉음
  table(g, W, t) { const c = ['#c98a4b', '#b9774a', '#f0e6d6', '#7d5bb0'][t], P = []; P.push([R(-15, -15, 5, 14, 2), sh(c, -.35)], [R(10, -15, 5, 14, 2), sh(c, -.35)], [R(-18, -20, 36, 8, [0, 0, 5, 5]), sh(c, -.22)], [R(-18, -33, 36, 17, 6), sh(c, .15)], [R(-15, -31, 30, 3, 1.5), 'rgba(255,255,255,.3)', 1]); if (t > 1) P.push([R(-18, -17, 36, 2, 1), TRIM[t], 1]); P.push([R(-1.8, -34, 3.6, 7, 1.4), '#fff'], [E(0, -36, 3.4), ['#ff8fb0', '#ffcf4a', '#e5483c', '#b59af0'][t], 0]); ink(g, P); },
  chair(g, W, t) { const c = ['#a86f3c', '#9a5f3a', '#d9b26a', '#6a4a9a'][t], P = [[R(-9, -30, 18, 16, 5), c], [R(-6, -27, 12, 10, 3), sh(c, .2), 1], [R(-10, -15, 20, 8, 3), ['#ffe7bd', '#e5785e', '#fff', '#e3d2ff'][t]], [R(-9, -8, 4, 7, 1), sh(c, -.3)], [R(5, -8, 4, 7, 1), sh(c, -.3)]]; ink(g, P); },
};
export const TY_WIDE = { oven: 1, kiln: 1, indus: 1, robot: 1, cake: 1 };
// 기물 하나: W = 폭(px 단위), t = 등급 0~3
export function drawFac(g, k, W, t = 0) {
  const im = artOf(k + '-' + t) || artOf(k);
  if (im) { const w = Math.min(W * 1.06, im.naturalWidth), h = w * im.naturalHeight / im.naturalWidth; g.drawImage(im, -w / 2, -h, w, h); return; }
  if (ART[k]) return ART[k](g, W, t);
  const kit = ['prep', 'pan', 'toast', 'dough', 'indus', 'robot'].includes(k), P = [], y = base(P, W, t ? (kit ? BASE2 : BASE)[t] : k === 'till' ? '#d8904e' : kit ? '#b7c2cc' : W1, t); D[k]?.(P, y, t); topper(P, y - TOP[k] - 1, t);
  if (t === 3) { g.fillStyle = 'rgba(255,226,120,.32)'; E(0, y - TOP[k] / 2, W / 2 + 3, TOP[k] / 2 + 12)(g); g.fill(); }
  if (W > 58 && k !== 'till') { if (['coffee', 'auto', 'steam', 'brew', 'blend', 'juice', 'grind', 'ice'].includes(k)) { cup(P, -W / 2 + 7, y, '#fff'); cup(P, W / 2 - 7, y, '#ffe0a6'); } }
  ink(g, P);
}
// 매대 빈 칸 (계산대 옆으로 이어지는 카운터)
export function drawCounter(g, W, st, i) {
  const im = artOf('counter'); if (im) { g.drawImage(im, -W / 2, -im.naturalHeight * W / im.naturalWidth, W, im.naturalHeight * W / im.naturalWidth); return; }
  const c = ['#d8904e', '#d8904e', '#c98a4b', '#f0b3bd', '#c98a4b', '#b9774a', '#5f6b7a', '#e9e2d6', '#8fae78', '#5f6b7a', '#efe6d4'][st], x = -W / 2;
  g.fillStyle = INK; g.fillRect(x, -32, W, 32); g.fillStyle = sh(c, .18); g.fillRect(x, -30.4, W, 14); g.fillStyle = sh(c, -.18); g.fillRect(x, -16.4, W, 15); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(x, -29, W, 3);
  g.fillStyle = sh(c, -.08); g.fillRect(x + 4, -13, W - 8, 9); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x, -16.4, W, 2);
  const P = []; if (i % 3 === 0) { cup(P, -5, -20); cup(P, 5, -20, '#ffe0a6'); } else if (i % 3 === 1) P.push([R(-8, -27, 16, 6, 2), '#fff'], [E(-4, -28, 3), '#e6a23c'], [E(4, -28, 3), '#d98a3a']); if (P.length) ink(g, P, 1.3);
}

// ───────── 바닥 · 벽 ─────────
const FL = { street: ['#d9cdb8', '#cdbfa6'], wood: ['#dfae74', '#d3a067'], cream: ['#f5e8cf', '#ecdab8'], pink: ['#fbe3e4', '#f6cfd4'], tile: ['#eef3f5', '#dde6ea'], gray: ['#d5d8dc', '#c9cdd3'], marble: ['#f3efe8', '#e6dfd3'], red: ['#a94f4c', '#9b4643'], moss: ['#cfd8bd', '#bccaa6'], grass: ['#8cc56a', '#80b95f'], deck: ['#b98d62', '#ab8056'], plaza: ['#dcd3c3', '#cdc2ae'] };
export const OUTDOOR = new Set(['street', 'grass', 'deck', 'plaza', 'moss']);
const rnd = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function drawFloor(g, f, x0, y0, w, h) {
  const [a, b] = FL[f], im = artOf('floor-' + f);
  if (im) { for (let y = y0; y < y0 + h; y += 2) for (let x = x0; x < x0 + w; x += 2) g.drawImage(im, x * T, y * T, Math.min(2, x0 + w - x) * T, Math.min(2, y0 + h - y) * T); return; }
  g.fillStyle = a; g.fillRect(x0 * T, y0 * T, w * T, h * T);
  if (f === 'wood' || f === 'deck') { for (let y = y0 * 2; y < (y0 + h) * 2; y++) { g.fillStyle = rnd(y, 3) > .5 ? b : sh(a, .06); g.fillRect(x0 * T, y * T / 2, w * T, T / 2); g.fillStyle = sh(b, -.16); g.fillRect(x0 * T, y * T / 2, w * T, 1); for (let x = x0; x < x0 + w; x += 3) { const q = x + Math.floor(rnd(y, 7) * 3); if (q > x0 && q < x0 + w) g.fillRect(q * T, y * T / 2, 1, T / 2); } } return; }
  if (f === 'grass') { for (let i = 0; i < w * h * 3; i++) { const x = (x0 + rnd(i, x0 + 1) * w) * T, y = (y0 + rnd(y0 + 2, i) * h) * T; g.fillStyle = i % 9 === 0 ? ['#fff', '#ffe27a', '#ffb3c9'][i % 3] : i % 2 ? b : sh(a, .14); if (i % 9 === 0) { g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); } else g.fillRect(x, y, 2, 5); } return; }
  if (f === 'red') { g.fillStyle = sh(a, -.12); for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { g.beginPath(); g.moveTo((x + .5) * T, y * T + 6); g.lineTo((x + .5) * T + 8, (y + .5) * T); g.lineTo((x + .5) * T, (y + 1) * T - 6); g.lineTo((x + .5) * T - 8, (y + .5) * T); g.fill(); } g.strokeStyle = GOLD; g.lineWidth = 3; g.strokeRect(x0 * T + 7, y0 * T + 7, w * T - 14, h * T - 14); return; }
  if (f === 'plaza') { g.strokeStyle = b; g.lineWidth = 2; const cx = (x0 + w / 2) * T, cy = (y0 + h / 2) * T; g.save(); g.beginPath(); g.rect(x0 * T, y0 * T, w * T, h * T); g.clip(); for (let r = 28; r < w * T; r += 28) { g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); const n = Math.round(r / 9); for (let i = 0; i < n; i++) { const an = i / n * 6.283 + (r / 28 % 2) * .1; g.beginPath(); g.moveTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r); g.lineTo(cx + Math.cos(an) * (r - 28), cy + Math.sin(an) * (r - 28)); g.stroke(); } } g.restore(); return; }
  const big = f === 'gray' || f === 'marble' ? 2 : 1;   // 큰 타일 · 바둑판
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    if ((Math.floor(x / big) + Math.floor(y / big)) % 2) { g.fillStyle = b; g.fillRect(x * T, y * T, T, T); }
    if (f === 'street' || f === 'moss') { g.fillStyle = rnd(x, y) > .6 ? sh(a, .1) : b; g.fillRect(x * T + 1, y * T + 1, T - 2, T / 2 - 2); g.fillStyle = rnd(y, x) > .6 ? sh(b, -.04) : a; g.fillRect(x * T + 1 - (T / 2 | 0) + T / 2, y * T + T / 2 + 1, T - 2, T / 2 - 2); g.fillStyle = sh(b, -.14); g.fillRect(x * T, y * T, T, 1); g.fillRect(x * T, y * T + T / 2, T, 1); g.fillRect(x * T, y * T, 1, T / 2); g.fillRect(x * T + T / 2, y * T + T / 2, 1, T / 2); if (f === 'moss' && rnd(x, y + 5) > .72) { g.fillStyle = '#93b26e'; g.beginPath(); g.ellipse(x * T + 10 + rnd(y, x) * 12, y * T + 16, 8, 4, 0, 0, 7); g.fill(); } }
  }
  if (f === 'marble') { g.strokeStyle = 'rgba(160,140,115,.28)'; g.lineWidth = 1.2; for (let i = 0; i < w * h / 5; i++) { const x = (x0 + rnd(i, 1) * w) * T, y = (y0 + rnd(2, i) * h) * T; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y + 4, x + 20 + rnd(i, 3) * 14, y + 16); g.stroke(); } }
}
const WALL = { wood: ['#f2dfbd', '#a86f3c'], cream: ['#fdf3dd', '#c9a06a'], pink: ['#fde8ea', '#e59aa8'], tile: ['#e6eef2', '#9fb4c0'], gray: ['#4d5563', '#343b47'], marble: ['#e9dcc4', '#b08d57'], red: ['#6d3338', '#c79a4b'] };
// 안쪽 벽 (한 줄 높이 + 위로 조금). gap = [문 칸 시작, 끝] 뚫린 곳
export function drawWall(g, f, x0, y0, w, gap, seed) {
  const seg = gap ? [[x0, gap[0]], [gap[1], x0 + w]].filter(s => s[1] > s[0]) : [[x0, x0 + w]], yb = (y0 + 1) * T, top = yb - 58;
  for (const [a, b] of seg) {
    const x = a * T, W = (b - a) * T;
    if (OUTDOOR.has(f)) {   // 바깥: 울타리 + 덤불
      if (f === 'moss') { g.fillStyle = INK; g.fillRect(x, top - 2, W, 60); g.fillStyle = '#cdeef0'; g.fillRect(x, top, W, 56); g.strokeStyle = '#fff'; g.lineWidth = 3; for (let i = 0; i <= (b - a) * 2; i++) { g.beginPath(); g.moveTo(x + i * 16, top); g.lineTo(x + i * 16, yb - 2); g.stroke(); } g.beginPath(); g.moveTo(x, top + 26); g.lineTo(x + W, top + 26); g.stroke(); }
      for (let i = 0; i < (b - a) * 2; i++) bush(g, x + i * 16 + 8, yb - 2, 13 + rnd(i, seed) * 4, rnd(i, seed + 3)); continue;
    }
    const im = artOf('wall-' + f); if (im) { for (let c = a; c < b; c += 2) g.drawImage(im, c * T, top, Math.min(2, b - c) * T, 58); continue; }
    const [c1, c2] = WALL[f];
    g.fillStyle = INK; g.fillRect(x - 1.5, top - 9, W + 3, 68); g.fillStyle = sh(c2, .12); g.fillRect(x, top - 7, W, 8); g.fillStyle = c1; g.fillRect(x, top + 1, W, 40); g.fillStyle = c2; g.fillRect(x, top + 41, W, 16); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x, top + 41, W, 2); g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(x, top + 1, W, 4);
    g.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 1; i < (b - a) * 2; i++) g.fillRect(x + i * 16, top + 43, 1.5, 14);
    if (f === 'tile') { g.fillStyle = 'rgba(120,150,170,.25)'; for (let i = 0; i < (b - a) * 2; i++) g.fillRect(x + i * 16, top + 5, 1, 36); for (let j = 1; j < 4; j++) g.fillRect(x, top + 1 + j * 11, W, 1); }
    const n = Math.floor((b - a) / 3); for (let i = 0; i < n; i++) wallThing(g, x + (i + .5) * W / n, top + 21, (i + seed) % 4, f);
  }
}
function wallThing(g, x, y, k, f) {
  const P = [];
  if (k === 0) P.push([R(x - 17, y - 14, 34, 27, 3), '#8a5a30'], [R(x - 14, y - 11, 28, 21, 1), '#a6dcf5', 1], [E(x + 5, y - 1, 9, 6), '#fff', 1], [R(x - 14, y + 4, 28, 6, 0), '#8cc56a', 1], [R(x - 1, y - 11, 2, 21, 0), '#8a5a30', 1]);
  else if (k === 1) { P.push([R(x - 19, y - 13, 38, 25, 3), '#7a4b2a'], [R(x - 16, y - 10, 32, 19, 1), '#2f4a40', 1]); for (let i = 0; i < 3; i++) P.push([R(x - 12, y - 7 + i * 5, 14, 1.8, 1), '#fff', 1], [R(x + 6, y - 7 + i * 5, 6, 1.8, 1), '#ffd97a', 1]); }
  else if (k === 2) { P.push([R(x - 18, y + 6, 36, 4, 1.5), '#8a5a30']); for (let i = 0; i < 4; i++) P.push([R(x - 15 + i * 8.6, y - 3 - (i % 2) * 3, 6, 9 + (i % 2) * 3, 1.6), ['#e5785e', '#f3d39a', '#6fae8c', '#b9774a'][i]]); }
  else P.push([E(x, y - 2, 12), '#8a5a30'], [E(x, y - 2, 9), '#fff8e8', 1], [R(x - .9, y - 9, 1.8, 7.5, .9), INK, 1], [R(x - .4, y - 3, 6, 1.7, .8), INK, 1]);
  ink(g, P, 1.4);
}
export function bush(g, x, y, r, v = 0) { const a = v > .5 ? '#5fa552' : '#6fb45c'; ink(g, [[E(x - r * .62, y - r * .5, r * .62, r * .55), a], [E(x + r * .62, y - r * .5, r * .62, r * .55), a], [E(x, y - r * .85, r * .78, r * .72), a], [E(x - r * .22, y - r * 1.12, r * .36, r * .24), 'rgba(255,255,255,.25)', 1], [E(x + r * .5, y - r * .42, r * .3, r * .2), 'rgba(20,60,20,.16)', 1], ...(v > .7 || v < .32 ? [[E(x + r * .3, y - r * .95, 2.1), v > .7 ? '#ffb3c9' : '#fff', 1], [E(x - r * .6, y - r * .5, 2.1), v > .7 ? '#ffb3c9' : '#fff', 1], [E(x + r * .75, y - r * .62, 1.8), '#ffe27a', 1]] : [])], 1.4); }
// 노점 천막 (1번 매장): 뒤 기둥 + 줄무늬 지붕
export function drawStand(g, x, y, w) {
  const P = [[R(x + 4, y - 78, 6, 78, 2), '#8a5a30'], [R(x + w - 10, y - 78, 6, 78, 2), '#8a5a30']]; ink(g, P);
}
export function drawAwning(g, x, y, w, c = '#e5533c', h = 26) {
  const n = Math.max(4, Math.round(w / 22)), q = w / n, P = [[R(x, y - h, w, h, [8, 8, 0, 0]), '#fff8ea']]; for (let i = 0; i < n; i++) P.push([g2 => { g2.beginPath(); g2.moveTo(x + i * q, y - 1); g2.lineTo(x + (i + 1) * q, y - 1); g2.arc(x + (i + .5) * q, y - 1, q / 2, 0, Math.PI); g2.closePath(); }, i % 2 ? '#fff8ea' : c]);
  for (let i = 0; i < n; i += 2) P.push([R(x + i * q, y - h, q, h, i === 0 ? [8, 0, 0, 0] : 0), c, 1]); P.push([R(x + 2, y - h + 2, w - 4, 3, 1.5), 'rgba(255,255,255,.4)', 1], [R(x, y - 3, w, 2, 0), 'rgba(0,0,0,.16)', 1]); ink(g, P);
}
// 장식: 마을 그림(host.art)이 있으면 그것을, 없으면 코드로
export function drawDeco(g, k, art) {
  const own = artOf('deco-' + k), A = { plant: ['furn-planter', 34], lamp: ['furn-lamp', 34], statue: ['furn-statue', 40], sofa: ['furn-sofa', 92], book: ['furn-bookcase', 62], aqua: ['furn-aquarium-nf', 62], tree: ['tree-4', 84], tree2: ['tree-1', 80], fount: ['fountain', 150], bench: ['bench', 72], light: ['lantern', 34] }[k], im = own || (A && art(A[0]));
  if (im) { const w = own ? Math.min(own.naturalWidth / 2, 160) : A[1], iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height; g.drawImage(im, -w / 2, -w * ih / iw + 2, w, w * ih / iw); return; }
  if (k === 'box') return ink(g, [[R(-15, -24, 30, 23, 2), '#c99a5e'], [R(-15, -24, 30, 5, 1), '#dbb17a', 1], [R(-3, -24, 6, 23, 0), '#e8cf9f', 1]]);
  if (k === 'isle') { const P = [[R(-46, -20, 92, 19, [0, 0, 4, 4]), '#9fb0bc'], [R(-46, -36, 92, 19, 4), '#e8eef2'], [R(-43, -34, 86, 4, 2), '#fff', 1], [R(-38, -31, 24, 9, 2.5), '#e8c48a'], [E(-26, -29, 6, 4), '#f7dfb0'], [E(-1, -28, 9, 5), '#fff'], [E(-1, -30, 6, 4), '#ff9db8'], [E(-1, -34, 2.4), '#e5483c'], [R(16, -42, 10, 15, 3), '#8fd0a8'], [R(29, -39, 9, 12, 3), '#ffcf6e'], [R(-46, -18.5, 92, 2, 0), 'rgba(0,0,0,.16)', 1]]; for (let i = 0; i < 3; i++) P.push([R(-42 + i * 29, -13, 26, 9, 2), '#b5c4ce', 1], [E(-29 + i * 29, -9, 1.5), '#6b7a86', 1]); return ink(g, P); }
  if (k === 'cone') return ink(g, [[R(-11, -5, 22, 5, 2), '#e8792e'], [PG([-8, -5], [8, -5], [2.4, -28], [-2.4, -28]), '#ff8f3a'], [PG([-6, -12], [6, -12], [4.4, -18], [-4.4, -18]), '#fff', 1]]);
  if (k === 'sack') return ink(g, [[E(0, -13, 13, 13), '#ead7ae'], [R(-6, -29, 12, 7, 2), '#ead7ae'], [R(-7, -24, 14, 3, 1), '#b98d62', 1], [E(0, -11, 6), '#fff6df', 1]]);
  if (k === 'light') return ink(g, [[R(-2, -52, 4, 50, 1), DARK], [E(0, -56, 7), '#ffe58a'], [R(-6, -4, 12, 4, 2), DARK]]);
  bush(g, 0, 0, 13, .3);
}
// 1번 매장 파라솔 (탁자 위)
export function drawParasol(g, c = '#4f9dd9') { const n = 6, w = 58, q = w / n, P = [[R(-1.8, -84, 3.6, 62, 1), '#8a5a30'], [g2 => { g2.beginPath(); g2.moveTo(-w / 2, -80); g2.quadraticCurveTo(-w / 2 + 4, -104, 0, -108); g2.quadraticCurveTo(w / 2 - 4, -104, w / 2, -80); for (let i = n; i > 0; i--) g2.arc(-w / 2 + (i - .5) * q, -80, q / 2, 0, Math.PI); g2.closePath(); }, '#fff8ea'], [E(0, -109, 3), c]]; for (let i = 0; i < n; i += 2) P.push([g2 => { g2.beginPath(); g2.moveTo(-w / 2 + i * q, -80); g2.quadraticCurveTo(-w / 2 + (i + .3) * q * 1, -100, 0, -108); g2.quadraticCurveTo(-w / 2 + (i + 1) * q, -100, -w / 2 + (i + 1) * q, -80); g2.arc(-w / 2 + (i + .5) * q, -80, q / 2, 0, Math.PI); g2.closePath(); }, c, 1]); ink(g, P); }
// 깜짝 선물 상자
export function drawGift(g) { ink(g, [[R(-13, -20, 26, 19, 2.5), '#ff7d9c'], [R(-15, -25, 30, 7, 2), '#ff9db8'], [R(-3, -25, 6, 24, 0), '#ffe27a', 1], [E(-6, -29, 6, 4, .4), '#ffe27a'], [E(6, -29, 6, 4, -.4), '#ffe27a'], [E(0, -27, 2.6), '#ffc93c']], 1.5); }
// 가끔 놀러 오는 고양이 (누르면 좋아함)
export function drawCat(g, sit, w) { const c = '#f0a04b', d = '#d9812c', L = sit ? 0 : Math.sin(w * 16) * 2.4; ink(g, [[g2 => { g2.beginPath(); g2.ellipse(-12, sit ? -5 : -14, 3, 8, sit ? 1.2 : -.5, 0, Math.PI * 2); }, d], ...(sit ? [] : [[R(-9 + L, -6, 4, 6, 1.5), d], [R(4 - L, -6, 4, 6, 1.5), d]]), [E(0, sit ? -7 : -9, sit ? 8 : 11, sit ? 7.6 : 6), c], [PG([1, -17], [2, -25], [7, -20]), c], [PG([15, -17], [14, -25], [9, -20]), c], [E(8, -15, 8, 7), c], [E(9, -12.4, 4, 2.8), '#fff3dc', 1], [E(5.4, -16, 1.2, 1.6), INK, 1], [E(11.6, -16, 1.2, 1.6), INK, 1], [E(8.8, -13.6, 1.2, .9), '#e5687c', 1], [R(-4, sit ? -13 : -14.4, 2, 5, 1), d, 1], [R(0, sit ? -13.6 : -14.8, 2, 5, 1), d, 1]], 1.4); }
