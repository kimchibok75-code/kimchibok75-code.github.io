// 치복 온라인 🌀 미로 (가칭) 방 (Cloudflare Durable Object, 하나만 씀) — 2026-12-22 사용자 기획
// - 관리자만 열고 참가 (공개 전). 30초 모집 → 다 같이 큰 미로 가운데에서 시작 (MAZE.cd초 뒤 출발)
// - 걷기는 각 화면이 계산하고 자리만 보냄 (0.1초마다). 여기서는 너무 빠른 이동 · 벽 안 자리를 무시하고
//   보물 상자 열기 · 골렘(서버가 움직임, 0.1초마다) · 닿음(죽음 / 방어막) · 떨어진 보상 줍기 · 탈출을 정함
// - 보상은 끝난 뒤 각자 /api/maze/claim (여기서는 가진 보상 · 없앤 골렘 · 탈출했는지만 기억)
import { DurableObject } from 'cloudflare:workers';
import { MAZE, mazeMap, mazeChests, mzWall, mzDist, mzGk, mzLootRoll, mzCoin } from '../../assets/js/game-maze.js';
import { MINI_ADM_REC, evLgRoll } from '../../assets/js/game-rules.js';

const now = () => Date.now();
const J = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
async function sha256(s) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  return btoa(String.fromCharCode(...d)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
const T = MAZE.T, tc = v => Math.floor(v / T), mid = t => t * T + T / 2;

export class Maze extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.r = undefined; this.M = null; }
  async load() { if (this.r === undefined) this.r = (await this.ctx.storage.get('r')) || null; return this.r; }
  async keep() { await this.ctx.storage.put('r', this.r); }
  map(R) { if (!this.M || this.M.seed !== R.seed) this.M = mazeMap(R.seed); return this.M; }

  async fetch(req) {
    const url = new URL(req.url), p = url.pathname, t = now(), R = await this.load();
    await this.kick(R, t);
    if (p === '/force') {
      if (R && !R.done) return J({ error: '이미 미로가 진행 중이에요' }, 400);
      const start = t + MINI_ADM_REC;
      this.r = { start, endAt: start + (MAZE.cd + MAZE.time) * 1000, seed: 1 + Math.floor(Math.random() * 2e9), players: {}, done: false, rv: 0, ch: [], gol: [], piles: [], gid: 0, esc: 0, found: 0, log: [] };
      await this.keep(); await this.ctx.storage.setAlarm(start);
      return J({ start, seed: this.r.seed });
    }
    if (p === '/now') {
      if (!R || R.done || t >= R.start) return J({ error: '모집 중인 미로가 없어요' }, 400);
      R.start = t + 3000; R.endAt = R.start + (MAZE.cd + MAZE.time) * 1000; await this.keep(); await this.ctx.storage.setAlarm(R.start);
      return J({ start: R.start, end: R.endAt, seed: R.seed });
    }
    if (p === '/stop') {
      if (!R || R.done) return J({ error: '진행 중인 게임이 없어요' }, 400);
      R.done = true; R.cancel = 1; R.doneAt = t; await this.keep(); await this.ctx.storage.deleteAlarm();
      this.all({ t: 'stop', now: t }); return J({ start: R.start });
    }
    if (p === '/state') return J({ open: R && !R.done && t < R.start ? R.start : 0, joined: R && !R.done ? Object.keys(R.players).length : 0, run: R && !R.done ? R.start : 0, end: R && !R.done ? R.endAt : 0, seed: R && !R.done ? R.seed : 0, last: R?.done && !R.cancel ? R.start : 0, cancel: R?.cancel ? R.start : 0 });
    if (p === '/join') {
      const b = await req.json();
      if (!R || R.done || b.start !== R.start || t >= R.start) return J({ error: '미로 모집 시간이 아니에요' }, 400);
      if (!R.players[b.uid] && Object.keys(R.players).length >= MAZE.cap) return J({ error: '이번 미로는 자리가 꽉 찼어요' }, 400);
      if (!R.players[b.uid]) { R.rv++; const M = this.map(R), k = Object.keys(R.players).length, a = k * 2.4; R.players[b.uid] = { n: b.nick, look: b.look, x: mid(M.start.x) + Math.cos(a) * 10, y: mid(M.start.y) + Math.sin(a) * 10, at: 0, bag: [], sh: 0, shN: 0, kill: 0, st: '' }; }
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
  pub(R, full) {
    return {
      ps: Object.entries(R.players).map(([id, p]) => full ? { id: +id, n: p.n, look: p.look, x: Math.round(p.x), y: Math.round(p.y), st: p.st, sh: p.sh, b: p.bag.length, at: p.at || 0 } : [+id, Math.round(p.x), Math.round(p.y), p.st, p.sh, p.bag.length, p.at || 0]),
      gl: R.gol.map(g => [g.id, Math.round(g.x), Math.round(g.y)]), esc: R.esc, found: R.found,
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
      return this.send(ws, { t: 'hi', id: u.id, ...this.pub(R, true), me: { x: P.x, y: P.y, st: P.st, bag: P.bag, sh: P.sh, kill: P.kill }, ch: R.ch.map(c => [c.x, c.y, c.o ? 1 : 0]), piles: R.piles.map(q => [q.id, Math.round(q.x), Math.round(q.y), q.bag.length]), start: R.start, endAt: R.endAt, seed: R.seed, now: t });
    }
    if (!a.uid || !R || R.done || t < R.start + MAZE.cd * 1000) return;
    const P = R.players[a.uid]; if (!P || P.st) return;
    const M = this.map(R);
    if (m.t === 'p' && Number.isFinite(m.x) && Number.isFinite(m.y)) {
      { const w = Math.floor(t / 1000); if (P.mw !== w) { P.mw = w; P.mc = 0; } if (++P.mc > 15) return; }
      const dt = P.at ? Math.min(1.5, (t - P.at) / 1000) : .3, x = +m.x, y = +m.y;
      if (Math.hypot(x - P.x, y - P.y) > MAZE.sp * dt * 1.5 + 40 || mzWall(M, tc(x), tc(y))) { P.at = t; return this.send(ws, { t: 'fix', x: Math.round(P.x), y: Math.round(P.y) }); }   // 순간이동 · 벽 안 → 서버 자리로
      P.x = x; P.y = y; P.at = t;
      this.touch(R, a.uid, P, t, M);
      return;
    }
    if (m.t === 'o') {   // 보물 상자 열기
      const C = R.ch[m.i | 0]; if (!C || C.o || Math.hypot(mid(C.x) - P.x, mid(C.y) - P.y) > MAZE.chestR + 24) return this.send(ws, { t: 'nochest', i: m.i | 0 });
      C.o = 1; const L = mzLootRoll();
      if (L.k === 'lf' || L.k === 'lc') { const q = evLgRoll(L.k === 'lc' ? 'c' : 'f'); L.id = q.id; L.v = q.v; L.p = q.p; }
      if (L.k === 'sh') { P.shN++; P.sh = 1; } else P.bag.push(L);
      // 골렘 하나: 살아 있는 사람 모두에게서 MAZE.gSpawn칸 넘게 떨어진 길 (없으면 가장 먼 곳)
      const al = this.alive(R).map(([, q]) => [tc(q.x), tc(q.y)]), d = mzDist(M, al); let best = -1, bi = -1; const cand = [];
      for (let i = 0; i < d.length; i++) { if (d[i] > best) { best = d[i]; bi = i; } if (d[i] > MAZE.gSpawn * 2 && (i % M.w) % 2 && ((i / M.w) | 0) % 2) cand.push(i); }
      const gi = cand.length ? cand[Math.floor(Math.random() * cand.length)] : bi;
      if (gi >= 0) R.gol.push({ id: ++R.gid, x: mid(gi % M.w), y: mid((gi / M.w) | 0) });
      R.log.push([t, a.uid, 'o', L.k]);
      await this.keep();
      this.all({ t: 'o', i: m.i | 0, id: a.uid, n: P.n, L, sh: P.sh, g: R.gol.length ? R.gol[R.gol.length - 1] : null, left: R.ch.filter(c => !c.o).length, now: t });
      return;
    }
  }
  // 떨어진 보상 줍기 · 탈출 · 탈출구 발견 (자리를 받을 때마다)
  touch(R, uid, P, t, M) {
    for (let i = R.piles.length - 1; i >= 0; i--) { const q = R.piles[i]; if (Math.hypot(q.x - P.x, q.y - P.y) <= MAZE.pileR) { P.bag.push(...q.bag); R.piles.splice(i, 1); this.all({ t: 'pk', pid: q.id, id: uid, n: P.n, k: q.bag.length, now: t }); } }
    const ex = M.exit;
    if (!R.found && Math.hypot(mid(ex.x) - P.x, mid(ex.y) - P.y) <= MAZE.found * T) { R.found = 1; this.all({ t: 'found', id: uid, n: P.n, now: t }); }
    if (Math.hypot(mid(ex.x) - P.x, mid(ex.y) - P.y) <= MAZE.exitR) {
      P.st = 'esc'; P.endT = t - R.start; R.esc++; this.all({ t: 'esc', id: uid, n: P.n, b: P.bag.length + P.shN, esc: R.esc, now: t });
      this.ctx.waitUntil(this.keep()); this.endCheck(R, t);
    }
  }
  endCheck(R, t) { if (!this.alive(R).length) R.endAt = Math.min(R.endAt, t + MAZE.outro * 1000); }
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
    const pn = Object.keys(R.players).length, M = this.map(R);
    if (!pn) { R.done = true; R.doneAt = t; return this.keep(); }
    if (!R.ch.length) { R.ch = mazeChests(M, pn * 2, R.seed).map(c => ({ ...c, o: 0 })); R.rv++; await this.keep(); this.all({ t: 'ch', ch: R.ch.map(c => [c.x, c.y, 0]), now: t }); }   // 시작 전에 들어온 사람에게도 상자 자리
    if (t >= R.endAt) {
      for (const [, P] of this.alive(R)) { P.st = 'out'; P.endT = t - R.start; P.lost = P.bag.length + P.shN; }   // 시간 안에 못 나감 = 보상 없음 (코인 10개만)
      R.done = true; R.doneAt = t; await this.keep(); this.all({ t: 'end', now: t, list: this.board(R) }); return;
    }
    // 골렘: 살아 있는 사람에게서 BFS 거리 → 한 칸씩 가까워지는 쪽으로 (빨라짐 = 탈출한 사람 수)
    const dt = Math.min(.3, (t - (R.gAt || t)) / 1000); R.gAt = t;
    if (t >= R.start + MAZE.cd * 1000 && R.gol.length) {
      const al = this.alive(R);
      if (al.length) {
        const d = mzDist(M, al.map(([, P]) => [tc(P.x), tc(P.y)])), sp = MAZE.sp * mzGk(R.esc) * dt;
        for (const g of R.gol) {   // 다음 칸 가운데(g.nt)까지 간 뒤에 다음 칸을 고름 (매번 고르면 칸 가운데와 다음 칸 사이를 오가며 제자리였음)
          let mv = sp;
          for (let k = 0; k < 4 && mv > .01; k++) {
            if (!g.nt) {
              const gx = tc(g.x), gy = tc(g.y), cur = d[gy * M.w + gx];
              if (cur <= 0) { const nb = al.map(([, P]) => P).sort((a, b) => Math.hypot(a.x - g.x, a.y - g.y) - Math.hypot(b.x - g.x, b.y - g.y))[0]; const dx = nb.x - g.x, dy = nb.y - g.y, L = Math.hypot(dx, dy); if (L > .01) { const s2 = Math.min(L, mv); g.x += dx / L * s2; g.y += dy / L * s2; } break; }   // 같은 칸 = 바로 쫓음
              let bj = -1, bv = cur; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = gx + dx, ny = gy + dy; if (nx < 0 || ny < 0 || nx >= M.w || ny >= M.h) continue; const v = d[ny * M.w + nx]; if (v >= 0 && v < bv) { bv = v; bj = ny * M.w + nx; } }
              if (bj < 0) break; g.nt = [mid(bj % M.w), mid((bj / M.w) | 0)];
            }
            const dx = g.nt[0] - g.x, dy = g.nt[1] - g.y, L = Math.hypot(dx, dy);
            if (L <= mv) { g.x = g.nt[0]; g.y = g.nt[1]; mv -= L; g.nt = null; } else { g.x += dx / L * mv; g.y += dy / L * mv; mv = 0; }
          }
        }
        // 닿음: 방어막이면 골렘이 사라짐, 아니면 터짐 → 그 자리에 가진 보상
        for (const [id, P] of al) for (let k = R.gol.length - 1; k >= 0; k--) { const g = R.gol[k]; if (P.st || Math.hypot(g.x - P.x, g.y - P.y) > MAZE.gR) continue;
          if (P.sh) { P.sh = 0; P.kill++; R.gol.splice(k, 1); this.all({ t: 'gk', id: +id, n: P.n, g: g.id, now: t }); continue; }
          P.st = 'dead'; P.endT = t - R.start; P.lost = P.bag.length + P.shN; let pid = 0;
          if (P.bag.length) { pid = ++R.gid; R.piles.push({ id: pid, x: P.x, y: P.y, bag: P.bag }); P.bag = []; }
          this.all({ t: 'die', id: +id, n: P.n, g: g.id, pile: pid ? [pid, Math.round(P.x), Math.round(P.y), R.piles[R.piles.length - 1].bag.length] : null, now: t });
          this.endCheck(R, t); }
      }
    }
    this.tell(R, t);
    if (t - (R.kAt || 0) > 3000) { R.kAt = t; await this.keep(); }
    await this.ctx.storage.setAlarm(t + 100);
  }
}
