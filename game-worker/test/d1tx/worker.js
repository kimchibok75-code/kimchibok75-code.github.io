// D1 거래 안전 사전 시험 (생활 대개편 3단계 착수 전, GPT 요청)
// 묻는 것: ① 조건부 UPDATE가 0줄을 바꿨을 때 같은 batch의 뒤 문장이 실행되는가 ② 오류가 나면 batch 전체가 되돌아가는가
//         ③ changes()를 batch 안 다음 문장에서 읽을 수 있는가 ④ 0줄이면 batch 전체를 안전하게 멈추는 방법 ⑤ 같은 요청 id 두 번 ⑥ 동시 구매
// 실행: (이 폴더) npx --yes wrangler@4.45.0 dev --local --port 8792 --persist-to <임시 폴더> → GET /run
const J = o => new Response(JSON.stringify(o, null, 1), { headers: { 'Content-Type': 'application/json' } });
async function reset(DB) {
  await DB.batch([
    DB.prepare('DROP TABLE IF EXISTS ch'), DB.prepare('DROP TABLE IF EXISTS lst'), DB.prepare('DROP TABLE IF EXISTS mail'), DB.prepare('DROP TABLE IF EXISTS req'), DB.prepare('DROP TABLE IF EXISTS g'),
    DB.prepare('CREATE TABLE ch (id INTEGER PRIMARY KEY, gold INTEGER NOT NULL CHECK (gold >= 0), ver INTEGER NOT NULL DEFAULT 0)'),
    DB.prepare("CREATE TABLE lst (id TEXT PRIMARY KEY, seller INTEGER, price INTEGER, status TEXT NOT NULL, buyer INTEGER, rid TEXT)"),
    DB.prepare('CREATE TABLE mail (id INTEGER PRIMARY KEY AUTOINCREMENT, uid INTEGER, gold INTEGER, item TEXT, rid TEXT)'),
    DB.prepare('CREATE TABLE req (rid TEXT PRIMARY KEY, res TEXT)'),
    DB.prepare('CREATE TABLE g (x INTEGER, CONSTRAINT guard CHECK (x IS NULL))'),   // 가드: 값이 들어가면 오류 → batch 전체 되돌림
    DB.prepare('INSERT INTO ch (id, gold) VALUES (1, 1000), (2, 1000), (3, 50), (9, 0)'),
    DB.prepare("INSERT INTO lst (id, seller, price, status) VALUES ('A', 9, 300, 'open'), ('B', 9, 300, 'open'), ('C', 9, 300, 'open')"),
  ]);
}
const st = async DB => ({ ch: (await DB.prepare('SELECT * FROM ch ORDER BY id').all()).results, lst: (await DB.prepare('SELECT * FROM lst ORDER BY id').all()).results, mail: (await DB.prepare('SELECT * FROM mail').all()).results, req: (await DB.prepare('SELECT * FROM req').all()).results });
async function tryB(DB, stmts) { try { const r = await DB.batch(stmts); return { ok: true, changes: r.map(x => x.meta.changes) }; } catch (e) { return { ok: false, err: String(e.message || e).slice(0, 200) }; } }
// 안전한 구매 한 번 (가드 방식): 매물 잡기 → 가드 → 골드 빼기 → 가드 → 정산함 · 요청 기록
const buyGuard = (DB, uid, lid, price, rid) => [
  DB.prepare("UPDATE lst SET status = 'sold', buyer = ?, rid = ? WHERE id = ? AND status = 'open' AND price = ?").bind(uid, rid, lid, price),
  DB.prepare('INSERT INTO g (x) SELECT 1 WHERE changes() = 0'),
  DB.prepare('UPDATE ch SET gold = gold - ?, ver = ver + 1 WHERE id = ? AND gold >= ?').bind(price, uid, price),
  DB.prepare('INSERT INTO g (x) SELECT 1 WHERE changes() = 0'),
  DB.prepare('INSERT INTO mail (uid, gold, item, rid) VALUES (?, ?, NULL, ?), (?, 0, ?, ?)').bind(9, price - Math.round(price * .05), rid, uid, lid, rid),
  DB.prepare('INSERT INTO req (rid, res) VALUES (?, ?)').bind(rid, 'bought ' + lid),
];
export default {
  async fetch(req, env) {
    const DB = env.DB, out = {};
    // ① 가드 없이: 0줄 UPDATE 뒤 문장이 그대로 실행되는가 (B를 먼저 팔아 둔 뒤 같은 B를 또 삼)
    await reset(DB);
    await DB.prepare("UPDATE lst SET status = 'sold', buyer = 2 WHERE id = 'B'").run();
    out.q1_noGuard = await tryB(DB, [
      DB.prepare("UPDATE lst SET status = 'sold', buyer = 1 WHERE id = 'B' AND status = 'open'"),
      DB.prepare('UPDATE ch SET gold = gold - 300 WHERE id = 1'),
      DB.prepare("INSERT INTO mail (uid, gold) VALUES (9, 285)"),
    ]);
    out.q1_state = (await st(DB));
    // ② 오류(음수 골드 CHECK)가 나면 앞 문장까지 모두 되돌아가는가
    await reset(DB);
    out.q2_checkFail = await tryB(DB, [DB.prepare("UPDATE lst SET status = 'sold', buyer = 3 WHERE id = 'A' AND status = 'open'"), DB.prepare('UPDATE ch SET gold = gold - 300 WHERE id = 3')]);
    out.q2_state = (await st(DB)).lst.find(x => x.id === 'A');
    // ③ changes()가 batch 안 다음 문장에서 바로 앞 문장 결과인가
    await reset(DB);
    const r3 = await DB.batch([DB.prepare("UPDATE lst SET status = 'x' WHERE id IN ('A', 'B')"), DB.prepare('SELECT changes() AS n'), DB.prepare("UPDATE lst SET status = 'y' WHERE id = 'zzz'"), DB.prepare('SELECT changes() AS n')]);
    out.q3_changes = [r3[1].results[0].n, r3[3].results[0].n];
    // ④ 가드 방식: 이미 팔린 매물 · 골드 모자람 → 전체 되돌림
    await reset(DB); await DB.prepare("UPDATE lst SET status = 'sold', buyer = 2 WHERE id = 'B'").run();
    out.q4_soldGuard = await tryB(DB, buyGuard(DB, 1, 'B', 300, 'r-sold'));
    out.q4_poor = await tryB(DB, buyGuard(DB, 3, 'A', 300, 'r-poor'));
    out.q4_ok = await tryB(DB, buyGuard(DB, 1, 'A', 300, 'r-ok'));
    out.q4_state = await st(DB);
    // ⑤ 같은 요청 id 두 번 (재전송): req PRIMARY KEY → 두 번째는 전체 실패, 원래 결과는 req에서 읽음
    out.q5_dup = await tryB(DB, buyGuard(DB, 1, 'C', 300, 'r-ok'));
    out.q5_state = { c: (await st(DB)).lst.find(x => x.id === 'C'), gold1: (await st(DB)).ch.find(x => x.id === 1).gold, req: (await DB.prepare("SELECT res FROM req WHERE rid = 'r-ok'").first()) };
    // ⑥ 동시 구매: 같은 매물 C를 두 사람이 100번씩 동시에
    await reset(DB);
    const tasks = []; for (let i = 0; i < 100; i++) { tasks.push(tryB(DB, buyGuard(DB, 1, 'C', 300, 'c1-' + i))); tasks.push(tryB(DB, buyGuard(DB, 2, 'C', 300, 'c2-' + i))); }
    const rs = await Promise.all(tasks); const s6 = await st(DB);
    out.q6_race = { success: rs.filter(x => x.ok).length, gold: s6.ch.map(x => [x.id, x.gold]), mails: s6.mail.length, lstC: s6.lst.find(x => x.id === 'C'), reqs: s6.req.length };
    // ⑦ 같은 요청 100번 (같은 rid): 한 번만
    await reset(DB);
    const r7 = await Promise.all(Array.from({ length: 100 }, () => tryB(DB, buyGuard(DB, 1, 'A', 300, 'same')))); const s7 = await st(DB);
    out.q7_same = { success: r7.filter(x => x.ok).length, gold1: s7.ch[0].gold, mails: s7.mail.length };
    // ⑧ 가드 오류 메시지에 이름이 나오는지 (어느 단계에서 멈췄는지 구분용)
    out.q8_msg = (await tryB(DB, [DB.prepare('INSERT INTO g (x) SELECT 1')])).err;
    return J(out);
  },
};
