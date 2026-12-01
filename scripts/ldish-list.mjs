// 🌟 전설 요리 그림 목록 → 텍스쳐 템플릿/생활/전설요리_목록.csv + 전설요리_그림없음.txt. 실행: node scripts/ldish-list.mjs
// 2026-11-30 사용자: 숨겨진 레시피 30개 + 그저 그런 전설 요리 1개 = 그림 31장
import fs from 'node:fs';
import { LDISH, LD_ING, LD_MEH } from '../assets/js/game-legend.js';
const has = d => fs.existsSync(`assets/img/town/item-ld_${d.img}.webp`);
const rows = [['번호', '키', '재료 1', '재료 2', '이름', '그림 키', '그림 있음']];
[...LDISH, LD_MEH].forEach((d, i) => rows.push([i + 1, d.id, LD_ING[d.a] || '(나머지 조합)', LD_ING[d.b] || '', d.n, d.img, has(d) ? 'O' : '']));
fs.writeFileSync('텍스쳐 템플릿/생활/전설요리_목록.csv', '﻿' + rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n'));
const miss = [...LDISH, LD_MEH].filter(d => !has(d)).map(d => d.n);
fs.writeFileSync('텍스쳐 템플릿/생활/전설요리_그림없음.txt', miss.join('\n') + '\n');
console.log(rows.length - 1, '가지 · 그림 없음', miss.length);
