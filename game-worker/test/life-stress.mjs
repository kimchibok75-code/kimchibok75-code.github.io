// 생활 경매장 동시 접속 부하 시험 (2026-11-25 7단계 20번): node game-worker/test/life-stress.mjs <서버> <사본 DB> [동시 수들=5,10,20,30,50] [초=20]
// 동시 연결 N개가 시험 캐릭터 4명을 나눠 쓰며 목록 보기 · 등록 · 사기 · 취소 · 받기를 섞어 보냄 → 오류(5xx) · 응답 시간 · 골드 보존(총합 = 처음 − 소각 − 금고) 확인
import { TOKENS } from '../scripts/life-fixtures.mjs';
import { mkValue, mkPrice } from '../../assets/js/game-market.js';
import { DatabaseSync } from 'node:sqlite';
const U = process.argv[2] || 'http://127.0.0.1:8791', D = new DatabaseSync(process.argv[3]), NS = (process.argv[4] || '5,10,20,30,50').split(',').map(Number), SEC = +(process.argv[5] || 20);
const IDS = [9002, 9003, 9005, 9006], H = { Origin: 'http://localhost:5173', 'Content-Type': 'application/json' };
const call = async (id, p, b) => { const t = performance.now(); const r = await fetch(U + p, { method: b ? 'POST' : 'GET', headers: { ...H, Authorization: 'Bearer ' + TOKENS[id] }, body: b ? JSON.stringify(b) : undefined }).catch(() => null); const j = r ? await r.json().catch(() => ({})) : {}; j._s = r?.status || 0; j._ms = performance.now() - t; return j; };
const rid = () => 'r' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
const goldSum = () => D.prepare(`SELECT SUM(gold) g FROM characters WHERE user_id IN (${IDS})`).get().g;
const mailSum = () => D.prepare(`SELECT COALESCE(SUM(gold), 0) g FROM mk_mail WHERE uid IN (${IDS}) AND claimed IS NULL`).get().g;
const burnFund = () => ({ b: D.prepare("SELECT COALESCE(SUM(gold), 0) g FROM mk_ledger WHERE kind = 'burn'").get().g, f: D.prepare("SELECT COALESCE(SUM(gold), 0) g FROM mk_ledger WHERE kind = 'fund'").get().g });
let fail = 0; const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if (!c) fail++; };
for (const id of IDS) D.prepare('UPDATE characters SET gold = ?, ver = ver + 1 WHERE user_id = ?').run(1e10, id);
await call(9002, '/api/admin/market', { on: true, npcBuy: false, npcSell: false, budget: 0 });
const ITEMS = ['copper', 'iron', 'quartz', 'wood', 'stone'];
// 처음 요청에 들어오는 매일 접속 · 자리 비움 골드를 먼저 받아 둠 (골드 보존 계산에서 빼려고)
for (const id of IDS) { await call(id, '/api/me'); await call(id, '/api/market/claim', { rid: rid() }); await call(id, '/api/market?cat=raw'); }
for (const N of NS) {
  for (const id of IDS) { const j = await call(id, '/api/market/mine'); for (const o of j.open || []) await call(id, '/api/market/cancel', { rid: rid(), id: o.id }); await call(id, '/api/market/claim', { rid: rid() }); }
  const g0 = goldSum() + mailSum(), bf0 = burnFund(), lat = [], st = { ok: 0, e4: 0, e5: 0, net: 0, buy: 0 }; const end = Date.now() + SEC * 1000;
  await Promise.all(Array.from({ length: N }, async (_, w) => { const id = IDS[w % IDS.length];
    while (Date.now() < end) { const r = Math.random(); let j;
      if (r < .45) j = await call(id, '/api/market?cat=raw');
      else if (r < .65) { const it = ITEMS[Math.floor(Math.random() * ITEMS.length)], v = mkValue({ kind: 'stack', item: it, qty: 1 }); j = await call(id, '/api/market/list', { rid: rid(), kind: 'stack', item: it, qty: 1, margin: 0, want: mkPrice(v, 0) }); }
      else if (r < .85) { const L = (await call(id, '/api/market?cat=raw')).list || [], x = L[Math.floor(Math.random() * Math.min(10, L.length))]; if (x) { j = await call(id, '/api/market/buy', { rid: rid(), id: x.id, want: x.price }); if (j.bought) st.buy++; } else continue; }
      else if (r < .93) j = await call(id, '/api/market/claim', { rid: rid() });
      else { const o = ((await call(id, '/api/market/mine')).open || [])[0]; if (!o) continue; j = await call(id, '/api/market/cancel', { rid: rid(), id: o.id }); }
      lat.push(j._ms); if (!j._s) st.net++; else if (j._s >= 500) st.e5++; else if (j._s >= 400) st.e4++; else st.ok++; } }));
  for (const id of IDS) await call(id, '/api/market/claim', { rid: rid() });
  lat.sort((a, b) => a - b); const p = q => Math.round(lat[Math.floor(q * (lat.length - 1))] || 0), bf = burnFund(), g1 = goldSum() + mailSum(), lost = g0 - g1, fee = (bf.b - bf0.b) + (bf.f - bf0.f);
  console.log(`동시 ${N} · ${SEC}초: 요청 ${lat.length} (${Math.round(lat.length / SEC)}/초) · 성공 ${st.ok} · 거절(4xx) ${st.e4} · 서버 오류 ${st.e5} · 연결 실패 ${st.net} · 구매 ${st.buy} · 응답 중간 ${p(.5)}ms · 95% ${p(.95)}ms · 최대 ${p(1)}ms`);
  ok(st.e5 === 0 && st.net === 0, `동시 ${N}: 서버 오류 · 연결 실패 없음`);
  ok(lost === fee, `동시 ${N}: 골드 보존 (줄어든 골드 ${lost.toLocaleString()} = 수수료 ${fee.toLocaleString()})`);
}
process.exit(fail ? 1 : 0);
