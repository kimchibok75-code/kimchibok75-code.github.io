// 치복 온라인 실시간 방 (Cloudflare Durable Object). 마을 채널 하나 = 방 하나, 최대 50명
// - 위치는 "어디서 어디로 걷기 시작"만 주고받음 (길은 각자 화면이 똑같이 계산) → 메시지가 아주 적음
// - 채팅 규칙(기획서 8-1)은 여기서 검사. 금칙어 목록은 서버에만 있음
import { DurableObject } from 'cloudflare:workers';
import { cleanChat } from './chat.js';
import { CLAUDE_NPC, claudeCalled, claudeOn, claudeReply, claudeLog, clNear, clClose } from './claude-npc.js';   // 2026-11-25 🌱 클로드 NPC
import { maintGet, MAINT_MSG } from './maint.js';
import { botReply } from './bot-talk.js';
import { remember } from './bot-brain.js';
import { qOf } from './bot-mind.js';   // 2026-12-15 클로드AI가 먼저 건 말도 이어서 알아듣게
import { BOT_STYLE } from './bot-style.js';   // 2026-12-04 🤖 클로드AI 대화
import { devHide, T, MW, MH, FISH_BY, fishByName, CROP_BY, wolfPetOf, petLookOf, jobOfCls, JOBS } from '../../assets/js/game-rules.js';
import { SPOTS, gatherAreaInRoom } from '../../assets/js/game-map.js';
// 광장: 분수 가운데에서 이 거리 안 (치지직 채팅은 여기 있는 사람 말만 마을에 보임)
const FOUNT = SPOTS.find(s => s.id === 'fountain'), PLAZA = { x: (FOUNT.x + 1) * T, y: (FOUNT.y + 1) * T, r: 9 * T };
export const nearPlaza = (x, y) => Math.hypot(x - PLAZA.x, y - PLAZA.y) <= PLAZA.r;

export const MAX_CH = 3;              // 마을 채널 수 (채널마다 50명)
const MAX = 50, NEAR = 9 * T, DAY = 864e5;
const RATE = { cap: 20, per: 10 };     // 한 연결에서 1초에 6개(순간 12개)까지만. 넘으면 끊음 (도배·과부하 방지)
const CHAT_DAY = 1500;                // 한 사람이 하루에 보낼 수 있는 채팅 수 (DB 쓰기 한도 지키기)
const EMOTES = ['👋', '❤️', '😂', '🎉', '💤', '❓', '✨'];
const now = () => Date.now();
const left = ms => ms >= 3600e3 ? `${Math.floor(ms / 3600e3)}시간 ${Math.ceil(ms % 3600e3 / 60e3)}분` : ms >= 60e3 ? `${Math.ceil(ms / 60e3)}분` : `${Math.ceil(ms / 1000)}초`;
async function sha256(s) {   // index.js 와 같은 방식 (base64url)
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  return btoa(String.fromCharCode(...d)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// 다른 사람에게 보이는 겉모습
const badgeOfRow = r => { try { const b = JSON.parse(r.life || '{}').badge; return typeof b === 'string' ? b.slice(0, 24) : ''; } catch { return ''; } };
const tagcOfRow = r => { try { const v = JSON.parse(r.life || '{}').tagc; return typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : ''; } catch { return ''; } };
const petOfRow = r => { try { return petLookOf({ life: JSON.parse(r.life || '{}') }); } catch { return 0; } };   // 2026-12-11 펫샵 펫 + 이름 (다른 사람에게도)
const stfOfRow = r => { try { return !JOBS.strength?.dev && jobOfCls({ cls: r.cls, life: JSON.parse(r.life || '{}') }, 'staff') === 'strength' && r.cls === 'staff' ? 1 : 0; } catch { return 0; } };   // 2026-12-14 스트랭스: 지팡이 2배 (남에게도)
const yswOfRow = r => { try { return !JOBS.yeomra?.dev && r.cls === 'sword' && jobOfCls({ cls: r.cls, life: JSON.parse(r.life || '{}') }, 'sword') === 'yeomra' ? 1 : 0; } catch { return 0; } };   // 2026-12-14 염라 쌍검
const wolfOfRow = r => { try { return wolfPetOf({ cls: r.cls, life: JSON.parse(r.life || '{}') }); } catch { return 0; } };   // 2026-11-23 와일드헌터 동행 늑대 (0 = 없음)
const lskOfRow = r => { try { const L = JSON.parse(r.life || '{}'), H = JSON.parse(r.hats || '[]'), o = {}; for (const [p, id] of Object.entries(L.lsk || {})) if (typeof id === 'string' && H.includes(`lsk:${p}:${id}`)) o[p] = id.slice(0, 24); return o; } catch { return {}; } };   // 2026-11-25 생활 도구 스킨
const auraOfRow = r => { try { const v = JSON.parse(r.life || '{}').aura; return typeof v === 'string' ? v.slice(0, 24) : null; } catch { return null; } };   // 2026-11-22 세트 이펙트 (null = 예전 규칙: 입은 스킨 3개)
const accOfRow = r => { try { const v = JSON.parse(r.life || '{}').acc; return v && typeof v === 'object' ? { g: String(v.g || '').slice(0, 4), b: String(v.b || '').slice(0, 4), c: Number.isInteger(v.c) ? v.c : '' } : null; } catch { return null; } };   // 2026-11-26 악세사리
export const lookRow = r => devHide({ acc: accOfRow(r), lv: r.lv, lsk: lskOfRow(r), title: r.title, badge: badgeOfRow(r), tagc: tagcOfRow(r), aura: auraOfRow(r), wolf: wolfOfRow(r), stf: stfOfRow(r), ysw: yswOfRow(r), pet: petOfRow(r), intro: r.intro, face: r.face, body: r.body, eyes: r.eyes, hat: r.hat, hair: r.hair || 'none', hairC: r.hair_c, hatHair: r.hat_hair !== 0, suit: r.suit || '', wsk: JSON.parse(r.wsk || '{}'), cls: r.cls || 'sword', enh: JSON.parse(r.enh || '{}'), equip: (e => ('weapon' in e ? {} : e))(JSON.parse(r.equip || '{}')) });
// 모든 채널에 알리기 (관리자: 공지·내보내기·채팅 금지 등). skip = 지금 방(자기 자신은 부르지 않음)
// 2026-11-22 마지막 관리자 공지 = 채팅창 맨 아래 고정 (settings 'notice' = {text, at}, 빈 글이면 지움)
export async function saveNotice(DB, text) {
  if (text) await DB.prepare('INSERT INTO settings (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v').bind('notice', JSON.stringify({ text, at: Date.now() })).run();
  else await DB.prepare("DELETE FROM settings WHERE k = 'notice'").run();
}
export async function toRooms(env, body, skip) {
  await Promise.all(Array.from({ length: MAX_CH }, (_, i) => i + 1).filter(ch => ch !== skip).map(ch =>
    env.TOWN.get(env.TOWN.idFromName('town-' + ch)).fetch('https://town/admin', { method: 'POST', body: JSON.stringify(body) }).catch(() => {})));
}

// 2026-11-28 채팅 자랑 정보 검사: 정해진 칸 · 길이만 남김 (화면은 이 값으로 정보 창을 그림)
const bgS = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
const bgN = (v, lo, hi) => (Number.isFinite(+v) ? Math.max(lo, Math.min(hi, +v)) : lo);
function cleanBg(b) {
  if (!b || typeof b !== 'object') return null;
  if (b.k === 'eq') { const it = b.it || {}; return { k: 'eq', it: { slot: bgS(it.slot, 8), st: bgN(it.st, 1, 9) | 0, g: bgS(it.g, 10), nm: bgS(it.nm, 24), o: (Array.isArray(it.o) ? it.o : []).slice(0, 4).map(x => [bgS(x?.[0], 10), bgN(x?.[1], 0, 1e4)]) }, l: bgN(b.l, 0, 30) | 0 }; }
  if (b.k === 'fish') return { k: 'fish', id: bgS(b.id, 8), len: bgN(b.len, 0, 1e6), p: bgN(b.p, 0, 1e9) | 0 };
  if (b.k === 'crop') return { k: 'crop', id: bgS(b.id, 8), g: bgN(b.g, 0, 1e9), p: bgN(b.p, 0, 1e9) | 0 };
  if (b.k === 'it') { const ic = typeof b.ic === 'string' && /^[a-z0-9_:]{1,40}$/.test(b.ic) ? b.ic : ''; return { k: 'it', n: bgS(b.n, 24), v: bgN(b.v, 0, 1e15), d: bgS(b.d, 80), ...(ic ? { ic } : {}) }; }
  return null;
}
const RECENT_N = 50, RECENT_MS = 24 * 3600e3;   // 2026-11-29 최근 채팅 보관 (줄 · 시간)
export class Town extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));   // 연결 유지용 (방을 깨우지 않음)
    this.recent = [];   // 2026-11-21 최근 채팅: 다시 붙은 사람이 그 사이 놓친 채팅을 받음
    // 2026-11-29 사용자: 쉬었다 오면 채팅이 사라져 있음 → 방이 잠들면(hibernation) 메모리가 비어 사라졌음. 저장소에 두고 깨어날 때 다시 읽음. 50줄 · 3시간
    ctx.blockConcurrencyWhile(async () => { try { const r = await ctx.storage.get('recent'); if (Array.isArray(r)) this.recent = r; } catch {} try { this.bot = (await ctx.storage.get('bot')) || null; } catch {} });   // 2026-12-04 🤖 클로드AI (가짜 접속자)
    this.cache = new Map(); this.rate = new Map(); this.talk = new Map();   // 연결 정보 캐시 · 메시지 속도 · 사람별 채팅 기록 (다시 접속해도 이어짐)
  }
  info(ws) { let a = this.cache.get(ws); if (!a) { a = ws.deserializeAttachment() || {}; this.cache.set(ws, a); } return a; }
  save(ws, a) { this.cache.set(ws, a); ws.serializeAttachment(a); }
  // 로그인 안 한 채 10초 넘게 붙어 있는 연결은 끊음
  sweep() { const t = now(); for (const w of this.ctx.getWebSockets()) { const a = this.info(w); if (a.pending && t - (a.at || 0) > 10e3) { a.pending = false; a.gone = true; this.save(w, a); try { w.close(4401, 'auth'); } catch {} } } }
  async alarm() { this.sweep(); if (this.ctx.getWebSockets().some(w => this.info(w).pending)) await this.ctx.storage.setAlarm(now() + 15e3); }
  // 사람별 채팅 기록 (sent: 최근 10초, last: 최근 3개, cool: 쉬는 시간 끝, day/n: 오늘 보낸 수)
  talkOf(id) { let k = this.talk.get(id); if (!k) { k = { sent: [], last: [], cool: 0, day: '', n: 0 }; this.talk.set(id, k); if (this.talk.size > 500) this.talk.delete(this.talk.keys().next().value); } return k; }
  members(except) { return this.ctx.getWebSockets().filter(w => w !== except && this.info(w).id && !this.info(w).gone); }
  pub(a) { const privateArea = gatherAreaInRoom(a.room2); return { id: a.id, n: a.n, adm: a.adm, ...a.look, x: privateArea ? 0 : a.x, y: privateArea ? 0 : a.y, tx: privateArea ? 0 : a.tx, ty: privateArea ? 0 : a.ty, hunt: a.hunt, au: a.au || 0, sv: a.sv || 0, dn: a.dn || 0, sit: a.sit ?? -1, sp: a.sp ?? -1, room: a.room2 || 0 }; }
  send(ws, o) { try { ws.send(JSON.stringify(o)); } catch {} }
  all(o, except) { const s = JSON.stringify(o); for (const w of this.members(except)) try { w.send(s); } catch {} }
  // 2026-12-26 다른 맵 · 사냥터에 있는 동안에는 움직임(mv)을 안 받음 → 돌아오면 같은 방 사람들의 지금 자리를 한 번 알려 줌 (안 그러면 옛 자리에 서 있고 낚싯줄이 길게 늘어짐)
  sendPos(ws, a) { if (a.hunt || gatherAreaInRoom(a.room2)) return; const l = [...this.members(ws).map(w => this.info(w)), ...(this.bot ? [this.bot] : [])].filter(b => b.id !== a.id && !b.hunt && (b.room2 || 0) === (a.room2 || 0) && Number.isFinite(b.x) && Number.isFinite(b.y)).map(b => [b.id, Math.round(b.x), Math.round(b.y)]); if (l.length) this.send(ws, { t: 'pos', l }); }
  // 2026-11-20 움직임처럼 자주 오는 것은 같은 방(마을 0 · 치복동 -1 · 집)에 있고 사냥 중이 아닌 사람에게만
  room(o, except, r) { const s = JSON.stringify(o); for (const w of this.members(except)) { const b = this.info(w); if ((b.room2 || 0) !== (r || 0) || b.hunt) continue; try { w.send(s); } catch {} } }

  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === '/admin') return this.admin(await req.json());
    if (url.pathname === '/chzzk') return this.chzzk(await req.json());
    if (url.pathname === '/where') {   // 2026-11-20 치지직 연동 확인: 이 사람이 여기 있으면 지금 연동되는 자리인지
      const id = Number(url.searchParams.get('id')), w = this.members().find(w => this.info(w).id === id); if (!w) return Response.json(null);
      const a = this.info(w), x = a.tx ?? a.x, y = a.ty ?? a.y;
      return Response.json({ ch: a.room, n: a.n, near: Number.isFinite(x) && nearPlaza(x, y), hunt: !!a.hunt, room: a.room2 || 0, mute: a.mute > now(), limited: !!a.limited });
    }
    if (url.pathname === '/list') { const seen = new Set(), L = []; for (const w of this.members()) { const a = this.info(w); if (seen.has(a.id)) continue; seen.add(a.id); L.push({ id: a.id, n: a.n, lv: a.look?.lv || 0, adm: a.adm ? 1 : 0, hunt: a.hunt ? 1 : 0, room: a.room2 || 0 }); } if (this.bot && !seen.has(this.bot.id)) L.push({ id: this.bot.id, n: this.bot.n, lv: this.bot.look?.lv || 0, adm: 0, hunt: this.bot.hunt ? 1 : 0, room: this.bot.room2 || 0 });   /* 2026-12-04 🤖 클로드AI */ return Response.json(L); }   // 2026-12-03 사용자: 전체 접속자 목록
    if (url.pathname === '/count') { const L = this.members(); return new Response(L.length + ',' + L.filter(w => this.info(w).kind === 'mobile').length); }   /* 2026-12-08 '인원,휴대폰 인원' */   // 2026-11-25 동시 접속 기록 (크론이 5분마다)
    if (url.pathname === '/has') {   // 다른 채널에서 물어봄: 이 사람이 여기 접속해 있나? (어느 기기인지)
      const id = Number(url.searchParams.get('id')), w = this.members().find(w => this.info(w).id === id);
      return Response.json(w ? { dev: this.info(w).dev, kind: this.info(w).kind } : null);
    }
    const pair = new WebSocketPair(), [client, server] = Object.values(pair);
    this.sweep(); if (this.ctx.getWebSockets().length > MAX + 30) return new Response('busy', { status: 503 });
    this.ctx.acceptWebSocket(server);
    this.save(server, { pending: true, room: Math.min(MAX_CH, Math.max(1, Number(url.searchParams.get('ch')) | 0 || 1)), at: now() });   // 첫 메시지로 로그인 확인
    if (!(await this.ctx.storage.getAlarm())) await this.ctx.storage.setAlarm(now() + 15e3);
    return new Response(null, { status: 101, webSocket: client });
  }

  // 첫 메시지 {t:'auth', token}: 로그인 확인 → 방에 들어감
  async join(ws, a, token, m = {}) {
    const DB = this.env.DB;
    if (!/^[\w-]{20,}$/.test(String(token || ''))) return ws.close(4401, 'auth');
    const u = await DB.prepare('SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?').bind(await sha256(token), now()).first();
    if (!u || u.banned) { this.send(ws, { t: 'bye', why: u ? '이용이 정지된 계정이에요' : '로그인이 끝났어요' }); return ws.close(4401, 'auth'); }
    if (!u.is_admin) { const M = await maintGet(this.env); if (M.on) { this.send(ws, { t: 'maint', msg: M.msg || MAINT_MSG }); return ws.close(4003, 'maint'); } }   // 2026-11-20 점검 중: 관리자만
    const c = await DB.prepare('SELECT * FROM characters WHERE user_id = ?').bind(u.id).first();
    if (!c) return ws.close(4401, 'auth');
    const rep = await DB.prepare('SELECT COUNT(DISTINCT reporter_id) AS n FROM reports WHERE target_id = ? AND done = 0').bind(u.id).first();
    // 같은 사람이 이미 접속해 있으면: 같은 기기(새로고침 등)는 바로 바꿔 줌, 다른 기기는 먼저 물어봄 (take: "여기서 이어서 하기"를 누름)
    const dev = String(m.dev || '').slice(0, 40), kind = m.kind === 'mobile' ? 'mobile' : 'pc';
    const here = this.members(ws).map(w => this.info(w)).find(b => b.id === u.id), far = here ? null : await this.elsewhere(u.id, a.room), old = here || far;
    if (old && old.dev !== dev && !m.take) { this.send(ws, { t: 'busy', kind: old.kind || 'pc' }); return ws.close(4009, 'busy'); }
    if (far) await toRooms(this.env, { act: 'dup', id: u.id }, a.room);
    for (const w of this.members(ws)) { const b = this.info(w); if (b.id === u.id) { b.gone = true; b.dup = true; this.save(w, b); this.send(w, { t: 'dup' }); try { w.close(4002, 'dup'); } catch {} this.all({ t: 'leave', id: u.id }, w); } }
    const others = this.members(ws);
    if (others.length >= MAX) { this.send(ws, { t: 'full' }); return ws.close(4001, 'full'); }
    Object.assign(a, { pending: false, dev, kind, id: u.id, n: u.nick, adm: !!u.is_admin, joined: u.created_at, mute: u.mute_until || 0, limited: (rep?.n || 0) >= 3,
      look: lookRow(c), x: c.x, y: c.y, tx: c.x, ty: c.y, hunt: !!c.hunt, sit: -1, room2: 0, sent: [], last: [], cool: 0, lookAt: 0, emoAt: 0, houseAt: 0 });
    this.save(ws, a);
    this.ctx.waitUntil(this.env.CHZZK?.get(this.env.CHZZK.idFromName('main')).fetch('https://chzzk/nick').catch(() => {}));   // 2026-11-20 새로 들어온 사람도 치지직 채팅이 바로 이어지게 (닉네임 기억 비움)
    const ct = now(); this.recent = this.recent.filter(x => ct - x.at < RECENT_MS);
    if (this.pin === undefined) { try { const r = await this.env.DB.prepare("SELECT v FROM settings WHERE k = 'notice'").first(); this.pin = r ? JSON.parse(r.v) : null; } catch { this.pin = null; } }
    if (this.winter === undefined) { try { const r = await this.env.DB.prepare("SELECT v FROM settings WHERE k = 'winter'").first(); this.winter = !!(r && JSON.parse(r.v).on); } catch {} }   // 2026-12-22 ❄️ 겨울 테마
    if (this.npop === undefined) { try { const r = await this.env.DB.prepare("SELECT v FROM settings WHERE k = 'ntc_pop'").first(); this.npop = r ? JSON.parse(r.v) : null; } catch {} }   // 2026-12-26 공지사항 팝업 {id, at}
    this.send(ws, { t: 'hi', npop: this.npop?.at ? this.npop : undefined, winter: this.winter === undefined ? undefined : this.winter ? 1 : 0, id: a.id, ch: a.room, list: [...others.map(w => this.pub(this.info(w))), ...(this.bot ? [this.pub(this.bot)] : [])], chat: this.recent, pin: this.pin });
    this.all({ t: 'join', p: this.pub(a) }, ws);
    if (this.bot && !here && (this.bot.fr || []).includes(u.id)) this.ctx.waitUntil(this.env.BOT?.get(this.env.BOT.idFromName('main')).fetch('https://bot/arrive', { method: 'POST', body: JSON.stringify({ id: u.id, n: u.nick }) }).catch(() => {}));   // 2026-12-15 친한 사람이 마을에 오면 클로드AI가 먼저 인사 (ClaudeBot이 간격을 정함)
  }

  async webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > 600) return;
    let m; try { m = JSON.parse(msg); } catch { return; }
    const t0 = now(), r = this.rate.get(ws) || { tok: RATE.cap, at: t0 };
    r.tok = Math.min(RATE.cap, r.tok + (t0 - r.at) / 1000 * RATE.per); r.at = t0; r.tok -= 1; this.rate.set(ws, r);
    if (r.tok < 0) { try { ws.close(4008, 'too fast'); } catch {} return this.webSocketClose(ws); }
    const a = this.info(ws);
    if (a.pending) return m.t === 'auth' ? this.join(ws, a, m.token, m) : ws.close(4401, 'auth');
    if (!a.id || a.gone) return;
    if (m.t === 'rc') { const at = Number(m.at) || 0, ct = now(); if (t0 - (a.rcAt || 0) < 5000) return; a.rcAt = t0; this.save(ws, a); return this.send(ws, { t: 'rc', chat: this.recent.filter(x => x.at > at && ct - x.at < RECENT_MS) }); }   // 2026-11-29 화면으로 돌아오면 그 사이 채팅을 다시 받음
    if (gatherAreaInRoom(a.room2) && m.t !== 'room' && m.t !== 'say' && m.t !== 'hunt') return;
    const t = now(), num = (v, max) => Number.isFinite(v) && v >= 0 && v <= max;
    if (m.t === 'go') {   // 걷기 시작 (x,y → tx,ty). 순간 이동은 tx=x
      if (![m.x, m.tx].every(v => num(v, MW * T)) || ![m.y, m.ty].every(v => num(v, MH * T))) return;
      Object.assign(a, { x: m.x, y: m.y, tx: m.tx, ty: m.ty, sit: -1 }); this.save(ws, a);
      const st = m.st === 1 && num(m.v, 1000) ? { st: 1, v: Math.round(m.v) } : {};   // 방향 이동: 속도도 같이 (다른 화면이 미리 움직임)
      return this.all({ t: 'go', id: a.id, x: m.x, y: m.y, tx: m.tx, ty: m.ty, ...st }, ws);
    }
    if (m.t === 'sp') {   // 2026-11-28 사우나: 의자에 앉기 (0~99) · 목침에 눕기 (100~199) · -1 일어남. 같은 방에 이미 누가 있으면 거절
      const k = Number.isInteger(m.k) && m.k >= -1 && m.k < 200 ? m.k : -1; if ((a.room2 || 0) !== -4 && k >= 0) return;
      if (k >= 0 && this.members(ws).some(w => { const o = this.info(w); return o.id !== a.id && (o.room2 || 0) === -4 && o.sp === k; })) return ws.send(JSON.stringify({ t: 'sp', id: a.id, k: -1, busy: 1 }));
      a.sp = k; this.save(ws, a); return this.all({ t: 'sp', id: a.id, k }, ws);
    }
    if (m.t === 'sit') {   // 벤치에 앉기 (b = 벤치 번호 0~7, -1 = 일어남)
      const b = Number.isInteger(m.b) && m.b >= -1 && (m.b < 8 || m.b === 9) ? m.b : -1;   // 2026-12-02 9 = 바닥에 앉기
      if (b >= 0 && b < 8 && this.members(ws).some(w => { const o = this.info(w); return o.id !== a.id && o.sit === b; })) return;   // 이미 누가 앉아 있음
      a.sit = b; this.save(ws, a); return this.all({ t: 'sit', id: a.id, b }, ws);
    }
    // 집 안에 들어감 (r = 집 주인 id, 0 = 마을). 같은 방에 있는 사람끼리만 보임
    if (m.t === 'room') {
      if (!num(m.x, MW * T) || !num(m.y, MH * T)) return;
      const r = Number.isInteger(m.r) && m.r >= -8 && m.r < 1e9 ? m.r : 0;   /* -3 = 감옥 (2026-11-26) · -4 = 사우나 (2026-11-28) */ Object.assign(a, { room2: r, sit: -1, sp: -1, x: m.x | 0, y: m.y | 0, tx: m.x | 0, ty: m.y | 0 }); this.save(ws, a); this.sendPos(ws, a); const privateArea = gatherAreaInRoom(r); return this.all({ t: 'room', id: a.id, r, x: privateArea ? 0 : a.x, y: privateArea ? 0 : a.y }, ws);
    }
    if (m.t === 'dance') { const v = m.on === 2 ? 2 : m.on ? 1 : 0; if (a.dn === v || t - (a.dnAt || 0) < 300) return; a.dn = v; a.dnAt = t; this.save(ws, a); return this.all({ t: 'dance', id: a.id, on: v }, ws); }   // 2026-11-21 춤 (1 춤 · 2 브레이크 댄스, 움직이면 화면이 끔)
    if (m.t === 'sv') { const v = m.on ? 1 : 0; if (a.sv === v) return; a.sv = v; this.save(ws, a); return this.all({ t: 'sv', id: a.id, on: v }, ws); }   // 2026-11-24 화면 보호기 중 → 다른 화면이 그 사람을 근처에서 돌아다니며 일하는 것처럼 그림 (보여 주기만)
    if (m.t === 'au') { const v = m.on ? 1 : 0; if (a.au === v) return; a.au = v; this.save(ws, a); return this.all({ t: 'au', id: a.id, on: v }, ws); }   // 2026-11-20 자동 생활 중 말풍선
    if (m.t === 'hunt') { a.hunt = !!m.on; a.sit = -1; this.save(ws, a); this.sendPos(ws, a); return this.all({ t: 'hunt', id: a.id, on: a.hunt }, ws); }
    // 움직임 기록 (2026-11-18): p = [[보낸 쪽 시각 ms, x, y, 점프 높이, 건물 위 1/0], …] 최대 8개. 마지막 자리를 기억 (새로 들어온 사람용)
    if (m.t === 'mv') {
      if (!Array.isArray(m.p) || !m.p.length || m.p.length > 8) return;
      const p = [];
      for (const s of m.p) { if (!Array.isArray(s) || s.length !== 5 || !Number.isFinite(s[0]) || !num(s[1], MW * T) || !num(s[2], MH * T) || !num(s[3], 400)) return; p.push([Math.round(s[0]), Math.round(s[1]), Math.round(s[2]), Math.round(s[3]), s[4] ? Math.max(1, Math.min(400, Math.round(+s[4]) || 1)) : 0]); }
      if (t - (a.mvAt || 0) < 200) return;   // 2026-11-20 0.2초에 한 번까지
      const z = p[p.length - 1]; Object.assign(a, { x: z[1], y: z[2], tx: z[1], ty: z[2], sit: -1, mvAt: t });
      if (t - (a.mvSave || 0) > 5000) { a.mvSave = t; this.save(ws, a); } else this.cache.set(ws, a);   // 깨어날 때 쓸 저장은 5초에 한 번만
      if (a.hunt) return;
      return this.room({ t: 'mv', id: a.id, p }, ws, a.room2);
    }
    // 점프 (n: 1 점프 · 2 더블 점프) · Z 공격 (a = 바라보는 방향 각도). 보여 주기만
    if (m.t === 'jmp') { if ((m.n !== 1 && m.n !== 2) || t - (a.jmpAt || 0) < 120) return; a.jmpAt = t; a.sit = -1; this.save(ws, a); return this.all({ t: 'jmp', id: a.id, n: m.n }, ws); }
    if (m.t === 'tool') { const k = ['axe', 'pick', 'hoe'].includes(m.k) ? m.k : ''; if (a.tool === k && k) return; a.tool = k; return this.room({ t: 'tool', id: a.id, k }, ws, a.room2); }   // 2026-12-02 채집 도구 (다른 사람에게 도끼 · 곡괭이 · 호미 스킨이 보이게)
    if (m.t === 'atk') { if (!Number.isFinite(m.a) || Math.abs(m.a) > 4 || t - (a.atkAt || 0) < 280) return; a.atkAt = t; return this.room({ t: 'atk', id: a.id, a: m.a }, ws, a.room2); }
    if (m.t === 'emo') { if (!EMOTES.includes(m.e) || t - a.emoAt < 800) return; a.emoAt = t; this.save(ws, a); return this.all({ t: 'emo', id: a.id, e: m.e }, ws); }
    // 낚시 모습 (다른 사람 화면에 낚싯대·찌·자랑 보여 주기). s: 1 던짐(bx,by = 찌 자리, r = 낚싯대 단계) · 2 낚음(g,n,len) · 3 놓침 · 0 낚싯대 넣음
    // 자랑 글은 서버가 확인한 물고기 이름·길이만 (아무 글이나 못 보냄)
    if (m.t === 'crop') {   // 2026-11-20 수확한 작물 머리 위 자랑 → 다른 사람에게도
      if (t - (a.fishAt || 0) < 400) return; a.fishAt = t; this.save(ws, a);
      const d = typeof m.id === 'string' && Object.hasOwn(CROP_BY, m.id) ? CROP_BY[m.id] : null; if (!d || !num(m.g, 1e9)) return;
      return this.all({ t: 'crop', id: a.id, cid: d.id, i: d.i, n: d.n, grade: d.grade, g: Math.round(m.g), big: !!m.big }, ws);
    }
    if (m.t === 'fish') {
      if (t - (a.fishAt || 0) < 400) return; a.fishAt = t; this.save(ws, a);
      const o = { t: 'fish', id: a.id, s: [0, 1, 2, 3, 4].includes(m.s) ? m.s : 0 };   // 4 = 가방에서 꺼내 자랑하기 (2026-11-20)
      if (o.s === 1) { if (!num(m.bx, MW * T) || !num(m.by, MH * T)) return; Object.assign(o, { bx: Math.round(m.bx), by: Math.round(m.by), r: Number.isInteger(m.r) && m.r >= 0 && m.r <= 9 ? m.r : 0 }); }
      if (o.s === 2 || o.s === 4) { const d = (typeof m.id === 'string' && Object.hasOwn(FISH_BY, m.id) ? FISH_BY[m.id] : null) || fishByName(m.n, m.g); if (!d || !num(m.len, d.max + 1)) return; Object.assign(o, { g: d.grade, n: d.n, i: d.i, fid: d.id, len: Math.round(m.len * 10) / 10, big: !!m.big, sh: Number.isInteger(m.sh) && m.sh > 0 ? m.sh : 0 }); }
      return this.all(o, ws);
    }
    if (m.t === 'look') {   // 겉모습·레벨이 바뀜 → 저장된 값을 다시 읽어서 알림
      if (t - a.lookAt < 1500) { (this.lookQ ||= new WeakSet()).has(ws) || (this.lookQ.add(ws), setTimeout(() => { this.lookQ.delete(ws); this.webSocketMessage(ws, '{"t":"look"}').catch(() => {}); }, 1600 - (t - a.lookAt))); return; }   // 2026-12-09 제보(100레벨인데 채팅 Lv.99): 1.5초 안에 또 온 알림은 버리지 않고 조금 뒤에 다시 읽음
      a.lookAt = t;
      const c = await this.env.DB.prepare('SELECT * FROM characters WHERE user_id = ?').bind(a.id).first(); if (!c) return;
      const b = this.info(ws); b.look = lookRow(c); b.lookAt = t; this.save(ws, b);
      return this.all({ t: 'look', p: this.pub(b) }, ws);
    }
    if (m.t === 'say') return this.say(ws, a, m);
  }
  async webSocketClose(ws) {
    const a = this.info(ws); this.rate.delete(ws);
    if (a.id && !a.dup) this.all({ t: 'leave', id: a.id }, ws);
    a.gone = true; this.save(ws, a); this.cache.delete(ws);
    try { ws.close(); } catch {}
  }
  async webSocketError(ws) { return this.webSocketClose(ws); }

  // ───── 채팅 ─────
  async say(ws, a, m) {
    const t = now(), ch = 'all', no = why => this.send(ws, { t: 'nope', why });
    const raw = String(m.text || '');
    if (raw.startsWith('/') && a.adm) return this.command(ws, a, raw);
    if (a.mute > t) return no(`채팅 금지 중이에요 (남은 시간 ${left(a.mute - t)})`);
    const k = this.talkOf(a.id), day = new Date(t + 9 * 3600e3).toISOString().slice(0, 10);
    if (k.day !== day) { k.day = day; k.n = 0; }
    if (k.cool > t) return no(`잠깐 쉬어 가요. ${Math.ceil((k.cool - t) / 1000)}초 뒤에 다시 말할 수 있어요`);
    if (k.n >= CHAT_DAY) return no('오늘은 채팅을 너무 많이 했어요. 내일 다시 이야기해요');
    k.sent = k.sent.filter(x => t - x < 10e3);
    if (k.sent.length && t - k.sent[k.sent.length - 1] < 1000) return no('천천히 말해 주세요 (1초에 1번)');
    if (k.sent.length >= 5) { k.cool = t + 30e3; k.sent = []; return no('10초 안에 너무 많이 보냈어요. 30초 동안 채팅을 쉬어요 (도배 방지)'); }
    if (t - a.joined < 300e3) return no(`가입하고 5분이 지나면 채팅할 수 있어요 (남은 시간 ${left(300e3 - (t - a.joined))})`);
    if (a.limited) return no('신고가 여러 번 들어와서, 김치복님이 확인할 때까지 채팅을 할 수 없어요');
    const r = cleanChat(raw);
    if (!r.ok) return r.warn ? this.warn(ws, a, r.why) : r.why && no(r.why);
    if (k.last.length >= 2 && k.last.slice(-2).every(x => x === r.text)) return no('같은 말을 3번 연속 보낼 수 없어요');
    k.last = [...k.last, r.text].slice(-3); k.sent.push(t); k.n++;
    const bg = /^\[[^\]]+\] 보세요!$/.test(r.text) ? cleanBg(m.bg) : null;   // 2026-11-28 💬 채팅 자랑: 이름을 누르면 정보 창 (검사한 값만)
    const o = { t: 'say', id: a.id, n: a.n, lv: a.look?.lv || 0, adm: a.adm ? 1 : 0, text: r.text, ch, at: t, ...(clNear(a) ? { cn: 1 } : {}), ...(bg ? { bg } : {}) }; this.keep(o);   // cn = 클로드 근처에서 한 말 (2026-11-25)
    const out = JSON.stringify(o);
    for (const w of this.members()) {
      try { w.send(out); } catch {}
    }
    if (r.notes.length) this.send(ws, { t: 'note', notes: r.notes });
    if (this.bot) await this.botHear(a, r.text).catch(e => console.warn('botHear', e?.message || e));   /* 기다려야 함: 방이 잠들면 끊김 */   // 2026-12-04 🤖 클로드AI가 듣고 대답
    if (o.cn && (claudeCalled(r.text) || clClose(a))) this.ctx.waitUntil(this.claudeTry(a, r.text, claudeCalled(r.text)).catch(() => {}));   // 2026-11-25 사용자: 바로 옆(3칸)이면 부르지 않아도 대답   // 2026-11-25 '@클로드 …'로 부르면 (켜져 있을 때 가끔 대답)
    const DB = this.env.DB;
    await DB.prepare('INSERT INTO chat_log (user_id, nick, ch, text, at) VALUES (?, ?, ?, ?, ?)').bind(a.id, a.n, ch, r.text, t).run();
    if (Math.random() < .02)   // 채팅 기록은 30일 보관 (처리 안 된 신고 대상은 남겨 둠)
      await DB.prepare('DELETE FROM chat_log WHERE at < ? AND user_id NOT IN (SELECT target_id FROM reports WHERE done = 0)').bind(t - 30 * DAY).run();
  }
  // 아주 심한 말: 안 보내지고 경고. 7일 안 경고 3번 → 10분, 6번 → 1시간, 9번 → 24시간 채팅 금지
  async warn(ws, a, why) {
    const t = now(), DB = this.env.DB;
    await DB.prepare('INSERT INTO warnings (user_id, reason, at) VALUES (?, ?, ?)').bind(a.id, 'chat', t).run();
    const n = (await DB.prepare('SELECT COUNT(*) AS n FROM warnings WHERE user_id = ? AND at > ?').bind(a.id, t - 7 * DAY).first())?.n || 1;
    let extra = `경고 ${(n - 1) % 3 + 1}/3`;
    if (n % 3 === 0) {
      const min = n >= 9 ? 1440 : n >= 6 ? 60 : 10, b = this.info(ws); b.mute = t + min * 60e3; this.save(ws, b);
      await DB.prepare('UPDATE users SET mute_until = ? WHERE id = ?').bind(b.mute, a.id).run();
      extra = `경고 3번: ${left(min * 60e3)} 동안 채팅 금지`;
    }
    this.send(ws, { t: 'nope', why: `${why}. ${extra} (경고는 7일 지나면 하나씩 사라져요)`, warn: true });
  }
  // 관리자 채팅 명령어: /공지 내용 · /조용 닉네임 10분 · /내보내기 닉네임
  async command(ws, a, raw) {
    const [cmd, ...rest] = raw.slice(1).trim().split(/\s+/), sys = text => this.send(ws, { t: 'sys', text });
    if (cmd === '공지') {
      const text = raw.slice(raw.indexOf('공지') + 2).trim().slice(0, 100); if (!text) return sys('사용법: /공지 내용');
      await saveNotice(this.env.DB, text); await this.admin({ act: 'notice', text }); await toRooms(this.env, { act: 'notice', text }, a.room); return;
    }
    if (cmd === '조용' || cmd === '내보내기') {
      const u = rest[0] && await this.env.DB.prepare('SELECT id, nick FROM users WHERE nick_key = ?').bind(rest[0].toLowerCase()).first();
      if (!u) return sys(`닉네임을 찾을 수 없어요: ${rest[0] || '(없음)'}`);
      if (cmd === '내보내기') { await this.admin({ act: 'kick', id: u.id }); await toRooms(this.env, { act: 'kick', id: u.id }, a.room); return sys(`${u.nick}님을 내보냈어요 (다시 들어올 수는 있어요)`); }
      const mm = (rest[1] || '10분').match(/^(\d+)\s*(분|시간)?$/); if (!mm) return sys('사용법: /조용 닉네임 10분 (또는 1시간, 0분 = 풀기)');
      const until = +mm[1] ? now() + +mm[1] * (mm[2] === '시간' ? 3600e3 : 60e3) : 0;
      await this.env.DB.prepare('UPDATE users SET mute_until = ? WHERE id = ?').bind(until, u.id).run();
      await this.admin({ act: 'mute', id: u.id, until }); await toRooms(this.env, { act: 'mute', id: u.id, until }, a.room);
      return sys(until ? `${u.nick}님 채팅 금지 ${left(until - now())}` : `${u.nick}님 채팅 금지를 풀었어요`);
    }
    sys('관리자 명령어: /공지 내용 · /조용 닉네임 10분 · /내보내기 닉네임');
  }
  keep(o) { this.recent.push(o); if (this.recent.length > RECENT_N) this.recent.shift(); this.ctx.storage.put('recent', this.recent).catch(() => {}); }
  // 2026-11-25 🌱 클로드 NPC 대답 (claude-npc.js). 자주 안 함: 이 채널 20초에 한 번 · 같은 사람 60초에 한 번 · 하루 150번. 막히면 조용히 넘어감
  async claudeTry(a, text, called = true) {
    const t = Date.now();
    if (this.clOn === undefined || t - (this.clAt || 0) > 60e3) { this.clOn = await claudeOn(this.env); this.clAt = t; }
    if (!this.clOn) return;
    const C = this.cl ||= { last: 0, day: '', n: 0, users: new Map(), busy: false }, day = new Date(t + 9 * 3600e3).toISOString().slice(0, 10);
    if (C.day !== day) { C.day = day; C.n = 0; C.users.clear(); }
    const lv = a.look?.lv || 0;
    if (C.busy || t < (C.until || 0)) {   // 2026-11-25 사용자: 대답을 못 함 → 말풍선이 떠 있는 동안 온 질문은 버리지 않고 기다렸다가 대답 (가장 최근 것 하나, 부른 말이 먼저)
      const had = !!C.q; if (!C.q || called || !C.q.called) C.q = { a, text, called };
      if (had) return;
      for (let i = 0; i < 40 && (C.busy || Date.now() < (C.until || 0)); i++) await new Promise(res => setTimeout(res, Math.max(150, (C.until || 0) - Date.now() + 150)));
      const nx = C.q; C.q = null; if (nx) return this.claudeTry(nx.a, nx.text, nx.called);
      return;
    }
    if (t - C.last < CLAUDE_NPC.gap || t - (C.users.get(a.id) || 0) < CLAUDE_NPC.userGap || C.n >= CLAUDE_NPC.day) return called ? claudeLog(this.env, { uid: a.id, lv, q: text, kind: 'limit' }) : undefined;
    C.busy = true;
    try {
      const r = claudeReply(text, lv, called);   // 2026-11-25 미리 써 둔 대답 모음 + 규칙 기반 대화 데이터에서 고름 (비용 없음)
      if (called || r.text) await claudeLog(this.env, { uid: a.id, lv, q: text, a: r.text, topic: r.topic, kind: called ? r.kind : r.kind + '·near' });   // 옆에서 한 말은 대답했을 때만 기록   // 모든 질문 · 대답 기록 (개선용)
      if (!r.text) return;
      C.last = t; C.users.set(a.id, t); C.n++;
      await new Promise(res => setTimeout(res, CLAUDE_NPC.wait));   // 2026-11-25 사용자: 1초 뒤 대답
      C.until = Date.now() + CLAUDE_NPC.show;   // 말풍선이 사라질 때까지 다음 질문은 안 받음 (기록에는 limit)
      const reply = r.text, o = { t: 'say', id: CLAUDE_NPC.id, n: CLAUDE_NPC.name, lv: 0, ai: 1, ms: CLAUDE_NPC.show, text: reply, ch: 'all', at: Date.now() }; this.keep(o); this.all(o);
      await this.env.DB.prepare('INSERT INTO chat_log (user_id, nick, ch, text, at) VALUES (?, ?, ?, ?, ?)').bind(0, CLAUDE_NPC.name, 'all', reply, o.at).run().catch(() => {});
    } finally { C.busy = false; }
  }
  // 치지직 채팅: 닉네임이 완전히 같은 사람의 말을 이 채널 모두에게 보여 줌 (2026-11-21 어느 맵에 있든: 사냥·레이드·집 안·치복동도. 채팅 금지만 빼고)
  async chzzk(list) {
    if (!Array.isArray(list)) return new Response('bad', { status: 400 });
    const byNick = new Map(); for (const w of this.members()) { const a = this.info(w); if (a.n) byNick.set(a.n.trim().toLowerCase(), a); }   // 2026-11-20 대소문자·앞뒤 띄어쓰기는 같게 봄
    const nicks = Response.json({ nicks: [...byNick.keys()] });   // 2026-11-20 접속한 닉네임 목록을 돌려줌 → 치지직 쪽이 상관없는 채널은 건너뜀
    if (!byNick.size) return nicks;
    const t = now(), rows = [];
    for (const m of list.slice(0, 200)) {
      const a = byNick.get(String(m.n).trim().toLowerCase()); if (!a) continue;
      if (a.mute > t || a.limited) continue;
      const r = cleanChat(String(m.text || '')); if (!r.ok) continue;   // 금칙어·링크·개인정보 검사는 마을 채팅과 같음 (경고는 없음)
      const o = { t: 'say', id: a.id, n: a.n, lv: a.look?.lv || 0, adm: a.adm ? 1 : 0, text: r.text, ch: 'all', chz: 1, at: t }; this.keep(o); this.all(o);
      rows.push([a.id, a.n, r.text, a]);
    }
    if (rows.length) await this.env.DB.batch(rows.map(([id, n, text]) => this.env.DB.prepare("INSERT INTO chat_log (user_id, nick, ch, text, at) VALUES (?, ?, 'chzzk', ?, ?)").bind(id, n, text, t))).catch(() => {});
    if (this.bot && rows.length) await Promise.all(rows.map(([, , text, a]) => this.botHear(a, text, 1).catch(() => {})));   // 2026-12-04 사용자: 방송 중엔 치지직으로 말하는 사람이 반 → 클로드AI도 들음
    return nicks;
  }
  // 다른 채널에 같은 사람이 접속해 있는지 (있으면 {dev, kind})
  async elsewhere(id, skip) {
    for (let ch = 1; ch <= MAX_CH; ch++) {
      if (ch === skip) continue;
      try { const r = await this.env.TOWN.get(this.env.TOWN.idFromName('town-' + ch)).fetch('https://town/has?id=' + id); const j = await r.json(); if (j) return j; } catch {}
    }
    return null;
  }
  // 2026-12-04 🤖 클로드AI: 접속한 사람처럼 보이게 (set = 모습 · 자리 · 상태, go = 걸어감, say = 채팅). 방이 다시 켜져도 이어지게 저장
  botOp(b) {
    const B = this.bot, keep = () => this.ctx.storage.put('bot', this.bot).catch(() => {});
    if (b.op === 'set' && b.a?.id) {
      this.bot = { ...b.a }; keep(); const P = this.pub(this.bot);
      if (!B || B.id !== this.bot.id) return this.all({ t: 'join', p: P });
      if (JSON.stringify(B.look) !== JSON.stringify(this.bot.look)) this.all({ t: 'look', p: P });
      if (!!B.hunt !== !!this.bot.hunt) { if (!this.bot.hunt) this.all({ t: 'join', p: P }); this.all({ t: 'hunt', id: P.id, on: !!this.bot.hunt }); }
      if ((B.sv || 0) !== (this.bot.sv || 0)) this.all({ t: 'sv', id: P.id, on: this.bot.sv || 0 });
      if ((B.au || 0) !== (this.bot.au || 0)) this.all({ t: 'au', id: P.id, on: this.bot.au || 0 });
      if ((B.room2 || 0) !== (this.bot.room2 || 0)) this.all({ t: 'room', id: P.id, r: this.bot.room2 || 0, x: P.x, y: P.y });   // 2026-12-05 감옥 구경(방 -3)이 다른 사람 화면에 안 보이던 것
      return;
    }
    if (!B) return;
    if (b.op === 'go') { Object.assign(B, { x: b.x, y: b.y, tx: b.tx, ty: b.ty }); keep(); return this.all({ t: 'go', id: B.id, x: b.x, y: b.y, tx: b.tx, ty: b.ty }); }
    if (b.op === 'say') { B.sayAt = Date.now(); if (b.to) remember(b.to, b.k || 'poke', b.text, b.q ?? qOf(b.text));   /* 2026-12-15 클로드가 먼저 건 말 (그 사람 대답을 이어 받음) */ if (/됐어요|🎉|받았어요|보세요|전직|열었어요|낚았|베었어요|성공|잡았어요|클리어/.test(b.text || '')) B.bragAt = B.sayAt;   /* 2026-12-05 남한테 한 ㅊㅊ를 가로채던 것: 자랑한 뒤에만 */ const o = { t: 'say', id: B.id, n: B.n, lv: b.lv || B.look?.lv || 0, text: String(b.text || '').slice(0, 60), ch: 'all', at: Date.now() }; this.keep(o); return this.all(o); }
  }
  // 2026-12-04 사용자: 축하하면 'ㅇㅇ님 감사해요!', 뭐 하냐고 물으면 지금 하는 일. 이름(클로드)을 부르거나, 클로드AI가 방금(2분 안) 말한 뒤의 축하에만
  async botHear(a, text, chz) {   // 2026-12-04 🤖 클로드AI 대화 (bot-talk.js). 방이 잠들어도 되게 '방금 말했나'는 저장된 최근 채팅으로 봄
    const B = this.bot; if (!B || a.id === B.id) return;
    const t = Date.now(), last = Math.max(B.sayAt || 0, ...this.recent.filter(o => o.id === B.id).map(o => o.at || 0));
    const recent = t - last < 120e3, BOTD = this.env.BOT?.get(this.env.BOT.idFromName('main'));
    let cx = null; if (BOTD && (recent || /클로드|클롣|클드/.test(text))) {   // 2026-12-15 그 사람 상태 · 친밀도 (ClaudeBot이 3분 기억, 여기도 2분 기억)
      const M = this.botCx ||= new Map(), o = M.get(a.id);
      if (o && t - o.at < 120e3) cx = o.v;
      else { cx = await Promise.race([BOTD.fetch('https://bot/ctx?id=' + a.id).then(x => x.json()).catch(() => null), new Promise(f => setTimeout(() => f(null), 1500))]); if (cx) { M.set(a.id, { v: cx, at: t }); if (M.size > 200) M.delete(M.keys().next().value); } }
    }
    const r = botReply(text, { style: BOT_STYLE, n: a.n, lv: B.look?.lv || 1, doing: B.doing, st: B.st, chz: !!chz, recent, fresh: t - (B.bragAt || 0) < 40e3, me: cx?.me || null, fr: cx?.fr || null, pos: { x: a.x, y: a.y } }); if (!r) return;   // 2026-12-05 st = 골드 · 직업 (bot.js show), chz = 치지직 채팅
    const R = this.botRe ||= { at: 0, third: 0, who: new Map() };
    if (t - R.at < 8000 && R.wait >= (r.d ? 5 : 2)) return;   // 이름을 부른 말은 더 많이 기다려 줌   // 한꺼번에 많이 오면 두 개까지만 차례로
    const w = R.who.get(a.id) || {}; if (t - (w[r.k === 'congrats' ? 'c' : 'x'] || 0) < (r.k === 'congrats' ? 60e3 : r.d ? 3e3 : 12e3)) return;   // 같은 사람에게 너무 자주 X
    if (r.third) return;   /* 2026-12-17 사용자: 너무 시끄러움 → 남 얘기에 끼어들지 않음 · 이름을 안 부른 말엔 30%만 */
    if (!r.d && Math.random() < .7) return;   // 남 얘기에 끼어드는 건 가끔만
    w[r.k === 'congrats' ? 'c' : 'x'] = t; R.who.set(a.id, w);
    const at = Math.max(t + 1600 + Math.random() * 900, (R.at || 0) + 2500); R.at = at;   /* 사용자: 바로 대답하면 AI 같음 → 약 2초 뒤 */   // 방금 대답했으면 2.5초 뒤 차례로 (예전엔 3초 안 말은 버려서 '한 사람한테만 대답'처럼 보였음)
    if (at > t) { R.wait = (R.wait || 0) + 1; const d0 = Date.now(); await (globalThis.scheduler?.wait ? scheduler.wait(at - t) : new Promise(f => setTimeout(f, at - t))); console.log('botWait', Math.round(at - t), Date.now() - d0); R.wait--; }
    const sb = { act: 'bot', op: 'say', text: r.text, lv: B.look?.lv || 0 }; this.botOp(sb); await toRooms(this.env, sb, a.room);   /* 자기 방은 바로 (자기 자신을 fetch하면 안 감) */
    await this.env.DB.prepare('INSERT INTO chat_log (user_id, nick, ch, text, at) VALUES (?, ?, ?, ?, ?)').bind(B.id, B.n, 'all', r.text, Date.now()).run().catch(() => {});
    const ask = { dressme: 'dress', lookbad: 'dress', wit: 'wit', nowit: 'nowit', quiet: 'quiet', nowish: 'nowish' }[r.k]; if (ask) await BOTD?.fetch('https://bot/ask', { method: 'POST', body: JSON.stringify({ k: ask }) }).catch(() => {});
    if (r.ask) await BOTD?.fetch('https://bot/ask', { method: 'POST', body: JSON.stringify({ k: 'do', ...r.ask, who: a.n }) }).catch(() => {});   // 2026-12-15 '방어구 뽑아 · 워록해 · 이리 와'
    if (r.d || recent) { this.botCx?.delete(a.id); this.ctx.waitUntil(BOTD?.fetch('https://bot/talk', { method: 'POST', body: JSON.stringify({ id: a.id, n: a.n, text: String(text).slice(0, 60), k: r.k }) }).catch(() => {})); }   // 2026-12-15 친밀도 · 지난 주제   // 2026-12-05 '꾸며 봐 · 목격해 줘'는 진짜로
  }
  // 관리자 기능 (서버 안에서만 부름)
  async admin(b) {
    if (b.act === 'notice') { this.pin = b.text ? { text: b.text, at: Date.now() } : null; this.all({ t: 'notice', text: b.text }); }
    if (b.act === 'npop') { this.npop = b.at ? { id: b.id, at: b.at } : null; if (b.at) this.all({ t: 'npop', id: b.id, at: b.at }); }   // 2026-12-26 공지사항 팝업 켬/끔
    if (b.act === 'winter') { this.winter = !!b.on; this.all({ t: 'winter', on: b.on ? 1 : 0 }); }   // 2026-12-22 ❄️ 겨울 테마 켬/끔
    if (b.act === 'house') this.all({ t: 'house', h: b.h });   // 누가 집을 짓거나 옮김 → 그 집만 고쳐 그림
    if (b.act === 'event') this.all({ t: 'event', e: b.e });
    if (b.act === 'heist') this.all({ t: 'heist', h: b.h });   // 2026-11-26 분수 도둑 사건 알림
    if (b.act === 'brag') this.all({ t: 'brag', text: String(b.text || '').slice(0, 120) });   // 2026-11-25 9단계 신화 · 잭팟 채팅 알림
    if (b.act === 'claude') { this.clOn = !!b.on; this.clAt = Date.now(); this.all({ t: 'claude', on: !!b.on }); }   // 2026-11-25 클로드 NPC 켬/끔
    if (b.act === 'clsay') (b.texts || []).forEach((text, i) => { const o = { t: 'say', id: CLAUDE_NPC.id, n: CLAUDE_NPC.name, lv: 0, ai: 1, ms: CLAUDE_NPC.show, text, ch: 'all', at: Date.now() + i }; this.keep(o); this.all(o); });   // 2026-12-04 클로드 업데이트 인사
    if (b.act === 'bot') this.botOp(b);   // 2026-12-04 🤖 클로드AI
    if (b.act === 'legend') this.all({ t: 'legend', k: b.k, v: b.v });   // 2026-11-21 전광판: 새 전설 물고기·작물
    if (b.act === 'raid') this.all({ t: 'raid', start: b.start, from: b.from || 0 });
    if (b.act === 'jack') this.all({ t: 'jack', start: b.start, n: b.n, pool: b.pool });   // 2026-11-23 💰 잭팟 레이드 열림
    if (b.act === 'bingo') this.all({ t: 'bingo', start: b.start, pub: b.pub ? 1 : 0, by: b.by || '', from: b.from || 0 });   /* from = 바로 시작으로 바뀌기 전 시각 */   // 2026-12-12 pub = 미니 게임 센터에서 누가 엶
    if (b.act === 'battle') this.all({ t: 'battle' });   // 2026-11-29 ⚔️ 채팅 배틀이 켜지거나 꺼짐 → 사우나 화면이 상태를 다시 봄
    if (b.act === 'nrush') this.all({ t: 'nrush', start: b.start, pub: b.pub ? 1 : 0, by: b.by || '' });
    if (b.act === 'rps') this.all({ t: 'rps', start: b.start, pub: b.pub ? 1 : 0, by: b.by || '' });   // 2026-12-19 ✊ 역전! 가위바위보 모집
    if (b.act === 'maze') this.all({ t: 'maze', start: b.start, from: b.from || 0, pub: b.pub ? 1 : 0, by: b.by || '' });   // 2026-12-24 🌀 미로 모집 (관리자가 열면 모두에게, 예전엔 빠져 있어서 아무에게도 안 떴음)
    if (b.act === 'minicancel') this.all({ t: 'minicancel', g: b.g, start: b.start, n: b.n | 0, stop: b.stop ? 1 : 0 });   // 2026-12-12 5명이 안 돼 취소   // 2026-12-11 넘버 러시 모집
    if (b.act === 'jump') this.all({ t: 'jump', start: b.start, pub: b.pub ? 1 : 0, by: b.by || '' });   // 2026-11-24 관리자가 점프 레이스를 엶   // 2026-11-21 관리자가 빙고를 엶   // 관리자가 레이드를 엶   // 마을 사건·공동 건설 소식
    if (b.act === 'maint') for (const w of this.members()) {   // 2026-11-20 점검 시작: 관리자가 아닌 사람은 모두 내보냄
      const a = this.info(w); if (a.adm || a.gone) continue;
      a.gone = true; this.save(w, a); this.send(w, { t: 'maint', msg: b.msg || MAINT_MSG }); try { w.close(4003, 'maint'); } catch {} this.all({ t: 'leave', id: a.id }, w);
    }
    for (const w of this.members()) {
      const a = this.info(w); if (a.id !== b.id) continue;
      if (b.act === 'dup') { a.gone = true; a.dup = true; this.save(w, a); this.send(w, { t: 'dup' }); try { w.close(4002, 'dup'); } catch {} this.all({ t: 'leave', id: a.id }, w); }
      if (b.act === 'kick') { a.gone = true; this.save(w, a); this.send(w, { t: 'kick', why: b.why || '관리자가 마을에서 내보냈어요' }); try { w.close(4003, 'kick'); } catch {} this.all({ t: 'leave', id: a.id }, w); }
      if (b.act === 'mute') { a.mute = b.until; this.save(w, a); this.send(w, { t: 'sys', text: b.until > now() ? `관리자가 채팅을 막았어요 (남은 시간 ${left(b.until - now())})` : '채팅 금지가 풀렸어요' }); }
      if (b.act === 'hc') this.send(w, { t: 'hc' });   // 2026-12-26 사람 확인 요청
      if (b.act === 'letter') this.send(w, { t: 'letter', n: b.n | 0 });   // 2026-12-25 ✉️ 관리자 쪽지 도착
      if (b.act === 'limit') { a.limited = !!b.on; this.save(w, a); }
      if (b.act === 'nick') { a.n = b.n; this.save(w, a); this.all({ t: 'nick', id: a.id, n: b.n }); }   // 닉네임 바꿈
    }
    return new Response('ok');
  }
}
