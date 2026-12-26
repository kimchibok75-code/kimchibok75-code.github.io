// 2026-12-26 사용자: 매크로 · 자동 조작 감시
// - 화면이 '사람이 진짜로 눌렀는지'를 요청에 같이 보냄: mi = 직접 눌러야 하는 행동마다 [마지막 진짜 입력 뒤 ms, 임무 자동 진행이면 1], mc = 입력 요약 (game.html의 MC)
// - 화면 값은 속일 수 있으므로 서버가 따로 아는 것(쉬지 않고 이어진 시간 · 연속 레이드 · 시간대가 고른지 · 쿨타임이 끝나자마자 누른 비율)과 합쳐 점수를 매김
// - 자동으로 막지 않음: 관리자 → 🚨 안전 → 🤖 매크로에서 보고 판단
import { acEv, acConf, modeOf, total, goldOdd, acUser, acRules } from './ac.js';
const H = 3600e3, D = 864e5;
// 직접 눌러야만 하는 행동 (자동 사냥 · 자동 생활 · 자동 던전이 대신 해 주는 것은 넣지 않음)
export const MAN = { '/api/wish': 'wish', '/api/raid/join': 'raid', '/api/bingo/join': 'mini', '/api/nrush/join': 'mini', '/api/rps/join': 'mini', '/api/jump/join': 'mini', '/api/maze/join': 'mini', '/api/jack/join': 'mini', '/api/house/collect': 'inc', '/api/npc/take': 'npc' };
export const BLIND = 8000;   // 진짜 입력 없이 이만큼 지난 뒤의 행동 = 사람이 안 눌렀음
const int = (v, hi) => { const n = Math.floor(Number(v)); return n > 0 ? Math.min(n, hi) : 0; };
// 프로그램 이름: 주소에 쓰는 %EC%B9%98 꼴(가끔 %가 빠진 꼴)이면 글자로 바꿈. 끝이 잘려 있어도 앞부분은 읽음
const hex = h => { const u = new Uint8Array(h.length / 2); for (let i = 0; i < u.length; i++) u[i] = parseInt(h.substr(i * 2, 2), 16); return new TextDecoder().decode(u).replace(/\uFFFD+/g, ''); };
export const nice = s => String(s || '').replace(/(?:%[0-9a-f]{2})+/gi, m => hex(m.replace(/%/g, ''))).replace(/(?:E[A-D][89AB][0-9A-F][89AB][0-9A-F])+(?:E[A-D](?:[89AB][0-9A-F])?)?(?=$|[^0-9A-F])/g, hex);
const label = s => nice(s).replace(/[^\p{L}\p{N} ._()\-:/]/gu, '').trim().slice(0, 60);

// 게임 요청이 올 때마다 (성공한 것만 행동으로 셈). 쓰기는 응답 뒤에
export async function macroIn(env, uid, path, b, ok, t = Date.now()) {
  const tx = [], k = MAN[path], c = b?.mc;
  if (k && ok) {
    const m = Array.isArray(b.mi) ? b.mi : null, v = !m ? -2 : m[1] ? -3 : Number(m[0]) >= 0 ? Math.min(36e5, Math.floor(Number(m[0]))) : -1;
    tx.push(env.DB.prepare('INSERT OR IGNORE INTO mac_act (uid, at, k, mi, hid) VALUES (?, ?, ?, ?, ?)').bind(uid, t, k, v, m?.[2] ? 1 : 0));
  }
  if (c && typeof c === 'object') {
    const h = Array.isArray(c.h) ? c.h : [], B = Array.from({ length: 8 }, (_, i) => int(c.b?.[i], 5000)), r = [int(c.i, 5000), int(c.f, 5000), int(c.rg, 5000), int(c.tl, 5000), c.wd ? 1 : 0, label(c.x), int(h[0], 5000), int(h[1], 1e8), int(h[2], 1e11), int(c.tc, 5000), ...B];
    if (r.some(Boolean)) tx.push(env.DB.prepare(`INSERT INTO mac_hr (uid, hr, inp, fake, rg, tele, wd, x, hn, hs, hq, tc, b0, b1, b2, b3, b4, b5, b6, b7) VALUES (${Array(20).fill('?').join(', ')}) ON CONFLICT(uid, hr) DO UPDATE SET
      inp = inp + excluded.inp, fake = fake + excluded.fake, rg = MAX(rg, excluded.rg), tele = tele + excluded.tele, wd = MAX(wd, excluded.wd), x = CASE WHEN excluded.x <> '' THEN excluded.x ELSE x END,
      hn = hn + excluded.hn, hs = hs + excluded.hs, hq = hq + excluded.hq, tc = tc + excluded.tc, ${B.map((_, i) => `b${i} = b${i} + excluded.b${i}`).join(', ')}`).bind(uid, Math.floor(t / H), ...r));
    if (r[1] >= 3) await acEv(env, uid, 'script', 3, `가짜 입력 ${r[1]}번${r[5] ? ` · ${r[5]}` : ''}`, t);
    if (r[4]) await acEv(env, uid, 'webdriver', 3, '자동 조종 브라우저', t);
  }
  if (tx.length) await env.DB.batch(tx).catch(e => console.error('macroIn', e?.message || e));
}

const kh = t => new Date(t + 9 * H).getUTCHours();
// 한 사람 7일 기록 → 점수와 이유. A = 행동 [{at, k, mi}] 오래된 것부터, I = 시간별 입력 요약
// X = {conf 규칙 켬/끔 · ev 사건 · raid 레이드 기록(mini_log 자료) · gold 골드 출처 · rej 거절}. why = [규칙, 점수, 글, 자료]
export function macroScore(A, I = [], X0 = {}) {
  const why = [], add = (id, p, s, s2 = '') => why.push([id, p, s, s2]), E = X0.ev || [];
  let run = 0, rs = 0, re = 0, s = A[0]?.at, p = s, rest = 0;
  for (const e of A) { if (e.at - p > H) s = e.at; if (e.at - p >= 6 * H) rest++; if (e.at - s > run) { run = e.at - s; rs = s; re = e.at; } p = e.at; }
  const span = A.length ? A[A.length - 1].at - A[0].at : 0, hrs = Math.round(run / H);
  if (hrs >= 30) add('run', hrs >= 72 ? 4 : hrs >= 40 ? 3 : 1, `${hrs}시간 동안 1시간 넘게 쉰 적 없음`, `${rs}|${re}`);
  if (span >= 5 * D && !rest) add('rest', 2, `${Math.round(span / D)}일 동안 6시간 넘게 쉰 적 없음`);
  let rb = 0, rc = 0, lr = 0; for (const e of A) if (e.k === 'raid') { if (e.at - lr < 6e5) continue; rc = e.at - lr < 38 * 6e4 ? rc + 1 : 1; lr = e.at; rb = Math.max(rb, rc); }
  if (rb >= 24) add('streak', rb >= 60 ? 3 : rb >= 36 ? 2 : 1, `레이드 ${rb}판 연속 참가 (${Math.round(rb / 2)}시간)`);
  const hist = Array(24).fill(0); for (const e of A) if (e.k === 'wish' || e.k === 'raid') hist[kh(e.at)]++;
  const tot = hist.reduce((a, b) => a + b, 0), low = Math.min(...hist.map((_, i) => [0, 1, 2, 3, 4].reduce((a, j) => a + hist[(i + j) % 24], 0) / 5)), flat = tot ? low / (tot / 24) : 0;
  if (tot >= 300 && span >= 4 * D && flat >= .7) add('flat', flat >= .85 ? 3 : 1, `새벽 · 낮 구분 없이 활동이 고름 (가장 한가한 5시간도 평균의 ${Math.round(flat * 100)}%)`);
  const W = A.filter(e => e.k === 'wish').map(e => e.at), g = W.slice(1).map((t, i) => (t - W[i]) / 1e3).filter(x => x < 900), snap = g.length ? g.filter(x => (x >= 299 && x <= 312) || (x >= 149 && x <= 156)).length / g.length : 0;
  if (g.length >= 150 && snap >= .55) add('snap', 2, `소원 ${Math.round(snap * 100)}%를 쿨타임이 끝나고 12초 안에 누름`);
  const M = A.filter(e => e.mi !== -9 && e.mi !== -3), bl = M.filter(e => e.mi === -1 || e.mi > BLIND).length, nm = M.filter(e => e.mi === -2).length, bs = M.length ? bl / M.length : 0;
  if (bl >= 20 && bs >= .5) add('blind', 5, `직접 눌러야 하는 행동 ${M.length}번 중 ${bl}번이 진짜 입력 없이 일어남`);
  else if (bl >= 20 && bs >= .2) add('blind', 2, `직접 눌러야 하는 행동 ${M.length}번 중 ${bl}번이 진짜 입력 없이 일어남`);
  if (nm >= 10) add('nomark', 4, `게임 화면을 거치지 않고 온 요청 ${nm}번`);
  const S = f => I.reduce((a, r) => a + (r[f] || 0), 0), X = f => I.reduce((a, r) => Math.max(a, r[f] || 0), 0), fake = S('fake'), names = [...new Set(I.map(r => nice(r.x)).filter(x => x && x !== 'script'))].slice(0, 4), user = names.some(n => !/-extension:/.test(n)), rg = X('rg'), tele = S('tele'), inp = S('inp');
  const hd = M.filter(e => e.hid && (e.mi === -1 || e.mi > 2000)).length; if (hd >= 8) add('hidden', 3, `화면이 숨겨진 동안 직접 눌러야 하는 행동 ${hd}번`);
  if (fake >= 5) add('script', user ? 8 : fake >= 30 ? 5 : 2, `프로그램이 만든 가짜 입력 ${fake.toLocaleString()}번${names.length ? ` (${names.join(', ')})` : ''}`);
  if (X('wd')) add('webdriver', 5, '자동 조종 브라우저로 접속');
  if (rg >= 25) add('repeat', rg >= 60 ? 3 : 2, `똑같은 자리를 똑같은 간격으로 ${rg}번 연속 누름`);
  if (tele >= 50 && tele >= inp * .3) add('jumpclick', 2, `마우스를 움직이지 않고 다른 자리를 누름 ${tele}번`);
  // 누르고 있는 시간이 늘 같음 (흩어진 정도 ÷ 평균). 사람은 보통 0.25 넘음
  const hn = S('hn'), hm = hn ? S('hs') / hn : 0, cv = hn ? Math.sqrt(Math.max(0, S('hq') / hn - hm * hm)) / Math.max(1, hm) : 1; if (hn >= 200 && cv < .08) add('hold', 2, `누르고 있는 시간이 늘 ${Math.round(hm)}ms 안팎 (흩어짐 ${Math.round(cv * 100)}%)`);
  // 무작위 간격: 간격이 두 칸 안에만 몰려 있고 시간대마다 모양이 거의 같음
  { const T = I.map(r => Array.from({ length: 8 }, (_, i) => r['b' + i] || 0)).filter(b => b.reduce((a, c) => a + c, 0) >= 60), sum = b => b.reduce((a, c) => a + c, 0);
    if (T.length >= 4) { const all = T[0].map((_, i) => T.reduce((a, b) => a + b[i], 0)), n = sum(all), p = all.map(v => v / n), top2 = [...p].sort((a, b) => b - a).slice(0, 2).reduce((a, c) => a + c, 0), df = T.reduce((a, b) => a + b.reduce((x, v, i) => x + Math.abs(v / sum(b) - p[i]), 0) / 2, 0) / T.length;
      if (top2 >= .95 && df < .06) add('random', 2, `누름 간격의 ${Math.round(top2 * 100)}%가 좁은 범위 · ${T.length}시간 내내 같은 모양`); } }
  // 레이드: 입력 없이 움직이기 시작한 횟수 · 회피 반응 시간
  { const R = X0.raid || [], ms = R.reduce((a, r) => a + (r.ms || 0), 0), mb = R.reduce((a, r) => a + (r.mb || 0), 0), re = R.flatMap(r => Array.isArray(r.re) ? r.re : []).sort((a, b) => a - b);
    if (mb >= 20 && mb >= ms * .5) add('raidmove', 5, `레이드에서 움직이기 시작한 ${ms}번 중 ${mb}번이 진짜 입력 없이 일어남`);
    if (re.length >= 40) { const md = re[re.length >> 1], iq = re[Math.floor(re.length * .75)] - re[Math.floor(re.length * .25)]; if (md < 130 || iq < 60) add('react', 3, `레이드 회피 반응 ${re.length}번: 가운데 ${md}ms · 흩어짐 ${iq}ms`); } }
  { const n = k => E.filter(e => e.k === k), h = n('honey'), kc = n('killcap'), ck = n('check'); if (h.length) add('honey', 5, `게임이 쓰지 않는 주소를 부름 ${h.length}번 (${[...new Set(h.map(e => e.d))].slice(0, 2).join(', ')})`); if (kc.length) add('killcap', kc.length >= 3 ? 5 : 3, `불가능한 처치 수 보고 ${kc.length}번 (${kc[0].d})`); if (ck.length) add('check', 2, ck[0].d); }
  { const g = goldOdd(X0.gold || []); if (g) add('gold', 2, `한 시간 수입 ${Math.round(g.v / 1e6).toLocaleString()}백만 골드 (평소의 ${g.x.toFixed(1)}배)`, `${g.hr * H}|${(g.hr + 1) * H}`); const j = (X0.rej || []).filter(r => r.n >= 150).sort((a, b) => b.n - a.n)[0]; if (j) add('stale', 2, `거절된 요청을 한 시간에 ${j.n}번 되풀이 (${j.p.replace('/api/', '')})`); }
  for (let i = why.length; i--;) if (modeOf(X0.conf, why[i][0]) === 'off') why.splice(i, 1);
  const score = total(why, X0.conf); why.sort((a, b) => b[1] - a[1]);
  return { score, lv: score >= 8 ? 'hi' : score >= 5 ? 'mid' : score >= 3 ? 'lo' : '', why, hist, n: A.length, inp, fake, bl, m: M.length };
}

const parse = s => { try { return JSON.parse(s); } catch { return {}; } };
const WHO = "u.is_admin = 0 AND u.nick <> '테스트' AND u.nick NOT LIKE 'zz%' AND u.nick <> '클로드AI'";
// 한 시간마다: 지난 7일 → mac_case (점수 3부터)
export async function macroScan(env, t = Date.now()) {
  const DB = env.DB, conf = await acConf(env, true), [a, h, ev, ml, gd, rj] = await DB.batch([
    DB.prepare(`SELECT m.uid, m.at, m.k, m.mi, m.hid FROM mac_act m JOIN users u ON u.id = m.uid WHERE m.at > ? AND ${WHO} ORDER BY m.uid, m.at`).bind(t - 7 * D),
    DB.prepare(`SELECT m.* FROM mac_hr m JOIN users u ON u.id = m.uid WHERE m.hr > ? AND ${WHO}`).bind(Math.floor((t - 7 * D) / H)),
    DB.prepare(`SELECT m.uid, m.k, m.d, m.at FROM ac_ev m JOIN users u ON u.id = m.uid WHERE m.at > ? AND ${WHO} ORDER BY m.id DESC`).bind(t - 7 * D),
    DB.prepare(`SELECT m.uid, m.data FROM mini_log m JOIN users u ON u.id = m.uid WHERE m.g = 'raid' AND m.at > ? AND ${WHO}`).bind(t - 7 * D),
    DB.prepare(`SELECT m.* FROM ac_gold m JOIN users u ON u.id = m.uid WHERE m.hr > ? AND ${WHO}`).bind(Math.floor((t - 7 * D) / H)),
    DB.prepare(`SELECT m.* FROM ac_rej m JOIN users u ON u.id = m.uid WHERE m.n >= 150 AND ${WHO}`)]);
  const by = new Map(), get = id => { let x = by.get(id); if (!x) by.set(id, x = { A: [], I: [], X: { conf, ev: [], raid: [], gold: [], rej: [] } }); return x; };
  for (const r of a.results) get(r.uid).A.push(r); for (const r of h.results) get(r.uid).I.push(r);
  for (const r of ev.results) get(r.uid).X.ev.push(r); for (const r of ml.results) get(r.uid).X.raid.push(parse(r.data)); for (const r of gd.results) get(r.uid).X.gold.push(r); for (const r of rj.results) get(r.uid).X.rej.push(r);
  const tx = []; let n = 0;
  const day0 = Math.floor((t + 9 * H) / D);
  for (const [uid, { A, I, X }] of by) { const r = macroScore(A, I, X); if (r.score) tx.push(DB.prepare('INSERT INTO ac_hist (uid, day, score) VALUES (?, ?, ?) ON CONFLICT(uid, day) DO UPDATE SET score = MAX(score, excluded.score)').bind(uid, day0, r.score));
    if (!r.why.length) { tx.push(DB.prepare('DELETE FROM mac_case WHERE uid = ? AND ok_until < ?').bind(uid, t)); continue; } if (r.lv) n++;
    tx.push(DB.prepare('INSERT INTO mac_case (uid, score, data, at, first_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(uid) DO UPDATE SET score = excluded.score, data = excluded.data, at = excluded.at').bind(uid, r.score, JSON.stringify(r), t, t)); }
  tx.push(DB.prepare('DELETE FROM mac_case WHERE at < ? AND ok_until < ?').bind(t - 14 * D, t), DB.prepare('DELETE FROM mac_act WHERE at < ?').bind(t - 60 * D), DB.prepare('DELETE FROM mac_hr WHERE hr < ?').bind(Math.floor((t - 60 * D) / H)), DB.prepare('DELETE FROM mini_log WHERE at < ?').bind(t - 30 * D));
  for (let i = 0; i < tx.length; i += 80) await DB.batch(tx.slice(i, i + 80));
  return n;
}
export const macroCount = env => env.DB.prepare('SELECT COUNT(*) AS n FROM mac_case WHERE score >= 5 AND ok_until < ?').bind(Date.now()).first().then(r => r?.n || 0).catch(() => 0);
export async function macroList(env, t = Date.now()) {
  const [c, s] = await env.DB.batch([
    env.DB.prepare('SELECT m.*, u.nick, u.banned, c.lv FROM mac_case m JOIN users u ON u.id = m.uid LEFT JOIN characters c ON c.user_id = m.uid ORDER BY m.score DESC LIMIT 60'),
    env.DB.prepare("SELECT l.id, l.at, l.g, l.uid, l.rank, l.sus, u.nick FROM mini_log l JOIN users u ON u.id = l.uid WHERE l.sus <> '' ORDER BY l.at DESC LIMIT 40")]);
  const modes = Object.fromEntries((await acRules(env)).rules.map(r => [r.id, r.mode]));
  return { modes, list: c.results.map(r => ({ ...r, data: parse(r.data), ok: r.ok_until > t ? 1 : 0 })), sus: s.results };
}
const extra = async (env, uid, t) => { const [e, r, g, j] = await env.DB.batch([env.DB.prepare('SELECT k, d, at FROM ac_ev WHERE uid = ? AND at > ? ORDER BY id DESC').bind(uid, t - 7 * D), env.DB.prepare("SELECT data FROM mini_log WHERE uid = ? AND g = 'raid' AND at > ?").bind(uid, t - 7 * D), env.DB.prepare('SELECT * FROM ac_gold WHERE uid = ? AND hr > ?').bind(uid, Math.floor((t - 7 * D) / H)), env.DB.prepare('SELECT * FROM ac_rej WHERE uid = ? AND n >= 150').bind(uid)]); return { conf: await acConf(env), ev: e.results, raid: r.results.map(x => parse(x.data)), gold: g.results, rej: j.results }; };
// 한 사람 자세히: 7일 × 24시간 행동 수 · 입력 요약 · 최근 점프/레이드 기록
export async function macroUser(env, uid, t = Date.now()) {
  const [a, h, l] = await env.DB.batch([
    env.DB.prepare('SELECT at, k, mi, hid FROM mac_act WHERE uid = ? AND at > ? ORDER BY at').bind(uid, t - 7 * D),
    env.DB.prepare('SELECT * FROM mac_hr WHERE uid = ? AND hr > ? ORDER BY hr').bind(uid, Math.floor((t - 7 * D) / H)),
    env.DB.prepare('SELECT at, g, rank, sus, data FROM mini_log WHERE uid = ? ORDER BY at DESC LIMIT 20').bind(uid)]);
  const day = x => Math.floor((x + 9 * H) / D), d1 = day(t), grid = Array.from({ length: 7 }, () => Array(24).fill(0));
  for (const e of a.results) { const i = 6 - (d1 - day(e.at)); if (grid[i]) grid[i][kh(e.at)]++; }
  return { grid, day: d1, r: macroScore(a.results, h.results, await extra(env, uid, t)), in: h.results.reduce((q, r) => { for (const k of ['inp', 'fake', 'tc', 'hn', 'hs', 'hq']) q[k] = (q[k] || 0) + r[k]; for (let i = 0; i < 8; i++) q.b[i] += r['b' + i]; return q; }, { b: Array(8).fill(0) }), ac: await acUser(env, uid, t), logs: l.results.map(r => ({ ...r, data: parse(r.data) })) };
}
export const macroOk = (env, uid, days, t = Date.now()) => env.DB.prepare('UPDATE mac_case SET ok_until = ? WHERE uid = ?').bind(days ? t + days * D : 0, uid).run();

// 미니 게임 · 레이드 한 판 기록 (Durable Object에서). rows = [[uid, 순위, 이상한 점, 자료]]
export async function miniLog(env, g, start, rows, t = Date.now()) {
  const st = rows.map(([uid, rank, sus, data]) => env.DB.prepare('INSERT INTO mini_log (at, g, start, uid, rank, sus, data) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(t, g, start, uid, rank | 0, String(sus || '').slice(0, 200), JSON.stringify(data)));
  for (let i = 0; i < st.length; i += 50) await env.DB.batch(st.slice(i, i + 50)).catch(e => console.error('miniLog', e?.message || e));
}
