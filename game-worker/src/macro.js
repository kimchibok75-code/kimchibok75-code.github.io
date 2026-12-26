// 2026-12-26 사용자: 매크로 · 자동 조작 감시
// - 화면이 '사람이 진짜로 눌렀는지'를 요청에 같이 보냄: mi = 직접 눌러야 하는 행동마다 [마지막 진짜 입력 뒤 ms, 임무 자동 진행이면 1], mc = 입력 요약 (game.html의 MC)
// - 화면 값은 속일 수 있으므로 서버가 따로 아는 것(쉬지 않고 이어진 시간 · 연속 레이드 · 시간대가 고른지 · 쿨타임이 끝나자마자 누른 비율)과 합쳐 점수를 매김
// - 자동으로 막지 않음: 관리자 → 🚨 안전 → 🤖 매크로에서 보고 판단
const H = 3600e3, D = 864e5;
// 직접 눌러야만 하는 행동 (자동 사냥 · 자동 생활 · 자동 던전이 대신 해 주는 것은 넣지 않음)
export const MAN = { '/api/wish': 'wish', '/api/raid/join': 'raid', '/api/bingo/join': 'mini', '/api/nrush/join': 'mini', '/api/rps/join': 'mini', '/api/jump/join': 'mini', '/api/maze/join': 'mini', '/api/jack/join': 'mini', '/api/house/collect': 'inc', '/api/npc/take': 'npc' };
export const BLIND = 8000;   // 진짜 입력 없이 이만큼 지난 뒤의 행동 = 사람이 안 눌렀음
const int = (v, hi) => { const n = Math.floor(Number(v)); return n > 0 ? Math.min(n, hi) : 0; };
const label = s => String(s || '').replace(/[^\p{L}\p{N} ._()\-:/]/gu, '').trim().slice(0, 60);

// 게임 요청이 올 때마다 (성공한 것만 행동으로 셈). 쓰기는 응답 뒤에
export async function macroIn(env, uid, path, b, ok, t = Date.now()) {
  const tx = [], k = MAN[path], c = b?.mc;
  if (k && ok) {
    const m = Array.isArray(b.mi) ? b.mi : null, v = !m ? -2 : m[1] ? -3 : Number(m[0]) >= 0 ? Math.min(36e5, Math.floor(Number(m[0]))) : -1;
    tx.push(env.DB.prepare('INSERT OR IGNORE INTO mac_act (uid, at, k, mi) VALUES (?, ?, ?, ?)').bind(uid, t, k, v));
  }
  if (c && typeof c === 'object') {
    const r = [int(c.i, 5000), int(c.f, 5000), int(c.rg, 5000), int(c.tl, 5000), c.wd ? 1 : 0, label(c.x)];
    if (r.some(Boolean)) tx.push(env.DB.prepare(`INSERT INTO mac_hr (uid, hr, inp, fake, rg, tele, wd, x) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(uid, hr) DO UPDATE SET
      inp = inp + excluded.inp, fake = fake + excluded.fake, rg = MAX(rg, excluded.rg), tele = tele + excluded.tele, wd = MAX(wd, excluded.wd), x = CASE WHEN excluded.x <> '' THEN excluded.x ELSE x END`).bind(uid, Math.floor(t / H), ...r));
  }
  if (tx.length) await env.DB.batch(tx).catch(e => console.error('macroIn', e?.message || e));
}

const kh = t => new Date(t + 9 * H).getUTCHours();
// 한 사람 7일 기록 → 점수와 이유. A = 행동 [{at, k, mi}] 오래된 것부터, I = 시간별 입력 요약
export function macroScore(A, I = []) {
  const why = [], add = (p, s, s2 = '') => why.push([p, s, s2]);
  let run = 0, rs = 0, re = 0, s = A[0]?.at, p = s, rest = 0;
  for (const e of A) { if (e.at - p > H) s = e.at; if (e.at - p >= 6 * H) rest++; if (e.at - s > run) { run = e.at - s; rs = s; re = e.at; } p = e.at; }
  const span = A.length ? A[A.length - 1].at - A[0].at : 0, hrs = Math.round(run / H);
  if (hrs >= 30) add(hrs >= 72 ? 4 : hrs >= 40 ? 3 : 1, `${hrs}시간 동안 1시간 넘게 쉰 적 없음`, `${rs}|${re}`);
  if (span >= 5 * D && !rest) add(2, `${Math.round(span / D)}일 동안 6시간 넘게 쉰 적 없음`);
  let rb = 0, rc = 0, lr = 0; for (const e of A) if (e.k === 'raid') { if (e.at - lr < 6e5) continue; rc = e.at - lr < 38 * 6e4 ? rc + 1 : 1; lr = e.at; rb = Math.max(rb, rc); }
  if (rb >= 24) add(rb >= 60 ? 3 : rb >= 36 ? 2 : 1, `레이드 ${rb}판 연속 참가 (${Math.round(rb / 2)}시간)`);
  const hist = Array(24).fill(0); for (const e of A) if (e.k === 'wish' || e.k === 'raid') hist[kh(e.at)]++;
  const tot = hist.reduce((a, b) => a + b, 0), low = Math.min(...hist.map((_, i) => [0, 1, 2, 3, 4].reduce((a, j) => a + hist[(i + j) % 24], 0) / 5)), flat = tot ? low / (tot / 24) : 0;
  if (tot >= 300 && span >= 4 * D && flat >= .7) add(flat >= .85 ? 3 : 1, `새벽 · 낮 구분 없이 활동이 고름 (가장 한가한 5시간도 평균의 ${Math.round(flat * 100)}%)`);
  const W = A.filter(e => e.k === 'wish').map(e => e.at), g = W.slice(1).map((t, i) => (t - W[i]) / 1e3).filter(x => x < 900), snap = g.length ? g.filter(x => (x >= 299 && x <= 312) || (x >= 149 && x <= 156)).length / g.length : 0;
  if (g.length >= 150 && snap >= .55) add(2, `소원 ${Math.round(snap * 100)}%를 쿨타임이 끝나고 12초 안에 누름`);
  const M = A.filter(e => e.mi !== -9 && e.mi !== -3), bl = M.filter(e => e.mi === -1 || e.mi > BLIND).length, nm = M.filter(e => e.mi === -2).length, bs = M.length ? bl / M.length : 0;
  if (bl >= 20 && bs >= .5) add(5, `직접 눌러야 하는 행동 ${M.length}번 중 ${bl}번이 진짜 입력 없이 일어남`);
  else if (bl >= 20 && bs >= .2) add(2, `직접 눌러야 하는 행동 ${M.length}번 중 ${bl}번이 진짜 입력 없이 일어남`);
  if (nm >= 10) add(4, `게임 화면을 거치지 않고 온 요청 ${nm}번`);
  const S = f => I.reduce((a, r) => a + (r[f] || 0), 0), X = f => I.reduce((a, r) => Math.max(a, r[f] || 0), 0), fake = S('fake'), names = [...new Set(I.map(r => r.x).filter(Boolean))].slice(0, 4), rg = X('rg'), tele = S('tele'), inp = S('inp');
  if (fake >= 5) add(fake >= 30 ? 5 : 2, `프로그램이 만든 가짜 입력 ${fake.toLocaleString()}번${names.length ? ` (${names.join(', ')})` : ''}`);
  if (X('wd')) add(5, '자동 조종 브라우저로 접속');
  if (rg >= 25) add(rg >= 60 ? 3 : 2, `똑같은 자리를 똑같은 간격으로 ${rg}번 연속 누름`);
  if (tele >= 50 && tele >= inp * .3) add(2, `마우스를 움직이지 않고 다른 자리를 누름 ${tele}번`);
  const score = why.reduce((a, w) => a + w[0], 0);
  return { score, lv: score >= 8 ? 'hi' : score >= 5 ? 'mid' : score >= 3 ? 'lo' : '', why, hist, n: A.length, inp, fake, bl, m: M.length };
}

const WHO = "u.is_admin = 0 AND u.nick <> '테스트' AND u.nick NOT LIKE 'zz%' AND u.nick <> '클로드AI'";
// 한 시간마다: 지난 7일 → mac_case (점수 3부터)
export async function macroScan(env, t = Date.now()) {
  const DB = env.DB, [a, h] = await DB.batch([
    DB.prepare(`SELECT m.uid, m.at, m.k, m.mi FROM mac_act m JOIN users u ON u.id = m.uid WHERE m.at > ? AND ${WHO} ORDER BY m.uid, m.at`).bind(t - 7 * D),
    DB.prepare(`SELECT m.* FROM mac_hr m JOIN users u ON u.id = m.uid WHERE m.hr > ? AND ${WHO}`).bind(Math.floor((t - 7 * D) / H))]);
  const by = new Map(), get = id => { let x = by.get(id); if (!x) by.set(id, x = { A: [], I: [] }); return x; };
  for (const r of a.results) get(r.uid).A.push(r); for (const r of h.results) get(r.uid).I.push(r);
  const tx = []; let n = 0;
  for (const [uid, { A, I }] of by) { const r = macroScore(A, I); if (!r.lv) continue; n++;
    tx.push(DB.prepare('INSERT INTO mac_case (uid, score, data, at, first_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(uid) DO UPDATE SET score = excluded.score, data = excluded.data, at = excluded.at').bind(uid, r.score, JSON.stringify(r), t, t)); }
  tx.push(DB.prepare('DELETE FROM mac_case WHERE at < ? AND ok_until < ?').bind(t - 14 * D, t), DB.prepare('DELETE FROM mac_act WHERE at < ?').bind(t - 60 * D), DB.prepare('DELETE FROM mac_hr WHERE hr < ?').bind(Math.floor((t - 60 * D) / H)), DB.prepare('DELETE FROM mini_log WHERE at < ?').bind(t - 30 * D));
  for (let i = 0; i < tx.length; i += 80) await DB.batch(tx.slice(i, i + 80));
  return n;
}
export const macroCount = env => env.DB.prepare('SELECT COUNT(*) AS n FROM mac_case WHERE score >= 5 AND ok_until < ?').bind(Date.now()).first().then(r => r?.n || 0).catch(() => 0);
const parse = s => { try { return JSON.parse(s); } catch { return {}; } };
export async function macroList(env, t = Date.now()) {
  const [c, s] = await env.DB.batch([
    env.DB.prepare('SELECT m.*, u.nick, u.banned, c.lv FROM mac_case m JOIN users u ON u.id = m.uid LEFT JOIN characters c ON c.user_id = m.uid ORDER BY m.score DESC LIMIT 60'),
    env.DB.prepare("SELECT l.id, l.at, l.g, l.uid, l.rank, l.sus, u.nick FROM mini_log l JOIN users u ON u.id = l.uid WHERE l.sus <> '' ORDER BY l.at DESC LIMIT 40")]);
  return { list: c.results.map(r => ({ ...r, data: parse(r.data), ok: r.ok_until > t ? 1 : 0 })), sus: s.results };
}
// 한 사람 자세히: 7일 × 24시간 행동 수 · 입력 요약 · 최근 점프/레이드 기록
export async function macroUser(env, uid, t = Date.now()) {
  const [a, h, l] = await env.DB.batch([
    env.DB.prepare('SELECT at, k, mi FROM mac_act WHERE uid = ? AND at > ? ORDER BY at').bind(uid, t - 7 * D),
    env.DB.prepare('SELECT * FROM mac_hr WHERE uid = ? AND hr > ? ORDER BY hr').bind(uid, Math.floor((t - 7 * D) / H)),
    env.DB.prepare('SELECT at, g, rank, sus, data FROM mini_log WHERE uid = ? ORDER BY at DESC LIMIT 20').bind(uid)]);
  const day = x => Math.floor((x + 9 * H) / D), d1 = day(t), grid = Array.from({ length: 7 }, () => Array(24).fill(0));
  for (const e of a.results) { const i = 6 - (d1 - day(e.at)); if (grid[i]) grid[i][kh(e.at)]++; }
  return { grid, day: d1, r: macroScore(a.results, h.results), logs: l.results.map(r => ({ ...r, data: parse(r.data) })) };
}
export const macroOk = (env, uid, days, t = Date.now()) => env.DB.prepare('UPDATE mac_case SET ok_until = ? WHERE uid = ?').bind(days ? t + days * D : 0, uid).run();

// 미니 게임 · 레이드 한 판 기록 (Durable Object에서). rows = [[uid, 순위, 이상한 점, 자료]]
export async function miniLog(env, g, start, rows, t = Date.now()) {
  const st = rows.map(([uid, rank, sus, data]) => env.DB.prepare('INSERT INTO mini_log (at, g, start, uid, rank, sus, data) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(t, g, start, uid, rank | 0, String(sus || '').slice(0, 200), JSON.stringify(data)));
  for (let i = 0; i < st.length; i += 50) await env.DB.batch(st.slice(i, i + 50)).catch(e => console.error('miniLog', e?.message || e));
}
