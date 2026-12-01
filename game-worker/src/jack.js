// 치복 온라인 💰 잭팟 레이드 방 (Cloudflare Durable Object, 하나만 씀) — 2026-11-23
// - 분수 잭팟이 터지면(또는 관리자가 열면) 2분 모집 → 1분 동안 참가자가 당첨자를 기본 공격으로 때림 (모두 같은 공격 속도, 스킬 없음)
// - 한 대 맞을 때마다 걸린 돈(당첨금 × JACK.share)에서 코인이 튀어나와 바닥에 떨어짐 → 가까이 간 사람이 주움 (서버가 판정)
// - 끝나면 주운 만큼 각자 골드에 바로 더하고(접속 안 해도), 남은 돈·안 주운 코인은 당첨자에게 돌려줌 (D1 characters.gold 직접, ver + 1)
// - 당첨자는 느리게 도망: 접속 중이면 화면이 움직이고(속도는 서버가 자름), 아니면 서버가 때리는 사람 반대쪽으로 움직임
// - 실시간에 가깝게 (2026-11-23 사용자: 서버를 최대한 써도 됨): 싸우는 동안 0.1초마다 위치 알림, 맞기·줍기는 받는 즉시 알림
import { DurableObject } from 'cloudflare:workers';
import { JACK, jackPer } from '../../assets/js/game-rules.js';

const now = () => Date.now();
const J = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
async function sha256(s) {   // index.js 와 같은 방식 (base64url)
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  return btoa(String.fromCharCode(...d)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
const MW = JACK.W * 32, MH = JACK.H * 32, PAD = 20;
const clampX = x => Math.max(PAD, Math.min(MW - PAD, x)), clampY = y => Math.max(PAD + 30, Math.min(MH - PAD, y));
const r1 = v => Math.round(v * 10) / 10;

export class Jack extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.r = undefined; this.wsAt = new Map(); }
  async load() { if (this.r === undefined) this.r = (await this.ctx.storage.get('r')) || null; return this.r; }
  async keep() { if (this.r) this.r.saved = now(); await this.ctx.storage.put('r', this.r); }
  live(R, t) { return R && !R.done && t >= R.start && t < R.end; }

  async fetch(req) {
    const url = new URL(req.url), p = url.pathname, t = now(), R = await this.load();
    await this.kick(R, t);
    if (p === '/open') {   // 잭팟 당첨 (index.js /api/wish) · 관리자 열기
      const b = await req.json().catch(() => ({}));
      if (R && !R.done) return J({ busy: 1 });
      const pool = Math.max(0, Math.floor(Number(b.pool) || 0)); if (!pool) return J({ error: '걸린 돈이 없어요' }, 400);
      const start = t + JACK.recruit;
      this.r = { start, end: start + JACK.fight, pool, left: pool, per: 0, admin: !!b.admin, cid: 0, coins: [], players: {}, rv: 1, done: false, paid: false, res: null,
        win: { id: b.uid, n: b.nick, look: b.look || {}, x: MW / 2, y: MH / 2, at: 0, gx: MW / 2, gy: MH / 2, wt: 0 } };
      await this.keep(); await this.ctx.storage.setAlarm(start);
      return J({ start, end: this.r.end, pool });
    }
    if (p === '/state') return J({ open: R && !R.done && t < R.start ? R.start : 0, run: R && !R.done ? R.start : 0, last: R?.done ? R.start : 0, end: R?.end || 0,
      joined: R ? Object.keys(R.players).length : 0, pool: R?.pool || 0, left: R?.left || 0, win: R ? { id: R.win.id, n: R.win.n } : null });
    if (p === '/join') {
      const b = await req.json();
      if (!R || R.done || b.start !== R.start || t >= R.end - 3000) return J({ error: '잭팟 레이드에 들어갈 수 있는 시간이 아니에요' }, 400);
      if (b.uid === R.win.id) return J({ start: R.start, end: R.end, n: Object.keys(R.players).length, win: 1 });
      if (!R.players[b.uid] && Object.keys(R.players).length >= JACK.cap) return J({ error: '이번 잭팟 레이드는 자리가 꽉 찼어요' }, 400);
      if (!R.players[b.uid]) {
        const a = Math.random() * 6.283, d = 200 + Math.random() * 90;
        R.players[b.uid] = { n: b.nick, look: b.look, x: Math.round(clampX(MW / 2 + Math.cos(a) * d)), y: Math.round(clampY(MH / 2 + Math.sin(a) * d * .7)), at: 0, hAt: 0, g: 0, hits: 0 };
        R.rv++;
        if (t >= R.start && !R.per) R.per = jackPer(R.pool, Object.keys(R.players).length);
      }
      await this.keep();
      return J({ start: R.start, end: R.end, n: Object.keys(R.players).length });
    }
    if (p === '/result') {   // 끝 알림을 놓친 화면이 결과를 물어봄
      const st = Number(url.searchParams.get('start')), uid = Number(url.searchParams.get('uid'));
      if (!R || R.start !== st) return J({ error: '잭팟 레이드 기록이 없어요' }, 404);
      if (!R.done || !R.res) return J({ error: '아직 끝나지 않았어요' }, 400);
      return J({ ...R.res, mine: uid === R.win.id ? R.res.back : (R.players[uid]?.g || 0), isWin: uid === R.win.id });
    }
    if (p === '/ws') {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
      const [client, server] = Object.values(new WebSocketPair());
      this.ctx.acceptWebSocket(server); server.serializeAttachment({ pending: true, at: t });
      return new Response(null, { status: 101, webSocket: client });
    }
    return J({ error: 'not found' }, 404);
  }

  send(ws, o) { try { ws.send(JSON.stringify(o)); } catch {} }
  all(o) { const s = JSON.stringify(o); for (const w of this.ctx.getWebSockets()) { const a = w.deserializeAttachment(); if (a?.uid) try { w.send(s); } catch {} } }
  winPub(R) { return { id: R.win.id, n: R.win.n, look: R.win.look }; }
  psPub(R, full) { return Object.entries(R.players).map(([id, p]) => full ? { id: +id, n: p.n, look: p.look, x: p.x, y: p.y } : [+id, p.x, p.y]); }
  tell(R, t) {
    const full = R.rv !== R.rvSent; if (full) R.rvSent = R.rv;
    this.all({ t: 's', w: [r1(R.win.x), r1(R.win.y)], ps: this.psPub(R, full), full: full ? 1 : 0, left: R.left, now: t });
  }
  winOnline(R, t) { return !!R.win.at && t - R.win.at < 1500 && this.ctx.getWebSockets().some(w => w.deserializeAttachment()?.uid === R.win.id); }

  // 2026-11-24 자석: 바닥에 떨어진 코인마다 JACK.mag 안 가장 가까운 사람(당첨자 빼고) 쪽으로 JACK.magSp px/초 (화면도 같은 규칙으로 보여 줌)
  magnet(R, t, dt) {
    if (!R.coins.length || !(dt > 0)) return; const ps = Object.entries(R.players).filter(([id]) => +id !== R.win.id).map(([, p]) => p);
    for (const c of R.coins) {
      if (c.l > t) continue; let best = null, bd = JACK.mag;
      for (const p of ps) { const d = Math.hypot(p.x - c.x, p.y - c.y); if (d < bd) { bd = d; best = p; } }
      if (!best || bd < 1) continue; const st = Math.min(bd, JACK.magSp * dt); c.x += (best.x - c.x) / bd * st; c.y += (best.y - c.y) / bd * st; R.dirty = true;
    }
  }
  // 코인 줍기: 바닥에 떨어진(l 지남) 코인 중 그 사람 발 근처
  pick(R, uid, P, t) {
    if (!R.coins.length) return;
    const keep = [];
    for (const c of R.coins) {
      if (c.l <= t && Math.hypot(c.x - P.x, c.y - P.y) <= JACK.coinR + 10) { P.g += c.v; this.all({ t: 'g', i: c.i, by: uid, v: c.v, g: P.g, now: t }); }
      else keep.push(c);
    }
    if (keep.length !== R.coins.length) { R.coins = keep; R.dirty = true; }
  }

  async webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > 200) return;
    let m; try { m = JSON.parse(msg); } catch { return; }
    const a = ws.deserializeAttachment() || {}, R = await this.load(), t = now();
    await this.kick(R, t);
    if (a.pending) {   // 첫 메시지 {t:'auth', token}: 로그인 확인 + 참가자/당첨자인지
      if (m.t !== 'auth' || !/^[\w-]{20,}$/.test(String(m.token || ''))) return ws.close(4401, 'auth');
      const u = await this.env.DB.prepare('SELECT u.id FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?').bind(await sha256(m.token), t).first();
      if (!u || !R || R.done || (u.id !== R.win.id && !R.players[u.id])) { this.send(ws, { t: 'gone' }); return ws.close(4403, 'not in jack'); }
      for (const w of this.ctx.getWebSockets()) if (w !== ws && w.deserializeAttachment()?.uid === u.id) try { w.close(4002, 'dup'); } catch {}
      ws.serializeAttachment({ uid: u.id }); R.rvSent = 0;
      if (u.id === R.win.id) R.win.at = t;
      return this.send(ws, { t: 'hi', id: u.id, isWin: u.id === R.win.id, start: R.start, end: R.end, pool: R.pool, left: R.left, per: R.per,
        win: { ...this.winPub(R), x: r1(R.win.x), y: r1(R.win.y) }, ps: this.psPub(R, true), coins: R.coins.map(c => [c.i, c.v, r1(c.x), r1(c.y), c.l]), g: R.players[u.id]?.g || 0, now: t });
    }
    if (!a.uid || !R || R.done) return;
    const isWin = a.uid === R.win.id, P = isWin ? R.win : R.players[a.uid]; if (!P) return;
    if (m.t === 'p' && Number.isFinite(m.x) && Number.isFinite(m.y)) {   // 내 자리: 속도는 서버가 자름 (순간이동 막기)
      /* 2026-11-24 당첨자가 끊겨 못 달림: 예전엔 50ms 안에 몰려 온 위치는 버리고 한 번에 '속도 × 지난 시간'만 허락 → 휴대폰 데이터처럼 위치가 몰려 오면 서버 자리가 뒤처졌음.
         이제 이동 예산: 흐른 시간만큼 (속도 × 1.3) 쌓이고(최대 0.6초어치) 움직인 만큼 씀 → 몰려 와도 다 받고, 순간이동은 여전히 막힘 */
      const el = Math.min(1, Math.max(0, (t - (P.at || t)) / 1000)); P.at = t;
      if (isWin && t < R.start) return;   // 모집 중에는 당첨자가 가운데 묶여 있음
      const sp = (isWin ? JACK.winSpd : JACK.spd) * 1.3;
      P.bud = Math.min(sp * .6, (P.bud ?? sp * .3) + el * sp);
      let nx = clampX(m.x), ny = clampY(m.y); const dx = nx - P.x, dy = ny - P.y, d = Math.hypot(dx, dy), ok = Math.min(d, P.bud + 6);
      if (d > ok) { nx = P.x + dx / d * ok; ny = P.y + dy / d * ok; }
      P.bud = Math.max(0, P.bud - ok);
      P.x = nx; P.y = ny;
      if (!isWin && this.live(R, t)) this.pick(R, a.uid, P, t);
      return;
    }
    if (m.t === 'h' && !isWin) {   // 기본 공격 (모두 같은 공격 속도 JACK.aspd)
      if (!this.live(R, t) || t - (P.hAt || 0) < JACK.aspd * 1000 * .8) return;
      P.hAt = t;
      const W = R.win, d = Math.hypot(W.x - P.x, W.y - P.y);
      const far = P.look?.cls === 'bow' || P.look?.cls === 'staff';   // 2026-11-24 활·지팡이는 원거리 (JACK.far), 검은 근거리
      if (d > (far ? JACK.far : JACK.range) + 28) return this.all({ t: 'h', by: a.uid, miss: 1, now: t });
      P.hits++;
      if (!R.per) R.per = jackPer(R.pool, Object.keys(R.players).length);
      const amt = Math.min(R.left, R.per), out = [];
      if (amt > 0) {
        R.left -= amt;
        const n = Math.min(JACK.coinN, amt), base = Math.floor(amt / n);
        for (let k = 0; k < n; k++) {
          const v = k === n - 1 ? amt - base * (n - 1) : base, an = Math.random() * 6.283, dd = 36 + Math.random() * 90;
          const c = { i: ++R.cid, v, x: clampX(W.x + Math.cos(an) * dd), y: clampY(W.y + Math.sin(an) * dd * .75), l: t + JACK.land * 1000 };
          R.coins.push(c); out.push([c.i, c.v, r1(c.x), r1(c.y), c.l]);
        }
        R.dirty = true;
      }
      return this.all({ t: 'h', by: a.uid, w: [r1(W.x), r1(W.y)], c: out, left: R.left, now: t });
    }
    if (m.t === 'e' && typeof m.e === 'string' && m.e.length <= 8) { if (t - (P.eAt || 0) < 1500) return; P.eAt = t; this.all({ t: 'e', by: a.uid, e: m.e, now: t }); }   // 이모트 (당첨자 비명 등)
  }
  async webSocketClose(ws) { try { ws.close(); } catch {} }

  // 진행 타이머(alarm)가 끊겼으면 다시 켬
  async kick(R, t) {
    if (!R || R.done || t < R.start) return;
    const al = await this.ctx.storage.getAlarm();
    if (!al) await this.ctx.storage.setAlarm(t + 50);
    else if (al < t - 1500) await this.alarm();
  }

  // 서버가 움직이는 당첨자: 가까운 공격자 반대쪽으로, 아무도 없으면 천천히 서성임. 벽 근처면 가운데 쪽으로
  winAI(R, t, dt) {
    const W = R.win; let fx = 0, fy = 0;
    for (const p of Object.values(R.players)) { const dx = W.x - p.x, dy = W.y - p.y, d = Math.hypot(dx, dy); if (d < 260 && d > 1) { fx += dx / d / Math.max(40, d) * 100; fy += dy / d / Math.max(40, d) * 100; } }
    if (!fx && !fy) {
      if (t > W.wt || Math.hypot(W.gx - W.x, W.gy - W.y) < 10) { W.gx = clampX(MW * (.2 + Math.random() * .6)); W.gy = clampY(MH * (.25 + Math.random() * .55)); W.wt = t + 3000 + Math.random() * 3000; }
      fx = W.gx - W.x; fy = W.gy - W.y;
    }
    const m = 90; if (W.x < m) fx += 2; if (W.x > MW - m) fx -= 2; if (W.y < m + 30) fy += 2; if (W.y > MH - m) fy -= 2;
    const l = Math.hypot(fx, fy); if (l < 1e-6) return;
    W.x = clampX(W.x + fx / l * JACK.winSpd * dt); W.y = clampY(W.y + fy / l * JACK.winSpd * dt);
  }

  async alarm() {
    const R = await this.load(), t = now(); if (!R || R.done) return;
    if (t < R.start - 50) return this.ctx.storage.setAlarm(R.start);
    if (!R.ck) { R.ck = 1; if (Object.keys(R.players).length < JACK.minN) { R.cancel = 1; return this.finish(R, t); } }   // 2026-11-24 참가자 3명 이하면 취소 → 걸린 돈은 당첨자에게 그대로
    const dt = Math.min(.5, Math.max(0, (t - (R.tk || t)) / 1000)); R.tk = t;
    if (!R.per) R.per = jackPer(R.pool, Object.keys(R.players).length);
    if (t < R.end) {
      if (!this.winOnline(R, t)) this.winAI(R, t, dt);
      this.magnet(R, t, dt);   // 2026-11-24 자석: 떨어진 코인이 가까운 사람(당첨자 빼고)에게 끌려감
      for (const [id, p] of Object.entries(R.players)) this.pick(R, +id, p, t);   // 가만히 서 있는 사람도 떨어진 코인을 주움
      this.tell(R, t);
      if (t - (R.saved || 0) > 1000) await this.keep();
      return this.ctx.storage.setAlarm(Math.min(R.end, t + JACK.tick * 1000));
    }
    await this.finish(R, t);
  }

  // 끝: 주운 만큼 각자에게, 남은 돈 + 안 주운 코인은 당첨자에게 (한 번만)
  async finish(R, t) {
    if (R.paid) return;
    R.paid = true; R.done = true;
    const back = R.left + R.coins.reduce((s, c) => s + c.v, 0);
    const list = Object.entries(R.players).map(([id, p]) => ({ id: +id, n: p.n, g: p.g, h: p.hits })).filter(x => x.g > 0 || x.h > 0).sort((a, b) => b.g - a.g);
    R.res = { cancel: R.cancel ? 1 : 0, start: R.start, pool: R.pool, back, win: { id: R.win.id, n: R.win.n }, list: list.slice(0, 50), n: Object.keys(R.players).length, total: R.pool - back };
    R.coins = []; await this.keep();
    const DB = this.env.DB, st = [];
    const JK = "UPDATE characters SET gold = gold + ?, life = CASE WHEN json_valid(life) THEN json_set(life, '$.cnt.jpJkG', COALESCE(json_extract(life, '$.cnt.jpJkG'), 0) + ?) ELSE life END, ver = ver + 1 WHERE user_id = ?";   // 2026-11-30 지시서 33: 회계 키 jpJkG (잭팟 레이드는 지금 꺼져 있음)
    for (const x of list) if (x.g > 0) st.push(DB.prepare(JK).bind(x.g, x.g, x.id));
    if (back > 0) st.push(DB.prepare(JK).bind(back, back, R.win.id));
    st.push(DB.prepare('INSERT INTO activity (user_id, kind, detail, at) VALUES (?, ?, ?, ?)').bind(R.win.id, 'jack', `${R.cancel ? '취소 · ' : ''}걸린 ${R.pool} · 뺏김 ${R.pool - back} · ${R.res.n}명`, t));
    try { for (let i = 0; i < st.length; i += 50) await DB.batch(st.slice(i, i + 50)); } catch (e) { R.payErr = String(e); await this.keep(); }
    this.all({ t: 'end', ...R.res, now: t });
  }
}
