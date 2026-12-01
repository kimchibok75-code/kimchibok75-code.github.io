// 요리 3칸 · 🌟 전설 요리 서버 시험 (2026-11-26, 따로 띄운 시험 서버): node game-worker/test/life-legend-api.mjs http://127.0.0.1:8791 <사본 sqlite>
import { TOKENS } from '../scripts/life-fixtures.mjs';
import { FISH_BY } from '../../assets/js/game-rules.js';
import { LXP_TOTAL } from '../../assets/js/game-life.js';
const U = process.argv[2] || 'http://127.0.0.1:8791', DBP = process.argv[3], H = { Origin: 'http://localhost:5173', 'Content-Type': 'application/json' };
const call = async (id, p, b) => { const r = await fetch(U + p, { method: b ? 'POST' : 'GET', headers: { ...H, Authorization: 'Bearer ' + TOKENS[id] }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json().catch(() => ({})); j._s = r.status; return j; };
let fail = 0, n = 0; const ok = (c, m) => { n++; console.log((c ? '✅ ' : '❌ ') + m); if (!c) fail++; };
const me = async id => (await call(id, '/api/me')).me.char;
const sql = async fn => { const { DatabaseSync } = await import('node:sqlite'); const db = new DatabaseSync(DBP); try { return fn(db); } finally { db.close(); } };
const U5 = 9005, dragon = FISH_BY.f32, carp = FISH_BY.f26;
await sql(db => { const r = db.prepare('SELECT life FROM characters WHERE user_id = ?').get(U5), L = JSON.parse(r.life);
  L.fbag = [{ k: 71, id: 'f26', len: carp.min, p: 5000, at: 0 }, { k: 72, id: 'f32', len: dragon.max, p: 2500000, at: 0 }];
  L.mat = { fish_rare: 50, grain: 50, fruit: 50, vegetable: 50, sap: 10, food_fish_stew: 2, food_herb_salad: 1, food_fruit_tea: 1, food_deluxe: 1 }; L.fexp = {}; L.food = null; L.lure = {}; L.cq = [];
  db.prepare('UPDATE characters SET life = ?, gold = ?, ver = ver + 1 WHERE user_id = ?').run(JSON.stringify(L), 1e9, U5); db.exec(`DELETE FROM mk_items WHERE owner = ${U5}`); });
// 2) 요리 3칸
const eat = (id, drop) => call(U5, '/api/food/use', { id, drop });
const e1 = await eat('food_fish_stew'), e2 = await eat('food_herb_salad'), e3 = await eat('food_fruit_tea');
ok(e3.food?.length === 3 && e1._s === 200 && e2._s === 200, `요리 3개 동시에 ${e3.error || ''}`);
const e4 = await eat('food_deluxe'); ok(e4._s === 409 && (await me(U5)).life.mat.food_deluxe === 1, '4번째는 뺄 효과를 고르지 않으면 거절 (요리 그대로)');
const e5 = await eat('food_deluxe', 'food_herb_salad'); ok(e5.food?.length === 3 && e5.food.some(f => f.id === 'food_deluxe') && !e5.food.some(f => f.id === 'food_herb_salad'), '고른 효과(채소 샐러드)를 빼고 새 요리');
const t0 = e5.food.find(f => f.id === 'food_fish_stew').until, e6 = await eat('food_fish_stew'); ok(e6.food?.length === 3 && e6.food.find(f => f.id === 'food_fish_stew').until >= t0, '같은 요리를 또 먹으면 시간만 다시 (칸 그대로)');
ok((await eat('food_fish_stew'))._s === 400, '다 먹으면 거절');
// 5) 🌟 전설 요리 v2 (2026-11-30): 전설 물고기 하나 + 전설 작물 하나 → 대기열 30분 → 받을 때 옵션 → 먹으면 미식 스펙
await sql(db => { const r = db.prepare('SELECT life FROM characters WHERE user_id = ?').get(U5), L = JSON.parse(r.life);
  L.fbag = [{ k: 81, id: 'f32', len: 300, p: 5e7, at: 0 }, { k: 82, id: 'f26', len: 300, p: 7e5, at: 0 }, { k: 83, id: 'f26', len: 50, p: 7e5, at: 0 }, { k: 84, id: 'f1', len: 20, p: 1, at: 0 }];
  L.farm.bag = [{ k: 91, id: 'c40', g: 100, p: 5e7, at: 0 }, { k: 92, id: 'c35', g: 100, p: 7e5, at: 0 }, { k: 93, id: 'c36', g: 100, p: 5e7, at: 0 }, { k: 94, id: 'c1', g: 100, p: 1, at: 0 }];
  delete L.ldb; delete L.ldr; delete L.ldi; delete L.gm; L.food = null; L.lx = { ...(L.lx || {}), xp: { ...(L.lx?.xp || {}), cook: 0 } }; db.prepare('UPDATE characters SET life = ?, ver = ver + 1 WHERE user_id = ?').run(JSON.stringify(L), U5); });
const it = (...a) => ({ items: a.map(([t, k]) => ({ t, k })) });
ok((await call(U5, '/api/ldish/cook', it(['f', 84], ['c', 91])))._s === 400 && (await call(U5, '/api/ldish/cook', it(['f', 81], ['c', 94])))._s === 400 && (await call(U5, '/api/ldish/cook', it(['f', 81])))._s === 400, '전설이 아니거나 1개면 거절');
ok((await call(U5, '/api/ldish/cook', it(['f', 81], ['f', 82])))._s === 400 && (await call(U5, '/api/ldish/cook', it(['c', 91], ['c', 92])))._s === 400, '물고기끼리 · 작물끼리는 거절 (물고기 하나 + 작물 하나만)');
ok((await call(U5, '/api/ldish/cook', it(['f', 81], ['c', 91])))._s === 400, '요리 Lv.40 아래면 거절');
await sql(db => db.prepare("UPDATE characters SET life = json_set(life, '$.lx.xp.cook', ?), ver = ver + 1 WHERE user_id = ?").run(LXP_TOTAL[40], U5));
const k1 = await call(U5, '/api/ldish/cook', it(['f', 81], ['c', 91])), m1 = await me(U5);
ok(k1.order?.ld === 'f32_c40' && !m1.life.fbag.some(x => x.k === 81) && !m1.life.farm.bag.some(x => x.k === 91) && !(m1.life.ldi || []).length, `물고기 + 열매 → 대기열 · 재료 사라짐 ${k1.error || ''}`);
const kc = await call(U5, '/api/ldish/cook', it(['f', 82], ['c', 92])); await call(U5, '/api/craft/cancel', { id: kc.order?.id }); const mc = await me(U5);
ok(kc.order?.ld === 'f26_c35' && mc.life.fbag.some(x => x.k === 82) && mc.life.farm.bag.some(x => x.k === 92), `물고기 + 작물 주문 · 시작 전 취소 → 둘 다 돌려받음 ${kc.error || ''}`);
await call(U5, '/api/craft/dev/skip', { ms: 3600e3 }); const cl1 = await call(U5, '/api/craft/claim', { bld: 'restaurant' }), r1 = cl1.claimed?.ld?.[0], mm = await me(U5);
ok(r1?.id === 'f32_c40' && r1.fresh === 1 && r1.o?.length >= 1 && r1.s === 1 && mm.life.ldi?.length === 1 && mm.life.ldr?.f32_c40, `받으면 옵션 ${r1?.o?.length}개 · 점수 ${r1?.s} · 도감에 기록 ${cl1.error || ''}`);
await call(U5, '/api/ldish/cook', it(['c', 92], ['f', 82])); await call(U5, '/api/craft/dev/skip', { ms: 3600e3 }); const r2 = (await call(U5, '/api/craft/claim', { bld: 'restaurant' })).claimed?.ld?.[0];
ok(r2?.id === 'f26_c35' && r2.fresh === 1 && r2.s < .2, `값싼 재료 → 낮은 점수 ${r2?.s}`);
const k = mm.life.ldi[0].k, eA = await call(U5, '/api/ldish/eat', { k }), m4 = await me(U5), sum = Object.values(m4.life.gm || {}).reduce((a, v) => a + v, 0);
ok(eA.ldEat?.d === 'f32_c40' && sum > 0 && m4.life.cnt.ld_f32_c40 === 1 && !m4.life.ldi.some(x => x.k === k) && !m4.life.titles.some(t => t.startsWith('ld_')), `먹으면 미식 스펙에 쌓임 (${JSON.stringify(m4.life.gm)}) · 칭호 없음 ${eA.error || ''}`);
ok((await call(U5, '/api/ldish/eat', { k }))._s === 400, '다 먹은 것은 거절');
await call(U5, '/api/ldish/cook', it(['f', 83], ['c', 93])); await call(U5, '/api/craft/dev/skip', { ms: 3600e3 }); const r3 = (await call(U5, '/api/craft/claim', { bld: 'restaurant' })).claimed?.ld?.[0], m5 = await me(U5);
ok(r3?.id === 'meh' && r3.meh === 1 && r3.fresh === 1 && r3.combo === 'f26_c36' && m5.life.ldm?.f26_c36 && !m5.life.ldr?.f26_c36 && m5.life.ldi.some(x => x.d === 'meh'), `숨겨진 레시피가 아닌 조합 → 그저 그런 전설 요리 · 도감에 안 올라감 (점수 ${r3?.s})`);
// 2026-11-30 전설 요리 경매장: 올리기 → 취소 → 받기 = 다시 가방 / 다른 사람이 사면 그 사람 가방으로
{ const { mkValue, mkPrice } = await import('../../assets/js/game-market.js'), rid = () => 'r' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
  for (const o of (await call(U5, '/api/market/mine')).open || []) await call(U5, '/api/market/cancel', { rid: rid(), id: o.id }); await call(U5, '/api/market/claim', { rid: rid() });   // 앞 시험에서 꽉 찬 등록 칸 비우기
  const m0 = await me(U5), x = m0.life.ldi[0], it = { kind: 'inst', item: 'ld_' + x.d, data: { s: x.s, ...(x.iv ? { iv: x.iv } : {}) } }, P = mkPrice(mkValue(it), 0);
  const l1 = await call(U5, '/api/market/list', { rid: rid(), kind: 'ld', inst: String(x.k), margin: 0, want: P }), m1 = await me(U5);
  ok(!!l1.listed && !m1.life.ldi.some(y => y.k === x.k) && x.iv > 0 && mkValue(it) === x.iv, `전설 요리 경매장 등록 (가방에서 빠짐, 기준 가치 = 재료 두 개 + 제작비 ${x.iv}) ${l1.error || ''}`);
  await call(U5, '/api/market/cancel', { rid: rid(), id: l1.listed?.id }); await call(U5, '/api/market/claim', { rid: rid() }); const m2 = await me(U5);
  ok(m2.life.ldi.some(y => y.d === x.d && JSON.stringify(y.o) === JSON.stringify(x.o)), '취소하고 받으면 같은 옵션 그대로 가방에');
  const y = m2.life.ldi.find(z => z.d === x.d && JSON.stringify(z.o) === JSON.stringify(x.o)), l2 = await call(U5, '/api/market/list', { rid: rid(), kind: 'ld', inst: String(y.k), margin: 0, want: P });
  await sql(db => db.prepare('UPDATE characters SET gold = gold + ? WHERE user_id = 9006').run(P * 2));
  const bb = await call(9006, '/api/market/buy', { rid: rid(), id: l2.listed?.id, want: P }); await call(9006, '/api/market/claim', { rid: rid() }); const mb = await me(9006);
  ok(!!bb.bought && (mb.life.ldi || []).some(z => z.d === x.d && JSON.stringify(z.o) === JSON.stringify(x.o)), `다른 사람이 사면 그 사람 전설 요리 가방으로 ${bb.error || ''}`); }
console.log(fail ? `❌ 요리 3칸 · 전설 요리 서버 시험 ${n - fail}/${n}` : `✅ 요리 3칸 · 전설 요리 서버 시험 ${n}/${n}`); process.exit(fail ? 1 : 0);
