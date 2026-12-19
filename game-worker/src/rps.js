// ✊ 역전! 가위바위보 방 (Durable Object, 하나만 씀) — 2026-12-19 사용자 기획서 (Downloads/reversal_rock_paper_scissors.md)
// - 관리자(개발자)가 열면 30초, 미니 게임 센터에서 누구나 열면 2분 모집 (5명 이상) → 1대1 토너먼트
// - 판마다 모든 경기가 동시에: 고르기(RPS.pick초) → 둘 다 고르면 바로 공개 → 역전 사슬(서버가 정함, rpsChain) → 끝나면 다음 판
// - 준결승 · 결승은 모두가 같이 봄 (화면이 rpsBig으로 판단). 고르지 않으면 무작위 = 직접 고른 것이 아님 → 보상 없음
// - 웹소켓은 빙고 레이스 주소를 같이 씀 (/bingo-ws?g=rps)
import { DurableObject } from 'cloudflare:workers';
import { toRooms } from './town.js';
import { MINI_PUB, MINI_ADM_REC, RPS, RPS_HANDS, rpsChain, rpsDur, rpsPlace } from '../../assets/js/game-rules.js';

const now = () => Date.now();
const J = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
async function sha256(s) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  return btoa(String.fromCharCode(...d)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
const pow2 = n => { let s = 1; while (s < n) s *= 2; return s; };
const rndHand = () => RPS_HANDS[Math.floor(Math.random() * 3)];

export class Rps extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.r = undefined; }
  async load() { if (this.r === undefined) this.r = (await this.ctx.storage.get('r')) || null; return this.r; }
  async keep() { await this.ctx.storage.put('r', this.r); }

  async fetch(req) {
    const url = new URL(req.url), p = url.pathname, t = now(), R = await this.load();
    await this.kick(R, t);
    if (p === '/force') {
      if (R && !R.done) return J({ error: '이미 역전 가위바위보가 진행 중이에요' }, 400);
      const fb = await req.json().catch(() => ({}));
      if (fb.pub && R?.done && t < (R.doneAt || 0) + MINI_PUB.cd) return J({ error: `${Math.ceil(((R.doneAt || 0) + MINI_PUB.cd - t) / 1000)}초 뒤에 다시 열 수 있어요` }, 400);
      const rec = fb.pub ? RPS.recruit : MINI_ADM_REC;
      this.r = { pub: fb.pub ? 1 : 0, by: fb.pub ? String(fb.by || '').slice(0, 12) : '', start: t + rec, at: t + rec, players: {}, rd: 0, size: 0, ms: [], br: [], ph: 'wait', nextAt: 0, done: false };
      await this.keep(); await this.ctx.storage.setAlarm(this.r.at);
      return J({ start: this.r.start });
    }
    if (p === '/now') {   // 개발자 '바로 시작': 모집을 3초 뒤에 끝냄 (판 번호 start는 그대로)
      if (!R || R.done || t >= R.at) return J({ error: '모집 중인 역전 가위바위보가 없어요' }, 400);
      R.at = t + 3000; await this.keep(); await this.ctx.storage.setAlarm(R.at);
      return J({ start: R.start, at: R.at });
    }
    if (p === '/stop') {
      if (!R || R.done) return J({ error: '진행 중인 게임이 없어요' }, 400);
      R.done = true; R.cancel = 1; R.doneAt = t - MINI_PUB.cd; await this.keep(); await this.ctx.storage.deleteAlarm();
      this.all({ t: 'stop', now: t }); return J({ start: R.start });
    }
    if (p === '/state') return J({ open: R && !R.done && t < R.at ? R.start : 0, at: R && !R.done ? R.at : 0, joined: R && t < R.at ? Object.keys(R.players).length : 0, run: R && !R.done ? R.start : 0, last: R?.done && !R.cancel ? R.start : 0, pub: R?.pub ? 1 : 0, by: R?.by || '', cancel: R?.cancel ? R.start : 0, cd: R?.done ? (R.doneAt || 0) + MINI_PUB.cd : 0 });
    if (p === '/join') {
      const b = await req.json();
      if (!R || R.done || b.start !== R.start || t >= R.at) return J({ error: '역전 가위바위보 모집 시간이 아니에요' }, 400);
      if (!R.players[b.uid] && Object.keys(R.players).length >= RPS.cap) return J({ error: '이번 역전 가위바위보는 자리가 꽉 찼어요' }, 400);
      if (!R.players[b.uid]) R.players[b.uid] = { n: b.nick, look: b.look, out: 0, place: 0, dir: 0, tot: 0, rev: 0, mw: 0, rt: 0 };
      await this.keep();
      return J({ start: R.start, at: R.at, n: Object.keys(R.players).length });
    }
    if (p === '/bot') {   // 클로드AI: 서버가 대신 고름 (직접 고른 것으로 침)
      const b = await req.json().catch(() => ({})), P = R && !R.done && R.players[b.uid]; if (!P) return J({ error: 'no' }, 400);
      P.bot = 1; await this.keep(); return J({ ok: 1 });
    }
    if (p === '/result') {
      const st = Number(url.searchParams.get('start')), uid = Number(url.searchParams.get('uid'));
      if (!R || R.start !== st) return J({ error: '역전 가위바위보 기록이 없어요' }, 404);
      if (!R.done) return J({ error: '역전 가위바위보가 아직 끝나지 않았어요' }, 400);
      if (R.cancel) return J({ error: '취소된 역전 가위바위보예요' }, 400);
      const P = R.players[uid]; if (!P) return J({ error: '이 역전 가위바위보에 참여하지 않았어요' }, 404);
      const win = +(Object.entries(R.players).find(([, q]) => q.place === 1)?.[0] || 0);
      return J({ place: P.place, n: Object.keys(R.players).length, dir: P.dir, tot: P.tot, rev: P.rev, mw: P.mw, pub: R.pub ? 1 : 0, by: P.by || 0, byN: R.players[P.by]?.n || '', win, list: Object.entries(R.players).map(([id, q]) => [+id, q.n, q.place]).sort((x, y) => x[2] - y[2]).slice(0, 64) });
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
  // 경기 하나를 화면에 보낼 모양 (고르는 중엔 고른 패를 숨기고 '골랐는지'만)
  pm(M) {
    const sh = M.ph !== 'pick';
    return { i: M.i, a: M.a, b: M.b, ph: M.ph, pS: M.pS, pE: M.pE, pa: M.ka ? 1 : 0, pb: M.kb ? 1 : 0, dr: M.dr, dh: M.dh || null, ka: sh ? M.ka : '', kb: sh ? M.kb : '', au: sh ? M.au : 0, w0: M.w0, st: sh ? M.steps : null, sAt: M.sAt, end: M.end, w: M.w };
  }
  pub(R, t) { return { start: R.start, at: R.at, rd: R.rd, size: R.size, left: R.left, ph: R.ph, nextAt: R.nextAt, bye: R.bye || 0, nx: R.ph === 'gap' ? R.next : [], ms: R.ms.map(M => this.pm(M)), br: R.br, now: t }; }

  async webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > 200) return;
    let m; try { m = JSON.parse(msg); } catch { return; }
    const a = ws.deserializeAttachment() || {}, R = await this.load(), t = now();
    await this.kick(R, t);
    if (a.pending) {
      if (m.t !== 'auth' || !/^[\w-]{20,}$/.test(String(m.token || ''))) return ws.close(4401, 'auth');
      const u = await this.env.DB.prepare('SELECT u.id FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?').bind(await sha256(m.token), t).first();
      if (!u || !R || !R.players[u.id] || R.done) { this.send(ws, { t: 'gone' }); return ws.close(4403, 'not in rps'); }
      for (const w of this.ctx.getWebSockets()) if (w !== ws && w.deserializeAttachment()?.uid === u.id) try { w.close(4002, 'dup'); } catch {}
      ws.serializeAttachment({ uid: u.id });
      return this.send(ws, { t: 'hi', id: u.id, ps: Object.entries(R.players).map(([id, P]) => ({ id: +id, n: P.n, look: P.look, out: P.out })), ...this.pub(R, t) });
    }
    if (!a.uid || !R || R.done) return;
    if (m.t === 'k' && RPS_HANDS.includes(m.k)) {   // 패 고르기 (상대가 고르기 전엔 바꿀 수 있음)
      const M = R.ms.find(x => x.ph === 'pick' && (x.a === a.uid || x.b === a.uid)); if (!M || t < M.pS || t > M.pE + 400) return;
      if (M.a === a.uid) { M.ka = m.k; M.da = 1; } else { M.kb = m.k; M.db = 1; }
      this.all({ t: 'pk', i: M.i, w: M.a === a.uid ? 0 : 1, now: t });
      if (M.ka && M.kb) { this.resolve(R, M, t); await this.keep(); this.all({ t: 'm', m: this.pm(M), now: t }); await this.schedule(R, t); }
      else await this.keep();
    }
  }
  async webSocketClose(ws) { try { ws.close(); } catch {} }
  async kick(R, t) {
    if (!R || R.done || t < R.at) return;
    const al = await this.ctx.storage.getAlarm();
    if (!al) await this.ctx.storage.setAlarm(t + 50); else if (al < t - 2000) await this.alarm();
  }

  // 새 판: 살아 있는 사람을 둘씩 묶음 (홀수면 마지막 사람은 부전승). 첫 판은 섞어서
  newRound(R, t) {
    const ids = R.rd ? R.next : this.byeOrder(R, Object.keys(R.players).map(Number).sort(() => Math.random() - .5));
    R.rd++; R.left = ids.length; R.size = pow2(ids.length); R.bye = 0; R.ph = 'play'; R.ms = []; R.next = [];
    const big = R.left <= 4, pS = t + (big ? RPS.bigIntro * 1000 : 700), row = [];
    for (let i = 0; i < ids.length; i += 2) {
      const a = ids[i], b = ids[i + 1] || 0;
      if (!b) { row.push([a, 0, a]); continue; }   // 부전승
      const M = { i: R.ms.length, a, b, ph: 'pick', pS, pE: pS + RPS.pick * 1000, ka: '', kb: '', da: 0, db: 0, dr: 0, w0: -1, steps: null, sAt: 0, end: 0, w: 0 };
      for (const [id, k] of [[a, 'ba'], [b, 'bb']]) if (R.players[id].bot) M[k] = pS + 900 + Math.random() * 2200;
      R.ms.push(M); row.push([a, b, 0]);
    }
    R.br.push(row);
    this.all({ t: 'rd', ...this.pub(R, t) });
  }
  /* 2026-12-19 사용자: 부전승이 같은 사람에게 계속 걸리던 것(늘 맨 끝 사람) → 판마다 무작위 섞고, 부전승을 덜 받은 사람 중 무작위로 맨 끝(부전승) */
  byeOrder(R, ids) {
    ids = ids.slice().sort(() => Math.random() - .5); R.bye = 0;
    if (ids.length % 2) {
      const bn = id => R.players[id].bye | 0, mn = Math.min(...ids.map(bn)), c = ids.filter(id => bn(id) === mn), by = c[Math.floor(Math.random() * c.length)];
      R.players[by].bye = bn(by) + 1; ids = ids.filter(x => x !== by).concat(by); R.bye = by;
    }
    return ids;
  }
  // 둘 다 골랐거나 시간이 됨 → 비기면 다시 고르기, 아니면 역전 사슬을 정하고 공개
  resolve(R, M, t) {
    for (const [k, d, id] of [['ka', 'da', M.a], ['kb', 'db', M.b]]) {
      const P = R.players[id]; P.tot++;
      if (M[k] && (M[d] || P.bot)) P.dir++; else { M[k] = rndHand(); M.au = (M.au || 0) | (k === 'ka' ? 1 : 2); }   // 안 골랐으면 무작위 (보상 조건에서 빠짐)
    }
    if (M.ka === M.kb && M.dr + 1 >= RPS.drawMax) {   /* 2026-12-19 사용자: 10번 비기면 둘 다 탈락 */
      M.dr++; M.dh = [M.ka, M.kb]; M.ph = 'done'; M.w = 0; M.sAt = t; M.end = t;
      for (const id of [M.a, M.b]) { const P = R.players[id]; P.out = R.size; P.place = rpsPlace(R.size); P.by = 0; }
      const row = R.br[R.br.length - 1], r = row.find(x => x[0] === M.a && x[1] === M.b); if (r) r[2] = 0; return;
    }
    if (M.ka === M.kb) {   // 비김 → 바로 다시 (짧게)
      M.dr++; M.dh = [M.ka, M.kb]; M.ka = ''; M.kb = ''; M.da = 0; M.db = 0; M.au = 0; M.pS = t + RPS.redoGap * 1000; M.pE = M.pS + RPS.redo * 1000;
      for (const [id, k] of [[M.a, 'ba'], [M.b, 'bb']]) if (R.players[id].bot) M[k] = M.pS + 500 + Math.random() * 1400;
      return;
    }
    const c = rpsChain(M.ka, M.kb); M.w0 = c.w0; M.steps = c.steps; M.w = c.w ? M.b : M.a; M.ph = 'show'; M.sAt = t; M.end = t + rpsDur(c.steps); M.dh = null;
    const rev = [0, 0]; for (const s of c.steps) if (s[1]) rev[s[0]]++;
    R.players[M.a].rev = Math.max(R.players[M.a].rev, rev[0]); R.players[M.b].rev = Math.max(R.players[M.b].rev, rev[1]);
    R.players[M.a].rt = (R.players[M.a].rt || 0) + rev[0]; R.players[M.b].rt = (R.players[M.b].rt || 0) + rev[1];   /* 2026-12-19 우승자 지표: 모든 경기 역전 합 */
  }
  finishMatch(R, M) {
    M.ph = 'done'; const lo = M.w === M.a ? M.b : M.a;
    R.players[M.w].mw++; R.players[lo].out = R.size; R.players[lo].place = rpsPlace(R.size); R.players[lo].by = M.w;   /* 나를 이긴 사람 */
    const row = R.br[R.br.length - 1]; const r = row.find(x => x[0] === M.a && x[1] === M.b); if (r) r[2] = M.w;
  }
  async schedule(R, t) {
    if (R.done) return;
    let nx = Infinity;
    if (R.ph === 'wait') nx = R.at;
    else if (R.ph === 'gap') nx = R.nextAt;
    else for (const M of R.ms) {
      if (M.ph === 'pick') { nx = Math.min(nx, M.pE); if (M.ba && !M.ka) nx = Math.min(nx, M.ba); if (M.bb && !M.kb) nx = Math.min(nx, M.bb); }
      else if (M.ph === 'show') nx = Math.min(nx, M.end);
    }
    if (!Number.isFinite(nx)) nx = t + 300;
    await this.ctx.storage.setAlarm(Math.max(t + 30, nx));
  }

  async alarm() {
    const R = await this.load(), t = now(); if (!R || R.done) return;
    if (t < R.at) return this.ctx.storage.setAlarm(R.at);
    const pn = Object.keys(R.players).length;
    if (R.ph === 'wait') {
      if (R.pub && pn < MINI_PUB.min) {   // 누구나 연 것: 5명이 안 되면 취소
        R.done = true; R.cancel = 1; R.doneAt = t; await this.keep();
        this.ctx.waitUntil(toRooms(this.env, { act: 'minicancel', g: 'rps', start: R.start, n: pn })); return;
      }
      if (pn < 2) { R.done = true; R.cancel = 1; R.doneAt = t; await this.keep(); this.all({ t: 'stop', now: t }); return; }
      if (t < R.at + 2500) { await this.ctx.storage.setAlarm(R.at + 2500); return; }   // 시작 화면
      this.newRound(R, t);
    } else if (R.ph === 'gap') {
      if (t >= R.nextAt) this.newRound(R, t);
    } else {
      for (const M of R.ms) {
        if (M.ph === 'pick') {
          let ch = 0;
          if (M.ba && !M.ka && t >= M.ba) { M.ka = rndHand(); M.da = 1; ch = 1; }
          if (M.bb && !M.kb && t >= M.bb) { M.kb = rndHand(); M.db = 1; ch = 1; }
          if ((M.ka && M.kb) || t >= M.pE) { this.resolve(R, M, t); this.all({ t: 'm', m: this.pm(M), now: t }); }
          else if (ch) this.all({ t: 'pk', i: M.i, w: M.ka ? 0 : 1, now: t });
        } else if (M.ph === 'show' && t >= M.end) { this.finishMatch(R, M); this.all({ t: 'm', m: this.pm(M), now: t }); }
      }
      if (R.ms.every(M => M.ph === 'done')) {
        const row = R.br[R.br.length - 1]; R.next = row.map(r => r[2]).filter(Boolean);
        if (R.next.length <= 1) {   // 우승! (나머지가 모두 비겨서 탈락했어도)
          const w = R.next[0]; if (w) R.players[w].place = 1;
          R.done = true; R.doneAt = t; R.ph = 'done'; await this.keep();
          this.all({ t: 'end', br: R.br, win: w || 0, list: Object.entries(R.players).map(([id, q]) => [+id, q.n, q.place, q.mw | 0, q.rt | 0, q.rev | 0]).sort((x, y) => x[2] - y[2]), now: t }); return;
        }
        R.next = this.byeOrder(R, R.next); R.ph = 'gap'; R.nextAt = t + RPS.between * 1000; this.all({ t: 'gap', ...this.pub(R, t) });   /* 다음 판 부전승을 미리 정해 쉬는 동안 보여 줌 */
      }
    }
    await this.keep(); await this.schedule(R, t);
  }
}
