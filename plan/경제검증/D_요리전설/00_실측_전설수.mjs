// 운영 캐릭터 사본(../data/chars.json, 조정자가 읽기 전용으로 받아 둔 것)에서 전설 물고기 · 작물을 지금까지 몇 마리 얻었는지 셈 (cnt.fc_* · cc_*). 2026-11-28 전설 확률 1/3 하향 전 기록이 섞여 있음
import fs from 'node:fs';
const C = JSON.parse(fs.readFileSync(new URL('../data/chars.json', import.meta.url)));
const LF = ['f26','f27','f28','f29','f30','f31','f32','f64','f65','f66','f67','f68','f69'], LC = ['c35','c36','c37','c38','c39','c40'];
let tf = 0, tc = 0, casts = 0, crops = 0; const per = [];
for (const c of C) { if (!c.cnt) continue; const n = JSON.parse(c.cnt); const f = LF.reduce((a, k) => a + (n['fc_' + k] || 0), 0), cr = LC.reduce((a, k) => a + (n['cc_' + k] || 0), 0);
  tf += f; tc += cr; casts += n.cast || 0; crops += n.crops || 0; per.push([c.id, c.lv, f, cr, n.cast || 0, n.crops || 0, c.rod, c.bait, c.hoe, c.fert, n.days]); }
console.log({ chars: C.length, tf, tc, casts, crops });
per.sort((a, b) => b[2] - a[2]); console.log(per.slice(0, 15).map(x => x.join(',')).join('\n'));

