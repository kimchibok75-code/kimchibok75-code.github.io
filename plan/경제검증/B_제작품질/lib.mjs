// 공용: 실제 게임 모듈을 불러와 씀 (읽기 전용). CSV는 UTF-8 BOM
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
export const DIR = dirname(fileURLToPath(import.meta.url));
export const C = await import('../../../assets/js/game-craft.js');
export const LF = await import('../../../assets/js/game-life.js');
export const MK = await import('../../../assets/js/game-market.js');
export const HS = await import('../../../assets/js/game-house.js');
export const R = await import('../../../assets/js/game-rules.js');
export const LG = await import('../../../assets/js/game-legend.js');
export const { LIFE_DATA } = await import('../../../assets/js/game-life-data.js');
export const matV = id => (id === 'wood' ? 20 : id === 'stone' ? 30 : LF.MAT_BY[id]?.v || 0);
export function csv(name, rows) {
  if (!rows.length) return; const ks = [...new Set(rows.flatMap(r => Object.keys(r)))];
  const esc = v => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  writeFileSync(join(DIR, name), '\ufeff' + [ks.join(','), ...rows.map(r => ks.map(k => esc(r[k])).join(','))].join('\n'));
  console.log('wrote', name, rows.length);
}
export const stats = a => { const s = [...a].sort((x, y) => x - y), q = p => s[Math.min(s.length - 1, Math.floor(p * s.length))], m = s.reduce((x, y) => x + y, 0) / s.length; return { mean: m, p10: q(.1), median: q(.5), p90: q(.9), p99: q(.99) }; };
export const r0 = x => Math.round(x), r2 = x => Math.round(x * 100) / 100, r4 = x => Math.round(x * 1e4) / 1e4;
// 숙련도 s(0~1) → 품질 확률 (qualOdds와 같은 식; c 없이)
export const oddsAt = s => { const raw = C.QUALS.map(q => [q.id, Math.max(0, q.p0 + (q.p100 - q.p0) * s)]), sum = raw.reduce((a, x) => a + x[1], 0) || 1; return raw.map(([k, p]) => [k, p / sum]); };
// 가짜 캐릭터 (생활 레벨을 모두 lv로) → 실제 qualOdds가 oddsAt와 같은지 확인용
export function fakeChar(lv) { const xp = {}; for (const k of LF.LIFE_SK) xp[k] = LF.LXP_TOTAL[Math.min(lv, LF.LXP_TOTAL.length - 1)]; return { gold: 0, life: { lx: { xp } } }; }
export const QIDS = C.QUALS.map(q => q.id);
export const QN = Object.fromEntries(C.QUALS.map(q => [q.id, q.n]));
