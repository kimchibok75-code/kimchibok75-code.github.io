// 치복 온라인 🌀 미로 (가칭) 방 (Cloudflare Durable Object, 하나만 씀) — 2026-12-22 사용자 기획
// - 관리자만 열고 참가 (공개 전). 30초 모집 → 다 같이 미로 가운데에서 시작 (MAZE.cd초 뒤 출발)
// - 맵 크기는 시작할 때 참가 인원으로 (mzSize: 5명 · 10명 · 15명 기준 3단계), 보물 상자 = 인원 × MAZE.chestK
// - 탈출구는 처음엔 없음 → 출발 MAZE.exitSec초 뒤 또는 상자를 절반 넘게 열면 사람들에게서 먼 곳 아무 데나 생김 → 그 순간 모두에게 위치 (화살표, 2026-12-24)
// - 점프 {t:'j'}: 쿨타임 MAZE.jump.cd초, 떠 있는 동안은 벽 위 자리도 받고 골렘에게 안 닿음
// - 걷기는 각 화면이 계산하고 자리만 보냄 (0.1초마다). 여기서는 너무 빠른 이동 · 벽 안 자리를 무시하고
//   보물 상자 열기 · 골렘(서버가 움직임, 0.1초마다) · 닿음(죽음 / 방어막) · 떨어진 보상 줍기 · 탈출을 정함
// - 테스트 서버에서 열면 가상 참가자(P.bot)가 들어와 여기서 같이 움직임 (상자 → 탈출구, 없으면 돌아다님)
// - 보상은 끝난 뒤 각자 /api/maze/claim (여기서는 가진 보상 · 없앤 골렘 · 탈출했는지만 기억)
import { DurableObject } from 'cloudflare:workers';
import { MAZE, mzSize, mazeMap, mazeChests, mzWall, mzDist, mzGk, mzLootRoll, mzCoin, mzExitSpot, mzInside, mzRoute, mzRudK } from '../../assets/js/game-maze.js';
import { MINI_ADM_REC, evLgRoll } from '../../assets/js/game-rules.js';

const now = () => Date.now();
const J = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
async function sha256(s) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  return btoa(String.fromCharCode(...d)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
const T = MAZE.T, tc = v => Math.floor(v / T), mid = t => t * T + T / 2, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export class Maze extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.r = undefined; this.M = null; this.F = {}; this.GP = new Map(); }
  async load() { if (this.r === undefined) this.r = (await this.ctx.storage.get('r')) || null; return this.r; }
  async keep() { await this.ctx.storage.put('r', this.r); }
  map(R) { const C = R.C || mzSize(Object.keys(R.players).length); if (!this.M || this.M.seed !== R.seed || this.M.C !== C) { this.M = mazeMap(R.seed, C); this.F = {}; } return this.M; }
  // 길 거리판 기억 (상자 · 탈출구, 바뀔 때만 다시)
  field(R, M, k, key, srcs) { const F = this.F[k]; if (F && F.key === key) return F.d; const d = mzDist(M, srcs); this.F[k] = { key, d }; return d; }

  async fetch(req) {
    const url = new URL(req.url), p = url.pathname, t = now(), R = await this.load();
    await this.kick(R, t);
    if (p === '/force') {
      if (R && !R.done) return J({ error: '이미 미로가 진행 중이에요' }, 400);
      const b = await req.json().catch(() => ({})), start = Number(b?.start) > t + 5000 ? Number(b.start) : t + MINI_ADM_REC;   // start = 크리스마스 특별편성(2분 모집)
      this.r = { start, endAt: start + (MAZE.cd + MAZE.time) * 1000, seed: 1 + Math.floor(Math.random() * 2e9), players: {}, done: false, rv: 0, ch: [], gol: [], piles: [], gid: 0, esc: 0, found: 0, exit: null, log: [], hint: [], hk: -1, fast: 0 };
      this.GP = new Map();
      await this.keep(); await this.ctx.storage.setAlarm(start);
      return J({ start, seed: this.r.seed });
    }
    if (p === '/now') {
      if (!R || R.done || t >= R.start) return J({ error: '모집 중인 미로가 없어요' }, 400);
      const from = R.start; R.start = t + 3000; R.endAt = R.start + (MAZE.cd + MAZE.time) * 1000; await this.keep(); await this.ctx.storage.setAlarm(R.start);
      return J({ start: R.start, end: R.endAt, seed: R.seed, from });
    }
    if (p === '/stop') {
      if (!R || R.done) return J({ error: '진행 중인 게임이 없어요' }, 400);
      R.done = true; R.cancel = 1; R.doneAt = t; await this.keep(); await this.ctx.storage.deleteAlarm();
      this.all({ t: 'stop', now: t }); return J({ start: R.start });
    }
    if (p === '/state') return J({ open: R && !R.done && t < R.start ? R.start : 0, joined: R && !R.done ? Object.keys(R.players).length : 0, run: R && !R.done ? R.start : 0, end: R && !R.done ? R.endAt : 0, seed: R && !R.done ? R.seed : 0, last: R?.done && !R.cancel ? R.start : 0, in: R?.done && !R.cancel && R.players[url.searchParams.get('uid')] && !R.players[url.searchParams.get('uid')].quit ? 1 : 0, cancel: R?.cancel ? R.start : 0 });
    if (p === '/join') {
      const b = await req.json();
      if (!R || R.done || b.start !== R.start || t >= R.start) return J({ error: '미로 모집 시간이 아니에요' }, 400);
      if (!R.players[b.uid] && Object.keys(R.players).length >= MAZE.cap) return J({ error: '이번 미로는 자리가 꽉 찼어요' }, 400);
      if (!R.players[b.uid]) { R.rv++; R.players[b.uid] = { n: b.nick, look: b.look, x: 0, y: 0, at: 0, bag: [], sh: 0, shN: 0, kill: 0, st: '', ...(b.bot && { bot: 1, want: 2 + Math.floor(Math.random() * 3) }) }; }
      else if (!b.bot && R.players[b.uid].bot) { delete R.players[b.uid].bot; delete R.players[b.uid].want; }   // 테스트 서버: 가상 참가자였던 계정으로 직접 들어옴
      await this.keep();
      return J({ start: R.start, seed: R.seed, n: Object.keys(R.players).length });
    }
    if (p === '/result') {
      const st = Number(url.searchParams.get('start')), uid = Number(url.searchParams.get('uid'));
      if (!R || R.start !== st) return J({ error: '미로 기록이 없어요' }, 404);
      if (!R.done) return J({ error: '미로가 아직 끝나지 않았어요' }, 400);
      if (R.cancel) return J({ error: '취소된 미로예요' }, 400);
      const me = R.players[uid]; if (!me) return J({ error: '이 미로에 참여하지 않았어요' }, 404);
      return J({ me: { st: me.st, bag: me.st === 'esc' ? me.bag : [], shN: me.shN, kill: me.kill }, list: this.board(R), n: Object.keys(R.players).length, esc: R.esc });
    }
    if (p === '/ws') {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
      const [client, server] = Object.values(new WebSocketPair());
      this.ctx.acceptWebSocket(server); server.serializeAttachment({ pending: true, at: t });
      return new Response(null, { status: 101, webSocket: client });
    }
    return J({ error: 'not found' }, 404);
  }
  // 결과 순서: 탈출한 사람(보상 많은 순) → 못 나간 사람 / 죽은 사람
  board(R) {
    return Object.entries(R.players).map(([id, P]) => { const items = P.st === 'esc' ? P.bag.length + P.shN : 0; return { id: +id, n: P.n, st: P.st || 'out', items, lost: P.lost || 0, kill: P.kill, coin: mzCoin(P.st === 'esc', items, P.kill), at: P.endT || 0 }; })
      .sort((a, b) => (b.st === 'esc') - (a.st === 'esc') || b.items - a.items || b.kill - a.kill || a.at - b.at);
  }
  send(ws, o) { try { ws.send(JSON.stringify(o)); } catch {} }
  all(o) { const s = JSON.stringify(o); for (const w of this.ctx.getWebSockets()) { const a = w.deserializeAttachment(); if (a?.uid) try { w.send(s); } catch {} } }
  exitOut(R) { return R.exit ? [R.exit.x, R.exit.y] : 0; }
  // 땅 자리: 점프로 벽 위를 지나는 중이면 마지막으로 밟은 길 (골렘 길 찾기 · 떨어뜨리는 보상)
  gp(P, M) { return mzWall(M, tc(P.x), tc(P.y)) && P.gx != null ? [P.gx, P.gy] : [P.x, P.y]; }
  gt(P, M) { const [x, y] = this.gp(P, M); return [tc(x), tc(y)]; }
  pub(R, full) {
    return {
      ps: Object.entries(R.players).map(([id, p]) => full ? { id: +id, n: p.n, look: p.look, x: Math.round(p.x), y: Math.round(p.y), st: p.r ? 'r' : p.st, sh: p.sh, b: p.bag.length, at: p.at || 0 } : [+id, Math.round(p.x), Math.round(p.y), p.r ? 'r' : p.st, p.sh, p.bag.length, p.at || 0]),
      gl: R.gol.map(g => [g.id, Math.round(g.x), Math.round(g.y)]), esc: R.esc, found: this.exitOut(R), xup: R.exit ? 1 : 0,
    };
  }
  tell(R, t) { const full = R.rv && R.rv !== R.rvSent; if (full) R.rvSent = R.rv; this.all({ t: 's', ...this.pub(R, full), full: full ? 1 : 0, now: t }); R.bAt = t; }
  alive(R) { return Object.entries(R.players).filter(([, P]) => !P.st); }

  async webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > 200) return;
    let m; try { m = JSON.parse(msg); } catch { return; }
    const a = ws.deserializeAttachment() || {}, R = await this.load(), t = now();
    await this.kick(R, t);
    if (a.pending) {
      if (m.t !== 'auth' || !/^[\w-]{20,}$/.test(String(m.token || ''))) return ws.close(4401, 'auth');
      const u = await this.env.DB.prepare('SELECT u.id FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?').bind(await sha256(m.token), t).first();
      if (!u || !R || !R.players[u.id] || R.done) { this.send(ws, { t: 'gone' }); return ws.close(4403, 'not in maze'); }
      for (const w of this.ctx.getWebSockets()) if (w !== ws && w.deserializeAttachment()?.uid === u.id) try { w.close(4002, 'dup'); } catch {}
      ws.serializeAttachment({ uid: u.id }); R.rvSent = 0;
      const P = R.players[u.id];
      this.send(ws, { t: 'hi', id: u.id, C: R.C || 0, ...this.pub(R, true), me: { x: P.x, y: P.y, st: P.st, bag: P.bag, sh: P.sh, kill: P.kill, jAt: P.jAt || 0 }, ch: R.ch.map(c => [c.x, c.y, c.o ? 1 : 0]), piles: R.piles.map(q => [q.id, Math.round(q.x), Math.round(q.y), q.bag.length]), ht: R.hint || [], start: R.start, endAt: R.endAt, seed: R.seed, now: t });
      if (P.st === 'dead' && !P.quit) this.rud(R, u.id, P, t, this.map(R));   // 잡힌 뒤 다시 접속 → 추격자로 다시 나타남
      return;
    }
    if (!a.uid || !R || R.done || !R.C || t < R.start + MAZE.cd * 1000) return;
    const P = R.players[a.uid]; if (!P || P.bot || (P.st && !P.r)) return;
    const M = this.map(R);
    if (P.r) {   // 추격자가 된 사람: 움직이기만 (벽 · 탈출구 둘레는 못 들어감)
      if (m.t !== 'p' || !Number.isFinite(m.x) || !Number.isFinite(m.y) || t < P.gu) return;
      { const w = Math.floor(t / 1000); if (P.mw !== w) { P.mw = w; P.mc = 0; } if (++P.mc > 15) return; }
      const dt = Math.min(1.5, (t - (P.at || t)) / 1000), x = +m.x, y = +m.y, k = mzRudK(R.esc, (t - R.start) / 1000 - MAZE.cd);
      if (Math.hypot(x - P.x, y - P.y) > MAZE.sp * k * dt * 1.4 + 30 || mzWall(M, tc(x), tc(y)) || this.noRud(R, M, tc(x), tc(y))) { P.at = t; return this.send(ws, { t: 'fix', x: Math.round(P.x), y: Math.round(P.y) }); }
      P.x = x; P.y = y; P.at = t; return;
    }
    if (m.t === 'p' && Number.isFinite(m.x) && Number.isFinite(m.y)) {
      { const w = Math.floor(t / 1000); if (P.mw !== w) { P.mw = w; P.mc = 0; } if (++P.mc > 15) return; }
      const dt = P.at ? Math.min(1.5, (t - P.at) / 1000) : .3, x = +m.x, y = +m.y;
      const wall = mzWall(M, tc(x), tc(y)), air = t < (P.airT || 0) + 500;   // 떠 있는 동안(+ 늦게 오는 신호 0.5초)은 벽 위도 됨
      if (Math.hypot(x - P.x, y - P.y) > MAZE.sp * dt * 1.5 + 40 || (wall && !(air && mzInside(M, x, y, 4)))) { P.at = t; [P.x, P.y] = this.gp(P, M); return this.send(ws, { t: 'fix', x: Math.round(P.x), y: Math.round(P.y) }); }   // 순간이동 · 벽 안 → 서버 자리로
      P.x = x; P.y = y; P.at = t; if (!wall) { P.gx = x; P.gy = y; }
      this.touch(R, a.uid, P, t, M);
      return;
    }
    if (m.t === 'q') { P.st = 'out'; P.quit = 1; P.endT = t - R.start; P.bag = []; ws.serializeAttachment({}); this.endCheck(R, t); return this.keep(); }   // 스스로 나감 (추격자가 빈 자리를 쫓지 않게, 보상 없음)
    if (m.t === 'j') {   // 점프
      if (t - (P.jAt || 0) < MAZE.jump.cd * 1000 - 400) return;
      P.jAt = t; P.airT = t + MAZE.jump.dur * 1000; if (!mzWall(M, tc(P.x), tc(P.y))) { P.gx = P.x; P.gy = P.y; }
      return this.all({ t: 'j', id: a.uid, now: t });
    }
    if (m.t === 'o') {   // 보물 상자 열기
      const C = R.ch[m.i | 0]; if (!C || C.o || Math.hypot(mid(C.x) - P.x, mid(C.y) - P.y) > MAZE.chestR + 24) return this.send(ws, { t: 'nochest', i: m.i | 0 });
      this.open(R, a.uid, P, m.i | 0, t, M); await this.keep();
    }
  }
  open(R, uid, P, i, t, M) {
    const C = R.ch[i]; C.o = 1; const L = mzLootRoll();
    if (L.k === 'lf' || L.k === 'lc') { const q = evLgRoll(L.k === 'lc' ? 'c' : 'f', undefined, undefined, true); L.id = q.id; L.v = q.v; L.p = q.p; }
    if (L.k === 'sh') { P.shN++; P.sh = 1; } else P.bag.push(L);
    // 상자 MAZE.gEvery개마다 골렘 하나: 살아 있는 사람 모두에게서 먼 길
    let g = null;
    if (R.ch.filter(c => c.o).length % (MAZE.gEvery || 1) === 0) { const s = mzExitSpot(M, this.alive(R).map(([, q]) => this.gt(q, M))); g = { id: ++R.gid, x: mid(s.x), y: mid(s.y) }; R.gol.push(g); }
    R.log.push([t, uid, 'o', L.k]);
    this.all({ t: 'o', i, id: uid, n: P.n, L, sh: P.sh, g, left: R.ch.filter(c => !c.o).length, now: t });
  }
  // 떨어진 보상 줍기 · 탈출구 발견 · 탈출 (자리가 바뀔 때마다)
  touch(R, uid, P, t, M) {
    for (let i = R.piles.length - 1; i >= 0; i--) { const q = R.piles[i]; if (Math.hypot(q.x - P.x, q.y - P.y) <= MAZE.pileR) { P.bag.push(...q.bag); R.piles.splice(i, 1); this.all({ t: 'pk', pid: q.id, id: uid, n: P.n, k: q.bag.length, now: t }); } }
    const ex = R.exit; if (!ex) return;
    if (Math.hypot(mid(ex.x) - P.x, mid(ex.y) - P.y) <= MAZE.exitR) {
      P.st = 'esc'; P.endT = t - R.start; R.esc++; this.all({ t: 'esc', id: uid, n: P.n, b: P.bag.length + P.shN, esc: R.esc, now: t });
      this.ctx.waitUntil(this.keep()); this.endCheck(R, t);
    }
  }
  // 2026-12-24 사용자: 잡힌 사람 = 추격자. 사람들에게서 먼 아무 데나 나타나 MAZE.rud.wait초 뒤부터 움직임
  noRud(R, M, x, y) { if (!R.exit) return false; const d = this.field(R, M, 'nr', `${R.exit.x},${R.exit.y}`, [[R.exit.x, R.exit.y]])[y * M.w + x]; return d >= 0 && d <= MAZE.rud.no; }
  rud(R, id, P, t, M) {
    const al = this.alive(R); if (!al.length || P.bot) return; const from = al.map(([, q]) => this.gt(q, M)); let s = mzExitSpot(M, from);
    for (let k = 0; k < 30 && this.noRud(R, M, s.x, s.y); k++) s = mzExitSpot(M, from);
    if (this.noRud(R, M, s.x, s.y)) s = M.start;
    P.r = 1; P.x = P.gx = mid(s.x); P.y = P.gy = mid(s.y); P.at = t; P.airT = 0; P.sh = 0; P.gu = t + MAZE.rud.wait * 1000;
    this.all({ t: 'rs', id: +id, x: P.x, y: P.y, at: P.gu, now: t });
  }
  die(R, id, P, t, M, by) {   // by = { g: 추격자 번호 } 또는 { by: 추격자가 된 사람 }
    P.st = 'dead'; P.endT = t - R.start; P.lost = P.bag.length + P.shN; let pile = null;
    if (P.bag.length) { const [x, y] = this.gp(P, M); pile = [++R.gid, Math.round(x), Math.round(y), P.bag.length]; R.piles.push({ id: pile[0], x, y, bag: P.bag }); P.bag = []; }
    this.all({ t: 'die', id: +id, n: P.n, ...by, pile, now: t }); this.endCheck(R, t);
    if (this.ctx.getWebSockets().some(w => w.deserializeAttachment()?.uid === +id)) this.rud(R, id, P, t, M);
  }
  endCheck(R, t) { if (!this.alive(R).length) R.endAt = Math.min(R.endAt, t + MAZE.outro * 1000); }
  async webSocketClose(ws) { const uid = ws.deserializeAttachment()?.uid; try { ws.close(); } catch {} const R = await this.load(), P = R?.players[uid]; if (P?.r && !this.ctx.getWebSockets().some(w => w !== ws && w.deserializeAttachment()?.uid === uid)) P.r = 0; }   // 나간 추격자는 사라짐
  async kick(R, t) {
    if (!R || R.done || t < R.start) return;
    const al = await this.ctx.storage.getAlarm();
    if (!al) await this.ctx.storage.setAlarm(t + 50);
    else if (al < t - 2000) await this.alarm();
  }
  // 한 칸씩 길 가운데로 (o.nt = 다음 칸 가운데). d = 목표까지 길 거리판, 내려가는 쪽으로. 갈 곳이 없으면 false
  step(o, d, M, mv) {
    for (let k = 0; k < 4 && mv > .01; k++) {
      if (!o.nt) {
        const gx = tc(o.x), gy = tc(o.y), cur = d ? d[gy * M.w + gx] : -1;
        let bj = -1, bv = cur;
        if (d && cur > 0) for (const [dx, dy] of D4) { const nx = gx + dx, ny = gy + dy; if (nx < 0 || ny < 0 || nx >= M.w || ny >= M.h) continue; const v = d[ny * M.w + nx]; if (v >= 0 && v < bv) { bv = v; bj = ny * M.w + nx; } }
        if (bj < 0) {   // 목표가 없거나 도착 → 돌아다님 (막 온 쪽은 되도록 안 감)
          if (d && cur === 0) return false;
          const nb = D4.map(([dx, dy]) => [gx + dx, gy + dy]).filter(([x, y]) => !mzWall(M, x, y) && !(o.px === x && o.py === y)); const c = nb.length ? nb[Math.floor(Math.random() * nb.length)] : [o.px ?? gx, o.py ?? gy]; bj = c[1] * M.w + c[0];
        }
        o.px = gx; o.py = gy; o.nt = [mid(bj % M.w), mid((bj / M.w) | 0)];
      }
      const dx = o.nt[0] - o.x, dy = o.nt[1] - o.y, L = Math.hypot(dx, dy);
      if (L <= mv) { o.x = o.nt[0]; o.y = o.nt[1]; mv -= L; o.nt = null; } else { o.x += dx / L * mv; o.y += dy / L * mv; mv = 0; }
    }
    return true;
  }
  // 추격자: 다른 추격자가 가는 길을 피해 사람에게 가는 길을 찾아 한 칸씩 (0.9초마다 다시 찾음, 사람 가까이 5칸은 겹쳐도 됨)
  chase(R, g, M, mv, d, lc, t) {
    for (let k = 0; k < 4 && mv > .01; k++) {
      if (!g.nt) {
        const c = tc(g.y) * M.w + tc(g.x); let Q = this.GP.get(g.id);
        if (d[c] === 0) return;
        if (!Q || !Q.path.length || t - Q.at > 900) {
          const use = new Uint8Array(M.w * M.h), tg = new Map(lc.map(i => [i, 0]));
          for (const [id, q] of this.GP) if (id !== g.id) { for (const i of q.path) if (d[i] > 5 && use[i] < 4) use[i]++; const e = q.path[q.path.length - 1]; if (tg.has(e)) tg.set(e, tg.get(e) + 6); }
          const path = mzRoute(M, c, tg, use); if (!path) return void this.step(g, d, M, mv);
          Q = { path, at: t }; this.GP.set(g.id, Q);
        }
        const n = Q.path.shift(); g.px = tc(g.x); g.py = tc(g.y); g.nt = [mid(n % M.w), mid((n / M.w) | 0)];
      }
      const dx = g.nt[0] - g.x, dy = g.nt[1] - g.y, L = Math.hypot(dx, dy);
      if (L <= mv) { g.x = g.nt[0]; g.y = g.nt[1]; mv -= L; g.nt = null; } else { g.x += dx / L * mv; g.y += dy / L * mv; mv = 0; }
    }
  }
  async alarm() {
    const R = await this.load(), t = now(); if (!R || R.done) return;
    if (t < R.start - 50) return this.ctx.storage.setAlarm(R.start);
    const pn = Object.keys(R.players).length;
    if (!pn) { R.done = true; R.doneAt = t; return this.keep(); }
    if (!R.C) {   // 시작: 인원으로 맵 크기 · 상자 수를 정하고 모두 가운데로
      R.C = mzSize(pn); const M = this.map(R); R.ch = mazeChests(M, pn * MAZE.chestK, R.seed).map(c => ({ ...c, o: 0 })); R.ch0 = R.ch.length; R.pn = pn;
      Object.values(R.players).forEach((P, k) => { const a = k * 2.4; P.x = mid(M.start.x) + Math.cos(a) * 10; P.y = mid(M.start.y) + Math.sin(a) * 10; });
      R.rv++; await this.keep();
      this.all({ t: 'ch', C: R.C, ch: R.ch.map(c => [c.x, c.y, 0]), now: t });
    }
    const M = this.map(R), go = R.start + MAZE.cd * 1000;
    if (t >= R.endAt) {
      for (const [, P] of this.alive(R)) { P.st = 'out'; P.endT = t - R.start; P.lost = P.bag.length + P.shN; }   // 시간 안에 못 나감 = 보상 없음 (코인 10개만)
      R.done = true; R.doneAt = t; await this.keep(); this.all({ t: 'end', now: t, list: this.board(R) }); return;
    }
    const dt = Math.min(.3, (t - (R.gAt || t)) / 1000); R.gAt = t;
    // 탈출구가 생김: 출발 MAZE.exitSec초 뒤 또는 상자를 절반 넘게 열었을 때
    if (!R.exit && t >= go && (t - go >= MAZE.exitSec * 1000 || R.ch.filter(c => c.o).length >= (R.ch0 || R.ch.length) * MAZE.exitHalf)) {
      R.exit = mzExitSpot(M, this.alive(R).map(([, P]) => this.gt(P, M))); R.found = 1; await this.keep(); this.all({ t: 'exit', x: R.exit.x, y: R.exit.y, now: t });   // 생기는 순간 모두에게 위치
      for (const [id, P] of Object.entries(R.players)) if (P.r && this.noRud(R, M, tc(P.x), tc(P.y))) this.rud(R, id, P, t, M);   // 탈출구 둘레에 있던 추격자는 다른 곳으로
    }
    // 2026-12-24 사용자: 5분부터 추격자가 점점 빨라지고, 30초마다 남은 상자 하나의 위치가 드러남
    const sec = (t - go) / 1000;
    if (sec >= MAZE.ramp.at && !R.fast) { R.fast = 1; this.all({ t: 'fast', now: t }); }
    if ((R.mo | 0) < MAZE.more.length && sec >= MAZE.more[R.mo | 0]) {   // 4분 · 8분: 새 상자 (인원 수만큼)
      const i0 = R.ch.length, add = mazeChests(M, R.pn || pn, R.seed + 7919 * (1 + (R.mo | 0)), R.ch).map(c => ({ ...c, o: 0 })); R.mo = (R.mo | 0) + 1; R.ch.push(...add); await this.keep();
      this.all({ t: 'more', i0, ch: add.map(c => [c.x, c.y]), left: R.ch.filter(c => !c.o).length, now: t });
    }
    if (sec >= MAZE.ramp.at) { const k = Math.floor((sec - MAZE.ramp.at) / MAZE.hint); if (k > (R.hk ?? -1)) { R.hk = k; R.hint ||= []; const c = R.ch.map((q, i) => i).filter(i => !R.ch[i].o && !R.hint.includes(i)); if (c.length) { const i = c[Math.floor(Math.random() * c.length)]; R.hint.push(i); await this.keep(); this.all({ t: 'ht', i, now: t }); } } }
    if (t >= go) {
      const al = this.alive(R);
      // 가상 참가자: 상자를 몇 개 연 뒤 탈출구를 알면 탈출구로, 아니면 남은 상자로, 상자도 없으면 돌아다님
      const left = R.ch.map((c, i) => [c, i]).filter(([c]) => !c.o), chD = left.length ? this.field(R, M, 'c', left.map(([, i]) => i).join(','), left.map(([c]) => [c.x, c.y])) : null;
      const exD = R.found && R.exit ? this.field(R, M, 'x', `${R.exit.x},${R.exit.y}`, [[R.exit.x, R.exit.y]]) : null;
      const rg = Object.values(R.players).filter(P => P.r), gD = R.gol.length + rg.length ? mzDist(M, [...R.gol, ...rg].map(g => [tc(g.x), tc(g.y)]), 12) : null;   // 골렘이 길로 10칸 안이면 멀어지는 쪽으로 (방어막이 있으면 안 피함)
      for (const [id, P] of al) if (P.bot && !P.st) {
        const gx = tc(P.x), gy = tc(P.y), gv = gD ? gD[gy * M.w + gx] : -1;
        if (gv >= 0 && gv <= 10 && !P.sh) { if (!P.nt || !P.flee) { let bj = -1, bv = gv; for (const [dx, dy] of D4) { const nx = gx + dx, ny = gy + dy; if (mzWall(M, nx, ny)) continue; const v = gD[ny * M.w + nx]; const vv = (v < 0 ? 99 : v) - (D4.filter(([ex, ey]) => !mzWall(M, nx + ex, ny + ey)).length <= 1 ? 6 : 0); if (vv > bv) { bv = vv; bj = ny * M.w + nx; } } if (bj >= 0) { P.nt = [mid(bj % M.w), mid((bj / M.w) | 0)]; P.px = gx; P.py = gy; } } P.flee = 1; }
        else if (P.flee) { P.flee = 0; P.nt = null; }
        // 사람처럼: 처음엔 아무 데나 돌아다니다가 길로 MAZE.light칸 안에 보이는 상자만 열러 감 (다 아는 것처럼 상자로 곧장 가면 골렘이 너무 빨리 많아졌음)
        if (!P.flee && !P.nt) {
          if (P.tg != null && R.ch[P.tg]?.o) P.tg = null;
          if (P.tg == null) { const near = mzDist(M, [[gx, gy]], MAZE.light); const vis = left.filter(([c]) => near[c.y * M.w + c.x] >= 0); if (vis.length) { P.tg = vis[0][1]; P.dst = null; } }
          if (P.tg == null && (!P.dst || (P.dst.x === gx && P.dst.y === gy))) P.dst = { x: 1 + 2 * Math.floor(Math.random() * M.C), y: 1 + 2 * Math.floor(Math.random() * M.C) };
        }
        const goEx = exD && (P.bag.length + P.shN >= P.want || !left.length || t - go > (MAZE.time - 90) * 1000);
        const d = P.flee ? null : goEx ? exD : P.tg != null ? this.field(R, M, 'c' + P.tg, 'c' + P.tg, [[R.ch[P.tg].x, R.ch[P.tg].y]]) : P.dst ? this.field(R, M, 'b' + id, `${P.dst.x},${P.dst.y}`, [[P.dst.x, P.dst.y]]) : null;
        if (P.flee && P.nt) { const dx = P.nt[0] - P.x, dy = P.nt[1] - P.y, L = Math.hypot(dx, dy), mv = MAZE.sp * .9 * dt; if (L <= mv) { P.x = P.nt[0]; P.y = P.nt[1]; P.nt = null; } else { P.x += dx / L * mv; P.y += dy / L * mv; } }
        else if (!this.step(P, d, M, MAZE.sp * .9 * dt) && !goEx) { P.nt = null; P.tg = null; P.dst = null; }
        P.at = t;
        for (const [c, i] of left) if (!c.o && Math.hypot(mid(c.x) - P.x, mid(c.y) - P.y) < MAZE.chestR) this.open(R, +id, P, i, t, M);
        this.touch(R, +id, P, t, M);
      }
      // 골렘: 살아 있는 사람에게서 BFS 거리 → 한 칸씩 가까워지는 쪽으로 (빨라짐 = 탈출한 사람 수)
      const live = this.alive(R); for (const [, P] of live) if (t > (P.airT || 0) + 700 && mzWall(M, tc(P.x), tc(P.y))) [P.x, P.y] = this.gp(P, M);   // 점프 중에 연결이 끊겨 벽 위에 남으면 길로
      if (live.length && R.gol.length) {
        const lc = live.map(([, P]) => { const [x, y] = this.gt(P, M); return y * M.w + x; }), d = mzDist(M, live.map(([, P]) => this.gt(P, M))), sp = MAZE.sp * mzGk(R.esc, sec) * dt;
        const GP = this.GP; for (const id of GP.keys()) if (!R.gol.some(g => g.id === id)) GP.delete(id);
        for (const g of R.gol) {
          const gx = tc(g.x), gy = tc(g.y);
          if (d[gy * M.w + gx] === 0 && !g.nt) { const nb = live.map(([, P]) => { const [x, y] = this.gp(P, M); return { x, y }; }).sort((a, b) => Math.hypot(a.x - g.x, a.y - g.y) - Math.hypot(b.x - g.x, b.y - g.y))[0], dx = nb.x - g.x, dy = nb.y - g.y, L = Math.hypot(dx, dy); if (L > .01) { const s2 = Math.min(L, sp); g.x += dx / L * s2; g.y += dy / L * s2; } }   // 같은 칸 = 바로 쫓음
          else {
            const rest = GP.get(g.id)?.path.length ?? 99;   // 바로 앞에 같은 길로 가는 다른 추격자가 있으면 천천히 (겹치지 않게)
            const near = rest > 3 && R.gol.some(h => { if (h === g || Math.hypot(h.x - g.x, h.y - g.y) > T * 1.4) return false; const r = GP.get(h.id)?.path.length ?? 99; return r < rest || (r === rest && h.id < g.id); });
            this.chase(R, g, M, near ? sp * .35 : sp, d, lc, t);
          }
        }
        // 닿음: 방어막이면 골렘이 사라짐, 아니면 터짐 → 그 자리에 가진 보상
        for (const [id, P] of live) for (let k = R.gol.length - 1; k >= 0; k--) { const g = R.gol[k]; if (P.st || t < (P.airT || 0) || Math.hypot(g.x - P.x, g.y - P.y) > MAZE.gR) continue;
          if (P.sh) { P.sh = 0; P.kill++; R.gol.splice(k, 1); this.all({ t: 'gk', id: +id, n: P.n, g: g.id, now: t }); continue; }
          this.die(R, id, P, t, M, { g: g.id }); }
      }
      // 추격자가 된 사람에게 닿음: 방어막이면 그 추격자는 다른 곳에서 다시 3 · 2 · 1
      for (const [rid, Q] of Object.entries(R.players)) if (Q.r) for (const [id, P] of live) {
        if (!Q.r || t < Q.gu || P.st || t < (P.airT || 0) || Math.hypot(Q.x - P.x, Q.y - P.y) > MAZE.gR) continue;
        if (P.sh) { P.sh = 0; P.kill++; this.all({ t: 'gk', id: +id, n: P.n, by: +rid, now: t }); this.rud(R, rid, Q, t, M); } else this.die(R, id, P, t, M, { by: +rid });
      }
    }
    this.tell(R, t);
    if (t - (R.kAt || 0) > 3000) { R.kAt = t; await this.keep(); }
    await this.ctx.storage.setAlarm(t + 100);
  }
}
