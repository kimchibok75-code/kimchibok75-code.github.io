// 지시서 32 회귀 시험 (2026-11-30): node game-worker/test/life-fix32-api.mjs http://127.0.0.1:8791 <사본 sqlite>
// 화면 보호기 중 손 생활 거절 · 깨우면 다시 됨 · 요청마다 골드 회계 차이 0 · NPC 매입 차익 (가구 · 전설 요리 · 원가 넘는 가격 · 하루 건수) · 채집 간격 · 낚시 일찍 당기기
import { TOKENS } from '../scripts/life-fixtures.mjs';
import { mkValue, mkPriceRange, NPC_MK } from '../../assets/js/game-market.js';
import { outB } from '../../assets/js/game-craft.js';
import { NODES } from '../../assets/js/game-map.js';
import { T } from '../../assets/js/game-rules.js';
const U = process.argv[2] || 'http://127.0.0.1:8791', DBP = process.argv[3], H = { Origin: 'http://localhost:5173', 'Content-Type': 'application/json' };
const call = async (id, p, b) => { const r = await fetch(U + p, { method: b ? 'POST' : 'GET', headers: { ...H, Authorization: 'Bearer ' + TOKENS[id] }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json().catch(() => ({})); j._s = r.status; return j; };
let fail = 0, n = 0; const ok = (c, m) => { n++; console.log((c ? '✅ ' : '❌ ') + m); if (!c) fail++; };
const rid = () => 'r' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
const me = async id => (await call(id, '/api/me')).me.char;
const sql = async fn => { const { DatabaseSync } = await import('node:sqlite'); const db = new DatabaseSync(DBP); try { return fn(db); } finally { db.close(); } };
const setL = (id, f) => sql(db => { const r = db.prepare('SELECT life FROM characters WHERE user_id = ?').get(id), L = JSON.parse(r.life); f(L); db.prepare('UPDATE characters SET life = ?, ver = ver + 1, hunt = \'\' WHERE user_id = ?').run(JSON.stringify(L), id); });
const clear = async id => { for (const o of (await call(id, '/api/market/mine')).open || []) await call(id, '/api/market/cancel', { rid: rid(), id: o.id }); await call(id, '/api/market/claim', { rid: rid() }); };
const U1 = 9003, U2 = 9004, ADM = 9002;   // 9002 = 시험 관리자

// 1) 화면 보호기로 생활 중에는 손 생활 요청을 거절 (같은 시간 두 번 받기 막기) · 깨우면 다시 됨
{ await setL(U1, L => { delete L.sv; L.gatherAt = 0; L.nodes = {}; delete L.fcast; L.fcAt = 0; L.farm.plots = (L.farm.plots || []).map(() => null); });
  const nd = NODES.find(x => !x.off && x.k === 'tree');
  const s1 = await call(U1, '/api/saver', { k: 'life', on: 1 });
  const g1 = await call(U1, '/api/gather', { node: nd.i, x: (nd.x + .5) * T, y: (nd.y + .5) * T }), p1 = await call(U1, '/api/farm/plant', { i: 0 }), j1 = await call(U1, '/api/job/start', {});
  ok(s1._s === 200 && g1._s === 409 && p1._s === 409 && j1._s === 409, `보호기(생활) 중: 채집 ${g1._s} · 심기 ${p1._s} · 알바 ${j1._s} 거절 (409)`);
  await call(U1, '/api/saver', { k: 'life', on: 0 });
  const g2 = await call(U1, '/api/gather', { node: nd.i, x: (nd.x + .5) * T, y: (nd.y + .5) * T });
  ok(g2._s === 200 && g2.amt > 0, `깨우면 다시 채집 됨 ${g2.error || ''}`);
  const g3 = await call(U1, '/api/gather', { node: NODES.find(x => !x.off && x.k === 'tree' && x.i !== nd.i).i, x: 0, y: 0 });
  ok(g3._s === 429 || g3._s === 400, `채집 간격(도구 속도 반영 채집 시간의 80%)보다 빠르면 거절 (${g3._s})`);
  const s2 = await call(U1, '/api/saver', { k: 'hunt', on: 1 }), p2 = await call(U1, '/api/farm/plant', { i: 0 }); await call(U1, '/api/saver', { k: 'hunt', on: 0 });
  ok(p2._s === 200, `사냥 보호기 중에는 텃밭은 그대로 됨 (정상 편의 유지) ${p2.error || ''}`); }

// 2) 골드 회계: 여러 요청 뒤 goldUnk(원인 불명 차이)가 0
{ await setL(U2, L => { L.cnt = { ...(L.cnt || {}) }; delete L.cnt.goldUnk; delete L.cnt.goldUnkN; L.fbag = [{ k: 9001, id: 'f1', len: 20, p: 777, at: 0 }]; });
  await sql(db => db.prepare('UPDATE characters SET gold = 5000000 WHERE user_id = ?').run(U2));
  await call(U2, '/api/fish/sell', { ks: [9001], want: 777 });
  await call(U2, '/api/wish', {}); await call(U2, '/api/pots', { k: 's', n: 1 }); await call(U2, '/api/job/start', {}); await call(U2, '/api/job/quit', {});
  const c = await me(U2); ok(!(c.life.cnt.goldUnk), `여러 요청 뒤 골드 회계 차이 0 (goldUnk ${c.life.cnt.goldUnk || 0}, 횟수 ${c.life.cnt.goldUnkN || 0})`); }

// 3) NPC 매입 차익: 임시 예산 · 가구 · 조잡함인데 원가보다 비싼 가격 → 안 삼 / 원가 이하 → 삼 / 전설 요리 → 안 삼 / 판매자 하루 건수 한도
{ await clear(U1); await call(ADM, '/api/admin/market', { on: true, npcBuy: true, budget: 5e7 });
  const mk = async (tpl, q) => (await call(U1, '/api/market/dev/item', { tpl, q })).item;
  const listAt = async (it, P) => call(U1, '/api/market/list', { rid: rid(), kind: 'inst', inst: it.uuid, price: P, want: P });
  const B = Math.floor(outB.furn_planter), a = await mk('furn_planter', 'rough'), IA = { kind: 'inst', item: 'furn_planter', qty: 1, data: { q: 'rough' } }, [lo, hi] = mkPriceRange(IA, mkValue(IA));
  const la = await listAt(a, lo);   // 조잡함은 등록 가능한 가장 비싼 값도 원가보다 낮음 → 가장 싼 값으로
  const b = await mk('furn_planter', 'normal'), IB = { kind: 'inst', item: 'furn_planter', qty: 1, data: { q: 'normal' } }, [lo2, hi2] = mkPriceRange(IB, mkValue(IB)), over = Math.min(hi2, B + 1000), lb = await listAt(b, over);
  await sql(db => db.prepare("DELETE FROM mk_npc WHERE k <> 'tick'").run());
  for (let k = 0; k < 60; k++) await call(ADM, '/api/admin/market-tick', { force: 1, skip: 3600e3 * 7 + k * 600e3 });
  const open = ((await call(U1, '/api/market/mine')).open || []).map(o => o.id);
  ok(la.listed && !open.includes(la.listed.id), `조잡함 화분 원가 이하(${lo.toLocaleString()} ≤ ${B.toLocaleString()}) → NPC가 삼 ${la.error || ''}`);
  ok(over > B && lb.listed && open.includes(lb.listed.id), `보통 화분을 원가(${B.toLocaleString()})보다 비싸게(${over.toLocaleString()}) 올리면 NPC가 안 삼 ${lb.error || ''}`);
  const [cnt] = await sql(db => db.prepare("SELECT v FROM mk_npc WHERE k = ?").all(`uc:${U1}`).map(r => r.v));
  ok(!cnt || cnt <= NPC_MK.userCnt, `판매자 하루 NPC 판매 건수 ≤ ${NPC_MK.userCnt} (${cnt || 0})`);
  { const c0 = await me(U1), cl = await call(U1, '/api/market/claim', { rid: rid() }), c1 = await me(U1), d = (k, a, b) => (+b.life.cnt[k] || 0) - (+a.life.cnt[k] || 0);   // 지시서 33: NPC 대금 = 새 골드(npcMkG), 유저 거래 대금 = 이전(mkSellG)
    ok(cl.claimed?.gold > 0 && d('npcMkG', c0, c1) > 0 && d('npcMkG', c0, c1) + d('mkSellG', c0, c1) === cl.claimed.gold && !d('goldUnk', c0, c1), `NPC 대금 받기 → npcMkG ${d('npcMkG', c0, c1)} · mkSellG ${d('mkSellG', c0, c1)} · 회계 차이 0`); }
  await call(ADM, '/api/admin/market', { npcBuy: false, budget: 0 }); }

// 4) 지시서 33: 일일 관찰 지표 (같은 모집단 보유액 · 회계 누적 · 에스크로 · 경매장 품질별 · 미식 집중도)
{ const d = await call(ADM, '/api/admin/econ-day-now', {}), M = d.m || {};
  ok(d.n > 0 && M.act7 && Number.isFinite(M.gin) && Number.isFinite(M.gout) && Number.isFinite(M.unk) && Number.isFinite(M.esc) && Array.isArray(M.mk) && M.gm && !M.err, `일일 관찰 지표 쌓임 (활성 7일 ${M.act7?.[0]}명 · 생성 누적 ${M.gin} · 소각 누적 ${M.gout} · 에스크로 ${M.esc} · 경매장 ${M.mk?.length}줄 ${M.err || ''})`); }

console.log(fail ? `❌ 지시서 32 회귀 시험 ${n - fail}/${n}` : `✅ 지시서 32 회귀 시험 ${n}/${n}`); process.exit(fail ? 1 : 0);
