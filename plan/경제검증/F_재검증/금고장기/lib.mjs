// 공용 도구 (지시서 32 · 금고 · 장기 재검증): 자료 읽기 · CSV(UTF-8 BOM) · 통계 · 난수
// 운영 자료(plan/경제검증/data/*.json)는 읽기만 하고, 출력에는 합계 · 통계만 씀 (닉네임 · 한 줄 원본 없음)
import fs from 'node:fs';
const here = decodeURIComponent(new URL('.', import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, '$1');
export const P = p => here + '../../' + p;            // plan/경제검증/ 기준
export const rd = p => JSON.parse(fs.readFileSync(P(p), 'utf8'));
export const rdText = p => fs.readFileSync(P(p), 'utf8').replace(/^﻿/, '');
export const js = v => { try { return typeof v === 'string' ? JSON.parse(v) : v || {}; } catch { return {}; } };
const cell = v => { const s = typeof v === 'number' ? (Number.isInteger(v) ? String(v) : String(Math.round(v * 1e4) / 1e4)) : String(v ?? ''); return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export const csv = (name, head, rows) => fs.writeFileSync(here + name, '﻿' + [head, ...rows].map(r => r.map(cell).join(',')).join('\r\n') + '\r\n');
export const json = (name, v) => fs.writeFileSync(here + name, JSON.stringify(v, null, 1));
export const parseCsv = s => { const out = []; let row = [], cur = '', q = false; for (let i = 0; i < s.length; i++) { const ch = s[i]; if (q) { if (ch === '"') { if (s[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; } else if (ch === '"') q = true; else if (ch === ',') { row.push(cur); cur = ''; } else if (ch === '\n') { row.push(cur.replace(/\r$/, '')); out.push(row); row = []; cur = ''; } else cur += ch; } if (cur || row.length) { row.push(cur); out.push(row); } return out.filter(r => r.length > 1 || r[0]); };
export const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const sum = a => a.reduce((x, y) => x + y, 0);
export const mean = a => (a.length ? sum(a) / a.length : 0);
export const q = (a, p) => { const s = [...a].sort((x, y) => x - y); if (!s.length) return 0; const i = (s.length - 1) * p, lo = Math.floor(i); return s[lo] + (s[Math.min(s.length - 1, lo + 1)] - s[lo]) * (i - lo); };
export const gini = a => { const s = [...a].map(x => Math.max(0, x)).sort((x, y) => x - y), n = s.length, m = sum(s) / n; if (!m) return 0; let g = 0; s.forEach((x, i) => { g += (2 * (i + 1) - n - 1) * x; }); return g / (n * n * m); };
export const topShare = (a, p) => { const s = [...a].sort((x, y) => y - x), t = sum(s); return t ? sum(s.slice(0, Math.max(1, Math.round(s.length * p)))) / t : 0; };
export const eok = v => `${(v / 1e8).toFixed(2)}억`;
export const E8 = v => Math.round(v / 1e6) / 100;   // 억 단위 숫자 (소수 둘째 자리)
export const DAY = 864e5;
// 운영 econ_day (하루 1번 모든 캐릭터 합계, 테스트 · zz 뺌)
export const econ = () => rd('data/econ_day.json').map(r => ({ day: r.day, at: r.at, ...JSON.parse(r.data) }));
export const KEYS_IN = ['huntG', 'raidG', 'gdgG', 'eventG', 'offG', 'npcG', 'dailyG', 'loginG', 'guideG', 'convG', 'fishG', 'cropG', 'cafeG', 'rentG', 'jpG'];   // svG는 fishG · cropG와 겹쳐서 뺌 (E_운영현황과 같음)
export const KEYS_OUT = ['gachaG', 'enhG', 'skgG', 'wishG', 'potG', 'skinG', 'giveG', 'jobG', 'presetG', 'skpG', 'statResetG', 'fishShopG', 'farmShopG', 'incG', 'hireG', 'houseG'];
