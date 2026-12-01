// 생활 5단계 하우징 · 가구 시험 (따로 띄운 시험 서버): node game-worker/test/life-furn-api.mjs http://127.0.0.1:8791 <사본 sqlite> <a|b>
//   a: 가구 제작(품질만 · 옵션 없음 · 20개 상한) → 설치 · 이동 · 반전 · 철거 · 배치 규칙 · 설치 중 판매/분해 막기 · 동시 요청 · 같은 요청 반복
//      · 가방 꽉 참 → 보관함 · 집 단계 올려도 배치 유지 · 남의 집 보기 · 마지막에 배치를 남김 (서버를 껐다 켬)
//   b: 재시작 뒤에도 배치 · 설치 상태 그대로
import { TOKENS } from '../scripts/life-fixtures.mjs';
import { CRAFT } from '../../assets/js/game-craft.js';
const U = process.argv[2] || 'http://127.0.0.1:8791', DBP = process.argv[3], PH = process.argv[4] || 'a', H = { Origin: 'http://localhost:5173', 'Content-Type': 'application/json' };
const call = async (id, p, b) => { const r = await fetch(U + p, { method: b ? 'POST' : 'GET', headers: { ...H, Authorization: 'Bearer ' + TOKENS[id] }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json().catch(() => ({})); j._s = r.status; return j; };
let fail = 0, n = 0; const ok = (c, m) => { n++; console.log((c ? '✅ ' : '❌ ') + m); if (!c) fail++; };
const me = async id => (await call(id, '/api/me')).me.char;
const rid = () => 'r' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
const sql = async fn => { const { DatabaseSync } = await import('node:sqlite'); const db = new DatabaseSync(DBP); try { return fn(db); } finally { db.close(); } };
const stOf = u => sql(db => db.prepare('SELECT state FROM mk_items WHERE uuid = ?').get(u)?.state || null);
const U2 = 9006, OTHER = 9002;   // 9002는 제작 시험(a → 재시작 → b)이 쓰므로 가구 시험은 9006

if (PH === 'a') {
  await sql(db => { const r = db.prepare('SELECT life FROM characters WHERE user_id = ?').get(U2), L = JSON.parse(r.life);
    L.mat = { ...(L.mat || {}), plank: 300, cloth: 60, leather: 30, ingot: 40, cut_quartz: 20 }; L.res = { ...(L.res || {}), wood: 9e6, stone: 9e6 }; L.cq = []; L.matNpc = {};
    L.house = { d: 1, x: 10, y: 10, lv: 2, furn: [] };   // 3단계 6×6 (가구 9개)
    db.prepare('UPDATE characters SET life = ?, gold = ?, ver = ver + 1 WHERE user_id = ?').run(JSON.stringify(L), 5e9, U2); db.exec(`DELETE FROM mk_items WHERE owner = ${U2}`);
    const st = db.prepare("INSERT INTO mk_items (uuid, owner, state, tpl, data, at) VALUES (?, ?, 'bag', ?, ?, 0)");
    for (const [u, t, q] of [['fbed', 'furn_bed', 'normal'], ['fbed2', 'furn_bed', 'legend'], ['frug', 'furn_rug', 'good'], ['fart', 'furn_wall_art', 'normal'], ['fch1', 'furn_chair', 'normal'], ['fch2', 'furn_chair', 'legend'], ['fch3', 'furn_chair', 'rough'], ['ftab', 'furn_table', 'normal'], ['flamp', 'furn_lamp', 'great']])
      st.run(u, U2, t, JSON.stringify({ q, r: 'make_' + t, maker: 'zz고렙' })); });
  // 1) 제작: 품질만 (옵션 없음) · 주문 20개 상한
  ok((await call(U2, '/api/craft/order', { r: 'make_furn_chair', n: 21 }))._s === 400, '가구 21개 주문 거절 (20개까지)');
  const o = await call(U2, '/api/craft/order', { r: 'make_furn_chair', n: 2 }); ok(o.order, `의자 2개 주문 ${o.error || ''}`);
  await call(U2, '/api/craft/dev/skip', { ms: 3600e3 }); const cl = await call(U2, '/api/craft/claim', {}), it = cl.claimed?.items || [];
  ok(it.length === 2 && it.every(x => x.q && !x.o?.length && x.tpl === 'furn_chair'), `의자 2개 → 품질만 (${it.map(x => x.q).join(', ')}) · 옵션 없음`);
  // 2) 설치 · 규칙
  const p1 = await call(U2, '/api/furn/place', { uuid: 'fbed', x: 0, y: 0, f: 0 });
  ok(p1.placed && await stOf('fbed') === 'placed' && p1.me.char.furn.some(x => x.uuid === 'fbed') && p1.me.char.life.house.furn.length === 1, `침대 설치 → 상태 placed · 배치 1 ${p1.error || ''}`);
  ok((await call(U2, '/api/furn/place', { uuid: 'ftab', x: 5, y: 0 }))._s === 400, '바닥 밖 거절');
  ok((await call(U2, '/api/furn/place', { uuid: 'ftab', x: 0, y: 1 }))._s === 400, '다른 가구와 겹침 거절');
  ok((await call(U2, '/api/furn/place', { uuid: 'fch1', x: 3, y: 5 }))._s === 400, '문 앞 칸 거절');
  ok((await call(U2, '/api/furn/place', { uuid: 'fbed2', x: 3, y: 0 }))._s === 400, '침대는 1개까지 (종류 한도)');
  ok((await call(U2, '/api/furn/place', { uuid: 'fart', x: 0, y: 0 }))._s === 400 && (await call(U2, '/api/furn/place', { uuid: 'fart', x: 0, y: -1 })).placed, '벽 장식은 벽 줄에만');
  ok((await call(U2, '/api/furn/place', { uuid: 'frug', x: 0, y: 0 })).placed, '카펫은 가구 밑에 깔 수 있음');
  ok((await call(U2, '/api/furn/place', { uuid: 'nope', x: 3, y: 0 }))._s === 400, '없는 가구 거절');
  // 3) 설치 중 판매 · 분해 · 장착 막기
  ok((await call(U2, '/api/market/list', { rid: rid(), kind: 'inst', inst: 'fbed', margin: 0, want: 1 }))._s === 400, '설치 중 경매장 등록 거절');
  ok((await call(U2, '/api/acc/dismantle', { uuid: 'fbed' }))._s === 400 && (await call(U2, '/api/acc/equip', { uuid: 'fch1' }))._s === 400, '설치 중 분해 거절 · 가구는 장신구로 장착 못 함');
  // 4) 이동 · 반전 (실패하면 원래 자리)
  const mv = await call(U2, '/api/furn/move', { uuid: 'fbed', x: 0, y: 0, f: 1 }); ok(mv.moved && mv.me.char.life.house.furn.find(p => p.u === 'fbed').f === 1, '좌우 반전');
  const bad = await call(U2, '/api/furn/move', { uuid: 'fbed', x: 3, y: 4 }); const pb = (await me(U2)).life.house.furn.find(p => p.u === 'fbed');
  ok(bad._s === 400 && pb.x === 0 && pb.y === 0, '안 되는 자리로 옮기기 거절 → 원래 자리 그대로');
  // 5) 동시: 같은 가구 설치 ↔ 경매장 등록 / 설치 ↔ 분해 / 같은 설치 두 번 / 이동 ↔ 철거
  const [a1, a2] = await Promise.all([call(U2, '/api/furn/place', { uuid: 'fch1', x: 5, y: 0 }), call(U2, '/api/market/list', { rid: rid(), kind: 'inst', inst: 'fch1', margin: 0, want: 1 })]);
  let c = await me(U2), s1 = await stOf('fch1'), inF = c.life.house.furn.some(p => p.u === 'fch1');
  ok(!!a1.placed !== (a2._s === 200), `설치 ↔ 등록 동시 → 하나만 (설치 ${!!a1.placed} · 등록 ${a2._s})`);
  ok((s1 === 'placed') === inF, `설치 상태와 배치가 일치 (상태 ${s1} · 배치 ${inF})`);
  const [b1, b2] = await Promise.all([call(U2, '/api/furn/place', { uuid: 'fch2', x: 5, y: 4 }), call(U2, '/api/acc/dismantle', { uuid: 'fch2' })]);
  c = await me(U2); const s2 = await stOf('fch2'), in2 = c.life.house.furn.some(p => p.u === 'fch2');
  ok(!!b1.placed !== !!b2.dismantled && (s2 === 'placed') === in2 && (b2.dismantled ? !s2 && !in2 : true), `설치 ↔ 분해 동시 → 하나만 (${b1.placed ? '설치' : '분해'})`);
  const [d1, d2] = await Promise.all([call(U2, '/api/furn/place', { uuid: 'ftab', x: 3, y: 1 }), call(U2, '/api/furn/place', { uuid: 'ftab', x: 3, y: 1 })]);
  c = await me(U2); ok([d1, d2].filter(x => x.placed).length === 1 && c.life.house.furn.filter(p => p.u === 'ftab').length <= 1, `같은 설치 요청 두 번 → 한 번만 (${c.life.house.furn.filter(p => p.u === 'ftab').length}개)`);
  const [e1, e2] = await Promise.all([call(U2, '/api/furn/move', { uuid: 'fart', x: 2, y: -1 }), call(U2, '/api/furn/remove', { uuid: 'fart' })]);
  c = await me(U2); const s3 = await stOf('fart'), in3 = c.life.house.furn.some(p => p.u === 'fart');
  ok((e1.moved || e2.removed) && (s3 === 'placed') === in3, `이동 ↔ 철거 동시 → 상태와 배치 일치 (${s3} · ${in3})`);
  // 5-2) 2026-11-25 돌리기 (r 0~3, 바닥 가구만, 90 · 270도면 가로 · 세로가 바뀜)
  const fOf = async u => (await me(U2)).life.house.furn.find(p => p.u === u);
  if (!(await fOf('ftab'))) await call(U2, '/api/furn/place', { uuid: 'ftab', x: 3, y: 1 });
  const t0 = await fOf('ftab'), rt = await call(U2, '/api/furn/move', { uuid: 'ftab', x: t0.x, y: t0.y, f: 0, r: 1 }), t1 = await fOf('ftab');
  ok(rt.moved && rt.r === 1 && t1.r === 1 && t1.x === t0.x && t1.y === t0.y, `놓은 뒤 돌리기: 테이블 90도 (같은 자리) ${rt.error || ''}`);
  const pl = await call(U2, '/api/furn/place', { uuid: 'flamp', x: 1, y: 4, r: 2 })   /* 2026-11-26 침대 2×3 → 조명 자리 (2,3) → (1,4) */; ok(pl.placed && (await fOf('flamp'))?.r === 2, `놓기 전에 돌리기: 조명 180도로 설치 ${pl.error || ''}`);
  const blk = await call(U2, '/api/furn/place', { uuid: 'fch3', x: t1.x + 1, y: t1.y }); ok(blk.placed, `테이블이 돌아서 빈 칸(${t1.x + 1},${t1.y})에 의자 설치 ${blk.error || ''}`);
  const back = await call(U2, '/api/furn/move', { uuid: 'ftab', x: t1.x, y: t1.y, r: 0 }); ok(back._s === 400 && (await fOf('ftab')).r === 1, `다시 0도로 돌리면 의자와 겹침 → 거절, 방향 그대로 (${back.error || ''})`);
  ok((await call(U2, '/api/furn/move', { uuid: 'frug', x: 0, y: 0, r: 1 }))._s === 400 && !(await fOf('frug')).r, '카펫은 돌리기 거절');
  ok((await call(U2, '/api/furn/move', { uuid: 'fart', x: (await fOf('fart'))?.x ?? 0, y: -1, r: 3 }))._s === 400 || !(await fOf('fart')), '벽 장식은 돌리기 거절');
  ok((await call(U2, '/api/furn/move', { uuid: 'ftab', x: t1.x, y: t1.y, r: 5 }))._s === 400 && (await call(U2, '/api/furn/move', { uuid: 'ftab', x: t1.x, y: t1.y, r: 'x' }))._s === 400 && (await call(U2, '/api/furn/move', { uuid: 'ftab', x: t1.x, y: t1.y, r: 1.5 }))._s === 400, '방향 값이 이상하면 거절 (5 · 글자 · 1.5)');
  const outB = await call(U2, '/api/furn/move', { uuid: 'ftab', x: 5, y: 3, r: 0 }); ok(outB._s === 400 && (await fOf('ftab')).x === t1.x, `0도(2×1)로 오른쪽 끝(x 5)은 바닥 밖 → 거절 (${outB.error || ''})`);
  const mvk = await call(U2, '/api/furn/move', { uuid: 'flamp', x: 2, y: 4 }); ok(mvk.moved && (await fOf('flamp')).r === 2, `방향 없이 옮기면 지금 방향 그대로 ${mvk.error || ''}`);
  const [g1, g2] = await Promise.all([call(U2, '/api/furn/move', { uuid: 'fch3', x: t1.x + 1, y: t1.y, r: 1 }), call(U2, '/api/furn/remove', { uuid: 'fch3' })]);
  c = await me(U2); const s4 = await stOf('fch3'), in4 = c.life.house.furn.filter(p => p.u === 'fch3');
  ok((g1.moved || g2.removed) && (s4 === 'placed') === (in4.length === 1) && in4.length <= 1, `돌리기 ↔ 철거 동시 → 상태와 배치 일치 (${s4} · 배치 ${in4.length})`);
  const [h1, h2] = await Promise.all([call(U2, '/api/furn/move', { uuid: 'flamp', x: 2, y: 2, r: 1 }), call(U2, '/api/furn/move', { uuid: 'flamp', x: 2, y: 2, r: 3 })]);
  c = await me(U2); const lp = c.life.house.furn.filter(p => p.u === 'flamp');
  ok(lp.length === 1 && [1, 3].includes(lp[0].r) && (h1.moved || h2.moved), `돌리기 두 번 동시 → 배치 하나, 방향은 둘 중 하나 (${lp.map(p => p.r)})`);
  await call(U2, '/api/furn/move', { uuid: 'flamp', x: 2, y: 2, r: 2 });   // 재시작 시험(b)용: 조명 180도 · 테이블 90도로 남김
  // 6) 철거 → 가방 / 가방 꽉 차면 보관함
  const r1 = await call(U2, '/api/furn/remove', { uuid: 'frug' }); ok(r1.removed && r1.to === 'bag' && await stOf('frug') === 'bag', '철거 → 가방');
  await call(U2, '/api/furn/place', { uuid: 'frug', x: 0, y: 0 });
  await sql(db => { const st = db.prepare("INSERT INTO mk_items (uuid, owner, state, tpl, data, at) VALUES (?, ?, 'bag', 'furn_lamp', '{}', 0)"); const k = db.prepare("SELECT COUNT(*) n FROM mk_items WHERE owner = ? AND state = 'bag' AND substr(tpl, 1, 5) = 'furn_'").get(U2).n;   /* 2026-11-25 6단계: 가구 가방은 따로 100칸 */ for (let i = k; i < CRAFT.bag; i++) st.run('ffill' + i, U2); });
  const r2 = await call(U2, '/api/furn/remove', { uuid: 'frug' }); ok(r2.removed && r2.to === 'stored' && await stOf('frug') === 'stored', '가방이 꽉 차면 철거한 가구는 보관함으로');
  const p2 = await call(U2, '/api/furn/place', { uuid: 'frug', x: 0, y: 0 }); ok(p2.placed, '보관함의 가구도 바로 설치');
  await sql(db => db.exec("DELETE FROM mk_items WHERE uuid LIKE 'ffill%'"));
  // 7) 효과: 설치한 것만 · 같은 종류는 가장 좋은 하나
  c = await me(U2); ok(c.furn.length === c.life.house.furn.length && c.furn.every(x => x.tpl), `내 정보의 설치 가구 ${c.furn.length}개 = 배치 수`);
  // 8) 집 단계 올리기: 배치 그대로 (넓어지기만 함)
  await sql(db => db.prepare("UPDATE characters SET gold = gold + 1e8, life = json_set(life, '$.mat.fine_plank', 99, '$.mat.ingot', 99, '$.mat.brick', 999, '$.res.wood', 99999, '$.res.stone', 99999), ver = ver + 1 WHERE user_id = ?").run(U2));   /* 2026-11-26 집 단계에 가공품 필요 */
  const before = JSON.stringify(c.life.house.furn), up = await call(U2, '/api/house/up', {}); const c8 = up.me?.char;
  ok(up._s === 200 && c8.life.house.lv === 3 && JSON.stringify(c8.life.house.furn) === before, `집 4단계로 올려도 배치 그대로 ${up.error || ''}`);
  ok(c8.life.house.furn.find(p => p.u === 'ftab')?.r === 1 && c8.life.house.furn.find(p => p.u === 'flamp')?.r === 2, '집을 올려도 돌린 방향 그대로 (테이블 90도 · 조명 180도)');
  // 8-2) 수조에 물고기 (2026-11-26 사용자): 가방 → 수조, 다시 넣으면 서로 바꿈, 꺼내면 가방으로, 남의 집 보기에도 물고기
  { const aq = (await call(U2, '/api/market/dev/item', { tpl: 'furn_aquarium', q: 'good', o: [] })).item; let pl = null;
    for (let y = 0; y < 6 && !pl?.placed; y++) for (let x = 0; x < 6 && !pl?.placed; x++) pl = await call(U2, '/api/furn/place', { uuid: aq.uuid, x, y });
    await sql(db => db.prepare("UPDATE characters SET life = json_set(life, '$.fbag', json(?)), ver = ver + 1 WHERE user_id = ?").run(JSON.stringify([{ k: 901, id: 'f1', len: 30, p: 100, at: 1 }, { k: 902, id: 'f2', len: 40, p: 200, at: 1 }]), U2));
    const a1 = await call(U2, '/api/house/aq', { u: aq.uuid, k: 901 }); ok(pl?.placed && a1.aq?.k === 901 && !a1.me.char.life.fbag.some(f => f.k === 901), `수조에 물고기 넣기 → 가방에서 빠짐 ${a1.error || ''}`);
    const a2 = await call(U2, '/api/house/aq', { u: aq.uuid, k: 902 }); ok(a2.aq?.k === 902 && a2.me.char.life.fbag.some(f => f.k === 901), '다른 물고기를 넣으면 예전 물고기는 가방으로');
    ok((await call(U2, '/api/house/aq', { u: 'ftab', k: 901 }))._s === 400, '수조가 아닌 가구에는 못 넣음');
    ok((await call(OTHER, '/api/house/aq', { u: aq.uuid, k: 901 }))._s === 400, '남의 수조에는 못 넣음');
    const rm = await call(OTHER, `/api/house/room?id=${U2}`); ok(rm.furn.find(p => p.u === aq.uuid)?.aq?.id === 'f2', '남의 집 보기에도 수조 물고기');
    const a3 = await call(U2, '/api/house/aq', { u: aq.uuid, take: 1 }); ok(a3.aq === null && a3.me.char.life.fbag.some(f => f.k === 902), '꺼내면 가방으로');
    await call(U2, '/api/furn/remove', { uuid: aq.uuid }); }
  // 9) 남의 집 보기 (단계 · 가구 · 품질)
  const room = await call(OTHER, `/api/house/room?id=${U2}`); ok(room.lv === 3 && room.furn.length === c8.life.house.furn.length && room.furn.every(p => p.tpl && p.q), `남의 집 보기: 가구 ${room.furn.length}개 (종류 · 품질)`);
  // 10) 다른 사람 아이템 · 배치는 못 건드림
  ok((await call(OTHER, '/api/furn/remove', { uuid: 'fbed' }))._s === 400 && await stOf('fbed') === 'placed', '다른 사람은 내 가구를 철거 못 함');
  ok(room.furn.find(p => p.u === 'ftab')?.r === 1, '남의 집 보기에도 돌린 방향');
  // 11) 2026-11-25 예전 배치(침대 2×3 시절)가 새 크기(1×2)에서 갇힌 칸이 생기면 → 그 가구만 보관함으로 (지우지 않음), 다음 요청 때 저절로
  const L3 = 9004; await call(L3, '/api/seen', {});   // 예전 형식 캐릭터: 한 번 저장해서 생활 기록을 만듦
  await sql(db => { const r = db.prepare('SELECT life FROM characters WHERE user_id = ?').get(L3), L = JSON.parse(r.life || '{}');
    L.house = { d: 1, x: 12, y: 12, lv: 0, furn: [{ u: 'lgbed', x: 0, y: 0, f: 0 }, { u: 'lgsofa', x: 1, y: 0, f: 0, r: 1 }, { u: 'lgward', x: 3, y: 3, f: 0 }] };   // 2026-11-26 침대 1×2 → 2×3: 예전엔 맞던 소파(1,0 세로)가 새 침대와 겹침
    db.prepare('UPDATE characters SET life = ?, ver = ver + 1 WHERE user_id = ?').run(JSON.stringify(L), L3); db.exec(`DELETE FROM mk_items WHERE owner = ${L3}`);
    const st = db.prepare("INSERT INTO mk_items (uuid, owner, state, tpl, data, at) VALUES (?, ?, 'placed', ?, ?, 0)"); for (const [u, t] of [['lgbed', 'furn_bed'], ['lgsofa', 'furn_sofa'], ['lgward', 'furn_wardrobe']]) st.run(u, L3, t, JSON.stringify({ q: 'normal' })); });
  const lg = await call(L3, '/api/seen', {}), lf = lg.me?.char?.life?.house?.furn || [];
  ok(lg._s === 200 && lg.furnOut === 1 && lf.length === 2 && !lf.some(p => p.u === 'lgsofa'), `안 맞게 된 소파만 배치에서 빠짐 (알림 ${lg.furnOut} · 남은 배치 ${lf.map(p => p.u)}) ${lg.error || ''}`);
  ok(await stOf('lgsofa') === 'stored' && await stOf('lgbed') === 'placed' && await stOf('lgward') === 'placed', '빠진 소파는 보관함(stored)에 그대로 · 지워지지 않음');
  const lg2 = await call(L3, '/api/seen', {}); ok(!lg2.furnOut && (lg2.me?.char?.life?.house?.furn || []).length === 2, '다음 요청부터는 그대로 (한 번만 옮김)');
} else {
  const c = await me(U2); ok(c.life.house.furn.length >= 3 && c.furn.length === c.life.house.furn.length, `서버 재시작 뒤에도 배치 ${c.life.house.furn.length}개 그대로`);
  const st = await sql(db => db.prepare(`SELECT COUNT(*) n FROM mk_items WHERE owner = ${U2} AND state = 'placed'`).get().n); ok(st === c.life.house.furn.length, `설치 상태 아이템 ${st}개 = 배치 수`);
  const fr = u => c.life.house.furn.find(p => p.u === u)?.r; ok(fr('ftab') === 1 && fr('flamp') === 2, `서버 재시작 · 다시 접속해도 돌린 방향 그대로 (테이블 ${fr('ftab')} · 조명 ${fr('flamp')})`);
  ok(await sql(db => db.prepare("SELECT state FROM mk_items WHERE uuid = 'lgsofa'").get()?.state) === 'stored', '예전 배치에서 빠진 소파도 보관함에 그대로');
}
console.log(fail ? `❌ 가구 시험(${PH}) ${n - fail}/${n}` : `✅ 가구 시험(${PH}) ${n}/${n}`); process.exit(fail ? 1 : 0);
