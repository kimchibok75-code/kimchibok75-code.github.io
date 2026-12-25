// 🔢 넘버 러시 방 (Durable Object, 하나만 씀) — 2026-12-11 사용자 기획서 (Downloads/넘버러시_게임기획서_v1.0.md). 지금은 개발자만 열 수 있음
// - 관리자(개발자)가 열면 2분 모집 → 모집이 끝나면 참가자 모두 같은 라운드를 함께 (웹소켓 /bingo-ws?g=nr, 빙고 레이스 주소를 같이 씀)
// - 라운드마다: 카드 고르기(최대 NR.pick초, 모두 확정하면 바로) → 공개(선택 → 기호 → 숫자 → 점수, NR.show). 결과는 공개 전에 여기서 정함
// - 10라운드: 점수 확정 / 운명에 맡기기 → 하위 묶음부터 순서대로 공개 (nrFinalOrder)
// - 고르지 않으면 안정 카드(10라운드는 점수 확정). 직접 고른 라운드 수(dir)가 NR.direct 넘어야 보상 (/api/nrush/claim)
import { DurableObject } from 'cloudflare:workers';
import { toRooms } from './town.js';
import { MINI_PUB, MINI_ADM_REC, NR, BINGO, nrCanFate, nrDraw, nrRevive, nrRanks, nrFinalOrder, nrShowSec, nrFinalSec } from '../../assets/js/game-rules.js';

const now = () => Date.now();
const J = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
async function sha256(s) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  return btoa(String.fromCharCode(...d)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
const KINDS = ['safe', 'risk', 'fate'];
const MW = BINGO.W * 32, MH = BINGO.H * 32;   // 2026-12-11 사용자: 빙고 레이스처럼 맵에서 (빙고 맵을 같이 씀)

export class NumRush extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.r = undefined; }
  async load() { if (this.r === undefined) this.r = (await this.ctx.storage.get('r')) || null; return this.r; }
  async keep() { await this.ctx.storage.put('r', this.r); }

  async fetch(req) {
    const url = new URL(req.url), p = url.pathname, t = now(), R = await this.load();
    await this.kick(R, t);
    if (p === '/force') {
      if (R && !R.done) return J({ error: '이미 넘버 러시가 진행 중이에요' }, 400);
      const fb = await req.json().catch(() => ({}));
      if (fb.pub && R?.done && t < (R.doneAt || 0) + MINI_PUB.cd) return J({ error: `${Math.ceil(((R.doneAt || 0) + MINI_PUB.cd - t) / 1000)}초 뒤에 다시 열 수 있어요` }, 400);   // 2026-12-12 누구나 여는 것: 끝나고 1분 뒤부터
      this.r = { pub: fb.pub ? 1 : 0, by: fb.pub ? String(fb.by || '').slice(0, 12) : '', host: fb.host || null, start: t + (fb.pub ? NR.recruit : MINI_ADM_REC), at: t + (fb.pub ? NR.recruit : MINI_ADM_REC), players: {}, order: 0, round: 0, ph: 'wait', pEnd: 0, sAt: 0, res: null, fin: null, done: false };
      await this.keep(); await this.ctx.storage.setAlarm(this.r.at);
      return J({ start: this.r.start });
    }
    if (p === '/now') {   // 개발자: 모집을 3초 뒤에 끝냄
      if (!R || R.done || t >= R.at) return J({ error: '모집 중인 넘버 러시가 없어요' }, 400);
      R.at = t + 3000; await this.keep(); await this.ctx.storage.setAlarm(R.at);   // start(판 번호)는 그대로, 실제 시작(at)만 당김
      return J({ start: R.start, at: R.at });
    }
    if (p === '/stop') {   // 2026-12-13 사용자: 관리자 강제 종료 (모집 중 · 진행 중 모두, 보상 없음 = 취소와 같음)
      if (!R || R.done) return J({ error: '진행 중인 게임이 없어요' }, 400);
      R.done = true; R.cancel = 1; R.doneAt = t - MINI_PUB.cd; await this.keep(); await this.ctx.storage.deleteAlarm();
      this.all({ t: 'stop', now: t }); return J({ start: R.start });
    }
    if (p === '/state') return J({ open: R && !R.done && t < R.at ? R.start : 0, at: R && !R.done ? R.at : 0, joined: R && t < R.at ? Object.keys(R.players).length : 0, run: R && !R.done ? R.start : 0, last: R?.done && !R.cancel ? R.start : 0, pub: R?.pub ? 1 : 0, by: R?.by || '', cancel: R?.cancel ? R.start : 0, cd: R?.done ? (R.doneAt || 0) + MINI_PUB.cd : 0 });
    if (p === '/join') {
      const b = await req.json();
      if (!R || R.done || b.start !== R.start || t >= R.at) return J({ error: '넘버 러시 모집 시간이 아니에요' }, 400);
      if (!R.players[b.uid] && Object.keys(R.players).length >= NR.cap) return J({ error: '이번 넘버 러시는 자리가 꽉 찼어요' }, 400);
      if (!R.players[b.uid]) { R.rv = (R.rv || 0) + 1; R.players[b.uid] = { n: b.nick, look: b.look, x: Math.round(MW * (.2 + Math.random() * .6)), y: Math.round(MH * (.55 + Math.random() * .35)), o: R.order++, s: NR.start, k: '', c: 0, dir: 0, h: [], rk: 0 }; }
      await this.keep();
      return J({ start: R.start, at: R.at, n: Object.keys(R.players).length });
    }
    if (p === '/bot') {   // 2026-12-18 사용자: 클로드AI도 참가 (라운드마다 서버가 대신 고름)
      const b = await req.json().catch(() => ({})), P = R && !R.done && R.players[b.uid]; if (!P) return J({ error: 'no' }, 400);
      P.bot = 1; await this.keep(); return J({ ok: 1 });
    }
    if (p === '/result') {
      const st = Number(url.searchParams.get('start')), uid = Number(url.searchParams.get('uid'));
      if (!R || R.start !== st) return J({ error: '넘버 러시 기록이 없어요' }, 404);
      if (!R.done) return J({ error: '넘버 러시가 아직 끝나지 않았어요' }, 400);
      if (R.cancel) return J({ error: '인원이 모자라 취소된 넘버 러시예요' }, 400);
      const P = R.players[uid]; if (!P) return J({ error: '이 넘버 러시에 참여하지 않았어요' }, 404);
      return J({ rank: P.rk, score: P.s, dir: P.dir, n: Object.keys(R.players).length, h: P.h, x10: P.h.some(x => x.o === '×' && x.v === 10), x0: P.h.some(x => x.o === '×' && x.v === 0), win: P.rk === 1, pub: R.pub ? 1 : 0, list: Object.entries(R.players).map(([id, q]) => [+id, q.n, q.s, q.rk]).sort((x, y) => x[3] - y[3]).slice(0, 50) });   // 2026-12-11 끝난 뒤 순위표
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
  // 참가자 목록: [id, 이름, 점수, 순위, 확정했나] (+ 처음엔 겉모습)
  ps(R, full) { const rk = nrRanks(Object.entries(R.players).map(([id, P]) => ({ id: +id, s: P.s }))); return Object.entries(R.players).map(([id, P]) => full ? { id: +id, n: P.n, look: P.look, x: P.x, y: P.y, s: P.s, r: rk[id], c: P.c, o: P.o } : [+id, P.s, rk[id], P.c]); }
  pub(R, t) { return { start: R.start, at: R.at, round: R.round, ph: R.ph, pEnd: R.pEnd, sAt: R.sAt, res: R.ph === 'show' ? R.res : null, fin: R.ph === 'show' ? R.fin : null, now: t }; }

  async webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > 200) return;
    let m; try { m = JSON.parse(msg); } catch { return; }
    const a = ws.deserializeAttachment() || {}, R = await this.load(), t = now();
    await this.kick(R, t);
    if (a.pending) {
      if (m.t !== 'auth' || !/^[\w-]{20,}$/.test(String(m.token || ''))) return ws.close(4401, 'auth');
      const u = await this.env.DB.prepare('SELECT u.id FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?').bind(await sha256(m.token), t).first();
      if (!u || !R || !R.players[u.id] || R.done) { this.send(ws, { t: 'gone' }); return ws.close(4403, 'not in nrush'); }
      for (const w of this.ctx.getWebSockets()) if (w !== ws && w.deserializeAttachment()?.uid === u.id) try { w.close(4002, 'dup'); } catch {}
      ws.serializeAttachment({ uid: u.id });
      const P = R.players[u.id];
      return this.send(ws, { t: 'hi', id: u.id, host: R.host, ps: this.ps(R, true), my: { k: P.k, c: P.c, h: P.h, dir: P.dir }, ...this.pub(R, t) });
    }
    if (!a.uid || !R || R.done) return;
    const P = R.players[a.uid]; if (!P) return;
    if (m.t === 'p' && Number.isFinite(m.x) && Number.isFinite(m.y)) {   // 내 자리 (꾸밈, 다른 사람 화면에 보이게만)
      { const w = Math.floor(t / 1000); if (P.mw !== w) { P.mw = w; P.mc2 = 0; } if (++P.mc2 > 15) return; }   // 2026-12-25 사용자: 점프 레이스처럼 0.1초마다 (1초 15개까지, 서버 시계가 메시지 사이에 안 흐를 때가 있어 개수로 막음)
      P.x = Math.max(0, Math.min(MW, Math.round(m.x))); P.y = Math.max(0, Math.min(MH, Math.round(m.y))); P.at = t;
      if (t - (R.pAt || 0) >= 60) { R.pAt = t; this.all({ t: 'pos', ps: Object.entries(R.players).filter(([, Q]) => Q.at).map(([id, Q]) => [+id, Q.x, Q.y, Q.at]), now: t }); }
      return;
    }
    if (R.ph !== 'pick') return;
    const fin = R.round >= NR.rounds, ok = fin ? ['keep', 'go'] : nrCanFate(R.round) ? KINDS : ['safe', 'risk'];
    if (m.t === 'k' && ok.includes(m.k) && !P.c) { P.k = m.k; P.sel = R.round; await this.keep(); return; }   // 고르기 (확정 전엔 바꿀 수 있음)
    if (m.t === 'c' && !P.c && ok.includes(P.k)) {   // 확정
      P.c = 1; if (P.sel === R.round) P.dir++;
      await this.keep(); this.all({ t: 'cf', id: a.uid, now: t });
      if (Object.values(R.players).every(x => x.c || x.bot)) await this.ctx.storage.setAlarm(t + 300);   // 모두 확정 → 바로 공개
    }
  }
  async webSocketClose(ws) { try { ws.close(); } catch {} }
  async kick(R, t) {
    if (!R || R.done || t < R.at) return;
    const al = await this.ctx.storage.getAlarm();
    if (!al) await this.ctx.storage.setAlarm(t + 50); else if (al < t - 2000) await this.alarm();
  }

  newRound(R, t) {
    R.round++; R.ph = 'pick'; R.pEnd = t + NR.pick * 1000; R.res = null; R.fin = null;
    for (const P of Object.values(R.players)) { P.s = nrRevive(R.round, P.s); P.k = ''; P.c = 0; P.sel = 0;
      if (P.bot) { const fin = R.round >= NR.rounds, ok = fin ? ['keep', 'go'] : nrCanFate(R.round) ? KINDS : ['safe', 'risk'], w = fin ? [.6, .4] : ok.length === 3 ? [.45, .35, .2] : [.55, .45]; let x = Math.random(), i = 0; while (i < ok.length - 1 && (x -= w[i]) > 0) i++; P.k = ok[i]; P.sel = R.round; } }   /* 2026-12-18 클로드AI: 안정 위주로 고름 */
    this.all({ t: 'rd', ps: this.ps(R), ...this.pub(R, t) });
    return R.pEnd;
  }
  reveal(R, t) {   // 고르지 않은 사람 = 안정 (10라운드 = 확정) → 결과 정함 → 공개
    const fin = R.round >= NR.rounds, before = Object.entries(R.players).map(([id, P]) => ({ id: +id, s: P.s, o: P.o })), rk0 = nrRanks(before);
    R.res = [];
    for (const [id, P] of Object.entries(R.players)) {
      if (!P.c || !P.k) { if (P.k && P.sel === R.round) P.dir++; P.k = P.k || (fin ? 'keep' : 'safe'); P.c = 1; }   // 고르기만 하고 확정 안 한 것도 직접 고른 것으로 침
      const from = P.s, d = fin && P.k === 'keep' ? { o: '=', v: 0, nm: '확정', to: from } : nrDraw(R.round, fin ? 'go' : P.k, from);
      P.s = d.to; P.h.push({ r: R.round, k: P.k, o: d.o, v: d.v, nm: d.nm, f: from, t: d.to });
      R.res.push([+id, P.k, d.o, d.v, d.nm, from, d.to, rk0[id]]);
    }
    R.ph = 'show'; R.sAt = t;
    if (fin) R.fin = nrFinalOrder(before);
    const rk = nrRanks(Object.entries(R.players).map(([id, P]) => ({ id: +id, s: P.s }))); for (const [id, P] of Object.entries(R.players)) P.rk = rk[id];
    this.all({ t: 'rv', ps: this.ps(R), ...this.pub(R, t) });
    return t + (fin ? nrFinalSec(R.fin) : nrShowSec()) * 1000;
  }

  async alarm() {
    const R = await this.load(), t = now(); if (!R || R.done) return;
    if (t < R.at) return this.ctx.storage.setAlarm(R.at);
    const pn = Object.keys(R.players).length;
    if (R.pub && pn < MINI_PUB.min && R.ph === 'wait') {   // 2026-12-12 누구나 연 것: 5명이 안 되면 취소
      R.done = true; R.cancel = 1; R.doneAt = t; await this.keep();
      this.ctx.waitUntil(toRooms(this.env, { act: 'minicancel', g: 'nr', start: R.start, n: pn }));
      return;
    }
    if (!pn) { R.done = true; R.doneAt = t; return this.keep(); }
    let next;
    if (R.ph === 'wait') { if (t < R.at + NR.intro * 1000) next = R.at + NR.intro * 1000; else next = this.newRound(R, t); }
    else if (R.ph === 'pick') next = t >= R.pEnd || Object.values(R.players).every(x => x.c || x.bot) ? this.reveal(R, t) : R.pEnd;
    else if (R.ph === 'show') {
      const end = R.sAt + (R.fin ? nrFinalSec(R.fin) : nrShowSec()) * 1000;
      if (t < end) next = end;
      else if (R.round >= NR.rounds) { R.done = true; R.doneAt = t; R.ph = 'done'; await this.keep(); this.all({ t: 'end', ps: this.ps(R), now: t }); return; }
      else next = this.newRound(R, t);
    }
    await this.keep();
    await this.ctx.storage.setAlarm(next);
  }
}
