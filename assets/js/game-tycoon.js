// ☕ 카페 타이쿤 화면 (2026-12-27 사용자, 관리자만). 카페 창 → 카페 타이쿤 탭에서 들어올 때만 불러옴 (game.html tycoonGo)
// 돈 · 손님 · 과제는 서버 계산(game-worker/src/tycoon.js)이 진짜이고, 화면은 같은 규칙(game-tycoon-rules.js)으로 미리 보여 줌. 걸어 다니는 손님 · 직원은 보여 주기용
// 배치 game-tycoon-map.js · 그림 game-tycoon-art.js · 단골 game-tycoon-guests.js · 비용 표 game-tycoon-table.js
import * as R from './game-tycoon-rules.js?v=__BUILD__';
import { TY_GUEST, TY_HEART, tyHeartLv } from './game-tycoon-guests.js?v=__BUILD__';
import { tyMap, tyGrid, tyField } from './game-tycoon-map.js?v=__BUILD__';
import { T, artLoad, drawFac, drawCounter, drawFloor, drawWall, drawAwning, drawStand, drawDeco, drawCat, drawParasol, drawGift, OUTDOOR } from './game-tycoon-art.js?v=__BUILD__';
import { drawMenu, menuUrl, menuFit, MENU_ICONS } from './game-tycoon-icons.js?v=__BUILD__';
import { FACES, BODIES, HAIRS_FREE, HAIR_COLORS } from './game-rules.js?v=__BUILD__';
const { TY_S, TY_K, TY_R, TY_RK, TY_MS, TY_P, TY_C, tyF } = R;
const $ = (s, r = root) => r?.querySelector(s), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.floor(Math.random() * a.length)], esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let root = null, host = null, cv, g, raf = 0, last = 0, W = 0, H = 0, DPR = 1, P = null, M = null, G = null, FC = new Map(), STATIC = null, SR = 1, phone = true;
const CL = { at: 0, pt: 0, x: 1 }, now = () => CL.at + (performance.now() - CL.pt) * CL.x;   // 서버 시각 (기기 시계는 안 씀)
const CAM = { x: 0, y: 0, z: 1, min: .5, max: 3, tx: null }, UI = { tab: 'fac', open: true, mode: 1, sig: '', hl: '', down: false, next: 0, pop: null };

// ───────── 열기 · 닫기 ─────────
export async function tyOpen(h) {
  if (root) return; host = h; css(); NET = netNew(h.api);
  root = document.createElement('div'); root.id = 'tyRoot';
  root.innerHTML = `<div class="ty-map"><canvas></canvas><div class="ty-load"><div class="ty-sign"><i></i><b>카페 타이쿤</b></div><span>가게 문을 여는 중…</span></div>
    <div class="ty-hud"><div class="ty-h1"><button type="button" class="ty-x" data-a="exit" aria-label="나가기">✕</button><div class="ty-ttl"></div><button type="button" class="ty-talk" data-a="chat" aria-label="마을 채팅">${navIcon('talk')}<em hidden></em></button><button type="button" class="ty-star" data-a="tab:grow"></button></div>
      <div class="ty-gold"><i class="ty-coin"></i><b></b><small></small><button type="button" class="ty-more" data-a="caps" aria-label="처리량 자세히"></button></div>${h.test ? '<button type="button" class="ty-dev" data-a="dev" aria-label="시험 도구">🧪</button>' : ''}<div class="ty-caps" hidden></div></div>
    <button type="button" class="ty-guest" data-a="guest" hidden></button><button type="button" class="ty-card" data-a="cards" hidden></button><button type="button" class="ty-rush" data-a="rush" hidden><i></i><b>🔥</b><small></small></button><div class="ty-banner" hidden></div><button type="button" class="ty-msgs" data-a="chat" aria-label="마을 채팅 열기" hidden></button></div>
    <div class="ty-dock"><button type="button" class="ty-goal" data-a="goal"></button><div class="ty-sheet"><div class="ty-shead"></div><div class="ty-list"></div></div>
      <nav class="ty-nav">${[['fac', '시설'], ['stf', '직원'], ['quest', '과제'], ['grow', '성장']].map(([k, n]) => `<button type="button" data-a="tab:${k}">${navIcon(k)}<b>${n}</b><em hidden></em></button>`).join('')}</nav></div>
    <div class="ty-chat" hidden><header><b>마을 채팅</b><button type="button" data-a="chat" aria-label="채팅 닫기">✕</button></header><ul></ul><form><input maxlength="60" enterkeyhint="send" autocomplete="off" placeholder="마을 사람들에게 말하기" aria-label="채팅 입력"><button type="submit">보내기</button></form></div><div class="ty-pop" hidden></div>`;
  document.body.append(root); cv = $('canvas'); g = cv.getContext('2d', { willReadFrequently: false });   // 매 장면 다시 그리는 화면이라 GPU로 (게임이 휴대폰 캔버스를 모두 CPU로 돌려 둠)
  root.addEventListener('click', onClick); root.addEventListener('pointerdown', holdDown, true); addEventListener('pointerup', upAny, true); addEventListener('pointercancel', upAny, true);
  cv.addEventListener('pointerdown', cDown); cv.addEventListener('pointermove', cMove); cv.addEventListener('pointerup', cUp); cv.addEventListener('pointercancel', cUp); cv.addEventListener('wheel', cWheel, { passive: false });
  addEventListener('resize', resize); addEventListener('keydown', onKey, true); document.addEventListener('visibilitychange', onVis); chatWire();
  const me = NET; try { await leftover(h.api); const [j] = await Promise.all([host.api('/api/tycoon'), artLoad(), decoLoad()]); if (NET !== me) return; adopt(j); enter(true); $('.ty-load')?.remove(); if (j.off && j.off.sec > 120 && j.off.gold >= 1) offPop(j.off); last = performance.now(); raf = requestAnimationFrame(loop); }
  catch (e) { if (NET !== me) return; host?.toast?.(e?.message || '카페 타이쿤을 열지 못했어요'); close(); }
}
function close() {
  if (!root) return; cancelAnimationFrame(raf); raf = 0; NET.live = false; if (NET.q.length || NET.sent) { flush(); OLDNET = NET; } NET = null; clearTimeout(UI.ct); chatOff();
  removeEventListener('pointerup', upAny, true); removeEventListener('pointercancel', upAny, true); removeEventListener('resize', resize); removeEventListener('keydown', onKey, true); document.removeEventListener('visibilitychange', onVis);
  root.remove(); root = null; P = M = G = STATIC = null; FC.clear(); PS.clear(); SIM.reset(); UI.pop = null; const h = host; host = null; h?.onExit?.();
}
export function survLeave() { if (root) close(); }   // 레이드 등이 시작되면 game.html이 부름 (진행은 서버에 있어서 그대로)
// 강화 단추를 꾹 누르면 계속 삼
const HOLD = { t: 0, n: 0, end: 0 };
function holdDown(e) {
  UI.down = true; clearTimeout(HOLD.t); HOLD.n = 0; const b = e.target.closest?.('[data-a^="buy:"]'), id = b?.closest('.ty-row')?.dataset.r; if (!id || b.classList.contains('no')) return;
  const step = () => { const q = $(`.ty-row[data-r="${id}"] [data-a="${b.dataset.a}"]`) || (UI.mode === 'max' ? null : $(`.ty-row[data-r="${id}"] [data-a^="buy:f"]`)); if (!UI.down || !q || q.classList.contains('no')) { UI.down = false; return; } HOLD.n++; act(q.dataset.a); HOLD.t = setTimeout(step, Math.max(55, 150 - HOLD.n * 6)); }; HOLD.t = setTimeout(step, 420);
}
const upAny = () => { UI.down = false; clearTimeout(HOLD.t); if (HOLD.n) HOLD.end = performance.now(); HOLD.n = 0; }, onVis = () => { if (!root || !P) return; flush(!document.hidden); };
const onKey = e => { if (!root) return; const typing = e.target === $('.ty-chat input'); if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (typing) { e.target.blur(); if (!CH.side) chatSet(false); } else if (UI.pop) popClose(); else if (CH.on && !CH.side) chatSet(false); else act('exit'); } else if (e.key === 'Enter' && !typing && !UI.pop && !document.activeElement?.matches?.('#tyRoot button:focus-visible')) { e.preventDefault(); e.stopPropagation(); chatSet(true); $('.ty-chat input').focus(); } else if (!/^F\d+$/.test(e.key)) e.stopPropagation(); };

// ───────── 서버와 맞추기 ───────── 누른 일은 화면에 먼저 보이고 0.6초 모아 보냄
// 한 번에 하나씩만 보내고, 답이 없으면 같은 번호 · 같은 내용으로 다시 (서버가 두 번 처리하지 않음). 창을 닫아도 남은 것은 끝까지 보냄
let NET = null, OLDNET = null;
const netNew = api => ({ api, q: [], sent: null, p: null, t: 0, beat: performance.now(), seq: 0, st: 0, t0: 0, live: true, fail: 0 });
const sleep = ms => new Promise(r => setTimeout(r, ms));
function adopt(j) { P = j.p; CL.at = j.at; CL.pt = performance.now(); CL.x = j.x || 1; const N = NET; N.beat = performance.now(); N.seq = P.seq || 0; N.st = P.st; N.t0 = P.t0; }
function op(o, snd) {
  if (!P) return false; if (NET.next) { host.toast('다음 매장으로 가는 중이에요'); return false; } const c0 = P.clr, m0 = o[0] === 'f' ? P.f[o[1]] : 0; R.tySettle(P, now());
  const e = R.tyOp(P, o, now()); if (e) { host.toast(e); host.sfx('error'); return false; }
  const lq = NET.q.at(-1); if (o[0] === 'f' && lq?.[0] === 'f' && lq[1] === o[1] && m0 > (lq[2] || 1)) NET.q[NET.q.length - 1] = ['f', o[1], (lq[2] || 1) + (o[2] || 1)]; else NET.q.push(o); if (snd) host.sfx(snd); clearTimeout(NET.t); NET.t = setTimeout(flush, NET.q.length > 40 ? 0 : 600);
  if (o[0] === 'f') { if (!m0) { FC.clear(); G = tyGrid(M, P); host.sfx('levelup'); } fxUp(o[1], m0, P.f[o[1]]); } if (o[0] === 's') SIM.staff(); if (o[0] === 'z') { FC.clear(); G = tyGrid(M, P); paintStatic(); }
  if (P.clr > c0) party();
  UI.next = 0; return true;
}
// 지난번에 닫을 때 못 보낸 것이 있으면 먼저 보내고 엶 (같은 번호라 두 번 처리되지 않음)
async function leftover(api) {
  const o = OLDNET; if (!o) return; if (o.p) await Promise.race([o.p, sleep(4000)]); o.dead = 1; let k = 0;
  while (o.sent || o.q.length) { o.sent ||= { seq: o.seq + 1, st: o.st, t0: o.t0, ops: o.q.splice(0, 60) }; try { const j = await api('/api/tycoon/act', o.sent, { ms: 15000 }); o.seq = j.p.seq || 0; o.sent = null; k = 0; } catch (e) { if (![400, 401, 403, 404, 413, 426].includes(e?.status | 0)) { if (++k > 4) throw e; await sleep(900); continue; } o.sent = null; o.q.length = 0; } }
  if (OLDNET === o) OLDNET = null;
}
function flush(beat) { if (!NET) return Promise.resolve(); clearTimeout(NET.t); return NET.p ||= pump(NET, beat === true); }
async function pump(N, beat) {
  await null;   // N.p가 먼저 들어간 뒤 시작
  try {
    while (N.q.length || N.sent || beat) {
      beat = false; const again = !!N.sent, body = N.sent ||= { seq: N.seq + 1, st: N.st, t0: N.t0, ops: N.q.splice(0, 60) }; let j;
      try { j = await N.api('/api/tycoon/act', body, { ms: 15000, keepalive: !N.live || document.hidden }); if (N.dead) return; }
      catch (e) {
        if (N.dead) return;
        const c = e?.status | 0; if ([400, 401, 403, 404, 413, 426].includes(c)) { N.sent = null; N.q.length = 0; if (N.live) { host.toast(c === 426 ? '게임이 새로 바뀌었어요. 다시 들어와 주세요' : e.message); close(); } return; }
        if (++N.fail > (N.live ? 1e9 : 5)) return; if (N.fail === 3 && N.live) host.toast('인터넷 연결을 확인하고 있어요'); await sleep(Math.min(8000, 1500 * N.fail)); if (N.dead) return; continue;
      }
      N.sent = null; N.fail = 0; if (!N.live) { N.seq = j.p.seq || 0; if (j.dup && !again) return; continue; }
      const rest = N.q; adopt(j); const slack = { v: R.tyStat(P).gpm / 60 * 3 }; N.q = []; if (j.dup && !again && body.ops.length) host.toast('다른 곳에서 진행한 내용으로 맞췄어요');
      if (j.bad) host.toast(j.bad); if (M && M.st !== P.st) enter();
      for (const o of rest) { R.tySettle(P, now()); if (!R.tyOp(P, o, now(), slack)) N.q.push(o); } G = tyGrid(M, P); FC.clear(); SIM.staff();
      if (j.off && j.off.sec > 600 && j.off.gold >= 1 && !UI.pop) offPop(j.off);
    }
  } finally { N.p = null; }
}
// 다음 매장: 보낼 것을 다 보낸 뒤 혼자 보냄 (그동안 다른 것은 못 누름)
async function nextStage() {
  if (NET.next) return; clearTimeout(UI.ct); popClose(); const N = NET; N.next = 1;
  try { while (N.live && (N.q.length || N.sent || N.p)) await flush(); if (!N.live || P.clr < P.st || P.st >= R.TY_N) return; N.q.push(['n']); await flush(); if (N.live && M.st === P.st) host.sfx('levelup'); } finally { N.next = 0; }
}

// ───────── 마을 채팅 ───────── 게임 안에서도 그대로 읽고 보냄 (글은 마을 채팅창 #chatLog 것, 보내기 · 규칙 검사도 마을과 같음)
// 휴대폰 · 낮은 화면: 💬 단추 + 새 글이 오면 위에 두 줄 잠깐 → 누르면 아래에서 채팅 판 · 큰 PC 화면: 왼쪽 아래에 늘 펼침 (✕로 접으면 기억)
const CH = { h: 0, on: false, side: false, last: null, n: 0, t: 0, at: 0 };
const chatLi = l => (l.s ? `<li class="s">${esc(l.t)}</li>` : `<li${l.m ? ' class="m"' : ''}><b>${esc(l.n)}</b> ${esc(l.t)}</li>`);
function chatWire() {
  Object.assign(CH, { on: false, side: false, last: host.chatLast(), n: 0, at: 0, seen: 0 }); const f = $('.ty-chat form'), inp = $('.ty-chat input');
  f.addEventListener('submit', e => { e.preventDefault(); const t = inp.value.trim(); if (!t) return CH.side ? inp.blur() : undefined; const why = host.chatSend(t); if (why) return host.toast(why); inp.value = ''; }); f.querySelector('button').addEventListener('mousedown', e => e.preventDefault()); f.querySelector('button').addEventListener('pointerdown', e => { if (document.activeElement === inp) e.preventDefault(); });   // 보내도 자판이 그대로 있게
  inp.addEventListener('focus', () => { root.style.height = root.offsetHeight + 'px'; chatPos(); }); inp.addEventListener('blur', () => { if (!root) return; root.style.height = ''; chatPos(); setTimeout(resize, 60); });   // 자판이 올라와도 게임 화면은 그대로 두고 채팅 판만 위로
  window.visualViewport?.addEventListener('resize', chatPos); window.visualViewport?.addEventListener('scroll', chatPos); CH.t = setInterval(chatTick, 400); chatSide();
}
function chatOff() { clearInterval(CH.t); document.documentElement.classList.remove('ty-kb', 'ty-pc'); window.visualViewport?.removeEventListener('resize', chatPos); window.visualViewport?.removeEventListener('scroll', chatPos); }
function chatPos() { if (!root) return; const c = $('.ty-chat'), v = window.visualViewport, up = document.activeElement === $('.ty-chat input') ? Math.max(0, root.offsetHeight - (v ? v.height + v.offsetTop : innerHeight)) : 0; c.style.bottom = up > 40 ? up + 'px' : ''; const kb = document.activeElement === $('.ty-chat input') && (up > 40 || innerHeight < root.offsetHeight - 40); c.style.maxHeight = up > 40 ? Math.max(150, (v?.height || innerHeight) - 8 - (CH.ah || 0)) + 'px' : ''; document.documentElement.classList.toggle('ty-kb', kb && phone); const u = $('.ty-chat ul'); if (up > 40) u.scrollTop = u.scrollHeight; }
function chatSide() { const on = !phone && innerHeight >= 600 && innerWidth >= 1100; if (on === CH.side && CH.seen) return; CH.seen = 1; CH.side = on; root.classList.toggle('side', on); let open = on; if (on) try { open = localStorage.getItem('cbt-tychat') !== '0'; } catch {} chatSet(open, true); }
function chatSet(on, quiet) {
  if (!root) return; CH.on = on; CH.n = 0; $('.ty-chat').hidden = !on; root.classList.toggle('talk', on); if (on) CH.h = $('.ty-chat').offsetHeight; if (M && !quiet) dock(); if (on) { chatList(true); $('.ty-msgs').hidden = true; } else $('.ty-chat input').blur(); chatDot(); if (quiet) return; host.sfx(on ? 'open' : 'close'); if (CH.side) try { localStorage.setItem('cbt-tychat', on ? '1' : '0'); } catch {}
}
const chatDot = () => { const e = $('.ty-talk em'); e.hidden = !CH.n; e.textContent = CH.n > 9 ? '9+' : CH.n; };
function chatList(end) { const u = $('.ty-chat ul'); end ||= u.scrollTop + u.clientHeight >= u.scrollHeight - 30; u.innerHTML = host.chatTail(60).map(chatLi).join('') || '<li class="s">아직 채팅이 없어요</li>'; if (end) u.scrollTop = u.scrollHeight; }
function chatTick() {
  if (!root) return; const sa = document.getElementById('svAlert'), ah = sa && !sa.hidden ? sa.offsetHeight + 6 : 0; if (ah !== CH.ah) { CH.ah = ah; root.style.setProperty('--al', ah + 'px'); chatPos(); } const l = host.chatLast(), b = $('.ty-msgs'); if (l !== CH.last) { const k = host.chatNew(CH.last); CH.last = l; if (CH.on) chatList(); else { CH.n += k; chatDot(); setH(b, `<ul>${host.chatTail(2).map(chatLi).join('')}</ul>`); b.hidden = false; CH.at = performance.now(); } }
  if (!b.hidden && performance.now() - CH.at > 9000) b.hidden = true;
}

// ───────── 매장 들어가기 ─────────
function enter(first) {
  M = tyMap(P.st); G = tyGrid(M, P); FC.clear(); SIM.reset(); resize(); fitCam(true); paintStatic(); SIM.staff(); SIM.fill(); UI.party = 0; UI.open = true; UI.tab = 'fac'; root.classList.remove('shut'); UI.sig = ''; UI.next = 0; UI.hl = '';
  if (!first || (P.st === 1 && !P.f.some(x => x))) banner(`<small>${P.st}번째 매장</small><b>${TY_S[P.st].n}</b>`, 2600);
}
function resize() {
  if (!root || document.activeElement === $('.ty-chat input')) return; const was = phone; phone = innerWidth < 900 && innerWidth < innerHeight * 1.15; root.classList.toggle('pc', !phone); document.documentElement.classList.toggle('ty-pc', !phone); if (!phone) $('.ty-caps').hidden = false; else if (!was) $('.ty-caps').hidden = !UI.caps; chatSide(); DPR = Math.min(phone ? 2 : 1.75, devicePixelRatio || 1);
  const b = $('.ty-map').getBoundingClientRect(); W = b.width; H = b.height; FIT.add(root); cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); if (M) fitCam();
}
// 보이는 자리: 휴대폰은 위 정보판 · 아래 판을 뺀 칸
const view = () => ({ x: 0, y: $('.ty-hud')?.offsetHeight || 0, w: W, h: Math.max(120, H - ($('.ty-hud')?.offsetHeight || 0) - (phone ? Math.max($('.ty-dock').offsetHeight, CH.on ? CH.h : 0) : CH.on && !CH.side ? CH.h : 0)) });
function fitCam(force) {
  const v = view(), zs = M.zones.filter((_, i) => i < P.z), x0 = Math.min(...zs.map(z => z.x)), x1 = Math.max(...zs.map(z => z.x + z.w)), y0 = Math.min(...zs.map(z => z.y)), y1 = Math.max(...zs.map(z => z.y + z.h));
  CAM.min = Math.min(v.w / (M.w * T + 24), v.h / (M.h * T + 90)); const base = Math.max(CAM.min, Math.min((v.w - (CH.side && CH.on ? 360 : 0)) / ((x1 - x0) * T + 14), Math.max(v.h / ((y1 - y0) * T + 70), [0, 1.18, 1.3, 1.25, 1.15, 1.1][P.st] || 1.02)));   // 사람이 너무 작아 보이지 않게
  CAM.max = Math.max(3, base * 1.6); if (force || CAM.user !== M.st) { CAM.z = clamp(base, CAM.min, CAM.max); CAM.x = (x0 + x1) / 2 * T; CAM.y = ((y1 - y0) * T * CAM.z > v.h ? M.zones[0].y + v.h / CAM.z / T / 2 - 1.9 : (y0 + y1) / 2 - .4) * T; if (force) CAM.user = 0; } camLimit();
}
function camLimit() { const v = view(), hw = v.w / 2 / CAM.z, hh = v.h / 2 / CAM.z, a = -10, b = M.w * T + 10, c = -62, d = M.h * T + 34; const gap = hw - (b - a) / 2, side = CH.side && CH.on ? 350 / CAM.z : 0; CAM.x = gap >= 0 ? (a + b) / 2 - clamp(side - gap, 0, gap) : clamp(CAM.x, a + hw, b - hw); CAM.y = hh * 2 >= d - c ? (c + d) / 2 : clamp(CAM.y, c + hh, d - hh); }
const toW = (sx, sy) => { const v = view(); return [(sx - v.w / 2) / CAM.z + CAM.x, (sy - v.y - v.h / 2) / CAM.z + CAM.y]; };

// ───────── 장식 그림 (마을 것) ─────────
const DI = {}; const decoLoad = () => Promise.all(['furn-planter', 'furn-lamp', 'furn-statue', 'furn-sofa', 'furn-bookcase', 'tree-4', 'tree-1', 'fountain', 'bench', 'lantern'].map(k => { if (DI[k]) return; const im = DI[k] = new Image(); im.src = `assets/img/town/${k}.webp?v=__BUILD__`; return im.decode().catch(() => { delete DI[k]; }); }));
const dArt = k => DI[k] || null;

// ───────── 바닥 · 벽 한 장 (구역이 열릴 때만 다시) ─────────
const PADT = 84, PADB = 60; let PADX = 26;
function paintStatic() {
  PADX = P.st === 1 ? 190 : P.st < 4 ? 120 : 40; const w = M.w * T + PADX * 2, h = M.h * T + PADT + PADB, cap = phone ? 5e6 : 9e6; SR = Math.min(2.6, Math.sqrt(cap / (w * h)), Math.max(1.2, CAM.z * DPR * 1.1)); STATIC ||= document.createElement('canvas'); STATIC.width = Math.round(w * SR); STATIC.height = Math.round(h * SR);
  const c = STATIC.getContext('2d'); c.scale(SR, SR); c.translate(PADX, PADT); c.fillStyle = '#8cc56a'; c.fillRect(-PADX, -PADT, w, h); drawFloor(c, 'grass', -1, -3, M.w + 2, 3); drawFloor(c, 'grass', -1, 0, 1, M.h + 2); drawFloor(c, 'grass', M.w, 0, 1, M.h + 2); drawFloor(c, 'street', -1, M.h, M.w + 2, 2);
  if (PADX > 40) { drawFloor(c, 'grass', -Math.ceil(PADX / T), -3, Math.ceil(PADX / T), M.h + 5); drawFloor(c, 'grass', M.w, -3, Math.ceil(PADX / T), M.h + 5); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const k = ['tree', 'bush', 'tree2', 'bush'][(i * 3 + (s > 0 ? 1 : 0)) % 4], x = s < 0 ? -34 - (i * 47 % Math.max(1, PADX - 60)) : M.w * T + 34 + (i * 61 % Math.max(1, PADX - 60)); c.save(); c.translate(x, i * 52 + 40); drawDeco(c, k, dArt); c.restore(); } }
  M.zones.forEach((z, i) => { if (i < P.z) return drawFloor(c, z.f, z.x, z.y, z.w, z.h); drawFloor(c, 'gray', z.x, z.y, z.w, z.h); c.fillStyle = 'rgba(70,62,54,.3)'; c.fillRect(z.x * T, z.y * T, z.w * T, z.h * T); if (P.st > 1) { c.save(); c.globalAlpha = i === P.z ? .42 : .24; M.fac.filter(f => f.z === i && f.t !== 'seat').sort((a, b) => a.y - b.y).forEach(f => { c.save(); c.translate(f.x * T, f.y * T); drawFac(c, f.k, f.W * T, 0); c.restore(); }); M.sets.filter(q => q.z === i).forEach(q => { c.save(); c.translate((q.x + 1.5) * T, (q.y + 1) * T - 3); drawFac(c, 'table', T, 0); c.restore(); }); c.restore(); }   // 열면 이렇게 돼요: 흐린 미리보기
    if (z.lane.includes(M.door[0])) { c.fillStyle = 'rgba(255,240,210,.3)'; c.fillRect(z.lane[0] * T, z.y * T, T * 2, z.h * T); } });
  const out = OUTDOOR.has(M.zones[0].f); if (!out) { c.strokeStyle = '#1d1410'; c.lineWidth = 5; const [a, b] = [M.door[0], M.exit[0] + 1], y1 = M.h * T; c.beginPath(); c.moveTo(a * T - 2, y1); c.lineTo(0, y1); c.lineTo(0, 0); c.moveTo(b * T + 2, y1); c.lineTo(M.w * T, y1); c.lineTo(M.w * T, 0); c.stroke(); c.fillStyle = '#c0573f'; c.beginPath(); c.roundRect(a * T + 6, y1 - 6, (b - a) * T - 12, 24, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(a * T + 10, y1 - 2, (b - a) * T - 20, 2); }
  [...M.wall].filter(q => q.y === 0).forEach(q => { const on = q.zi < P.z; c.save(); if (!on) c.globalAlpha = .45; if (P.st === 1) drawStand(c, 2, (q.y + 1) * T - 4, 6 * T - 4); else drawWall(c, q.f, q.x, q.y, q.w, q.gap, q.zi); c.restore(); });
  const X0 = -PADX, Y0 = -PADT, fade = (x, y, a, b, x2, y2) => { const q = c.createLinearGradient(x, y, x2, y2); q.addColorStop(0, '#8cc56a'); q.addColorStop(1, 'rgba(140,197,106,0)'); c.fillStyle = q; c.fillRect(Math.min(x, X0 + (x > 0 ? w - 30 : 0)), Math.min(y, Y0 + (y > 0 ? h - 24 : 0)), a, b); };   // 풀밭 끝은 바탕색으로 스르륵
  fade(X0, 0, 30, h, X0 + 30, 0); fade(X0 + w, 0, 30, h, X0 + w - 30, 0); fade(0, Y0, w, 30, 0, Y0 + 30); fade(0, Y0 + h, w, 24, 0, Y0 + h - 24);
}

// ───────── 그림 모음 (한 번 그려 두고 다시 씀) ─────────
const PS = new Map();
function spr(key, w, h, ax, ay, draw) { let s = PS.get(key); if (!s) { const k = clamp(CAM.z * DPR, 1.3, phone ? 3 : 3.2), c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const q = c.getContext('2d'); q.scale(k, k); q.translate(ax, ay); draw(q); s = { c, w, h, ax, ay }; PS.set(key, s); if (PS.size > 420) PS.delete(PS.keys().next().value); } return s; }
const put = (s, x, y, sc = 1, flip) => { if (flip) { g.save(); g.translate(x, y); g.scale(-1, 1); g.drawImage(s.c, -s.ax * sc, -s.ay * sc, s.w * sc, s.h * sc); g.restore(); } else g.drawImage(s.c, x - s.ax * sc, y - s.ay * sc, s.w * sc, s.h * sc); };
const tierOf = L => (L >= 200 ? 3 : L >= 50 ? 2 : L >= 10 ? 1 : 0);
const facSpr = (k, w, t) => spr(`f${k}${w.toFixed(1)}${t}`, w * T + 16, 98, w * T / 2 + 8, 92, q => drawFac(q, k, w * T, t));
// 사람: 고른 생김새를 자세 4개(서기 · 걷기 둘 · 앉기)로. 직원은 앞치마 · 모자
const LOOKS = Array.from({ length: 18 }, (_, i) => { const r = n => { const s = Math.sin(i * 91.7 + n * 37.3) * 9999; return s - Math.floor(s); }; const hs = HAIRS_FREE.filter(h => h.id !== 'none'); return { id: 'c' + i, face: FACES[Math.floor(r(1) * 5)], body: BODIES[i % BODIES.length], hair: hs[Math.floor(r(2) * hs.length)].id, hairC: HAIR_COLORS[Math.floor(r(3) * 10)], eyes: r(4) > .7 ? 'happy' : 'dot' }; });
const APRON = { bar: '#5b3a24', cook: '#ffffff', bake: '#f3d08a', cash: '#e5533c', serve: '#2f7f74', mgr: '#2b3345', me: '#e5533c', own: '#e5533c' };
function person(L, pose, role) {
  return spr(`p${L.id}${pose}${role || ''}`, 92, 112, 46, 100, q => {
    host.drawPerson(q, 0, 0, { ...L, dir: 1, moving: pose === 1 || pose === 2, sit: pose === 3 ? 0 : -1 }, pose === 1 ? Math.PI / 28 : pose === 2 ? Math.PI * 3 / 28 : 0);
    if (role) { const y = pose === 3 ? -12 : 0, c = APRON[role]; q.lineJoin = 'round'; q.fillStyle = c; q.strokeStyle = '#1d1410'; q.lineWidth = 1.6; q.beginPath(); q.moveTo(-6.5, y - 23); q.lineTo(6.5, y - 23); q.lineTo(9, y - 7); q.lineTo(-9, y - 7); q.closePath(); q.fill(); q.stroke(); q.fillStyle = 'rgba(0,0,0,.16)'; q.fillRect(-4, y - 15, 8, 5);
      if (role === 'cook' || role === 'bake') { q.fillStyle = '#fff'; q.beginPath(); q.translate(0, 3.5); const pf = () => { for (const [a, b] of [[-5, 66], [5, 66], [0, 69]]) { q.beginPath(); q.ellipse(a, y - b, 7, 6, 0, 0, Math.PI * 2); q.closePath(); q.lineWidth === 3.2 ? q.stroke() : q.fill(); } }; q.lineWidth = 3.2; pf(); q.lineWidth = 1.6; pf(); q.fillRect(-6, y - 68, 12, 7); q.beginPath(); q.roundRect(-9, y - 63, 18, 8, 2); q.stroke(); q.fill(); } }
  });
}

// ───────── 손님 · 직원 움직임 (보여 주기) ─────────
const SIM = {
  c: [], s: [], o: [], fx: [], tips: [], ops: [], spawn: 1, guest: null, seat: new Map(), use: new Map(), pop: new Map(), n: 0,
  reset() { this.ev = null; this.burst = 0; this.bt = 0; this.ru = null; this.cat = null; this.catT = 25 + Math.random() * 30; this.cb = null; this.c = []; this.s = []; this.o = []; this.fx = []; this.tips = []; this.ops = []; this.spawn = .6; this.guest = null; this.seat.clear(); this.use.clear(); this.pop.clear(); },
  staff() {   // 고용한 만큼 세움 (직원 없이 시작 = 내가 직접)
    const want = []; for (const r of TY_RK) for (let i = 0; i < (P.h[r] || 0); i++) want.push([r, i]); want.push([want.some(w => ['bar', 'cook', 'bake'].includes(w[0])) ? 'own' : 'me', 0]);   // 직원이 없으면 내가 만들고, 뽑고 나면 사장님으로 돌아다님
    for (const [r, i] of want) if (!this.s.some(q => q.r === r && q.i === i)) { const h = this.home(r, i); this.s.push({ r, i, L: r === 'me' || r === 'own' ? { ...host.me(), aura: '', id: 'me' } : { ...LOOKS[(i * 5 + TY_RK.indexOf(r) * 3 + 2) % LOOKS.length], id: r + i }, x: h[0], y: h[1], h, job: null, dir: 1, w: 0 }); }
    this.s = this.s.filter(q => want.some(([r, i]) => r === q.r && i === q.i));
  },
  home(r, i) {
    if (r === 'cash') { const t = M.fac.filter(f => TY_K[f.k].t === 'order' && f.z < P.z), q = t[i % t.length]; return q.stand; }
    if (r === 'mgr' || r === 'own') { const z = M.zones[i % P.z]; return [z.lane[1], Math.min(M.h - 1, z.y + z.h - 2)]; }
    const took = (x, y) => this.s.some(q => (q.r !== r || q.i !== i) && q.h[0] === x && q.h[1] === y);
    if (r === 'serve') { const H = M.zones.filter((z, k) => k < P.z && M.sets.some(s => s.z === k)), z = (H.length ? H : M.zones.slice(0, P.z))[i % (H.length || P.z)]; for (let d = 0; d < z.h * 2; d++) { const x = z.lane[(d + i) % 2], y = Math.min(M.h - 2, z.y + 1 + (d * 2 + (d % 2)) % Math.max(1, z.h - 1)); if (!took(x, y)) return [x, y]; } return [z.lane[0], z.y + 2]; }
    const role = { bar: 'bar', cook: 'cook', bake: 'bake' }[r], f = M.fac.filter(q => q.z < P.z && TY_K[q.k].t === 'make' && (!role || TY_K[q.k].r === role)), a = f.length ? f : M.fac.filter(q => q.z < P.z && TY_K[q.k].t === 'make'); const b = a[i % a.length]?.stand || [1, 2]; for (const d of [0, 1, -1, 2, -2, 3, -3]) { const x = b[0] + d; if (x >= 0 && x < M.w && !G[b[1] * M.w + x] && !took(x, b[1])) return [x, b[1]]; } return b;
  },
};
function go(p, tx, ty, sp, dt) {   // 한 걸음. 다 왔으면 true
  const cx = clamp(Math.round(p.x), 0, M.w - 1), cy = clamp(Math.round(p.y), 0, M.h - 1); let gx = tx, gy = ty;
  if (cx !== tx || cy !== ty) { const key = ty * M.w + tx; let F = FC.get(key); if (!F) { if (FC.size > 260) FC.clear(); FC.set(key, F = tyField(M, G, tx, ty)); } let b = F[cy * M.w + cx], bx = cx, by = cy; if (b === 65535) b = 1e6; const o = (p.id || 0) & 1; for (const [a, c] of o ? [[0, 1], [0, -1], [1, 0], [-1, 0]] : [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = cx + a, y = cy + c; if (x < 0 || y < 0 || x >= M.w || y >= M.h) continue; const v = F[y * M.w + x]; if (v < b) { b = v; bx = x; by = y; } } if (bx === cx && by === cy) { p.x = tx; p.y = ty; return true; } gx = bx; gy = by; }
  const dx = gx - p.x, dy = gy - p.y, d = Math.hypot(dx, dy), st = sp * dt; if (Math.abs(dx) > .05) p.dir = dx > 0 ? 1 : -1; p.w += dt; p.mv = 1;
  if (d <= st) { p.x = gx; p.y = gy; if (gx === tx && gy === ty) { p.mv = 0; return true; } } else { p.x += dx / d * st; p.y += dy / d * st; } return false;
}
const stat = () => R.tyStat(P), rushOn = () => now() < (P.ru || 0);
function openFac(t) { return M.fac.filter(f => f.t === t && f.z < P.z && P.f[f.i] > 0); }
function simStep(dt) {
  // 화면 손님은 실제 계산보다 넉넉히 (자리 절반쯤은 늘 차 있게). 손님 하나가 내는 돈 표시는 그만큼 나눠서 1분 매출과 맞음
  const s = SIM.st = stat(), rush = rushOn(), S = M.sets.flatMap(x => (x.z < P.z && P.f[x.slot] >= x.no * 3 && P.f[x.slot] > 0 ? [0, 2].map(d => ({ x: x.x + d, y: x.y, k: x.x + d + ',' + x.y, sit: d ? -1 : 1 })) : [])), rate = s.n > 0 ? Math.min(4.2, Math.max(s.n / 60 * 1.35, S.length * .5 / 12)) * (rush ? 2 : 1) : 0, sp = rush ? 1.7 : 1, maxC = phone ? 48 : 76;
  SIM.cv = rate ? s.gpm / 60 * (rush ? 3 : 1) / rate : 0;
  // 줄 서는 곳: 설치한 계산대 · 키오스크 (없으면 첫 계산대 자리)
  const O = M.ops.filter(o => o.z < P.z && (P.f[o.slot] > 0 || o === M.ops[0])); for (const o of O) o.l ||= [];
  SIM.spawn -= dt * Math.max(rate, .001); if (SIM.spawn <= 0 && rate > 0) { SIM.spawn += .75 + Math.random() * .5; if (SIM.spawn < -1) SIM.spawn = 0; if (SIM.c.length < maxC) { const o = O.reduce((a, b) => (b.l.length < a.l.length ? b : a)); if (o.l.length < o.q.length) { const c = { id: ++SIM.n, L: pick(LOOKS), x: M.door[0], y: M.h + .4, st: 'q', o, t: 0, w: 0, dir: 1, v: 2.5 + Math.random() * .6 }; o.l.push(c); SIM.c.push(c); } } }
  const make = openFac('make'), svc = clamp(.6 / Math.max(.02, rate) * O.length, .2, 1.4);
  const order = c => { c.t = 0; const f = make[Math.floor(Math.random() * make.length)]; c.f = f; c.icon = TY_K[f.k].i; const free = S.filter(x => !SIM.seat.has(x.k)); if (free.length && Math.random() < .94) { c.seat = pick(free); SIM.seat.set(c.seat.k, c); } else { const A = M.pick.filter(x => x.z < P.z), E = A.filter(a => !SIM.c.some(q => q.at === a && q.st !== 'out')); c.at = pick(E.length ? E : A); } c.st = 'wait'; SIM.o.push({ c, f, st: 0, t: 0 }); };
  if (SIM.burst > 0 && make.length && (SIM.bt -= dt) <= 0) { SIM.bt = .17; SIM.burst--; if (SIM.c.length < maxC + 12) { const c = { id: ++SIM.n, L: pick(LOOKS), x: SIM.burst % 2 ? M.door[0] : M.exit[0], y: M.h + .5, t: 0, w: 0, dir: 1, v: 3 + Math.random() }; SIM.c.push(c); order(c); } }   // 러시: 우르르
  for (const o of O) for (let i = 0; i < o.l.length; i++) { const c = o.l[i], q = o.q[Math.min(i, o.q.length - 1)], at = go(c, q[0], q[1], c.v * sp, dt); if (i === 0 && at && make.length) { c.t += dt; if (c.t > svc) { o.l.shift(); i--; order(c); } } }
  for (const c of [...SIM.c]) {
    if (c.st === 'wait') { const q = c.seat || c.at; if (go(c, q.x, q.y, c.v * sp, dt)) { c.here = 1; if (c.seat) c.dir = c.seat.sit; } }
    else if (c.st === 'eat') { c.t -= dt * (rush ? 1.4 : 1); if (c.t <= 0) { if (c.seat) SIM.seat.delete(c.seat.k); if (!SIM.cat && R.tyTips(P, now()) - SIM.tips.length >= 1 && SIM.tips.length < 8 && Math.random() < .6) SIM.tips.push({ x: c.x + (c.seat ? c.dir * .8 : 0), y: c.y + .3, t: 0 }); c.st = 'out'; } }
    else if (c.st === 'out') { if (c.y >= M.h - 1 && Math.abs(c.x - M.exit[0]) < .1) { c.y += dt * 2.6; c.mv = 1; c.w += dt; if (c.y > M.h + 1.2) SIM.c.splice(SIM.c.indexOf(c), 1); } else go(c, M.exit[0], M.exit[1], c.v * 1.15 * sp, dt); }
  }
  // 직원 일: 0 만들기 대기 → 1 만드는 중 → 2 나르기 대기 → 3 나르는 중
  const done = o => { SIM.o.splice(SIM.o.indexOf(o), 1); const c = o.c; if (o.who) o.who.job = null; c.icon = null; c.eat = TY_K[o.f.k].i; c.st = 'eat'; c.t = c.seat ? 8 + Math.random() * 7 : 1.5 + Math.random() * 3; fxCoin(c.x, c.y, SIM.cv); };
  for (const o of [...SIM.o]) { o.t += dt; if (o.t > 16 && o.c.here) done(o); }
  const makers = SIM.s.filter(q => ['bar', 'cook', 'bake', 'me'].includes(q.r)), serve = SIM.s.some(q => q.r === 'serve');
  for (const q of SIM.s) {
    q.mv = 0; const v = (q.r === 'mgr' || q.r === 'own' ? 1.6 : 3.3) * sp * (1 + .1 * (P.t[q.r] || 0) / TY_S[P.st].tr * 3);
    if (!q.job) {
      if (makers.includes(q)) { const mine = o => o.st === 0 && !SIM.use.has(o.f.i), o = SIM.o.find(o => mine(o) && TY_K[o.f.k].r === q.r) || SIM.o.find(o => mine(o) && (q.r === 'me' || o.t > 1.2)); if (o) { o.st = 1; o.who = q; q.job = o; q.k = 0; SIM.use.set(o.f.i, q); } }
      if (!q.job && (q.r === 'serve' || (!serve && makers.includes(q)))) { const o = SIM.o.find(o => o.st === 2 && o.c.here); if (o) { o.st = 3; o.who = q; q.job = o; q.k = 0; } }
    }
    const o = q.job;
    if (!o) { if (q.r === 'mgr' || q.r === 'own') { if (go(q, q.h[0], q.h[1], v, dt) && (q.wt = (q.wt || 0) - dt) <= 0) { q.wt = 2 + Math.random() * 4; const z = M.zones[Math.floor(Math.random() * P.z)]; q.h = [pick(z.lane), z.y + 2 + Math.floor(Math.random() * (z.h - 3))]; } } else if (go(q, q.h[0], q.h[1], v, dt)) q.dir = q.r === 'cash' ? q.dir : 1; continue; }
    if (o.st === 1) { if (q.k > 0 || go(q, ...o.f.stand, v, dt)) { q.k += dt / (1.1 / sp); q.up = 1; SIM.busy(o.f.i, q.k); if (q.k >= 1) { q.up = 0; SIM.use.delete(o.f.i); o.t = Math.min(o.t, 6); q.job = null; o.who = null; o.st = 2; if (!serve && o.c.here) { o.st = 3; o.who = q; q.job = o; q.carry = 1; q.k = 1; } } } }
    else if (o.st === 3) { if (!q.carry) { if (go(q, ...o.f.stand, v, dt)) q.carry = 1; } else { const c = o.c, tx = Math.round(c.x), ty = Math.round(c.y); if (Math.abs(q.x - tx) + Math.abs(q.y - ty) <= 1.35 || go(q, tx, ty, v, dt)) { q.carry = 0; done(o); } } }
  }
  for (const f of SIM.fx) f.t += dt; SIM.fx = SIM.fx.filter(f => f.t < f.d); for (const t of SIM.tips) t.t += dt; SIM.tips = SIM.tips.filter(t => t.t < 40); catStep(dt); evStep(dt); if (SIM.ru && now() >= SIM.ru.end) { const q = SIM.ru, n = P.cu - q.cu, v = P.rv - q.rv; SIM.ru = null; if (n > 0 && v > 0) { banner(`<small>러시 끝!</small><b>+${tyF(v)}</b>`, 2200); host.sfx('coin'); } }
  for (const [k, v] of SIM.pop) { if (v > 1.2) SIM.pop.delete(k); else SIM.pop.set(k, v + dt); }
  // 단골
  if (now() >= P.sp && !SIM.guest && P.f.some(x => x)) { const q = R.tyGuest(P), a = M.pick.find(x => x.z === 0) || { x: M.ops[0].q[0][0], y: M.ops[0].q[0][1] }; SIM.guest = { id: 0, q, sp: P.sp, L: gLook(q.g), x: M.door[0], y: M.h + .4, w: 0, dir: 1, a }; host.sfx('open'); }
  const u = SIM.guest; if (u) { if (u.out) { if (u.y >= M.h - 1 && Math.abs(u.x - M.exit[0]) < .1) { u.y += dt * 2.6; u.w += dt; if (u.y > M.h + 1.2) SIM.guest = null; } else go(u, ...M.exit, 2.6, dt); } else u.here = go(u, u.a.x, u.a.y, 2.6, dt); }
}
// 들어왔을 때 이미 영업 중인 모습: 자리 절반을 채워 둠
SIM.fill = () => { const K = openFac('make'); if (!K.length) return; for (const x of M.sets) if (x.z < P.z && P.f[x.slot] > 0 && P.f[x.slot] >= x.no * 3) for (const d of [0, 2]) if (Math.random() < .5 && SIM.c.length < 40) { const seat = { x: x.x + d, y: x.y, k: x.x + d + ',' + x.y, sit: d ? -1 : 1 }, c = { id: ++SIM.n, L: pick(LOOKS), x: seat.x, y: seat.y, st: 'eat', seat, here: 1, t: 1 + Math.random() * 13, w: 0, dir: seat.sit, v: 2.8, eat: TY_K[pick(K).k].i }; SIM.seat.set(seat.k, c); SIM.c.push(c); } };
// 고양이: 1~2분마다 놀러 와서 앉아 있다 감. 누르면 하트 + 떨어진 팁을 찾아 줌
function catStep(dt) {
  const c = SIM.cat; if (!c) { if ((SIM.catT -= dt) <= 0 && P.f.some(x => x) && !rushOn()) { SIM.catT = 70 + Math.random() * 60; const z = M.zones[Math.floor(Math.random() * P.z)]; SIM.cat = { id: 1, x: M.door[0], y: M.h + .4, w: 0, dir: 1, h: [z.lane[1], Math.min(M.h - 2, z.y + 3 + Math.floor(Math.random() * Math.max(1, z.h - 4)))], t: 22 }; } return; }
  if (c.out) { if (go(c, ...M.exit, 3.4, dt)) SIM.cat = null; } else if ((c.here = c.here || go(c, ...c.h, 2.6, dt)) && (c.t -= dt) <= 0) c.out = 1;
}
// 깜짝 손님: 평론가 · 단체 손님 대표 · 선물 상자. 누르면 바로 매출 (서버도 시각을 확인)
const EVK = [{ k: 'critic', i: 'camera', n: '맛집 평론가', b: '별 다섯 개!' }, { k: 'group', i: '🎈', n: '단체 손님', b: '우르르 입장!' }, { k: 'gift', i: '🎁', n: '선물 상자', b: '깜짝 선물!' }];
const CRITIC = { id: 'crit', face: FACES[1], body: BODIES[3], hair: 'short', hairC: HAIR_COLORS[1], eyes: 'dot', hat: 'straw', still: false, aura: '' };
function evStep(dt) {
  const u = SIM.ev; if (!u) { if (now() >= P.en && P.f.some(x => x) && !SIM.guest?.out && !rushOn()) { const e = EVK[Math.floor(P.en / 1000) % 3], s = tipSpot(); SIM.ev = { id: 1, e, en: P.en, L: e.k === 'critic' ? CRITIC : LOOKS[Math.floor(P.en / 1000) % LOOKS.length], x: e.k === 'gift' ? Math.round(s[0]) : M.door[0], y: e.k === 'gift' ? Math.round(s[1]) : M.h + .4, h: s.map(Math.round), w: 0, dir: 1, t: 0 }; host.sfx('open'); } return; }
  u.t += dt; if (u.out) { if (u.e.k === 'gift' || go(u, ...M.exit, 3, dt)) SIM.ev = null; } else if (u.e.k !== 'gift') u.here = go(u, ...u.h, 2.8, dt);
}
function takeEv() {
  const u = SIM.ev; if (!u || u.out) return; const v = R.tySurprise(P); if (!op(['e'], 'win')) return; u.out = 1; fxCoin(u.x, u.y, v); banner(`<small>${u.e.n}</small><b>${u.e.b} +${tyF(v)}</b>`, 1700); if (u.e.k === 'group') SIM.burst += 6;
  for (let i = 0; i < 26; i++) SIM.fx.push({ k: 'star', x: u.x, y: u.y - .8, vx: (Math.random() - .5) * 6, vy: -2 - Math.random() * 4, t: 0, d: .8 + Math.random() * .4, c: pick(['#ffd34a', '#fff', '#ff9db8', '#8fe0ff']) }); ui(true);
}
// 동전 · 선물이 떨어질 자리: 지금 화면에 보이고 단추에 안 가리는 열린 바닥
function tipSpot() {
  const v = view(), dk = v.y + v.h; for (let i = 0; i < 60; i++) { const z = M.zones[Math.floor(Math.random() * P.z)], x = z.x + Math.random() * (z.w - 1), y = z.y + 1 + Math.random() * (z.h - 2), cx = Math.round(x), cy = Math.round(y); if (cy >= M.h || G[cy * M.w + cx] || M.counter.some(c => c.z === M.zones.indexOf(z) && c.y >= y - .2)) continue;   // 카운터 안쪽(직원 자리)은 빼고
    const sx = ((x + .5) * T - CAM.x) * CAM.z + v.w / 2, sy = ((y + .7) * T - CAM.y) * CAM.z + v.y + v.h / 2; if (sx < 24 || sx > v.w - 24 || sy < v.y + 20 || sy > dk - 16 || (sy > dk - 100 && (sx > v.w - 100 || (sx < 200 && !$('.ty-guest').hidden))) || (CH.side && CH.on && sx < 360 && sy > dk - $('.ty-chat').offsetHeight - 30)) continue; return [x, y]; }
  const z = M.zones[0]; return [z.lane[0], z.y + 3];
}
function petCat() { const c = SIM.cat; if (!c || c.pet) return; c.pet = 1; c.here = 1; c.t = Math.min(c.t, 3); host.sfx('levelup'); for (let i = 0; i < 3 && R.tyTips(P, now()) - SIM.tips.length >= 1; i++) SIM.tips.push({ x: c.x - 1 + i, y: c.y + .3, t: -i * .12 }); }
const party = () => { UI.party = performance.now() + 2500; UI.open = false; root.classList.add('shut'); CAM.user = M.st; banner(`<small>과제를 모두 끝냈어요</small><b>${TY_S[P.st].n} 완성!</b>`, 2300); host.sfx('levelup'); UI.ct = setTimeout(clearPop, 2500); };
SIM.busy = (i, k) => { SIM.bz ||= new Map(); SIM.bz.set(i, [k, performance.now()]); };
const gLook = q => ({ face: FACES[q.id === 'kid' ? 0 : 1], hair: 'short', hairC: HAIR_COLORS[0], ...q.l, ...(q.l.hat && { hatHair: false, still: false }), aura: '', id: 'g' + q.id });
const fxCoin = (x, y, v) => { if (SIM.fx.length < 26) SIM.fx.push({ k: 'coin', x, y, v, t: 0, d: 1.1 }); };
function fxUp(i, a, b) {
  const f = M.fac[i], ms = TY_MS.filter(m => a < m && b >= m).pop(); SIM.pop.set(i, 0); for (let q = 0; q < (ms ? 22 : 7); q++) SIM.fx.push({ k: 'star', x: f.x - .5 + (Math.random() - .5) * f.W, y: f.y - 1.4, vx: (Math.random() - .5) * 4, vy: -2 - Math.random() * 3, t: 0, d: .7 + Math.random() * .4, c: pick(['#ffd34a', '#fff', '#ff9db8', '#8fe0ff']) });
  if (ms && a) { banner(`<small>${R.tySlotName(P.st, i)}</small><b>Lv.${ms} · 값 ×${R.TY_MS_K}</b>`, 1700); host.sfx('levelup'); }
}

// ───────── 그리기 ─────────
function loop(ts) {
  if (!root) return; raf = requestAnimationFrame(loop); const dt = Math.min(.1, (ts - last) / 1000); last = ts; if (!P || !M || document.hidden) return;
  R.tySettle(P, now()); for (let left = dt; left > .001; left -= .05) simStep(Math.min(.05, left)); if (UI.party > ts) { const e = Math.min(1, dt * 2.6); CAM.z += (CAM.min - CAM.z) * e; CAM.x += (M.w * T / 2 - CAM.x) * e; CAM.y += (M.h * T / 2 - CAM.y) * e; camLimit(); if (SIM.c.length && Math.random() < .5) { const c = pick(SIM.c); SIM.fx.push({ k: 'star', x: c.x, y: c.y - 1.6, vx: (Math.random() - .5) * 3, vy: -3, t: 0, d: 1, c: pick(['#ffd34a', '#ff9db8', '#8fe0ff', '#fff']) }); } }
  draw(ts / 1000);
  if (ts > UI.next && !UI.down) { UI.next = ts + 220; ui(); const v = view(), k = Math.round(v.y) + ',' + Math.round(v.h); if (k !== CAM.vk) { CAM.vk = k; root.style.setProperty('--dk', $('.ty-dock').offsetHeight + 'px'); root.style.setProperty('--hh', $('.ty-hud').offsetHeight + 'px'); document.documentElement.style.setProperty('--tyh', $('.ty-hud').offsetHeight + 'px'); fitCam(!CAM.user); } } if (!NET.p && performance.now() - NET.beat > 45e3 / Math.max(1, CL.x / 2)) flush(true);
}
function draw(t) {
  const v = view(), z = CAM.z; g.setTransform(DPR, 0, 0, DPR, 0, 0); g.fillStyle = '#8cc56a'; g.fillRect(0, 0, W, H);
  g.translate(v.w / 2, v.y + v.h / 2); g.scale(z, z); g.translate(-CAM.x, -CAM.y); g.imageSmoothingQuality = 'high';
  g.drawImage(STATIC, -PADX, -PADT, STATIC.width / SR, STATIC.height / SR);
  const L = [], TG = [], OV = [], gala = UI.party > performance.now(), tag = (...a) => TG.push(a), add = (y, f) => L.push([y, f]), px = p => (p.x + .5) * T, py = p => (p.y + .86) * T, bz = SIM.bz || new Map(), pn = performance.now();
  const cx0 = CAM.x - v.w / 2 / z - 60, cx1 = CAM.x + v.w / 2 / z + 60, cy0 = CAM.y - (v.y + v.h / 2) / z - 20, cy1 = CAM.y + (H - v.y - v.h / 2) / z + 90, vis = (x, y) => x > cx0 && x < cx1 && y > cy0 && y < cy1;
  for (const d of M.deco) if (d.z < P.z && vis(d.x * T, d.y * T)) add(d.y, () => put(spr('d' + d.k, 168, 200, 84, 190, q => drawDeco(q, d.k, dArt)), d.x * T, d.y * T));
  M.zones.forEach((zn, i) => { if (i >= P.z && !(i === 1 && 0)) for (let q = 0; q < 3; q++) { const x = zn.regs[0][0] + 1 + q * 1.4, y = zn.y + zn.h - 1.2 - (q % 2) * .5; if (x < zn.regs[0][1] + 1) add(y, () => put(spr('dbox' + (q % 2), 60, 60, 30, 50, k => drawDeco(k, q % 2 ? 'cone' : 'box', () => null)), x * T, y * T)); } });
  for (const q of M.wall) if (q.y > 0) add(q.y + 1, () => { if (q.zi >= P.z) g.globalAlpha = .45; put(spr('wl' + P.st + '_' + q.zi, q.w * T + 40, 84, 20, 74, c => drawWall(c, q.f, 0, -1, q.w, q.gap && [q.gap[0] - q.x, q.gap[1] - q.x], q.zi)), q.x * T, (q.y + 1) * T); g.globalAlpha = 1; });
  for (const c of M.counter) if (c.z < P.z && vis(c.x * T, c.y * T)) add(c.y, () => put(spr('k' + P.st + (c.i % 3), 34, 52, 17, 46, q => drawCounter(q, 32.6, P.st, c.i)), c.x * T, c.y * T));
  for (const f of M.fac) {
    if (f.z >= P.z || f.t === 'seat') continue; const lv = P.f[f.i], x = f.x * T, y = f.y * T; if (!vis(x, y)) continue;
    if (!lv) { if (f.k === 'till') add(f.y - .01, () => put(spr('k' + P.st + 'x', 34, 52, 17, 46, q => drawCounter(q, 32.6, P.st, 2)), x, y)); add(f.y + (f.k === 'till' ? .01 : 0), () => ghost(x, y, f, t)); continue; }
    const s = facSpr(f.k, f.W, tierOf(lv)), b = bz.get(f.i), busy = b && pn - b[1] < 120, pop = SIM.pop.get(f.i), sc = pop != null && pop < .32 ? 1 + Math.sin(pop / .32 * Math.PI) * .16 : 1;
    add(f.y, () => { put(s, x + (busy ? Math.sin(t * 40) * .5 : 0), y, sc); if (busy) { ring(x, y - 74, b[0]); if ((t * 6 + f.i) % 1 < .5) puff(x, y - 66 - (t * 18 + f.i * 5) % 12, .35); } (f.t === 'order' ? lvTag : tag)(f.t === 'make' ? x - f.W * T / 2 + 13 : x, y - (f.t === 'make' ? 50 : 2), lv, R.tyFMax(P, f.i) > 0 && lv < TY_S[P.st].lv); });
  }
  for (const s of M.sets) { if (s.z >= P.z) continue; const lv = P.f[s.slot], x = (s.x + 1.5) * T, y = (s.y + 1) * T; if (!vis(x, y)) continue; const f = M.fac[s.slot], main = f.x === s.x + 1.5 && f.y === s.y + 1; if (!lv) { if (main) add(s.y + 1, () => ghost(x, y, f, t)); continue; }
    if (s.no > 0 && lv < s.no * 3) continue; const tr = tierOf(lv), pop = SIM.pop.get(s.slot), sc = pop != null && pop < .32 ? 1 + Math.sin(pop / .32 * Math.PI) * .12 : 1; for (const d of [-1, 1]) add(s.y + .7, () => put(spr('ch' + tr, 40, 50, 20, 44, q => drawFac(q, 'chair', T, tr)), x + d * T, y - 4, sc)); add(s.y + .98, () => { put(spr('tb' + tr, 60, 66, 30, 58, q => drawFac(q, 'table', T, tr)), x, y - 3, sc); if (main) tag(x, y - 2, lv, R.tyFMax(P, s.slot) > 0 && lv < TY_S[P.st].lv); }); }
  const body = (p, role, extra) => { const x = px(p), y = py(p); if (!vis(x, y)) return; const sit = p.seat && p.here && p.st !== 'out', pose = sit ? 3 : p.mv ? [1, 0, 2, 0][Math.floor(p.w * 9) % 4] : 0; add(p.y + (sit ? .8 : .86), () => { if (!sit) { g.fillStyle = 'rgba(30,20,10,.2)'; g.beginPath(); g.ellipse(x, y, 10, 3.6, 0, 0, 7); g.fill(); } put(person(p.L, pose, role), x, y - (gala ? Math.abs(Math.sin(t * 8 + x)) * 9 : 0) - (p.mv && pose ? 1.5 : 0) + (p.up ? Math.sin(t * 16) * .8 : 0), .92, p.dir < 0); extra?.(x, y - (sit ? 74 : 66)); }); };
  for (const c of SIM.c) body(c, '', (x, y) => { if (gala) { if (c.id % 2) bubble(x, y, '💗', .8); } else if (c.icon && c.st === 'wait') bubble(x, y - 3, c.icon, .84); else if (c.st === 'eat' && c.eat) ico(c.eat, x + c.dir * 12, y + (c.seat ? 41 : 36), 14); });
  for (const q of SIM.s) body(q, q.r, (x, y) => { if (q.carry && q.job) ico(TY_K[q.job.f.k].i, x + q.dir * 11, y + 38, 16); });
  const ev = SIM.ev; if (ev?.e.k === 'gift') { if (!ev.out) add(ev.y + 1, () => { const x = px(ev), y = py(ev) - Math.abs(Math.sin(t * 5)) * 5; g.save(); g.translate(x, y); drawGift(g); g.restore(); }); } else if (ev) body(ev, '', (x, y) => OV.push(() => { if (!ev.out) bubble(x, y - 4 + Math.sin(t * 5) * 2, ev.e.i, 1.25); }));
  if (P.st === 1) for (const s of M.sets) if (P.f[s.slot] > 0 && P.f[s.slot] >= s.no * 3) add(s.y + 1.02, () => put(spr('para' + s.no, 100, 124, 50, 116, q => drawParasol(q, s.no ? '#58b56e' : '#4f9dd9')), (s.x + 1.5) * T, (s.y + 1) * T - 6));
  const k9 = SIM.cat; if (k9 && vis(px(k9), py(k9))) add(k9.y + 1.3, () => { const x = px(k9), y = py(k9), sit = k9.here && !k9.out; g.save(); g.translate(x, y); if (k9.dir < 0) g.scale(-1, 1); drawCat(g, sit, k9.w); g.restore(); if (k9.pet) bubble(x + 6, y - 30 - Math.abs(Math.sin(t * 6)) * 3, '💗', .8); });
  const u = SIM.guest; if (u) body(u, '', (x, y) => OV.push(() => { if (!u.out) bubble(x, y - 4 + Math.sin(t * 5) * 2, '💗', 1.25); }));
  if (P.st === 1) add(3.02, () => put(spr('awn', 6 * T + 30, 60, 15, 50, q => drawAwning(q, -4, 0, 6 * T)), 4, T - 34));
  L.sort((a, b) => a[0] - b[0]); for (const e of L) e[1](); for (const a of TG) lvTag(...a); for (const f of OV) f();
  for (const c of SIM.tips) { if (c.t < 0) continue; const x = (c.x + .5) * T, y = (c.y + .7) * T - Math.abs(Math.sin(Math.min(1, c.t * 2) * Math.PI)) * 16 - Math.sin(t * 4 + c.x) * 1.5; g.fillStyle = 'rgba(255,220,90,.35)'; g.beginPath(); g.arc(x, y, 13 + Math.sin(t * 5) * 2, 0, 7); g.fill(); coin(x, y, 7.5); }
  M.zones.forEach((zn, i) => { if (i >= P.z) lockTag(zn, i, t); });
  AR.length = 0; for (const [q, i] of [[SIM.ev, SIM.ev?.e.i], [SIM.guest, '💗']]) if (q && !q.out && !gala) edge(q, i, t, v, z);
  for (const f of SIM.fx) { const k = f.t / f.d; if (f.k === 'txt') { g.globalAlpha = k > .6 ? (1 - k) / .4 : 1; txt(f.s, (f.x + .5) * T, f.y * T - 52 - k * 22, 14, '#ffe27a'); g.globalAlpha = 1; } else if (f.k === 'coin') { const x = Math.min((f.x + .5) * T, CAM.x + v.w / 2 / z - 34), y = f.y * T - 34 - k * 30; g.globalAlpha = k > .6 ? (1 - k) / .4 : 1; coin(x - 15, y, 5.5); txt('+' + tyF(f.v), x - 6, y + .5, 11, '#fff', 'left'); g.globalAlpha = 1; } else { const x = (f.x + .5) * T + f.vx * f.t * T * .6, y = f.y * T + (f.vy * f.t + 5 * f.t * f.t) * T * .5; g.globalAlpha = 1 - k; g.fillStyle = f.c; g.beginPath(); for (let a = 0; a < 8; a++) { const r = a % 2 ? 1.6 : 4.6, q = a * Math.PI / 4; g.lineTo(x + Math.cos(q) * r, y + Math.sin(q) * r); } g.fill(); g.globalAlpha = 1; } }
  if (rushOn()) { g.setTransform(DPR, 0, 0, DPR, 0, 0); const a = .32 + Math.sin(t * 9) * .08, q = g.createRadialGradient(W / 2, v.y + v.h / 2, Math.min(W, v.h) * .38, W / 2, v.y + v.h / 2, Math.max(W, v.h) * .72); q.addColorStop(0, 'rgba(255,140,30,0)'); q.addColorStop(1, `rgba(255,120,20,${a})`); g.fillStyle = q; g.fillRect(0, 0, W, H); }
}
// 단골 · 깜짝 손님이 화면 밖에 있으면 가장자리에 표시 (누르면 그쪽으로)
const AR = [];
function edge(q, i, t, v, z) {
  const x = (q.x + .5) * T, y = q.y * T, hw = v.w / 2 / z, hh = v.h / 2 / z; if (Math.abs(x - CAM.x) < hw - 6 / z && y > CAM.y - hh + 10 / z && y < CAM.y + hh - 4 / z) return;
  const k = 1.15 / z, m = 30 / z, ex = clamp(x, CAM.x - hw + m, CAM.x + hw - m), ey = clamp(y, CAM.y - hh + m + 10 / z, CAM.y + hh - m), a = Math.atan2(y - ey, x - ex), b = Math.sin(t * 6) * 1.5; AR.push([ex, ey, q]); g.save(); g.translate(ex, ey); g.scale(k, k); g.translate(Math.cos(a) * b, Math.sin(a) * b);
  g.fillStyle = '#1d1410'; g.beginPath(); g.arc(0, 0, 18, 0, Math.PI * 2); g.fill(); g.save(); g.rotate(a); g.beginPath(); g.moveTo(15, -10); g.lineTo(28, 0); g.lineTo(15, 10); g.closePath(); g.fill(); g.restore(); g.fillStyle = '#ffd85e'; g.beginPath(); g.arc(0, 0, 15.5, 0, Math.PI * 2); g.fill(); ico(i, 0, 0, 21); g.restore();
}
const txt = (s, x, y, size, c, al = 'center') => { g.font = `900 ${size}px "IBM Plex Sans KR", sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * .3; g.strokeStyle = '#1d1410'; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); };
function coin(x, y, r, c = '#ffc93c') { g.fillStyle = '#1d1410'; g.beginPath(); g.arc(x, y, r + 1.5, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#ffe48a'; g.beginPath(); g.arc(x - r * .2, y - r * .2, r * .55, 0, 7); g.fill(); }
function ring(x, y, k) { g.lineWidth = 5; g.strokeStyle = '#1d1410'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.stroke(); g.lineWidth = 2.8; g.strokeStyle = '#ffc93c'; g.beginPath(); g.arc(x, y, 6, -1.57, -1.57 + clamp(k, 0, 1) * 6.283); g.stroke(); }
function puff(x, y, a) { g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.arc(x, y, 5, 0, 7); g.arc(x + 5, y - 3, 3.6, 0, 7); g.fill(); }
function bubble(x, y, i, s = 1) { const r = 12 * s; g.fillStyle = '#1d1410'; g.beginPath(); g.roundRect(x - r - 1.6, y - r * 2 - 1.6, r * 2 + 3.2, r * 2 + 1.2, 8); g.moveTo(x - 5, y - 2); g.lineTo(x + 5, y - 2); g.lineTo(x, y + 6); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x - r, y - r * 2, r * 2, r * 2 - 2, 7); g.moveTo(x - 3.4, y - 3); g.lineTo(x + 3.4, y - 3); g.lineTo(x, y + 3); g.closePath(); g.fill(); ico(i, x, y - r - 1, 19 * s); }
const MIC = new Map(); function ico(k, x, y, s) { if (!MENU_ICONS.includes(k)) return host.ico(g, k, x, y, s * .85); let c = MIC.get(k); if (!c) { c = document.createElement('canvas'); c.width = c.height = 96; { const [y, z] = menuFit(k); drawMenu(c.getContext('2d'), k, 48, y, z); } MIC.set(k, c); } g.drawImage(c, x - s * .57, y - s * .57, s * 1.14, s * 1.14); }
const icH = k => (MENU_ICONS.includes(k) ? `<img class="ty-mi" src="${menuUrl(k)}" alt="">` : k);
function lvTag(x, y, lv, up) { if (CAM.z * T < 26) return; const s = 'Lv.' + lv; g.font = '800 8.5px "IBM Plex Sans KR", sans-serif'; const w = g.measureText(s).width + 8; g.fillStyle = up ? '#2b8a4b' : 'rgba(29,20,16,.78)'; g.beginPath(); g.roundRect(x - w / 2, y - 6, w, 11, 5.5); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y + .2); }
function ghost(x, y, f, t) { const w = f.W * T - 4, h = f.t === 'seat' ? 26 : 30, can = P.g >= R.tyFCost(P, f.i), a = can ? .75 + Math.sin(t * 5) * .25 : .5; g.globalAlpha = a; g.fillStyle = can ? 'rgba(255,214,90,.45)' : 'rgba(255,255,255,.4)'; g.strokeStyle = can ? '#c46a00' : '#7a6a58'; g.lineWidth = 2; g.setLineDash([5, 4]); g.beginPath(); g.roundRect(x - w / 2, y - h - 1, w, h, 6); g.fill(); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; txt('+', x, y - h / 2 - 1, 18, can ? '#ffe27a' : '#fff'); }
function lockTag(zn, i, t) {
  if (i > P.z) return; const c = R.tyZCost(P), can = P.g >= c, k = clamp(1.1 / CAM.z, .8, 2.2), v = view(); g.font = '900 13px "IBM Plex Sans KR", sans-serif'; const lw = (Math.max(g.measureText(zn.n).width, g.measureText(tyF(c)).width + 16) + 34) * k / 2, lh = 28 * k;   // 보이는 칸 안으로 당겨서 (잘린 채로는 안 그림)
  const a0 = Math.max(zn.x * T, CAM.x - v.w / 2 / CAM.z) + lw, a1 = Math.min((zn.x + zn.w) * T, CAM.x + v.w / 2 / CAM.z) - lw, b0 = Math.max(zn.y * T, CAM.y - v.h / 2 / CAM.z) + lh, b1 = Math.min((zn.y + zn.h) * T, CAM.y + v.h / 2 / CAM.z) - lh; if (a1 < a0 - lw * .5 || b1 < b0) return; const x = a1 < a0 ? (a0 + a1) / 2 : clamp((zn.x + zn.w / 2) * T, a0, a1), y = clamp((zn.y + zn.h / 2) * T, b0, b1); g.save(); g.translate(x, y); g.scale(k, k); if (can) g.scale(1 + Math.sin(t * 5) * .03, 1 + Math.sin(t * 5) * .03);
  g.font = '900 13px "IBM Plex Sans KR", sans-serif'; const s = tyF(c), w = Math.max(g.measureText(zn.n).width, g.measureText(s).width + 16) + 26; g.fillStyle = '#1d1410'; g.beginPath(); g.roundRect(-w / 2 - 2.5, -24.5, w + 5, 49, 12); g.fill(); g.fillStyle = can ? '#ffd85e' : '#fff6e2'; g.beginPath(); g.roundRect(-w / 2, -22, w, 44, 10); g.fill(); g.fillStyle = '#2b1f14'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(zn.n, 0, -9); coin(-g.measureText(s).width / 2 - 4, 9.5, 5, can ? '#ff8f1f' : undefined); g.fillStyle = can ? '#2b1f14' : '#a2452c'; g.fillText(s, 7, 10); g.restore();
}

// ───────── 화면 만지기 ─────────
const PT = new Map(); let DRAG = null;
function cDown(e) { cv.setPointerCapture(e.pointerId); PT.set(e.pointerId, [e.offsetX, e.offsetY]); if (PT.size === 1) DRAG = { x: e.offsetX, y: e.offsetY, cx: CAM.x, cy: CAM.y, mv: 0 }; else if (PT.size === 2) { const [a, b] = [...PT.values()]; DRAG = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: CAM.z, mv: 9 }; } sweep(e); }
function cMove(e) {
  if (!P) return; if (!PT.has(e.pointerId)) return void (e.pointerType === 'mouse' && sweep(e)); PT.set(e.pointerId, [e.offsetX, e.offsetY]); sweep(e);
  if (PT.size === 2 && DRAG?.d) { const [a, b] = [...PT.values()]; CAM.z = clamp(DRAG.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / DRAG.d, CAM.min, CAM.max); CAM.user = M.st; camLimit(); }
  else if (DRAG && !DRAG.d) { const dx = e.offsetX - DRAG.x, dy = e.offsetY - DRAG.y; DRAG.mv = Math.max(DRAG.mv, Math.hypot(dx, dy)); if (DRAG.mv > 7) { CAM.x = DRAG.cx - dx / CAM.z; CAM.y = DRAG.cy - dy / CAM.z; CAM.user = M.st; camLimit(); } }
}
function cUp(e) { const d = DRAG; PT.delete(e.pointerId); if (!PT.size) { DRAG = null; if (d && d.mv <= 7 && e.type === 'pointerup' && !d.hit) tap(e.offsetX, e.offsetY); } else if (PT.size === 1) { const [a] = PT.values(); DRAG = { x: a[0], y: a[1], cx: CAM.x, cy: CAM.y, mv: 9 }; } }
function cWheel(e) { e.preventDefault(); if (!M) return; const [wx, wy] = toW(e.offsetX, e.offsetY); CAM.z = clamp(CAM.z * Math.exp(-e.deltaY * .0012), CAM.min, CAM.max); const [nx, ny] = toW(e.offsetX, e.offsetY); CAM.x += wx - nx; CAM.y += wy - ny; CAM.user = M.st; camLimit(); }
function sweep(e) { if (!P || !SIM.tips.length) return; const [x, y] = toW(e.offsetX, e.offsetY), r = 26 / Math.min(1.4, CAM.z); for (const c of [...SIM.tips]) if (c.t > .3 && Math.hypot((c.x + .5) * T - x, (c.y + .7) * T - y) < r) { SIM.tips.splice(SIM.tips.indexOf(c), 1); if (DRAG) DRAG.hit = 1; const v = R.tyTipGold(P), r0 = P.rk, pb = R.tyPerfect(P); if (R.tyTips(P, now()) + .4 >= 1 && op(['k', 1])) { if (r0 < 8 && P.rk >= 8) { banner(`<small>동전을 모두 주웠어요</small><b>완벽한 러시! +${tyF(pb)}</b>`, 1900); host.sfx('win'); } host.sfx('coin'); SIM.fx.push({ k: 'coin', x: c.x, y: c.y + .6, v, t: 0, d: 1.2 }); const q = performance.now(); SIM.cb = { n: SIM.cb && q - SIM.cb.t < 1500 ? SIM.cb.n + 1 : 1, t: q }; if (SIM.cb.n > 1) SIM.fx.push({ k: 'txt', x: c.x, y: c.y, s: SIM.cb.n + '개!', t: 0, d: 1 }); } } }
function tap(sx, sy) {
  const [x, y] = toW(sx, sy), ar = AR.find(a => Math.hypot(a[0] - x, a[1] - y) < 26 / CAM.z); if (ar) { CAM.x = (ar[2].x + .5) * T; CAM.y = ar[2].y * T; CAM.user = M.st; camLimit(); return host.sfx('click'); } const u = SIM.guest; if (u && !u.out && Math.abs((u.x + .5) * T - x) < 22 && y < (u.y + 1) * T + 6 && y > (u.y - 2.4) * T) return act('guest');
  const ev = SIM.ev; if (ev && !ev.out && Math.abs((ev.x + .5) * T - x) < 24 && y < (ev.y + 1) * T + 8 && y > (ev.y - 2.4) * T) return takeEv();
  const kc = SIM.cat; if (kc && !kc.out && !kc.pet && Math.hypot((kc.x + .5) * T - x, (kc.y + .5) * T - y) < 24) return petCat();
  let b = null; for (const f of M.fac) if (f.z < P.z) { const w = Math.max(f.W * T / 2, 16), top = f.t === 'seat' ? 40 : 66; if (Math.abs(f.x * T - x) < w + 2 && y < f.y * T + 5 && y > f.y * T - top && (!b || f.y > b.y)) b = f; }
  if (!b) { const s = M.sets.find(s => s.z < P.z && x > s.x * T && x < (s.x + 3) * T && y > s.y * T - 12 && y < (s.y + 1) * T + 4); if (s) b = M.fac[s.slot]; }
  if (b) { focus('fac', 'f' + b.i); return host.sfx('click'); }
  const zi = M.zones.findIndex((z, i) => i >= P.z && x > z.x * T && x < (z.x + z.w) * T && y > z.y * T && y < (z.y + z.h) * T); if (zi >= 0) { focus('fac', 'z'); return host.sfx('click'); }
}
function focus(tab, id) { UI.tab = tab; UI.open = true; UI.hl = id; dock(); ui(true); const e = $(`[data-r="${id}"]`); if (e) { e.scrollIntoView({ block: 'nearest' }); e.classList.remove('hl'); void e.offsetWidth; e.classList.add('hl'); } }
function dock() { root.classList.toggle('shut', !UI.open); const z = CAM.user; if (!z) fitCam(); else camLimit(); }

// ───────── 글 화면 ─────────
const ICON = new Map(); function facIcon(k, t = 0) { const key = k + t; if (!ICON.has(key)) { const c = document.createElement('canvas'), w = k === 'table' ? 1.4 : 1.7; c.width = c.height = 128; const q = c.getContext('2d'); q.scale(1.62, 1.62); q.translate(39.5, k === 'table' ? 62 : 74); drawFac(q, k, w * T, t); ICON.set(key, c.toDataURL()); } return `<img class="ty-im" src="${ICON.get(key)}" alt="">`; }
const FACE = new Map(); function faceIcon(L, role) { const key = L.id + (role || ''); if (!FACE.has(key)) { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const q = c.getContext('2d'), s = person(L, 0, role); q.drawImage(s.c, 46 - 46 * 1.72 + 18, 118 - 100 * 1.72 + 6, s.w * 1.72, s.h * 1.72); FACE.set(key, c.toDataURL()); } return `<img class="ty-im" src="${FACE.get(key)}" alt="">`; }
const LOW = { arr: '손님이 모자라요', order: '주문이 밀려요', make: '제조가 느려요', serve: '서빙이 느려요', seat: '자리가 모자라요' };
function navIcon(k) { const p = { talk: '<path d="M4 5h16v11H11l-4.500 4v-4H4z"/><path d="M8 9.500h8M8 12.500h5"/>', fac: '<path d="M4 9h13v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM17 11h2a2.5 2.5 0 0 1 0 5h-2M8 3v3M12.500 3v3"/>', stf: '<circle cx="12" cy="7.500" r="4"/><path d="M4 21c0-4.500 3.500-7 8-7s8 2.500 8 7"/>', quest: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.500h6V4M8.500 11.500l2 2 4.500-4.500M8.500 17h7"/>', grow: '<path d="M12 3l2.700 5.600 6.100.8-4.500 4.200 1.200 6.100-5.500-3-5.500 3 1.200-6.100-4.500-4.200 6.100-.8z"/>' }[k]; return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`; }
const C = v => `<i class="ty-coin"></i>${tyF(v)}`, bar = (k, c = '') => `<span class="ty-bar ${c}"><i style="width:${(clamp(k, 0, 1) * 100).toFixed(1)}%"></i></span>`;
const btn = (a, top, bot, can, cls = '') => `<button type="button" class="ty-b ${cls}${can ? '' : ' no'}" data-a="${a}"><b>${top}</b>${bot ? `<small>${bot}</small>` : ''}</button>`;
const setH = (e, h) => { if (e && e._h !== h) { e._h = h; e.innerHTML = h; FIT.add(e); } };
// 글자 한 줄 맞춤: 한 줄이어야 하는 글이 칸보다 길면 글자만 조금 작게 (줄바꿈 · … 잘림 없음). 내용이 바뀐 곳만, 재기를 먼저 몰아서 하고 고침
const FIT = new Set(), ONE = '.ty-ttl b,.ty-goal .t b,.ty-row .m>b,.ty-row .m>small,.ty-b b,.ty-b small,.gs b,.cards b,.cards small,.gain b,.gain small,.ty-gold,.ty-pw h3,.ty-pw .big,.ty-pw p.s,.ty-pw p.one,.ty-banner b,.ty-guest b,.ty-guest small,.ty-shead .r,.ty-row.hd';
function fitAll() {
  if (!FIT.size) return; const A = new Set(); for (const e of FIT) { if (!e.isConnected) continue; if (e.matches(ONE)) A.add(e); e.querySelectorAll(ONE).forEach(x => A.add(x)); const up = e.closest(ONE); if (up) A.add(up); } FIT.clear();
  for (const e of A) if (e.style.fontSize) e.style.fontSize = ''; const W = [...A].map(e => [e, e.clientWidth, e.scrollWidth]).filter(x => x[1] && x[2] > x[1]); const Z = W.map(([e, a, b]) => [e, parseFloat(getComputedStyle(e).fontSize), a / b]);
  for (const [e, z, k] of Z) e.style.setProperty('font-size', Math.max(8.5, Math.floor(z * k * 9.8) / 10) + 'px', 'important');
}
function ui(force) {
  if (!P || !root) return; const D = TY_S[P.st], s = stat(), t = now();
  setH($('.ty-ttl'), `<small>${P.st}번째 매장</small><b>${D.n}</b>`); setH($('.ty-star'), `⭐ <b>${P.star}</b>`); $('.ty-star').classList.toggle('on', Object.keys(TY_P).some(k => (P.tal[k] || 0) < TY_P[k].max && R.tyPCost(P.tal[k] || 0) <= P.star));
  setH($('.ty-gold b'), tyF(P.g)); setH($('.ty-gold small'), `1분에 ${tyF(s.gpm * (rushOn() ? 3 : 1))}`);
  setH($('.ty-more'), `<b>${LOW[s.low]}</b>`);
  const mx = Math.max(...Object.values(s.cap)) * 1.05; setH($('.ty-caps'), Object.entries(s.cap).map(([k, v]) => `<button type="button" class="${k === s.low ? 'low' : ''}" data-a="cap:${k}"><span>${R.TY_CAP[k]}</span>${bar(v / mx)}<b>${v < 100 ? v.toFixed(1) : Math.round(v)}</b></button>`).join(''));
  // 할 일 한 줄
  const ready = P.ch.map((x, i) => i).filter(i => !P.ch[i] && R.tyCh(P, i).done), nx = ready[0] ?? nextCh(), gl = $('.ty-goal');
  if (P.clr >= P.st) setH(gl, P.st < R.TY_N ? `<span class="t"><b>${D.n} 완성!</b><small>다음 매장으로 갈 수 있어요</small></span><em class="go">다음 매장</em>` : `<span class="t"><b>모든 매장을 완성했어요</b><small>계속 영업할 수 있어요</small></span>`);
  else { const c = R.tyCh(P, nx), rw = R.tyTab(P.st).ch[nx][3]; setH(gl, `<span class="t"><b>${R.tyChName(P.st, nx)}</b>${bar(c.cur / c.goal)}<small>${c.done ? '끝냈어요!' : `${tyF(c.cur)} / ${tyF(c.goal)}`}</small></span><em class="${c.done ? 'go' : ''}">${c.done ? '받기 ' : ''}${C(rw)}</em>`); }
  gl.classList.toggle('on', ready.length > 0 || (P.clr >= P.st && P.st < R.TY_N));
  // 아래 단추 표시
  const can = { fac: M.fac.some(f => f.z < P.z && P.f[f.i] < D.lv && !P.f[f.i] && P.g >= R.tyFCost(P, f.i)) || (P.z < D.z.length && P.g >= R.tyZCost(P)) ? '!' : '', stf: TY_RK.some(r => D.st[r] && (P.h[r] || 0) < R.tyHireMax(D, r, P.z) && P.g >= R.tyHCost(P, r)) ? '!' : '', quest: ready.length || '', grow: $('.ty-star').classList.contains('on') ? '!' : '' };
  root.querySelectorAll('.ty-nav button').forEach(b => { const k = b.dataset.a.slice(4), e = b.querySelector('em'); b.classList.toggle('on', UI.open && k === UI.tab); e.hidden = !can[k]; if (e.textContent !== String(can[k])) e.textContent = can[k]; });
  // 러시 · 단골 · 카드
  const rb = $('.ty-rush'), q = R.tyRush(P), on = rushOn(), k = on ? (P.ru - t) / 1000 / q.sec : clamp(1 - (P.rn - t) / 1000 / q.cool, 0, 1); rb.hidden = !P.f.some(x => x); rb.style.setProperty('--k', k.toFixed(3)); rb.classList.toggle('ready', !on && t >= P.rn); rb.classList.toggle('run', on); setH(rb.querySelector('small'), on ? `${Math.min(8, P.rk || 0)}/8` : t >= P.rn ? '러시!' : Math.ceil((P.rn - t) / 1000) + '초');
  const gb = $('.ty-guest'), u = SIM.guest; gb.hidden = !u || !!u.out; if (!gb.hidden) setH(gb, `${faceIcon(u.L)}<span><b>${u.q.g.n}</b><small>주문하러 왔어요</small></span>`);
  const cn = R.tyPicks(P), cb = $('.ty-card'); cb.hidden = cn < 1; if (cn > 0) setH(cb, `<b>${icH('card')} 신메뉴 카드</b><small>${cn}번 고를 수 있어요</small>`);
  if (UI.open || !phone) list(force, s, D);
  fitAll();
}
// 맨 위 한 줄에 보일 과제: 지금 손댈 수 있는 것(설치 · 강화 · 고용 · 구역 · 홍보)부터, 손님을 기다려야 하는 것은 뒤로
const nextCh = () => { const c = R.tyTab(P.st).ch, L = P.ch.map((x, i) => i).filter(i => !P.ch[i]); return L.slice(0, 4).find(i => 'iLzdAHht'.includes(c[i][0]) && !('iL'.includes(c[i][0]) && TY_S[P.st].slots[c[i][1]].z > P.z)) ?? L[0] ?? -1; };
function list(force, s, D) {
  const head = $('.ty-shead'), box = $('.ty-list'), rows = [], add = (id, h, c = '') => rows.push([id, h, c]);
  if (UI.tab === 'fac') {
    setH(head, `<div class="ty-seg">${[[1, '1번'], [10, '10번'], ['max', '최대']].map(([m, n]) => `<button type="button" data-a="mode:${m}" class="${UI.mode === m ? 'on' : ''}">${n}</button>`).join('')}</div><span class="r">한 명당 <b>${C(s.v)}</b></span>`);
    const c = R.tyACost(P); if (P.f.some(x => x)) add('a', `<span class="im em">📣</span><div class="m"><b>가게 홍보 <em>Lv.${P.ad}</em></b><small>손님 ${s.cap.arr.toFixed(1)}명${P.ad < D.ad ? ` → ${(s.cap.arr * (1 + (R.tyTab(P.st).a1 - R.tyTab(P.st).a0) / D.ad / (R.tyTab(P.st).a0 + (R.tyTab(P.st).a1 - R.tyTab(P.st).a0) * P.ad / D.ad))).toFixed(1)}명` : ''} (1분)</small></div>${P.ad < D.ad ? btn('buy:a', '올리기', C(c), P.g >= c) : '<span class="ty-max">최고</span>'}`);
    D.z.forEach((z, zi) => {
      if (zi > P.z) return; if (zi === P.z) { const c2 = R.tyZCost(P); return add('z', `<span class="im em">🔑</span><div class="m"><b>${z[0]} 열기</b><small>${[...new Set(z[6])].map(k => TY_K[k].n).join(' · ')}</small></div>${btn('buy:z', '열기', C(c2), P.g >= c2)}`, 'zone'); }
      if (D.z.length > 1) add('h' + zi, z[0], 'hd');
      M.fac.filter(f => f.z === zi).sort((a, b) => a.i - b.i).forEach(f => {
        const L = P.f[f.i], tb = R.tyTab(P.st).slots[f.i], mul = s.mul * R.tyFMul(P, f.k), nm = R.tySlotName(P.st, f.i), goal = D.goal === f.i && P.clr < P.st;
        if (!L) { const c2 = R.tyFCost(P, f.i); return add('f' + f.i, `<span class="im ghost">${facIcon(f.k)}</span><div class="m"><b>${nm}</b><small>한 명당 +${tyF(tb.val[1] * mul)}${s.cap[TY_K[f.k].t] == null ? '' : ` · ${R.TY_CAP[TY_K[f.k].t]} 늘어남`}</small></div>${btn('buy:f:' + f.i + ':1', '설치', C(c2), P.g >= c2)}`); }
        const max = L >= D.lv, room = D.lv - L, n = max ? 0 : UI.mode === 'max' ? Math.max(1, R.tyFMax(P, f.i)) : Math.min(UI.mode, room), c2 = max ? 0 : R.tyFCost(P, f.i, n), nx = TY_MS.find(m => m > L && m <= D.lv) || D.lv, pv = TY_MS.filter(m => m <= L).pop() || 0;
        add('f' + f.i, `<span class="im">${facIcon(f.k, tierOf(L))}${goal ? '<u>목표</u>' : ''}</span><div class="m"><b>${nm}</b><small>한 명당 ${tyF(tb.val[L] * mul)}${max ? '' : ` <i>+${tyF((tb.val[L + n] - tb.val[L]) * mul)}</i>`}</small><span class="ms"><em>Lv.${L}</em>${max ? '' : `${bar((L - pv) / (nx - pv))}<small>${nx}${TY_MS.includes(nx) ? `<s> 되면 ×${R.TY_MS_K}</s>` : ''}</small>`}</span></div>${max ? '<span class="ty-max">최고</span>' : btn(`buy:f:${f.i}:${n}`, n > 1 ? `+${n}` : '강화', C(c2), P.g >= c2)}`);
      });
    });
  } else if (UI.tab === 'stf') {
    const nn = TY_RK.reduce((n, r) => n + (P.h[r] || 0), 0), mxn = Object.values(D.st).reduce((a, b) => a + b, 0); setH(head, `<b class="l">직원 ${nn} / ${mxn}명</b><span class="r"><b class="warn">${LOW[s.low]}</b></span>`);
    TY_RK.filter(r => D.st[r]).forEach(r => { const n = P.h[r] || 0, tr = P.t[r] || 0, lim = R.tyHireMax(D, r, P.z), hc = R.tyHCost(P, r), tc = R.tyTCost(P, r), L = { ...LOOKS[(TY_RK.indexOf(r) * 3 + 2) % LOOKS.length], id: r + 0 }, lack = n < D.st[r] && n >= lim;
      add('s' + r, `<span class="im">${faceIcon(L, r)}</span><div class="m"><b>${TY_R[r].n} <em>${n}/${D.st[r]}명</em></b><small>${TY_R[r].x === s.low ? '<i class="warn">지금 가장 느려요</i>' : TY_R[r].d}</small></div><div class="two">${n >= D.st[r] ? '<span class="ty-max">정원</span>' : lack ? '<span class="ty-max">새 구역 필요</span>' : btn('buy:s:' + r, '고용', C(hc), P.g >= hc)}${!n ? '' : tr >= D.tr ? `<span class="ty-max">교육 최고</span>` : btn('buy:t:' + r, `교육 ${tr}/${D.tr}`, C(tc), P.g >= tc, 'alt')}</div>`, 'staff'); });
  } else if (UI.tab === 'quest') {
    const A = P.ch.map((x, i) => ({ i, x, ...R.tyCh(P, i) })), rd = A.filter(a => !a.x && a.done), dn = A.filter(a => a.x).length; setH(head, `<b class="l">과제 ${dn} / ${A.length}</b>${rd.length > 1 ? `<button type="button" class="ty-b mini" data-a="claimall"><b>모두 받기 ${rd.length}</b></button>` : `<span class="r">모두 끝내면 다음 매장</span>`}`);
    [...rd, ...A.filter(a => !a.x && !a.done)].forEach(a => add('c' + a.i, `<div class="m"><b>${R.tyChName(P.st, a.i)}</b><span class="ms">${bar(a.cur / a.goal, a.done ? 'ok' : '')}<small>${tyF(a.cur)} / ${tyF(a.goal)}</small></span></div>${a.done ? btn('claim:' + a.i, '받기', C(R.tyTab(P.st).ch[a.i][3]), true) : `<span class="rw">${C(R.tyTab(P.st).ch[a.i][3])}</span>`}`, 'q')); if (dn === A.length) add('end', `<div class="m"><b>과제를 모두 끝냈어요</b></div>${P.st < R.TY_N ? btn('next', '다음 매장', '', true) : ''}`, 'q');
  } else {
    setH(head, `<b class="l">⭐ ${P.star}</b><span class="r">매장을 깨면 별을 받아요</span>`);
    Object.keys(TY_P).forEach(k => { const q = TY_P[k], l = P.tal[k] || 0, c = R.tyPCost(l); add('p' + k, `<span class="im em">${icH(q.i)}</span><div class="m"><b>${q.n} <em>${l}/${q.max}</em></b><small>${q.d(Math.min(q.max, l + (l < q.max ? 1 : 0)))}</small></div>${l >= q.max ? '<span class="ty-max">최고</span>' : btn('tal:' + k, '배우기', '⭐ ' + c, P.star >= c)}`); });
    if (P.cd.length) { add('hc', '이 매장의 신메뉴 카드', 'hd'); const cnt = {}; P.cd.forEach(c => { cnt[c] = (cnt[c] || 0) + 1; }); add('cards', Object.entries(cnt).map(([c, n]) => `<span class="cd${TY_C[c].rare ? ' rare' : ''}">${icH(TY_C[c].i)} ${TY_C[c].n}${n > 1 ? ' ×' + n : ''}<small>${TY_C[c].d}</small></span>`).join(''), 'cds'); }
    const hs = R.tyHearts(P); add('hg', `단골 수첩${hs ? ` · 매출 +${hs}%` : ''}`, 'hd'); add('guests', TY_GUEST.map((q, i) => { const n = P.gl?.[q.id] || 0, l = tyHeartLv(n), open = i < 5 + P.st; return `<button type="button" class="gs${n ? '' : ' un'}" data-a="gs:${i}" ${n ? '' : 'disabled'}>${open || n ? faceIcon(gLook(q)) : '<span class="ty-im">?</span>'}<b>${n || open ? q.n : `${i - 4}번째 매장부터`}</b><small>${n ? '💗'.repeat(l) || '♡' : '♡'}</small></button>`; }).join(''), 'gss');
  }
  const old = new Map([...box.children].map(e => [e.dataset.r, e])), ids = rows.map(r => r[0]).join(); if (box._ids !== UI.tab + ids) { box._ids = UI.tab + ids; const sc = box._tab === UI.tab ? box.scrollTop : 0; box._tab = UI.tab; box.replaceChildren(...rows.map(([id, h, c]) => { const e = document.createElement('div'); e.className = 'ty-row ' + c; e.dataset.r = id; e.innerHTML = e._h = h; FIT.add(e); return e; })); box.scrollTop = sc; } else for (const [id, h] of rows) setH(old.get(id), h);
}
function banner(h, ms) { const b = $('.ty-banner'); if (!b) return; b.innerHTML = h; b.hidden = false; root.classList.add('ban'); FIT.add(b); fitAll(); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; clearTimeout(b._t); b._t = setTimeout(() => { b.hidden = true; root?.classList.remove('ban'); }, ms); }

// ───────── 누르기 ─────────
function onClick(e) { if (performance.now() - HOLD.end < 60) return; const b = e.target.closest?.('[data-a]'); if (e.detail > 0 && b) document.activeElement?.blur?.(); if (b && root.contains(b)) act(b.dataset.a, b); else if (e.target.classList?.contains('ty-pop') && UI.pop?.easy) popClose(); }
function act(a) {
  if (a === 'exit') { host.sfx('close'); return close(); } if (a === 'chat') return chatSet(!CH.on); if (!P) return; const [k, x, y] = a.split(':');
  if (k === 'tab') { host.sfx('click'); if (UI.tab === x && UI.open && phone) UI.open = false; else { UI.tab = x; UI.open = true; } dock(); return ui(true); }
  if (k === 'mode') { UI.mode = x === 'max' ? 'max' : +x; host.sfx('click'); return ui(true); }
  if (k === 'caps') { const e = $('.ty-caps'); e.hidden = !e.hidden; UI.caps = !e.hidden; host.sfx('click'); return; }
  if (k === 'cap') { host.sfx('click'); return x === 'arr' ? focus('fac', 'a') : x === 'seat' ? focus('fac', 'f' + (M.fac.find(f => f.t === 'seat' && f.z < P.z)?.i ?? 0)) : focus('stf', 's' + ({ order: 'cash', serve: 'serve' }[x] || Object.keys(TY_S[P.st].st).filter(r => TY_R[r].x === 'make').sort((p, q) => (P.h[p] || 0) / TY_S[P.st].st[p] - (P.h[q] || 0) / TY_S[P.st].st[q])[0])); }
  if (k === 'buy') { const o = x === 'f' ? ['f', +y, +(a.split(':')[3] || 1)] : y ? [x, y] : [x]; if (op(o, 'buy')) ui(true); if (x === 'z' && M) { CAM.user = 0; fitCam(true); banner(`<small>새 구역</small><b>${TY_S[P.st].z[P.z - 1][0]}</b>`, 1800); } return; }
  if (k === 'claim') { if (op(['c', +x], 'coin')) ui(true); return; }
  if (k === 'claimall') { let n = 0; P.ch.forEach((q, i) => { if (!P.ch[i] && R.tyCh(P, i).done && op(['c', i])) n++; }); if (n) host.sfx('levelup'); return ui(true); }
  if (k === 'goal') { if (P.clr >= P.st) return P.st < R.TY_N ? nextStage() : undefined; const r = P.ch.findIndex((q, i) => !q && R.tyCh(P, i).done); if (r >= 0) { if (op(['c', r], 'coin')) ui(true); return; } const [t, b] = R.tyTab(P.st).ch[nextCh()]; host.sfx('click'); const zi = 'iL'.includes(t) ? TY_S[P.st].slots[b].z : 0; return t === 'i' || t === 'L' ? focus('fac', zi < P.z ? 'f' + b : 'z') : t === 'z' ? focus('fac', 'z') : t === 'd' ? focus('fac', 'a') : t === 'A' ? focus('fac', 'f' + P.f.indexOf(Math.min(...P.f))) : t === 'H' || t === 'h' || t === 't' ? focus('stf', t === 't' ? 's' + b : '') : focus('quest', ''); }
  if (k === 'next') return nextStage();
  if (k === 'tal') { if (op(['p', x], 'levelup')) ui(true); return; }
  if (k === 'rush') { if (rushOn()) return; if (now() < P.rn) return host.toast(`${Math.ceil((P.rn - now()) / 1000)}초 뒤에 쓸 수 있어요`); if (op(['r'], 'win')) { SIM.ru = { rv: P.rv, cu: P.cu, end: P.ru }; SIM.burst = clamp(6 + P.st, 7, 14); const n = Math.max(0, Math.floor(R.tyTips(P, now()) + .01) - SIM.tips.length); for (let i = 0; i < n; i++) { const [x, y] = tipSpot(); SIM.tips.push({ x, y, t: -.2 - i * .16 }); } banner('<small>손님이 몰려와요</small><b>러시 타임!</b>', 1500); ui(true); } return; }
  if (k === 'guest') return guestPop(); if (k === 'serve') return serve(+x);
  if (k === 'cards') return cardPop(); if (k === 'card') { const c = R.tyOffer(P)[+x]; if (op(['m', +x], 'levelup')) { popClose(); banner(`<small>신메뉴</small><b>${icH(TY_C[c].i)} ${TY_C[c].n}</b>`, 1800); if (R.tyPicks(P) > 0) setTimeout(() => cardPop(), 400); ui(true); } return; }
  if (k === 'gs') return storyPop(+x); if (k === 'pop') { host.sfx('click'); return popClose(); }
  if (k === 'dev') return devPop(); if (k === 'dv') return dev(x, y);
}

// ───────── 창 ─────────
function pop(h, o = {}) { const e = $('.ty-pop'); UI.pop = o; e.innerHTML = `<div class="ty-pw ${o.c || ''}">${h}</div>`; e.hidden = false; FIT.add(e); fitAll(); }
function popClose() { const e = $('.ty-pop'); if (!e) return; const f = UI.pop?.then; e.hidden = true; e.innerHTML = ''; UI.pop = null; f?.(); }
const dur = ms => { const s = Math.round(ms / 1000); return s < 60 ? `${s}초` : s < 3600 ? `${Math.floor(s / 60)}분` : s < 86400 ? `${Math.floor(s / 3600)}시간 ${Math.floor(s % 3600 / 60)}분` : `${Math.floor(s / 86400)}일 ${Math.floor(s % 86400 / 3600)}시간`.replace(/ 0(시간|분)$/, ''); };
function offPop(o) { const q = R.tyOff(P); pop(`<h3>다녀오셨어요?</h3><p>${dur(o.sec * 1000)} 동안 직원들이 가게를 지켰어요</p><div class="big">${C(o.gold)}</div><p class="s">손님 ${tyF(o.cus)}명 · 꺼 둔 동안 ${Math.round(q.rate * 100)}% · 최대 ${q.hours}시간</p>${btn('pop', '받기', '', true, 'wide')}`, { easy: 1 }); host.sfx('coin'); }
const POTN = { s: ['🥤', '작은 음료'], l: ['🧋', '큰 음료'], xl: ['🍹', '특대 음료'] };
function clearPop() { if (!root || !P) return; if (UI.pop) popClose(); const D = TY_S[P.clr], [k, n] = R.TY_POT[P.clr]; host.sfx('win'); pop(`<small class="k">${P.clr}번째 매장 완성</small><h3>${D.n}</h3><p>${dur(P.tm[P.clr] || 0)} 만에 해냈어요</p><div class="gain"><div><b>⭐ ${D.star}</b><small>성장에 쓰는 별</small></div><div><b>${POTN[k][0]} ${n}개</b><small>1시간마다 ${POTN[k][1]}</small><small>마을 카페에서 받기</small></div></div>${P.clr < R.TY_N ? btn('next', '다음 매장으로', TY_S[P.clr + 1].n, true, 'wide') : ''}${btn('pop', P.clr < R.TY_N ? '조금 더 둘러보기' : '계속 영업하기', '', true, 'wide alt')}`, { c: 'win', then: () => { UI.party = 0; UI.open = true; CAM.user = 0; dock(); } }); confetti(); }
function confetti() { for (let i = 0; i < 46; i++) { const e = document.createElement('i'); e.className = 'ty-cf'; e.style.cssText = `left:${Math.random() * 100}%;background:${pick(['#ffd34a', '#ff7d5e', '#6fc48b', '#7db8ff', '#ff9db8'])};animation-delay:${Math.random() * .8}s;animation-duration:${1.8 + Math.random() * 1.6}s`; $('.ty-pop').append(e); } }
function cardPop(L) { if (UI.pop || !root || (!L && R.tyPicks(P) < 1)) return; host.sfx('open'); pop(`<h3>신메뉴를 골라요</h3><p>이 매장에서 계속 효과가 있어요</p><div class="cards rows">${(L || R.tyOffer(P)).map((c, i) => `<button type="button" data-a="card:${i}" class="${TY_C[c].rare ? 'rare' : ''}"><i>${icH(TY_C[c].i)}</i><span><b>${TY_C[c].n}${R.tyC(P, c) ? ` <em>${R.tyC(P, c)}장 있음</em>` : ''}</b><small>${TY_C[c].d}</small></span></button>`).join('')}</div>`, { easy: 1, c: 'cardw' }); }
const big = L => `<div class="bigface">${faceIcon(L)}</div>`;
function guestPop() { const u = SIM.guest; if (!u || u.out || UI.pop) return; const q = u.q, n = P.gl?.[q.g.id] || 0, nx = TY_HEART.find(h => h > n); host.sfx('open'); pop(`${big(u.L)}<h3>${q.g.n}</h3><small class="k">💗 ${n}${nx ? ` / ${nx}` : ''}</small><p class="say">${q.say}</p><p class="s">무엇을 내줄까요?</p><div class="cards menu">${q.m.map(([i, m], j) => `<button type="button" data-a="serve:${j}"><i>${icH(i)}</i><b>${m}</b></button>`).join('')}</div>`, { easy: 1 }); }
function serve(j) {
  const u = SIM.guest; if (!u || u.out) return; const q = u.q, ok = q.ans === j, n0 = P.gl?.[q.g.id] || 0, v = R.tyGuestGold(P, ok); if (!op(['v', j], ok ? 'levelup' : 'coin')) return popClose(); u.out = 1; u.icon = null; fxCoin(u.x, u.y, v);
  const n = n0 + (ok ? 1 : 0), l0 = tyHeartLv(n0), l1 = tyHeartLv(n), st = l1 > l0 ? { 1: 0, 3: 1, 5: 2 }[l1] : null; UI.pop = null;
  pop(`${big(u.L)}<h3>${ok ? '딱 이거예요!' : '음… 이것도 괜찮네요'}</h3>${ok ? '' : `<p class="s">${R.tyGuest && { strong: '쌉쌀한', milk: '부드러운', sweet: '달콤한', cool: '시원한', fruit: '상큼한', fill: '든든한' }[q.taste]} 것이 먹고 싶었대요</p>`}<div class="big">${C(v)}</div>${ok ? `<p>💗 ${n}${l1 > l0 ? ` · <b>단골 ${l1}단계! 모든 매출 +1%</b>` : ''}</p>` : ''}${st != null ? `<p class="say">${q.g.s[st]}</p>` : ''}${btn('pop', '또 오세요!', '', true, 'wide')}`, { easy: 1 }); ui(true);
}
function storyPop(i) { const q = TY_GUEST[i], n = P.gl?.[q.id] || 0, l = tyHeartLv(n), nx = TY_HEART.find(h => h > n); host.sfx('open'); pop(`${big(gLook(q))}<h3>${q.n}</h3><small class="k">💗 ${n}${nx ? ` / ${nx}` : ''} · ${l}단계</small>${[[1, 0], [3, 1], [5, 2]].map(([a, b]) => (l >= a ? `<p class="say">${q.s[b]}</p>` : `<p class="say lock">${a}단계가 되면 들려줘요</p>`)).join('')}${btn('pop', '닫기', '', true, 'wide alt')}`, { easy: 1 }); }
// 테스트 서버에서만: 매장 골라 보기 · 시간 넘기기 (서버도 localhost만 받음)
function devPop() { pop(`<h3>시험 도구</h3><p class="s">테스트 서버에만 있어요</p><div class="dv">${TY_S.map((s, i) => (s ? `<button type="button" data-a="dv:go:${i}">${i}</button><button type="button" data-a="dv:full:${i}">${i} 채움</button>` : '')).join('')}</div><div class="dv t">${[[10, '10분'], [60, '1시간'], [480, '8시간'], [1440, '하루']].map(([m, n]) => `<button type="button" data-a="dv:skip:${m}">${n} 뒤</button>`).join('')}<button type="button" data-a="dv:reset:0">처음부터</button></div>`, { easy: 1 }); }
async function dev(k, v) { popClose(); while (NET.p || NET.q.length) await flush(); try { const j = await host.api('/api/tycoon/dev', k === 'skip' ? { k, min: +v } : k === 'reset' ? { k } : { k: 'go', st: +v, full: k === 'full' ? 1 : 0 }); adopt(j); enter(); if (j.off) offPop(j.off); } catch (e) { host.toast(e.message); } }
// 시험용 창구 (테스트 서버 · 확인 스크립트만)
export const tyDebug = () => ({ P, SIM, CAM, M, R, op, flush, act, NET, now, ui, UI, CH, pops: { off: offPop, clear: clearPop, banner, cards: L => cardPop(L), story: (i, n) => { (P.gl ||= {})[TY_GUEST[i].id] = n; storyPop(i); }, guest: i => { const q = R.tyGuest(P); SIM.guest = { id: 0, q: { ...q, g: TY_GUEST[i], say: TY_GUEST[i].h[i % 3][1] }, L: gLook(TY_GUEST[i]), x: 2, y: 3, a: { x: 2, y: 3 } }; guestPop(); } } });

// ───────── 모양 (넘버 러시 크림색 판) ─────────
function css() {
  if (document.getElementById('tyCss')) return; const s = document.createElement('style'); s.id = 'tyCss'; s.textContent = `
#tyRoot{--ink:#1f2a3a;--br:#8a6d3b;--cr:#fffcf4;--cr2:#f3ecdc;--ln:#e2d6bb;position:fixed;inset:0;z-index:9000;background:#8cc56a;color:var(--ink);font-family:"IBM Plex Sans KR","Malgun Gothic",sans-serif;user-select:none;-webkit-user-select:none;touch-action:manipulation;overflow:hidden;-webkit-text-size-adjust:100%;text-size-adjust:100%;word-break:keep-all;overflow-wrap:break-word}
#tyRoot *{box-sizing:border-box}#tyRoot [hidden]{display:none!important}#tyRoot button{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation}#tyRoot button:focus-visible{outline:3px solid #3f86d6;outline-offset:1px}
#tyRoot b{font-weight:900}#tyRoot em,#tyRoot i{font-style:normal}#tyRoot u{text-decoration:none}#tyRoot h3,#tyRoot p{margin:0}
.ty-map{position:absolute;inset:0}.ty-map canvas{display:block;width:100%;height:100%;touch-action:none}
.ty-mi{width:1.25em;height:1.25em;vertical-align:-.28em}.ty-row .im .ty-mi,.cards i .ty-mi{width:40px;height:40px;vertical-align:middle}@media (max-height:680px){.ty-guest:not([hidden])~.ty-card{display:none}.ty-guest span{display:none}.ty-guest{padding-right:5px}}@media (max-height:430px){.ty-banner{top:52%}#tyRoot .ty-pw{width:min(520px,100%);gap:4px;padding:10px 16px}#tyRoot .bigface{width:52px;height:52px}#tyRoot .bigface .ty-im{width:48px;height:48px}#tyRoot .ty-pw .say{padding:6px 12px}}
.ty-load{position:absolute;inset:0;z-index:6;display:grid;place-content:center;justify-items:center;gap:16px;font-size:15px;font-weight:700;color:#8a6d3b;background:#fff8e8}.ty-sign{border:3px solid var(--ink);border-radius:16px;overflow:hidden;background:#fffdf8;text-align:center;color:var(--ink);animation:tyPop .35s cubic-bezier(.3,1.5,.5,1)}.ty-sign i{display:block;height:26px;border-bottom:3px solid var(--ink);background:repeating-linear-gradient(90deg,#e5533c 0 24px,#fff 24px 48px)}.ty-sign b{display:block;padding:12px 36px 15px;font-size:29px;white-space:nowrap}
.ty-coin{display:inline-block;width:.95em;height:.95em;border-radius:50%;background:radial-gradient(circle at 38% 35%,#ffe99a 0 32%,#ffc42e 36%);border:.12em solid #8a5a00;vertical-align:-.12em;margin-right:.22em}
.ty-hud{position:absolute;left:0;right:0;top:0;padding:calc(env(safe-area-inset-top,0px) + 8px) 10px 0;display:grid;gap:6px;pointer-events:none}.ty-hud>*{pointer-events:auto}
.ty-h1{display:flex;align-items:center;gap:8px;pointer-events:none}.ty-h1>*{pointer-events:auto}
.ty-x,.ty-star,.ty-dev{flex:none;height:44px;min-width:44px;border:2.5px solid var(--ink);border-radius:14px;background:var(--cr);font-size:17px!important;font-weight:900!important;padding:0 10px}
.ty-ttl{flex:1;min-width:0;line-height:1.2;padding:3px 10px 4px;border-radius:12px;background:rgba(255,252,244,.94);border:2.5px solid var(--ink);height:44px;display:grid;align-content:center}.ty-ttl small{font-size:11.5px;font-weight:700;color:var(--br)}.ty-ttl small{white-space:nowrap}.ty-ttl b{font-size:16px;white-space:nowrap;overflow:hidden}
.ty-star.on{background:#ffd85e}
.ty-gold{overflow:hidden;white-space:nowrap;display:flex;align-items:center;gap:4px;background:var(--ink);color:#fff;border-radius:14px;padding:4px 5px 4px 13px;width:max-content;max-width:100%}.ty-gold>i{font-size:19px;align-self:center}.ty-gold>*{flex:none}.ty-gold b{font-size:23px;line-height:1.1;font-variant-numeric:tabular-nums}.ty-gold small{font-size:12.5px;font-weight:700;color:#ffdf8a;margin-left:6px;font-variant-numeric:tabular-nums}
.ty-more{margin-left:8px;align-self:center;height:32px;border:0;border-radius:10px;background:rgba(255,255,255,.14);color:#ffd9cf!important;font-size:12.5px!important;font-weight:700!important;padding:0 10px;white-space:nowrap}.ty-more b{font-size:13px!important;color:#ff9c86}
.ty-caps{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:4px;background:rgba(255,252,244,.94);border:2px solid var(--ink);border-radius:12px;padding:3px}.ty-caps button{border:0;background:none;border-radius:8px;padding:3px 5px 2px;display:grid;grid-template-columns:auto auto;justify-content:space-between;align-items:center;gap:2px 4px;min-width:0}.ty-caps .ty-bar{grid-column:1/-1;height:5px}.ty-caps span:first-child{font-size:12px;font-weight:800;color:#6b5a42}.ty-caps b{font-size:12px;order:0;font-variant-numeric:tabular-nums}.ty-caps span:first-child{order:-2}.ty-caps b{order:-1}.ty-caps .low{background:#ffdcd2}.ty-caps .low span:first-child,.ty-caps .low b{color:#b3301a}.ty-caps .low .ty-bar i{background:#e0563c}
.ty-bar{display:block;height:7px;border-radius:4px;background:#e6dcc4;overflow:hidden}.ty-bar i{display:block;height:100%;border-radius:4px;background:#ffb52e}.ty-bar.ok i{background:#3aa765}
.ty-rush{position:absolute;right:10px;bottom:calc(var(--dk,300px) + 12px);width:68px;height:68px;border:0;background:none;border-radius:50%;padding:0;display:grid;place-items:center}.ty-rush>i{position:absolute;inset:0;border-radius:50%;border:3px solid var(--ink);background:conic-gradient(#ff8a2e calc(var(--k)*1turn),#d8cbb0 0)}.ty-rush>i::after{content:"";position:absolute;inset:7px;border-radius:50%;background:var(--cr)}.ty-rush b{position:relative;font-size:22px;line-height:1;margin-bottom:16px}.ty-rush small{position:absolute;bottom:13px;font-size:12px;font-weight:900}.ty-rush.ready{animation:tyPulse .8s infinite}.ty-rush.ready>i::after{background:#ffd85e}.ty-rush.run>i::after{background:#ffe6cf}
@keyframes tyPulse{50%{transform:scale(1.1)}}
.ty-guest,.ty-card{position:absolute;left:10px;bottom:calc(var(--dk,300px) + 12px);display:flex;align-items:center;gap:6px;min-height:52px;padding:3px 12px 3px 5px;border:2.5px solid var(--ink);border-radius:16px;background:#ffe3ea;text-align:left;line-height:1.25;animation:tyIn .35s ease-out}.ty-guest .ty-im{width:44px;height:44px}.ty-guest b,.ty-card b{display:block;font-size:14px}.ty-guest small,.ty-card small{font-size:12px;font-weight:700;color:#7a4a58}.ty-card{bottom:calc(var(--dk,300px) + 72px);display:block;padding:6px 12px;background:#e9e0ff}.ty-card small{color:#5a4a86}.ty-guest[hidden]~.ty-card{bottom:calc(var(--dk,300px) + 12px)}
@keyframes tyIn{from{transform:translateX(-30px);opacity:0}}
.ty-banner{position:absolute;left:50%;top:27%;transform:translate(-50%,-50%);padding:10px 26px 12px;border-radius:18px;background:var(--ink);color:#fff;text-align:center;pointer-events:none;white-space:nowrap;animation:tyBan .4s cubic-bezier(.3,1.6,.5,1)}.ty-banner{max-width:calc(100% - 16px)}.ban .ty-msgs{visibility:hidden}body.surv-on:has(#tyRoot) .toast{top:calc(var(--tyh,110px) + 8px);width:max-content;max-width:calc(100% - 24px);word-break:keep-all;text-wrap:balance;font-size:14px}html.ty-pc body.surv-on:has(#tyRoot) .toast{left:calc((100% - min(430px,46vw))/2);max-width:calc(100% - min(430px,46vw) - 24px)}body.surv-on:has(#tyRoot) #svAlert{top:calc(var(--tyh,110px) + 6px)}html.ty-pc body.surv-on:has(#tyRoot) #svAlert{left:calc((100% - min(430px,46vw))/2);width:min(400px,calc(100vw - min(430px,46vw) - 20px))}html.ty-kb body.surv-on:has(#tyRoot) #svAlert{top:6px}body.surv-on:has(#tyRoot) #svAlert .t>*{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#tyRoot.pc.talk:not(.side) .ty-caps{display:none}.ty-banner b{display:block;overflow:hidden}.ty-banner small{display:block;font-size:13px;font-weight:700;color:#ffdf8a}.ty-banner b{font-size:23px}@keyframes tyBan{from{transform:translate(-50%,-50%) scale(.6);opacity:0}}
.ty-dock{position:absolute;left:0;right:0;bottom:0;background:var(--cr);border-top:2.5px solid var(--ink);display:grid;grid-template-rows:auto auto auto;padding-bottom:env(safe-area-inset-bottom,0px)}
.ty-goal{display:flex;align-items:center;gap:10px;width:100%;border:0;border-bottom:1.5px solid var(--ln);background:var(--cr);padding:7px 12px;text-align:left;min-height:54px}.ty-goal .t{flex:1;min-width:0;display:grid;grid-template-columns:1fr auto;gap:3px 8px;align-items:center}.ty-goal .t>*{min-width:0}.ty-goal .t b{font-size:14.5px;grid-column:1/-1;line-height:1.35;white-space:nowrap;overflow:hidden}.ty-goal .t small{white-space:nowrap}.ty-goal .t small{font-size:12px;font-weight:700;color:var(--br);font-variant-numeric:tabular-nums}.ty-goal>em{font-weight:900;font-size:14px;color:#8a5a00;white-space:nowrap}.ty-goal.on{background:#fff0c2}.ty-goal>em.go{padding:9px 13px;border:2.5px solid var(--ink);border-radius:12px;background:linear-gradient(#ffde59,#ff9d1f);color:#4a2400}
.ty-sheet{display:grid;grid-template-rows:auto 1fr;height:min(31vh,300px);min-height:0}.shut .ty-sheet{display:none}
.ty-shead{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 12px;font-size:13.5px;font-weight:700;color:#6b5a42;min-height:46px;white-space:nowrap}.ty-shead .r{min-width:0;overflow:hidden}.ty-shead>:first-child{flex:none}.ty-shead b{color:var(--ink)}.ty-shead .l{font-size:16px}.warn{color:#c23a1e!important}
.ty-seg{display:flex;background:var(--cr2);border-radius:11px;padding:3px}.ty-seg button{border:0;background:none;border-radius:9px;padding:0 13px;height:32px;font-size:13.5px!important;font-weight:800!important;color:#6b5a42!important}.ty-seg .on{background:var(--ink);color:#fff!important}
.ty-list{overflow-y:auto;overscroll-behavior:contain;padding:0 12px 10px;display:flex;flex-direction:column;gap:6px;scrollbar-width:thin;scrollbar-gutter:stable;margin-right:2px}
.ty-row{flex:none;display:flex;align-items:center;gap:9px;padding:6px 8px 6px 6px;border-radius:14px;background:var(--cr2);min-height:62px}.ty-row.hd{white-space:nowrap;min-height:0;background:none;padding:6px 2px 1px;line-height:1.45;font-size:14px;font-weight:900;color:var(--br)}.ty-row.zone{background:#e7f0dc}.ty-row.hl{animation:tyHl 1.2s}@keyframes tyHl{0%,60%{box-shadow:0 0 0 3px #ff9d1f}}
.ty-row .im{flex:none;width:50px;height:50px;display:grid;place-items:center}.ty-row .im.em{font-size:27px;border-radius:12px;background:#fffdf8}.ty-im{width:50px;height:50px;object-fit:contain;display:grid;place-items:center}.ghost .ty-im{filter:grayscale(1);opacity:.45}
.ty-row .m{flex:1;min-width:0;display:grid;gap:2px;line-height:1.3}.ty-row .m>*{min-width:0}.ty-row .m>b,.ty-row .m>small{white-space:nowrap;overflow:hidden;line-height:1.35}#tyRoot s{text-decoration:none}.ty-row .im{position:relative}.ty-row .im u{position:absolute;left:50%;bottom:-5px;transform:translateX(-50%);font-size:10.5px;line-height:15px;font-weight:900;padding:0 6px;border-radius:8px;background:var(--ink);color:#ffdf8a;white-space:nowrap}.ty-row .m>b{font-size:14.5px}.ty-row .m>b em{font-size:13px;font-weight:800;color:#8a5a00;white-space:nowrap}.ty-row .m small{font-size:12.5px;font-weight:600;color:#6b5a42;font-variant-numeric:tabular-nums}.ty-row .m small i{color:#1f8a4a;font-weight:800}
.ms{display:flex;gap:6px;align-items:center;white-space:nowrap}.ms .ty-bar{flex:1;min-width:14px}.ms em{font-size:12.5px;font-weight:900;color:#8a5a00}.ms small{font-size:11.5px!important;font-weight:800!important;color:var(--br)!important}
.ty-b{flex:none;min-width:86px;min-height:48px;padding:4px 10px;border:2.5px solid var(--ink);border-radius:13px;background:linear-gradient(#ffde59,#ffab2b);color:#4a2400!important;display:grid;align-content:center;justify-items:center;line-height:1.2}.ty-b>*{max-width:100%;white-space:nowrap;overflow:hidden}.ty-b b{font-size:14px}.ty-b small{font-size:12.5px;font-weight:800;white-space:nowrap;font-variant-numeric:tabular-nums}.ty-b.no{background:#e4dbc6;border-color:#a39678;color:#7d7058!important}.ty-b.alt{background:#fffdf8}.ty-b.alt.no{background:#efe8d8}.ty-b:not(.no):active{transform:translateY(2px)}.ty-b.mini{min-height:36px;min-width:0}.ty-b.wide{width:100%;min-height:52px}.ty-b.wide b{font-size:17px}
.two{display:flex;gap:6px}.two .ty-b{min-width:73px;padding:4px 6px}.ty-row.staff{padding-right:6px;gap:7px}.ty-row.staff .im,.ty-row.staff .ty-im{width:44px;height:44px}.ty-max{flex:none;font-size:12.5px;font-weight:800;color:#8d8067;padding:0 6px;text-align:center;white-space:nowrap;align-self:center}.rw{flex:none;font-size:13.5px;font-weight:900;color:#8a5a00}.ty-row.q{min-height:56px;padding-left:12px}
.ty-row.cds{flex-wrap:wrap;gap:6px;padding:8px}.cd{font-size:13px;font-weight:900;padding:5px 10px;border-radius:11px;background:#fffdf8;border:1.5px solid #cdbf9f}.cd small{display:block;font-size:11.5px;font-weight:700;color:var(--br)}.cd.rare{background:#fff0b8;border-color:#d79a1a}
.ty-row.gss{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:6px;padding:6px}.gs{border:0;border-radius:12px;background:#fffdf8;padding:5px 3px 6px;display:grid;justify-items:center;gap:1px;line-height:1.2;align-content:start}.gs{min-width:0}.gs b{font-size:12px;max-width:100%;white-space:nowrap;overflow:hidden}.gs small{font-size:10px;letter-spacing:-1px}.gs .ty-im{width:48px;height:48px;font-size:22px;font-weight:900;color:#b9ab8e}.gs.un{opacity:.6}.gs.un img{filter:brightness(0) opacity(.35)}
.ty-nav{display:grid;grid-template-columns:repeat(4,1fr);border-top:1.5px solid var(--ln);background:var(--cr)}.ty-nav button{position:relative;border:0;background:none;height:56px;display:grid;justify-items:center;align-content:center;gap:1px;color:#8d7c5e!important}.ty-nav svg{width:23px;height:23px}.ty-nav b{font-size:12.5px}.ty-nav .on{color:var(--ink)!important;background:#fff0c2}.ty-nav em{position:absolute;top:5px;left:calc(50% + 8px);min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#e0463c;color:#fff;font-size:11.5px;font-weight:900;line-height:18px}
.ty-pop{position:absolute;inset:0;background:rgba(31,24,16,.5);display:grid;place-items:center;padding:14px;overflow:hidden;z-index:5}.ty-pw{position:relative;width:min(360px,100%);max-height:calc(100% - 20px);overflow:auto;background:var(--cr);border:2.5px solid var(--ink);border-radius:20px;padding:18px 16px 16px;display:grid;gap:9px;justify-items:center;text-align:center;animation:tyPop .28s cubic-bezier(.3,1.5,.5,1)}@keyframes tyPop{from{transform:scale(.85);opacity:0}}
.ty-pw>*{max-width:100%}.ty-pw h3,.ty-pw .big,.ty-pw p.s,.ty-pw p.one{white-space:nowrap;overflow:hidden}.ty-pw p{text-wrap:balance}.ty-pw h3{font-size:21px;font-weight:900}.ty-pw p{font-size:14.5px;font-weight:600;color:#4f4433;line-height:1.45}.ty-pw p.s{font-size:12.5px;color:var(--br)}.ty-pw .k{font-size:13px;font-weight:800;color:var(--br)}.ty-pw .big{font-size:32px;font-weight:900;font-variant-numeric:tabular-nums}.ty-pw .say{width:100%;padding:10px 14px;border-radius:14px;background:var(--cr2);font-size:15.5px;font-weight:700;color:var(--ink)}.ty-pw .say.lock{color:#a89a7c;font-size:13px}
.bigface{width:104px;height:104px;border-radius:50%;background:#ffe9b8;border:2.5px solid var(--ink);overflow:hidden;display:grid;place-items:center}.bigface .ty-im{width:96px;height:96px}
.gain{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%}.gain div{background:var(--cr2);border-radius:14px;padding:10px 6px;display:grid;gap:3px;align-content:start}.gain div{min-width:0}.gain b,.gain small{white-space:nowrap;overflow:hidden}.gain b{font-size:20px}.gain small{font-size:12px;font-weight:700;color:var(--br);line-height:1.35}
.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:100%}.cards button{border:2.5px solid var(--ink);border-radius:15px;background:#fffdf8;padding:12px 5px;display:grid;justify-items:center;align-content:start;gap:4px;line-height:1.25}.cards i{font-size:31px;line-height:1.15}.cards button{min-width:0}.cards b{font-size:14px;max-width:100%;white-space:nowrap;overflow:hidden}.cards small{text-wrap:balance;font-size:12px;font-weight:700;color:var(--br);word-break:keep-all}.cards em{font-size:11px;font-weight:800;color:#1f8a4a}.cards.rows{grid-template-columns:minmax(0,1fr)}.cards.rows button{display:flex;align-items:center;gap:11px;padding:9px 12px;text-align:left}.cards.rows i{flex:none;width:44px;text-align:center}.cards.rows span{flex:1;min-width:0;display:grid;gap:2px}.cards.rows b{font-size:16px}.cards.rows small{font-size:13px;white-space:nowrap;overflow:hidden}.cards .rare{background:linear-gradient(#fff6cf,#ffd36b)}.cards button:active{transform:scale(.96)}
.dv{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;width:100%}.dv.t{grid-template-columns:repeat(3,1fr)}.dv button{border:1.5px solid var(--ink);border-radius:9px;background:#fff;min-height:36px;font-size:12.5px!important;font-weight:700!important}
.ty-cf{position:absolute;top:-20px;width:9px;height:14px;border-radius:2px;pointer-events:none;animation:tyFall 2.6s linear forwards}@keyframes tyFall{to{transform:translateY(110vh) rotate(720deg)}}
#tyRoot.pc{--sw:min(430px,46vw)}#tyRoot.pc .ty-map{right:var(--sw)}#tyRoot.pc .ty-dock{left:auto;top:0;width:var(--sw);border-top:0;border-left:2.5px solid var(--ink);grid-template-rows:auto 1fr auto}#tyRoot.pc .ty-sheet{height:auto;display:grid!important}#tyRoot.pc .ty-rush,#tyRoot.pc .ty-guest{bottom:16px}#tyRoot.pc .ty-card{bottom:76px}#tyRoot.pc .ty-guest[hidden]~.ty-card{bottom:16px}#tyRoot.pc .ty-more{display:none}#tyRoot.pc .ty-gold{padding:6px 16px 7px}#tyRoot.pc .ty-caps{width:min(520px,100%)}#tyRoot.pc .ty-ttl{flex:0 1 300px}#tyRoot.pc .ty-star{margin-left:0}
.ty-talk{position:relative;display:grid;place-items:center;flex:none;width:44px;height:44px;padding:0;border:2.5px solid var(--ink);border-radius:14px;background:var(--cr)}.ty-talk svg{width:25px;height:25px}.ty-talk em{position:absolute;right:-7px;top:-7px;min-width:20px;height:20px;padding:0 4px;border-radius:10px;border:2px solid var(--cr);background:#e0463c;color:#fff;font-size:11.5px;font-weight:900;line-height:16px;text-align:center}.talk .ty-talk{background:var(--ink);color:#fff!important}
.ty-msgs{position:absolute;left:10px;top:calc(var(--hh,110px) + 6px + var(--al,0px));max-width:calc(100% - 20px);width:max-content;border:0;border-radius:11px;padding:5px 11px;background:rgba(29,22,16,.66);color:#fff!important;text-align:left;font-size:13.5px!important;line-height:1.45!important;animation:tyIn .3s ease-out}.ty-msgs ul,.ty-chat ul{list-style:none;margin:0;padding:0}.ty-msgs li{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:min(330px,calc(100vw - 42px))}.ty-msgs b{color:#ffe08a}.ty-msgs .m b{color:#9fe0ff}.ty-msgs .s{color:#dcd6cb}
.ty-chat{position:absolute;left:0;right:0;bottom:0;height:min(58%,470px);z-index:4;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;background:var(--cr);border-top:2.5px solid var(--ink);border-radius:18px 18px 0 0;overflow:hidden;animation:tyUp .22s ease-out}@keyframes tyUp{from{transform:translateY(40px);opacity:.3}}
.ty-chat header{display:flex;align-items:center;justify-content:space-between;padding:7px 8px 7px 16px;background:var(--ink);color:#fff}.ty-chat header b{font-size:16px}.ty-chat header button{width:40px;height:36px;border:0;border-radius:10px;background:rgba(255,255,255,.16);color:#fff!important;font-size:16px}
.ty-chat ul{overflow-y:auto;overscroll-behavior:contain;padding:9px 14px;display:flex;flex-direction:column;gap:5px;font-size:14.5px;line-height:1.45;scrollbar-width:thin;scrollbar-gutter:stable;user-select:text;-webkit-user-select:text;touch-action:pan-y}.ty-chat li{word-break:keep-all;overflow-wrap:anywhere}.ty-chat ul>:first-child{margin-top:auto}.ty-chat li b{color:#8a4b12}.ty-chat li.m b{color:#1f6fb3}.ty-chat li.s{color:#7d735f;font-size:13.5px}
.ty-chat form{display:flex;gap:7px;padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px));border-top:1.5px solid var(--ln);background:#fffdf8}.ty-chat input{flex:1;min-width:0;height:46px;border:2px solid #cdbf9f;border-radius:12px;background:#fff;color:var(--ink);padding:0 12px;font:600 16px "IBM Plex Sans KR","Malgun Gothic",sans-serif;user-select:text;-webkit-user-select:text}.ty-chat input:focus{outline:0;border-color:#e39a22}.ty-chat form button{flex:none;height:46px;padding:0 16px;border:2.5px solid var(--ink);border-radius:12px;background:linear-gradient(#ffde59,#ffab2b);color:#4a2400!important;font-weight:900!important;font-size:15px!important;white-space:nowrap}
#tyRoot.pc .ty-chat{right:var(--sw)}#tyRoot.side .ty-chat{left:14px;right:auto;bottom:14px;width:330px;height:min(34vh,290px);border:2.5px solid var(--ink);border-radius:16px;background:rgba(255,252,244,.95)}#tyRoot.side .ty-chat header{padding:4px 5px 4px 13px}#tyRoot.side .ty-chat header b{font-size:14px}#tyRoot.side .ty-chat header button{height:28px;width:34px}#tyRoot.side .ty-chat ul{font-size:14px;padding:7px 12px}#tyRoot.side .ty-chat input,#tyRoot.side .ty-chat form button{height:38px}#tyRoot.side .ty-chat form{padding:6px}#tyRoot.side .ty-talk{display:none}#tyRoot.side:not(.talk) .ty-talk{display:grid}#tyRoot.side .ty-msgs{top:auto;bottom:16px;left:16px}
#tyRoot.side .ty-guest{left:auto;right:96px}#tyRoot.side .ty-card{left:auto;right:96px}
#tyRoot .ty-dev{position:absolute;right:10px;top:calc(env(safe-area-inset-top,0px) + 58px);min-width:40px;height:40px;padding:0 6px;opacity:.8}
@media (max-width:374px){.cards.menu{grid-template-columns:minmax(0,1fr);gap:6px}.cards.menu button{display:flex;align-items:center;justify-content:flex-start;gap:12px;padding:4px 14px}.cards.menu b{font-size:15.5px}.cards.menu .ty-mi{width:34px;height:34px}.ty-list{padding:0 6px 8px 8px}.ty-row{gap:6px}.ty-row .im,.ty-im{width:42px;height:42px}.ty-b{min-width:74px;padding:4px 6px}.ty-row .m s{display:none}.ty-more{margin-left:4px;padding:0 7px}.ty-gold b{font-size:20px}.ty-gold small{margin-left:3px}.ty-nav b{font-size:12px}}
@media (max-width:344px){.ty-row.staff{flex-wrap:wrap}.ty-row.staff .m{flex:1 1 60%}.ty-row.staff .two{width:100%}.ty-row.staff .two>*{flex:1}.ty-row.staff .ty-b{min-height:42px}}
@media (max-height:640px){#tyRoot:not(.pc) .ty-sheet{height:30vh}}
@media (prefers-reduced-motion:reduce){.ty-rush.ready,.ty-cf{animation:none}}
`; document.head.append(s);
}
