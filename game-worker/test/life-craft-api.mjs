// 생활 4단계 제작 · 장신구 시험 (따로 띄운 시험 서버): node game-worker/test/life-craft-api.mjs http://127.0.0.1:8791 <사본 sqlite> <a|b>
//   a: 재료 넣기 → 주문 · 대기열 · 취소 · 받기 · 동시 받기 · 장신구 제작/장착/칸 늘리기/분해/거래 막기 · 가방 꽉 참 → 보관 · 마지막에 주문 하나 남김
//   (서버를 껐다 켬)  b: 남겨 둔 주문이 그대로 있고 시간이 지나 받을 수 있는지 (서버 재시작 · 접속 끊김 동안 진행)
import { TOKENS } from '../scripts/life-fixtures.mjs';
import { REC_BY, salvageOf, CRAFT, cqCap, cqView, recB } from '../../assets/js/game-craft.js';
import { LIFE_DATA } from '../../assets/js/game-life-data.js';
const U = process.argv[2] || 'http://127.0.0.1:8791', DBP = process.argv[3], PH = process.argv[4] || 'a', H = { Origin: 'http://localhost:5173', 'Content-Type': 'application/json' };
const call = async (id, p, b) => { const r = await fetch(U + p, { method: b ? 'POST' : 'GET', headers: { ...H, Authorization: 'Bearer ' + TOKENS[id] }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json().catch(() => ({})); j._s = r.status; return j; };
let fail = 0, n = 0; const ok = (c, m) => { n++; console.log((c ? '✅ ' : '❌ ') + m); if (!c) fail++; };
const me = async id => (await call(id, '/api/me')).me.char;
const rid = () => 'r' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
const sql = async fn => { const { DatabaseSync } = await import('node:sqlite'); const db = new DatabaseSync(DBP); try { return fn(db); } finally { db.close(); } };
const U2 = 9002;

if (PH === 'a') {
  // 0) 시험 재료 · 골드 · 생활 레벨 넣기 (사본 DB에 직접)
  await sql(db => { const r = db.prepare('SELECT life, gold, ver FROM characters WHERE user_id = ?').get(U2), L = JSON.parse(r.life);
    L.mat = { ...(L.mat || {}), copper: 400, quartz: 60, iron: 90, silver: 60, ruby: 10, drop_plain: 30 }; L.res = { ...(L.res || {}), wood: 5000, stone: 5000 }; L.matNpc = {}; L.cq = []; L.acc = {}; L.accBuy = {};
    const lx = L.lx || {}; lx.xp = { fish: 2e4, wood: 3e4, mine: 3e4, farm: 2e4 }; L.lx = lx;   // 대충 Lv.40대
    db.prepare('UPDATE characters SET life = ?, gold = ?, ver = ver + 1 WHERE user_id = ?').run(JSON.stringify(L), 5e7, U2); db.exec(`DELETE FROM mk_items WHERE owner = ${U2}`); });
  const c0 = await me(U2);
  // 1) 주문: 재료 · 골드가 먼저 빠짐, 대기열 3칸, 수량 1~20, 레벨 · 재료 모자라면 거절
  ok((await call(U2, '/api/craft/order', { r: 'make_plank', n: 101 }))._s === 400 && (await call(U2, '/api/craft/order', { r: 'make_ring_copper', n: 21 }))._s === 400, '가공 101개 · 장신구 21개 거절');
  ok((await call(U2, '/api/craft/order', { r: 'make_special_ingot', n: 1 }))._s === 400, '재료 없음 · 레벨 모자람 거절 (미스릴 주괴)');
  const o1 = await call(U2, '/api/craft/order', { r: 'make_ingot', n: 20 }); const c1 = o1.me?.char;
  ok(o1.order && c1.life.mat.copper === 400 - 60 && c1.gold === c0.gold - 100 * 20, `일반 주괴 20개 주문 → 구리 -60 · 골드 -2,000 ${o1.error || ''}`);
  const o2 = await call(U2, '/api/craft/order', { r: 'make_cut_quartz', n: 10 }), o3 = await call(U2, '/api/craft/order', { r: 'make_plank', n: 5 });
  const cap = cqCap(o3.me.char), extra = []; for (let k = 1; k < cap; k++) extra.push(await call(U2, '/api/craft/order', { r: 'make_plank', n: 1 }));   // 2026-11-25 공방 · 세공소 대기열 따로
  const full = await call(U2, '/api/craft/order', { r: 'make_plank', n: 1 }), jw = await call(U2, '/api/craft/order', { r: 'make_cut_quartz', n: 1 });
  ok(o2.order && o3.order && extra.every(x => x.order) && full._s === 400 && /공방 대기열/.test(full.error || ''), `공방 대기열 ${cap}칸 (통합 생활 Lv.175부터 4칸) 다음 주문 거절`);
  ok(!!jw.order, `공방이 꽉 차도 세공소는 따로 주문 가능 ${jw.error || ''}`); if (jw.order) extra.push(jw);
  const V0 = cqView(jw.me?.char || o3.me.char, Date.now()); ok(V0.find(o => o.id === o1.order.id)?.started && V0.find(o => o.id === o3.order.id)?.started, '세공소 주괴 · 공방 판자가 동시에 만들어짐');
  for (const x of extra) await call(U2, '/api/craft/cancel', { id: x.order.id });
  const o4 = await call(U2, '/api/craft/order', { r: 'make_plank', n: 5 }), b3 = await me(U2), cc = await call(U2, '/api/craft/cancel', { id: o4.order?.id });   // o3은 공방 첫 주문이라 이미 시작 → 뒤에 넣은 주문으로 ok(cc.cancelled && cc.me.char.life.res.wood === b3.life.res.wood + 15 && cc.me.char.gold === b3.gold + 100, `시작 전 주문 취소 → 목재 +15 · 골드 +100 돌려받음 (${cc.error || ''} 목재 ${b3.life.res.wood}→${cc.me?.char.life.res.wood} 골드 ${b3.gold}→${cc.me?.char.gold})`);
  ok(!(await me(U2)).life.cq.some(o => 'seed' in o), '제작 씨앗은 화면에 안 보냄');
  // 2) 시간이 지나야 받음 · 받기는 한 번만 (동시 5번)
  let cl = await call(U2, '/api/craft/claim', {}); ok(!Object.keys(cl.claimed?.mats || {}).length, '아직 안 끝나면 받을 것 없음');
  await call(U2, '/api/craft/dev/skip', { ms: 95e3 });   // 95초: 주괴 9개 끝
  const C5 = await Promise.all([1, 2, 3, 4, 5].map(() => call(U2, '/api/craft/claim', {}))), ing = (await me(U2)).life.mat.ingot || 0;
  const got5 = C5.filter(x => x.claimed?.mats?.ingot); ok(ing >= 9 && got5.length === 1 && got5[0].claimed.mats.ingot === ing, `95초 뒤 동시 받기 5번 → 한 번만 (주괴 ${ing}개, 제작 레벨로 빨라지면 9개보다 많음 · 받은 응답 ${C5.filter(x => x.claimed?.mats?.ingot).length})`);
  await call(U2, '/api/craft/dev/skip', { ms: 400e3 }); cl = await call(U2, '/api/craft/claim', {});
  ok((cl.me.char.life.mat.ingot === 20) && cl.me.char.life.mat.cut_quartz === 10 && !cl.me.char.life.cq.length, '나머지 주괴 11 + 수정 세공석 10 · 대기열 비움');
  const current = await call(U2, '/api/craft/order', { r: 'make_ingot', n: 5 });
  const beforeCancel = await me(U2);
  const currentView = cqView(beforeCancel, Date.now()).find(x => x.id === current.order.id);
  await call(U2, '/api/craft/dev/skip', { ms: currentView.sec });
  const stopped = await call(U2, '/api/craft/cancel', { id: current.order.id });
  ok(stopped.cancelled && stopped.ready === 1 && stopped.refund === 400
    && stopped.me.char.life.mat.copper === beforeCancel.life.mat.copper + 12, '진행 중 취소 → 완성품 1개 보존 · 미완성 4개 재료와 골드 환급');
  const afterCancel = await call(U2, '/api/craft/claim', {});
  ok(afterCancel.claimed?.mats?.ingot === 1, '진행 중 취소 후 완성품을 한 번 수령');
  // 3) 장신구: 구리 반지 3개 (주괴 12 + 세공석 2) → mk_items 3개, 결과 고정 · 두 번 안 생김
  const r1 = await call(U2, '/api/craft/order', { r: 'make_ring_copper', n: 1 }); ok(r1.order, `구리 반지 주문 ${r1.error || ''}`);
  await call(U2, '/api/craft/dev/skip', { ms: 31e3 }); const [a1, a2] = await Promise.all([call(U2, '/api/craft/claim', {}), call(U2, '/api/craft/claim', {})]);
  const L1 = (await call(U2, '/api/acc')).items; ok(L1.length === 1 && [a1, a2].filter(x => x.claimed?.items?.length).length === 1, `반지 1개만 생김 (동시 받기 2번)`);
  const ring = L1[0]; ok(ring.data.q && Array.isArray(ring.data.o) && ring.data.o.length === LIFE_DATA.quality.find(q => q.id === ring.data.q).opts && ring.data.maker === 'zz고렙' && ring.data.b === recB(REC_BY.make_ring_copper), `품질 ${ring.data.q} · 옵션 ${ring.data.o.length}개 · 제작자 · 원가 B ${ring.data.b}`);
  // 4) 장착 · 칸 · 거래/분해 막기
  const e1 = await call(U2, '/api/acc/equip', { uuid: ring.uuid }); ok(e1.equipped && e1.me.char.acc.length === 1, '장착 → 내 정보에 장신구 효과용 데이터');
  ok((await call(U2, '/api/market/list', { rid: rid(), kind: 'inst', inst: ring.uuid, margin: 0, want: 1 }))._s === 400, '장착 중 경매장 등록 거절');
  ok((await call(U2, '/api/acc/dismantle', { uuid: ring.uuid }))._s === 400, '장착 중 분해 거절');
  await sql(db => { const st = db.prepare("INSERT INTO mk_items (uuid, owner, state, tpl, data, at) VALUES (?, ?, 'bag', 'ring_copper', ?, 0)"); for (let i = 0; i < 2; i++) st.run('trng' + i, U2, JSON.stringify({ q: 'normal', o: [{ k: 'attack', v: 1, z: .5 }], b: 17400, r: 'make_ring_copper' })); });
  await call(U2, '/api/acc/equip', { uuid: 'trng0' }); ok((await call(U2, '/api/acc/equip', { uuid: 'trng1' }))._s === 400, '반지 2칸이 꽉 차면 거절');
  const g4 = (await me(U2)).gold, sl = await call(U2, '/api/acc/slot', { t: 'ring' }); ok(sl.n === 3 && sl.me.char.gold === g4 - LIFE_DATA.slots[0].cost, `반지 칸 3 (값 ${LIFE_DATA.slots[0].cost.toLocaleString()})`);
  ok((await call(U2, '/api/acc/equip', { uuid: 'trng1' })).equipped, '늘린 칸에 장착'); ok((await call(U2, '/api/acc/slot', { t: 'ear' }))._s === 400, '귀걸이는 1칸이 최대');
  const sw = await call(U2, '/api/acc/equip', { uuid: 'trng9' }); ok(sw._s === 400, '없는 장신구 장착 거절');
  const un = await call(U2, '/api/acc/unequip', { uuid: 'trng0' }); ok(un.unequipped && !un.me.char.life.jw.ring.includes('trng0'), '해제');
  // 동시: 같은 반지 장착 + 분해
  const [q1, q2] = await Promise.all([call(U2, '/api/acc/equip', { uuid: 'trng0' }), call(U2, '/api/acc/dismantle', { uuid: 'trng0' })]);
  const st0 = await sql(db => db.prepare("SELECT state FROM mk_items WHERE uuid = 'trng0'").get());
  ok(!!q1.equipped !== !!q2.dismantled && ((q1.equipped && st0?.state === 'equip') || (q2.dismantled && !st0)), `같은 반지 장착 ↔ 분해 동시 → 하나만 (${q1.equipped ? '장착' : '분해'})`);
  // 분해: 30% (주괴 12 → 3, 세공석 2 → 0)
  await call(U2, '/api/acc/unequip', { uuid: 'trng1' }); const i0 = (await me(U2)).life.mat.ingot || 0, ds = await call(U2, '/api/acc/dismantle', { uuid: 'trng1' });
  ok(ds.back?.ingot === 3 && !ds.back?.cut_quartz && ds.me.char.life.mat.ingot === i0 + 3, `분해 → 주괴 +3 (12×30%), 세공석 0 (2×30% 내림) ${JSON.stringify(ds.back)}`);
  ok(JSON.stringify(salvageOf('make_ring_copper')) === JSON.stringify([['ingot', 3]]), '분해 규칙: 넣은 것보다 많이 안 나옴');
  // 5) 가방 100개 → 완성품 보관 → 꺼내기 거절
  await sql(db => { const st = db.prepare("INSERT INTO mk_items (uuid, owner, state, tpl, data, at) VALUES (?, ?, 'bag', 'ear_copper', '{}', 0)"); for (let i = 0; i < CRAFT.bag; i++) st.run('tfill' + i, U2);
    const r = db.prepare('SELECT life FROM characters WHERE user_id = ?').get(U2), L = JSON.parse(r.life); L.mat.ingot = (L.mat.ingot || 0) + 40; L.mat.cut_quartz = (L.mat.cut_quartz || 0) + 10; db.prepare('UPDATE characters SET life = ?, ver = ver + 1 WHERE user_id = ?').run(JSON.stringify(L), U2); });
  await call(U2, '/api/craft/order', { r: 'make_ring_copper', n: 1 }); await call(U2, '/api/craft/dev/skip', { ms: 31e3 }); const cs = await call(U2, '/api/craft/claim', {});
  ok(cs.claimed?.items?.[0]?.state === 'stored', '가방이 꽉 차면 완성품 보관함으로'); ok((await call(U2, '/api/acc/take', { uuid: cs.claimed.items[0].uuid }))._s === 400, '가방이 꽉 차면 꺼내기 거절');
  await sql(db => db.exec(`DELETE FROM mk_items WHERE uuid LIKE 'tfill%'`)); ok((await call(U2, '/api/acc/take', { uuid: cs.claimed.items[0].uuid })).taken, '자리가 나면 꺼냄');
  // 6) NPC 출처 재료 → 제작품도 NPC 출처 (분해해도 따라감)
  await sql(db => { const r = db.prepare('SELECT life FROM characters WHERE user_id = ?').get(U2), L = JSON.parse(r.life); L.matNpc = { copper: 30 }; db.prepare('UPDATE characters SET life = ?, ver = ver + 1 WHERE user_id = ?').run(JSON.stringify(L), U2); });
  await call(U2, '/api/craft/order', { r: 'make_ingot', n: 10 }); await call(U2, '/api/craft/dev/skip', { ms: 101e3 }); const cn = await call(U2, '/api/craft/claim', {});
  ok((cn.me.char.life.matNpc?.ingot || 0) >= 10, `NPC 구리 30개로 만든 주괴 10개 → NPC 출처 주괴 ${cn.me.char.life.matNpc?.ingot}`);
  // 7) 다음 단계(b)용: 주문 하나 남기고 끝 (서버를 껐다 켬)
  const left = await call(U2, '/api/craft/order', { r: 'make_ingot_iron', n: 3 }); ok(left.order, '서버 재시작 시험용 주문 (철 주괴 3개)');
} else {
  // 서버를 껐다 켠 뒤: 주문이 그대로 · 시간이 흐른 만큼 받음
  const c = await me(U2), o = c.life.cq?.find(x => x.r === 'make_ingot_iron'); ok(!!o && o.n === 3, '서버 재시작 뒤에도 주문이 그대로');
  const i0 = c.life.mat.ingot || 0; await call(U2, '/api/craft/dev/skip', { ms: 31e3 }); const cl = await call(U2, '/api/craft/claim', {});
  ok(cl.claimed?.mats?.ingot === 3 * REC_BY.make_ingot_iron.qty && cl.me.char.life.mat.ingot === i0 + 3 * REC_BY.make_ingot_iron.qty, '접속을 끊은 동안(시간이 흐른 만큼) 끝난 3개를 받음');
}
console.log(fail ? `❌ 제작 시험(${PH}) ${n - fail}/${n}` : `✅ 제작 시험(${PH}) ${n}/${n}`); process.exit(fail ? 1 : 0);
