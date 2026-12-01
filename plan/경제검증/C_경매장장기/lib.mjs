// 공용 도구 (경제 검증 C): 난수 · CSV(UTF-8 BOM) · 통계
import fs from 'node:fs';
export const OUT = new URL('.', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
export const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const csv = (name, head, rows) => fs.writeFileSync(decodeURIComponent(OUT) + name, '﻿' + [head, ...rows].map(r => r.map(v => { const s = typeof v === 'number' ? (Number.isInteger(v) ? String(v) : String(Math.round(v * 1e4) / 1e4)) : String(v ?? ''); return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(',')).join('\r\n'));
export const json = (name, v) => fs.writeFileSync(decodeURIComponent(OUT) + name, JSON.stringify(v, null, 1));
export const readJ = p => JSON.parse(fs.readFileSync(p, 'utf8'));
export const sum = a => a.reduce((x, y) => x + y, 0);
export const mean = a => (a.length ? sum(a) / a.length : 0);
export const q = (a, p) => { const s = [...a].sort((x, y) => x - y); if (!s.length) return 0; const i = (s.length - 1) * p, lo = Math.floor(i); return s[lo] + (s[Math.min(s.length - 1, lo + 1)] - s[lo]) * (i - lo); };
export const gini = a => { const s = [...a].map(x => Math.max(0, x)).sort((x, y) => x - y), n = s.length, m = sum(s) / n; if (!m) return 0; let g = 0; s.forEach((x, i) => { g += (2 * (i + 1) - n - 1) * x; }); return g / (n * n * m); };
export const topShare = (a, p) => { const s = [...a].sort((x, y) => y - x), t = sum(s); return t ? sum(s.slice(0, Math.max(1, Math.round(s.length * p)))) / t : 0; };
export const eok = v => `${(v / 1e8).toFixed(2)}억`;
export const man = v => `${Math.round(v / 1e4).toLocaleString()}만`;
export const pick = (R, a) => a[Math.floor(R() * a.length)];
export const stat = a => ({ mean: mean(a), min: Math.min(...a), max: Math.max(...a), p10: q(a, .1), p90: q(a, .9) });
