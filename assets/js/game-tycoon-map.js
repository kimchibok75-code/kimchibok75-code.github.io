// ☕ 카페 타이쿤 매장 배치 (2026-12-27): 규칙(TY_S)의 구역 · 기물 목록으로 자리 · 길 · 줄 · 탁자 · 장식을 정함. 좌표 단위 = 칸
//   구역마다: 뒷벽 → 제조 기물 한 줄 → 직원 통로 → 카운터(계산대) → 홀(탁자 · 키오스크). 가운데 통로(lane) 두 칸은 늘 비워 둠 → 모든 구역이 이어짐
import { TY_S, TY_K } from './game-tycoon-rules.js?v=__BUILD__';
import { OUTDOOR, TY_WIDE } from './game-tycoon-art.js?v=__BUILD__';

export function tyMap(st) {
  const D = TY_S[st], split = Math.min(D.w, ...D.z.filter(z => z[1] > 0).map(z => z[1])), M = { st, w: D.w, h: D.h, D, split, fac: [], ops: [], sets: [], pick: [], zones: [], deco: [], counter: [], wall: [] };
  const used = new Map(), use = (x, y, v = 1) => used.set(x + ',' + y, v), has = (x, y) => used.has(x + ',' + y);
  let si = 0;
  D.z.forEach((Z, zi) => {
    const [n, x, y, w, h, f, ks] = Z, full = x === 0 && w === D.w, lane = x > 0 ? [x, x + 1] : full && split === D.w ? [w - 2, w - 1] : [split - 2, split - 1];
    const regs = []; if (x === 0) regs.push([0, lane[0] - 1]); if (x > 0 || (full && split < D.w)) regs.push([lane[1] + 1, x + w - 1]);
    const sl = ks.map((k, j) => ({ k, i: si + j, t: TY_K[k].t })); si += ks.length;
    const mk = sl.filter(s => s.t === 'make'), tills = sl.filter(s => s.k === 'till'), kio = sl.filter(s => s.k === 'kiosk'), tab = sl.filter(s => s.t === 'seat'), wall = y === 0 || mk.length > 0, under = D.z.some(q => q[2] === y + h && q[1] < x + w && q[1] + q[3] > x && q[6].some(k => TY_K[k].t === 'make'));   // under = 바로 아래 구역에 벽이 있음 → 벽에 가리는 마지막 줄은 비움
    M.zones.push({ n, x, y, w, h, f, lane, regs, wall, under });
    if (wall) { const gap = y > 0 ? [lane[0], lane[1] + 1] : null; M.wall.push({ f, x, y, w, gap, zi }); for (let c = x; c < x + w; c++) if (!gap || c < gap[0] || c >= gap[1]) use(c, y, 2); }
    const near = x > 0 ? lane[1] + 1 : lane[0] - 1, dir = x > 0 ? 1 : -1, inner = x > 0 ? lane[1] : lane[0];
    if (mk.length) {   // 제조 기물 줄
      const c0 = y === 0 ? x : regs[0][0], aw = y === 0 ? w : regs[0][1] - regs[0][0] + 1, step = aw / mk.length;
      mk.forEach((s, j) => { const W = step >= 3.4 && TY_WIDE[s.k] ? 2.6 : step >= 2 ? 2 : Math.min(1.45, step * .98), cx = c0 + (j + .5) * step; M.fac[s.i] = { ...s, z: zi, x: cx, y: y + 2, W, stand: [Math.min(c0 + aw - 1, Math.floor(cx)), y + 2] }; });
      for (let c = c0; c < c0 + aw; c++) use(c, y + 1, 2);
      for (let c = c0; c < c0 + aw; c++) use(c, y + 2, 0);
    }
    if (tills.length) {
      const [a, b] = regs[0], r = y + 3; for (let c = a; c <= b; c++) { use(c, r, 2); if (c !== near) M.counter.push({ x: c + .5, y: r + 1, z: zi, i: c }); }
      const q = D.z.length === 1 ? [[near, r + 1], [near, r + 2], [near, r + 3], [near, r + 4], [near, r + 5]] : [[near, r + 1], [inner, r + 1], ...[2, 3, 4, 5, 6].map(d => [inner, r + d])];
      const Q = q.filter(p => p[1] < D.h); Q.forEach(p => use(p[0], p[1], 0));
      M.fac[tills[0].i] = { ...tills[0], z: zi, x: near + .5, y: r + 1, W: 1.02, stand: [near, r - 1] }; M.ops.push({ slot: tills[0].i, z: zi, q: Q });
      for (let c = a; c <= b; c++) if (c !== near) { M.pick.push({ x: c, y: r + 1, z: zi }); use(c, r + 1, 0); if (h >= 9) { M.pick.push({ x: c, y: r + 2, z: zi }); use(c, r + 2, 0); } }
    }
    const rK = y + (tills.length ? 6 : mk.length ? 4 : 1);
    kio.forEach((s, j) => { const c = near + dir * 2 * j, Q = [1, 2, 3].map(d => [c, rK + d]).filter(p => p[1] < Math.min(D.h, y + h)); M.fac[s.i] = { ...s, z: zi, x: c + .5, y: rK + 1, W: 1, stand: [c, rK + 1] }; use(c, rK, 2); Q.forEach(p => use(p[0], p[1], 0)); M.ops.push({ slot: s.i, z: zi, q: Q }); });
    if (tab.length) {
      const rT = y + (tills.length ? 6 : mk.length ? 4 : 1), sets = [], last = f === 'plaza' ? y + 4 : y + h - 1 - under;
      for (let r = rT; r <= last; r += 2) regs.forEach(([a, b], ri) => {
        const kq = kio.length && ri === 0 ? kio.length * 2 : D.z.length === 1 ? 1 : 0, A = a + (dir > 0 ? kq : 0), B = b - (dir < 0 ? kq : 0), len = B - A + 1, m = Math.floor(len / (len >= 9 ? 4 : 3)); if (m < 1) return;
        for (let q = 0; q < m; q++) sets.push([A + Math.round((q + .5) * len / m - 1.5), r]);
      });
      if (sets.length < tab.length) throw new Error(`탁자 자리 모자람 ${st} ${n}`);
      sets.forEach(([c, r], q) => { const s = tab[q % tab.length]; M.sets.push({ slot: s.i, z: zi, x: c, y: r, no: Math.floor(q / tab.length) }); for (let d = 0; d < 3; d++) use(c + d, r, 3); });
      tab.forEach(s => { const a = M.sets.find(q => q.slot === s.i); M.fac[s.i] = { ...s, z: zi, x: a.x + 1.5, y: a.y + 1, W: 3, stand: [a.x + 1, a.y] }; });
    }
    if (f === 'plaza') { const [a, b] = regs[0], cx = Math.floor((a + b) / 2) - 1, r = y + h - 3; M.deco.push({ k: 'fount', x: cx + .5, y: r + 1.2, z: zi }); for (let c = cx - 2; c <= cx + 2; c++) for (let q = r - 2; q <= r; q++) use(c, q, 2); }
  });
  // 장식: 빈 칸에 드문드문. 통로 · 줄 · 받는 자리 · 탁자 옆은 비움
  const near8 = (x, y, fn) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (fn(x + a, y + b)) return true; return false; }, dk = new Set();
  M.used = used; M.door = [D.z.length === 1 ? 3 : M.zones[0].lane[0], D.h - 1]; M.exit = [D.z.length === 1 ? 5 : M.zones[0].lane[1], D.h - 1];
  const ALL = { z: D.z.length, f: D.slots.map(() => 1) }, reach = () => {   // 장식이 의자 · 직원 자리 · 줄을 막지 않는지
    const F = tyField(M, tyGrid(M, ALL), ...M.door), ok = (a, b) => a >= 0 && b >= 0 && a < M.w && b < M.h && F[b * M.w + a] < 65535;
    return M.sets.every(t => [0, 2].every(d => ok(t.x + d - 1, t.y) || ok(t.x + d + 1, t.y) || ok(t.x + d, t.y - 1) || ok(t.x + d, t.y + 1))) && M.fac.every(q => q.t === 'seat' || ok(...q.stand)) && M.ops.every(o => o.q.every(p => ok(...p))) && M.pick.every(p => ok(p.x, p.y));
  };
  D.z.forEach((Z, zi) => {
    const [, x, y, w, h, f, ks] = Z, z = M.zones[zi], out = OUTDOOR.has(f), set = f === 'street' ? ['light', 'bush'] : f === 'plaza' ? ['tree', 'light', 'bench', 'bush'] : out ? ['tree', 'bush', 'tree2', 'light', 'bench'] : f === 'tile' ? ['isle', 'box', 'sack', 'isle', 'plant'] : f === 'red' || f === 'marble' ? ['plant', 'statue', 'lamp', 'sofa'] : ['plant', 'lamp', 'sofa', 'plant'];
    let n = 0; const all = []; for (let r = y + (ks.some(k => TY_K[k].t === 'make') ? 4 : 1); r < y + h - z.under; r++) for (const [a, b] of z.regs) for (let c = a; c <= b; c++) all.push([c, r, c === a || c === b ? 0 : 1]);
    all.sort((p, q) => p[2] - q[2] || ((p[0] * 7 + p[1] * 13) % 11) - ((q[0] * 7 + q[1] * 13) % 11));
    const max = Math.ceil(w * h / 13);
    for (const [c, r] of all) { if (n >= max) break; const k = set[(n + zi) % set.length], wide = ['sofa', 'bench', 'tree', 'tree2', 'isle'].includes(k); if (has(c, r) || (st === 1 && r < 7)) continue;
      if (near8(c, r, (a, b) => dk.has(a + ',' + b)) || (wide && (has(c - 1, r) || has(c + 1, r) || c - 1 < x || c + 1 >= x + w || z.lane.includes(c + 1) || z.lane.includes(c - 1)))) continue;
      if ([[0, 1], [0, -1]].some(([a, b]) => used.get((c + a) + ',' + (r + b)) === 0)) continue;
      const tb = (a, b) => used.get((c + a) + ',' + (r + b)) === 3, sp = wide ? [-1, 0, 1] : [0]; if (sp.some(a => tb(a, 1) || tb(a, -1)) || (wide && (tb(-2, 0) || tb(2, 0))) || (k.startsWith('tree') && [-1, 0, 1].some(a => tb(a, -2) || tb(a, -3)))) continue;   // 탁자에 붙이거나 탁자를 가리지 않게
      const cells = wide && (k === 'sofa' || k === 'bench' || k === 'isle') ? [c - 1, c, c + 1] : [c]; cells.forEach(a => use(a, r, 2)); if (!reach()) { cells.forEach(a => used.delete(a + ',' + r)); continue; }
      dk.add(c + ',' + r); if (wide) for (const d of [-1, 1]) dk.add((c + d) + ',' + r);
      M.deco.push({ k, x: c + .5, y: r + .95, z: zi }); n++; }
  });
  return M;
}
// 길 막힘 표 (열린 구역 · 설치한 탁자에 따라 바뀜). 1 = 못 지나감
export function tyGrid(M, P) {
  const B = new Uint8Array(M.w * M.h).fill(1), open = z => z < P.z, way = z => z.lane.includes(M.door[0]);   // 아직 안 연 구역도 문으로 가는 길은 지나갈 수 있음
  M.zones.forEach((z, zi) => { for (let y = z.y; y < z.y + z.h; y++) for (let x = z.x; x < z.x + z.w; x++) { if (!open(zi)) { if (way(z) && z.lane.includes(x)) B[y * M.w + x] = 0; continue; } const v = M.used.get(x + ',' + y); B[y * M.w + x] = v === 2 ? 1 : 0; } });
  for (const s of M.sets) if (open(s.z) && P.f[s.slot] > 0) for (let d = 0; d < 3; d++) B[s.y * M.w + s.x + d] = 1;
  return B;
}
// 목표 칸까지 거리 표 (목표마다 한 번 만들어 둠)
export function tyField(M, B, tx, ty) {
  const F = new Uint16Array(M.w * M.h).fill(65535), q = [ty * M.w + tx]; F[q[0]] = 0;
  for (let i = 0; i < q.length; i++) { const p = q[i], x = p % M.w, y = (p / M.w) | 0, d = F[p] + 1; if (x > 0 && !B[p - 1] && F[p - 1] > d) { F[p - 1] = d; q.push(p - 1); } if (x < M.w - 1 && !B[p + 1] && F[p + 1] > d) { F[p + 1] = d; q.push(p + 1); } if (y > 0 && !B[p - M.w] && F[p - M.w] > d) { F[p - M.w] = d; q.push(p - M.w); } if (y < M.h - 1 && !B[p + M.w] && F[p + M.w] > d) { F[p + M.w] = d; q.push(p + M.w); } }
  return F;
}
