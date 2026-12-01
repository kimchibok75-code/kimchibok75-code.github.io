// 새 건물 후보 자리 확인 (경매장 · 종합 공방 · 세공소): 기존 건물 · 물 · 길 · 캘 수 있는 나무/돌 · 꾸밈 나무 · 문 앞 통행
// node game-worker/test/life-bld-check.mjs [x y w h …]
import { BUILDINGS, NODES, DECO, tileAt, WATER, PATH, isSolid } from '../../assets/js/game-map.js';
const cands = process.argv.length > 2 ? [] : [['auction', 22, 40, 6, 4], ['workshop', 9, 11, 6, 4], ['jeweler', 55, 38, 5, 4]];
for (let i = 2; i + 4 < process.argv.length; i += 5) cands.push([process.argv[i], ...process.argv.slice(i + 1, i + 5).map(Number)]);
for (const [id, x, y, w, h] of cands) {
  const inA = (px, py, m = 0) => px >= x - m && px < x + w + m && py >= y - m && py < y + h + m;
  const bl = BUILDINGS.filter(b => b.id !== id && b.x < x + w + 1 && b.x + b.w > x - 1 && b.y < y + h + 1 && b.y + b.h > y - 1).map(b => b.id);
  let water = 0, path = 0; for (let py = y; py < y + h; py++) for (let px = x; px < x + w; px++) { if (tileAt(px, py) === WATER) water++; if (tileAt(px, py) === PATH) path++; }
  const nodes = NODES.filter(n => !n.off && inA(n.x, n.y, 1)).map(n => `${n.k}#${n.i}`), deco = DECO.filter(d => inA(d.x, d.y, 1)).length;
  const door = [x + Math.floor(w / 2), y + h], doorFree = !isSolid(door[0], door[1]) && tileAt(door[0], door[1]) !== WATER;
  console.log(`${id} (${x},${y}) ${w}×${h}: 겹치는 건물 ${bl.join(',') || '없음'} · 물 ${water} · 길 ${path}칸 · 캘 수 있는 것 ${nodes.join(' ') || '없음'} · 꾸밈 ${deco} · 문 앞 ${door} ${doorFree ? '통행 가능' : '막힘'}`);
}
