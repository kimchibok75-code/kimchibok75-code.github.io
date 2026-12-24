// 치복 온라인 🌀 미로 (가칭) — 2026-12-22 사용자 기획. 화면(game.html) · 서버(game-worker/src/maze.js)가 같이 씀
// - 관리자가 열면 누구나 참가 (2026-12-24, 여는 것은 관리자만). 모집이 끝나면 아주 큰 미로에 다 같이 들어감 (가운데 시작)
// - 2026-12-22 사용자: 맵 크기 3단계(5명 · 10명 · 15명 기준, mzSize) · 보물 상자 = 참가 인원 × 3 · 탈출구는 처음엔 없고 5분이 지나거나 상자를 절반 넘게 열면 맵 아무 데나 생김 → 생기는 순간 모두에게 방향 화살표 (2026-12-24 사용자)
// - 2026-12-24 사용자: 점프 (쿨타임 10초, 벽 한 겹을 넘을 수 있음. 떠 있는 동안은 골렘에게도 안 닿음) · 크리스마스(12/25~27)엔 산타 공장 테마 + 광기의 루돌프 (화면만 다름, 규칙은 같음)
// - 보물 상자 = 참가 인원 × MAZE.chestK. 하나 열 때마다 미로를 지키는 골렘이 하나 나와 가장 가까운 사람을 쫓음
// - 골렘 속도 = 사람 × MAZE.gk[탈출한 사람 수] (0.4 → 0.8). 닿으면 터짐 (방어막이 있으면 골렘이 사라지고 방어막도 없어짐)
// - 죽으면 그 자리에 가진 보상을 모두 떨어뜨림 → 지나가는 사람이 다 주움. 탈출구로 나가면 가진 보상을 그대로 받음
// - 이벤트 코인: 죽거나 못 나가면 10개, 탈출하면 10 + 보상 하나마다 5 + 없앤 골렘마다 20
// 2026-12-24 사용자: 말할 때까지 크리스마스 테마(산타 공장 · 루돌프) 계속. 끌 때 MAZE_XMAS = false → 이벤트 기간(12/25~27)에만
export const MAZE_XMAS = true;
export const MAZE = {
  cells: 40, T: 48, chestK: 3, exitSec: 300, exitHalf: .5, botN: 9, cd: 5, time: 720, outro: 4, cap: 40,
  sp: 190,                      // 사람 걷기 (px/초, 능력치 상관없이 모두 같음)
  gk: [.4, .5, .6, .7, .8],     // 탈출한 사람 수 → 골렘 속도 배율
  ramp: { at: 300, to: 720, add: .5, max: .95 },   // 2026-12-24 사용자: 출발 5분 뒤부터 점점 빨라짐 (끝날 때 +0.5, 사람의 0.95배까지)
  more: [240, 480],             // 2026-12-24 사용자: 출발 4분 · 8분 뒤 새 상자가 참가 인원 수만큼 더 (그만큼 추격자도 늘어 위험해짐). 8분 뒤 상자를 먹을 시간이 있게 전체 시간 8 → 12분
  hint: 30,                     // 2026-12-24 사용자: 출발 5분 뒤부터 이 초마다 남은 상자 하나의 위치가 모두에게 드러남
  gEvery: 2,                    // 상자 이 개수마다 골렘 하나
  pr: 12, gR: 28, chestR: 46, pileR: 40, exitR: 30,   // 몸 반지름 · 골렘에 닿는 거리 · 상자 여는 거리 · 떨어진 보상 줍는 거리 · 탈출구
  light: 5,                     // 밝게 보이는 거리 (칸, 벽을 따라)
  jump: { cd: 10, dur: .65, sp: 1.2, h: 44 },   // 점프: 쿨타임(초) · 떠 있는 시간(초) · 공중 속도 배율 (약 148px = 벽 한 겹만) · 높이(px)
  gSpawn: 12,                   // 골렘은 살아 있는 사람에게서 이 칸보다 먼 곳에 나옴
  loops: .09,                   // 막다른 길을 줄이려고 더 뚫는 벽 비율 (골렘을 따돌릴 길)
  coin: { base: 10, item: 5, golem: 20 },
};
// 보상 표 [무게(%), 종류, 최소, 최대] — 2026-12-24 사용자: 크리스마스 상자에 맞춰 풍족하게 (흔한 재료는 미로 고급 자원보다 싸서 뺌, 재료 · 파편은 크리스마스 상자의 두 배: 잡히면 다 잃으니까)
// sh 방어막 · m 고급 자원(MAZE_MAT 중 하나) · lf/lc 전설 물고기/작물 바로(최상급 6종은 안 나옴) · t: 뽑기권(가방 → 소모품) · mat: 재료 · g: 나머지(크리스마스 상자와 같은 종류)
export const MAZE_LOOT = [[14, 'sh'], [18, 'm'], [8, 'mat:special_ingot', 10, 20], [5, 'mat:fine_ingot', 40, 60], [5, 'mat:cut_quartz', 60, 100], [8, 'g:bgc', 30, 60], [5, 'g:shard', 200000, 400000], [3, 'g:gdg', 1, 1], [3, 'g:ldg', 1, 1],
  [6, 't:lbox', 2, 2], [5, 't:pbox', 2, 2], [4, 'lf'], [4, 'lc'], [2.5, 't:lgfish'], [2.5, 't:lgcrop'], [2, 'g:rs2', 1, 1], [1, 'g:bgc', 150, 150], [1, 'g:x2e', 1, 1], [1, 'g:x2g', 1, 1],
  [.5, 'mat:special_ingot', 60, 60], [.4, 'g:rs3', 1, 1], [.4, 'mat:cut_diamond', 6, 6], [.3, 'g:gus', 1, 1], [.3, 'g:pgt', 1, 1], [.1, 'g:pst', 1, 1]];
// 2026-12-25 사용자: 미니 게임 센터에서 누구나 연 미로 = 순한 보상 (재료는 약 4분의 1, 위 표에 있는 것은 모두 나오되 귀한 것은 확률만 낮게). 관리자가 연 판 · 크리스마스 특별편성은 위 표 그대로
export const MAZE_LOOT_PUB = [[19, 'sh'], [22, 'm'], [12, 'mat:special_ingot', 2, 4], [12, 'mat:fine_ingot', 10, 15], [12, 'mat:cut_quartz', 15, 25], [11, 'g:bgc', 5, 10], [5, 'g:shard', 30000, 60000], [2, 't:lbox'], [1.5, 't:pbox'],
  [.5, 'g:gdg', 1, 1], [.5, 'g:ldg', 1, 1], [1, 'g:rs2', 1, 1], [.25, 't:lgfish'], [.25, 't:lgcrop'],
  [.25, 'lf'], [.25, 'lc'], [.1, 'g:bgc', 150, 150], [.1, 'g:x2e', 1, 1], [.1, 'g:x2g', 1, 1], [.05, 'mat:special_ingot', 60, 60], [.05, 'g:rs3', 1, 1], [.03, 'mat:cut_diamond', 6, 6], [.03, 'g:gus', 1, 1], [.03, 'g:pgt', 1, 1], [.01, 'g:pst', 1, 1]];
export const MAZE_PUB = { mat: .25, coin: { base: 2, item: 2, golem: 5 } };   // mat = 고급 자원 수량 배율
export const mzMatN = (id, pub) => (pub ? Math.max(1, Math.round(MAZE_MAT[id] * MAZE_PUB.mat)) : MAZE_MAT[id]);
export const MAZE_TK = { lbox: ['ev-lbox', '랜덤 전리품 상자 뽑기권', '룰렛을 돌려 전리품 한 종류를 10개 받아요'], pbox: ['ev-pbox', '랜덤 가공품 상자 뽑기권', '룰렛을 돌려 공방 · 세공소 가공품 한 종류를 받아요'], lgfish: ['ev-lgfish', '랜덤 전설 물고기 뽑기권', '룰렛을 돌려 전설 물고기 하나를 받아요'], lgcrop: ['ev-lgcrop', '랜덤 전설 작물 뽑기권', '룰렛을 돌려 전설 작물 하나를 받아요'] };
// 고급 자원 한 번 (한 묶음 약 180만~270만 골드어치)
export const MAZE_MAT = { diamond: 4, ruby: 30, sapphire: 30, emerald: 30, mithril: 30, gold_wood: 22, amethyst: 45, amber: 60, pearl: 200, gold_ore: 240, magic_wood: 300, quartz: 360, silver: 600 };

// 맵 크기 (칸 수): 5명까지 20 · 10명까지 30 · 그 위 40 (타일은 2배 + 1)
export const mzSize = n => ((n | 0) <= 5 ? 20 : (n | 0) <= 10 ? 30 : 40);
// 씨앗으로 같은 난수
export function mzRng(seed) { let s = (seed >>> 0) || 1; return () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296; }
// 미로: 칸(cell) C × C → 타일 (2C+1) × (2C+1). 0 = 길, 1 = 벽. 무작위 깊이 우선 + 벽 조금 더 뚫기. 시작 = 가운데, 탈출구 = 바깥 벽 한 곳
export function mazeMap(seed, C = MAZE.cells) {
  const R = mzRng(seed), w = C * 2 + 1, h = w, g = new Uint8Array(w * h).fill(1), at = (x, y) => y * w + x;
  const seen = new Uint8Array(C * C), st = [[C >> 1, C >> 1]]; seen[(C >> 1) * C + (C >> 1)] = 1; g[at((C >> 1) * 2 + 1, (C >> 1) * 2 + 1)] = 0;
  while (st.length) {
    const [cx, cy] = st[st.length - 1], nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => { const nx = cx + dx, ny = cy + dy; return nx >= 0 && ny >= 0 && nx < C && ny < C && !seen[ny * C + nx]; });
    if (!nb.length) { st.pop(); continue; }
    const [dx, dy] = nb[Math.floor(R() * nb.length)], nx = cx + dx, ny = cy + dy;
    seen[ny * C + nx] = 1; g[at(cx * 2 + 1 + dx, cy * 2 + 1 + dy)] = 0; g[at(nx * 2 + 1, ny * 2 + 1)] = 0; st.push([nx, ny]);
  }
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (g[at(x, y)] && (x + y) % 2 && R() < MAZE.loops) { const hz = x % 2 === 0; if (hz ? !g[at(x - 1, y)] && !g[at(x + 1, y)] : !g[at(x, y - 1)] && !g[at(x, y + 1)]) g[at(x, y)] = 0; }
  return { seed, C, w, h, g, start: { x: (C >> 1) * 2 + 1, y: (C >> 1) * 2 + 1 } };   // 탈출구는 나중에 생김 (mzExitSpot)
}
export const mzWall = (M, tx, ty) => tx < 0 || ty < 0 || tx >= M.w || ty >= M.h || M.g[ty * M.w + tx] === 1;
// 몸(반지름 r px)이 벽에 걸리는지
export function mzHit(M, x, y, r = MAZE.pr) { const T = MAZE.T; for (const [ox, oy] of [[-r, -r], [r, -r], [-r, r], [r, r]]) if (mzWall(M, Math.floor((x + ox) / T), Math.floor((y + oy) / T))) return true; return false; }
// 걷기 한 번 (2026-12-24 사용자: 벽을 밀면 부르르 떨리던 것 → 벽이면 딱 붙어서 멈춤, 모퉁이에 걸렸을 때만 길 가운데로 미끄러짐)
export function mzWalk(M, x, y, vx, vy, dt) {
  const T = MAZE.T, r = MAZE.pr, tx = Math.floor(x / T), ty = Math.floor(y / T), sx = Math.sign(vx), sy = Math.sign(vy), mv = Math.hypot(vx, vy) * dt, main = Math.abs(vx) >= Math.abs(vy), to = (a, b) => a + Math.sign(b - a) * Math.min(Math.abs(b - a), mv);
  if (sx && main && mzHit(M, x + vx * dt, y) && !mzWall(M, tx + sx, ty)) return [x, to(y, (ty + .5) * T)];
  if (sy && !main && mzHit(M, x, y + vy * dt) && !mzWall(M, tx, ty + sy)) return [to(x, (tx + .5) * T), y];
  if (sx) { if (!mzHit(M, x + vx * dt, y)) { if (!(!main && sy && mzHit(M, x + vx * dt, y + vy * dt) && !mzHit(M, x, y + vy * dt))) x += vx * dt; } else { const e = sx > 0 ? (tx + 1) * T - r - .01 : tx * T + r + .01; if ((e - x) * sx > 0 && (e - x) * sx <= mv + .01 && !mzHit(M, e, y)) x = e; } }
  if (sy) { if (!mzHit(M, x, y + vy * dt)) { if (!(main && sx && mzHit(M, x + vx * dt, y + vy * dt) && !mzHit(M, x + vx * dt, y))) y += vy * dt; }   // 옆길로 들어가는 중엔 다시 모퉁이에 걸리는 쪽으로 안 감
    else { const e = sy > 0 ? (ty + 1) * T - r - .01 : ty * T + r + .01; if ((e - y) * sy > 0 && (e - y) * sy <= mv + .01 && !mzHit(M, x, e)) y = e; } }
  return [x, y];
}
// 점프: 맵 바깥 벽은 못 넘음 (맨 바깥 한 줄 안쪽까지만)
export const mzInside = (M, x, y, r = MAZE.pr) => x >= MAZE.T + r && y >= MAZE.T + r && x <= (M.w - 1) * MAZE.T - r && y <= (M.h - 1) * MAZE.T - r;
// 벽 위에 내리게 되면 가장 가까운 길 (dx, dy = 가던 쪽이면 조금 더 가깝게 침)
export function mzLand(M, x, y, dx = 0, dy = 0) {
  const T = MAZE.T, r = MAZE.pr + .5, tx = Math.floor(x / T), ty = Math.floor(y / T); let best = null, bv = 1e9;
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { if (mzWall(M, tx + i, ty + j)) continue;
    const px = Math.min((tx + i + 1) * T - r, Math.max((tx + i) * T + r, x)), py = Math.min((ty + j + 1) * T - r, Math.max((ty + j) * T + r, y)), v = Math.hypot(px - x, py - y) - .5 * ((px - x) * dx + (py - y) * dy); if (v < bv) { bv = v; best = [px, py]; } }
  return best || [x, y];
}
// 보물 상자 자리: 칸 가운데, 시작에서 6칸(타일 12) 넘게 · 서로 3칸 넘게 떨어짐
export function mazeChests(M, n, seed, old = []) {   // old = 이미 있는 상자 (겹치지 않게)
  const R = mzRng(seed ^ 0x5bd1e995), out = [], s = M.start; let tries = 0, gap = 6;
  while (out.length < n) {
    if (++tries % 6000 === 0 && --gap < 1) break;   // 자리가 모자라면 (사람이 아주 많을 때) 상자 사이를 조금씩 좁힘
    const x = 1 + 2 * Math.floor(R() * M.C), y = 1 + 2 * Math.floor(R() * M.C);
    if (Math.hypot(x - s.x, y - s.y) < 12 || out.some(q => Math.hypot(q.x - x, q.y - y) < gap) || old.some(q => Math.hypot(q.x - x, q.y - y) < Math.min(5, gap))) continue;
    out.push({ x, y });
  }
  return out;
}
// 걸을 수 있는 길 거리 (여러 시작점에서 BFS). 막힌 곳 = -1
export function mzDist(M, srcs, max = 1e9) {
  const d = new Int32Array(M.w * M.h).fill(-1), q = new Int32Array(M.w * M.h); let a = 0, b = 0;
  for (const [x, y] of srcs) { const i = y * M.w + x; if (x < 0 || y < 0 || x >= M.w || y >= M.h || M.g[i] || d[i] >= 0) continue; d[i] = 0; q[b++] = i; }
  while (a < b) { const i = q[a++], x = i % M.w, y = (i / M.w) | 0, v = d[i]; if (v >= max) continue;
    for (const j of [x > 0 ? i - 1 : -1, x < M.w - 1 ? i + 1 : -1, y > 0 ? i - M.w : -1, y < M.h - 1 ? i + M.w : -1]) if (j >= 0 && !M.g[j] && d[j] < 0) { d[j] = v + 1; q[b++] = j; } }
  return d;
}
// 탈출구 자리: 칸 가운데 길 중 살아 있는 사람 모두에게서 길로 MAZE.gSpawn칸 넘게 떨어진 곳 (없으면 가장 먼 곳)
export function mzExitSpot(M, from, rnd = Math.random) {
  const d = mzDist(M, from), cand = []; let best = -1, bi = -1;
  for (let i = 0; i < d.length; i++) { const x = i % M.w, y = (i / M.w) | 0; if (!(x % 2 && y % 2) || d[i] < 0) continue; if (d[i] > best) { best = d[i]; bi = i; } if (d[i] > MAZE.gSpawn * 2) cand.push(i); }
  const i = cand.length ? cand[Math.floor(rnd() * cand.length)] : bi; return i < 0 ? M.start : { x: i % M.w, y: (i / M.w) | 0 };
}
// 추격자 속도 배율 (탈출한 사람 수, 출발하고 지난 초)
export const mzGk = (esc, sec = 0) => { const R = MAZE.ramp, b = MAZE.gk[Math.min(MAZE.gk.length - 1, Math.max(0, esc | 0))], k = Math.min(1, Math.max(0, (sec - R.at) / (R.to - R.at))); return Math.max(b, Math.min(R.max, b + R.add * k)); };
// 2026-12-24 사용자: 추격자들이 같은 길로 뭉쳐 오던 것 → 다른 추격자가 쓰는 길(use)은 멀게 쳐서 서로 다른 길로 찾아옴
//   from 지금 칸 · tg = Map(사람이 있는 칸 → 더 멀게 칠 값) · 돌려주는 값 = 다음 칸부터 사람 칸까지
export function mzRoute(M, from, tg, use) {
  const D = new Int32Array(M.w * M.h).fill(1e9), pv = new Int32Array(M.w * M.h).fill(-1), B = [[from]]; D[from] = 0;
  for (let c = 0; c < B.length; c++) for (let k = 0; B[c] && k < B[c].length; k++) {
    const i = B[c][k]; if (D[i] !== c) continue;
    if (tg.has(i) && i !== from) { const out = []; for (let q = i; q !== from; q = pv[q]) out.push(q); return out.reverse(); }
    for (const j of [i - 1, i + 1, i - M.w, i + M.w]) { if (j < 0 || j >= M.g.length || M.g[j]) continue; const v = c + 1 + use[j] * 2 + (tg.get(j) || 0); if (v < D[j]) { D[j] = v; pv[j] = i; (B[v] ||= []).push(j); } }
  }
  return null;
}
export function mzLootRoll(r1 = Math.random(), r2 = Math.random(), pub = 0) {
  const TB = pub ? MAZE_LOOT_PUB : MAZE_LOOT, tot = TB.reduce((a, x) => a + x[0], 0); let y = r1 * tot, o = TB[0]; for (const x of TB) { if ((y -= x[0]) < 0) { o = x; break; } }
  const [, k, a, b] = o, [t, id] = k.split(':'), n = a ? a + Math.floor(r2 * (b - a + 1)) : 1;
  if (k === 'm') { const ids = Object.keys(MAZE_MAT), q = ids[Math.floor(r2 * ids.length)]; return { k: 'm', id: q, n: mzMatN(q, pub) }; }
  return t === 'mat' ? { k: 'm', id, n } : id ? { k: t, id, n } : { k };
}
export const mzCoin = (esc, items, kills, pub, C = pub ? MAZE_PUB.coin : MAZE.coin) => (esc ? C.base + C.item * (items | 0) + C.golem * (kills | 0) : C.base);
