// 지시서 32 재검증 (경매장 · 품질 · NPC · 장신구 · 가구) 공용 도구. 게임 파일은 읽기만 함.
// 변경 전 코드 = 커밋 51763c3의 assets/js · game-worker/src 를 임시 폴더에 풀어서 불러옴 (git archive). 변경 후 = 지금 작업 폴더.
import { writeFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
export const DIR = dirname(fileURLToPath(import.meta.url));
export const ROOT = join(DIR, '..', '..', '..', '..');
export const OLD_REV = '51763c3';
export const OLD = process.env.OLDJS || join(tmpdir(), 'chibok-old-' + OLD_REV);
if (!existsSync(join(OLD, 'assets', 'js', 'game-craft.js'))) { mkdirSync(OLD, { recursive: true }); execSync(`git -C "${ROOT}" archive ${OLD_REV} assets/js game-worker/src | tar -x`, { cwd: OLD, stdio: "inherit" }); }
const imp = (base, p) => import(pathToFileURL(join(base, p)).href);
export async function mods(which) {
  const b = which === 'old' ? OLD : ROOT;
  return { C: await imp(b, 'assets/js/game-craft.js'), MK: await imp(b, 'assets/js/game-market.js'), HS: await imp(b, 'assets/js/game-house.js'), R: await imp(b, 'assets/js/game-rules.js'),
    LF: await imp(b, 'assets/js/game-life.js'), LG: await imp(b, 'assets/js/game-legend.js'), D: (await imp(b, 'assets/js/game-life-data.js')).LIFE_DATA };
}
export function csv(name, rows) {
  if (!rows.length) return; const ks = [...new Set(rows.flatMap(r => Object.keys(r)))];
  const esc = v => { const s = v == null ? '' : typeof v === 'number' && !Number.isInteger(v) ? String(Math.round(v * 1e4) / 1e4) : String(v); return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  writeFileSync(join(DIR, name), '﻿' + [ks.map(esc).join(','), ...rows.map(r => ks.map(k => esc(r[k])).join(','))].join('\r\n'));
  console.log('wrote', name, rows.length);
}
export const json = (name, v) => writeFileSync(join(DIR, name), JSON.stringify(v, null, 1));
// 이전 검증 CSV 읽기 (UTF-8 BOM, 따옴표)
export function readCsv(p) {
  const t = readFileSync(join(ROOT, p), 'utf8').replace(/^﻿/, ''), rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < t.length; i++) { const ch = t[i];
    if (q) { if (ch === '"') { if (t[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; continue; }
    if (ch === '"') q = true; else if (ch === ',') { row.push(cur); cur = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; } else cur += ch; }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  const [h, ...b] = rows; return b.filter(r => r.length > 1).map(r => Object.fromEntries(h.map((k, i) => [k, r[i]])));
}
export const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const r0 = x => Math.round(x), r2 = x => Math.round(x * 100) / 100, r4 = x => Math.round(x * 1e4) / 1e4;
export const QIDS = ['rough', 'normal', 'good', 'great', 'master', 'legend'];
export const QN = { rough: '조잡함', normal: '보통', good: '우수함', great: '뛰어남', master: '걸작', legend: '전설' };
export const oddsAt = (C, s) => { const raw = C.QUALS.map(q => [q.id, Math.max(0, q.p0 + (q.p100 - q.p0) * s)]), sum = raw.reduce((a, x) => a + x[1], 0) || 1; return raw.map(([k, p]) => [k, p / sum]); };
export const only = q => QIDS.map(k => [k, k === q ? 1 : 0]);
export const median = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
