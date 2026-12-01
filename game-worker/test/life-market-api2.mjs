// 경매장 3단계 보완 시험 (2026-11-25 GPT): node game-worker/test/life-market-api2.mjs http://127.0.0.1:8791
// life-market-api.mjs를 먼저 돌린 같은 사본 DB에서. 마진 100% · NPC 갱신 ↔ 유저 구매 동시 · 같은 갱신 차례 중복 · NPC ↔ 유저 동시 구매 · 검색 · 쪽 나누기
import { TOKENS } from '../scripts/life-fixtures.mjs';
import { mkValue, mkPrice, NPC_MK, MK_PAGE, mkFilter } from '../../assets/js/game-market.js';
const U = process.argv[2] || 'http://127.0.0.1:8791', H = { Origin: 'http://localhost:5173', 'Content-Type': 'application/json' };
const call = async (id, p, b) => { const r = await fetch(U + p, { method: b ? 'POST' : 'GET', headers: { ...H, Authorization: 'Bearer ' + TOKENS[id] }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json().catch(() => ({})); j._s = r.status; return j; };
let fail = 0, n = 0; const ok = (c, m) => { n++; console.log((c ? '✅ ' : '❌ ') + m); if (!c) fail++; };
const rid = () => 'r' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
const me = async id => (await call(id, '/api/me')).me.char;
const list = async (id, item, qty, margin = 10) => { const v = mkValue({ kind: 'stack', item, qty }), P = mkPrice(v, margin); return { P, j: await call(id, '/api/market/list', { rid: rid(), kind: 'stack', item, qty, margin, want: P }) }; };
const find = async (f, page = 0) => call(9003, `/api/market?f=${encodeURIComponent(JSON.stringify(f))}&page=${page}`);
const clear = async id => { for (const o of (await call(id, '/api/market/mine')).open || []) await call(id, '/api/market/cancel', { rid: rid(), id: o.id }); await call(id, '/api/market/claim', { rid: rid() }); };
const H1 = NPC_MK.supplyEvery;

// 1) 재료 마진 100% 등록
{ const r = await list(9002, 'copper', 3, 100); ok(r.j.listed && r.P === mkValue({ kind: 'stack', item: 'copper', qty: 3 }) * 2, `구리 마진 100% 등록 → ${r.P}G ${r.j.error || ''}`); await clear(9002); }

// 2) NPC 갱신과 유저 구매를 동시에: 매번 둘 중 하나만 (샀으면 골드 · 물건 둘 다, 아니면 둘 다 그대로)
await call(9002, '/api/admin/market', { npcSell: true, npcBuy: false, budget: 0 });
{ let bad = 0, bought = 0;
  for (let k = 0; k < 6; k++) {
    await call(9002, '/api/admin/market-tick', { force: 1 });
    const L = (await find({ who: 'npc' })).list || []; const x = L[0]; if (!x) { ok(false, 'NPC 매물이 없음'); break; }
    const g0 = (await me(9003)).gold, m0 = ((await call(9003, '/api/market/mine')).mail || []).filter(q => q.why === 'bought').length;
    const [b] = await Promise.all([call(9003, '/api/market/buy', { rid: rid(), id: x.id, want: x.price }), call(9002, '/api/admin/market-tick', { force: 1 })]);
    const g1 = (await me(9003)).gold, m1 = ((await call(9003, '/api/market/mine')).mail || []).filter(q => q.why === 'bought').length;
    if (b.bought) { bought++; if (g0 - g1 !== x.price || m1 !== m0 + 1) bad++; } else if (g1 !== g0 || m1 !== m0) bad++;
  }
  ok(bad === 0, `NPC 갱신 ↔ 유저 구매 동시 6번: 어긋남 ${bad}번 (구매 성공 ${bought}번)`); await call(9003, '/api/market/claim', { rid: rid() }); }

// 3) 같은 갱신 차례를 동시에 두 번: 한 번만 돎 (품목마다 NPC 매물은 하나)
{ const skip = (Math.floor(Date.now() / H1) + 400) * H1 + 60e3 - Date.now();   // 앞 시험이 72시간 뒤 차례까지 썼으므로 그보다 뒤 (차례 번호는 앞으로만 감)
  const R = await Promise.all([1, 2, 3].map(() => call(9002, '/api/admin/market-tick', { skip })));
  const L = (await find({ who: 'npc' })).list || [], per = {}; for (const x of L) per[x.item] = (per[x.item] || 0) + 1;
  ok(R.filter(r => r.npcSell > 0).length === 1 && Object.keys(per).length > 0 && Object.values(per).every(v => v === 1), `같은 차례 3번 동시 → 공급한 응답 ${R.filter(r => r.npcSell > 0).length}개, 품목마다 NPC 매물 ${JSON.stringify(per)}`);
  const again = await call(9002, '/api/admin/market-tick', { skip }); ok(!again.npcSell, '같은 차례를 나중에 또 불러도 안 돎'); }

// 4) 지금 살 수 있는 유저 적정가 매물이 있으면 그 품목은 공급 안 함, 다 팔리면 다음 갱신에 공급
{ const it = 'iron'; await clear(9002); const r = await list(9002, it, 5, 0);
  await call(9002, '/api/admin/market-tick', { force: 1 }); let L = (await find({ who: 'npc', q: '철광석' })).list || [];
  ok(r.j.listed && !L.length, '유저 적정가 철광석이 열려 있으면 NPC 철광석 없음');
  const b = await call(9005, '/api/market/buy', { rid: rid(), id: r.j.listed.id, want: r.P }); await call(9002, '/api/admin/market-tick', { force: 1 }); L = (await find({ who: 'npc', q: '철광석' })).list || [];
  ok(b.bought && L.length === 1, '그 매물이 팔리면 (예전에 있었어도) 다음 갱신에 NPC 철광석 공급'); await call(9005, '/api/market/claim', { rid: rid() }); await call(9002, '/api/market/claim', { rid: rid() }); }
await call(9002, '/api/admin/market', { npcSell: false });

// 5) NPC 구매와 유저 구매를 동시에: 매물은 한 번만 팔리고 판 사람 정산함은 1건만
await clear(9006); await call(9002, '/api/admin/market', { npcBuy: true, budget: 5e6 });
{ let bad = 0, npcN = 0, userN = 0;
  for (let k = 0; k < 20; k++) {
    const r = await list(9006, 'copper', 1, 0); if (!r.j.listed) { if (k < 8) ok(false, '등록 실패 ' + (r.j.error || '')); break; }   // 시험 캐릭터 구리가 떨어지면 거기까지 (8번은 넘어야)
    const ml0 = ((await call(9006, '/api/market/mine')).mail || []).length, g0 = (await me(9005)).gold;
    const wait = ms => new Promise(f => setTimeout(f, ms)), [b] = await Promise.all([wait(Math.random() * 40).then(() => call(9005, '/api/market/buy', { rid: rid(), id: r.j.listed.id, want: r.P })), call(9002, '/api/admin/market-tick', { force: 1, skip: NPC_MK.every + 60e3 })]);
    const mine = await call(9006, '/api/market/mine'), ml1 = (mine.mail || []).length, g1 = (await me(9005)).gold, still = (mine.open || []).some(o => o.id === r.j.listed.id);
    if (b.bought) userN++; else if (!still) npcN++;
    if (still) { await call(9006, '/api/market/cancel', { rid: rid(), id: r.j.listed.id }); if (ml1 !== ml0) bad++; }
    else if (ml1 !== ml0 + 1 || (b.bought ? g0 - g1 !== r.P : g1 !== g0)) bad++;
    await call(9006, '/api/market/claim', { rid: rid() }); await call(9005, '/api/market/claim', { rid: rid() });
  }
  ok(bad === 0, `NPC 구매 ↔ 유저 구매 동시 20번: 어긋남 ${bad}번 (유저 ${userN} · NPC ${npcN})`); }
await call(9002, '/api/admin/market', { npcBuy: false, budget: 0 });

// 6) 검색 · 정렬 · 판매자 · 가격 범위 · 쪽 나누기 (서버 결과 = 같은 규칙으로 화면이 거른 결과)
//    셋째 인자로 사본 DB(sqlite) 경로를 주면 시험 매물 220개를 더 넣어 180개 넘는 '서버 검색' · 여러 쪽을 시험 (NPC 공급 품목이 아닌 목재 · 석재 · 수액 · 송진)
if (process.argv[3]) { const { DatabaseSync } = await import('node:sqlite'); const db = new DatabaseSync(process.argv[3]), now = Date.now();
  const st = db.prepare("INSERT OR IGNORE INTO mk_listing (id, seller, npc, kind, item, qty, data, cat, v, margin, price, status, at, exp, src) VALUES (?, 9001, 0, 'stack', ?, ?, '{}', 'raw', ?, ?, ?, 'open', ?, ?, '')");
  const its = [['wood', 20], ['stone', 30], ['sap', 120], ['resin', 160]]; for (let i = 0; i < 220; i++) { const [it, v] = its[i % 4], q = 1 + (i % 9), m = (i % 6) * 5, val = v * q; st.run('bulk' + i, it, q, val, m, Math.floor(val * (1 + m / 100) + .5), now - i * 1000, now + 864e5); } db.close(); await new Promise(f => setTimeout(f, 10500)); }
{ for (const [id, it] of [[9005, 'stone'], [9005, 'wood'], [9002, 'quartz'], [9003, 'copper'], [9006, 'copper']]) for (let k = 0; k < 30; k++) { const r = await list(id, it, 1 + (k % 4), 5 * (k % 5)); if (!r.j.listed) break; }
  const base = await call(9003, '/api/market'), all = base.list || [], every = [];
  { const r = await find({ min: 0 }); for (let k = 0; k < r.pages; k++) every.push(...(await find({ min: 0 }, k)).list); }   // 서버 전체 (화면 거름 비교용)
  ok(base.total >= all.length && base.full === (base.total <= 180), `조건 없음: ${all.length}개 받음 · 전체 ${base.total} · 다 들어 있음 ${base.full}`);
  const f1 = { q: '구리', sort: 'low', unit: 1 }, r1 = await find(f1), loc = mkFilter(every.length ? every : all, f1);
  ok(r1.total === loc.length && r1.list.every(x => x.item === 'copper') && r1.list.every((x, i, a) => !i || a[i - 1].unit <= x.unit), `'구리' 개당 가격 낮은 순: ${r1.total}개 (화면 거름과 같음 ${loc.length})`);
  const r2 = await find({ sort: 'high' }); ok(r2.list.every((x, i, a) => !i || a[i - 1].price >= x.price), '묶음 가격 높은 순');
  const r3 = await find({ who: 'user', min: 100, max: 5000 }); ok(r3.list.every(x => !x.npc && x.price >= 100 && x.price <= 5000), `유저 · 100~5000원: ${r3.total}개`);
  const r4 = await find({ sort: 'low' }), p1 = await find({ sort: 'low' }, 1);
  if (process.argv[3]) { ok(!base.full && base.total > 180 && all.length === 180, `매물 ${base.total}개 → 화면은 최신 180개만 받고 검색은 서버에서`); const pg = []; for (let k = 0; k < r4.pages; k++) pg.push(...(await find({ sort: 'low' }, k)).list); ok(pg.length === r4.total && new Set(pg.map(x => x.id)).size === pg.length && pg.every((x, i) => !i || pg[i - 1].price <= x.price), `모든 쪽 ${r4.pages}개를 이으면 전체 ${r4.total}개 · 겹침 없음 · 순서 유지`); }
  ok(r4.list.length === Math.min(MK_PAGE, r4.total) && (r4.total <= MK_PAGE ? !p1.list.length : p1.list.length > 0 && !p1.list.some(x => r4.list.some(y => y.id === x.id))), `쪽 나누기: 1쪽 ${r4.list.length}개 · 2쪽 ${p1.list?.length}개 · 전체 ${r4.total} (겹침 없음)`);
  const r5 = await find({ cat: 'acc', slot: 'ring', qual: 'great', opt: 'atkP', optMin: 1 }); ok(r5._s === 200 && r5.list.every(x => x.cat === 'acc'), `장신구 반지 · 뛰어남 · 공격력 ≥1: ${r5.total}개`);
  const bad = await call(9003, '/api/market?f=' + encodeURIComponent('{"q":"' + 'x'.repeat(500) + '","sort":"<script>"}')); ok(bad._s === 200 && Array.isArray(bad.list), '이상한 조건도 오류 없이 (글자 수 자름 · 모르는 정렬은 최신 순)');
  // 사고 나면 검색 기억도 바로 갱신
  const x = r1.list.find(q => q.seller !== 9003 && !q.npc); if (x) { const b = await call(9003, '/api/market/buy', { rid: rid(), id: x.id, want: x.price }); const again = await find(f1); ok(b.bought && !again.list.some(q => q.id === x.id) && again.total === r1.total - 1, '산 매물은 같은 조건 검색에서 바로 빠짐 (조건별 10초 기억 비움)'); } }

console.log(fail ? `❌ 보완 시험 ${n - fail}/${n}` : `✅ 경매장 보완 시험 ${n}/${n}`); process.exit(fail ? 1 : 0);
