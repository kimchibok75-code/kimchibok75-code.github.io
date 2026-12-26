// 🎮 치복 서바이버즈 서버 (3단계, 2026-12-06) — 프로필 · 판 시작/정산 · 영구 특성 · 캐릭터 해금 · 랭킹
// 본게임과 완전히 따로: 캐릭터(characters) 표는 안 건드리고 surv 표 한 줄에 JSON (surv.data, ver로 겹친 저장 막기)
// 판 검사는 가볍게 (사용자: 휘장은 본게임에 아무것도 안 줌): 시작한 판 id · 실제 흐른 시간 · 처치 수 상한 · 엘리트 수 · 클리어 조건만 봄
// 요청 = 판마다 시작 1번 + 끝 1번 (무료 한도 아끼기). 랭킹 표 surv_best (맵 · 난이도마다 그 사람 최고 기록 하나)
import { SV_MAPS, SV_MAP_BY, SV_DIFF_BY, SV_CHAR_BY, SV_TALENT_BY, SV_TALENT_COST, SV_TALENT_MAX, SV_TALENT_ON, SV_ACH, SV_RUN, svProfile, svFix, svOpen, svCharNeed, svReward, svBetter } from '../../assets/js/game-surv-rules.js';

const now = () => Date.now();
const fail = (status, msg) => { const e = new Error(msg); e.status = status; e.mkHttp = true; throw e; };   // index.js가 사람이 읽는 오류로 돌려줌
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const HIDE = u => u.nick === '테스트' || /^zz/i.test(u.nick);   // 랭킹에서 빠지는 계정 (index.js RANK_HIDE와 같게)
const W_IDS = ['w01', 'w02', 'w03', 'w04', 'w05', 'w06', 'w07', 'w08', 'w09', 'w10', 'w11', 'w12'], P_IDS = ['p01', 'p02', 'p03', 'p04', 'p05', 'p06', 'p07', 'p08', 'p09', 'p10', 'p11', 'p12', 'p13'], E_IDS = ['e01', 'e02', 'e03', 'e04', 'e05', 'e06', 'e07', 'e08', 'e09', 'e10', 'e11', 'e12'];

let READY = false;   // 표가 없으면 만듦 (migration 0044_surv.sql과 같음 — 테스트 서버에서 migration을 깜빡해도 돌게)
async function ensure(env) {
  if (READY) return; READY = true;
  await env.DB.batch([
    env.DB.prepare('CREATE TABLE IF NOT EXISTS surv (user_id INTEGER PRIMARY KEY, data TEXT NOT NULL, ver INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL DEFAULT 0)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS surv_best (user_id INTEGER NOT NULL, map TEXT NOT NULL, diff TEXT NOT NULL, clear INTEGER NOT NULL, boss REAL NOT NULL, t INTEGER NOT NULL, kills INTEGER NOT NULL, lv INTEGER NOT NULL, ch TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (user_id, map, diff))'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS surv_best_rank ON surv_best (map, diff, clear DESC, boss, t DESC, kills DESC)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS surv_runs (id TEXT PRIMARY KEY, user_id INTEGER NOT NULL, at INTEGER NOT NULL, ver TEXT NOT NULL, ch TEXT NOT NULL, map TEXT NOT NULL, diff TEXT NOT NULL, res TEXT NOT NULL, t INTEGER NOT NULL, lv INTEGER NOT NULL, tal TEXT NOT NULL, kills INTEGER NOT NULL, hurt INTEGER NOT NULL, cause TEXT NOT NULL, w TEXT NOT NULL, p TEXT NOT NULL, e TEXT NOT NULL, boss INTEGER NOT NULL, boss_t REAL NOT NULL, medals INTEGER NOT NULL, x INTEGER NOT NULL)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS surv_runs_at ON surv_runs (at)'),
  ]);
}
async function load(env, uid) {
  const r = await env.DB.prepare('SELECT data, ver FROM surv WHERE user_id = ?').bind(uid).first();
  let P = null; try { P = r ? JSON.parse(r.data) : null; } catch {}
  return { P: svFix(P), ver: r ? r.ver : -1 };
}
async function save(env, uid, P, ver, extra = []) {
  const s = JSON.stringify(P), t = now();
  const q = ver < 0 ? env.DB.prepare('INSERT INTO surv (user_id, data, ver, at) VALUES (?, ?, 1, ?) ON CONFLICT(user_id) DO NOTHING').bind(uid, s, t)
    : env.DB.prepare('UPDATE surv SET data = ?, ver = ver + 1, at = ? WHERE user_id = ? AND ver = ?').bind(s, t, uid, ver);
  const res = await env.DB.batch([q, ...extra]);
  if (!res[0].meta.changes) fail(409, '다른 곳에서 바뀌었어요. 다시 해 주세요');
}
// 화면에 보낼 것 (진행 중 판은 id · 조건만)
const out = P => ({ medals: P.medals, chars: P.chars, tal: P.tal, on: P.on, rec: P.rec, col: P.col, ach: P.ach, st: P.st, first: P.first, run: P.run ? { id: P.run.id, map: P.run.map, diff: P.run.diff, ch: P.run.ch, at: P.run.at } : null, log: P.log.slice(0, 10) });
function achCheck(P) {   // 새로 이룬 업적: 그 자리에서 휘장 (같은 저장에 같이)
  const got = [];
  for (const a of SV_ACH) if (!P.ach[a.id] && a.ok(P)) { P.ach[a.id] = now(); P.medals += a.g; got.push({ id: a.id, n: a.n, g: a.g }); }
  return got;
}
async function readJson(req) { const t = await req.text(); if (t.length > 6000) fail(413, '보낸 내용이 너무 커요'); try { return JSON.parse(t || '{}') || {}; } catch { fail(400, '잘못된 요청이에요'); } }

export async function survApi(p, m, req, env, user, url) {
  await ensure(env);
  const local = /^(localhost|127\.0\.0\.1)$/.test(url.hostname);
  if (m === 'GET' && p === '/api/surv') { const { P } = await load(env, user.id); return json(out(P)); }
  if (m === 'GET' && p === '/api/surv/admin') { if (!user.is_admin) fail(403, '관리자만 볼 수 있어요'); return json(await adminDash(env, url)); }
  if (m === 'GET' && p === '/api/surv/rank') return json(await rank(env, user, url.searchParams.get('map'), url.searchParams.get('diff')));
  if (m !== 'POST') fail(404, '없는 주소예요');
  const b = await readJson(req), { P, ver } = await load(env, user.id);
  if (p === '/api/surv/start') {   // 판 시작: 판 id · 조건 · 켠 특성 단계를 기억 (한 사람에 진행 중 판 하나, 새로 시작하면 예전 판은 보상 없이 끝)
    const map = String(b.map || ''), diff = String(b.diff || ''), ch = String(b.ch || '');
    if (!SV_MAP_BY[map] || !SV_DIFF_BY[diff]) fail(400, '없는 맵이에요');
    if (!svOpen(P, map, diff)) fail(400, '아직 열리지 않은 맵 · 난이도예요');
    if (!SV_CHAR_BY[ch] || !P.chars.includes(ch)) fail(400, '아직 없는 캐릭터예요');
    const tal = {}; for (const k of P.on) if (P.tal[k]) tal[k] = P.tal[k];
    P.run = { id: crypto.randomUUID(), map, diff, ch, tal, at: now(), k: local && b.short ? .2 : 1 };
    await save(env, user.id, P, ver);
    return json({ ok: 1, run: { id: P.run.id, tal, k: P.run.k }, prof: out(P) });
  }
  if (p === '/api/surv/end') return end(env, user, P, ver, b, local, req.headers?.get?.('X-Ver') || 'dev');
  if (p === '/api/surv/talent') {   // 특성 사기 (한 단계씩)
    const T = SV_TALENT_BY[b.k]; if (!T) fail(400, '없는 특성이에요');
    const lv = P.tal[b.k] || 0; if (lv >= SV_TALENT_MAX) fail(400, '이미 최고 단계예요');
    const cost = SV_TALENT_COST[lv]; if (P.medals < cost) fail(400, `생존 휘장이 ${cost - P.medals}개 모자라요`);
    P.medals -= cost; P.tal[b.k] = lv + 1; P.log.unshift({ k: 'tal', id: b.k, g: -cost, at: now() }); P.log.length = Math.min(P.log.length, SV_RUN.log);
    const ach = achCheck(P); await save(env, user.id, P, ver); return json({ ok: 1, ach, prof: out(P) });
  }
  if (p === '/api/surv/equip') {   // 켤 특성 (3개까지, 가진 것만)
    const list = Array.isArray(b.on) ? [...new Set(b.on.map(String))].filter(k => SV_TALENT_BY[k] && P.tal[k]).slice(0, SV_TALENT_ON) : [];
    P.on = list; await save(env, user.id, P, ver); return json({ ok: 1, prof: out(P) });
  }
  if (p === '/api/surv/unlock') {   // 캐릭터 해금 (조건 + 휘장)
    const c = SV_CHAR_BY[b.id]; if (!c || !c.cost) fail(400, '없는 캐릭터예요');
    if (P.chars.includes(c.id)) fail(400, '이미 있어요');
    if (!svCharNeed(P, c.id)) fail(400, `조건이 아직이에요: ${c.needTx}`);
    if (P.medals < c.cost) fail(400, `생존 휘장이 ${c.cost - P.medals}개 모자라요`);
    P.medals -= c.cost; P.chars.push(c.id); P.log.unshift({ k: 'char', id: c.id, g: -c.cost, at: now() }); P.log.length = Math.min(P.log.length, SV_RUN.log);
    await save(env, user.id, P, ver); return json({ ok: 1, prof: out(P) });
  }
  fail(404, '없는 주소예요');
}
// 판 끝: 화면이 보낸 결과를 가볍게 검사 → 휘장 · 기록 · 도감 · 업적 · 랭킹
async function end(env, user, P, ver, b, local, gv) {
  const run = P.run;
  if (!run || run.id !== b.id) {   // 같은 판을 두 번 보내면 (응답을 못 받아 다시 보낸 경우) 지난 결과 그대로
    const last = P.log.find(l => l.run === b.id); if (last) return json({ ok: 1, again: 1, res: last.res, prof: out(P) });
    fail(400, '끝난 판이에요');
  }
  const t0 = now(), wall = (t0 - run.at) / 1000, k = run.k || 1;
  if (t0 - run.at > SV_RUN.expire) { P.run = null; await save(env, user.id, P, ver); fail(400, '너무 오래된 판이라 정산하지 않았어요'); }
  // 생존 시간: 실제 흐른 시간보다 길 수 없음 (일시정지 · 레벨업 선택은 실제 시간만 늘어남). 짧은 판(테스트 서버)은 5배
  const T = Math.max(0, Math.min(SV_RUN.sec, Number(b.t) || 0, (wall + 5) / k));
  const bossSec = Math.max(0, Math.min(SV_RUN.boss, Number(b.boss) || 0));
  const clear = !!b.clear && T >= SV_RUN.sec - 1 && wall + 5 >= (SV_RUN.sec * k + bossSec) * .95;
  const K = Math.max(0, Math.min(SV_RUN.maxKills, Math.floor(Number(b.kills) || 0), Math.floor(T * 12 + 20)));   // 1초에 12마리 넘게는 못 잡음 (생성 상한, 2026-12-06 몬스터 늘림)
  const E = Math.max(0, Math.min(SV_RUN.maxElite, Math.floor(Number(b.elite) || 0), Math.floor(T / 180)));   // 3 · 6 · 9 · 12분
  const lv = Math.max(1, Math.min(80, Math.floor(Number(b.lv) || 1)));
  const pick = (a, ids) => (Array.isArray(a) ? [...new Set(a.map(String))].filter(x => ids.includes(x)) : []);
  const ws = pick(b.w, W_IDS).slice(0, 5), ps = pick(b.p, P_IDS).slice(0, 5), es = pick(b.e, E_IDS).filter(e => T >= 355 && ws.includes('w' + e.slice(1))).slice(0, 5);   // 진화는 6분 엘리트 상자부터 (그 전에 끝난 판은 안 셈)
  const ms = Array.isArray(b.m) ? [...new Set(b.m.map(String))].filter(x => /^[a-z]{2,10}$/.test(x)).slice(0, 20) : [];
  // 휘장
  const got = svReward(T, K, E, clear, run.diff), key = run.map + ':' + run.diff;
  let first = 0; if (clear && !P.first[key]) { first = SV_DIFF_BY[run.diff].first; P.first[key] = t0; }
  P.medals += got + first;
  // 기록 · 도감 · 누적
  const R0 = P.rec[key] || { t: 0, k: 0, lv: 0, c: 0, b: null };
  R0.t = Math.max(R0.t, Math.floor(T)); R0.k = Math.max(R0.k, K); R0.lv = Math.max(R0.lv, lv);
  if (clear) { R0.c++; R0.b = R0.b == null ? bossSec : Math.min(R0.b, bossSec); }
  P.rec[key] = R0;
  for (const x of ws) P.col.w[x] = (P.col.w[x] || 0) + 1; for (const x of ps) P.col.p[x] = (P.col.p[x] || 0) + 1; for (const x of es) P.col.e[x] = (P.col.e[x] || 0) + 1;
  for (const x of ms) P.col.m[x] = 1; P.col.map[run.map] = (P.col.map[run.map] || 0) + 1;
  P.st.runs++; P.st.kills += K; if (clear) P.st.clears++; P.st.evoBest = Math.max(P.st.evoBest || 0, es.length);
  const ach = achCheck(P);
  const res = { got, first, ach, T: Math.floor(T), K, E, clear, key };
  P.log.unshift({ k: 'run', run: run.id, g: got + first + ach.reduce((s, a) => s + a.g, 0), res, at: t0 }); P.log.length = Math.min(P.log.length, SV_RUN.log);
  P.run = null;
  // 랭킹 (짧은 판 · 랭킹 빠지는 계정은 안 적음)
  const extra = [], mine = { clear: clear ? 1 : 0, boss: clear ? bossSec : 0, t: Math.floor(T), kills: K };
  if (k === 1 && !HIDE(user) && T >= SV_RUN.minSec) {
    const old = await env.DB.prepare('SELECT clear, boss, t, kills FROM surv_best WHERE user_id = ? AND map = ? AND diff = ?').bind(user.id, run.map, run.diff).first();
    if (svBetter(mine, old)) extra.push(env.DB.prepare('INSERT INTO surv_best (user_id, map, diff, clear, boss, t, kills, lv, ch, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(user_id, map, diff) DO UPDATE SET clear = excluded.clear, boss = excluded.boss, t = excluded.t, kills = excluded.kills, lv = excluded.lv, ch = excluded.ch, at = excluded.at')
      .bind(user.id, run.map, run.diff, mine.clear, mine.boss, mine.t, mine.kills, lv, run.ch, t0));
    if (extra.length) delete RANK_MEM[run.map + ':' + run.diff];
  }
  // 관리자 통계: 한 판에 한 줄 (전투 중에는 안 씀, 끝날 때 이 저장과 같이). 화면이 보낸 무기별 레벨 · 피해는 이 판 무기만 · 숫자로만 받음
  const num = (v, mx) => Math.max(0, Math.min(mx, Math.round(Number(v) || 0)));
  const wd = (Array.isArray(b.wd) ? b.wd : []).filter(x => Array.isArray(x) && ws.includes(String(x[0]))).slice(0, 5).map(x => [String(x[0]), num(x[1], 6), num(x[2], 1e9), es.includes('e' + String(x[0]).slice(1)) ? 1 : 0]);
  const pd = (Array.isArray(b.pd) ? b.pd : []).filter(x => Array.isArray(x) && ps.includes(String(x[0]))).slice(0, 5).map(x => [String(x[0]), num(x[1], 5)]);
  const how = clear ? 'clear' : b.how === 'quit' ? 'quit' : 'dead', cause = how === 'dead' ? String(b.cause || '?').replace(/[^a-z0-9]/gi, '').slice(0, 12) || '?' : '';
  extra.push(env.DB.prepare('INSERT OR IGNORE INTO surv_runs (id, user_id, at, ver, ch, map, diff, res, t, lv, tal, kills, hurt, cause, w, p, e, boss, boss_t, medals, x) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(run.id, user.id, t0, String(gv).slice(0, 16), run.ch, run.map, run.diff, how, Math.floor(T), lv, JSON.stringify(run.tal || {}), K, num(b.hurt, 1e9), cause, JSON.stringify(wd), JSON.stringify(pd), JSON.stringify(es), clear ? 1 : 0, Math.round(bossSec * 10) / 10, res.got + res.first + ach.reduce((s2, a) => s2 + a.g, 0), k < 1 || HIDE(user) ? 1 : 0));
  await save(env, user.id, P, ver, extra);
  return json({ ok: 1, res, prof: out(P) });
}
// 랭킹: 맵 · 난이도마다 50명 + 내 순위 (30초 기억)
const RANK_MEM = {};
async function rank(env, user, map, diff) {
  if (!SV_MAP_BY[map] || !SV_DIFF_BY[diff]) fail(400, '없는 맵이에요');
  const key = map + ':' + diff; let M = RANK_MEM[key];
  if (!M || now() - M.at > 30e3) {
    const rows = (await env.DB.prepare("SELECT b.user_id AS id, u.nick, b.clear, b.boss, b.t, b.kills, b.lv, b.ch FROM surv_best b JOIN users u ON u.id = b.user_id WHERE b.map = ? AND b.diff = ? AND u.banned = 0 AND u.nick <> '테스트' AND u.nick NOT LIKE 'zz%' ORDER BY b.clear DESC, CASE WHEN b.clear = 1 THEN b.boss ELSE 0 END ASC, b.t DESC, b.kills DESC, b.at LIMIT 300").bind(map, diff).all()).results;
    M = RANK_MEM[key] = { at: now(), rows };
  }
  const i = M.rows.findIndex(r => r.id === user.id);
  return { list: M.rows.slice(0, 50), me: i >= 0 ? { rank: i + 1, ...M.rows[i] } : null, total: M.rows.length };
}

// ── 관리자 대시보드 (2026-12-06 사용자 지시서): 관리자가 열 때만 읽음 (자동 갱신 없음). 기간 안 판(최대 5,000줄)을 여기서 모아 셈 ──
const DASH_MEM = {};
async function adminDash(env, url) {
  const days = Math.max(1, Math.min(90, Number(url.searchParams.get('days')) || 7)), all = url.searchParams.get('all') === '1', key = days + ':' + all;
  if (DASH_MEM[key] && now() - DASH_MEM[key].at < 30e3 && url.searchParams.get('fresh') !== '1') return DASH_MEM[key].v;
  const since = now() - days * 864e5;
  const rows = (await env.DB.prepare(`SELECT * FROM surv_runs WHERE at >= ?${all ? '' : ' AND x = 0'} ORDER BY at DESC LIMIT 5000`).bind(since).all()).results;
  const pct = (a, b) => (b ? Math.round(a / b * 1000) / 10 : 0), avg = (a, b) => (b ? Math.round(a / b * 10) / 10 : 0);
  const grp = () => ({ n: 0, c: 0, d: 0, q: 0, t: 0, k: 0, lv: 0 }), add = (g, r) => { g.n++; g[r.res === 'clear' ? 'c' : r.res === 'quit' ? 'q' : 'd']++; g.t += r.t; g.k += r.kills; g.lv += r.lv; };
  const fin = g => ({ n: g.n, clear: pct(g.c, g.n), dead: pct(g.d, g.n), quit: pct(g.q, g.n), t: Math.round(g.t / (g.n || 1)), kl: Math.round(g.k / (g.n || 1)), lv: avg(g.lv, g.n) });
  const tot = grp(), users = new Set(), byMD = {}, byCh = {}, cause = {}, W = {}, Pa = {}, Ev = {}, combo = {}, tal = {}, ver = {};
  let medals = 0, hurt = 0, bossN = 0, bossT = 0;
  for (const r of rows) {
    add(tot, r); users.add(r.user_id); medals += r.medals; hurt += r.hurt; ver[r.ver] = (ver[r.ver] || 0) + 1;
    add(byMD[r.map + ':' + r.diff] ||= grp(), r); add(byCh[r.ch] ||= grp(), r);
    if (r.res === 'dead') cause[r.cause] = (cause[r.cause] || 0) + 1;
    if (r.boss) { bossN++; bossT += r.boss_t; }
    let w = [], p = [], e = [], tl = {}; try { w = JSON.parse(r.w); p = JSON.parse(r.p); e = JSON.parse(r.e); tl = JSON.parse(r.tal); } catch {}
    const dsum = w.reduce((s2, x) => s2 + x[2], 0) || 1;
    for (const [id, lv, dmg, ev] of w) { const o = W[id] ||= { n: 0, c: 0, lv: 0, dmg: 0, share: 0, dps: 0, evo: 0 }; o.n++; if (r.res === 'clear') o.c++; o.lv += lv; o.dmg += dmg; o.share += dmg / dsum; o.dps += dmg / Math.max(1, r.t); if (ev) o.evo++; }
    for (const [id, lv] of p) { const o = Pa[id] ||= { n: 0, c: 0, lv: 0 }; o.n++; if (r.res === 'clear') o.c++; o.lv += lv; }
    for (const id of e) Ev[id] = (Ev[id] || 0) + 1;
    const ck = w.map(x => x[0]).sort().join('+'); if (ck) { const o = combo[ck] ||= { n: 0, c: 0, t: 0 }; o.n++; if (r.res === 'clear') o.c++; o.t += r.t; }
    for (const k in tl) { const o = tal[k] ||= { n: 0, lv: 0 }; o.n++; o.lv += tl[k]; }
  }
  const v = {
    days, rows: rows.length, cap: rows.length >= 5000, users: users.size, tot: fin(tot), medals: Math.round(medals / (rows.length || 1)), hurt: Math.round(hurt / (rows.length || 1)), boss: { n: bossN, t: avg(bossT, bossN) },
    md: Object.entries(byMD).map(([k, g]) => ({ k, ...fin(g) })).sort((a, b) => b.n - a.n),
    ch: Object.entries(byCh).map(([k, g]) => ({ k, ...fin(g) })).sort((a, b) => b.n - a.n),
    cause: Object.entries(cause).sort((a, b) => b[1] - a[1]),
    w: Object.entries(W).map(([k, o]) => ({ k, n: o.n, pick: pct(o.n, rows.length), clear: pct(o.c, o.n), lv: avg(o.lv, o.n), share: pct(o.share, o.n), dps: Math.round(o.dps / o.n), dmg: Math.round(o.dmg / o.n), evo: pct(o.evo, o.n) })).sort((a, b) => b.n - a.n),
    p: Object.entries(Pa).map(([k, o]) => ({ k, n: o.n, pick: pct(o.n, rows.length), clear: pct(o.c, o.n), lv: avg(o.lv, o.n) })).sort((a, b) => b.n - a.n),
    e: Object.entries(Ev).sort((a, b) => b[1] - a[1]),
    combo: Object.entries(combo).map(([k, o]) => ({ k, n: o.n, clear: pct(o.c, o.n), t: Math.round(o.t / o.n) })).sort((a, b) => b.n - a.n).slice(0, 15),
    tal: Object.entries(tal).map(([k, o]) => ({ k, n: o.n, lv: avg(o.lv, o.n) })).sort((a, b) => b.n - a.n),
    ver: Object.entries(ver).sort((a, b) => b[1] - a[1]).slice(0, 6),
    recent: rows.slice(0, 20).map(r => ({ at: r.at, uid: r.user_id, ch: r.ch, map: r.map, diff: r.diff, res: r.res, t: r.t, lv: r.lv, kills: r.kills, cause: r.cause, w: r.w, e: r.e })),
  };
  DASH_MEM[key] = { at: now(), v }; return v;
}
