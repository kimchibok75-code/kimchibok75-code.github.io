// 장신구 사용 기간 · 음식 섭취 기한 서버 시험 (2026-11-26 사용자): node game-worker/test/life-wear-api.mjs http://127.0.0.1:8791 <사본 sqlite>
// 장신구: 산 직후부터 · 직접 만든 것은 처음 낄 때부터 / 음식: 만든(받은) 때부터 5일 · 되팔면 남은 기간 그대로 · 끝나면 없어짐
import { TOKENS } from '../scripts/life-fixtures.mjs';
import { mkValue, mkPrice } from '../../assets/js/game-market.js';
import { WEAR, WEAR_DAY, accFx, newCharacter } from '../../assets/js/game-rules.js';
const U = process.argv[2] || 'http://127.0.0.1:8791', DBP = process.argv[3], H = { Origin: 'http://localhost:5173', 'Content-Type': 'application/json' };
const call = async (id, p, b) => { const r = await fetch(U + p, { method: b ? 'POST' : 'GET', headers: { ...H, Authorization: 'Bearer ' + TOKENS[id] }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json().catch(() => ({})); j._s = r.status; return j; };
let fail = 0, n = 0; const ok = (c, m) => { n++; console.log((c ? '✅ ' : '❌ ') + m); if (!c) fail++; };
const me = async id => (await call(id, '/api/me')).me.char;
const { DatabaseSync } = await import('node:sqlite'); const sql = fn => { const db = new DatabaseSync(DBP); try { return fn(db); } finally { db.close(); } };
const rid = () => 'r' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
const life = (uid, f) => sql(db => { const L = JSON.parse(db.prepare('SELECT life FROM characters WHERE user_id = ?').get(uid).life); f(L); db.prepare('UPDATE characters SET life = ?, gold = MAX(gold, 1e9), ver = ver + 1 WHERE user_id = ?').run(JSON.stringify(L), uid); });
const S = 9002, B = 9003, FOOD = 'food_fish_steak', DAY = WEAR_DAY;
await call(S, '/api/admin/market', { on: true, npcBuy: false, npcSell: false, budget: 0 });
for (const u of [S, B]) { for (const o of (await call(u, '/api/market/mine')).open || []) await call(u, '/api/market/cancel', { rid: rid(), id: o.id }); await call(u, '/api/market/claim', { rid: rid() }); }
life(S, L => { L.mat = { ...(L.mat || {}), [FOOD]: 10 }; delete L.fexp; L.jw = {}; });
life(B, L => { L.mat = { ...(L.mat || {}), [FOOD]: 0 }; delete L.fexp; L.jw = {}; L.food = null; });

// 1) 직접 만든 음식: 받은(만든) 때부터 5일 → 올리면 남은 기한이 매물에 · 사면 그 기한 그대로
{ const t0 = Date.now(), c = await me(S), lot = c.life.fexp?.[FOOD]?.[0]; ok(lot && lot[1] === 10 && Math.abs(lot[0] - (t0 + WEAR.foodDays * DAY)) < 60e3, `가진 요리 10개 = 지금부터 ${WEAR.foodDays}일 묶음`);
  const v = mkValue({ kind: 'stack', item: FOOD, qty: 3 }), P = mkPrice(v, 0), l = await call(S, '/api/market/list', { rid: rid(), kind: 'stack', item: FOOD, qty: 3, margin: 0, want: P });
  ok(!!l.listed, `요리 3개 경매장 등록 ${l.error || ''}`);
  const x = ((await call(B, '/api/market?cat=food')).list || []).find(q => q.id === l.listed?.id); ok(x && Math.abs(x.data?.fx - lot[0]) < 1000, '매물에 남은 기한이 그대로');
  const b = await call(B, '/api/market/buy', { rid: rid(), id: l.listed.id, want: P }); ok(!!b.bought, '요리 구매');
  await call(B, '/api/market/claim', { rid: rid() }); const cb = await me(B), lb = cb.life.fexp?.[FOOD]?.[0];
  ok(cb.life.mat[FOOD] === 3 && lb && lb[1] === 3 && Math.abs(lb[0] - lot[0]) < 1000, '산 사람도 만든 때부터의 기한 그대로 (새로 5일이 아님)');
  ok((await me(S)).life.fexp[FOOD][0][1] === 7, '판 사람 묶음 10 → 7'); }
// 2) 새로 받은 요리는 그때부터 5일 · 먹기는 기한 가까운 것부터 · 지나면 그 묶음만 없어짐
{ const old = Date.now() + DAY; life(B, L => { L.mat[FOOD] = 5; L.fexp = { [FOOD]: [[old, 3]] }; });
  const c0 = await me(B); ok(c0.life.fexp[FOOD].length === 2 && c0.life.fexp[FOOD][1][1] === 2, '막 받은 2개는 새 5일 묶음');
  const e = await call(B, '/api/food/use', { id: FOOD, replace: 1 }); const c = await me(B); ok(e.food && c.life.mat[FOOD] === 4 && c.life.fexp[FOOD][0][1] === 2, '먹으면 기한 가까운 것부터 (3 → 2)');
  life(B, L => { L.fexp[FOOD][0][0] = Date.now() - 1000; });
  const c2 = (await call(B, '/api/me')).me.char; ok(c2.life.mat[FOOD] === 2 && c2.life.fexp[FOOD].length === 1, `기한 지난 2개만 없어지고 2개 남음 (남은 ${c2.life.mat[FOOD]})`); }
// 3) 기한 지난 매물은 못 삼
{ const v = mkValue({ kind: 'stack', item: FOOD, qty: 1 }), P = mkPrice(v, 0), l = await call(B, '/api/market/list', { rid: rid(), kind: 'stack', item: FOOD, qty: 1, margin: 0, want: P });
  sql(db => db.prepare('UPDATE mk_listing SET data = ? WHERE id = ?').run(JSON.stringify({ fx: Date.now() - 1000 }), l.listed.id));
  ok((await call(S, '/api/market/buy', { rid: rid(), id: l.listed.id, want: P }))._s === 409, '기한이 지난 매물은 못 삼'); await call(B, '/api/market/cancel', { rid: rid(), id: l.listed.id }); }

// 4) 장신구: 새것은 안 돎 → 사면 14일 · 직접 만든 것은 처음 낄 때 14일
{ const d = await call(S, '/api/market/dev/item', { tpl: 'ring_copper', q: 'good' }), u = d.item.uuid;
  const it = { kind: 'inst', item: 'ring_copper', data: { q: 'good', o: [{ k: 'attack', z: .75 }] } }, v = mkValue(it), P = mkPrice(v, 0);
  const l = await call(S, '/api/market/list', { rid: rid(), kind: 'inst', inst: u, margin: 0, want: P }); ok(!!l.listed, `새 장신구 등록 (기간 안 돎) ${l.error || ''}`);
  const t0 = Date.now(), b = await call(B, '/api/market/buy', { rid: rid(), id: l.listed.id, want: P }); ok(!!b.bought, '장신구 구매');
  const ex = sql(db => JSON.parse(db.prepare('SELECT data FROM mk_items WHERE uuid = ?').get(u).data).ex); ok(Math.abs(ex - (t0 + WEAR.accDays * DAY)) < 60e3, `산 직후부터 ${WEAR.accDays}일`);
  await call(B, '/api/market/claim', { rid: rid() }); const e = await call(B, '/api/acc/equip', { uuid: u }); ok(!!e.equipped && !e.started, '산 장신구 장착 (기간은 이미 도는 중)');
  // 끝나면 칸에서 빠지고 'worn'
  sql(db => { const r = db.prepare('SELECT data FROM mk_items WHERE uuid = ?').get(u), D = JSON.parse(r.data); D.ex = Date.now() - 1000; db.prepare('UPDATE mk_items SET data = ? WHERE uuid = ?').run(JSON.stringify(D), u); });
  const g = await call(B, '/api/me'), st = sql(db => db.prepare('SELECT state FROM mk_items WHERE uuid = ?').get(u).state);
  ok(!Object.values(g.me.char.life.jw || {}).flat().includes(u) && st === 'worn', `사용 기간이 끝나면 칸에서 빠지고 없어짐 (state ${st})`); }
{ const d = await call(B, '/api/market/dev/item', { tpl: 'ring_copper', q: 'normal' }), u = d.item.uuid, t0 = Date.now();
  const e = await call(B, '/api/acc/equip', { uuid: u }), ex = sql(db => JSON.parse(db.prepare('SELECT data FROM mk_items WHERE uuid = ?').get(u).data).ex);
  ok(e.started === 1 && Math.abs(ex - (t0 + WEAR.accDays * DAY)) < 60e3, '직접 만든 장신구는 처음 낄 때부터 14일');
  await call(B, '/api/acc/unequip', { uuid: u }); const ex2 = sql(db => JSON.parse(db.prepare('SELECT data FROM mk_items WHERE uuid = ?').get(u).data).ex); ok(ex2 === ex, '빼도 기간은 계속 돎 (다시 시작하지 않음)');
  { const L2 = await call(B, '/api/market/list', { rid: rid(), kind: 'inst', inst: u, margin: 0, want: 1 }); ok(L2._s === 400 && /귀속/.test(L2.error || ''), `한 번 착용한 장신구는 귀속 → 경매장 등록 거절 (${L2.error || ''})`); }
  { const x1 = (await call(B, '/api/market/dev/item', { tpl: 'ring_copper', q: 'normal' })).item.uuid, x2 = (await call(B, '/api/market/dev/item', { tpl: 'ring_copper', q: 'normal' })).item.uuid;
    const dm = await call(B, '/api/acc/dismantle', { uuids: [x1, x2] }), left = sql(db => db.prepare('SELECT COUNT(*) n FROM mk_items WHERE uuid IN (?, ?)').get(x1, x2).n); ok(dm.n === 2 && left === 0, `여러 개 한 번에 분해 (${dm.n}개, 남음 ${left})`);
    const x3 = (await call(B, '/api/market/dev/item', { tpl: 'ring_copper', q: 'normal' })).item.uuid, bad = await call(B, '/api/acc/dismantle', { uuids: [x3, 'nope'] }), still = sql(db => db.prepare('SELECT COUNT(*) n FROM mk_items WHERE uuid = ?').get(x3).n); ok(bad._s === 400 && still === 1, '하나라도 안 되면 통째로 거절'); }
  // 되팔면 남은 기간 비율만큼 값이 낮아짐
  const it = { kind: 'inst', item: 'ring_copper', data: { q: 'normal', o: [{ k: 'attack', z: .75 }], ex } }, itNew = { ...it, data: { ...it.data, ex: undefined } };
  ok(mkValue(it) === mkValue(itNew), '14일이 다 남았으면 새것과 같은 값');
  ok(mkValue({ ...it, data: { ...it.data, ex: Date.now() + 3.5 * DAY } }) < mkValue(itNew) * .3, '3.5일 남으면 값이 약 4/14');
  sql(db => { const D = JSON.parse(db.prepare('SELECT data FROM mk_items WHERE uuid = ?').get(u).data); D.ex = Date.now() - 1; db.prepare('UPDATE mk_items SET data = ? WHERE uuid = ?').run(JSON.stringify(D), u); });
  ok((await call(B, '/api/acc/equip', { uuid: u }))._s === 400, '기간이 끝난 장신구는 못 낌'); }
// 5) 효과: 끝난 장신구는 효과 없음 (화면 · 서버 같은 규칙)
{ const c = newCharacter(); c.life.jw = { ring: ['a'] }; c._acc = [{ uuid: 'a', tpl: 'ring_copper', data: { o: [{ k: 'attack', v: 1 }], ex: Date.now() - 1 } }];
  ok(!accFx(c).atkP, '끝난 장신구 옵션은 적용 안 됨'); c._acc[0].data.ex = Date.now() + DAY; ok(accFx(c).atkP > 0, '남은 장신구 옵션은 적용'); }
console.log(fail ? `❌ 사용 기간 시험 ${n - fail}/${n}` : `✅ 사용 기간 시험 ${n}/${n}`); process.exit(fail ? 1 : 0);
