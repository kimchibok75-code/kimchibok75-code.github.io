// 🤖 클로드AI 고급 재료 판매 (2026-12-29 사용자: 얻어서 파는 게 아니라 올려 주는 시스템)
//   하루 4번 (한국 0 · 6 · 12 · 18시 10분, 정각 집계와 안 겹치게) 값을 다시 계산하고, 안 팔린 것은 내리고 새로 올림. 한 매물 5~30개
//   개당 값 = 다른 유저들의 경매장 거래 · 완료된 길드 의뢰 · 지금 올린 매물 평균 × 품목별 구매력 × 서버 전체 구매력
//     · 튀는 값(가운데의 3배 밖)은 뺌, 최근일수록 크게 침. 기록이 적거나 한 사람뿐이면 비슷한 재료들의 시세 배율과 섞음
//     · 기록이 없으면 '기준 가치 ↔ 실제 시세' 추세선으로 어림 · 원석과 세공석은 같은 물건으로 보고 같이 계산 · 재료가 그걸로 만든 가공품보다 비싸지 않게
//     · 클로드AI 자기 거래는 평균에서 뺌 (자기 값을 따라 끝없이 오르내리지 않게) · 한 번에 ±20%까지 · 기준 가치 밑으로는 안 내림
//     · 품목별 구매력: 지난번에 올린 것이 빨리 팔리면 오르고, 안 팔리면 내림 / 전체 구매력: 최근 하루 거래 금액 ÷ 7일 하루 평균
//   판 골드는 아무에게도 안 감 (1% 금고 · 나머지 소각, market.js mkBuyH의 src 'bot') → 클로드AI가 부자가 되지 않음
import { MAT_BY, ECON_OF } from '../../assets/js/game-life.js';
import { RECIPES } from '../../assets/js/game-craft.js';
import { mkCatOf, mkStackOk } from '../../assets/js/game-market.js';
export const BSTK = { nick: '클로드AI', every: 6 * 3600e3, kst: 9 * 3600e3 - 10 * 60e3, lots: 8, qty: [5, 30], lotMax: 1.5e8, days: 45, half: 14 * 864e5, trim: 3, step: .2, mult: [.6, 1.6], power: [.9, 1.1] };
const DROP = new Set(['전리품', '보스 소재']), PROC_LOW = new Set(['plank', 'ingot', 'brick']), RAW_LOW = new Set(['fiber', 'pearl']);
// 고급 재료 = 원물 t2 위 · 고급 가공품 · 전리품과 보스 소재는 t3 위
export const stockItems = () => Object.values(MAT_BY).filter(m => mkStackOk(m.id) && !m.food && !m.tk && !m.pet && (m.type === '가공품' ? !PROC_LOW.has(m.id) : m.type === '원물' ? (/^t[2-5]$/.test(ECON_OF[m.id] || '') && !RAW_LOW.has(m.id)) : DROP.has(m.type) && /^t[3-5]$/.test(ECON_OF[m.id] || ''))).map(m => m.id);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const CUT = id => (id.startsWith('cut_') ? id.slice(4) : id), CUT_K = 1.05;   // 세공석 = 원석 1개로 만듦
// rows: [{item, u 개당, q 수량, at, who, open}] → {품목: {unit, n, users}}
export function stockPrices(rows, at) {
  const by = {}; for (const r of rows) if (r.u > 0 && MAT_BY[r.item]) (by[CUT(r.item)] ||= []).push(r);
  const raw = {};
  for (const [id, L0] of Object.entries(by)) {
    const L = L0.map(r => ({ ...r, w: Math.sqrt(Math.min(r.q, 20)) * .5 ** (Math.max(0, at - r.at) / BSTK.half) * (r.open ? .5 : 1) })).sort((a, b) => a.u - b.u);
    const per = {}; for (const r of L) per[r.who] = (per[r.who] || 0) + r.w; for (const r of L) r.w /= Math.sqrt(per[r.who]);   // 한 사람이 여러 번 거래해도 그만큼 다 치지는 않음 (값 조작 막기)
    const half = L.reduce((a, r) => a + r.w, 0) / 2;
    let a = 0, m = L.at(-1).u; for (const r of L) if ((a += r.w) >= half) { m = r.u; break; }
    const K = L.filter(r => r.u >= m / BSTK.trim && r.u <= m * BSTK.trim), w = K.reduce((s, r) => s + r.w, 0);
    raw[id] = { unit: K.reduce((s, r) => s + r.u * r.w, 0) / w, n: K.length, users: new Set(K.map(r => r.who)).size, e: K.reduce((s, r) => s + Math.min(1, r.q / 10), 0) };   // e = 1 ~ 2개짜리 거래는 조금만 믿음
  }
  // 추세선: ln(시세) = a + b × ln(기준 가치). 싼 재료일수록 기준 가치보다 훨씬 비싸게 거래돼서 배율 하나로는 비싼 재료가 터무니없어짐
  const pts = Object.entries(raw).filter(([id, r]) => MAT_BY[id].v >= 300 && !MAT_BY[id].food && r.e >= 1).map(([id, r]) => [Math.log(MAT_BY[id].v), Math.log(r.unit)]), N = pts.length;
  const mx = N ? pts.reduce((a, p) => a + p[0], 0) / N : 0, my = N ? pts.reduce((a, p) => a + p[1], 0) / N : 0, sx = pts.reduce((a, p) => a + (p[0] - mx) ** 2, 0), b = N >= 5 && sx > 0 ? clamp(pts.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0) / sx, 0, 1) : 1;
  const guess = v => Math.max(v, N ? Math.exp(my + b * (Math.log(v) - mx)) : v), out = {}, all = {};
  for (const m of Object.values(MAT_BY)) { const id = CUT(m.id); if (m.food || !MAT_BY[id]) continue; const v = MAT_BY[id].v, r = raw[id], k = r ? Math.min(r.users >= 2 ? 1 : .5, r.e / (r.e + 1.5)) : 0; all[m.id] = { unit: Math.max(m.v, Math.exp(k * Math.log(r?.unit || 1) + (1 - k) * Math.log(guess(v))) * (id === m.id ? 1 : CUT_K)), n: r?.n || 0, users: r?.users || 0 }; }
  for (const r of RECIPES) if (all[r.out]?.n >= 2 && MAT_BY[r.out].type === '가공품' && !r.out.startsWith('cut_')) for (const [id, q] of Object.entries(r.in)) if (all[id]) { const cap = all[r.out].unit * (r.qty || 1) / q; if (all[id].unit > cap) { all[id].unit = Math.max(MAT_BY[id].v, cap); const c = 'cut_' + id; if (all[c]) all[c].unit = Math.max(MAT_BY[c].v, Math.min(all[c].unit, all[id].unit * CUT_K)); } }
  for (const id of stockItems()) out[id] = all[id];
  return out;
}
const nice = v => { const p = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, v))) - 2); return Math.max(1, Math.round(v / p) * p); };
export async function stockRows(DB, bot, at) {
  const from = at - BSTK.days * 864e5;
  const [mk, gd, op] = await Promise.all([
    DB.prepare("SELECT item, price * 1.0 / qty u, qty q, done_at at, seller who, price g FROM mk_listing WHERE status = 'sold' AND kind = 'stack' AND qty > 0 AND done_at > ? AND seller > 0 AND seller != ? AND buyer != ?").bind(from, bot, bot).all(),
    DB.prepare("SELECT item, gold * 1.0 / qty u, qty q, done at, owner who, gold g FROM guild_orders WHERE state IN ('delivered', 'claimed') AND qty > 0 AND done > ? AND owner != ? AND item NOT LIKE 'x:%'").bind(from, bot).all(),
    DB.prepare("SELECT item, price * 1.0 / qty u, qty q, at, seller who FROM mk_listing WHERE status = 'open' AND kind = 'stack' AND qty > 0 AND exp > ? AND at < ? AND seller > 0 AND seller != ?").bind(at, at - 3600e3, bot).all()]);
  return [...mk.results, ...gd.results, ...op.results.map(r => ({ ...r, open: 1 }))];
}
export async function botStock(env, at, rnd = Math.random) {
  const DB = env.DB, bot = await DB.prepare('SELECT id FROM users WHERE nick = ?').bind(BSTK.nick).first(); if (!bot) return 0;
  const sr = await DB.prepare("SELECT v FROM settings WHERE k = 'bot_stock'").first(); let S = {}; try { S = JSON.parse(sr?.v || '{}'); } catch {}
  const P = S.p || {}, rows = await stockRows(DB, bot.id, at), base = stockPrices(rows, at);
  // 전체 구매력 = 최근 하루 거래 금액 ÷ 7일 하루 평균
  const sum = ms => rows.reduce((a, r) => a + (!r.open && at - r.at < ms ? r.g || 0 : 0), 0), d7 = sum(7 * 864e5) / 7, power = d7 > 0 ? clamp((sum(864e5) / d7) ** .15, ...BSTK.power) : 1;
  // 품목별 구매력 = 지난번에 올린 것이 팔렸는지
  const prev = (S.lots || []).length ? (await DB.prepare(`SELECT item, status, at, done_at FROM mk_listing WHERE id IN (${S.lots.map(() => '?').join(',')})`).bind(...S.lots).all()).results : [];
  for (const l of prev) { const p = P[l.item] ||= { m: 1 }; p.m = clamp((p.m || 1) * (l.status === 'sold' ? (l.done_at - l.at < BSTK.every / 2 ? 1.1 : 1.05) : .93), ...BSTK.mult); }
  const want = Object.fromEntries((await DB.prepare("SELECT item, COUNT(*) n FROM guild_orders WHERE state = 'open' AND expires > ? AND owner != ? GROUP BY item").bind(at, bot.id).all()).results.map(r => [r.item, r.n]));
  const recent = {}; for (const r of rows) if (!r.open && at - r.at < 14 * 864e5) recent[r.item] = (recent[r.item] || 0) + 1;
  for (const [id, b] of Object.entries(base)) { const p = P[id] ||= { m: 1 }; p.b = Math.round(p.b > 0 ? clamp(b.unit, p.b * (1 - BSTK.step), p.b * (1 + BSTK.step)) : b.unit); p.u = Math.max(MAT_BY[id].v, p.b * (p.m || 1) * power * (want[id] ? 1.05 : 1)); }
  // 고르기: 찾는 사람이 많은 것일수록 자주, 한 품목은 한 번에 하나
  const pool = Object.keys(base).map(id => [id, (1 + Math.min(6, recent[id] || 0) + 4 * Math.min(2, want[id] || 0)) * (P[id].m || 1)]), lots = [];
  while (lots.length < BSTK.lots && pool.length) {
    let r = rnd() * pool.reduce((a, x) => a + x[1], 0), i = pool.findIndex(x => (r -= x[1]) < 0); if (i < 0) i = pool.length - 1; const [id] = pool.splice(i, 1)[0];
    const [a, z] = BSTK.qty, unit = P[id].u, qty = clamp(Math.min(a + Math.floor(rnd() * (z - a + 1)), Math.floor(BSTK.lotMax / unit)), a, z), price = nice(unit * qty), v = MAT_BY[id].v * qty, lid = crypto.randomUUID();
    lots.push([lid, id, qty, mkCatOf(id), v, Math.round((price / v - 1) * 100), price]);
  }
  // 한 묶음으로: 안 팔린 것 내리기(만들어 올린 것이라 돌려받지 않음) → 새 매물 → 원장 → 상태. 크론 한 번의 질의 수를 아끼려고 한 문장씩
  const q = n => Array(n).fill('?').join(', ');
  await DB.batch([DB.prepare("UPDATE mk_listing SET status = 'expired', done_at = ? WHERE seller = ? AND src = 'bot' AND status = 'open'").bind(at, bot.id),
    DB.prepare(`INSERT INTO mk_listing (id, item, qty, cat, v, margin, price, seller, kind, data, status, at, exp, src) SELECT column1, column2, column3, column4, column5, column6, column7, ${bot.id | 0}, 'stack', '{}', 'open', ${+at}, ${at + BSTK.every + 30 * 60e3}, 'bot' FROM (VALUES ${lots.map(() => `(${q(7)})`).join(', ')})`).bind(...lots.flat()),
    DB.prepare("INSERT INTO mk_ledger (at, kind, uid, lid, item, qty, gold, note) SELECT at, 'npc_list', 0, id, item, qty, price, ? FROM mk_listing WHERE seller = ? AND src = 'bot' AND status = 'open'").bind(BSTK.nick, bot.id),
    DB.prepare("INSERT INTO settings (k, v) VALUES ('bot_stock', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(JSON.stringify({ at, power: +power.toFixed(3), lots: lots.map(l => l[0]), p: P }))]);
  return lots.length;
}
