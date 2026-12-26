// 치복 온라인 🦘 점프 레이스 방 (Cloudflare Durable Object, 하나만 씀) — 2026-11-24
// - 관리자가 열면 2분 모집 → 모집이 끝나면 참가자가 다 같이 들어와 위로 올라가는 경주 (총 JUMPMAP.time초, 1등 도착 뒤 JUMPMAP.after초에 끝)
// - 맵은 판마다 무작위 seed (jumpMap(seed)를 화면 · 여기가 같이 씀). 세이브 포인트 없음, 목표는 맨 위 왕관 발판 하나
// - 움직임은 각 화면이 계산하고, 여기서는 자리 알림 · 완주 순위만 확인함
//   자리 {t:'p'}: 한꺼번에 너무 높이 오르면(순간이동) 무시 · 완주 {t:'goal'}: 맨 위 근처까지 실제로 올라왔고 시작 뒤 JUMPMAP.minClear초가 지났을 때만
// - 보상(칭호 · 뱃지)은 끝난 뒤 각자 /api/jump/claim (여기서는 순위 · 최고 높이만 기억)
import { DurableObject } from 'cloudflare:workers';
import { JUMPMAP, jumpMap, MINI_PUB, MINI_ADM_REC } from '../../assets/js/game-rules.js';
import { toRooms } from './town.js';
import { miniLog } from './macro.js';

const now = () => Date.now();
const J = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
async function sha256(s) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  return btoa(String.fromCharCode(...d)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export class Jump extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.r = undefined; this.tr = new Map(); }
  async load() { if (this.r === undefined) this.r = (await this.ctx.storage.get('r')) || null; return this.r; }
  async keep() { await this.ctx.storage.put('r', this.r); }

  async fetch(req) {
    const url = new URL(req.url), p = url.pathname, t = now(), R = await this.load();
    await this.kick(R, t);
    if (p === '/force') {
      if (R && !R.done) return J({ error: '이미 점프 레이스가 진행 중이에요' }, 400);
      const b = await req.json().catch(() => ({}));
      if (b.pub && R?.done && t < (R.doneAt || 0) + MINI_PUB.cd) return J({ error: `${Math.ceil(((R.doneAt || 0) + MINI_PUB.cd - t) / 1000)}초 뒤에 다시 열 수 있어요` }, 400);   // 2026-12-13 누구나 여는 것: 끝나고 1분 뒤부터
      const start = t + (b.pub ? JUMPMAP.recruit : MINI_ADM_REC);   /* 2026-12-19 관리자가 연 것은 30초 */
      this.r = { start, endAt: start + (JUMPMAP.cd + JUMPMAP.time) * 1000, seed: 1 + Math.floor(Math.random() * 2e9), players: {}, wins: [], done: false, rv: 0, pub: b.pub ? 1 : 0, by: b.pub ? String(b.by || '').slice(0, 12) : '' };
      this.tr = new Map(); await this.keep(); await this.ctx.storage.setAlarm(start);
      return J({ start, seed: this.r.seed });
    }
    if (p === '/now') {   // 개발자(테스트 계정 · 테스트 서버): 모집을 건너뛰고 3초 뒤 바로 시작
      if (!R || R.done || t >= R.start) return J({ error: '모집 중인 점프 레이스가 없어요' }, 400);
      R.start = t + 3000; R.endAt = R.start + (JUMPMAP.cd + JUMPMAP.time) * 1000; await this.keep(); await this.ctx.storage.setAlarm(R.start);
      return J({ start: R.start, end: R.endAt, seed: R.seed });
    }
    if (p === '/stop') {   // 2026-12-13 사용자: 관리자 강제 종료 (모집 중 · 진행 중 모두, 보상 없음 = 취소와 같음)
      if (!R || R.done) return J({ error: '진행 중인 게임이 없어요' }, 400);
      R.done = true; R.cancel = 1; R.doneAt = t - MINI_PUB.cd; await this.keep(); await this.ctx.storage.deleteAlarm();
      this.all({ t: 'stop', now: t }); return J({ start: R.start });
    }
    if (p === '/state') return J({ open: R && !R.done && t < R.start ? R.start : 0, joined: R && !R.done ? Object.keys(R.players).length : 0, run: R && !R.done ? R.start : 0, end: R && !R.done ? R.endAt : 0, seed: R && !R.done ? R.seed : 0, last: R?.done && !R.cancel ? R.start : 0, pub: R?.pub ? 1 : 0, by: R?.by || '', cancel: R?.cancel ? R.start : 0, cd: R?.done ? (R.doneAt || 0) + MINI_PUB.cd : 0 });
    if (p === '/join') {
      const b = await req.json();
      if (!R || R.done || b.start !== R.start || t >= R.start) return J({ error: '점프 레이스 모집 시간이 아니에요' }, 400);
      if (!R.players[b.uid] && Object.keys(R.players).length >= JUMPMAP.cap) return J({ error: '이번 점프 레이스는 자리가 꽉 찼어요' }, 400);
      if (!R.players[b.uid]) { R.rv++; R.players[b.uid] = { n: b.nick, look: b.look, x: Math.round(JUMPMAP.W * (.15 + Math.random() * .7)), y: JUMPMAP.H - 40, at: 0, top: JUMPMAP.H - 40, rank: 0 }; }
      await this.keep();
      return J({ start: R.start, seed: R.seed, n: Object.keys(R.players).length });
    }
    if (p === '/result') {
      const st = Number(url.searchParams.get('start')), uid = Number(url.searchParams.get('uid'));
      if (!R || R.start !== st) return J({ error: '점프 레이스 기록이 없어요' }, 404);
      if (!R.done) return J({ error: '점프 레이스가 아직 끝나지 않았어요' }, 400);
      if (R.cancel) return J({ error: '인원이 모자라 취소된 점프 레이스예요' }, 400);
      const me = R.players[uid]; if (!me) return J({ error: '이 점프 레이스에 참여하지 않았어요' }, 404);
      const G = jumpMap(R.seed).goal, h = Math.round(Math.max(0, Math.min(1, (JUMPMAP.H - 40 - me.top) / (JUMPMAP.H - 40 - G.y))) * 100);
      return J({ rank: me.rank, high: me.rank ? 100 : h, n: Object.keys(R.players).length, wins: R.wins.length, time: me.rank ? R.wins.find(w => w.id === uid)?.at : 0, pub: R.pub ? 1 : 0 });
    }
    if (p === '/ws') {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
      const [client, server] = Object.values(new WebSocketPair());
      this.ctx.acceptWebSocket(server); server.serializeAttachment({ pending: true, at: t });
      return new Response(null, { status: 101, webSocket: client });
    }
    return J({ error: 'not found' }, 404);
  }

  // 2026-12-26 사용자: 한 판 기록 자세히 (메모리에만 모아 끝날 때 mini_log로). s = 1초마다 [초, x, y] · rej 거절한 순간 이동 · big/bigH 한 번에 700 넘게 오른 횟수/높이 · v 5초 동안 가장 빠른 오르기(1초당)
  track(uid) { let q = this.tr.get(uid); if (!q) this.tr.set(uid, q = { s: [], n: 0, rej: 0, big: 0, bigH: 0, v: 0, w: [], gap: 0, sec: -1 }); return q; }
  async logAll(R, t) {
    if (R.logged) return; R.logged = 1;
    const rows = Object.entries(R.players).map(([id, P]) => { const q = this.tr.get(+id), w = R.wins.find(x => x.id === +id), sus = [];
      if (q?.rej >= 3) sus.push(`순간 이동 ${q.rej}번 거절`); if (q?.bigH >= 1500) sus.push(`끊긴 사이 ${Math.round(q.bigH)} 높이를 한 번에 오름`); if (q?.v > 320) sus.push(`너무 빠른 오르기 (1초 ${Math.round(q.v)})`); if (P.ng) sus.push(`완주 거절 ${P.ng}번`);
      return [+id, P.rank, sus.join(' · '), { time: w?.at || 0, top: P.top, n: q?.n || 0, rej: q?.rej || 0, big: q?.big || 0, bigH: Math.round(q?.bigH || 0), v: Math.round(q?.v || 0), gap: q?.gap || 0, H: JUMPMAP.H, s: q?.s || [] }]; });
    this.tr = new Map(); await miniLog(this.env, 'jump', R.start, rows, t);
  }
  send(ws, o) { try { ws.send(JSON.stringify(o)); } catch {} }
  all(o) { const s = JSON.stringify(o); for (const w of this.ctx.getWebSockets()) { const a = w.deserializeAttachment(); if (a?.uid) try { w.send(s); } catch {} } }
  pub(R, full) { return { ps: Object.entries(R.players).map(([id, p]) => full ? { id: +id, n: p.n, look: p.look, x: p.x, y: p.y, rank: p.rank, at: p.at || 0 } : [+id, p.x, p.y, p.rank, p.at || 0]) }; }
  tell(R, t) { const full = R.rv && R.rv !== R.rvSent; if (full) R.rvSent = R.rv; this.all({ t: 's', ...this.pub(R, full), full: full ? 1 : 0, now: t }); R.bAt = t; }

  async webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > 200) return;
    let m; try { m = JSON.parse(msg); } catch { return; }
    const a = ws.deserializeAttachment() || {}, R = await this.load(), t = now();
    await this.kick(R, t);
    if (a.pending) {
      if (m.t !== 'auth' || !/^[\w-]{20,}$/.test(String(m.token || ''))) return ws.close(4401, 'auth');
      const u = await this.env.DB.prepare('SELECT u.id FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?').bind(await sha256(m.token), t).first();
      if (!u || !R || !R.players[u.id] || R.done) { this.send(ws, { t: 'gone' }); return ws.close(4403, 'not in jump'); }
      for (const w of this.ctx.getWebSockets()) if (w !== ws && w.deserializeAttachment()?.uid === u.id) try { w.close(4002, 'dup'); } catch {}
      ws.serializeAttachment({ uid: u.id }); R.rvSent = 0;
      const P = R.players[u.id];
      return this.send(ws, { t: 'hi', id: u.id, ...this.pub(R, true), me: { x: P.x, y: P.y }, rank: P.rank, wins: R.wins, start: R.start, endAt: R.endAt, seed: R.seed, now: t });
    }
    if (!a.uid || !R || R.done || t < R.start) return;
    const P = R.players[a.uid]; if (!P) return;
    if (m.t === 'p' && Number.isFinite(m.x) && Number.isFinite(m.y)) {
      { const w = Math.floor(t / 1000); if (P.mw !== w) { P.mw = w; P.mc = 0; } if (++P.mc > 15) return; }   /* 1초에 15개까지 (서버 시계가 메시지 사이에 안 흐를 때가 있어 시간 간격으로는 안 거름) */   /* 2026-12-21 사용자: 남이 날아다니듯 보임 → 0.1초마다 받고 받은 시각(at)을 같이 알려 화면이 그대로 재생 */
      const ny = Math.max(0, Math.min(JUMPMAP.H, Math.round(m.y))), dt = P.at ? (t - P.at) / 1000 : 1;
      const q = this.track(a.uid); q.n++; if (P.at) q.gap = Math.max(q.gap, Math.round(dt * 10) / 10);
      const cpOk = jumpMap(R.seed).cps.some(q => Math.abs(q.y - ny) <= 2 && P.top <= q.y + 6);   // 2026-11-26 세이브 라인: 이미 올라가 본 세이브 발판으로 돌아가는 건 됨
      if (!cpOk && P.y - ny > 260 + dt * 500) { q.rej++; return; }   // 한꺼번에 너무 높이 오름 (점프로는 못 감) → 무시
      if (cpOk && P.y - ny > 200) q.w = [];   // 세이브 발판으로 돌아간 것은 오르기로 안 침
      else { const up = P.y - ny; if (up > 700) { q.big++; q.bigH += up; } q.w.push([t, ny]); while (q.w.length > 1 && t - q.w[0][0] > 5000) q.w.shift(); if (t - q.w[0][0] >= 3000) q.v = Math.max(q.v, (q.w[0][1] - ny) / ((t - q.w[0][0]) / 1000)); }
      { const sc = Math.floor((t - R.start) / 1000); if (sc !== q.sec && q.s.length < 400) { q.sec = sc; q.s.push([sc, Math.round(m.x), ny]); } }
      P.x = Math.max(0, Math.min(JUMPMAP.W, Math.round(m.x))); P.y = ny; P.at = t; P.top = Math.min(P.top ?? ny, ny);
      if (t - (R.bAt || 0) >= 60) this.tell(R, t);
      return;
    }
    if (m.t === 'goal') {
      const G = jumpMap(R.seed).goal;
      if (P.rank || t >= R.endAt || Math.abs(P.y - G.y) > 160 || t - R.start < (JUMPMAP.cd + JUMPMAP.minClear) * 1000) return this.send(ws, { t: 'nogoal' });
      if (!P.rank && (this.tr.get(a.uid)?.bigH || 0) > JUMPMAP.H / 2) { P.ng = (P.ng || 0) + 1; return this.send(ws, { t: 'nogoal' }); }   // 2026-12-26 가만히 있다가 한 번에 꼭대기로 옮긴 것 (높이 절반 넘게)
      P.rank = R.wins.length + 1;
      const w = { id: a.uid, n: P.n, r: P.rank, at: t - R.start - JUMPMAP.cd * 1000 };
      R.wins.push(w);
      if (P.rank === 1) R.endAt = Math.min(R.endAt, t + JUMPMAP.after * 1000);   // 2026-11-24 사용자: 1등 도착 뒤 30초
      if (R.wins.length >= Object.keys(R.players).length) R.endAt = Math.min(R.endAt, t + JUMPMAP.outro * 1000);   // 모두 완주 → 곧 끝
      await this.keep();
      this.all({ t: 'win', ...w, endAt: R.endAt, now: t });
    }
  }
  async webSocketClose(ws) { try { ws.close(); } catch {} }
  async kick(R, t) {
    if (!R || R.done || t < R.start) return;
    const al = await this.ctx.storage.getAlarm();
    if (!al) await this.ctx.storage.setAlarm(t + 50);
    else if (al < t - 2000) await this.alarm();
  }
  async alarm() {
    const R = await this.load(), t = now(); if (!R || R.done) return;
    if (t < R.start - 50) return this.ctx.storage.setAlarm(R.start);
    const pn = Object.keys(R.players).length;
    if (R.pub && pn < MINI_PUB.min) {   // 2026-12-13 누구나 연 것: 5명이 안 되면 취소
      R.done = true; R.cancel = 1; R.doneAt = t; await this.keep();
      this.ctx.waitUntil(toRooms(this.env, { act: 'minicancel', g: 'jump', start: R.start, n: pn }));
      return;
    }
    if (!pn) { R.done = true; R.doneAt = t; return this.keep(); }
    if (t >= R.endAt) { R.done = true; R.doneAt = t; await this.keep(); this.all({ t: 'end', now: t }); await this.logAll(R, t); return; }
    if (t - (R.bAt || 0) >= 200) this.tell(R, t);   /* 받을 때마다 알리므로 알람은 조용할 때만 */
    if (t - (R.kAt || 0) > 5000) { R.kAt = t; await this.keep(); }   // 자리 · 최고 높이는 5초마다 저장
    await this.ctx.storage.setAlarm(t + 250);
  }
}
