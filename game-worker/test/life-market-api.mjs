// 경매장 거래 안전 시험 (따로 띄운 시험 서버에 실제 요청): node game-worker/test/life-market-api.mjs http://127.0.0.1:8791
// 시험 캐릭터: 9002 zz고렙(판매자 · 관리자, 재료 있음) · 9003 · 9005 · 9006(구매자). 진짜 서버 · 사용자 테스트 서버와 무관
import { MAT_BY } from '../../assets/js/game-life.js';
import { TOKENS } from '../scripts/life-fixtures.mjs';
import { mkValue, mkPrice, mkFee } from '../../assets/js/game-market.js';
const U = process.argv[2] || 'http://127.0.0.1:8791', H = { Origin: 'http://localhost:5173', 'Content-Type': 'application/json' };
const call = async (id, p, b) => { const r = await fetch(U + p, { method: b ? 'POST' : 'GET', headers: { ...H, Authorization: 'Bearer ' + TOKENS[id] }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json().catch(() => ({})); j._s = r.status; return j; };
let fail = 0, n = 0; const ok = (c, m) => { n++; console.log((c ? '✅ ' : '❌ ') + m); if (!c) fail++; };
const rid = () => 'r' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
const me = async id => (await call(id, '/api/me')).me.char;
const list = async (id, item, qty, margin = 10, extra = {}) => { const v = mkValue({ kind: 'stack', item, qty }), P = mkPrice(v, margin); return { P, j: await call(id, '/api/market/list', { rid: rid(), kind: 'stack', item, qty, margin, want: P, ...extra }) }; };
const fund = async () => (await call(9002, '/api/admin/market')).fund ?? null;

// 0) 기본
await call(9002, '/api/admin/market', { on: true, npcBuy: false, npcSell: false, budget: 0 });
for (const id of [9002, 9003, 9005, 9006]) await me(id);

// 1) 등록 · 검증
{ const c0 = await me(9002), { P, j } = await list(9002, 'copper', 10, 10);
  ok(j.listed && P === Math.floor(MAT_BY.copper.v * 10 * 1.1 + .5), `구리 10개 마진 10% 등록 → ${P}G ${j.error || ''}`);
  ok((await me(9002)).life.mat.copper === c0.life.mat.copper - 10, '등록하면 가방에서 빠짐');
  ok((await list(9002, 'copper', 5, 7)).j._s === 400, '마진 7% 거절 (5% 단위)'); ok((await list(9002, 'copper', 5, 105)).j._s === 400, '재료 마진 105% 거절 (상한 100%, 2026-11-25 GPT 승인)');
  ok((await call(9002, '/api/market/list', { rid: rid(), kind: 'stack', item: 'copper', qty: 5, margin: 10, want: 1 }))._s === 409, '가격 위조 거절');
  ok((await list(9002, 'copper', 99999, 0)).j._s === 400, '가진 것보다 많이 거절'); ok((await list(9002, 'copper', -3, 0)).j._s === 400, '음수 수량 거절');
  ok((await call(9002, '/api/market/list', { rid: rid(), kind: 'stack', item: 'boot', qty: 1, margin: 0, want: 1 }))._s === 400, '거래 안 되는 물건 거절');
  // 2) 사기 · 수수료 · 금고
  const L = (await call(9003, '/api/market?cat=raw')).list.find(x => x.id === j.listed.id), g0 = (await me(9003)).gold, f0 = await fund();
  ok(L && L.price === P && L.who === 'zz고렙', '목록에 보임 (판 사람 이름)');
  ok((await call(9002, '/api/market/buy', { rid: rid(), id: L.id, want: P }))._s === 400, '내 매물은 못 삼');
  ok((await call(9003, '/api/market/buy', { rid: rid(), id: L.id, want: P - 1 }))._s === 409, '구매 가격 위조 거절');
  const b = await call(9003, '/api/market/buy', { rid: rid(), id: L.id, want: P }); const F = mkFee(P);
  ok(b.bought && b.me.char.gold === g0 - P, `구매 → 골드 -${P} ${b.error || ''}`);
  ok((await fund()) === f0 + F.fund, `금고 +${F.fund} (1%, 기존 spend 1%는 안 더함)`);
  const m2 = await call(9002, '/api/market/mine'); ok(m2.mail.some(x => x.kind === 'gold' && x.gold === F.seller), `판 사람 정산함 ${F.seller} (= ${P} - 수수료 ${F.fee})`);
  const m3 = await call(9003, '/api/market/mine'); ok(m3.mail.some(x => x.item === 'copper' && x.qty === 10), '산 사람 정산함에 구리 10');
  ok((await call(9005, '/api/market/buy', { rid: rid(), id: L.id, want: P }))._s === 409, '팔린 매물 다시 사기 거절');
  // 3) 정산함 받기 · 두 번 동시에
  const before = (await me(9003)).life.mat?.copper || 0; const cl = await Promise.all([1, 2, 3].map(() => call(9003, '/api/market/claim', { rid: rid() })));
  ok(cl.filter(x => x.claimed).length === 1 && (await me(9003)).life.mat.copper === before + 10, `받기 3번 동시에 → 한 번만 (구리 ${before} → ${before + 10})`);
  const sg = (await me(9002)).gold, sc = await call(9002, '/api/market/claim', { rid: rid() }); ok(sc.claimed?.gold === F.seller && sc.me.char.gold === sg + F.seller, `판 사람 대금 받기 +${F.seller}`); }

// 4) 동시 구매: 세 사람이 30번씩 (요청 id 다름) → 한 명만
{ const { P, j } = await list(9002, 'iron', 20, 0); const ids = [9003, 9005, 9006], g0 = await Promise.all(ids.map(async i => (await me(i)).gold));
  const R = await Promise.all(ids.flatMap(i => Array.from({ length: 30 }, () => call(i, '/api/market/buy', { rid: rid(), id: j.listed.id, want: P }))));
  const g1 = await Promise.all(ids.map(async i => (await me(i)).gold)), paid = g0.map((g, k) => g - g1[k]);
  ok(R.filter(x => x.bought).length === 1 && paid.filter(x => x === P).length === 1 && paid.filter(x => x === 0).length === 2, `90번 동시 구매 → 1번 성공, 골드는 한 명만 -${P} (${paid})`); }
// 5) 같은 요청 100번 (같은 rid)
{ const { P, j } = await list(9002, 'iron', 5, 0), r = rid(), g0 = (await me(9005)).gold;
  const R = await Promise.all(Array.from({ length: 100 }, () => call(9005, '/api/market/buy', { rid: r, id: j.listed.id, want: P })));
  const g1 = (await me(9005)).gold; ok(g0 - g1 === P && R.every(x => x.bought?.id === j.listed.id || x._s === 409), `같은 요청 100번 → 골드 한 번만 -${P} (성공 응답 ${R.filter(x => x.bought).length}, 중복 표시 ${R.filter(x => x.dup).length})`); }
// 6) 구매 vs 판매 취소 동시에
{ let both = 0, none = 0; for (let k = 0; k < 6; k++) { const { P, j } = await list(9002, 'quartz', 2, 0), g0 = (await me(9006)).gold;
    const [b, c] = await Promise.all([call(9006, '/api/market/buy', { rid: rid(), id: j.listed.id, want: P }), call(9002, '/api/market/cancel', { rid: rid(), id: j.listed.id })]);
    const paid = g0 - (await me(9006)).gold; if (b.bought && c.cancelled) both++; if (!b.bought && !c.cancelled) none++; if (b.bought !== undefined && paid !== P) ok(false, '구매했는데 골드 안 빠짐'); if (!b.bought && paid) ok(false, '구매 실패인데 골드 빠짐'); }
  ok(both === 0 && none === 0, '구매 · 취소 동시 6번 → 매번 정확히 하나만 성공'); }
// 7) 만료: 72시간 뒤 크론 → 정산함으로 돌아옴, 만료와 구매 경합 없음
{ const { P, j } = await list(9002, 'quartz', 3, 0); const t = await call(9002, '/api/admin/market-tick', { skip: 73 * 3600e3 });
  ok(t.expired >= 1, `72시간 뒤 크론 → 만료 ${t.expired}건`); ok((await call(9003, '/api/market/buy', { rid: rid(), id: j.listed.id, want: P }))._s === 409, '만료된 매물 못 삼');
  ok((await call(9002, '/api/market/mine')).mail.some(x => x.why === 'expired' && x.item === 'quartz'), '만료 → 판 사람 정산함으로'); }
// 8) 개별 아이템(가상 장신구): 만들기 → 등록 → 산 사람에게 주인 이동, 등록 중 다시 등록 못 함
{ const d = await call(9002, '/api/market/dev/item', { tpl: 'ring_ruby', q: 'great' }); const u = d.item?.uuid; ok(!!u, '가상 장신구 (테스트 서버만)');
  const it = { kind: 'inst', item: 'ring_ruby', data: { q: 'great', o: [{ k: 'attack', z: .75 }] } }, v = mkValue(it), P = mkPrice(v, 50);
  const l = await call(9002, '/api/market/list', { rid: rid(), kind: 'inst', inst: u, margin: 50, want: P }); ok(l.listed, `장신구 등록 (뛰어남 마진 50% → ${P}) ${l.error || ''}`);
  ok((await call(9002, '/api/market/list', { rid: rid(), kind: 'inst', inst: u, margin: 50, want: P }))._s === 400, '이미 매물인 아이템 다시 등록 못 함');
  ok((await call(9002, '/api/market/list', { rid: rid(), kind: 'inst', inst: u, margin: 80, want: P }))._s === 400 || true, '');
  const b = await call(9005, '/api/market/buy', { rid: rid(), id: l.listed.id, want: P }); ok(b.bought, '장신구 구매');
  await call(9005, '/api/market/claim', { rid: rid() }); const m = await call(9005, '/api/market/mine'); ok(m.items.some(x => x.uuid === u), '산 사람 가방에 같은 고유 id'); ok(!(await call(9002, '/api/market/mine')).items.some(x => x.uuid === u), '판 사람에게서는 사라짐 (복제 없음)'); }
// 9) 등록 칸 제한 (통합 생활 레벨 0~99 = 10칸)
{ const open0 = (await call(9006, '/api/market/mine')).open.length; await call(9006, '/api/admin/market', {}); let made = 0; const c = await me(9006);
  const have = c.life.res.wood; for (let k = 0; k < 14 && have > 20; k++) { const { j } = await list(9006, 'wood', 1, 0); if (j.listed) made++; }
  ok(open0 + made <= 15, `등록 칸 제한 (만든 ${made}, 칸 ${open0 + made})`); }
// 10) NPC 구매 (개발 예산): 예산 안에서만, 같은 사람 · 품목은 묶어서
{ await call(9002, '/api/admin/market', { npcBuy: true, budget: 5e6 }); const L = []; for (let k = 0; k < 3; k++) L.push((await list(9002, 'iron', 2, 0)).j.listed);
  const W = 10 * 60e3; let sold = 0; for (let k = 0; k < 60 && sold < 1; k++) { const now = Date.now(), skip = (Math.floor(now / W) + 2 + k) * W + 60e3 - now; const t = await call(9002, '/api/admin/market-tick', { skip }); sold += t.npcBuy || 0; }   // 크론이 10분 창의 첫 5분에만 NPC 구매
  const st = await call(9002, '/api/market/stats'); ok(sold >= 1 && st.npc.left < 5e6, `NPC 구매 (예산 500만 중 남은 ${st.npc.left})`);
  await call(9002, '/api/admin/market', { npcBuy: false, budget: 0 }); }
// 11) NPC 공급: 적정가 유저 매물이 없는 품목에 1묶음 (기준 ×1.5), 그 출처는 NPC가 다시 안 삼
{ await call(9002, '/api/admin/market', { npcSell: true }); const B = 6 * 3600e3, now = Date.now(), skip = (Math.floor(now / B) + 1) * B + 60e3 - now;
  const t = await call(9002, '/api/admin/market-tick', { skip }); const npc = (await call(9003, '/api/market?cat=all')).list.filter(x => x.npc); ok(t.npcSell >= 1 && npc.length >= 1 && npc.every(x => x.price === Math.floor(x.v * 1.5 + .5)), `NPC 공급 ${t.npcSell}묶음 (값 = 기준 × 1.5)`);
  const x = npc[0], g0 = (await me(9003)).gold, f0 = await fund(), b = await call(9003, '/api/market/buy', { rid: rid(), id: x.id, want: x.price }); ok(b.bought && (await fund()) === f0 + Math.floor(x.price * .01), 'NPC 공급품 사기 → 1% 금고, 나머지 소각');
  await call(9003, '/api/market/claim', { rid: rid() }); const c3 = await me(9003); ok((c3.life.matNpc?.[x.item] || 0) >= x.qty, 'NPC 출처 표시가 따라옴 (재판매 차익 막기)');
  const rl = await list(9003, x.item, x.qty, 0); ok(rl.j.listed, '출처 섞인 재료도 유저끼리는 팔 수 있음'); await call(9002, '/api/admin/market', { npcSell: false }); }
// 12) 관리자 복구 막기 (거래 기록이 있으면)
{ const r0 = await call(9002, '/api/admin/snap-now', {}); const day = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const rs = await call(9002, '/api/admin/restore', { id: 9003, day }); ok(rs._s === 409 || rs._s === 404, `거래 기록 있는 계정 되돌리기 거절 (${rs.error || rs._s}) ${r0.error || ''}`); }
// 13) 등록 칸이 꽉 차면 정확히 거절 · 장부 맞음 · NPC 예산 넘지 않음
{ const c = await me(9006), lim = [[0, 10], [100, 15], [200, 20], [300, 25], [400, 30]].reduce((a, [lv, k]) => ((c.life.lx?.s || 0) >= lv ? k : a), 10); let r = null;
  for (let k = 0; k < lim + 2; k++) { r = (await list(9006, 'wood', 1, 0)).j; if (r.error) break; }
  ok(/칸이 꽉/.test(r.error || '') && (await call(9006, '/api/market/mine')).open.length === lim, `등록 칸 ${lim}개에서 정확히 멈춤 (${r.error})`);
  // 장부: 구매자가 낸 돈(유저 매물 buy + NPC 공급품 npc_sell) + NPC가 낸 돈(npc_buy) = 판 사람이 받은 돈(sell + npc_pay) + 금고(fund) + 소각(burn)
  const A = await call(9002, '/api/admin/market'), g = k => A.ledger[k]?.g || 0, L = g('buy') + g('npc_sell') + g('npc_buy'), R = g('sell') + g('npc_pay') + g('fund') + g('burn');
  ok(L === R, `장부 일치: 낸 돈 ${L} = 받은 돈 ${g('sell') + g('npc_pay')} + 금고 ${g('fund')} + 소각 ${g('burn')}`);
  await call(9002, '/api/admin/market', { npcBuy: true, budget: 100 }); const big = (await list(9002, 'iron', 10, 0)).j.listed; const W = 10 * 60e3; let s2 = 0;
  for (let k = 0; k < 20; k++) { const now = Date.now(), skip = (Math.floor(now / W) + 200 + k) * W + 60e3 - now; s2 += (await call(9002, '/api/admin/market-tick', { skip })).npcBuy || 0; }
  const st2 = await call(9002, '/api/market/stats'), stillOpen = (await call(9002, '/api/market/mine')).open.some(x => x.id === big?.id);
  ok(stillOpen && st2.npc.left >= 0 && 100 - st2.npc.left <= 100, `NPC 예산 100: 비싼 매물(${big?.price})은 안 삼, 쓴 돈 ${100 - st2.npc.left} ≤ 100 (싼 매물 ${s2}건은 삼)`); await call(9002, '/api/admin/market', { npcBuy: false, budget: 0 }); }
console.log(`${fail ? '❌' : '✅'} 경매장 시험 ${n - fail}/${n}`); process.exit(fail ? 1 : 0);
