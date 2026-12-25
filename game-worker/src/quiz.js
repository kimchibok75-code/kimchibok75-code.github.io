// 치복 온라인 빙고 레이스 방 (Cloudflare Durable Object, 하나만 씀) — 2026-11-21 (OX 퀴즈 대신. 클래스 이름 Quiz 는 그대로)
// - 관리자가 열면 2분 모집 → 신청한 사람마다 5×5 숫자판(1~50 중 25개)을 만들어 둠 → 웹소켓으로 들어옴
// - 시작 뒤 BINGO.every초마다 숫자 하나씩 부름 (순서는 이 방만 앎). 화면은 내 판에서 그 숫자를 직접 눌러 지움 ({t:'mk', i})
// - '빙고!' ({t:'bingo'}): 지운 칸으로 한 줄이 되면 누른 순서대로 순위. 아니면 BINGO.penalty초 동안 못 누름
// - 보상은 끝난 뒤 각자 /api/bingo/claim 으로 받음 (여기서는 순위만 기억)
import { DurableObject } from 'cloudflare:workers';
import { toRooms } from './town.js';
import { BINGO, bingoCallAt, bingoLastAt, bingoLines, bingoNeed, MINI_PUB, MINI_ADM_REC } from '../../assets/js/game-rules.js';

const now = () => Date.now();
const J = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
async function sha256(s) {   // index.js 와 같은 방식 (base64url)
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  return btoa(String.fromCharCode(...d)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
const MW = BINGO.W * 32, MH = BINGO.H * 32;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nums = () => shuffle(Array.from({ length: BINGO.max }, (_, i) => i + 1));

export class Quiz extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.r = undefined; }
  async load() { if (this.r === undefined) this.r = (await this.ctx.storage.get('r')) || null; return this.r; }
  async keep() { await this.ctx.storage.put('r', this.r); }
  ended(R, t) { return !!R.endAt && t >= R.endAt; }

  async fetch(req) {
    const url = new URL(req.url), p = url.pathname, t = now(), R = await this.load();
    await this.kick(R, t);
    if (p === '/force') {   // 관리자: 지금부터 2분 모집. 부를 숫자 순서는 여기서 정해 둠
      if (R && !R.done) return J({ error: '이미 빙고 레이스가 진행 중이에요' }, 400);
      const b = await req.json().catch(() => ({}));
      if (b.pub && R?.done && t < (R.doneAt || 0) + MINI_PUB.cd) return J({ error: `${Math.ceil(((R.doneAt || 0) + MINI_PUB.cd - t) / 1000)}초 뒤에 다시 열 수 있어요` }, 400);   // 2026-12-12 누구나 여는 것: 끝나고 1분 뒤부터
      const opensAt = Number(b.opensAt) || 0;
      const start = (opensAt || t) + (b.pub || opensAt ? BINGO.recruit : MINI_ADM_REC);   /* 2026-12-19 관리자가 연 것은 30초 */
      if (opensAt && (start <= t || opensAt > t + 5 * 60e3)) return J({ error: '자동 빙고 모집 시간이 아니에요' }, 409);
      this.r = { start, opensAt, need: bingoNeed(b.need), seq: nums().slice(0, BINGO.maxCalls), host: b.host || null, players: {}, ci: -1, wins: [], endAt: 0, done: false, pub: b.pub ? 1 : 0, by: b.pub ? String(b.by || '').slice(0, 12) : '' };
      await this.keep();
      await this.ctx.storage.setAlarm(opensAt ? Math.max(opensAt, t) : start);
      return J({ start: this.r.start, need: this.r.need });
    }
    if (p === '/now') {   // 2026-12-13 사용자: 관리자 '바로 시작' = 모집을 건너뛰고 3초 뒤 시작 (사람 수 상관없이)
      if (!R || R.done || t >= R.start) return J({ error: '모집 중인 빙고 레이스가 없어요' }, 400);
      const from = R.start; R.start = t + 3000; R.opensAt = 0; R.announced = 1; R.go = 1; await this.keep(); await this.ctx.storage.setAlarm(R.start);
      return J({ start: R.start, from, need: R.need });
    }
    if (p === '/stop') {   // 2026-12-13 사용자: 관리자 강제 종료 (모집 중 · 진행 중 모두, 보상 없음 = 취소와 같음)
      if (!R || R.done) return J({ error: '진행 중인 게임이 없어요' }, 400);
      R.done = true; R.cancel = 1; R.doneAt = t - MINI_PUB.cd; await this.keep(); await this.ctx.storage.deleteAlarm();
      this.all({ t: 'stop', now: t }); return J({ start: R.start });
    }
    if (p === '/state') return J({ need: bingoNeed(R?.need), open: R && !R.done && t >= (R.opensAt || 0) && t < R.start ? R.start : 0, joined: R && t < R.start ? Object.keys(R.players).length : 0, run: R && !R.done ? R.start : 0, last: R?.done && !R.cancel ? R.start : 0, pub: R?.pub ? 1 : 0, by: R?.by || '', cancel: R?.cancel ? R.start : 0, cd: R?.done ? (R.doneAt || 0) + MINI_PUB.cd : 0 });
    if (p === '/join') {
      const b = await req.json();
      if (!R || R.done || b.start !== R.start || t < (R.opensAt || 0) || t >= R.start) return J({ error: '빙고 레이스 모집 시간이 아니에요' }, 400);
      if (!R.players[b.uid] && Object.keys(R.players).length >= BINGO.cap) return J({ error: '이번 빙고 레이스는 자리가 꽉 찼어요' }, 400);
      if (!R.players[b.uid]) {
        R.rv = (R.rv || 0) + 1;
        R.players[b.uid] = { n: b.nick, look: b.look, x: Math.round(MW * (.2 + Math.random() * .6)), y: Math.round(MH * (.84 + Math.random() * .08)), at: 0, b: nums().slice(0, 25), m: 0, rank: 0, pen: 0 };
      }
      await this.keep();
      return J({ start: R.start, n: Object.keys(R.players).length });
    }
    if (p === '/bot') {   // 2026-12-18 사용자: 클로드AI도 미니 게임 참가 (서버가 대신 칠함)
      const b = await req.json().catch(() => ({})), P = R && !R.done && R.players[b.uid]; if (!P) return J({ error: 'no' }, 400);
      P.bot = 1; P.dl = 1200 + Math.floor(Math.random() * 2800); await this.keep(); return J({ ok: 1 });
    }
    if (p === '/result') {   // 보상 받기 전 확인 (받았는지는 캐릭터의 life.bgGot 이 지킴)
      const st = Number(url.searchParams.get('start')), uid = Number(url.searchParams.get('uid'));
      if (!R || R.start !== st) return J({ error: '빙고 레이스 기록이 없어요' }, 404);
      if (!R.done) return J({ error: '빙고 레이스가 아직 끝나지 않았어요' }, 400);
      if (R.cancel) return J({ error: '인원이 모자라 취소된 빙고 레이스예요' }, 400);
      const me = R.players[uid]; if (!me) return J({ error: '이 빙고 레이스에 참여하지 않았어요' }, 404);
      return J({ need: bingoNeed(R.need), rank: me.rank, lines: bingoLines(me.m), n: Object.keys(R.players).length, wins: R.wins.length, calls: R.ci + 1, pub: R.pub ? 1 : 0 });
    }
    if (p === '/ws') {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
      const [client, server] = Object.values(new WebSocketPair());
      this.ctx.acceptWebSocket(server); server.serializeAttachment({ pending: true, at: t });
      return new Response(null, { status: 101, webSocket: client });
    }
    return J({ error: 'not found' }, 404);
  }

  // 2026-12-13
  send(ws, o) { try { ws.send(JSON.stringify(o)); } catch {} }
  all(o) { const s = JSON.stringify(o); for (const w of this.ctx.getWebSockets()) { const a = w.deserializeAttachment(); if (a?.uid) try { w.send(s); } catch {} } }
  calls(R) { return R.seq.slice(0, R.ci + 1); }
  pub(R, full) { return { start: R.start, host: full ? R.host : undefined, ps: Object.entries(R.players).map(([id, p]) => full ? { id: +id, n: p.n, look: p.look, x: p.x, y: p.y, rank: p.rank, mc: bitN(p.m) } : [+id, p.x, p.y, p.rank, bitN(p.m)]) }; }   // mc = 칠한 칸 수 (2026-12-13 달리기 경주 순위)
  tell(R, t) { const full = R.rv && R.rv !== R.rvSent; if (full) R.rvSent = R.rv; this.all({ t: 's', ...this.pub(R, full), full: full ? 1 : 0, now: t }); R.bAt = t; }

  async webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > 200) return;
    let m; try { m = JSON.parse(msg); } catch { return; }
    const a = ws.deserializeAttachment() || {}, R = await this.load(), t = now();
    await this.kick(R, t);
    if (a.pending) {   // 첫 메시지 {t:'auth', token}: 로그인 확인 + 참가자인지
      if (m.t !== 'auth' || !/^[\w-]{20,}$/.test(String(m.token || ''))) return ws.close(4401, 'auth');
      const u = await this.env.DB.prepare('SELECT u.id FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?').bind(await sha256(m.token), t).first();
      if (!u || !R || !R.players[u.id] || R.done) { this.send(ws, { t: 'gone' }); return ws.close(4403, 'not in bingo'); }
      for (const w of this.ctx.getWebSockets()) if (w !== ws && w.deserializeAttachment()?.uid === u.id) try { w.close(4002, 'dup'); } catch {}
      ws.serializeAttachment({ uid: u.id }); R.rvSent = 0;
      const P = R.players[u.id];
      return this.send(ws, { t: 'hi', id: u.id, need: bingoNeed(R.need), mpen: P.mpen || 0, ...this.pub(R, true), board: P.b, m: P.m, rank: P.rank, pen: P.pen, calls: this.calls(R), wins: R.wins, endAt: R.endAt, now: t });
    }
    if (!a.uid || !R || R.done) return;
    const P = R.players[a.uid]; if (!P) return;
    if (m.t === 'p' && Number.isFinite(m.x) && Number.isFinite(m.y)) {   // 내 자리 (다른 사람 화면에 보이게만. 놀이에는 상관없음)
      { const w = Math.floor(t / 1000); if (P.mw !== w) { P.mw = w; P.mc2 = 0; } if (++P.mc2 > 15) return; }   // 2026-12-25 사용자: 점프 레이스처럼 0.1초마다 (1초 15개까지, 서버 시계가 메시지 사이에 안 흐를 때가 있어 개수로 막음)
      P.x = Math.max(0, Math.min(MW, Math.round(m.x))); P.y = Math.max(0, Math.min(MH, Math.round(m.y))); P.at = t;
      if (t - (R.pAt || 0) >= 60) { R.pAt = t; this.all({ t: 'pos', ps: Object.entries(R.players).filter(([, Q]) => Q.at).map(([id, Q]) => [+id, Q.x, Q.y, Q.at]), now: t }); }
      if (t - (R.bAt || 0) > 500) this.tell(R, t);
      return;
    }
    if (m.t === 'mk' && Number.isInteger(m.i) && m.i >= 0 && m.i < 25) {   // 칸 지우기: 이미 부른 숫자만
      if (this.ended(R, t) || P.mpen > t) return;
      if (!this.calls(R).includes(P.b[m.i])) { P.mpen = t + BINGO.markPen * 1000; R.dirty = true; return this.send(ws, { t: 'mx', pen: P.mpen, now: t }); }   // 안 나온 숫자 → 1초 못 누름
      P.m |= 1 << m.i; R.dirty = true;
      return;
    }
    if (m.t === 'bingo') {
      if (P.rank || this.ended(R, t) || R.ci < 0) return;
      if (P.pen > t) return this.send(ws, { t: 'no', pen: P.pen, now: t });
      if (bingoLines(P.m) < bingoNeed(R.need)) { P.pen = t + BINGO.penalty * 1000; await this.keep(); return this.send(ws, { t: 'no', pen: P.pen, now: t }); }
      P.rank = R.wins.length + 1;
      const w = { id: a.uid, n: P.n, r: P.rank, at: t - bingoCallAt(R.start, 0) };
      R.wins.push(w);
      if (R.wins.length >= Object.keys(R.players).length && !R.endAt) R.endAt = t + BINGO.outro * 1000;   // 모두 빙고 → 끝
      await this.keep();
      this.all({ t: 'win', ...w, endAt: R.endAt, now: t });
      if (R.endAt) await this.ctx.storage.setAlarm(Math.min(R.endAt, t + 500));
    }
  }
  async webSocketClose(ws) { try { ws.close(); } catch {} }
  // 진행 타이머(alarm)가 끊겼으면 다시 켬 (서버를 다시 배포하거나 다시 시작했을 때)
  async kick(R, t) {
    if (!R || R.done) return;
    const due = R.opensAt && !R.announced ? R.opensAt : R.start;
    if (t < due) return;
    const al = await this.ctx.storage.getAlarm();
    if (!al) await this.ctx.storage.setAlarm(t + 50);
    else if (al < t - 2000) await this.alarm();   // 걸려 있는데 2초 넘게 안 울렸으면 여기서 직접 진행
  }

  // 시작 시각부터 0.5초마다: 숫자 부르기 · 위치 알림 · 끝
  async alarm() {
    const R = await this.load(), t = now(); if (!R || R.done) return;
    if (R.opensAt && !R.announced && t < R.start) {
      if (t < R.opensAt) return this.ctx.storage.setAlarm(R.opensAt);
      R.announced = true;
      await this.keep();
      this.ctx.waitUntil(toRooms(this.env, { act: 'bingo', start: R.start }));
    }
    if (t < R.start) return this.ctx.storage.setAlarm(R.start);
    const pn = Object.keys(R.players).length;
    if (R.pub && !R.go && pn < MINI_PUB.min) {   // 2026-12-12 누구나 연 것: 5명이 안 되면 취소
      R.done = true; R.cancel = 1; R.doneAt = t; await this.keep();
      this.ctx.waitUntil(toRooms(this.env, { act: 'minicancel', g: 'bingo', start: R.start, n: pn }));
      return;
    }
    if (!pn) { R.done = true; R.doneAt = t; return this.keep(); }
    let changed = R.dirty; R.dirty = false;
    while (!R.endAt && R.ci + 1 < R.seq.length && t >= bingoCallAt(R.start, R.ci + 1)) {
      R.ci++; changed = true;
      this.all({ t: 'c', i: R.ci, v: R.seq[R.ci], now: t });
    }
    if (!R.endAt && R.ci >= 0) for (const [id, P] of Object.entries(R.players)) if (P.bot && !P.rank) {   // 2026-12-18 클로드AI: 사람처럼 조금 늦게 칠하고 외침
      for (let j = 0; j <= R.ci; j++) { const i = P.b.indexOf(R.seq[j]); if (i >= 0 && !(P.m & (1 << i)) && t >= bingoCallAt(R.start, j) + (P.dl || 2000)) { P.m |= 1 << i; changed = true; } }
      if (bingoLines(P.m) >= bingoNeed(R.need)) { if (!P.bw) { P.bw = t + 1000 + Math.floor(Math.random() * 2000); changed = true; }
        else if (t >= P.bw) { P.rank = R.wins.length + 1; const w = { id: +id, n: P.n, r: P.rank, at: t - bingoCallAt(R.start, 0) }; R.wins.push(w); changed = true; if (R.wins.length >= Object.keys(R.players).length) R.endAt = t + BINGO.outro * 1000; this.all({ t: 'win', ...w, endAt: R.endAt, now: t }); } }
    }
    if (!R.endAt && t >= bingoLastAt(R.start)) { R.endAt = t + BINGO.outro * 1000; changed = true; this.all({ t: 'last', endAt: R.endAt, now: t }); }   // 숫자를 다 부름
    if (R.endAt && t >= R.endAt) { R.done = true; R.doneAt = t; await this.keep(); this.all({ t: 'end', now: t }); return; }
    this.tell(R, t);
    if (changed) await this.keep();
    await this.ctx.storage.setAlarm(t + 500);
  }
}
function bitN(m) { let c = 0; m = m | 0; while (m) { m &= m - 1; c++; } return c; }   // 2026-12-13 칠한 칸 수
