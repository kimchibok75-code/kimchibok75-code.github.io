// 👻 미로 기본 테마 그림 (2026-12-28 사용자: 골렘 → 유령, 바닥 · 벽 잘 구분되게). 크리스마스 테마(산타 공장 · 루돌프)는 game.html mzTilesX · mzRudolf
const MZA = {}, MZT = 48;
export function mazeTiles() {
  if (MZA.f) return MZA; const T = MZT, Q = 3, mk = f => { const c = document.createElement('canvas'); c.width = c.height = T * Q; const g = c.getContext('2d'); g.scale(Q, Q); f(g); return c; };
  const sr = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }, box = (g, x, y, w, h, r, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.fill(); };
  // 바닥: 밝은 모래빛 판돌
  const ST = [[[1, 1, 46, 22], [1, 25, 22, 22], [25, 25, 22, 22]], [[1, 1, 22, 22], [25, 1, 22, 22], [1, 25, 46, 22]], [[1, 1, 30, 46], [33, 1, 14, 22], [33, 25, 14, 22]], [[1, 1, 14, 30], [17, 1, 30, 30], [1, 33, 46, 14]]];
  MZA.f = [0, 1, 2, 3, 4, 5, 6].map(v => mk(g => { g.fillStyle = '#7d6a4b'; g.fillRect(0, 0, T, T); ST[v % 4].forEach(([x, y, w, h], i) => { const L = 60 + sr(v * 9 + i) * 6; box(g, x, y, w, h, 3, `hsl(39 36% ${L - 9}%)`); box(g, x, y, w, h - 1.6, 3, `hsl(40 40% ${L}%)`); g.fillStyle = 'rgba(255,248,225,.22)'; g.fillRect(x + 3, y + 1, w - 6, 1.3); for (let k = 0; k < 3; k++) { g.fillStyle = 'rgba(96,74,44,.22)'; g.beginPath(); g.arc(x + 4 + sr(v * 31 + i * 7 + k) * (w - 8), y + 4 + sr(v * 17 + i * 5 + k * 3) * (h - 8), .7 + sr(k + i) * .7, 0, 7); g.fill(); } });
    if (v === 4) { g.strokeStyle = 'rgba(80,60,34,.6)'; g.lineWidth = 1.5; g.lineJoin = 'round'; g.beginPath(); g.moveTo(9, 6); g.lineTo(17, 15); g.lineTo(14, 24); g.lineTo(26, 31); g.moveTo(17, 15); g.lineTo(27, 12); g.stroke(); }
    if (v === 5) { for (const [x, y, r] of [[8, 40, 6], [14, 43, 4.4], [5, 34, 3.4], [41, 8, 3.6]]) { g.fillStyle = 'rgba(110,146,72,.75)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.fillStyle = 'rgba(158,192,104,.8)'; for (const [x, y, r] of [[7, 38, 2.4], [13, 42, 1.6], [40, 7, 1.3]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
    if (v === 6) { g.lineCap = 'round'; const bone = (a, b, c, d) => { for (const [w, q] of [[6, '#6a5636'], [3.6, '#f3ead2']]) { g.strokeStyle = q; g.lineWidth = w; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); g.fillStyle = q; for (const [x, y] of [[a - 1.6, b - 1.4], [a - 1, b + 2], [c + 1.4, d - 1.8], [c + 1.4, d + 1.6]]) { g.beginPath(); g.arc(x, y, w * .52, 0, 7); g.fill(); } } }; bone(13, 33, 26, 38); bone(30, 30, 37, 39); } }));
  // 벽 윗면: 짙은 남색
  MZA.wt = [0, 1].map(v => mk(g => { g.fillStyle = '#2b3154'; g.fillRect(0, 0, T, T); [[1, 1, 22, 22], [25, 1, 22, 22], [1, 25, 22, 22], [25, 25, 22, 22]].forEach(([x, y, w, h], i) => { const L = 33 + sr(v * 13 + i) * 4; box(g, x, y, w, h, 4, `hsl(230 32% ${L}%)`); g.fillStyle = 'rgba(190,205,255,.09)'; g.fillRect(x + 4, y + 1.4, w - 8, 1.4); }); if (v) { g.strokeStyle = 'rgba(10,12,28,.6)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(30, 5); g.lineTo(35, 12); g.lineTo(32, 19); g.moveTo(35, 12); g.lineTo(41, 14); g.stroke(); } }));
  // 벽 앞면: 위 = 밝은 갓돌 테두리, 아래 = 푸른 벽돌
  MZA.wf = [0, 1, 2, 3, 4].map(v => mk(g => { const y0 = 13; g.fillStyle = '#1d2240'; g.fillRect(0, 0, T, T); for (let r = 0; r < 3; r++) for (let c = -1; c < 3; c++) { const x = c * 24 + (r % 2 ? 12 : 0) + 1, y = y0 + 2 + r * 11, L = 41 + sr(v * 7 + r * 3 + c) * 6; box(g, x, y, 22, 9.6, 2, `hsl(226 28% ${L - 9}%)`); box(g, x, y, 22, 8, 2, `hsl(226 30% ${L}%)`); }
    const sh = g.createLinearGradient(0, y0, 0, y0 + 10); sh.addColorStop(0, 'rgba(8,10,26,.6)'); sh.addColorStop(1, 'rgba(8,10,26,0)'); g.fillStyle = sh; g.fillRect(0, y0, T, 10); g.fillStyle = 'rgba(8,10,26,.55)'; g.fillRect(0, T - 3, T, 3);
    g.fillStyle = '#12152c'; g.fillRect(0, 0, T, y0 + 1.6); for (const [x, w] of [[0, 23.4], [24.6, 23.4]]) { box(g, x, 1, w, y0 - 1, 2.4, '#7f8bbd'); box(g, x, 1, w, y0 - 4, 2.4, '#a7b3de'); }
    if (v === 2) { g.fillStyle = '#0d0f20'; g.beginPath(); g.moveTo(15, T - 4); g.lineTo(15, 28); g.arc(24, 28, 9, Math.PI, 0); g.lineTo(33, T - 4); g.fill(); g.strokeStyle = '#5a6490'; g.lineWidth = 2.6; for (const x of [19.5, 24, 28.5]) { g.beginPath(); g.moveTo(x, 20); g.lineTo(x, T - 4); g.stroke(); } }
    if (v === 3) { g.fillStyle = '#3d0f1e'; g.beginPath(); g.moveTo(14, 12); g.lineTo(34, 12); g.lineTo(34, 42); g.lineTo(24, 36); g.lineTo(14, 42); g.fill(); g.fillStyle = '#a32a3f'; g.beginPath(); g.moveTo(15.6, 12); g.lineTo(32.4, 12); g.lineTo(32.4, 39); g.lineTo(24, 34); g.lineTo(15.6, 39); g.fill(); g.fillStyle = '#ffcf6b'; g.beginPath(); g.moveTo(17.5, 17); g.lineTo(20, 24); g.lineTo(24, 21.5); g.lineTo(28, 24); g.lineTo(30.5, 17); g.lineTo(28.5, 29); g.lineTo(24, 32); g.lineTo(19.5, 29); g.fill(); g.fillStyle = '#6d1628'; for (const x of [21.6, 26.4]) { g.beginPath(); g.arc(x, 26.4, 1.3, 0, 7); g.fill(); } } }));
  return MZA;
}
// 벽 둘레: 바닥과 맞닿은 곳은 진한 선 + 밝은 모서리, 벽 아래 바닥엔 그림자
export function mazeEdge(c, M, x, y) {
  const T = MZT, X = x * T, Y = y * T, fl = (a, b) => a >= 0 && b >= 0 && a < M.w && b < M.h && !M.g[b * M.w + a];
  if (M.g[y * M.w + x]) {
    const L = fl(x - 1, y), R = fl(x + 1, y), U = fl(x, y - 1), fr = fl(x, y + 1), h = T + .5;
    c.fillStyle = '#a7b3de'; if (L) c.fillRect(X + 2.5, Y, 4, fr ? 12 : h); if (R) c.fillRect(X + T - 6.5, Y, 4, fr ? 12 : h); if (U) c.fillRect(X + (L ? 2.5 : 0), Y + 2.5, T - (L ? 2.5 : 0) - (R ? 2.5 : 0) + .5, 4);
    c.fillStyle = '#0c0e1f'; if (L) c.fillRect(X, Y, 2.8, h); if (R) c.fillRect(X + T - 2.8, Y, 2.8, h); if (U) c.fillRect(X, Y, h, 2.8); if (fr) c.fillRect(X, Y + T - 2.4, h, 2.8);
  } else { const U = !fl(x, y - 1), L = !fl(x - 1, y); if (U) { c.fillStyle = 'rgba(40,24,10,.38)'; c.fillRect(X, Y, T + .5, 7); c.fillStyle = 'rgba(40,24,10,.2)'; c.fillRect(X, Y + 7, T + .5, 7); } if (L) { c.fillStyle = 'rgba(40,24,10,.22)'; c.fillRect(X, Y + (U ? 14 : 0), 6, T + .5 - (U ? 14 : 0)); } }
}
// 벽 횃불
export function mazeTorch(c, X, Y, now, k) {
  const x = X + 24, y = Y + 27, f = Math.sin(now / 90 + k * 3) * 1.4, q = c.createRadialGradient(x, y - 6, 2, x, y - 6, 34); q.addColorStop(0, 'rgba(255,190,80,.5)'); q.addColorStop(1, 'rgba(255,140,40,0)'); c.fillStyle = q; c.fillRect(x - 34, y - 40, 68, 68);
  c.fillStyle = '#12152c'; c.fillRect(x - 3.4, y - 2, 6.8, 15); c.fillRect(x - 6, y - 4, 12, 5); c.fillStyle = '#8a5a30'; c.fillRect(x - 2, y - 1, 4, 12.6); c.fillStyle = '#c9a24a'; c.fillRect(x - 4.8, y - 3, 9.6, 2.8);
  for (const [r, col, h] of [[6.6, '#5a1408', 19], [5.2, '#ff6a1f', 16], [3.2, '#ffc63d', 10], [1.6, '#fff3c0', 5]]) { c.fillStyle = col; c.beginPath(); c.moveTo(x - r, y - 5); c.quadraticCurveTo(x - r, y - 5 - h * .5, x + f * (h / 16), y - 5 - h); c.quadraticCurveTo(x + r, y - 5 - h * .5, x + r, y - 5); c.quadraticCurveTo(x, y - 1.6, x - r, y - 5); c.fill(); }
}

// ── 유령 ── 하얀 몸에 루돌프(game.html mzRudolf)와 같은 눈만. 입 · 손 · 장식 없음 (2026-12-28 사용자: 골렘 → 가고일 여러 번 그려 봤지만 유령으로)
export function mazeGhost(c, g, now, hat) {
  const t = now / 1000 + g.seed, d = g.dir || 1, hov = 5 + Math.sin(t * 3.4) * 3, jx = Math.sin(t * 47) * .7, jy = Math.cos(t * 39) * .5, ink = '#1d1a26', e = .65 + Math.sin(t * 8) * .35, w = k => Math.sin(t * 7 + k) * 2.2;
  c.fillStyle = `rgba(0,0,0,${.4 - hov * .012})`; c.beginPath(); c.ellipse(g.x, g.y + 14, 25 - hov * .5, 7.4 - hov * .15, 0, 0, 7); c.fill();
  c.save(); c.translate(g.x + jx, g.y - 11 - hov + jy); c.scale(1.18 * d, 1.18); c.lineCap = 'round'; c.lineJoin = 'round';
  // 몸: 오른쪽 앞으로 기울고 옷자락은 왼쪽 뒤로 흩날림
  const B = () => { c.beginPath(); c.moveTo(-26 + w(3) * .8, 17 + w(3) * .6); c.quadraticCurveTo(-13, 9, -13.4, -10); c.bezierCurveTo(-13.4, -25, -5, -32, 5.6, -32); c.bezierCurveTo(17, -32, 24.6, -24, 24.6, -10); c.quadraticCurveTo(24.8, 5, 20.6 + w(0) * .5, 17 + w(0));
    c.quadraticCurveTo(15.6, 9.6 + w(.6) * .5, 10.4 + w(1) * .5, 18.6 + w(1)); c.quadraticCurveTo(5, 10.4 + w(1.6) * .5, -1 + w(2) * .5, 19.4 + w(2)); c.quadraticCurveTo(-6, 11.4 + w(2.6) * .5, -12 + w(2.6) * .5, 19.6 + w(2.6)); c.quadraticCurveTo(-17, 13.4, -26 + w(3) * .8, 17 + w(3) * .6); c.closePath(); };
  B(); c.strokeStyle = c.fillStyle = ink; c.lineWidth = 4.8; c.stroke(); c.fill(); c.save(); B(); c.clip();
  c.fillStyle = '#c3c8e6'; c.fillRect(-40, -40, 80, 70); c.fillStyle = '#f3f4fd'; c.beginPath(); c.ellipse(8.4, -9, 20, 24, .1, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-.6, -25, 6, 2.9, -.5, 0, 7); c.fill();
  const E = [[4, -12.6, 4.9], [17.4, -13, 4.4]];
  for (const [x, y] of E) { const q = c.createRadialGradient(x, y, 3.5, x, y, 11.5); q.addColorStop(0, `rgba(255,40,30,${.6 + e * .4})`); q.addColorStop(.45, `rgba(255,40,30,${.15 + e * .2})`); q.addColorStop(1, 'rgba(255,30,20,0)'); c.fillStyle = q; c.fillRect(x - 13, y - 13, 26, 26); } c.restore();
  const el = (x, y, a, b, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); };
  for (const [x, y, a] of E) { el(x, y, a, 6.2, '#0d0608'); el(x + .5, y + .5, a * .45, 2.9, `rgba(255,${50 + 40 * e | 0},45,${.6 + e * .4})`); el(x - 1.5, y - 2.4, 1.05, 1.3, 'rgba(255,255,255,.88)'); }
  c.translate(5.6, -34); hat?.(); c.restore();
}
