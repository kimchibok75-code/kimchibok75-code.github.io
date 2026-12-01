// 경매장 고액 거래 안전 시험 (2026-11-25 7단계 GPT 8번): node game-worker/test/life-market-hv.mjs http://127.0.0.1:8791
// 따로 띄운 시험 서버(사본 DB)만. 수억 골드 장신구 · 가격 범위/정수 · 골드 딱 맞게 · 동시 구매 · 같은 요청 반복 · 정산함 30건 누적 · 골드 보존 · 소유권 · NPC 예산 0 · 관리자 복구 차단
import { TOKENS } from '../scripts/life-fixtures.mjs';
import { mkValue, mkPriceRange, mkFee, mkPrice } from '../../assets/js/game-market.js';
import { recB, RECIPES } from '../../assets/js/game-craft.js';
const U = process.argv[2] || 'http://127.0.0.1:8791', H = { Origin: 'http://localhost:5173', 'Content-Type': 'application/json' };
const call = async (id, p, b) => { const r = await fetch(U + p, { method: b ? 'POST' : 'GET', headers: { ...H, Authorization: 'Bearer ' + TOKENS[id] }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json().catch(() => ({})); j._s = r.status; return j; };
let fail = 0, n = 0; const ok = (c, m) => { n++; console.log((c ? '✅ ' : '❌ ') + m); if (!c) fail++; };
const rid = () => 'r' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
const me = async id => (await call(id, '/api/me')).me.char;
const clear = async id => { for (const o of (await call(id, '/api/market/mine')).open || []) await call(id, '/api/market/cancel', { rid: rid(), id: o.id }); await call(id, '/api/market/claim', { rid: rid() }); };
// 비싼 장신구: 원가가 가장 큰 장신구 제작법 · 전설 · 전투 옵션 최고
const top = RECIPES.filter(r => r.acc).sort((a, b) => recB(b) - recB(a))[0], B = recB(top), OPT = ['attack', 'crit_dmg', 'boss_dmg', 'atk_speed'].map(k => ({ k, v: 1, z: 1 }));
const mkItem = async (id, q = 'legend', o = OPT) => (await call(id, '/api/market/dev/item', { tpl: top.out, q, b: B, o })).item;
const itOf = (q = 'legend', o = OPT) => ({ kind: 'inst', item: top.out, qty: 1, data: { q, b: B, o } });
const listP = (id, uuid, price, extra = {}) => call(id, '/api/market/list', { rid: rid(), kind: 'inst', inst: uuid, price, want: price, ...extra });
await call(9002, '/api/admin/market', { on: true, npcBuy: false, npcSell: false, budget: 0 });
for (const id of [9002, 9003, 9005, 9006]) { await me(id); await clear(id); }
const gdb = process.argv[3];   // 사본 DB 경로 (골드 직접 넣기). 없으면 치트가 되는 9002만 시험
const { DatabaseSync } = await import('node:sqlite'); const D = gdb ? new DatabaseSync(gdb) : null;
const putGold = (uid, g) => D?.prepare('UPDATE characters SET gold = ?, ver = ver + 1 WHERE user_id = ?').run(g, uid);

// 1) 수억 골드 장신구 등록 · 범위
const v = mkValue(itOf()), [lo, hi] = mkPriceRange(itOf(), v);
ok(v >= 1e8, `전설 최고 옵션 ${top.n} 평가 가치 ${v.toLocaleString()} (1억 이상)`);
{ const it = await mkItem(9002); const bad = [hi + 1, lo - 1, hi + .5, -1, 0, 1e16, 'abc', '1e9', NaN, Infinity, 2 ** 53 + 2];
  for (const p of bad) ok((await listP(9002, it.uuid, p))._s >= 400, `가격 ${String(p)} 거절`);
  const r = await listP(9002, it.uuid, hi); ok(!!r.listed && r.listed.price === hi, `최고가 ${hi.toLocaleString()} (평가 × 3) 등록 ${r.error || ''}`);
  ok((await listP(9002, it.uuid, hi))._s === 400, '이미 매물인 아이템 다시 등록 못 함');
  // 2) 골드가 1 모자라면 거절 · 딱 맞으면 성공 · 0이 됨
  if (D) { putGold(9005, hi - 1); ok((await call(9005, '/api/market/buy', { rid: rid(), id: r.listed.id, want: hi }))._s === 400, '골드 1 모자라면 거절 (골드 그대로)');
    ok((await me(9005)).gold === hi - 1, '거절 뒤 골드 그대로');
    putGold(9005, hi); const b = await call(9005, '/api/market/buy', { rid: rid(), id: r.listed.id, want: hi }); ok(b.bought && (await me(9005)).gold === 0, `딱 맞는 골드 ${hi.toLocaleString()}로 구매 → 0`); }
  // 3) 소유권: 산 사람 정산함으로, 판 사람은 그 아이템을 다시 못 올림
  ok((await listP(9002, it.uuid, lo))._s >= 400, '판 사람은 판 아이템을 다시 못 올림');
  const cl = await call(9005, '/api/market/claim', { rid: rid() }); ok(!!cl.claimed, '산 사람 받기');
  const F = mkFee(hi), sg = (await me(9002)).gold, sc = await call(9002, '/api/market/claim', { rid: rid() });
  ok(sc.claimed?.gold === F.seller && (await me(9002)).gold === sg + F.seller, `대금 ${F.seller.toLocaleString()} 받음 (수수료 ${F.fee.toLocaleString()} = 금고 ${F.fund.toLocaleString()} + 소각 ${F.burn.toLocaleString()})`);
  ok(F.seller + F.fee === hi && F.fund + F.burn === F.fee, '골드 보존: 받는 돈 + 수수료 = 가격');
  ok((await listP(9003, it.uuid, lo))._s >= 400, '남의 아이템 등록 거절'); }

// 4) 동시 구매 (세 사람 × 20번) → 한 명만, 골드도 한 명만
if (D) { const it = await mkItem(9002), r = await listP(9002, it.uuid, v); for (const u of [9003, 9005, 9006]) putGold(u, 50e8);
  const R = await Promise.all([9003, 9005, 9006].flatMap(u => Array.from({ length: 20 }, () => call(u, '/api/market/buy', { rid: rid(), id: r.listed.id, want: v }))));
  const paid = await Promise.all([9003, 9005, 9006].map(async u => 50e8 - (await me(u)).gold));
  ok(R.filter(x => x.bought).length === 1 && paid.filter(x => x === v).length === 1 && paid.filter(x => x === 0).length === 2, `수억 매물 60번 동시 구매 → 1번 (${paid.map(x => x.toLocaleString())})`);
  // 5) 같은 요청 id 50번
  const it2 = await mkItem(9002), r2 = await listP(9002, it2.uuid, v), q = rid(), g0 = (await me(9006)).gold;
  const R2 = await Promise.all(Array.from({ length: 50 }, () => call(9006, '/api/market/buy', { rid: q, id: r2.listed.id, want: v })));
  ok(g0 - (await me(9006)).gold === v && R2.filter(x => x._s >= 500).length === 0, `같은 요청 50번 → 골드 한 번만 −${v.toLocaleString()}`);
  for (const u of [9003, 9005, 9006]) await clear(u); await clear(9002); }

// 6) 정산함 누적: 장신구 30개를 팔아 정산함 30건 → 한 번에 받기 (합계 맞음) · 동시 받기 한 번만
if (D) { putGold(9003, 300e8); const P = lo, items = []; for (let i = 0; i < 30; i++) { const it = await mkItem(9002, 'master'); const vv = mkValue(itOf('master')), p = mkPriceRange(itOf('master'), vv)[0]; const r = await listP(9002, it.uuid, p); items.push([r.listed?.id, p]); if (i === 9 || i === 19) await call(9002, '/api/market/claim', { rid: rid() }); }
  let sum = 0, okN = 0; for (const [lid, p] of items) { if (!lid) continue; const b = await call(9003, '/api/market/buy', { rid: rid(), id: lid, want: p }); if (b.bought) { okN++; sum += mkFee(p).seller; } }
  const mail = (await call(9002, '/api/market/mine')).mail.filter(x => x.kind === 'gold'), g0 = (await me(9002)).gold;
  const C = await Promise.all([1, 2, 3, 4].map(() => call(9002, '/api/market/claim', { rid: rid() })));
  ok(okN >= 20 && mail.length === okN, `등록 한도 안에서 ${okN}개 팔림 → 정산함 ${mail.length}건`);
  ok(C.filter(x => x.claimed).length === 1 && (await me(9002)).gold === g0 + sum, `정산함 동시 받기 4번 → 한 번만, 합계 +${sum.toLocaleString()}`);
  await clear(9003); }

// 7) NPC (2026-11-26 사용자 규칙): 예산 0이면 아무것도 안 삼 · 장신구는 품질 상관없이 살 수 있지만 올린 지 6시간 뒤부터 · 비쌀수록 드묾
{ const OC = [{ k: 'hp', v: 1, z: .3 }], d0 = await call(9002, '/api/market/dev/item', { tpl: 'ring_copper', q: 'great', o: OC }), it = d0.item, IT = { kind: 'inst', item: 'ring_copper', qty: 1, data: { q: 'great', o: OC } }, lo = mkPriceRange(IT, mkValue(IT))[0], r = await listP(9002, it.uuid, lo);   // 예산(테스트 상한 하루 5천만 · 1인 20%) 안의 뛰어남 장신구
  await call(9002, '/api/admin/market', { npcBuy: true, budget: 0 }); for (let k = 0; k < 3; k++) await call(9002, '/api/admin/market-tick', { force: 1, skip: 3600e3 * (k + 1) });
  ok(((await call(9002, '/api/market/mine')).open || []).some(o => o.id === r.listed?.id), '예산 0 → NPC가 아무것도 안 삼');
  await call(9002, '/api/admin/market', { npcBuy: true, budget: 5e7 }); for (let k = 0; k < 4; k++) await call(9002, '/api/admin/market-tick', { force: 1, skip: 3600e3 * (k + 1) });
  ok(((await call(9002, '/api/market/mine')).open || []).some(o => o.id === r.listed?.id), '예산이 있어도 올린 지 6시간 전에는 안 삼');
  let sold = false; for (let k = 0; k < 30 && !sold; k++) { await call(9002, '/api/admin/market-tick', { force: 1, skip: 3600e3 * 7 + k * 600e3 }); sold = !((await call(9002, '/api/market/mine')).open || []).some(o => o.id === r.listed?.id); }
  ok(!sold, `2026-11-30 지시서 32: 뛰어남은 6시간이 지나도 NPC가 안 삼 (유저 거래 전용, ${lo.toLocaleString()})`);
  const d1 = await call(9002, '/api/market/dev/item', { tpl: 'ring_copper', q: 'rough', o: OC }), IT1 = { kind: 'inst', item: 'ring_copper', qty: 1, data: { q: 'rough', o: OC } }, lo1 = mkPriceRange(IT1, mkValue(IT1))[0], r1 = await listP(9002, d1.item.uuid, lo1);
  let sold1 = false; for (let k = 0; k < 40 && !sold1; k++) { await call(9002, '/api/admin/market-tick', { force: 1, skip: 3600e3 * 7 + k * 600e3 }); sold1 = !((await call(9002, '/api/market/mine')).open || []).some(o => o.id === r1.listed?.id); }
  ok(sold1, `조잡함 · 원가 이하(${lo1.toLocaleString()})는 6시간 뒤 NPC가 삼`);
  ok((await call(9002, '/api/market/mine')).mail.some(x => x.why === 'npc' && x.gold > 0), 'NPC가 산 대금이 정산함에');
  await call(9002, '/api/admin/market', { npcBuy: false, budget: 0 }); await clear(9002); }
// 8) 관리자 복구: 사본 뒤에 경매장 기록이 있으면 거절
{ await call(9002, '/api/admin/snap-now', {}); const day = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const it = await mkItem(9002, 'great'); await listP(9002, it.uuid, mkPriceRange(itOf('great'), mkValue(itOf('great')))[0]);
  const r = await call(9002, '/api/admin/restore', { id: 9002, day }); ok(r._s === 409, `거래 뒤 복구 → 거절 (${r._s} ${r.error || ''})`); await clear(9002); }

console.log(fail ? `❌ 고액 거래 시험 ${n - fail}/${n}` : `✅ 고액 거래 시험 ${n}/${n}`); process.exit(fail ? 1 : 0);
