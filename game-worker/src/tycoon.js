// ☕ 카페 타이쿤 서버 (2026-12-27 사용자, 관리자만 — 화면에서 숨기는 것과 따로 여기서도 거절)
// 진행 · 골드 · 손님 · 과제는 모두 서버가 규칙(game-tycoon-rules.js)으로 계산. 화면은 누른 일 목록(ops)만 보내고, 시각은 서버 것만 씀
//   GET /api/tycoon        진행 + 꺼 둔 동안 정산
//   POST /api/tycoon/act   {seq, ops: [[종류, …]…]} 최대 60개 — 같은 seq를 다시 보내면 두 번 처리하지 않음
//   POST /api/tycoon/claim 쌓인 체력 음료 받기 (index.js GAME → tyClaim: 캐릭터 저장과 한 batch라 하나만 되는 일이 없음)
import { TYCOON_ON } from '../../assets/js/game-rules.js';
import { TY_ADMIN, TY_POT_H, tyNew, tyFix, tySettle, tyOp, tyStat, tyPotTick, tyPotRate } from '../../assets/js/game-tycoon-rules.js';

const fail = (status, msg) => { const e = new Error(msg); e.status = status; e.mkHttp = true; throw e; };
const json = o => new Response(JSON.stringify(o), { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const LOCAL = /^(localhost|127\.0\.0\.1)$/;
// 시험: 이 컴퓨터에서 wrangler dev --var TY_X:10 으로 켜면 카페 시계만 10배 빠르게 (진짜 서버에는 TY_X가 없음)
const E0 = Date.UTC(2026, 11, 27), speed = env => Math.max(1, Math.min(1e5, Number(env.TY_X) || 1)), clock = (env, t) => { const x = speed(env); return x === 1 ? t : Math.floor(E0 + (t - E0) * x); };
export const tyOk = user => TYCOON_ON && (!TY_ADMIN || !!user.is_admin);
const gate = user => { if (!tyOk(user)) fail(403, '아직 준비 중이에요'); };

let READY = false;   // 표가 없으면 만듦 (migration 0057_tycoon.sql과 같음 — 테스트 서버에서 migration을 깜빡해도 돌게)
export async function tyEnsure(env) {
  if (READY) return;
  await env.DB.batch([env.DB.prepare('CREATE TABLE IF NOT EXISTS tycoon (user_id INTEGER PRIMARY KEY, data TEXT NOT NULL, ver INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL DEFAULT 0)'), env.DB.prepare('CREATE TABLE IF NOT EXISTS ty_guard (x INTEGER, CONSTRAINT ty_guard CHECK (x IS NULL))')]); READY = true;
}
async function load(env, uid, now) {
  await tyEnsure(env);
  const r = await env.DB.prepare('SELECT data, ver FROM tycoon WHERE user_id = ?').bind(uid).first();
  if (!r) return { P: tyNew(now), ver: -1 };
  let P = null; try { P = tyFix(JSON.parse(r.data), now); } catch {}
  if (!P) fail(500, '카페 저장 기록을 읽지 못했어요. 김치복에게 알려 주세요');   // 새 게임으로 덮어쓰지 않음
  return { P, ver: r.ver };
}
const saveQ = (env, uid, P, ver, t) => (ver < 0 ? env.DB.prepare('INSERT INTO tycoon (user_id, data, ver, at) VALUES (?, ?, 1, ?) ON CONFLICT(user_id) DO NOTHING').bind(uid, JSON.stringify(P), t)
  : env.DB.prepare('UPDATE tycoon SET data = ?, ver = ver + 1, at = ? WHERE user_id = ? AND ver = ?').bind(JSON.stringify(P), t, uid, ver));
const out = (env, P, now, more) => json({ p: P, at: now, x: speed(env), ...more });

export async function tyApi(p, m, req, env, user, url) {
  gate(user);
  const local = LOCAL.test(url.hostname);
  let b = null;
  if (m === 'POST') { const t = await req.text(); if (t.length > 8000) fail(413, '보낸 내용이 너무 커요'); try { b = JSON.parse(t || '{}') || {}; } catch { fail(400, '잘못된 요청이에요'); } }
  for (let tries = 0; tries < 3; tries++) {
    const now = clock(env, Date.now()), { P, ver } = await load(env, user.id, now);
    if (m === 'GET' && p === '/api/tycoon') {
      const off = tySettle(P, now);
      if ((await saveQ(env, user.id, P, ver, now).run()).meta.changes) return out(env, P, now, { off });
      continue;
    }
    if (m === 'POST' && p === '/api/tycoon/act') {
      const seq = Number(b.seq), ops = b.ops; if (!Number.isSafeInteger(seq) || seq < 1 || !Array.isArray(ops) || ops.length > 60) fail(400, '잘못된 요청이에요');
      if (b.t0 !== P.t0 || b.st !== P.st || seq !== (P.seq || 0) + 1) { const off = tySettle(P, now); if (ver < 0 && !(await saveQ(env, user.id, P, ver, now).run()).meta.changes) continue; return out(env, P, now, { off, dup: 1 }); }   // 답을 못 받아 다시 보낸 것 · 다른 기기에서 앞서간 것: 처리하지 않고 지금 모습만
      const off = tySettle(P, now), slack = { v: tyStat(P).gpm / 60 * 2 }; let bad = null, n = 0;
      for (const op of ops) { bad = tyOp(P, op, now, slack); if (bad) break; n++; }   // 화면이 서버보다 최대 2초 앞서 있을 수 있음
      P.seq = seq;
      if ((await saveQ(env, user.id, P, ver, now).run()).meta.changes) return out(env, P, now, { off, n, ...(bad && { bad }) });
      continue;
    }
    if (m === 'POST' && p === '/api/tycoon/dev' && local) {   // 테스트 서버에서만: 매장 골라 보기 · 시간 넘기기
      const { TY_N, TY_S, TY_P } = await import('../../assets/js/game-tycoon-rules.js');
      if (b.k === 'reset') { const N = tyNew(now); N.seq = P.seq; if ((await saveQ(env, user.id, N, ver, now).run()).meta.changes) return out(env, N, now); continue; }
      if (b.k === 'go') { const st = Math.max(1, Math.min(TY_N, b.st | 0)), Q = tyNew(now); Q.po = P.po; tyPotTick(Q, now); Q.seq = P.seq; Q.tal = P.tal; Q.star = P.star; for (let i = 1; i < st; i++) { Q.clr = i; Q.st = i; tyOp(Q, ['n'], now); } if (b.full) { const D = TY_S[st]; Q.z = D.z.length; Q.f = D.slots.map(() => Math.ceil(D.lv * (b.full > 1 ? 1 : .3))); Q.h = { ...D.st }; Q.ad = D.ad; } if ((await saveQ(env, user.id, Q, ver, now).run()).meta.changes) return out(env, Q, now); continue; }
      if (b.k === 'skip') { const ms = Math.max(0, Math.min(60 * 864e5, (b.min | 0) * 60e3)); P.at -= ms; P.po.at -= ms; if (P.sp) P.sp -= ms; const off = tySettle(P, now); if ((await saveQ(env, user.id, P, ver, now).run()).meta.changes) return out(env, P, now, { off }); continue; }
    }
    fail(404, '없는 주소예요');
  }
  fail(409, '동시에 여러 요청이 왔어요. 잠시 뒤에 다시 해 주세요');
}
// 음료 받기: 종류마다 999개까지만 받고 나머지는 창고에 그대로
export async function tyClaim(c, env, user, max = 999) {
  gate(user);
  const now = clock(env, Date.now()), { P, ver } = await load(env, user.id, now), R = tyPotRate(P.clr), got = {}; let n = 0;
  tyPotTick(P, now);
  for (const k in R) { const m = Math.min(Math.floor((P.po[k] || 0) + 1e-9), Math.max(0, max - (c.pots[k] || 0))); if (m > 0) { P.po[k] -= m; c.pots[k] = (c.pots[k] || 0) + m; got[k] = m; n += m; } }
  if (!n) fail(400, Object.keys(R).some(k => (P.po[k] || 0) >= 1) ? '음료는 종류마다 999개까지 가질 수 있어요' : '아직 쌓인 음료가 없어요');
  return { tyGot: got, ty: tyView(P, now), log: ['tycoon-pots', JSON.stringify(got)], tx: [saveQ(env, user.id, P, ver, now), env.DB.prepare('INSERT INTO ty_guard (x) SELECT 1 WHERE changes() = 0')] };
}
// 카페 창에 보여 줄 것만 (진행은 저장하지 않음)
const tyView = (P, now) => ({ fresh: P.f.some(x => x) || P.clr ? 0 : 1, rate: tyPotRate(P.clr), st: P.st, clr: P.clr, po: { s: P.po.s, l: P.po.l, xl: P.po.xl }, at: now, h: TY_POT_H });
export async function tyPeek(env, user) { gate(user); const now = clock(env, Date.now()), { P } = await load(env, user.id, now); tyPotTick(P, now); return json({ ...tyView(P, now), x: speed(env) }); }
