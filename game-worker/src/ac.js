// 2026-12-26 통합 안티치트: 탐지 규칙 목록 · 사건 기록 · 집중 감시 · 사람 확인 · 조치 기록 (점수 계산은 macro.js)
// 원칙: 자동으로 제재하지 않음. 점수는 '누구부터 볼지' 순서일 뿐 부정행위 확률이 아님
import { GOLD_IN, GOLD_OUT } from '../../assets/js/game-rules.js';
const H = 3600e3, D = 864e5;

// ───────── 규칙 목록 ─────────
// g 묶음(같은 원인끼리: 묶음 안에서는 가장 큰 점수 + 나머지의 1/4만) · mode 기본값 on 점수에 셈 / watch 관찰만(점수 0, 화면에는 보임) / off 끔. 새 규칙은 여기 한 줄 + macroScore에서 add('id', …)
export const RULES = [
  { id: 'script', g: 'input', mode: 'on', v: 1, n: '프로그램이 만든 가짜 입력', c: '높음', d: '브라우저가 "사람이 누른 것이 아님"으로 표시한 입력. 만든 프로그램 이름까지 잡히면 가장 강한 증거' },
  { id: 'webdriver', g: 'input', mode: 'on', v: 1, n: '자동 조종 브라우저', c: '높음', d: '자동화 도구로 띄운 브라우저 표시' },
  { id: 'blind', g: 'act', mode: 'on', v: 1, n: '입력 없이 일어난 행동', c: '높음', d: '직접 눌러야 하는 행동인데 직전에 진짜 입력이 없음' },
  { id: 'nomark', g: 'act', mode: 'on', v: 1, n: '게임 화면을 거치지 않은 요청', c: '높음', d: '화면이 붙이는 표시 없이 서버로 바로 온 요청' },
  { id: 'hidden', g: 'act', mode: 'on', v: 1, n: '화면을 안 보는 동안의 행동', c: '보통', d: '탭이 숨겨져 있는데 직접 눌러야 하는 행동이 일어남' },
  { id: 'raidmove', g: 'raid', mode: 'on', v: 1, n: '레이드에서 입력 없이 움직임', c: '높음', d: '자동 전투는 움직이지 않는데 진짜 입력 없이 피함' },
  { id: 'react', g: 'raid', mode: 'watch', v: 1, n: '레이드 회피 반응이 너무 일정함', c: '낮음', d: '경고가 뜬 뒤 움직이기까지 걸린 시간이 사람보다 빠르거나 늘 같음' },
  { id: 'honey', g: 'srv', mode: 'on', v: 1, n: '탐지 전용 주소를 부름', c: '높음', d: '게임이 절대 쓰지 않는 주소로 온 요청' },
  { id: 'killcap', g: 'srv', mode: 'on', v: 1, n: '불가능한 처치 수', c: '높음', d: '그 시간에 나올 수 있는 몬스터보다 많이 잡았다고 보고 (넘친 만큼은 보상 없음)' },
  { id: 'stale', g: 'srv', mode: 'watch', v: 1, n: '같은 거절을 계속 되풀이', c: '낮음', d: '이미 끝났거나 안 되는 일을 한 시간에 150번 넘게 다시 보냄 (게임 버그일 수도 있음)' },
  { id: 'gold', g: 'econ', mode: 'watch', v: 1, n: '갑자기 늘어난 골드 수입', c: '낮음', d: '한 시간 수입이 그 사람 평소의 8배 넘음 (잭팟 · 거래는 뺌)' },
  { id: 'run', g: 'time', mode: 'on', v: 1, n: '쉬지 않고 이어진 활동', c: '보통', d: '직접 눌러야 하는 행동이 1시간 넘게 끊긴 적 없이 30시간 넘음' },
  { id: 'rest', g: 'time', mode: 'on', v: 1, n: '여러 날 잠을 안 잠', c: '보통', d: '5일 넘게 6시간 이상 쉰 적 없음' },
  { id: 'streak', g: 'time', mode: 'on', v: 1, n: '레이드 연속 참가', c: '보통', d: '30분마다 24판 넘게 빠짐없이' },
  { id: 'flat', g: 'time', mode: 'on', v: 1, n: '새벽 · 낮이 똑같음', c: '보통', d: '가장 한가한 5시간도 평균과 비슷함' },
  { id: 'snap', g: 'timing', mode: 'on', v: 1, n: '쿨타임이 끝나자마자 누름', c: '보통', d: '소원의 절반 넘게 12초 안에' },
  { id: 'repeat', g: 'shape', mode: 'on', v: 1, n: '같은 자리 · 같은 간격 반복', c: '보통', d: '오토클리커 모양' },
  { id: 'jumpclick', g: 'shape', mode: 'on', v: 1, n: '마우스가 순간이동해서 누름', c: '낮음', d: '움직인 자국 없이 다른 자리를 누름' },
  { id: 'hold', g: 'shape', mode: 'watch', v: 1, n: '누르고 있는 시간이 늘 같음', c: '낮음', d: '사람은 누를 때마다 길이가 다름' },
  { id: 'random', g: 'shape', mode: 'watch', v: 1, n: '무작위 간격 매크로 모양', c: '낮음', d: '간격이 좁은 범위에만 고르게 퍼지고 시간이 지나도 안 바뀜' },
  { id: 'check', g: 'check', mode: 'on', v: 1, n: '사람 확인에 답하지 않음', c: '낮음', d: '틀리거나 답 없이 게임을 계속함 (이것만으로 판단하지 말 것)' },
];
const RID = new Map(RULES.map(r => [r.id, r])), MODES = ['on', 'watch', 'off'];
export const GROUPS = { input: '입력', act: '행동', raid: '레이드', srv: '서버 검증', econ: '경제', time: '이용 시간', timing: '타이밍', shape: '누르는 모양', check: '사람 확인' };

const J = (s, d) => { try { return JSON.parse(s) ?? d; } catch { return d; } };
let CONF = { at: 0, modes: {}, watch: {} };
// 규칙 켬/끔 · 집중 감시 목록 (settings ac_rules · ac_watch), 30초 기억
export async function acConf(env, fresh) {
  if (!fresh && Date.now() - CONF.at < 30e3) return CONF;
  const r = (await env.DB.prepare("SELECT k, v FROM settings WHERE k IN ('ac_rules', 'ac_watch')").all()).results, g = k => J(r.find(x => x.k === k)?.v || '{}', {});
  return CONF = { at: Date.now(), modes: g('ac_rules'), watch: g('ac_watch') };
}
const putSet = (env, k, v) => env.DB.prepare('INSERT INTO settings (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v').bind(k, JSON.stringify(v));
export const modeOf = (conf, id) => { const m = conf?.modes?.[id]; return MODES.includes(m) ? m : RID.get(id)?.mode || 'on'; };

// 이유 [규칙, 점수, 글, 자료] → 총점. 같은 묶음은 가장 큰 것 + 나머지 1/4
export function total(why, conf) {
  const G = {}; for (const w of why) { const m = modeOf(conf, w[0]); if (m !== 'on') continue; (G[RID.get(w[0])?.g || w[0]] ||= []).push(w[1]); }
  return Math.round(Object.values(G).reduce((a, L) => { L.sort((x, y) => y - x); return a + L[0] + L.slice(1).reduce((x, y) => x + y, 0) / 4; }, 0));
}

// ───────── 사건 ─────────
// 같은 사람 · 같은 종류는 10분에 하나만 (같은 원인을 여러 번 세지 않게)
export const acEv = (env, uid, k, sev, d, t = Date.now()) => env.DB.prepare('INSERT INTO ac_ev (at, uid, k, sev, d) SELECT ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM ac_ev WHERE uid = ? AND k = ? AND at > ?)')
  .bind(t, uid, k, sev, String(d || '').slice(0, 300), uid, k, t - 6e5).run().catch(e => console.error('acEv', e?.message || e));
// 탐지 전용 주소: 게임 화면은 절대 부르지 않음. 늘 '없는 주소'로 답하고 아무 일도 하지 않음
const HONEY = /^\/api\/(gm|debug|hack|test)\/|^\/api\/(gold|item|exp|level|coin|reward)\/(add|give|set)$|^\/api\/(raid|hunt)\/(win|kill|finish)$|^\/api\/(addgold|additem|levelup|autoplay)$/;
export const isHoney = p => HONEY.test(p);
export const acReject = (env, uid, p, t = Date.now()) => env.DB.prepare('INSERT INTO ac_rej (uid, hr, p, n) VALUES (?, ?, ?, 1) ON CONFLICT(uid, hr, p) DO UPDATE SET n = n + 1').bind(uid, Math.floor(t / H), p.slice(0, 40)).run().catch(() => {});
// 집중 감시 중이면 요청 하나씩 남김
export async function acWatch(env, uid, p, b, ok, t = Date.now()) {
  const c = await acConf(env).catch(() => null); if (!(c?.watch?.[uid] > t)) return;
  const m = Array.isArray(b?.mi) ? (Number(b.mi[0]) >= 0 ? Math.min(36e5, Math.floor(Number(b.mi[0]))) : -1) : -9;
  await env.DB.prepare('INSERT INTO ac_req (uid, at, p, mi, ok) VALUES (?, ?, ?, ?, ?)').bind(uid, t, p.slice(0, 40), m, ok ? 1 : 0).run().catch(() => {});
}

// ───────── 골드 출처 (한 시간마다) ─────────
const ONCE = new Set(['jpG', 'jpHsG', 'jpJkG', 'mkSellG', 'npcMkG', 'adminG', 'houseRefG', 'convG', 'guildWorkG', 'guildRefundG', 'giveBackG', 'craftBackG', 'eventG', 'dropG']);   // 한꺼번에 큰돈이 들어오는 게 정상인 것
export async function goldScan(env, t = Date.now()) {
  const DB = env.DB, K = [...GOLD_IN, ...GOLD_OUT], [cs, old] = await DB.batch([
    DB.prepare("SELECT user_id AS uid, gold, json_extract(life, '$.cnt') AS cnt FROM characters WHERE updated_at > ? AND json_valid(life)").bind(t - 2 * H), DB.prepare('SELECT * FROM ac_cnt')]);
  const O = new Map(old.results.map(r => [r.uid, r])), tx = [], hr = Math.floor(t / H) - 1;
  for (const c of cs.results) {
    const C = J(c.cnt || '{}', {}), now = Object.fromEntries(K.filter(k => +C[k]).map(k => [k, Math.round(+C[k])])), o = O.get(c.uid);
    if (o && t - o.at < 3 * H) { const P = J(o.d, {}), d = {}; for (const k of K) { const v = (now[k] || 0) - (P[k] || 0); if (v) d[k] = v; }
      if (Object.keys(d).length) tx.push(DB.prepare('INSERT OR REPLACE INTO ac_gold (uid, hr, d) VALUES (?, ?, ?)').bind(c.uid, hr, JSON.stringify({ ...d, _g: Math.round(c.gold) }))); }
    tx.push(DB.prepare('INSERT OR REPLACE INTO ac_cnt (uid, at, d) VALUES (?, ?, ?)').bind(c.uid, t, JSON.stringify(now)));
  }
  for (let i = 0; i < tx.length; i += 80) await DB.batch(tx.slice(i, i + 80));
}
// 평소 = 지난 기록의 가운데 값
export function goldOdd(rows) {
  const v = rows.map(r => { const d = J(r.d, {}); return [r.hr, GOLD_IN.reduce((a, k) => a + (ONCE.has(k) ? 0 : Math.max(0, d[k] || 0)), 0)]; }).filter(x => x[1] > 0); if (v.length < 12) return null;
  const s = v.map(x => x[1]).sort((a, b) => a - b), mid = s[s.length >> 1], top = v.reduce((a, b) => b[1] > a[1] ? b : a); return top[1] > mid * 8 && top[1] > 3e8 ? { x: top[1] / mid, hr: top[0], v: top[1] } : null;
}

// ───────── 사람 확인 (관리자가 요청할 때만) ─────────
const PIC = [['🐟', '물고기'], ['🍎', '사과'], ['🔨', '망치'], ['🌲', '나무'], ['🔑', '열쇠'], ['🎁', '선물'], ['🌙', '달'], ['🍞', '빵'], ['⚓', '닻'], ['🎈', '풍선']];
const rnd = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
export function newQ() { const L = PIC.map((_, i) => i); for (let i = L.length - 1; i > 0; i--) { const j = rnd(i + 1); [L[i], L[j]] = [L[j], L[i]]; } const c = L.slice(0, 6), a = [...c]; for (let i = 5; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return { c, a: a.slice(0, 3) }; }
const show = r => { const q = J(r.q, null); return q && { id: r.id, tries: r.tries, tiles: q.c.map(i => PIC[i][0]), ask: q.a.map(i => PIC[i][1]) }; };
export const CHK = { ttl: 15 * 60e3, max: 3 };
export const chkOpen = (env, uid) => env.DB.prepare('SELECT * FROM ac_chk WHERE uid = ? AND st = 0 ORDER BY id DESC LIMIT 1').bind(uid).first().catch(() => null);
export async function chkGet(env, uid, t = Date.now()) {
  const r = await chkOpen(env, uid); if (!r) return { check: null };
  if (!r.shown) await env.DB.prepare('UPDATE ac_chk SET shown = ? WHERE id = ?').bind(t, r.id).run();
  return { check: show(r) };
}
export async function chkAnswer(env, uid, b, t = Date.now()) {
  const r = await chkOpen(env, uid); if (!r || r.id !== Number(b.id)) return { check: null, ok: 1 };
  const q = J(r.q, {}), P = Array.isArray(b.p) ? b.p.slice(0, 3).map(Number) : [], good = P.length === 3 && P.every((i, n) => q.c[i] === q.a[n]);
  const m = Array.isArray(b.mi) ? Number(b.mi[0]) : -2, d = JSON.stringify({ sec: Math.round((t - (r.shown || r.at)) / 1000), mi: Number.isFinite(m) ? Math.round(m) : -2, fake: Math.max(0, Math.min(99, b.f | 0)) });
  const tries = r.tries + 1, st = good ? 1 : tries >= CHK.max ? 2 : 0;
  if (st) await env.DB.prepare('UPDATE ac_chk SET st = ?, tries = ?, done_at = ?, d = ? WHERE id = ? AND st = 0').bind(st, tries, t, d, r.id).run();
  else await env.DB.prepare('UPDATE ac_chk SET tries = ?, q = ? WHERE id = ? AND st = 0').bind(tries, JSON.stringify(newQ()), r.id).run();
  if (st === 2) await acEv(env, uid, 'check', 2, `사람 확인을 ${tries}번 틀림`, t);
  return st ? { check: null, ok: good ? 1 : 0, end: 1 } : { check: show(await chkOpen(env, uid)), ok: 0 };
}
// 화면에 떴는데 15분 넘게 답이 없고 그 뒤에도 계속 게임을 함 → 답 없음. 하루 넘으면 그냥 닫음
async function chkScan(env, t) {
  for (const r of (await env.DB.prepare('SELECT * FROM ac_chk WHERE st = 0').all()).results) {
    const act = r.shown && t - r.shown > CHK.ttl ? await env.DB.prepare('SELECT COUNT(*) AS n FROM activity WHERE user_id = ? AND at > ?').bind(r.uid, r.shown + 60e3).first() : null;
    if (act?.n >= 3) { await env.DB.prepare('UPDATE ac_chk SET st = 3, done_at = ? WHERE id = ?').bind(t, r.id).run(); await acEv(env, r.uid, 'check', 2, `사람 확인에 답하지 않고 게임을 계속함 (${act.n}번)`, t); }
    else if (t - r.at > D) await env.DB.prepare('UPDATE ac_chk SET st = 4, done_at = ? WHERE id = ?').bind(t, r.id).run();
  }
}

// ───────── 한 시간마다 정리 ─────────
export async function acClean(env, t = Date.now()) {
  await chkScan(env, t);
  await env.DB.prepare("UPDATE users SET banned = 0, ban_until = 0, ban_msg = '' WHERE banned = 1 AND ban_until > 0 AND ban_until <= ?").bind(t).run();   // 기간이 끝난 정지 풀기 (랭킹에도 다시 나옴)
  await env.DB.batch([['ac_ev', 60], ['ac_req', 14]].map(([k, d]) => env.DB.prepare(`DELETE FROM ${k} WHERE at < ?`).bind(t - d * D)).concat([
    env.DB.prepare('DELETE FROM ac_hist WHERE day < ?').bind(Math.floor((t + 9 * H) / D) - 90), env.DB.prepare('DELETE FROM ac_gold WHERE hr < ?').bind(Math.floor(t / H) - 720),
    env.DB.prepare('DELETE FROM ac_rej WHERE hr < ?').bind(Math.floor(t / H) - 168), env.DB.prepare('DELETE FROM ac_cnt WHERE at < ?').bind(t - 30 * D)]));
}

// ───────── 관리자 ─────────
export const acNote = (env, admin, uid, act, note = '', t = Date.now()) => env.DB.prepare('INSERT INTO ac_log (at, admin, uid, act, note) VALUES (?, ?, ?, ?, ?)').bind(t, admin, uid, act, String(note).slice(0, 300)).run();
export async function acRules(env) {
  const c = await acConf(env, true); return { rules: RULES.map(r => ({ ...r, g: GROUPS[r.g], mode: modeOf(c, r.id), def: r.mode })) };
}
export async function acRuleSet(env, id, mode) {
  if (!RID.has(id) || !MODES.includes(mode)) return false; const c = await acConf(env, true), m = { ...c.modes, [id]: mode }; if (mode === RID.get(id).mode) delete m[id];
  await putSet(env, 'ac_rules', m).run(); CONF.at = 0; return true;
}
export async function acEvents(env, k = '', uid = 0) {
  const r = await env.DB.prepare("SELECT e.*, u.nick FROM ac_ev e JOIN users u ON u.id = e.uid WHERE (? = '' OR e.k = ?) AND (? = 0 OR e.uid = ?) ORDER BY e.id DESC LIMIT 120").bind(k, k, uid, uid).all();
  const s = await env.DB.prepare('SELECT k, COUNT(*) AS n, COUNT(DISTINCT uid) AS u FROM ac_ev WHERE at > ? GROUP BY k ORDER BY n DESC').bind(Date.now() - 7 * D).all();
  return { list: r.results, stat: s.results };
}
export const acLogs = env => env.DB.prepare('SELECT l.*, a.nick AS by, u.nick FROM ac_log l JOIN users a ON a.id = l.admin LEFT JOIN users u ON u.id = l.uid ORDER BY l.id DESC LIMIT 100').all().then(r => ({ list: r.results }));
// 한 사람 자세히에 더할 것
export async function acUser(env, uid, t = Date.now()) {
  const [e, h, g, c, l, q, j] = await env.DB.batch([
    env.DB.prepare('SELECT at, k, sev, d FROM ac_ev WHERE uid = ? ORDER BY id DESC LIMIT 20').bind(uid), env.DB.prepare('SELECT day, score FROM ac_hist WHERE uid = ? ORDER BY day DESC LIMIT 30').bind(uid),
    env.DB.prepare('SELECT hr, d FROM ac_gold WHERE uid = ? AND hr >= ? ORDER BY hr').bind(uid, Math.floor(t / H) - 24), env.DB.prepare('SELECT id, at, st, tries, shown, done_at, d FROM ac_chk WHERE uid = ? ORDER BY id DESC LIMIT 5').bind(uid),
    env.DB.prepare('SELECT l.at, l.act, l.note, a.nick AS by FROM ac_log l JOIN users a ON a.id = l.admin WHERE l.uid = ? ORDER BY l.id DESC LIMIT 10').bind(uid), env.DB.prepare('SELECT at, p, mi, ok FROM ac_req WHERE uid = ? ORDER BY id DESC LIMIT 60').bind(uid),
    env.DB.prepare('SELECT p, SUM(n) AS n FROM ac_rej WHERE uid = ? AND hr >= ? GROUP BY p ORDER BY n DESC LIMIT 5').bind(uid, Math.floor(t / H) - 24)]);
  const gold = {}; for (const r of g.results) for (const [k, v] of Object.entries(J(r.d, {}))) if (k !== '_g') gold[k] = (gold[k] || 0) + v;
  return { ev: e.results, hist: h.results.reverse(), gold: { in: GOLD_IN.filter(k => gold[k]).map(k => [k, gold[k]]).sort((a, b) => b[1] - a[1]).slice(0, 6), out: GOLD_OUT.filter(k => gold[k]).map(k => [k, gold[k]]).sort((a, b) => b[1] - a[1]).slice(0, 4), hrs: g.results.length },
    chk: c.results.map(r => ({ ...r, d: J(r.d, {}) })), log: l.results, req: q.results, rej: j.results, watch: (await acConf(env)).watch[uid] || 0 };
}
// 조치: watch 집중 감시 · check 사람 확인 · warn 경고 · logout 모두 로그아웃 · ban/unban. 되돌리는 것 말고는 이유를 꼭 적음
export async function acAct(env, admin, u, act, note, kick, t = Date.now()) {
  const DB = env.DB, tx = [], need = ['warn', 'logout', 'ban', 'unban'].includes(act), s = String(note || '').trim().slice(0, 300);
  if (need && s.length < 2) throw new Error('이유를 적어 주세요');
  if (['warn', 'logout', 'ban'].includes(act) && u.id === admin.id) throw new Error('자기 자신에게는 할 수 없어요');
  if (act === 'watch' || act === 'unwatch') { const w = { ...(await acConf(env, true)).watch }; for (const k of Object.keys(w)) if (w[k] < t) delete w[k]; if (act === 'watch') w[u.id] = t + 7 * D; else delete w[u.id]; tx.push(putSet(env, 'ac_watch', w)); }
  else if (act === 'check') tx.push(DB.prepare('UPDATE ac_chk SET st = 4, done_at = ? WHERE uid = ? AND st = 0').bind(t, u.id), DB.prepare('INSERT INTO ac_chk (uid, at, q) VALUES (?, ?, ?)').bind(u.id, t, JSON.stringify(newQ())));
  else if (act === 'warn') tx.push(DB.prepare("UPDATE characters SET life = json_set(CASE WHEN json_valid(life) THEN life ELSE '{}' END, '$.rwarn', json(?)), ver = ver + 1 WHERE user_id = ?").bind(JSON.stringify({ at: t, msg: s, k: 'ac' }), u.id));
  else if (act === 'logout') tx.push(DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(u.id));
  else if (act === 'ban') tx.push(DB.prepare("UPDATE users SET banned = 1, ban_until = 0, ban_msg = '' WHERE id = ?").bind(u.id), DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(u.id));
  else if (act === 'unban') tx.push(DB.prepare("UPDATE users SET banned = 0, ban_until = 0, ban_msg = '' WHERE id = ?").bind(u.id));
  else throw new Error('없는 조치예요');
  tx.push(DB.prepare('INSERT INTO ac_log (at, admin, uid, act, note) VALUES (?, ?, ?, ?, ?)').bind(t, admin.id, u.id, act, s));
  await DB.batch(tx); CONF.at = 0;
  if (act === 'ban') await kick('이용이 정지됐어요'); if (act === 'logout') await kick('다시 로그인해 주세요');
}
