// 치복 타운 레이드 방 (Cloudflare Durable Object, 하나만 씀)
// - 30분마다 2분 모집 (2026-11-22부터 정각·30분마다 레드 드래곤 · 오우거 · 서리 해골 군주 중 무작위)
// - 서리 해골 군주: 해골 병사를 여기서 만들고 움직이고 체력을 셈 (모두가 같은 해골). 해골이 살아 있으면 서리 해골 군주가 회복 → 신청한 사람만 웹소켓으로 들어옴 → 1초마다 보스 체력·모두의 위치를 알려 줌
// - 보스는 무조건 잡힘: 1초마다 최대 체력의 1/RAID.drain 만큼 저절로 깎임 + 참가자가 보낸 피해 (초당 피해로 막음)
// - 보상은 끝난 뒤 각자 /api/raid/claim 으로 받음 (여기서는 누가 얼마나 때렸는지만 기억)
import { DurableObject } from 'cloudflare:workers';
import { RAID, RAID_BOSS, isHourlyRaid, raidBossOf, raidPattern, raidAim, RAID_AIM, LICH, lichSkHp, lichSkPick } from '../../assets/js/game-rules.js';

const now = () => Date.now();
const J = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
async function sha256(s) {   // index.js 와 같은 방식 (base64url)
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  return btoa(String.fromCharCode(...d)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export class Raid extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.r = undefined; }
  async load() { if (this.r === undefined) this.r = (await this.ctx.storage.get('r')) || null; return this.r; }
  async keep() { await this.ctx.storage.put('r', this.r); }
  // 지금 들어갈 수 있는 레이드의 시작 시각 (매시 정각 + 관리자가 연 것)
  open(r, t) {
    const hourly = Math.floor(t / RAID.every) * RAID.every + RAID.recruit;
    if (t < hourly && r?.orig !== hourly && !(r?.done && r.start === hourly)) return hourly;   // 강제 종료한 정각 레이드도 모집 끝   // 2026-11-22 개발자 '바로 시작'으로 먼저 시작한 정각 레이드는 모집 끝
    if (r?.forced && t < r.start && t >= r.start - RAID.recruit) return r.start;
    return 0;
  }

  // 2026-11-22 서버가 꺼졌다 켜지면 1초 타이머(알람)가 사라져 레이드가 멈춘 채(체력 0%, 안 끝남) 남았음 → 누가 물어볼 때 다시 걺
  async wake(R, t) {
    if (!R || R.done || t < R.start - 50) return;
    const al = await this.ctx.storage.getAlarm();
    if (al == null || al < t - 3000) await this.ctx.storage.setAlarm(t + 100);   // 지난 지 오래된 알람도 안 울린 것으로 봄
  }

  async fetch(req) {
    const url = new URL(req.url), p = url.pathname, t = now(), r = await this.load();
    await this.wake(r, t);
    if (p === '/force') {   // 관리자: 지금부터 모집 (보스를 고를 수 있음)
      if (r && !r.done && r.start > t - RAID.max) return J({ error: '이미 레이드가 진행 중이에요' }, 400);
      if (t < Math.floor(t / RAID.every) * RAID.every + RAID.recruit) return J({ error: '지금은 정각·30분 레이드 모집 중이에요. 모집이 끝난 뒤에 열어 주세요' }, 400);   // 2026-11-22 겹치면 정각 레이드가 덮어써서 연 레이드가 사라졌음
      let fb = 'rdragon'; try { const q = await req.json(); if (RAID_BOSS[q?.boss]) fb = q.boss; } catch {}
      this.r = { start: t + RAID.recruit, boss: fb, forced: true, players: {}, hp: 0, max: 0, done: false, endAt: 0, last: 0 };
      await this.keep(); await this.ctx.storage.setAlarm(this.r.start);
      return J({ start: this.r.start, boss: fb });
    }
    if (p === '/now') {   // 2026-11-22 개발자(테스트 계정): 모집을 건너뛰고 3초 뒤 바로 시작
      const b = await req.json();
      if (!r || r.done || t >= r.start) return J({ error: '모집 중인 레이드가 없어요' }, 400);
      if (!r.players[b.uid]) return J({ error: '먼저 레이드에 참여해 주세요' }, 400);
      r.orig ||= r.start; r.start = t + 3000; r.forced = true; r.aim = {};
      await this.keep(); await this.ctx.storage.setAlarm(r.start); this.tell(r, t);
      return J({ start: r.start });
    }
    if (p === '/end') {   // 2026-11-22 개발자: 진행 중·모집 중인 레이드 강제 종료 (실패 처리, 보상 없음)
      if (!r || r.done) return J({ error: '진행 중인 레이드가 없어요' }, 400);
      r.done = true; r.fail = 1; r.endAt = t; r.sk = []; if (t < r.start) r.orig ||= r.start;
      await this.keep(); await this.ctx.storage.deleteAlarm(); this.all({ t: 'end', ...this.pub(r) });
      return J({ ok: true, boss: r.boss });
    }
    if (p === '/join') {
      const b = await req.json(), st = this.open(r, t);
      if (!st || b.start !== st) return J({ error: '레이드 모집 시간이 아니에요' }, 400);
      if (!r || r.start !== st) this.r = { start: st, boss: raidBossOf(st), forced: !isHourlyRaid(st), players: {}, hp: 0, max: 0, done: false, endAt: 0, last: 0 };
      const R = this.r;
      if (!R.players[b.uid] && Object.keys(R.players).length >= RAID.cap) return J({ error: '이번 레이드는 자리가 꽉 찼어요' }, 400);
      if (!R.players[b.uid]) R.rv = (R.rv || 0) + 1;   // 2026-11-20 사람이 늘면 다음 알림에 겉모습까지 보냄 (늦게 온 사람도 보이게)
      R.players[b.uid] = { n: b.nick, look: b.look, dps: b.dps, maxHp: b.maxHp, lv: b.lv, dmg: 0, dead: false, x: (RAID.W / 2 + (Math.random() - .5) * 8) * 32, y: (RAID.H - 3) * 32, at: 0, claimed: false };
      await this.keep(); await this.ctx.storage.setAlarm(st);
      return J({ start: st, n: Object.keys(R.players).length, boss: R.boss });
    }
    if (p === '/state') {   // 지금 모집 중인 레이드 (화면이 정각 창을 띄울 때 확인)
      const st = this.open(r, t);
      const ob = st ? (r?.start === st ? r.boss : raidBossOf(st)) : '';   // 모집 중인 레이드의 보스
      return J({ open: st, boss: ob, joined: st && r?.start === st ? Object.keys(r.players).length : 0, joined10: st && r?.start === st ? Object.values(r.players).filter(o => (o.lv || 0) >= 10).length : 0, run: r && !r.done ? r.start : 0, rboss: r?.boss || 'rdragon', last: r?.done ? r.start : 0 });   // run = 진행 중인 레이드 (새로고침하면 다시 들어감)
    }
    if (p === '/result') {   // 보상 받기 전 확인 (한 번만)
      const st = Number(url.searchParams.get('start')), uid = Number(url.searchParams.get('uid'));
      if (!r || r.start !== st) return J({ error: '레이드 기록이 없어요' }, 404);
      if (!r.done) return J({ error: '레이드가 아직 끝나지 않았어요' }, 400);
      const me = r.players[uid]; if (!me) return J({ error: '이 레이드에 참여하지 않았어요' }, 404);
      // 2026-11-20 여기서 '받음'을 적지 않음: 캐릭터 저장이 겹쳐 다시 시도하면 '이미 받았어요'로 보상이 사라졌음. 한 번만 받기는 캐릭터의 life.raidGot(저장할 때 ver 확인)이 지킴
      const list = Object.values(r.players), total = list.reduce((a, b) => a + b.dmg, 0) || 1;
      return J({ dead: me.dead, dmg: Math.round(me.dmg), share: me.dmg / total, n: list.length, n10: list.filter(o => (o.lv || 0) >= 10).length,   /* 2026-11-20 인원 보너스는 10레벨 이상만 셈 */ rank: 1 + list.filter(o => o.dmg > me.dmg).length, boss: r.boss, fail: r.fail ? 1 : 0 });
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
  // 2026-11-21 보스 공격 순서 (시작 시각으로 정해짐, 화면과 같은 계산). 한 번만 만들어 둠
  pat(R) { if (this.patKey !== R.start + R.boss) { this.patKey = R.start + R.boss; this.patL = raidPattern(R.start, R.boss); } return this.patL; }
  // 2026-11-21 사람 많은 곳 노리기: 빨간 표시가 뜨기 RAID.aimLead초 전에 살아 있는 사람 위치로 공격 자리를 정함 (모두에게 같은 값을 보냄)
  aim(R, t) {
    const e = (t - R.start) / 1000, A = R.aim || (R.aim = {}), pts = Object.values(R.players).filter(p => !p.dead).map(p => [p.x / 32, p.y / 32]);
    const L = this.pat(R);   // 2026-11-21 앞뒤 RAID_AIM.gap초 안에 이미 노린 자리는 피함 (한 자리 몰림 방지)
    for (const [i, p] of L.entries()) { if (p.at - p.warn > e + RAID.aimLead || A[i] !== undefined || p.at < e) continue;
      const used = Object.entries(A).filter(([k, v]) => v?.t && Math.abs(L[k].at - p.at) < RAID_AIM.gap).map(([, v]) => v.t); A[i] = raidAim(p, pts, Math.random, used) || 0; }
    for (const i of Object.keys(A)) if (this.pat(R)[i].at < e - 3) delete A[i];   // 지난 것은 지움
  }
  aimOut(R) { return Object.entries(R.aim || {}).filter(([, v]) => v).map(([i, { t, ...v }]) => [+i, v]); }   // t(노린 사람 자리)는 서버만 씀
  pub(R, full) { return { start: R.start, boss: R.boss, hp: Math.max(0, Math.round(R.hp)), max: R.max, done: R.done, fail: R.fail ? 1 : 0, rage: R.rage ? 1 : 0, aim: this.aimOut(R), sk: (R.sk || []).map(k => [k.id, k.k, Math.round(k.x * 10), Math.round(k.y * 10), Math.max(1, Math.round(k.hp / k.max * 1000)), k.tg || 0]), ps: Object.entries(R.players).map(([id, p]) => full ? { id: +id, n: p.n, look: p.look, x: Math.round(p.x), y: Math.round(p.y), dead: p.dead, ride: p.ride > now() ? 1 : 0 } : [+id, Math.round(p.x), Math.round(p.y), p.dead ? 1 : 0, Math.round(p.bd || 0), p.ride > now() ? 1 : 0]) }; }   // full: 겉모습까지 (처음 한 번)
  // 모두에게 상황 알림 (2026-11-20): 새 사람이 있으면 겉모습까지(full), 아니면 위치 + 지난 알림 뒤 준 피해(bd → 다른 화면이 공격 효과·숫자를 그림)
  tell(R, t, k = 's') { const full = R.rv && R.rv !== R.rvSent; if (full) R.rvSent = R.rv; this.all({ t: k, ...this.pub(R, full), full: full ? 1 : 0, now: t }); for (const p of Object.values(R.players)) p.bd = 0; R.bAt = t; }

  async webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > 300) return;
    let m; try { m = JSON.parse(msg); } catch { return; }
    const a = ws.deserializeAttachment() || {}, R = await this.load(), t = now();
    await this.wake(R, t);
    if (a.pending) {   // 첫 메시지 {t:'auth', token}: 로그인 확인 + 이 레이드 참가자인지
      if (m.t !== 'auth' || !/^[\w-]{20,}$/.test(String(m.token || ''))) return ws.close(4401, 'auth');
      const u = await this.env.DB.prepare('SELECT u.id FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?').bind(await sha256(m.token), t).first();
      if (!u || !R || !R.players[u.id] || R.done) { this.send(ws, { t: 'gone' }); return ws.close(4403, 'not in raid'); }
      for (const w of this.ctx.getWebSockets()) if (w !== ws && w.deserializeAttachment()?.uid === u.id) try { w.close(4002, 'dup'); } catch {}
      ws.serializeAttachment({ uid: u.id });
      R.rvSent = 0;   // 들어온 사람에게는 hi로 전부, 다른 사람에게도 다음 알림에 겉모습 (새로 온 사람)
      return this.send(ws, { t: 'hi', id: u.id, ...this.pub(R, true), now: t });
    }
    if (!a.uid || !R || R.done) return;
    const P = R.players[a.uid]; if (!P) return;
    if (m.t === 'js') {   // 2026-11-23 전직 스킬을 썼다 → 모두에게 알려 줌 (연출만, 피해는 'p'로). 1초에 한 번까지
      const K = ['sanct', 'grasp', 'herd', 'judge', 'curse', 'gust'];
      if (!K.includes(m.k) || (P.jsAt && t - P.jsAt < 1000)) return; P.jsAt = t;
      const num = (v, lo, hi, d) => Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d;
      return this.all({ t: 'js', id: a.uid, k: m.k, x: Math.round(num(m.x, 0, RAID.W * 32, P.x)), y: Math.round(num(m.y, 0, RAID.H * 32, P.y)), d: num(m.d, 1, 40, 15), n: Math.round(num(m.n, 1, 60, 1)) });
    }
    if (m.t === 'p') {   // 내 위치 + 지난번 뒤로 준 피해 + 쓰러짐
      if (Number.isFinite(m.x) && Number.isFinite(m.y)) { P.x = Math.max(0, Math.min(RAID.W * 32, m.x)); P.y = Math.max(0, Math.min(RAID.H * 32, m.y)); }
      if (m.dead) P.dead = true;
      if (Number.isFinite(m.r)) P.ride = m.r > 0 && !P.dead ? t + Math.min(16, m.r) * 1000 : 0;   // 2026-11-23 와일드헌터 늑대 질풍: 늑대를 타고 있음 (남은 초)
      // 2026-11-20 화면은 1초마다 보고. 0.7초 안에 또 온 보고는 피해를 안 셈 (예전엔 메시지마다 최소 0.2초어치 한도를 줘서 빨리 보내면 피해가 부풀었음)
      if (P.at && t - P.at < 700) return;
      if (t >= R.start && !P.dead && ((Number.isFinite(m.d) && m.d > 0) || m.s)) {
        const sec = Math.min(3, Math.max(0, (t - (P.at || R.start)) / 1000));
        // 스킬은 한 번에 크게 들어가니까, 안 쓴 한도를 8초어치까지 모아 둠
        let allow = P.dps * 2.5 * sec * (R.rage ? RAID.rage.def : 1) + (P.spare || 0);   /* 2026-11-21 광폭화 중에는 보스가 단단해져서 한도도 줄임 */
        let kill = 0;
        if (m.s && typeof m.s === 'object' && R.sk?.length) for (const [id, v] of Object.entries(m.s).slice(0, 10)) {   // 2026-11-22 서리 해골 군주 해골 병사에게 준 피해 (같은 한도 안에서 먼저)
          const k = R.sk.find(o => o.id === +id); if (!k || !(Number(v) > 0)) continue;
          const d = Math.min(Number(v), allow, k.hp); allow -= d; k.hp -= d; P.dmg += d; if (k.hp <= 0) kill = 1;
        }
        if (kill) R.sk = R.sk.filter(o => o.hp > 0);
        const d = Number.isFinite(m.d) && m.d > 0 ? Math.min(m.d, allow) : 0; P.spare = Math.min(P.dps * 8, allow - d); P.dmg += d; R.hp -= d; P.bd = (P.bd || 0) + d;
        if (kill && t - (R.bAt || 0) > 250) { P.at = t; return this.tell(R, t); }   // 해골이 쓰러지면 바로 알림
      }
      P.at = t;
      if (t < R.start && t - (R.bAt || 0) > 700) this.tell(R, t);   // 모집 중에는 알람이 없으니 위치 보고가 올 때 알림 (0.7초에 한 번까지)
    }
  }
  async webSocketClose(ws) { try { ws.close(); } catch {} }
  // 2026-11-22 서리 해골 군주 해골 병사: 소환 시각이 되면 만들고, 1초마다 가장 가까운 살아 있는 사람에게 다가감 (궁수는 사거리까지만)
  lich(R, t, sec) {
    const e = (t - R.start) / 1000, L = this.pat(R), ps = Object.entries(R.players).filter(([, p]) => !p.dead);
    R.sk ||= []; R.sum ||= [];
    for (const [i, p] of L.entries()) {
      if (p.k !== 'summon' || p.at > e || R.sum.includes(i)) continue;
      R.sum.push(i); const n = Object.keys(R.players).length, avg = Object.values(R.players).reduce((a, o) => a + o.dps, 0) / Math.max(1, n);
      for (const [k, x, y] of lichSkPick(p.sk, n)) { const hp = Math.max(1, lichSkHp(avg, k)); R.sk.push({ id: R.skN = (R.skN || 0) + 1, k, x, y, hp, max: hp }); }
    }
    for (const k of R.sk) {
      let best = null, bd = 1e9; for (const [id, p] of ps) { const d = Math.hypot(p.x / 32 - k.x, p.y / 32 - k.y); if (d < bd) { bd = d; best = [id, p]; } }
      if (!best) { k.tg = 0; continue; }
      const S = LICH.sk[k.k], stop = S.range * .8; k.tg = +best[0];
      if (bd > stop) { const mv = Math.min(bd - stop, S.spd * sec); k.x += (best[1].x / 32 - k.x) / bd * mv; k.y += (best[1].y / 32 - k.y) / bd * mv; }
      k.x = Math.max(1, Math.min(RAID.W - 1, k.x)); k.y = Math.max(10, Math.min(RAID.H - .6, k.y));
    }
  }

  // 시작 시각에 한 번 → 그 뒤 1초마다: 보스 체력 깎기 · 모두에게 상황 알림 · 끝나면 멈춤
  async alarm() {
    const R = await this.load(), t = now(); if (!R || R.done) return;
    if (t < R.start - 50) return this.ctx.storage.setAlarm(R.start);
    if (!R.max) {   // 시작: 보스 체력 = 참가자 초당 피해 합 × hpSec
      const list = Object.values(R.players);
      if (!list.length) { R.done = true; R.endAt = t; return this.keep(); }
      R.max = R.hp = Math.round(list.reduce((a, p) => a + p.dps, 0) * RAID.hpSec); R.last = t;
    }
    const sec = Math.min(3, (t - R.last) / 1000); R.last = t;
    if (R.boss === 'lich') this.lich(R, t, sec);
    if (R.boss === 'lich' && R.sk?.length && !Object.values(R.players).some(p => !p.dead)) R.sk = [];   // 2026-11-22 모두 쓰러지면 해골도 무너짐 (계속 회복하지 않게)
    if (R.boss === 'lich' && R.sk?.length) R.hp = Math.min(R.max, R.hp + R.max * LICH.heal * sec);   // 2026-11-22 해골이 살아 있으면 회복 (저절로 깎이는 것도 멈춤)
    else R.hp -= R.max / RAID.drain * sec;
    if (!R.rage && R.hp > 0 && R.hp <= R.max * RAID.rage.hp) R.rage = t;   // 2026-11-21 체력 30% 아래 → 광폭화 (한 번 켜지면 끝까지)
    this.aim(R, t);
    if (R.hp <= 0 || t >= R.start + RAID.max) { if (R.hp > 0) R.fail = 1; else R.hp = 0; R.done = true; R.endAt = t; R.sk = []; await this.keep(); this.all({ t: 'end', ...this.pub(R) }); return; }   // 2026-11-22 5분 안에 못 잡으면 실패
    this.tell(R, t);
    if ((t - R.start) % 10e3 < 1000) await this.keep();   // 10초마다 저장 (방이 잠깐 내려가도 이어지게)
    await this.ctx.storage.setAlarm(t + 1000);
  }
}
