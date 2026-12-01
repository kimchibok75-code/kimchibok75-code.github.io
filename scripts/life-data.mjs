// 생활 대개편 기획 표(CSV) → 게임용 데이터 assets/js/game-life-data.js (+ 자동 검사)
// 실행: node scripts/life-data.mjs            (검사 + 파일 만들기)
//       node scripts/life-data.mjs --check    (검사만)
// 정본: 생활 대규모 업데이트/개발패키지 V1.1/*.csv (UTF-8 BOM). 표를 고치면 이 스크립트를 다시 돌릴 것 — game-life-data.js는 손으로 고치지 않음
// ID 규칙 (00_먼저읽기): 광석 id 'gold' → 'gold_ore' (골드 재화와 헷갈리지 않게). wood · stone은 기존 life.res 키와 같은 이름
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, '생활 대규모 업데이트', '개발패키지 V1.1');
const OUT = join(ROOT, 'assets', 'js', 'game-life-data.js');
const VER = 'V1.1';
const RENAME = { gold: 'gold_ore' };
const rid = id => RENAME[id] || id;

function csv(name) {
  const t = readFileSync(join(SRC, name + '.csv'), 'utf8').replace(/^﻿/, '');
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; continue; }
    if (ch === '"') q = true; else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; row.push(cell); cell = ''; if (row.some(x => x !== '')) rows.push(row); row = []; }
    else cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  const [h, ...body] = rows;
  return body.map(r => Object.fromEntries(h.map((k, i) => [k.trim(), (r[i] ?? '').trim()])));
}

const errs = [], warn = [];
const bad = m => errs.push(m);
const num = (v, where) => { const n = Number(v); if (v === '' || !Number.isFinite(n)) bad(`${where}: 숫자가 아님 (${v})`); return n; };
const int = (v, where) => { const n = num(v, where); if (!Number.isSafeInteger(n)) bad(`${where}: 정수가 아님 (${v})`); return n; };
const uniq = (list, where) => { const s = new Set(); for (const id of list) { if (s.has(id)) bad(`${where}: id 겹침 ${id}`); s.add(id); } return s; };
const json = (v, where) => { try { return v ? JSON.parse(v) : {}; } catch { bad(`${where}: JSON 아님 (${v})`); return {}; } };
const near = (a, b) => Math.abs(a - b) < 1e-9;

// 1) 생활 경험치 (0~100)
const xp = csv('01_xp').map(r => ({ lv: int(r.level, 'xp'), next: int(r.next_xp, 'xp'), total: int(r.total_xp, 'xp') }));
xp.forEach((r, i) => {
  if (r.lv !== i) bad(`xp: ${i}번째 줄 레벨이 ${r.lv}`);
  if (i < 100 && r.next !== Math.floor(100 + 0.2 * i * i + 0.5)) bad(`xp: Lv${i} next ${r.next} ≠ 공식`);
  if (i > 0 && r.total !== xp[i - 1].total + xp[i - 1].next) bad(`xp: Lv${i} 누적이 앞줄 합과 다름`);
});
if (xp.length !== 101 || xp[100].total !== 75670 || xp[100].next !== 0) bad('xp: Lv100 누적 75,670 / next 0 이 아님');

// 2) 경험치 속도표 (참고용)
const rates = csv('02_xp_rates').map(r => ({ act: r.activity, mode: r.mode, perH: num(r.actions_h, 'rates'), each: num(r.xp_each, 'rates'), xpH: num(r.base_xp_h, 'rates'), h100: num(r.hours_to_100, 'rates') }));
for (const r of rates) if (r.xpH > 1200 + 1e-9) bad(`rates: ${r.act} ${r.mode} 시간당 ${r.xpH} > 상한 1200`);

// 3) 재료
const materials = csv('03_materials').map(r => ({ id: rid(r.id), n: r.name, type: r.type, v: int(r.value_G, `mat ${r.id}`), phase: int(r.phase, `mat ${r.id}`), src: r.source, img: RENAME[r.id] ? r.asset.replace(r.id, RENAME[r.id]) : r.asset }));   // 이름을 바꾼 id는 그림 파일 이름도 같이
const MAT = uniq(materials.map(m => m.id), 'materials');

// 4) 노드 (분야마다 확률 합 1, 추가 재료는 배타 확률 합 ≤ 1)
const nodes = csv('04_nodes').map(r => ({ skill: r.skill, k: r.node, p: num(r.spawn_probability, 'nodes'), min: int(r.min_level, 'nodes'), base: rid(r.base_item), q: [int(r.min_qty, 'nodes'), int(r.max_qty, 'nodes')],
  extra: Object.fromEntries(Object.entries(json(r.extra_exclusive_probabilities, `nodes ${r.skill}/${r.node}`)).map(([k, v]) => [rid(k), v])) }));
for (const s of new Set(nodes.map(n => n.skill))) {
  const L = nodes.filter(n => n.skill === s), sum = L.reduce((a, n) => a + n.p, 0);
  if (!near(sum, 1)) bad(`nodes ${s}: 확률 합 ${sum} ≠ 1`);
  if (!L.some(n => n.k === 'normal' && n.min === 0)) bad(`nodes ${s}: Lv0 normal 없음`);
}
for (const n of nodes) {
  const s = Object.values(n.extra).reduce((a, v) => a + v, 0);
  if (s > 1 + 1e-9) bad(`nodes ${n.skill}/${n.k}: 추가 재료 확률 합 ${s} > 1`);
  for (const k of [n.base, ...Object.keys(n.extra)]) if (!MAT.has(k)) bad(`nodes ${n.skill}/${n.k}: 없는 재료 ${k}`);
  if (n.q[0] > n.q[1]) bad(`nodes ${n.skill}/${n.k}: 수량 범위 거꾸로`);
}

// 5) 사냥 전리품
const drops = csv('05_drops').map(r => ({ field: r.field_id, n: r.field, normal: rid(r.normal_id), boss: rid(r.boss_id), roll: num(r.normal_active_minutes_per_roll, 'drops') * 60, pN: num(r.normal_roll_chance, 'drops'), pB: num(r.boss_chance, 'drops'), capN: int(r.normal_hour_cap, 'drops'), capB: int(r.boss_hour_cap, 'drops') }));
uniq(drops.map(d => d.field), 'drops');
for (const d of drops) { for (const k of [d.normal, d.boss]) if (!MAT.has(k)) bad(`drops ${d.field}: 없는 재료 ${k}`); for (const p of [d.pN, d.pB]) if (!(p >= 0 && p <= 1)) bad(`drops ${d.field}: 확률 범위 밖 ${p}`); }

// 6) 장신구 · 가구 · 요리 (레시피 결과로 쓰임)
const accessories = csv('07_accessories').map(r => ({ id: r.id, n: r.name, slot: r.slot, focus: r.focus, min: int(r.min_mine_level, `acc ${r.id}`), v: int(r.base_cost_G, `acc ${r.id}`), img: r.asset }));
const ACC = uniq(accessories.map(a => a.id), 'accessories');
for (const a of accessories) { if (!['ring', 'neck', 'ear', 'brace'].includes(a.slot)) bad(`acc ${a.id}: 부위 ${a.slot}`); if (!['combat', 'life', 'balanced'].includes(a.focus)) bad(`acc ${a.id}: focus ${a.focus}`); }
const furniture = csv('12_furniture').map(r => ({ id: r.id, n: r.name, w: int(r.w, 'furn'), h: int(r.h, 'furn'), max: int(r.max_type, 'furn'), layer: r.layer, fx: r.effect, val: num(r.normal_value, 'furn'), v: int(r.base_cost_G, 'furn'), img: r.asset, phase: 2 }));
const FUR = uniq(furniture.map(f => f.id), 'furniture');
const food = csv('14_food').map(r => ({ id: r.id, n: r.name, fx: r.effect, val: num(r.value, 'food'), min: int(r.duration_min, 'food'), v: int(r.base_cost_G, 'food'), img: r.asset, phase: 3 }));
const FOOD = uniq(food.map(f => f.id), 'food');

// 7) 레시피
const SKILLS = ['fish', 'wood', 'mine', 'farm'];
const recipes = csv('06_recipes').map(r => {
  const w = r.skill_weights.includes(':') ? Object.fromEntries(r.skill_weights.split(';').map(x => { const [k, v] = x.split(':'); return [k, num(v, `recipe ${r.id}`) / 100]; })) : { [r.skill_weights]: 1 };
  return { id: r.id, n: r.name, fac: r.facility, phase: int(r.phase, `recipe ${r.id}`), in: Object.fromEntries(Object.entries(json(r.inputs_json, `recipe ${r.id}`)).map(([k, v]) => [rid(k), v])), fee: int(r.fee_G, `recipe ${r.id}`), sec: int(r.seconds, `recipe ${r.id}`), min: int(r.min_primary_level, `recipe ${r.id}`), w, out: rid(r.output), qty: int(r.qty, `recipe ${r.id}`), type: r.type, std: int(r.standard_cost_G, `recipe ${r.id}`) };
});
uniq(recipes.map(r => r.id), 'recipes');
for (const r of recipes) {
  for (const [k, v] of Object.entries(r.in)) { if (!MAT.has(k)) bad(`recipe ${r.id}: 없는 재료 ${k}`); if (!Number.isSafeInteger(v) || v < 1) bad(`recipe ${r.id}: 수량 ${k}=${v}`); }
  const outOk = MAT.has(r.out) || ACC.has(r.out) || FUR.has(r.out) || FOOD.has(r.out);
  if (!outOk) bad(`recipe ${r.id}: 없는 결과 ${r.out}`);
  const ws = Object.values(r.w).reduce((a, v) => a + v, 0); if (!near(ws, 1)) bad(`recipe ${r.id}: 숙련 가중치 합 ${ws}`);
  for (const k of Object.keys(r.w)) if (!SKILLS.includes(k)) bad(`recipe ${r.id}: 분야 ${k}`);
  if (!['공방', '세공소', '카페'].includes(r.fac)) bad(`recipe ${r.id}: 시설 ${r.fac}`);
  const mPhase = materials.find(m => m.id === r.out)?.phase;
  if (r.phase === 1) for (const k of Object.keys(r.in)) { const p = materials.find(m => m.id === k)?.phase; if (p > 1) bad(`recipe ${r.id}: 1차 레시피에 ${p}차 재료 ${k}`); }
  if (mPhase && mPhase !== r.phase && r.type === '가공') warn.push(`recipe ${r.id}: 결과 재료 phase ${mPhase} ≠ 레시피 phase ${r.phase}`);
}
for (const a of accessories) if (!recipes.some(r => r.out === a.id && r.phase === 1)) bad(`acc ${a.id}: 만드는 레시피 없음`);

// 8) 품질 (확률 합 1)
const quality = csv('08_quality').map(r => ({ id: r.id, n: r.name, mul: num(r.value_multiplier, 'quality'), margin: int(r.max_margin_pct, 'quality'), opts: int(r.option_count, 'quality'), p0: num(r.p_lv0, 'quality'), p100: num(r.p_lv100, 'quality') }));
uniq(quality.map(q => q.id), 'quality');
for (const k of ['p0', 'p100']) { const s = quality.reduce((a, q) => a + q[k], 0); if (!near(s, 1)) bad(`quality: ${k} 합 ${s} ≠ 1`); }
for (const q of quality) if (q.margin % 5) bad(`quality ${q.id}: 마진 상한이 5% 단위가 아님`);

// 9) 옵션
const options = csv('09_options').map(r => ({ id: r.id, n: r.name, unit: r.unit, min: num(r.min, 'opt'), max: num(r.max, 'opt'), cap: num(r.accessory_cap, 'opt'), group: r.group, fav: r.favored_slot }));
uniq(options.map(o => o.id), 'options');
for (const o of options) {
  if (!(o.min > 0 && o.min < o.max && o.max <= o.cap)) bad(`opt ${o.id}: min/max/cap 순서 (${o.min}/${o.max}/${o.cap})`);
  if (!['%', '%p'].includes(o.unit)) bad(`opt ${o.id}: 단위 ${o.unit}`);
  if (!['combat', 'life', 'common'].includes(o.group)) bad(`opt ${o.id}: 묶음 ${o.group}`);
  if (!['ring', 'neck', 'ear', 'brace'].includes(o.fav)) bad(`opt ${o.id}: 선호 부위 ${o.fav}`);
}
const maxOpts = Math.max(...quality.map(q => q.opts));
for (const s of ['ring', 'neck', 'ear', 'brace']) if (options.length < maxOpts) bad(`opt: 옵션 수 ${options.length} < 최대 옵션 개수 ${maxOpts}`);

// 10) 장신구 칸 (6 → 17)
const slots = csv('10_slots').map(r => ({ i: int(r.extra_index, 'slots'), cost: int(r.cost_G, 'slots'), sum: int(r.cumulative_G, 'slots') }));
slots.forEach((s, i) => { if (s.i !== i + 1) bad(`slots: ${i + 1}번째 줄 번호 ${s.i}`); if (s.sum !== (i ? slots[i - 1].sum : 0) + s.cost) bad(`slots: ${s.i} 누적이 맞지 않음`); });
if (slots.length !== 11) bad(`slots: 추가 칸 ${slots.length} ≠ 11`);
if (slots.at(-1)?.sum !== 163250000) bad(`slots: 전체 합 ${slots.at(-1)?.sum} ≠ 163,250,000`);

// 11) 도끼 · 곡괭이 단계
const tools = csv('11_tools').map(r => ({ tier: int(r.tier, 'tools'), min: int(r.min_level, 'tools'), gold: int(r.gold, 'tools'), mat: rid(r.material), qty: int(r.qty, 'tools'), spd: num(r.speed_bonus_pct, 'tools'), rare: num(r.rare_weight_bonus_pct, 'tools') }));
tools.forEach((t, i) => { if (t.tier !== i + 1) bad(`tools: 단계 번호 ${t.tier}`); if (!MAT.has(t.mat)) bad(`tools ${t.tier}: 없는 재료 ${t.mat}`); if (i && (t.min < tools[i - 1].min || t.gold < tools[i - 1].gold)) bad(`tools ${t.tier}: 앞 단계보다 쌈`); });
if (tools.length !== 10 || tools.at(-1).spd > 18) bad('tools: 10단계 / 속도 최대 18% 아님');

// 12) 집 (후속)
const houses = csv('13_houses').map(r => ({ tier: int(r.tier, 'houses'), w: int(r.floor_w, 'houses'), h: int(r.floor_h, 'houses'), occ: int(r.max_occupied, 'houses'), obj: int(r.max_objects, 'houses'), wall: int(r.max_wall, 'houses'), rug: int(r.max_rug, 'houses') }));
for (const h of houses) if (h.occ > h.w * h.h) bad(`houses ${h.tier}: 점유 ${h.occ} > 바닥 ${h.w * h.h}`);

for (const m of materials) if (m.v <= 0) bad(`mat ${m.id}: 기준가 ${m.v}`);

if (warn.length) console.log('⚠️ 참고\n  ' + warn.join('\n  '));
if (errs.length) { console.error('❌ 검사 실패 ' + errs.length + '건\n  ' + errs.join('\n  ')); process.exit(1); }
const counts = { xp: xp.length, materials: materials.length, nodes: nodes.length, drops: drops.length, recipes: recipes.length, accessories: accessories.length, quality: quality.length, options: options.length, slots: slots.length, tools: tools.length, furniture: furniture.length, houses: houses.length, food: food.length };
console.log('✅ 검사 통과', JSON.stringify(counts));
if (process.argv.includes('--check')) process.exit(0);

const data = { ver: VER, xp: xp.map(r => r.next), xpTotal: xp.map(r => r.total), rates, materials, nodes, drops, recipes, accessories, quality, options, slots, tools, furniture, houses, food };
writeFileSync(OUT, `// 자동으로 만든 파일 — 손으로 고치지 말 것. 원본: 생활 대규모 업데이트/개발패키지 V1.1/*.csv → node scripts/life-data.mjs
// 광석 id 'gold' 는 'gold_ore' 로 바꿈 (골드 재화와 구분)
export const LIFE_DATA = ${JSON.stringify(data)};
`);
console.log('📝 만듦', OUT.replace(ROOT, '.'));
