// 💰 분수 도둑 사건 (2026-11-26, 사용자 지시서) — Durable Object 하나('main')가 모든 사건을 맡음
// 잭팟 당첨 → (60초) 훔치기 / 정직하게 살기 → 훔치면 (30초) 목격자 모집 → 5명 이상이면 체포(5분 감옥) / 아니면 도주(전액)
// 감옥: 범인은 언제든 목격자 매수(30% 나눔 · 바로 출소) 또는 공범 지목(목격자 1명 50% · 그 사람도 5분). 아무것도 안 하면 5분 뒤 전액
// 시간은 모두 서버 시각으로 저장 (오프라인·새로 고침으로 못 피함). 타이머는 alarm 하나. 골드는 D1 characters.gold에 바로 (ver + 1 → 그 사람 화면은 다음 요청 때 새 값)
import { DurableObject } from 'cloudflare:workers';
import { HEIST } from '../../assets/js/game-rules.js';
import { toRooms } from './town.js';

const now = () => Date.now();
const fmt = n => Math.round(n).toLocaleString();
class E extends Error { constructor(m) { super(m); this.st = 400; } }
const J = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
const hide = c => !c.adm && (c.ph === 'choose' || c.ph === 'recruit');   // 2026-11-26 관리자 감옥 보내기(adm)는 처음부터 이름 공개
const pub = c => ({ id: c.id, adm: c.adm ? 1 : 0, ph: c.ph, nick: hide(c) ? '' : c.nick, uid: hide(c) ? 0 : c.uid, look: c.ph === 'jail' || c.ph === 'done' ? c.look : null,
  amount: c.amount, end: c.ph === 'choose' ? c.chooseEnd : c.ph === 'recruit' ? c.recEnd : c.until || 0, until: c.until || 0, n: c.wit.length, need: HEIST.need,
  wit: c.ph === 'jail' || c.ph === 'done' ? c.wit.map(w => ({ id: w.id, nick: w.nick, look: w.look })) : [], acc: c.acc ? { id: c.acc.id, nick: c.acc.nick, look: c.acc.look, until: c.acc.until } : null,
  bribed: !!c.bribed, visit: c.visit || [], res: c.res || '' });

export class Heist extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.s = undefined; }
  async load() { if (this.s === undefined) this.s = (await this.ctx.storage.get('s')) || { seq: 0, cases: {} }; return this.s; }
  async save() { await this.ctx.storage.put('s', this.s); await this.plan(); }
  // 다음 타이머: 고르기 끝 · 모집 끝 · 범인 출소 · 공범 출소(정리용)
  async plan() {
    let nx = Infinity; for (const c of Object.values(this.s.cases)) {
      if (c.ph === 'choose') nx = Math.min(nx, c.chooseEnd); else if (c.ph === 'recruit') nx = Math.min(nx, c.recEnd); else if (c.ph === 'jail') nx = Math.min(nx, c.until);
      else if (c.acc && c.acc.until > now()) nx = Math.min(nx, c.acc.until); }
    if (nx < Infinity) await this.ctx.storage.setAlarm(Math.max(now() + 50, nx)); else await this.ctx.storage.deleteAlarm();
  }
  jailUntil(uid) { let u = 0; for (const c of Object.values(this.s.cases)) { if (c.ph === 'jail' && c.uid === uid) u = Math.max(u, c.until); if (c.acc?.id === uid) u = Math.max(u, c.acc.until); } return u; }
  busy() { return Object.values(this.s.cases).find(c => c.ph === 'choose' || c.ph === 'recruit'); }
  jailing() { const t = now(); return Object.values(this.s.cases).find(c => (c.ph === 'jail' && c.until > t) || (c.acc && !c.accOut && c.acc.until > t)); }   // 2026-11-26 사용자: 감옥은 하나만 · 감옥이 닫히기 전까지 분수 빌기 막음
  say(text) { return toRooms(this.env, { act: 'brag', text }).catch(() => {}); }
  tell(c, extra = {}) { return toRooms(this.env, { act: 'heist', h: { ...pub(c), ...extra } }).catch(() => {}); }
  log(uid, d) { return this.env.DB.prepare('INSERT INTO activity (user_id, kind, detail, at) VALUES (?, ?, ?, ?)').bind(uid, 'heist', String(d).slice(0, 300), now()).run().catch(() => {}); }
  pay(uid, g) { return g > 0 ? this.env.DB.prepare("UPDATE characters SET gold = gold + ?, life = CASE WHEN json_valid(life) THEN json_set(life, '$.cnt.jpHsG', COALESCE(json_extract(life, '$.cnt.jpHsG'), 0) + ?) ELSE life END, ver = ver + 1 WHERE user_id = ?").bind(Math.floor(g), Math.floor(g), uid) : null; }   // 2026-11-30 지시서 32: 회계 키 jpHsG
  jailSet(uid, until, id, role) {   // 감옥: life.jail = {until, case, role} + 사냥 끝냄
    return this.env.DB.prepare("UPDATE characters SET life = json_set(CASE WHEN json_valid(life) THEN life ELSE '{}' END, '$.jail', json(?)), hunt = '', ver = ver + 1 WHERE user_id = ?").bind(JSON.stringify({ until, case: id, role }), uid);
  }
  cnt(uid, k) {   // 2026-11-26 감옥 칭호용 기록: life.cnt[k] + 1 (그 사람 다음 요청 때 칭호를 받음)
    return this.env.DB.prepare(`UPDATE characters SET life = json_set(CASE WHEN json_valid(life) THEN life ELSE '{}' END, '$.cnt.${k}', COALESCE(json_extract(life, '$.cnt.${k}'), 0) + 1), ver = ver + 1 WHERE user_id = ?`).bind(uid);
  }
  cnts(list) { const st = list.filter(([u]) => u).map(([u, k]) => this.cnt(u, k)); return st.length ? this.env.DB.batch(st).catch(() => {}) : null; }
  // 2026-11-26 사용자: 역대 잭팟 당첨자 명단은 사건(감옥까지) 결과가 다 나온 뒤에 결과와 함께 (res: honest 정직 · escape 도주 · bribe 매수 · acc 공범 · solo 단독 노역)
  winRow(c, res) {
    if (c.adm || !c.win || c.winDone) return null; c.winDone = 1; const DB = this.env.DB;
    const A = c.amount, det = res === 'honest' ? { d: c.donate || 0 } : res === 'bribe' ? (() => { const n = c.wit.length || 1, p = Math.floor(A * HEIST.bribe / n); return { g: A - p * n, p, w: c.wit.map(w => w.nick) }; })() : res === 'acc' ? (() => { const ag = Math.floor(A * HEIST.acc); return { g: A - ag, a: c.acc?.nick || '', ag }; })() : { g: A };   // 2026-11-27 사용자: 정직 = 기부액 · 매수 = 챙긴 돈 + 매수한 목격자 · 공범 = 지목한 사람 + 챙긴 돈
    return DB.batch([DB.prepare('INSERT INTO fountain_win (user_id, nick, gold, at, wait, n, res, det) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(c.uid, c.nick, c.amount, c.win.at || c.at, c.win.wait || 0, c.win.n || 0, res, JSON.stringify(det)),
      DB.prepare('DELETE FROM fountain_win WHERE id NOT IN (SELECT id FROM fountain_win ORDER BY id DESC LIMIT 5)')]).catch(() => {});
  }
  jailOff(uid, id) {   // 이 사건으로 들어간 감옥만 풂 (다른 사건으로 더 오래 갇혀 있으면 그대로)
    return this.env.DB.prepare("UPDATE characters SET life = json_remove(life, '$.jail'), ver = ver + 1 WHERE user_id = ? AND json_valid(life) AND json_extract(life, '$.jail.case') = ?").bind(uid, id);
  }

  async fetch(req) {
    await this.load(); const u = new URL(req.url), b = req.method === 'POST' ? await req.json().catch(() => ({})) : {};
    // 서버가 다시 켜지면 타이머(alarm)가 사라질 수 있음 → 요청이 올 때 시간이 지난 단계가 있으면 바로 처리 (예전엔 끝난 사건이 '진행 중'으로 남았음)
    const t0 = now(); if (u.pathname !== '/close' && Object.values(this.s.cases).some(c => (c.ph === 'choose' && t0 >= c.chooseEnd) || (c.ph === 'recruit' && t0 >= c.recEnd) || (c.ph === 'jail' && t0 >= c.until) || (c.ph === 'done' && c.acc && !c.accOut && t0 >= c.acc.until))) await this.alarm();
    try {
      if (u.pathname === '/state') return J(this.state(Number(u.searchParams.get('uid')) || 0));
      if (u.pathname === '/open') return J(await this.open(b));
      if (u.pathname === '/admjail') return J(await this.admJail(b));
      if (u.pathname === '/choose') return J(await this.choose(b));
      if (u.pathname === '/witness') return J(await this.witness(b));
      if (u.pathname === '/bribe') return J(await this.bribe(b));
      if (u.pathname === '/acc') return J(await this.accuse(b));
      if (u.pathname === '/visit') return J(await this.visit(b));
      if (u.pathname === '/close') return J(await this.close());
      return J({ error: '없는 주소' }, 404);
    } catch (e) { return J({ error: e.message || '오류' }, e.st || 500); }
  }
  state(uid) {
    const t = now(), out = { now: t, jail: this.jailUntil(uid), jailOn: this.jailing() ? 1 : 0, jailEnd: Math.max(0, ...Object.values(this.s.cases).map(c => Math.max(c.ph === 'jail' ? c.until || 0 : 0, c.acc && !c.accOut ? c.acc.until || 0 : 0))), cases: [] }, a = this.busy();
    if (a) out.active = { id: a.id, ph: a.ph, end: a.ph === 'choose' ? a.chooseEnd : a.recEnd, n: a.wit.length, need: HEIST.need, mine: a.uid === uid, joined: a.wit.some(w => w.id === uid) };
    if (a?.uid === uid && a.ph === 'choose') out.choose = { id: a.id, amount: a.amount, end: a.chooseEnd };
    for (const c of Object.values(this.s.cases)) if ((c.ph === 'jail' || (c.acc && c.acc.until > t)) && (c.uid === uid || c.acc?.id === uid || c.wit.some(w => w.id === uid))) out.cases.push({ ...pub(c), me: c.uid === uid ? 'thief' : c.acc?.id === uid ? 'acc' : 'wit' });
    return out;
  }
  // 잭팟 → 사건 열기 (index.js /api/wish). 고르기·모집 중인 사건이 있으면 busy
  async open(b) {
    if (this.busy() || this.jailing()) return { busy: true };
    const id = 'h' + (++this.s.seq) + '-' + now().toString(36), t = now();
    const c = this.s.cases[id] = { id, uid: b.uid, nick: b.nick, look: b.look, amount: Math.max(0, Math.floor(b.amount)), pool0: Math.max(0, Math.floor(b.pool0 || 0)), win: b.win || null, ph: 'choose', at: t, chooseEnd: t + HEIST.choose * 1000, wit: [], visit: [] };
    await this.save(); this.log(b.uid, `잭팟 ${fmt(c.amount)} · 고르기 시작 (${id})`);
    return { id, amount: c.amount, end: c.chooseEnd };
  }
  // 2026-11-26 사용자: 관리자 '감옥 보내기' — 대상을 고르면 바로 목격자 모집 → 5명 이상이면 감옥 (돈 · 보상 없음, 매수 · 공범 없음)
  async admJail(b) {
    if (this.jailing()) throw new E('감옥이 진행 중입니다.');
    if (this.busy()) throw new E('지금 다른 사건이 진행 중이에요');
    if (this.jailUntil(b.uid) > now()) throw new E('이미 감옥에 있어요');
    const id = 'h' + (++this.s.seq) + '-' + now().toString(36), t = now();
    const c = this.s.cases[id] = { id, adm: 1, uid: b.uid, nick: b.nick, look: b.look, amount: 0, pool0: 0, ph: 'recruit', at: t, recEnd: t + HEIST.recruit * 1000, wit: [], visit: [] };
    await this.save(); this.log(b.uid, `관리자 감옥 보내기 시작 by ${b.by} (${id})`);
    await this.say(`🚨 ${c.nick}님을 감옥에 보내려 합니다! 목격자 ${HEIST.need}명이 모이면 감옥행!`); await this.tell(c);
    return { ok: true, id, end: c.recEnd };
  }
  async choose(b) {
    const c = this.s.cases[b.id]; if (!c || c.uid !== b.uid) throw new E('없는 사건이에요');
    if (c.ph !== 'choose') throw new E('이미 고른 사건이에요');
    if (b.steal) {
      c.ph = 'recruit'; c.recEnd = now() + HEIST.recruit * 1000; await this.save();
      this.log(c.uid, `훔치기 (${c.id})`);
      await this.say(`🚨 누군가 분수의 돈을 ${fmt(c.amount)}골드 훔쳤습니다! 목격자를 모집합니다. (${HEIST.need}명 이상이면 체포)`); await this.tell(c);
      return { ok: true, ph: 'recruit', end: c.recEnd };
    }
    return this.honest(c);
  }
  // 정직하게 살기: 지금 골드의 10% 기부 + 잭팟 원금은 분수로 돌아감 (60초 넘어도 이걸로)
  async honest(c, auto) {
    c.ph = 'done'; c.res = 'honest'; await this.save();
    const DB = this.env.DB, r = await DB.prepare('SELECT gold FROM characters WHERE user_id = ?').bind(c.uid).first(), d = Math.max(0, Math.floor((r?.gold || 0) * HEIST.honest));
    await DB.batch([DB.prepare("UPDATE characters SET gold = gold - ?, life = CASE WHEN json_valid(life) THEN json_set(life, '$.cnt.hsOutG', COALESCE(json_extract(life, '$.cnt.hsOutG'), 0) + ?) ELSE life END, ver = ver + 1 WHERE user_id = ? AND gold >= ?").bind(d, d, c.uid, d), DB.prepare('UPDATE fountain SET pool = pool + ? WHERE id = 1').bind(c.pool0 + d)]).catch(() => {});
    await this.cnts([[c.uid, 'hsHonest']]);
    c.donate = d; await this.winRow(c, 'honest'); await this.save(); this.log(c.uid, `정직하게 살기${auto ? ' (60초 자동)' : ''} · 기부 ${fmt(d)} (${c.id})`);
    await this.say(`😇 ${c.nick}님이 분수의 돈을 훔치려다가 정직하게 살기로 마음먹었습니다! 분수에 ${fmt(d)}골드를 얹었습니다.`); await this.tell(c, { donate: d, auto: !!auto });
    return { ok: true, ph: 'done', res: 'honest', donate: d };
  }
  async witness(b) {
    const c = this.s.cases[b.id]; if (!c || c.ph !== 'recruit') throw new E('목격자 모집이 끝났어요');
    if (c.uid === b.uid) throw new E('범인은 목격자가 될 수 없어요');
    if (this.jailUntil(b.uid) > now()) throw new E('감옥에 있는 동안은 목격할 수 없어요');
    if (!c.wit.some(w => w.id === b.uid)) { c.wit.push({ id: b.uid, nick: b.nick, look: b.look, at: now() }); await this.save(); await this.cnts([[b.uid, 'hsWit']]); await this.tell(c); }
    return { ok: true, n: c.wit.length };
  }
  // 모집 끝 → 체포 / 도주
  async resolve(c) {
    const n = c.wit.length;
    if (c.adm && n < HEIST.need) { c.ph = 'done'; c.res = 'escape'; await this.save(); this.log(c.uid, `감옥 보내기 실패 · 목격자 ${n}명 (${c.id})`); await this.say(`🍃 목격자가 ${n}명뿐이라 ${c.nick}님은 감옥에 가지 않았습니다!`); await this.tell(c, { escape: 1 }); return; }
    if (n >= HEIST.need) {
      c.ph = 'jail'; c.until = now() + HEIST.jail * 1000; c.res = 'jail'; await this.save();
      await this.jailSet(c.uid, c.until, c.id, 'thief').run().catch(() => {}); await this.cnts([[c.uid, 'hsJail'], ...c.wit.map(w => [w.id, 'hsCatch'])]); this.log(c.uid, `체포 · 목격자 ${n}명 (${c.id}) ${c.wit.map(w => w.nick).join(',')}`);
      if (c.adm) await this.say(`🚔 목격자 ${n}명이 모여 ${c.nick}님이 감옥에 갔습니다! ${HEIST.jail / 60}분 동안 돌을 캐야 합니다.`); else await this.say(`🚔 목격자 ${n}명이 모여 ${c.nick}님이 체포되었습니다! ${c.nick}님은 앞으로 ${HEIST.jail / 60}분 동안 감옥에서 돌을 캐야 합니다.`); await this.tell(c, { arrest: 1 });
    } else {
      c.ph = 'done'; c.res = 'escape'; await this.save();
      await this.pay(c.uid, c.amount)?.run().catch(() => {}); await this.cnts([[c.uid, 'hsEscape']]); await this.winRow(c, 'escape'); this.log(c.uid, `도주 성공 · 목격자 ${n}명 · +${fmt(c.amount)} (${c.id})`);
      await this.say(`🏃 ${c.nick}님이 목격자들의 눈을 피해 도주하는 데 성공했습니다! 분수에서 ${fmt(c.amount)}골드를 훔쳤습니다.`); await this.tell(c, { escape: 1 });
    }
  }
  // 범인 출소: 공범이 있으면 반반, 없으면 전액
  async release(c) {
    if (c.ph !== 'jail' || c.lock) return; c.lock = 1;
    try {
      c.ph = 'done'; const acc = c.acc ? Math.floor(c.amount * HEIST.acc) : 0, me = c.amount - acc; c.paidOut = 1; await this.save();
      const st = [this.pay(c.uid, me), c.acc && this.pay(c.acc.id, acc), this.jailOff(c.uid, c.id), !c.acc && this.cnt(c.uid, 'hsFull')].filter(Boolean); await this.env.DB.batch(st).catch(() => {});
      if (!c.acc) await this.winRow(c, 'solo');   // 공범이 있으면 공범까지 출소한 뒤에 (alarm의 accOut)
      this.log(c.uid, `출소 · +${fmt(me)}${c.acc ? ` · 공범 ${c.acc.nick} +${fmt(acc)}` : ''} (${c.id})`); if (c.acc) this.log(c.acc.id, `공범 몫 +${fmt(acc)} (${c.id})`);
      if (c.adm) await this.say(`🔓 ${c.nick}님이 형기를 마치고 출소했습니다!`); else await this.say(c.acc ? `🔓 ${c.nick}님이 형기를 마치고 출소했습니다! 공범 ${c.acc.nick}님과 ${fmt(me)} · ${fmt(acc)}골드를 나눠 가졌습니다.` : `🔓 ${c.nick}님이 모든 형기를 마치고 출소했습니다! 훔친 ${fmt(me)}골드를 무사히 챙겼습니다.`);
      await this.tell(c, { out: 1, got: me, accGot: acc });
    } finally { c.lock = 0; await this.save(); }
  }
  async bribe(b) {
    const c = this.s.cases[b.id]; if (!c || c.uid !== b.uid) throw new E('없는 사건이에요');
    if (c.ph !== 'jail' || c.acc || c.bribed || c.lock || c.adm) throw new E('지금은 매수할 수 없어요');
    c.lock = 1;
    try {
      const n = c.wit.length, per = Math.floor(c.amount * HEIST.bribe / n), me = c.amount - per * n;
      c.bribed = 1; c.ph = 'done'; c.res = 'bribe'; c.until = now(); await this.save();
      await this.env.DB.batch([this.pay(c.uid, me), ...c.wit.map(w => this.pay(w.id, per)), this.jailOff(c.uid, c.id), this.cnt(c.uid, 'hsBribe'), ...c.wit.map(w => this.cnt(w.id, 'hsPaid'))].filter(Boolean)).catch(() => {});
      await this.winRow(c, 'bribe');
      this.log(c.uid, `매수 · 목격자 ${n}명 × ${fmt(per)} · 본인 +${fmt(me)} (${c.id})`); for (const w of c.wit) this.log(w.id, `매수 받음 +${fmt(per)} (${c.id} ${c.nick})`);
      await this.say(`🤫 ${c.nick}님이 목격자들을 매수했습니다! 목격자 ${n}명이 총 ${fmt(per * n)}골드를 나누어 받았으며, ${c.nick}님은 즉시 풀려났습니다.`); await this.tell(c, { bribe: 1, per, got: me });
      return { ok: true, per, got: me };
    } finally { c.lock = 0; await this.save(); }
  }
  async accuse(b) {
    const c = this.s.cases[b.id]; if (!c || c.uid !== b.uid) throw new E('없는 사건이에요');
    if (c.ph !== 'jail' || c.acc || c.bribed || c.lock || c.adm) throw new E('지금은 공범을 지목할 수 없어요');
    if (now() >= c.until) throw new E('이미 형기가 끝났어요');
    const w = c.wit.find(x => x.id === Number(b.target)); if (!w) throw new E('이 사건의 목격자가 아니에요');
    c.lock = 1;
    try {
      const until = Math.max(this.jailUntil(w.id), now() + HEIST.jail * 1000);
      c.acc = { id: w.id, nick: w.nick, look: w.look, until, at: now() }; await this.save();
      await this.jailSet(w.id, until, c.id, 'acc').run().catch(() => {}); await this.cnts([[w.id, 'hsAcc']]);
      this.log(c.uid, `공범 지목: ${w.nick} (${c.id})`); this.log(w.id, `공범으로 지목됨 by ${c.nick} (${c.id})`);
      await this.say(`🚨 ${c.nick}님이 ${w.nick}님을 공범으로 지목했습니다! 두 사람은 훔친 골드를 절반씩 나누어 가지기로 했습니다. ${w.nick}님은 앞으로 ${HEIST.jail / 60}분 동안 감옥에서 돌을 캐야 합니다!`);
      await this.tell(c, { accNew: w.id });
      return { ok: true, acc: c.acc };
    } finally { c.lock = 0; await this.save(); }
  }
  async visit(b) {
    const c = this.s.cases[b.id]; if (!c) throw new E('없는 사건이에요');
    if (!c.wit.some(w => w.id === b.uid)) throw new E('이 사건의 목격자만 들어갈 수 있어요');
    const v = new Set(c.visit || []); if (b.on) v.add(b.uid); else v.delete(b.uid); c.visit = [...v]; await this.save(); await this.tell(c);
    return { ok: true };
  }
  // 사건 모두 닫기 (테스트 서버 · 관리자): 돈은 안 주고, 갇힌 사람은 풀고, 분수 원금은 되돌림
  async close() {
    const st = [], n = Object.keys(this.s.cases).length;
    for (const c of Object.values(this.s.cases)) {
      if (c.ph === 'choose' || c.ph === 'recruit') st.push(this.env.DB.prepare('UPDATE fountain SET pool = pool + ? WHERE id = 1').bind(c.pool0 || 0));
      if (c.ph === 'jail') st.push(this.jailOff(c.uid, c.id)); if (c.acc) st.push(this.jailOff(c.acc.id, c.id));
      await this.tell({ ...c, ph: 'done', res: 'closed' }, { closed: 1 });
    }
    if (st.length) await this.env.DB.batch(st).catch(() => {});
    this.s.cases = {}; await this.save(); return { ok: true, n };
  }
  async alarm() {
    await this.load(); const t = now();
    for (const c of Object.values(this.s.cases)) {
      try {
        if (c.ph === 'choose' && t >= c.chooseEnd) await this.honest(c, true);
        else if (c.ph === 'recruit' && t >= c.recEnd) await this.resolve(c);
        else if (c.ph === 'jail' && t >= c.until) await this.release(c);
        else if (c.ph === 'done' && c.acc && !c.accOut && t >= c.acc.until) { c.accOut = 1; await this.jailOff(c.acc.id, c.id).run().catch(() => {}); await this.winRow(c, 'acc'); await this.say(`🔓 ${c.acc.nick}님이 억울한 감옥 생활을 마치고 출소했습니다!`); await this.tell(c, { accOut: 1 }); }
      } catch {}
    }
    for (const [id, c] of Object.entries(this.s.cases)) if (c.ph === 'done' && (!c.acc || c.accOut) && t - (c.until || c.recEnd || c.chooseEnd || c.at) > HEIST.keepDone * 1000) delete this.s.cases[id];   // 끝난 사건은 30분 뒤 지움 (기록은 activity 표)
    await this.save();
  }
}
