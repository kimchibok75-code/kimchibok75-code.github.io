// 2026-12-07 사용자가 준 밭 맵 (chibok-farm.js, Canvas 2D)을 「따듯한 햇살이 비추는 밭」 구역 바닥으로 옮김
//   - 논리 해상도 1040×737 그대로 (FARM_LW × FARM_LH), 구역 월드 픽셀 = 논리 × FARM_K
//   - 풀 색은 마을 풀밭(#8fcb70 + 같은 얼룩 · 풀잎 색)에 맞춤, 나무는 이 판에 안 그림 (마을 나무 그림을 화면에서 따로 세움: FARM_TREES)
//   - 작물 · 캐릭터 · 하이라이트는 게임이 위에 그림 (판은 한 번만 그림)
export const FARM_LW = 1040, FARM_LH = 737;
export const FARM_F = { x: 192, y: 113, w: 660, h: 505 }, FARM_GRID = { x: 228, y: 145, w: 588, h: 430 }, FARM_CW = 147, FARM_RH = 114, FARM_BH = 79;
// 0~15번 재배 칸 (논리 좌표): 이랑 4줄 × 칸 4개
export const farmCell = i => (Number.isInteger(i) && i >= 0 && i < 16 ? { x: FARM_GRID.x + i % 4 * FARM_CW, y: FARM_GRID.y + Math.floor(i / 4) * FARM_RH, w: FARM_CW, h: FARM_BH } : null);
export const farmCellAt = (x, y) => { const col = Math.floor((x - FARM_GRID.x) / FARM_CW), row = Math.floor((y - FARM_GRID.y) / FARM_RH); if (col < 0 || col > 3 || row < 0 || row > 3 || y - FARM_GRID.y - row * FARM_RH >= FARM_BH) return -1; return row * 4 + col; };
// 바깥 나무 자리 (논리 좌표, 원본 그대로) · 크기
export const FARM_TREES = [[65, 98, .92], [150, 65, .82], [306, 66, .76], [457, 50, .82], [643, 62, .87], [799, 58, .79], [973, 104, 1.03], [1028, 310, .83], [1000, 445, .72], [1001, 650, .93], [900, 732, .91], [737, 730, .77], [525, 751, .92], [322, 735, 1.01], [151, 735, .95], [28, 674, .92], [65, 545, .72], [19, 190, .75]];
export const FARM_SCARECROW = [921, 224], FARM_CRATES = [[937, 504], [972, 517]];
const TAU = Math.PI * 2;
const rng = seed => () => { seed = (Math.imul(1664525, seed) + 1013904223) >>> 0; return seed / 4294967296; };
const ellipse = (c, x, y, rx, ry, color, rot = 0) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const round = (c, x, y, w, h, r, color) => { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const shape = (c, color, fn) => { c.fillStyle = color; c.beginPath(); fn(c); c.closePath(); c.fill(); };
const line = (c, color, w, fn) => { c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); fn(c); c.stroke(); };
const tuft = (c, x, y, s, col) => { c.save(); c.translate(x, y); c.scale(s, s); shape(c, col, p => { p.moveTo(0, 0); p.quadraticCurveTo(-9, -4, -8, -10); p.quadraticCurveTo(-2, -10, 0, -3); p.quadraticCurveTo(-1, -10, 3, -13); p.quadraticCurveTo(6, -8, 3, -2); p.quadraticCurveTo(8, -9, 11, -7); p.quadraticCurveTo(10, -1, 0, 0); }); c.restore(); };
const flower = (c, x, y, s, col) => { c.save(); c.translate(x, y); c.scale(s, s); ellipse(c, -3, 2, 4, 2, '#5f9a45', -.6); ellipse(c, 3, 3, 4, 2, '#5f9a45', .5); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; ellipse(c, Math.cos(a) * 3.5, Math.sin(a) * 3.5 - 4, 3, 3, col); } ellipse(c, 0, -4, 2.4, 2.4, '#e7b650'); c.restore(); };
function fence(c, x1, y1, x2, y2, step = 34) {
  const dx = x2 - x1, dy = y2 - y1, n = Math.max(1, Math.round(Math.hypot(dx, dy) / step));
  for (let k = 0; k < 2; k++) { const yy = -7 + k * 9; line(c, '#9a6a42', 7, p => { p.moveTo(x1, y1 + yy); p.lineTo(x2, y2 + yy); }); line(c, '#d9ad6e', 4, p => { p.moveTo(x1, y1 + yy - 1); p.lineTo(x2, y2 + yy - 1); }); }
  for (let i = 0; i <= n; i++) { const x = x1 + dx * i / n, y = y1 + dy * i / n; round(c, x - 5, y - 15, 10, 29, 3, '#a87343'); round(c, x - 3, y - 14, 5, 24, 2, '#d6a566'); ellipse(c, x, y - 14, 5, 3, '#edc589'); }
}
export function farmScarecrow(c, x, y) {
  ellipse(c, x, y + 37, 24, 7, 'rgba(40,90,30,.28)'); round(c, x - 4, y - 5, 8, 43, 2, '#9a6945'); line(c, '#a97445', 8, p => { p.moveTo(x - 36, y - 5); p.lineTo(x + 36, y - 5); });
  shape(c, '#577e9f', p => { p.moveTo(x - 19, y - 10); p.lineTo(x + 19, y - 10); p.lineTo(x + 16, y + 23); p.quadraticCurveTo(x, y + 29, x - 16, y + 23); });
  round(c, x - 26, y - 10, 12, 12, 3, '#7195ad'); round(c, x + 14, y - 10, 12, 12, 3, '#7195ad'); ellipse(c, x, y - 22, 14, 14, '#e2c18c');
  ellipse(c, x - 4, y - 22, 1.7, 2, '#614b36'); ellipse(c, x + 4, y - 22, 1.7, 2, '#614b36'); ellipse(c, x, y - 35, 24, 7, '#a67b42'); ellipse(c, x, y - 37, 15, 12, '#e7bd66'); ellipse(c, x, y - 34, 24, 5, '#e4b75d');
}
export function farmCrate(c, x, y) { ellipse(c, x + 3, y + 19, 26, 7, 'rgba(40,90,30,.28)'); round(c, x - 23, y - 11, 46, 31, 4, '#9f7048'); round(c, x - 21, y - 14, 42, 14, 4, '#d0a66a'); round(c, x - 19, y - 10, 38, 8, 2, '#775237'); for (let i = 0; i < 3; i++) round(c, x - 21, y + 2 + i * 5, 42, 3, 1, '#c2945b'); for (const v of [-18, 14]) round(c, x + v, y - 2, 5, 20, 1, '#dfb57a'); }
// 바닥 판 (논리 해상도 × q): 풀밭(마을 색) · 들어오는 흙길 · 흙 바닥 · 이랑 4줄 · 울타리 · 꽃
export function makeFarmBase(q = 2) {
  const b = document.createElement('canvas'); b.width = Math.round(FARM_LW * q); b.height = Math.round(FARM_LH * q); const c = b.getContext('2d'); c.scale(q, q);
  const W = FARM_LW, H = FARM_LH, F = FARM_F, G = FARM_GRID, rand = rng(4731);
  c.fillStyle = '#8fcb70'; c.fillRect(0, 0, W, H);   // 마을 풀밭과 같은 바탕
  for (let i = 0; i < 60; i++) { c.globalAlpha = .12 + rand() * .14; ellipse(c, rand() * W, rand() * H, 60 + rand() * 120, 30 + rand() * 70, ['#a7db86', '#7fbd62', '#9ad37b', '#86c468'][i % 4], rand() * 3); }
  for (let i = 0; i < 200; i++) { c.globalAlpha = .15 + rand() * .2; ellipse(c, rand() * W, rand() * H, 8 + rand() * 22, 4 + rand() * 12, ['#a2d982', '#84c266', '#97d079', '#8cc86d', '#aadd8b'][i % 5], rand() * 3); }
  c.globalAlpha = 1;
  // 왼쪽 들어오는 흙길
  shape(c, '#c7ad77', p => { p.moveTo(0, 329); p.bezierCurveTo(61, 324, 110, 338, 192, 331); p.lineTo(241, 333); p.lineTo(241, 377); p.bezierCurveTo(130, 379, 71, 388, 0, 383); });
  shape(c, '#d6bc89', p => { p.moveTo(0, 337); p.bezierCurveTo(71, 332, 120, 345, 232, 340); p.lineTo(232, 370); p.bezierCurveTo(130, 372, 80, 380, 0, 375); });
  // 밭: 흙 바닥 하나 + 이어진 이랑 4줄
  round(c, F.x - 8, F.y - 8, F.w + 16, F.h + 16, 28, '#7fab55'); round(c, F.x, F.y, F.w, F.h, 24, '#b38a59'); round(c, F.x + 8, F.y + 8, F.w - 16, F.h - 16, 20, '#c69b68');
  for (let i = 0; i < 510; i++) { const x = F.x + 16 + rand() * (F.w - 32), y = F.y + 16 + rand() * (F.h - 32); ellipse(c, x, y, 1 + rand() * 2.7, .7 + rand() * 1.4, i % 3 === 0 ? '#d1aa78' : '#b88d5e', rand()); }
  for (let r = 0; r < 4; r++) {
    const y = G.y + r * FARM_RH, x = G.x - 9, w = G.w + 18;
    round(c, x, y + 8, w, FARM_BH + 1, 19, '#a77a4d'); round(c, x, y, w, FARM_BH, 18, '#90613f'); round(c, x + 3, y + 2, w - 6, FARM_BH - 8, 17, '#a7734a');
    for (let k = 0; k < 3; k++) { const yy = y + 12 + k * 20; shape(c, k === 1 ? '#875739' : '#93613f', p => { p.moveTo(x + 17, yy); p.bezierCurveTo(x + w * .26, yy - 3, x + w * .73, yy + 3, x + w - 17, yy); p.quadraticCurveTo(x + w - 9, yy + 4, x + w - 17, yy + 7); p.bezierCurveTo(x + w * .74, yy + 10, x + w * .23, yy + 3, x + 17, yy + 7); p.quadraticCurveTo(x + 9, yy + 3, x + 17, yy); }); }
    for (let k = 0; k < 95; k++) { const xx = x + 15 + rand() * (w - 30), yy = y + 5 + rand() * (FARM_BH - 13); ellipse(c, xx, yy, 1 + rand() * 2.4, .5 + rand(), k % 3 === 0 ? '#b78356' : '#996744'); }
  }
  shape(c, '#c69b68', p => { p.moveTo(184, 339); p.lineTo(219, 339); p.lineTo(219, 372); p.lineTo(184, 374); });   // 길 → 가운데 통로
  for (let i = 0; i < 650; i++) { const x = rand() * W, y = rand() * H; if (x > F.x - 19 && x < F.x + F.w + 19 && y > F.y - 19 && y < F.y + F.h + 19) continue; if (x < 215 && y > 321 && y < 420) continue; tuft(c, x, y, .36 + rand() * .55, ['#7fbd62', '#73b158', '#a7db86'][i % 3]); }
  for (const g of [[116, 112], [904, 95], [925, 375], [109, 530], [831, 670], [356, 660], [64, 252], [956, 585]]) for (let i = 0; i < 5; i++) flower(c, g[0] + rand() * 35 - 17, g[1] + rand() * 26 - 13, .6 + rand() * .5, g[0] % 2 ? '#f3df9d' : (i % 2 ? '#e6a7ae' : '#f4eed2'));
  farmScarecrow(c, ...FARM_SCARECROW); for (const v of FARM_CRATES) farmCrate(c, ...v);
  fence(c, 177, 101, 867, 101); fence(c, 177, 101, 177, 322); fence(c, 177, 388, 177, 630); fence(c, 867, 101, 867, 630); fence(c, 177, 630, 867, 630);   // 왼쪽은 길로 열림
  return b;
}
