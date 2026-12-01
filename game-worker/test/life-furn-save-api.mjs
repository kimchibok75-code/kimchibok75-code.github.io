// 2026-11-26 집 꾸미기 새 편집기: 배치 전체 저장(/api/furn/save) 시험 (따로 띄운 시험 서버)
// node game-worker/test/life-furn-save-api.mjs http://127.0.0.1:8791 <사본 sqlite>
// 시험 캐릭터 9001 (zz새내기, 다른 가구 시험과 안 겹침)
import { TOKENS } from '../scripts/life-fixtures.mjs';
import { CRAFT } from '../../assets/js/game-craft.js';
const U = process.argv[2] || 'http://127.0.0.1:8791', DBP = process.argv[3], H = { Origin: 'http://localhost:5173', 'Content-Type': 'application/json' };
const call = async (id, p, b) => { const r = await fetch(U + p, { method: b ? 'POST' : 'GET', headers: { ...H, Authorization: 'Bearer ' + TOKENS[id] }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json().catch(() => ({})); j._s = r.status; return j; };
let fail = 0, n = 0; const ok = (c, m) => { n++; console.log((c ? '✅ ' : '❌ ') + m); if (!c) fail++; };
const sql = async fn => { const { DatabaseSync } = await import('node:sqlite'); const db = new DatabaseSync(DBP); try { return fn(db); } finally { db.close(); } };
const stOf = u => sql(db => db.prepare('SELECT state FROM mk_items WHERE uuid = ?').get(u)?.state || null);
const ME = 9001, OTHER = 9002;
const me = async () => (await call(ME, '/api/me')).me.char;
const lay = async () => (await me()).life.house.furn;
const save = (layout, extra = {}) => call(ME, '/api/furn/save', { layout, ...extra });
const placedSet = () => sql(db => db.prepare(`SELECT uuid FROM mk_items WHERE owner = ${ME} AND state = 'placed' ORDER BY uuid`).all().map(r => r.uuid).join(','));
const key = L => L.map(p => p.u).sort().join(',');
const rid = () => 'r' + Math.random().toString(36).slice(2, 12);

await call(ME, '/api/seen', {});   // 빈 생활 기록이면 한 번 저장해서 만듦
await sql(db => { const r = db.prepare('SELECT life FROM characters WHERE user_id = ?').get(ME), L = JSON.parse(r.life || '{}');
  L.house = { d: 1, x: 14, y: 14, lv: 2, furn: [] };   // 3단계 6×6 (가구 9개 · 문 (3, 5))
  db.prepare('UPDATE characters SET life = ?, ver = ver + 1 WHERE user_id = ?').run(JSON.stringify(L), ME); db.exec(`DELETE FROM mk_items WHERE owner = ${ME}`); db.exec("DELETE FROM mk_items WHERE uuid = 'svother'");
  const st = db.prepare("INSERT INTO mk_items (uuid, owner, state, tpl, data, at) VALUES (?, ?, ?, ?, ?, 0)");
  for (const [u, t, q, s] of [['sbed', 'furn_bed', 'normal', 'bag'], ['sbed2', 'furn_bed', 'legend', 'bag'], ['srug', 'furn_rug', 'good', 'bag'], ['sart', 'furn_wall_art', 'normal', 'stored'], ['sch1', 'furn_chair', 'normal', 'bag'], ['sch2', 'furn_chair', 'great', 'bag'], ['stab', 'furn_table', 'normal', 'bag'], ['slamp', 'furn_lamp', 'great', 'bag']])
    st.run(u, ME, s, t, JSON.stringify({ q, r: 'make_' + t }));
  st.run('svother', OTHER, 'bag', 'furn_chair', JSON.stringify({ q: 'normal' })); });

// 1) 올바른 저장: 가방 · 보관함 → 설치 한꺼번에
const A = [{ u: 'sbed', x: 0, y: 0, f: 0, r: 0 }, { u: 'stab', x: 3, y: 1, f: 1, r: 1 }, { u: 'srug', x: 0, y: 0 }, { u: 'sart', x: 0, y: -1 }];
const s1 = await save(A, { rid: rid() });
ok(s1._s === 200 && s1.saved === 4 && s1.added === 4, `올바른 배치 저장 (4개) ${s1.error || ''}`);
ok(await placedSet() === 'sart,sbed,srug,stab', `4개 모두 설치 상태 (${await placedSet()})`);
let c = await me(); const t1 = c.life.house.furn.find(p => p.u === 'stab');
ok(c.life.house.furn.length === 4 && t1?.r === 1 && t1?.f === 1 && c.furn.length === 4, '배치 · 방향 · 반전이 그대로 저장되고 효과용 설치 목록도 4개');
const before = JSON.stringify(c.life.house.furn), pBefore = await placedSet();
const same = async () => JSON.stringify(await lay()) === before && await placedSet() === pBefore;
// 2) 거절: 하나라도 어긋나면 통째로 (배치 · 상태 그대로)
let r = await save([...A, { u: 'sch1', x: 0, y: 1 }]); ok(r._s === 400 && /겹/.test(r.error) && await same(), `겹침 거절 → 그대로 (${r.error})`);
r = await save([...A, { u: 'sch1', x: 6, y: 0 }]); ok(r._s === 400 && /밖/.test(r.error) && await same(), `바닥 밖 거절 (${r.error})`);
r = await save([...A, { u: 'sch1', x: 5, y: -2 }]); ok(r._s === 400 && await same(), `음수 바닥 칸 거절 (${r.error})`);
r = await save([...A, { u: 'svother', x: 5, y: 0 }]); ok(r._s === 400 && await same() && await stOf('svother') === 'bag', `남의 가구 거절 (${r.error})`);
r = await save([...A, { u: 'sbed', x: 5, y: 0 }]); ok(r._s === 400 && /두 번/.test(r.error) && await same(), `같은 uuid 두 번 거절 (${r.error})`);
r = await save([...A, { u: 'sbed2', x: 5, y: 0 }]); ok(r._s === 400 && /까지/.test(r.error) && await same(), `종류 한도 넘음 거절 (침대 2개, ${r.error})`);
r = await save([...A, { u: 'sch1', x: 3, y: 5 }]); ok(r._s === 400 && /문 앞/.test(r.error) && await same(), `문 앞 거절 (${r.error})`);
r = await save([...A, { u: 'sch1', x: 1.5, y: 3 }]); ok(r._s === 400 && await same(), `칸이 정수가 아니면 거절 (${r.error})`);
r = await save([...A, { u: 'srug', x: 0, y: 0, r: 1 }].filter((p, i) => i !== 2)); ok(r._s === 400 && await same(), `카펫 돌리기 거절 (${r.error})`);
r = await save([...A, { u: 'nope', x: 5, y: 0 }]); ok(r._s === 400 && await same(), `없는 가구 거절 (${r.error})`);
r = await call(ME, '/api/furn/save', { layout: 'x' }); ok(r._s === 400 && await same(), '배치가 배열이 아니면 거절');
// 갇힌 칸: 6×6에서 문 둘레를 막아 가둠 → 의자 3개 + 테이블로 (0,4)~(2,5)를 막을 수 없으니, 오른쪽 아래 구석 (5,5)을 의자 둘로 막음
r = await save([...A, { u: 'sch1', x: 4, y: 5 }, { u: 'sch2', x: 5, y: 4 }]); ok(r._s === 400 && /갇|들어갈/.test(r.error) && await same(), `갇힌 칸 거절 (${r.error})`);
// 3) 빼면 가방으로 (가방이 꽉 차면 보관함)
const B = A.filter(p => p.u !== 'sbed'); r = await save(B);
ok(r._s === 200 && r.removed === 1 && r.to?.sbed === 'bag' && await stOf('sbed') === 'bag' && key(await lay()) === key(B), `침대를 빼고 저장 → 가방으로 ${r.error || ''}`);
await sql(db => { const st = db.prepare("INSERT INTO mk_items (uuid, owner, state, tpl, data, at) VALUES (?, ?, 'bag', 'furn_lamp', '{}', 0)"); const k = db.prepare(`SELECT COUNT(*) n FROM mk_items WHERE owner = ${ME} AND state = 'bag' AND substr(tpl, 1, 5) = 'furn_'`).get().n; for (let i = k; i < CRAFT.bag; i++) st.run('sfill' + i, ME); });
const C = B.filter(p => p.u !== 'srug'); r = await save(C);
ok(r._s === 200 && r.to?.srug === 'stored' && await stOf('srug') === 'stored', `가방이 꽉 차면 뺀 가구는 보관함으로 ${r.error || ''}`);
// 꽉 찬 가방에서 하나 놓고 하나 빼면: 놓은 자리만큼 가방이 비어서 뺀 것은 가방으로
r = await save([...C.filter(p => p.u !== 'stab'), { u: 'sbed', x: 0, y: 0 }]);
ok(r._s === 200 && r.to?.stab === 'bag' && await stOf('stab') === 'bag' && await stOf('sbed') === 'placed', `가방에서 하나 놓고 하나 빼면 → 빈 자리로 가방 ${r.error || ''}`);
await sql(db => db.exec("DELETE FROM mk_items WHERE uuid LIKE 'sfill%'"));
// 4) 같은 rid 두 번 → 한 번만
const D = [{ u: 'sbed', x: 0, y: 0 }, { u: 'stab', x: 2, y: 3, r: 0 }, { u: 'sart', x: 2, y: -1 }], rd = rid();
const d1 = await save(D, { rid: rd }), d2 = await save(D, { rid: rd });
ok(d1._s === 200 && d2._s === 200 && d2.same === 1 && key(await lay()) === key(D), `같은 저장(rid) 두 번 → 두 번째는 그대로 ${d1.error || ''}`);
// 5) 동시에 다른 배치 두 개 → 하나만 남고 상태와 배치 일치
const E1 = [{ u: 'sbed', x: 0, y: 0 }, { u: 'sch1', x: 5, y: 0 }], E2 = [{ u: 'stab', x: 0, y: 0 }, { u: 'slamp', x: 5, y: 0 }, { u: 'srug', x: 2, y: 2 }];
const [e1, e2] = await Promise.all([save(E1, { rid: rid() }), save(E2, { rid: rid() })]);
c = await me(); const fin = key(c.life.house.furn);
ok((e1._s === 200 || e2._s === 200) && (fin === key(E1) || fin === key(E2)), `동시 저장 두 개 → 둘 중 하나 (${fin}; ${e1._s} · ${e2._s})`);
ok(await placedSet() === fin && c.furn.length === c.life.house.furn.length, `동시 저장 뒤 설치 상태 = 배치 (${await placedSet()})`);
const notPl = await sql(db => db.prepare(`SELECT COUNT(*) n FROM mk_items WHERE owner = ${ME} AND state NOT IN ('placed', 'bag', 'stored')`).get().n); ok(notPl === 0, '없어지거나 이상한 상태가 된 가구 없음');
// 6) 저장 ↔ 경매장 등록 동시 (저장에 들어간 가방 가구) → 하나만
const F = [...c.life.house.furn.map(p => ({ ...p })), ...(fin === key(E1) ? [{ u: 'sch2', x: 3, y: 2 }] : [{ u: 'sch2', x: 3, y: 2 }])];
const [f1, f2] = await Promise.all([save(F, { rid: rid() }), call(ME, '/api/market/list', { rid: rid(), kind: 'inst', inst: 'sch2', margin: 0, want: 1 })]);
c = await me(); const s2 = await stOf('sch2'), in2 = c.life.house.furn.some(p => p.u === 'sch2');
ok(!(f1._s === 200 && f2._s === 200) && (s2 === 'placed') === in2, `저장 ↔ 경매장 등록 동시 → 상태와 배치 일치 (저장 ${f1._s} · 등록 ${f2._s} · 상태 ${s2})`);
// 7) 예전 한 개씩 기능도 그대로
await save([]); ok(await placedSet() === '' && (await lay()).length === 0, '빈 배치 저장 → 모두 가방 · 보관함으로');
const o1 = await call(ME, '/api/furn/place', { uuid: 'sbed', x: 0, y: 0 }), o2 = await call(ME, '/api/furn/move', { uuid: 'sbed', x: 1, y: 0, r: 0 }), o3 = await call(ME, '/api/furn/remove', { uuid: 'sbed' });
ok(o1.placed && o2.moved && o3.removed && await stOf('sbed') === 'bag', `예전 놓기 · 옮기기 · 철거도 그대로 ${o1.error || o2.error || o3.error || ''}`);
// 8) 효과: 저장한 가구만 (설치 목록 = 배치)
const G1 = [{ u: 'slamp', x: 0, y: 0 }, { u: 'sch2', x: 5, y: 0 }]; await save(G1); c = await me();
ok(c.furn.map(x => x.uuid).sort().join(',') === key(G1), `효과 계산용 설치 목록 = 저장한 배치 (${c.furn.map(x => x.tpl)})`);
const room = await call(OTHER, `/api/house/room?id=${ME}`); ok(room.furn?.length === 2, `남의 집 보기도 새 배치 (${room.furn?.length})`);
await save([]);
console.log(fail ? `❌ 가구 저장 시험 ${n - fail}/${n}` : `✅ 가구 저장 시험 ${n}/${n}`); process.exit(fail ? 1 : 0);
