// 🤖 클로드AI 고급 재료 판매 시험 (서버 없이, 로컬 DB 사본에서 진짜 mkTick · mkBuyH)
// 실행: node game-worker/test/bot-stock-unit.mjs <DB 사본.sqlite> [경매장 기록.json] [길드 기록.json]
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
import { mkTick, mkBuyH, mkMine } from '../src/market.js'; import { stockItems, BSTK, stockPrices } from '../src/bot-stock.js'; import { MAT_BY } from '../../assets/js/game-life.js';
const d = new DatabaseSync(process.argv[2]), g = f => { if (!f) return []; const s = fs.readFileSync(f, 'utf8'); return JSON.parse(s.slice(s.indexOf('[')))[0].results; };
const st = (sql, a = []) => ({ sql, a, bind: (...b) => st(sql, b), all: async () => ({ results: d.prepare(sql).all(...a) }), first: async () => d.prepare(sql).get(...a) ?? null, run: async () => ({ meta: { changes: Number(d.prepare(sql).run(...a).changes) } }) });
const DB = { prepare: s => st(s), batch: async L => { d.exec('BEGIN'); try { const o = L.map(x => d.prepare(x.sql).run(...x.a)); d.exec('COMMIT'); return o; } catch (e) { d.exec('ROLLBACK'); throw e; } } }, env = { DB };
let ok = 0, bad = 0; const T = (n, v, x = '') => { v ? ok++ : bad++; console.log(v ? '✅' : '❌', n, x); };
d.exec('PRAGMA foreign_keys = OFF; DELETE FROM mk_listing; DELETE FROM mk_mail; DELETE FROM mk_ledger; DELETE FROM mk_req; DELETE FROM mk_npc; DELETE FROM guild_orders'); d.exec("DELETE FROM settings WHERE k = 'bot_stock'");
let bot = d.prepare("SELECT id FROM users WHERE nick = '클로드AI'").get()?.id; if (!bot) { const u = d.prepare('SELECT * FROM users LIMIT 1').get(); u.id = bot = 76001; u.nick = '클로드AI'; for (const k of Object.keys(u)) if (/key/.test(k)) u[k] = '클로드ai'; d.prepare(`INSERT INTO users (${Object.keys(u)}) VALUES (${Object.keys(u).map(() => '?')})`).run(...Object.values(u)); }
let i = 0; for (const r of g(process.argv[3])) d.prepare("INSERT INTO mk_listing (id, seller, kind, item, qty, cat, v, margin, price, status, buyer, at, exp, done_at) VALUES (?, ?, 'stack', ?, ?, 'raw', 1, 0, ?, 'sold', 5, ?, ?, ?)").run('h' + i++, r.who, r.item, r.q, r.g, r.at - 1e6, r.at + 1e7, r.at);
const open = () => d.prepare("SELECT * FROM mk_listing WHERE src = 'bot' AND status = 'open'").all();
const t0 = Math.floor((Date.now() + BSTK.kst) / BSTK.every) * BSTK.every - BSTK.kst + 6e4;
T('품목은 고급 재료만', stockItems().length > 20 && !stockItems().some(x => ['sap', 'plank', 'ingot', 'fish_common', 'copper'].includes(x)), stockItems().length);
await mkTick(env, t0); const A = open();
T('첫 차례에 8개 올림', A.length === BSTK.lots); T('수량 5~30', A.every(l => l.qty >= 5 && l.qty <= 30)); T('기준 가치보다 싸지 않음', A.every(l => l.price >= l.v * .98)); T('품목 안 겹침', new Set(A.map(l => l.item)).size === A.length);
for (const l of A) console.log('   ', MAT_BY[l.item].n, l.qty + '개', '개당', Math.round(l.price / l.qty).toLocaleString(), '합', l.price.toLocaleString());
await mkTick(env, t0 + 3e5); T('같은 차례엔 다시 안 함', open().map(l => l.id).join() === A.map(l => l.id).join());
const buy = async l => { const c = { gold: 1e12, life: { cnt: {} } }, rid = crypto.randomUUID(), now = Date.now(); d.prepare('UPDATE mk_listing SET exp = ? WHERE id = ?').run(now + 1e8, l.id); const r = await mkBuyH(c, { rid, id: l.id, want: l.price }, l.at + 6e5, {}, env, { id: 5 }); await DB.batch(r.tx); return c; };
const X = A[0], Y = A[1], c = await buy(X);
T('사면 골드가 나감', c.gold === 1e12 - X.price); T('물건은 산 사람 정산함', d.prepare("SELECT COUNT(*) n FROM mk_mail WHERE uid = 5 AND item = ? AND qty = ?").get(X.item, X.qty).n === 1); T('클로드AI에게 골드가 안 감', d.prepare('SELECT COUNT(*) n FROM mk_mail WHERE uid = ?').get(bot).n === 0);
let twice = 0; try { await buy(X); twice = 1; } catch {} T('두 번 못 삼', !twice);
const s1 = JSON.parse(d.prepare("SELECT v FROM settings WHERE k = 'bot_stock'").get().v); await mkTick(env, t0 + BSTK.every); const s2 = JSON.parse(d.prepare("SELECT v FROM settings WHERE k = 'bot_stock'").get().v);
T('팔린 것은 구매력 오름', s2.p[X.item].m > 1, s2.p[X.item].m); T('안 팔린 것은 내림', s2.p[Y.item].m < 1, s2.p[Y.item].m); T('한 번에 ±20%까지', Object.keys(s1.p).every(k => Math.abs(s2.p[k].b / s1.p[k].b - 1) <= .2001));
T('안 팔린 매물은 내려가고 물건은 안 돌아옴', !open().some(l => A.some(a => a.id === l.id)) && d.prepare('SELECT COUNT(*) n FROM mk_mail WHERE uid = ?').get(bot).n === 0); T('다음 차례에도 8개', open().length === BSTK.lots);
await mkTick(env, t0 + BSTK.every * 2 - 7e4 + 31 * 6e4 - 6e5 * 0); T('크론 만료로도 안 돌아옴', d.prepare("SELECT COUNT(*) n FROM mk_mail WHERE uid = ? AND item IS NOT NULL").get(bot).n === 0);
for (let k = 3; k < 63; k++) await mkTick(env, t0 + BSTK.every * k); const s3 = JSON.parse(d.prepare("SELECT v FROM settings WHERE k = 'bot_stock'").get().v);
T('15일 동안 하나도 안 팔려도 바닥에서 멈춤', Object.entries(s3.p).every(([k, p]) => p.m >= BSTK.mult[0] && p.u >= MAT_BY[k].v)); T('내 매물 조회에 src', (await mkMine(env, { id: bot })).open.every(o => o.src === 'bot'));
const base = stockPrices([], 0); T('기록이 하나도 없어도 값이 있음', Object.values(base).every(x => x.unit > 0));
console.log(`${ok}/${ok + bad}`); process.exit(bad ? 1 : 0);
