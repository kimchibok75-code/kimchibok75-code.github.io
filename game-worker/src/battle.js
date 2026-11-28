// ⚔️ 한 몸 두뇌: 채팅 배틀 (사우나 미니게임, Cloudflare Durable Object, 하나만 씀) — 2026-11-29 사용자 지시서 v1.0
// - 김치복(관리자)이 사우나에서 켜면 20초 모집 (최소 2 · 최대 20명) → 무작위 두 팀 (차이 최대 1) → 3초 카운트다운 → 120초 경기
// - 팀원은 웹소켓으로 채팅만 보냄 ({t:'c', s}). 명령어(위 · 아래 · 왼쪽 · 오른쪽 · 공격 · 방어 · 스킬)와 글자가 정확히 같을 때만 1인 1표 (마지막 것)
// - 1초마다 팀별 1등 명령을 양 팀 동시에 실행 (판정은 game-rules.js battleTurn, 확률 없음). 화면은 위치 · 피해 · 표 · 승패를 못 정함
// - 진행 중 표 수는 우리 팀에만 1초에 4번까지, 턴 결과는 참가자 · 관전자 모두에게 1초마다
// - 한 팀 전원이 끊기면 10초 뒤 몰수패, 양 팀 다 끊기면 취소. 다시 붙으면 그 경기로 복귀. 보상 없음 (골드 · 장비 · 레벨 · 버프에 영향 없음)
import { DurableObject } from 'cloudflare:workers';
import { BATTLE, battleCmd, battleTally, battleTurn, battleTimeWin, battleTeams } from '../../assets/js/game-rules.js';
import { cleanChat } from './chat.js';

const now = () => Date.now();
const J = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
async function sha256(s) {   // index.js 와 같은 방식 (base64url)
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  return btoa(String.fromCharCode(...d)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
const TEAMS = ['r', 'b'];
const STEP = 250;   // 알람 간격: 표 알림(1초 4번)과 끊김 확인

export class Battle extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.r = undefined; this.vAt = { r: 0, b: 0 }; }
  async load() { if (this.r === undefined) this.r = (await this.ctx.storage.get('r')) || null; return this.r; }
  async keep() { await this.ctx.storage.put('r', this.r); }
  live(R) { return R && R.st !== 'end'; }

  // 밖에서 보는 상태 (사우나 화면이 3초마다 · 버튼을 누를 때)
  info(R, uid) {
    if (!R) return { st: 'off' };
    const P = R.players[uid];
    return { id: R.id, st: R.st, recEnd: R.recEnd, startAt: R.startAt, endAt: R.endAt, offAt: R.offAt, n: Object.keys(R.players).length, max: BATTLE.max, min: BATTLE.min, in: !!P, team: P?.team || null, win: R.win || null, why: R.why || null };
  }

  async fetch(req) {
    const url = new URL(req.url), p = url.pathname, t = now(), R = await this.load();
    await this.kick(R, t);
    if (p === '/state') return J({ ...this.info(this.r, Number(url.searchParams.get('uid'))), now: t });
    if (p === '/open') {   // 관리자만 (index.js가 권한 확인)
      if (this.live(R)) return J({ error: '이미 채팅 배틀이 열려 있어요' }, 400);
      this.r = { id: t, st: 'rec', recEnd: t + BATTLE.recruit, players: {}, turn: 0, votes: { r: {}, b: {} }, chat: { r: [], b: [] } };
      await this.keep(); await this.ctx.storage.setAlarm(this.r.recEnd);
      return J(this.info(this.r));
    }
    if (p === '/stop') {   // 관리자: 모집 취소 · 경기 강제 종료 (승패로 치지 않음)
      if (!this.live(R)) return J({ error: '열려 있는 채팅 배틀이 없어요' }, 400);
      await this.finish(R, t, R.st === 'rec' ? 'cancel' : 'stop', 'stop');
      return J(this.info(this.r));
    }
    if (p === '/join' || p === '/leave') {
      const b = await req.json().catch(() => ({})), uid = Number(b.uid);
      if (!R || R.st !== 'rec' || t >= R.recEnd) return J({ error: '지금은 채팅 배틀 모집 시간이 아니에요' }, 400);
      if (p === '/leave') { delete R.players[uid]; await this.keep(); return J(this.info(R, uid)); }
      if (!R.players[uid] && Object.keys(R.players).length >= BATTLE.max) return J({ error: `이번 채팅 배틀은 ${BATTLE.max}명이 꽉 찼어요` }, 400);
      R.players[uid] ||= { n: String(b.nick || '').slice(0, 12), look: b.look || null, team: null };
      await this.keep(); return J(this.info(R, uid));
    }
    if (p === '/ws') {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
      const [client, server] = Object.values(new WebSocketPair());
      this.ctx.acceptWebSocket(server); server.serializeAttachment({ pending: true, at: t });
      return new Response(null, { status: 101, webSocket: client });
    }
    return J({ error: 'not found' }, 404);
  }

  // ─── 보내기 ───
  send(ws, o) { try { ws.send(JSON.stringify(o)); } catch {} }
  socks() { return this.ctx.getWebSockets().map(w => [w, w.deserializeAttachment() || {}]).filter(([, a]) => a.uid); }
  all(o) { const s = JSON.stringify(o); for (const [w] of this.socks()) try { w.send(s); } catch {} }
  team(tm, o) { const s = JSON.stringify(o); for (const [w, a] of this.socks()) if (a.team === tm) try { w.send(s); } catch {} }
  roster(R) { return Object.entries(R.players).filter(([, p]) => p.team).map(([id, p]) => ({ id: +id, n: p.n, team: p.team, look: p.look })); }
  state(R) { return { st: R.st, id: R.id, turn: R.turn, S: R.S, startAt: R.startAt, endAt: R.endAt, nextAt: R.nextAt, last: R.last || null, win: R.win || null, why: R.why || null, offAt: R.offAt || 0 }; }

  async webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > 400) return;
    let m; try { m = JSON.parse(msg); } catch { return; }
    const a = ws.deserializeAttachment() || {}, R = await this.load(), t = now();
    if (a.pending) {   // 첫 메시지 {t:'auth', token}: 로그인 확인 → 참가자면 팀원, 아니면 관전자
      if (m.t !== 'auth' || !/^[\w-]{20,}$/.test(String(m.token || ''))) return ws.close(4401, 'auth');
      const u = await this.env.DB.prepare('SELECT u.id FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?').bind(await sha256(m.token), t).first();
      if (!u || !R || R.st === 'rec') { this.send(ws, { t: 'gone' }); return ws.close(4403, 'no battle'); }
      const P = R.players[u.id], tm = P?.team || null;
      for (const [w, b] of this.socks()) if (w !== ws && b.uid === u.id) try { w.close(4002, 'dup'); } catch {}   // 같은 사람이 또 붙으면 예전 연결은 끊음
      ws.serializeAttachment({ uid: u.id, team: tm });
      if (tm && R.gone?.[tm]) { delete R.gone[tm]; await this.keep(); }
      return this.send(ws, { t: 'hi', id: u.id, team: tm, roster: this.roster(R), ...this.state(R), chat: tm ? R.chat[tm] : [], votes: tm ? battleTally(R.votes[tm]).counts : null, mine: tm ? R.votes[tm][u.id] || null : null, now: t });
    }
    if (!a.uid || !R || R.st !== 'run' && R.st !== 'cnt') return;
    if (m.t !== 'c' || !a.team) return;   // 관전자는 못 씀
    if (t - (a.cAt || 0) < 200) return;   // 너무 빠른 입력 (0.2초에 1번)
    a.cAt = t; ws.serializeAttachment(a);
    const raw = String(m.s || '').slice(0, 80), cmd = battleCmd(raw), P = R.players[a.uid];
    if (cmd && R.st === 'run') {
      if (cmd === 'skill' && R.S.cd[a.team] > 0) return this.send(ws, { t: 'no', why: `스킬은 ${R.S.cd[a.team]}턴 뒤에 쓸 수 있어요`, now: t });   // 예전 표는 그대로
      R.votes[a.team][a.uid] = cmd; R.vd = (R.vd || 0) | (a.team === 'r' ? 1 : 2);
    }
    const c = cleanChat(raw); if (!c.ok) return c.why ? this.send(ws, { t: 'no', why: c.why, now: t }) : undefined;
    const line = { id: a.uid, n: P?.n || '?', s: c.text, cmd: cmd && R.st === 'run' ? cmd : null, at: t };
    const L = R.chat[a.team]; L.push(line); if (L.length > 30) L.splice(0, L.length - 30);
    this.team(a.team, { t: 'c', ...line });
    if (R.vd) await this.flushVotes(R, t);
  }
  async webSocketClose(ws) { try { ws.close(); } catch {} }

  // 우리 팀 표 수 (1초에 4번까지)
  async flushVotes(R, t) {
    for (const [i, tm] of TEAMS.entries()) {
      if (!(R.vd & (1 << i)) || t - this.vAt[tm] < STEP) continue;
      R.vd &= ~(1 << i); this.vAt[tm] = t;
      this.team(tm, { t: 'v', turn: R.turn, votes: battleTally(R.votes[tm]).counts, now: t });
    }
  }

  // 진행 타이머(alarm)가 끊겼으면 다시 켬
  async kick(R, t) {
    if (!R) return;
    const al = await this.ctx.storage.getAlarm();
    if (!al) await this.ctx.storage.setAlarm(t + 50);
    else if (al < t - 2000) await this.alarm();
  }

  async finish(R, t, win, why) {
    R.st = 'end'; R.win = win; R.why = why; R.offAt = t + BATTLE.after;
    await this.keep(); this.all({ t: 'end', ...this.state(R), now: t });
    await this.ctx.storage.setAlarm(R.offAt);
  }

  async alarm() {
    const R = await this.load(), t = now(); if (!R) return;
    if (R.st === 'end') { if (t >= R.offAt - 50) { this.r = null; await this.ctx.storage.delete('r'); for (const [w] of this.socks()) try { w.close(1000, 'off'); } catch {} } else await this.ctx.storage.setAlarm(R.offAt); return; }
    if (R.st === 'rec') {
      if (t < R.recEnd - 50) return this.ctx.storage.setAlarm(R.recEnd);
      const ids = Object.keys(R.players);
      if (ids.length < BATTLE.min) return this.finish(R, t, 'cancel', 'few');   // 인원 부족 → 취소
      const tm = battleTeams(ids); for (const id of ids) R.players[id].team = tm[id];
      R.st = 'cnt'; R.startAt = t + BATTLE.count; R.endAt = R.startAt + BATTLE.sec * 1000; R.nextAt = R.startAt + BATTLE.tick;
      R.S = { pos: { r: [...BATTLE.start.r], b: [...BATTLE.start.b] }, hp: { r: BATTLE.hp, b: BATTLE.hp }, cd: { r: 0, b: 0 } };
      await this.keep(); return this.ctx.storage.setAlarm(t + STEP);
    }
    // cnt · run
    if (R.st === 'cnt' && t >= R.startAt) { R.st = 'run'; R.turn = 1; this.all({ t: 'go', ...this.state(R), now: t }); }
    if (R.st === 'run') {
      if (R.vd) await this.flushVotes(R, t);
      if (t >= R.nextAt) await this.resolve(R, t);
      if (R.st !== 'run') return;
    }
    // 끊김: 시작 3초 뒤부터. 한 팀 전원 10초 → 몰수패, 양 팀 모두 → 취소
    if (t >= R.startAt + 3000) {
      const on = { r: 0, b: 0 }; for (const [, a] of this.socks()) if (a.team) on[a.team]++;
      R.gone ||= {}; for (const tm of TEAMS) { if (on[tm]) delete R.gone[tm]; else R.gone[tm] ||= t; }
      const gr = R.gone.r && t - R.gone.r >= BATTLE.grace, gb = R.gone.b && t - R.gone.b >= BATTLE.grace;
      if (gr && gb) return this.finish(R, t, 'cancel', 'left');
      if (gr || gb) return this.finish(R, t, gr ? 'b' : 'r', 'forfeit');
    }
    await this.ctx.storage.setAlarm(t + STEP);
  }

  // 한 턴 판정 → 모두에게 결과
  async resolve(R, t) {
    const tr = battleTally(R.votes.r), tb = battleTally(R.votes.b);
    const o = battleTurn(R.S, { r: tr.act, b: tb.act });
    R.S = { pos: o.pos, hp: o.hp, cd: o.cd };
    R.last = { turn: R.turn, act: o.act, counts: { r: tr.counts, b: tb.counts }, dmg: o.dmg, raw: o.raw, hit: o.hit, def: o.def, ev: o.ev };
    R.votes = { r: {}, b: {} }; R.vd = 0;
    R.turn++; R.nextAt += BATTLE.tick; if (R.nextAt < t) R.nextAt = t + BATTLE.tick;   // 늦어져도 한 번에 여러 턴을 몰아 하지 않음
    this.all({ t: 'turn', ...this.state(R), now: t });
    if (o.win) return this.finish(R, t, o.win, 'hp');
    if (t >= R.endAt) return this.finish(R, t, battleTimeWin(R.S.hp), 'time');
    await this.keep();
  }
}
