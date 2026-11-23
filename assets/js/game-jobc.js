// 전직의 숲 — 전직 센터가 있는 작은 지도 (2026-11-23). 타운 벌목소 위쪽 길 끝(북쪽)으로 올라가면 들어옴. 화면(game.html)이 씀
// 둘레를 나무로 빽빽이 둘러서 못 나감 (남쪽 가운데 입구만 열림 → 입구로 내려가면 타운으로). 바닥 종류 번호는 game-map.js와 같음
import { G, PATH, STONE, FOREST, noise2 } from './game-map.js';
const T = 32;
export const CW = 28, CH = 22;
export const JOBC_NAME = '전직의 숲';
const tiles = new Uint8Array(CW * CH), solid = new Uint8Array(CW * CH);
export const cTileAt = (x, y) => (x < 0 || y < 0 || x >= CW || y >= CH ? FOREST : tiles[y * CW + x]);
export const cSolid = (x, y) => x < 0 || y < 0 || x >= CW || y >= CH || solid[y * CW + x] === 1;
const set = (x, y, v) => { if (x >= 0 && y >= 0 && x < CW && y < CH) tiles[y * CW + x] = v; };
const block = (x, y) => { if (x >= 0 && y >= 0 && x < CW && y < CH) solid[y * CW + x] = 1; };
function rng(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const R = rng(20261123);

// 전직 센터 (가운데 위쪽). 그림 b-jobc (사용자 그림 건물_전직 센터.png)
export const JOBC = { id: 'jobc', name: '전직 센터', icon: '🎖️', x: 8, y: 6, w: 12, h: 4, soon: 1 };   // 2026-11-23 사용자: 건물 크게 (10 → 12칸, 한 줄 아래로)
JOBC.door = { x: JOBC.x + Math.floor(JOBC.w / 2), y: JOBC.y + JOBC.h };
export const CGATE_X = 14;            // 남쪽 입구 가운데 (칸)
const ring = (x, y) => Math.min(x, y, CW - 1 - x, CH - 1 - y) + 1.1 * (noise2(x / 3, y / 3, 81) - .5);   // 둘레까지 거리 (울퉁불퉁)
const gap = (x, y) => y > CH - 6 && Math.abs(x + .5 - CGATE_X) < 1.6;   // 입구 길

// 1) 바닥: 둘레는 숲 땅, 가운데는 풀밭, 센터 앞은 돌 마당, 입구에서 센터까지 길
for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) if (ring(x, y) < 3.2 && !gap(x, y)) set(x, y, FOREST);
for (let y = JOBC.y + JOBC.h - 1; y <= JOBC.y + JOBC.h + 3; y++) for (let x = JOBC.x - 1; x <= JOBC.x + JOBC.w; x++) if (((x + .5 - (JOBC.x + JOBC.w / 2)) / 6.4) ** 2 + ((y + .5 - (JOBC.y + JOBC.h + 1)) / 2.6) ** 2 < 1) set(x, y, STONE);
for (let y = JOBC.y + JOBC.h + 3; y < CH; y++) for (let x = CGATE_X - 2; x <= CGATE_X + 1; x++) if (Math.abs(x + .5 - CGATE_X - .25 * Math.sin(y * .9)) < 1.25 && cTileAt(x, y) !== STONE) set(x, y, PATH);
for (let y = JOBC.y; y < JOBC.y + JOBC.h; y++) for (let x = JOBC.x; x < JOBC.x + JOBC.w; x++) block(x, y);

// 2) 나무 (꾸밈, 못 캠). 둘레 2칸 안쪽은 모든 칸을 막아서 못 나감 (입구 빼고), 그 칸들에 나무를 빽빽이. 안쪽은 드문드문
export const CTREES = [];
const near = (x, y, d) => CTREES.some(p => Math.abs(p.x - x) < d && Math.abs(p.y - y) < d);
const KINDS = ['pine', 'round', 'maple', 'birch', 'pine', 'round'];
for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
  const e = Math.min(x, y, CW - 1 - x, CH - 1 - y), r = ring(x, y);
  if (gap(x, y) || (y > CH - 7 && Math.abs(x + .5 - CGATE_X) < 2.6 && e >= 1)) continue;   // 입구 길과 그 옆은 비움 (맨 가장자리 줄은 빼고)
  if (e < 2) block(x, y);
  const v = cTileAt(x, y); if (v === STONE || v === PATH || cSolid(x, y) && e >= 2) continue;
  const p = e < 2 ? 1 : r < 3.2 ? .55 : .03;
  if (R() >= p || near(x, y, e < 2 ? 1 : 1.6)) continue;
  if (x >= JOBC.x - 1 && x <= JOBC.x + JOBC.w && y >= JOBC.y - 2 && y <= JOBC.y + JOBC.h + 3) continue;   // 센터 둘레는 비움
  CTREES.push({ i: CTREES.length, x, y, k: KINDS[(x * 7 + y * 13) % KINDS.length], s: .9 + R() * .35 }); block(x, y);
}
// 입구 양옆 맨 끝 줄은 막음 (입구 3칸만 열림)
for (let x = 0; x < CW; x++) if (!gap(x, CH - 1)) block(x, CH - 1);

// 바닥 부드러운 경계 (game-dong.js dSoft와 같은 방식)
const sm = f => f * f * (3 - 2 * f);
const memOf = { [PATH]: v => v === PATH || v === STONE, [FOREST]: v => v === FOREST, [STONE]: v => v === STONE };
const NOISE = { [PATH]: .1, [FOREST]: .22, [STONE]: .06 };
export function cSoft(t, fx, fy) {
  const m = memOf[t] || (() => false), x = fx - .5, y = fy - .5, i = Math.floor(x), j = Math.floor(y), u = sm(x - i), v = sm(y - j);
  const a = (X, Y) => (m(cTileAt(Math.min(CW - 1, Math.max(0, X)), Math.min(CH - 1, Math.max(0, Y)))) ? 1 : 0);
  return (a(i, j) * (1 - u) + a(i + 1, j) * u) * (1 - v) + (a(i, j + 1) * (1 - u) + a(i + 1, j + 1) * u) * v + (NOISE[t] || 0) * noise2(fx * .9, fy * .9, 40 + t);
}
// 들어왔을 때 서는 자리 (입구 조금 위, 픽셀) · 이 줄보다 아래로 내려가면 타운으로
export const CSPAWN = { x: CGATE_X * T, y: (CH - 2.4) * T };
export const CEXIT_Y = (CH - .55) * T;
