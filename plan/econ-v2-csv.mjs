// 생활 6단계 기준 가치 비교 CSV (2026-11-25 GPT 5번): node plan/econ-v2-csv.mjs → plan/생활개편-진행/10_기준가치_비교.csv
// 열: id · 이름 · 종류 · 단계 · 기존 기준가 · 변경 기준가 · 배율 · 시간당 기대 생산량 · 해금 조건 · 사용 제작법 수 · 사용 제작법 · 사냥 시간 환산(Lv.100/150/200, 분) · 레이드 시간 환산(Lv.150, 분)
import fs from 'node:fs';
import { LIFE_DATA } from '../assets/js/game-life-data.js';
import { MAT_BY, ECON_OF, ECON_TIER, ECON_RATE } from '../assets/js/game-life.js';
import { RECIPES, ACC_BY } from '../assets/js/game-craft.js';
const HUNT = { 100: 1440000, 150: 2240000, 200: 2760000 }, RAID150 = 31680000;   // plan/sim-price.mjs 결과 (골드/시간)
const NODE_MIN = { fine_wood: 0, sap: 0, resin: 0, copper: 0, iron: 0, quartz: 0, silver: 10, gold_ore: 10, mithril: 10, amethyst: 30, ruby: 30, sapphire: 30, emerald: 30, diamond: 30, magic_wood: 30, amber: 10, gold_wood: 60, pearl: 0, fiber: 0 };
const FIELD = { plain: 1, forest: 10, canyon: 20, factory: 35, mine: 55, swamp: 70, volcano: 85, snow: 105, clock: 125, library: 145 };
const unlock = id => { if (id in NODE_MIN) return `${/wood|sap|resin|amber/.test(id) ? '벌목' : id === 'pearl' ? '바다 낚시' : id === 'fiber' ? '수확' : '채광'} 노드 Lv.${NODE_MIN[id]}`;
  const m = id.match(/^(drop|boss)_(\w+)/); if (m) return `${m[1] === 'boss' ? '사냥터 보스' : '사냥'} ${m[2]} (Lv.${FIELD[m[2]] ?? '?'}~)`;
  const r = RECIPES.find(q => q.out === id); return r ? `${r.fac || r.bld} Lv.${r.min}` : id === 'wood' || id === 'stone' ? '기본' : MAT_BY[id]?.phase === 3 ? '카페 손질' : '-'; };
const used = id => RECIPES.filter(r => id in r.in).map(r => r.id);
const rows = [['id', '이름', '종류', '단계', '기존 기준가', '변경 기준가', '배율', '시간당 기대 생산량', '해금 조건', '사용 제작법 수', '사용 제작법', '사냥 Lv100 분', '사냥 Lv150 분', '사냥 Lv200 분', '레이드 포함 Lv150 분']];
const add = (id, n, type, v0, v) => { const u = used(id), t = ECON_TIER[ECON_OF[id]];
  rows.push([id, n, type, t ? t[1] : '-', v0, v, v0 ? (v / v0).toFixed(2) : '-', ECON_RATE[id] ?? (/^drop_/.test(id) ? 16 : /^boss_/.test(id) ? 3 : ''), unlock(id), u.length, u.slice(0, 6).join(' '),
    ...[100, 150, 200].map(L => (v / (HUNT[L] / 60)).toFixed(2)), (v / ((HUNT[150] + RAID150) / 60)).toFixed(3)]); };
for (const m of LIFE_DATA.materials) add(m.id, m.n, m.type, m.v0 ?? m.v, m.v);
for (const f of LIFE_DATA.food) add(f.id, f.n, '요리', f.v0 ?? f.v, f.v);
for (const a of LIFE_DATA.accessories) add(a.id, a.n, '장신구(보통 품질 원가)', a.v0 ?? a.v, a.v);
for (const f of LIFE_DATA.furniture.filter(f => f.phase === 2)) add(f.id, f.n, '가구(보통 품질 원가)', f.v0 ?? f.v, f.v);
const csv = rows.map(r => r.map(x => { const s = String(x); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(',')).join('\n');
fs.writeFileSync('plan/생활개편-진행/10_기준가치_비교.csv', '﻿' + csv); console.log(rows.length - 1, '줄');
