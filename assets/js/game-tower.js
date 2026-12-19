// 🗼 무한의 탑 — 메인 화면(로비) 내용. 2026-12-08 처음 · 2026-12-20 전면 설계 (주간 초기화 · 40층 · 층 특성 · 카드 다시 뽑기 · 정비하기 · 칭호 선택권 · 주간 랭킹)
// 다른 건물처럼 건물 팝업(bsOpen) 안에 들어감 (2026-12-08 사용자: 화면 전체로 새로 뜨면 안 됨). game.html towerSheet가 부름
//   body = 위 요약 줄 + 탑(1~3층이 보이고 위로 끌어 올려 위층 구경, 40F 꼭대기) + 고른 층 정보 / foot(정비하기 · 시작 · 랭킹 · 나가기)는 game.html이 bbtn으로
// 층 고르기 · 스크롤 · 카드 고르기 · 정비하기 · 칭호 · 랭킹 층(layer)은 이 파일이 팝업 안에서 바로 처리 (팝업을 다시 그리지 않아 스크롤이 그대로)
// 규칙(층 유형 · 특성 · 카드 · 주간 배치 · 보상)은 game-tower-rules.js — 서버와 같이 쓰는 파일
import { TOWER, TOWER_TYPES, TOWER_AFFIX, TOWER_GRADES, TOWER_BUFF_BY, TOWER_REW_N, TOWER_TITLES, TOWER_TK_SHARD, towerBuffTxt, towerFxTxt, towerFx, towerSeasonEnd, towerFloor, towerPicks, towerFix, towerNext, towerCanStart, towerDone, towerRerollLeft, towerMonName, towerSpec, towerDerive, towerNeed, towerRew } from './game-tower-rules.js';
import { RAID_BOSS, TITLES, raidDps } from './game-rules.js';
export { TOWER, TOWER_REW_N, TOWER_AFFIX, towerNext, towerCanStart, towerDone, towerSpec, towerDerive, towerBuffTxt };

const IMG = 'assets/img/town/';
const RAID_IMG = { rdragon: 'd-head', ogre: 'og-head', lich: 'lk-head', mirror: 'mw-idle' };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const monImg = k => `${IMG}mon-${k}.webp`;
const rwImg = k => `${IMG}${TOWER_REW_N[k]?.[0] || 'ev-pouch'}.webp`;
export const twPow = v => v >= 1e8 ? `${Math.round(v / 1e7) / 10}억` : v >= 1e4 ? `${Math.round(v / 1e4).toLocaleString()}만` : String(Math.round(v));
const rwTxt = (k, n) => k === 'gold' ? `${twPow(n)} 골드` : k === 'shard' ? `파편 ${twPow(n)}` : `${TOWER_REW_N[k]?.[1] || k}${n > 1 ? ` ×${n}` : ''}`;
const TITLE_BY = Object.fromEntries(TITLES.map(t => [t.id, t]));
const fxLine = fx => Object.entries(fx || {}).map(([k, v]) => towerFxTxt(k, v)).join(' · ');

// 상태: { s 주, f 깬 층, pick, b, rr, pr, last, sel 고른 층, FL 층 정보 기억, scroll, me 내 캐릭터(전투력 계산), tk 칭호 선택권 수, titles 가진 칭호 }
export function twState(raw, old, me) {
  const st = towerFix(raw, Date.now()), same = old?.s === st.s;
  const T = { ...st, FL: same ? old.FL : new Map(), scroll: same ? old.scroll : null, me: me || old?.me || null };
  T.sel = same && old.sel ? Math.min(TOWER.maxF, old.sel) : Math.min(TOWER.maxF, towerNext(st));
  T.tk = me?.life?.twTk | 0; T.titles = me?.life?.titles || [];
  return T;
}
const floor = (T, n) => { let f = T.FL.get(n); if (!f) { f = towerSpec(T.s, n); T.FL.set(n, f); } return f; };
const floorThumb = f => f.raid ? `${IMG}${RAID_IMG[f.raid] || 'd-head'}.webp` : monImg(f.boss || f.mons[0]);
export const twPower = T => { try { return T.me ? raidDps(towerDerive(T.me, T)) : 0; } catch { return 0; } };   // 지금 탑 전투력 (카드 포함, 서버 /api/tower/start와 같은 값)

const leftTxt = T => { const ms = Math.max(0, towerSeasonEnd(T.s) - Date.now()), d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5); return d ? `${d}일 ${h}시간` : `${h}시간 ${Math.floor(ms % 36e5 / 6e4)}분`; };
export const twTag = T => `${T.s}주차 · ${leftTxt(T)} 뒤 초기화 · Lv.${TOWER.minLv}부터`;
export const twStartTxt = T => { if (towerDone(T)) return '🏆 꼭대기 정복!'; const nx = towerNext(T); return T.sel === nx ? `⚔️ ${nx}F 시작` : T.sel < nx ? `✓ ${T.sel}F 클리어함` : `⚔️ ${nx}F부터`; };

// ───────── 팝업 내용 ─────────
function sumHtml(T) {
  const pw = twPower(T), nx = Math.min(TOWER.maxF, towerNext(T)), need = towerNeed(nx), ok = pw >= need, near = pw >= need * .85;
  return `<div class="tw-sum">
    <span class="tw-s1"><small>이번 주</small><b>${T.f}<i>/${TOWER.maxF}F</i></b></span>
    <span class="tw-s1"><small>탑 전투력</small><b class="${ok ? 'ok' : near ? 'near' : 'low'}">${twPow(pw)}</b></span>
    <span class="tw-s1"><small>카드</small><b>${T.b.length}<i>장</i></b></span>
    <button type="button" class="tw-s1 tw-tkb${T.tk ? ' on' : ''}" data-tw="titles"><small>칭호 선택권</small><b>🎟️ ${T.tk}</b></button>
  </div>`;
}
export function twBody(T, test) {
  const rows = [];
  rows.push(`<div class="tw-cap"><i></i><span>👑</span><small>${TOWER.maxF}F 꼭대기 · 매주 일요일 0시 초기화</small></div>`);
  for (let n = TOWER.maxF; n >= 1; n--) rows.push(floorHtml(T, n));
  rows.push(`<div class="tw-base"><div class="tw-door"></div></div>`);
  return `<div class="tw-sumw">${sumHtml(T)}</div><div class="tw-view"><div class="tw-col">${rows.join('')}</div></div>
    <div class="tw-info">${infoHtml(T)}</div>
    ${test ? `<button type="button" class="tw-dev" data-tw="devpick">🧪 강화 카드 미리 보기 (테스트 서버)</button>` : ''}
    <div class="tw-layer" hidden></div>`;
}
function floorHtml(T, n) {
  const f = floor(T, n), cur = n === towerNext(T), done = n <= T.f, raid = f.type === 'raid', t = TOWER_TYPES[f.type], mile = f.reward.length > 1;
  const rw = (mile ? f.reward.filter(r => r.k !== 'gold') : f.reward).slice(0, 2).map(r => `<img src="${rwImg(r.k)}" alt="" loading="lazy">`).join('');
  const ax = f.affix.map(k => TOWER_AFFIX[k]?.i || '').join('');
  return `<button type="button" class="tw-fl${cur ? ' cur' : ''}${done ? ' done' : ''}${raid ? ' raid' : ''}${f.elite ? ' elite' : ''}${mile ? ' mile' : ''}${n === T.sel ? ' sel' : ''}" data-f="${n}" aria-label="${n}층">
    <span class="tw-bub mon"><img src="${floorThumb(f)}" alt="" loading="lazy"></span>
    <span class="tw-mid"><b>${n}F</b><small>${raid ? '레이드' : f.elite ? '엘리트' : esc(t.n)}</small>${ax ? `<span class="tw-ax">${ax}</span>` : ''}${done ? '<em>✓ 클리어</em>' : cur ? '<em class="now">도전!</em>' : ''}</span>
    <span class="tw-bub rew">${rw}</span>
  </button>`;
}
function infoHtml(T) {
  const f = floor(T, T.sel), t = TOWER_TYPES[f.type], next = towerNext(T), pw = twPower(T), need = towerNeed(T.sel);
  const list = f.raid ? [{ k: f.raid, raid: 1 }] : [...(f.boss ? [{ k: f.boss, boss: 1 }] : []), ...f.mons.map(k => ({ k }))];
  const mons = list.map(m => `<span class="tw-mon${m.boss || m.raid ? ' b' : ''}"><img src="${m.raid ? `${IMG}${RAID_IMG[m.k] || 'd-head'}.webp` : monImg(m.k)}" alt="" loading="lazy"><small>${esc(m.raid ? RAID_BOSS[m.k]?.n || '' : towerMonName(m.k))}${m.boss && f.type === 'boss3' ? ' ×3' : ''}</small></span>`).join('');
  const rew = f.reward.map(r => `<span class="tw-rw${r.k === 'tk' ? ' tk' : ''}"><img src="${rwImg(r.k)}" alt=""><small>${esc(rwTxt(r.k, r.n))}</small></span>`).join('');
  const goal = f.goal ? `${f.still ? '가만히 있는 ' : ''}몬스터 ${f.goal}마리${f.boss ? ' → 보스' : ''}` : f.boss ? `보스 ${f.boss.n}마리` : '';
  const ax = f.affix.map(k => { const a = TOWER_AFFIX[k]; return `<span class="tw-axc" style="--ac:${a.c}">${a.i} <b>${esc(a.n)}</b> ${esc(a.d)}</span>`; }).join('');
  const r = pw / need, pc = r >= 1.15 ? 'ok' : r >= 1 ? 'near' : 'low', pt = r >= 1.15 ? '여유 있어요' : r >= 1 ? '해 볼 만해요' : r >= .85 ? '아슬아슬해요' : '어려워요';
  return `<div class="tw-ih"><b>${T.sel}F</b><span class="tw-type${f.type === 'raid' ? ' raid' : f.elite ? ' elite' : ''}">${t.i} ${esc(t.n)}</span>${T.sel === Math.min(TOWER.maxF, next) || towerDone(T) ? '' : `<button type="button" class="tw-go" data-tw="cur">↓ ${next}F로</button>`}</div>
    <p class="tw-td">${esc(t.d)} <span class="tw-goal">🎯 ${goal} · ⏱ ${f.dur}초</span></p>
    ${ax ? `<div class="tw-axs">${ax}</div>` : ''}
    <div class="tw-pw ${pc}"><span>권장 탑 전투력 <b>${twPow(need)}</b></span><span>내 탑 전투력 <b>${twPow(pw)}</b> · ${pt}</span></div>
    <div class="tw-rows"><div><h5>몬스터</h5><div class="tw-mons">${mons}</div></div><div><h5>${T.sel <= T.f ? '보상 (이번 주 받음 ✓)' : '처음 깨면 (매주)'}</h5><div class="tw-rws">${rew}</div></div></div>`;
}
export function twRefresh(el, T, h) {   // 요약 · 정보 다시 (카드 · 칭호가 바뀐 뒤)
  const s = el.querySelector('.tw-sumw'); if (s) { s.innerHTML = sumHtml(T); h?.iconize?.(s); }
  const i = el.querySelector('.tw-info'); if (i) { i.innerHTML = infoHtml(T); h?.iconize?.(i); }
}

// ───────── 팝업이 열린 뒤: 스크롤 · 층 고르기 · 카드 고르기 · 정비하기 · 칭호 · 랭킹 ─────────
// h: { iconize(el), sfx(k), toast(t), onSel(), pick(fl, i) → 새 상태 | null, reroll(fl) → 새 상태 | null, title(id) → true, rank(w) → {top, me, s, n} }
export function twReady(el, T, h) {
  const view = el.querySelector('.tw-view');
  el.style.setProperty('--fh', Math.max(78, Math.round((view.clientHeight - 30) / 3)) + 'px');   // 처음엔 입구 윗부분 + 1~3층
  if (T.scroll == null) scrollToFloor(el, T, T.sel, false); else view.scrollTop = T.scroll;
  view.addEventListener('scroll', () => { T.scroll = view.scrollTop; }, { passive: true });
  el.addEventListener('click', e => {
    const fl = e.target.closest('[data-f]');
    if (fl && !e.target.closest('.tw-layer')) { select(el, T, +fl.dataset.f, h); return; }
    const a = e.target.closest('[data-tw]')?.dataset.tw; if (!a) return;
    if (a === 'cur') { select(el, T, Math.min(TOWER.maxF, towerNext(T)), h); scrollToFloor(el, T, T.sel, true); }
    if (a === 'devpick') pickOpen(el, T, h, true);
    if (a === 'pick') pickDo(el, T, h, +e.target.closest('[data-i]').dataset.i);
    if (a === 'reroll') rerollDo(el, T, h);
    if (a === 'pickx' || a === 'close') layerClose(el);
    if (a === 'titles') titleOpen(el, T, h);
    if (a === 'tpick') titleDo(el, T, h, e.target.closest('[data-id]').dataset.id);
    if (a === 'rk') rankOpen(el, T, h, e.target.closest('[data-w]').dataset.w);
  });
  if (T.pick) pickOpen(el, T, h);   // 고를 카드가 남아 있으면 그것부터
}
export function scrollToFloor(el, T, n, smooth) {
  const f = el.querySelector(`.tw-fl[data-f="${n}"]`), v = el.querySelector('.tw-view'); if (!f || !v) return;
  const y = n <= 2 ? v.scrollHeight : f.offsetTop - v.clientHeight + f.offsetHeight * 1.6 + 30;   // 1 · 2층이면 맨 아래(입구), 아니면 고른 층이 아래에서 두 번째쯤
  v.scrollTo({ top: Math.max(0, y), behavior: smooth ? 'smooth' : 'auto' }); T.scroll = v.scrollTop;
}
function select(el, T, n, h) {
  if (n === T.sel) return; T.sel = n;
  el.querySelectorAll('.tw-fl.sel').forEach(e => e.classList.remove('sel'));
  el.querySelector(`.tw-fl[data-f="${n}"]`)?.classList.add('sel');
  const info = el.querySelector('.tw-info'); info.innerHTML = infoHtml(T); h.iconize?.(info);
  h.sfx?.('click'); h.onSel?.();
}
const layer = (el, html, h) => { const L = el.querySelector('.tw-layer'); el.closest('.sheet')?.scrollTo({ top: 0 }); L.hidden = false; L.innerHTML = html; h?.iconize?.(L); L.scrollTop = 0; return L; };   // 창 맨 위로 (휴대폰에서 아래로 내려 둔 채 열면 카드가 화면 밖)
function layerClose(el) { const L = el.querySelector('.tw-layer'); if (!L) return; L.hidden = true; L.innerHTML = ''; }

// 강화 카드 고르기 (층을 깨면 · 다시 들어와도 이것부터)
function cardHtml(o, i, dev) {
  const b = TOWER_BUFF_BY[o.id], g = TOWER_GRADES[o.g], combo = b.fx.length > 1;
  return `<button type="button" class="tw-pc g${o.g}" data-tw="pick" data-i="${i}" style="--gc:${g.c}"><span class="g">${g.n}</span><span class="i">${b.i}</span><b>${esc(b.n)}</b>${b.fx.map(([k, vs]) => { const t = towerFxTxt(k, vs[o.g - 1]); return `<small>${esc(combo ? t : '+' + t.split(' +')[1])}</small>`; }).join('')}</button>`;
}
export function pickOpen(el, T, h, dev) {
  const fl = T.pick || T.f || 1, ops = towerPicks(T.s, fl, dev ? (T.devR = (T.devR | 0) + 1) : T.pr | 0);
  T.pk = { fl, ops, dev: !!dev }; const left = towerRerollLeft(T);
  layer(el, `<div class="tw-pk"><h4>✨ ${fl}F 클리어! 강화 카드 고르기</h4><p>이번 주 무한의 탑 안에서만 적용돼요 · 선택지는 모두 같아요</p>
    <div class="tw-pks">${ops.map((o, i) => cardHtml(o, i, dev)).join('')}</div>
    ${dev ? '<button type="button" class="tw-dev" data-tw="pickx">미리 보기 닫기</button>' : `<button type="button" class="tw-rr" data-tw="reroll"${left ? '' : ' disabled'}>🎲 다시 뽑기 <b>${left}/${TOWER.rerolls}</b></button><p class="tw-must">고르기 전에는 다음 층을 시작할 수 없어요</p>`}</div>`, h);
}
function pickDo(el, T, h, i) {
  const o = T.pk?.ops[i]; if (!o) return;
  h.sfx?.('click');
  if (T.pk.dev) { h.toast?.(`🧪 미리 보기: ${towerBuffTxt(o.id, o.g)} (저장 안 함)`); return layerClose(el); }
  if (T.pk.busy) return; T.pk.busy = true;
  el.querySelectorAll('.tw-pc').forEach((b, k) => b.classList.toggle(k === i ? 'chosen' : 'faded', true));
  Promise.resolve(h.pick?.(T.pk.fl, i)).then(st => { if (T.pk) T.pk.busy = false; if (!st) { el.querySelectorAll('.tw-pc').forEach(b => b.classList.remove('chosen', 'faded')); return; } Object.assign(T, st); T.pk = null; setTimeout(() => { layerClose(el); twRefresh(el, T, h); h.onSel?.(); }, 420); });
}
function rerollDo(el, T, h) {
  if (!T.pk || T.pk.busy || !towerRerollLeft(T)) return; T.pk.busy = true; h.sfx?.('click');
  Promise.resolve(h.reroll?.(T.pk.fl)).then(st => { if (T.pk) T.pk.busy = false; if (!st) return; Object.assign(T, st); el.querySelector('.tw-pks')?.classList.add('spin'); setTimeout(() => pickOpen(el, T, h), 260); });
}

// 정비하기: 이번 주 카드 · 합친 효과 · 다시 뽑기 · 지난 주 기록
export function prepOpen(el, T, h) {
  const fx = towerFx(T), base = T.me ? (() => { try { return raidDps(towerDerive(T.me, { b: [] })); } catch { return 0; } })() : 0, pw = twPower(T);
  const cnt = new Map(); for (const [id, g] of T.b) { const k = id + ':' + g; cnt.set(k, (cnt.get(k) || 0) + 1); }
  const cards = [...cnt].sort((a, b) => +b[0].split(':')[1] - +a[0].split(':')[1]).map(([k, n]) => { const [id, g] = k.split(':'), b = TOWER_BUFF_BY[id], G = TOWER_GRADES[g];
    return `<span class="tw-mc" style="--gc:${G?.c}"><i>${b?.i || ''}</i><b>${esc(b?.n || id)}</b><small>${G?.n || ''}${n > 1 ? ` ×${n}` : ''}</small></span>`; }).join('');
  layer(el, `<div class="tw-box"><h4>🛠️ 정비하기</h4>
    <div class="tw-pw2"><span>기본 <b>${twPow(base)}</b></span><span class="ar">→</span><span>카드 포함 <b>${twPow(pw)}</b></span><span class="x">×${base ? (pw / base).toFixed(2) : '1.00'}</span></div>
    <h5>이번 주 강화 카드 ${T.b.length}장</h5>${cards ? `<div class="tw-mcs">${cards}</div>` : '<p class="tw-none">아직 고른 카드가 없어요. 층을 깨면 고를 수 있어요</p>'}
    ${Object.keys(fx).length ? `<h5>합친 효과</h5><div class="tw-fxs">${Object.entries(fx).map(([k, v]) => `<span>${esc(towerFxTxt(k, k === 'cdr' ? Math.min(TOWER.cdrMax, v) : v))}${k === 'cdr' && v > TOWER.cdrMax ? ` (최대 ${TOWER.cdrMax}%)` : ''}</span>`).join('')}</div>` : ''}
    <ul class="tw-tips"><li>🎲 다시 뽑기 이번 주 <b>${towerRerollLeft(T)}/${TOWER.rerolls}</b>번 남음</li><li>⚔️ 탑 안에서는 기간제 버프(분수 · 쿠폰 · 마을 사건)가 빠지고, 버프 스킬 대신 카드로 세져요</li><li>🔄 매주 일요일 0시에 층 · 카드가 처음으로 (칭호 · 받은 보상은 그대로)</li>${T.last?.f ? `<li>📜 지난 주(${T.last.s}주차) 기록 <b>${T.last.f}F</b></li>` : ''}</ul>
    <button type="button" class="tw-x" data-tw="close">닫기</button></div>`, h);
}
// 탑 칭호 선택권 (30F 보상)
function titleOpen(el, T, h) {
  const own = new Set(T.titles), all = TOWER_TITLES.every(id => own.has(id));
  layer(el, `<div class="tw-box"><h4>🎟️ 탑 칭호 선택권 <b class="tw-tkn">${T.tk}장</b></h4>
    <p class="tw-sub">무한의 탑 30F를 깨면 매주 1장 · 아래 칭호 중 하나를 골라 가져요 (효과는 가지고만 있으면 붙어요)${all ? `<br>다 모았어요! 다음 선택권은 장비 파편 ${twPow(TOWER_TK_SHARD)}으로 바뀌어요` : ''}</p>
    <div class="tw-tts">${TOWER_TITLES.map(id => { const t = TITLE_BY[id], has = own.has(id);
      return `<button type="button" class="tw-tt${has ? ' has' : ''}" data-tw="tpick" data-id="${id}"${has || !T.tk ? ' disabled' : ''}><b>「${esc(t?.n || id)}」</b><small>${esc(fxLine(t?.fx))}</small><em>${has ? '✓ 가짐' : T.tk ? '고르기' : '선택권 필요'}</em></button>`; }).join('')}</div>
    <button type="button" class="tw-x" data-tw="close">닫기</button></div>`, h);
}
function titleDo(el, T, h, id) {
  if (!T.tk || T.ttBusy) return; T.ttBusy = true; h.sfx?.('click');
  Promise.resolve(h.title?.(id)).then(ok => { T.ttBusy = false; if (!ok) return; T.tk--; T.titles = [...T.titles, id]; titleOpen(el, T, h); twRefresh(el, T, h); });
}
// 주간 랭킹
export function rankOpen(el, T, h, w = 'cur') {
  const L = layer(el, `<div class="tw-box"><h4>🏆 무한의 탑 주간 랭킹</h4><div class="tw-rkt"><button type="button" data-tw="rk" data-w="cur" class="${w === 'cur' ? 'on' : ''}">이번 주</button><button type="button" data-tw="rk" data-w="last" class="${w === 'last' ? 'on' : ''}">지난 주</button></div><div class="tw-rkl"><p class="tw-none">불러오는 중…</p></div><button type="button" class="tw-x" data-tw="close">닫기</button></div>`, h);
  Promise.resolve(h.rank?.(w)).then(r => {
    const box = L.querySelector('.tw-rkl'); if (!box) return;
    if (!r) { box.innerHTML = '<p class="tw-none">랭킹을 불러오지 못했어요</p>'; return; }
    const row = (x, i, me) => `<li class="${me ? 'me' : ''}${i < 3 ? ' t' + (i + 1) : ''}" data-pid="${x.id}"><span class="r">${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</span><span class="n">${esc(x.nick)} <small>Lv.${x.lv}</small></span><b>${x.f}F</b></li>`;
    box.innerHTML = r.top.length ? `<p class="tw-sub">${r.s}주차 · 도전 ${r.n}명 · 같은 층이면 먼저 오른 사람 · 1위는 👑 탑의 지배자 왕관</p><ol>${r.top.map((x, i) => row(x, i, x.id === r.me?.id)).join('')}</ol>${r.me && r.me.rank > r.top.length ? `<ol class="mine">${row(r.me, r.me.rank - 1, true)}</ol>` : ''}` : '<p class="tw-none">아직 아무도 오르지 않았어요. 첫 번째 주인공이 되어 보세요!</p>';
    h.iconize?.(box);
  });
}

// ───────── 모양 (건물 팝업 .bs.tw 안에서만) ─────────
export function twCss() {
  if (document.getElementById('twCss')) return;
  const st = document.createElement('style'); st.id = 'twCss';
  st.textContent = `
.bs.tw{position:relative}
.bs.tw .tw-view{position:relative;height:min(46vh,380px);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;scrollbar-width:none;border-radius:14px;
  background:radial-gradient(circle at 20% 15%,rgba(255,255,255,.7) 0 1px,transparent 2px),radial-gradient(circle at 70% 40%,rgba(255,255,255,.5) 0 1px,transparent 2px),radial-gradient(circle at 40% 70%,rgba(255,255,255,.4) 0 1px,transparent 2px),linear-gradient(#1b1640,#3a2f6e 55%,#7b6aa8);
  background-size:120px 140px,90px 110px,150px 170px,100% 100%;background-attachment:local;box-shadow:inset 0 0 0 2px rgba(0,0,0,.15)}
.bs.tw .tw-view::-webkit-scrollbar{display:none}
.bs.tw .tw-col{width:min(92%,380px);margin:0 auto;display:flex;flex-direction:column}
.bs.tw .tw-cap{position:relative;height:110px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;color:#fff;padding-bottom:8px}
.bs.tw .tw-cap i{position:absolute;bottom:0;left:50%;transform:translateX(-50%);border-left:80px solid transparent;border-right:80px solid transparent;border-bottom:84px solid #5b4b86}
.bs.tw .tw-cap span{position:relative;font-size:28px;font-weight:900;color:#ffe68a;text-shadow:0 0 12px #ffcc33,0 2px 0 #000}
.bs.tw .tw-cap small{position:relative;font-size:10px;opacity:.85}
.bs.tw .tw-fl{position:relative;height:auto;aspect-ratio:720/331;border:0;padding:0 8% 6.5%;cursor:pointer;display:grid;grid-template-columns:1fr auto 1fr;align-items:end;gap:4px;font:inherit;color:#fff;min-height:0;background:none;margin-top:-3px}   /* 2026-12-13 사용자 그림: 한 층 = tw-floor.webp */
.bs.tw .tw-fl::before{content:"";position:absolute;inset:0;background:url(${IMG}tw-floor.webp) center/100% 100% no-repeat;pointer-events:none}
.bs.tw .tw-fl.raid::before{background-image:url(${IMG}tw-floor-raid.webp)}   /* 2026-12-13 사용자 그림: 레이드 층 */
.bs.tw .tw-fl.done::before{filter:saturate(.45) brightness(.82)}
.bs.tw .tw-fl.cur::before{filter:drop-shadow(0 0 3px #ffd84a) drop-shadow(0 0 8px rgba(255,216,74,.8))}
.bs.tw .tw-fl.sel .tw-mid{background:rgba(255,216,74,.96);color:#3a2a00}
.bs.tw .tw-mid{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;padding:3px 8px;border-radius:10px;background:rgba(20,14,40,.78);min-width:64px;margin-bottom:2%}
.bs.tw .tw-mid b{font-size:17px;font-weight:900;line-height:1.05}.bs.tw .tw-mid small{font-size:10.5px;opacity:.92;white-space:nowrap}
.bs.tw .tw-mid em{font-style:normal;font-size:10.5px;font-weight:800;color:#9ef0a2}.bs.tw .tw-mid em.now{color:#ffd84a}.bs.tw .tw-fl.sel .tw-mid em{color:#7a4d00}
.bs.tw .tw-bub{position:relative;z-index:2;justify-self:center;display:flex;align-items:center;justify-content:center;gap:2px;height:min(36%,56px);margin-bottom:9%;aspect-ratio:1;border-radius:50%;background:rgba(255,255,255,.92);box-shadow:0 3px 0 rgba(0,0,0,.3)}
.bs.tw .tw-bub.rew{border-radius:14px;background:rgba(255,244,214,.95)}
.bs.tw .tw-bub img{max-width:78%;max-height:78%;object-fit:contain;filter:drop-shadow(0 1px 0 #000) drop-shadow(0 -1px 0 #000) drop-shadow(1px 0 0 #000) drop-shadow(-1px 0 0 #000)}
.bs.tw .tw-bub.rew img{max-width:46%;max-height:62%}.bs.tw .tw-bub.rew img:only-child{max-width:70%;max-height:70%}
.bs.tw .tw-base{height:28px;margin:-6px -40px 0;background:linear-gradient(#5f9f52,#4a8240);border-radius:50% 50% 0 0 / 14px 14px 0 0}   /* 2026-12-13 층 그림에 문이 있어서 바닥은 풀밭만 */
.bs.tw .tw-door{display:none}
.bs.tw .tw-info{margin-top:10px;background:#fff;border:2px solid #e7d9bd;border-radius:14px;padding:10px}
.bs.tw .tw-ih{display:flex;align-items:center;gap:8px}.bs.tw .tw-ih>b{font-size:19px;font-weight:900}
.bs.tw .tw-type{font-size:12px;font-weight:800;padding:3px 9px;border-radius:999px;background:#ece6ff;color:#4a3a8a}.bs.tw .tw-type.raid{background:#ffe3df;color:#a8312a}
.bs.tw .tw-go{margin-left:auto;border:0;background:#3a2f6e;color:#fff;font:inherit;font-size:12px;font-weight:800;padding:5px 10px;border-radius:999px;cursor:pointer}
.bs.tw .tw-td{margin:5px 0 6px;font-size:12px;color:#6b5f55}.bs.tw .tw-td i{color:#b07a00;font-style:normal}
.bs.tw .tw-rows{display:grid;grid-template-columns:1fr auto;gap:10px}.bs.tw .tw-rows h5{margin:0 0 3px;font-size:11px;color:#9a8a75}
.bs.tw .tw-mons,.bs.tw .tw-rws{display:flex;gap:6px;flex-wrap:wrap}
.bs.tw .tw-mon,.bs.tw .tw-rw{display:flex;flex-direction:column;align-items:center;width:56px}
.bs.tw .tw-mon img,.bs.tw .tw-rw img{width:42px;height:42px;object-fit:contain;background:#f3ede0;border-radius:10px;padding:3px}
.bs.tw .tw-mon.b img{background:#ffe7c2;box-shadow:inset 0 0 0 2px #e8a23a}
.bs.tw .tw-mon small,.bs.tw .tw-rw small{font-size:10px;line-height:1.15;text-align:center;color:#4a4036;margin-top:2px;word-break:keep-all}
.bs.tw .tw-buffs{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.bs.tw .tw-buffs span{font-size:11px;font-weight:700;padding:2px 7px;border-radius:999px;background:#f5f0ff;box-shadow:inset 0 0 0 1.5px var(--gc)}
.bs.tw .tw-dev{display:block;margin:6px auto 0;border:0;background:none;color:#7a6a9a;font:inherit;font-size:12px;text-decoration:underline;cursor:pointer}
.bs.tw .bs-foot{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.bs.tw .bs-foot .bb{width:auto;margin:0}
.bs.tw .tw-layer{position:absolute;inset:0;z-index:5;background:rgba(8,6,20,.82);border-radius:inherit;display:grid;place-items:center;padding:16px}.bs.tw .tw-layer[hidden]{display:none}
.bs.tw .tw-pk{width:100%;max-width:380px;text-align:center;color:#fff}.bs.tw .tw-pk h4{margin:0 0 4px;font-size:18px;color:#fff}.bs.tw .tw-pk>p{margin:0 0 14px;font-size:12px;opacity:.8}
.bs.tw .tw-pks{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.bs.tw .tw-pc{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:14px 4px 12px;border-radius:16px;border:3px solid var(--gc);background:linear-gradient(#fffdf6,#f1e8d6);font:inherit;color:#2a2233;cursor:pointer}
.bs.tw .tw-pc .g{position:absolute;top:-10px;left:50%;transform:translateX(-50%);background:var(--gc);color:#fff;font-size:11px;font-weight:800;padding:1px 8px;border-radius:999px}
.bs.tw .tw-pc .i{font-size:28px}.bs.tw .tw-pc b{font-size:13px}.bs.tw .tw-pc small{font-size:14px;font-weight:900;color:#1f7a3a}
.bs.tw .tw-pk .tw-must{margin-top:12px;font-size:12px;color:#ffd84a}
.bs.tw .tw-sumw{margin-bottom:8px}
.bs.tw .tw-sum{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.bs.tw .tw-s1{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:6px 2px;border-radius:12px;background:#fff;border:2px solid #e7d9bd;font:inherit;color:#2a2233;min-width:0}
.bs.tw .tw-s1 small{font-size:10.5px;color:#8a7a66;white-space:nowrap}.bs.tw .tw-s1 b{font-size:16px;font-weight:900;line-height:1.1;white-space:nowrap}.bs.tw .tw-s1 b i{font-style:normal;font-size:11px;opacity:.6;margin-left:1px}
.bs.tw .tw-s1 b.ok{color:#1f8a3a}.bs.tw .tw-s1 b.near{color:#c27a00}.bs.tw .tw-s1 b.low{color:#c0392b}
.bs.tw .tw-tkb{cursor:pointer}.bs.tw .tw-tkb.on{border-color:#e8a21b;background:linear-gradient(#fff8e0,#ffeebc);animation:twTk 1.6s ease-in-out infinite}
@keyframes twTk{50%{box-shadow:0 0 0 3px rgba(232,162,27,.35)}}
.bs.tw .tw-ax{font-size:11px;line-height:1;letter-spacing:-1px}
.bs.tw .tw-fl.elite .tw-mid{box-shadow:inset 0 0 0 2px #b58cff}
.bs.tw .tw-fl.mile .tw-bub.rew{background:linear-gradient(#fff3c4,#ffd978);box-shadow:0 3px 0 rgba(0,0,0,.3),0 0 0 2px #e8a21b}
.bs.tw .tw-type.elite{background:#efe2ff;color:#6a3fb0}
.bs.tw .tw-goal{display:inline-block;font-weight:800;color:#3a2f6e}
.bs.tw .tw-axs{display:flex;flex-direction:column;gap:4px;margin:0 0 6px}
.bs.tw .tw-axc{font-size:11.5px;padding:4px 8px;border-radius:9px;background:color-mix(in srgb,var(--ac) 12%,#fff);box-shadow:inset 3px 0 0 var(--ac);color:#3a3330}.bs.tw .tw-axc b{color:var(--ac)}
.bs.tw .tw-pw{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 10px;font-size:11.5px;padding:5px 8px;border-radius:9px;margin-bottom:8px;background:#f6f3ea}
.bs.tw .tw-pw.ok{background:#e6f6e9;color:#1f6a33}.bs.tw .tw-pw.near{background:#fff4dc;color:#8a5a00}.bs.tw .tw-pw.low{background:#fde8e5;color:#9a2c22}
.bs.tw .tw-rw.tk img{background:#fff1c9;box-shadow:inset 0 0 0 2px #e8a21b}
.bs.tw .tw-pc.g4{background:linear-gradient(#fff8e2,#ffe7a8);box-shadow:0 0 14px rgba(232,162,27,.7)}.bs.tw .tw-pc.g3{background:linear-gradient(#fbf6ff,#ecdfff)}
.bs.tw .tw-pc small{font-size:12px;font-weight:900;color:#1f7a3a;line-height:1.15}
.bs.tw .tw-pc.chosen{transform:scale(1.07);transition:transform .2s}.bs.tw .tw-pc.faded{opacity:.35;transition:opacity .2s}
.bs.tw .tw-pks.spin{animation:twSpin .26s ease-in}@keyframes twSpin{to{transform:rotateY(90deg);opacity:.2}}
.bs.tw .tw-rr{margin-top:12px;border:0;border-radius:999px;padding:7px 16px;background:#ffd84a;color:#3a2a00;font:inherit;font-weight:900;cursor:pointer}.bs.tw .tw-rr[disabled]{opacity:.4;cursor:default}
.bs.tw .tw-layer{overflow-y:auto;place-items:start center;padding-top:clamp(16px,8vh,90px)}
.bs.tw .tw-box{width:100%;max-width:420px;background:#fffaf0;color:#2a2233;border-radius:16px;padding:14px;margin:auto}
.bs.tw .tw-box h4{margin:0 0 6px;font-size:17px}.bs.tw .tw-box h5{margin:10px 0 5px;font-size:12px;color:#8a7a66}
.bs.tw .tw-sub{margin:0 0 8px;font-size:11.5px;color:#6b5f55}.bs.tw .tw-none{font-size:12px;color:#8a7a66;text-align:center;margin:10px 0}
.bs.tw .tw-pw2{display:flex;align-items:center;justify-content:center;gap:8px;padding:8px;border-radius:12px;background:#efe8ff;font-size:12px}.bs.tw .tw-pw2 b{font-size:15px}.bs.tw .tw-pw2 .x{font-weight:900;color:#6a3fb0}.bs.tw .tw-pw2 .ar{opacity:.5}
.bs.tw .tw-mcs{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:5px}
.bs.tw .tw-mc{display:flex;flex-direction:column;align-items:center;padding:5px 2px;border-radius:10px;background:#fff;box-shadow:inset 0 0 0 2px var(--gc)}.bs.tw .tw-mc i{font-style:normal;font-size:18px}.bs.tw .tw-mc b{font-size:11.5px}.bs.tw .tw-mc small{font-size:10px;color:#6b5f55}
.bs.tw .tw-fxs{display:flex;flex-wrap:wrap;gap:4px}.bs.tw .tw-fxs span{font-size:11.5px;font-weight:700;padding:2px 8px;border-radius:999px;background:#e6f6e9;color:#1f6a33}
.bs.tw .tw-tips{margin:10px 0 0;padding-left:0;list-style:none;font-size:11.5px;color:#4a4036;display:flex;flex-direction:column;gap:3px}
.bs.tw .tw-x{display:block;margin:12px auto 0;border:0;border-radius:999px;padding:7px 22px;background:#3a2f6e;color:#fff;font:inherit;font-weight:800;cursor:pointer}
.bs.tw .tw-tkn{font-size:13px;background:#e8a21b;color:#fff;border-radius:999px;padding:1px 8px;vertical-align:middle}
.bs.tw .tw-tts{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.bs.tw .tw-tt{display:flex;flex-direction:column;align-items:center;gap:2px;padding:9px 4px;border-radius:12px;border:2px solid #e8a21b;background:#fff;font:inherit;color:#2a2233;cursor:pointer;text-align:center}
.bs.tw .tw-tt b{font-size:12.5px;word-break:keep-all}.bs.tw .tw-tt small{font-size:11px;color:#1f6a33;font-weight:700}.bs.tw .tw-tt em{font-style:normal;font-size:11px;font-weight:800;color:#b07a00}
.bs.tw .tw-tt.has{border-color:#9ad0a5;background:#eef8f0}.bs.tw .tw-tt.has em{color:#1f8a3a}.bs.tw .tw-tt[disabled]{cursor:default}.bs.tw .tw-tt[disabled]:not(.has){opacity:.75}
.bs.tw .tw-rkt{display:flex;gap:6px;margin-bottom:8px}.bs.tw .tw-rkt button{flex:1;border:0;border-radius:999px;padding:6px;background:#eee6d6;font:inherit;font-weight:800;cursor:pointer}.bs.tw .tw-rkt button.on{background:#3a2f6e;color:#fff}
.bs.tw .tw-rkl ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:3px}.bs.tw .tw-rkl ol.mine{margin-top:6px;border-top:2px dashed #e7d9bd;padding-top:6px}
.bs.tw .tw-rkl li{display:grid;grid-template-columns:34px 1fr auto;align-items:center;gap:6px;padding:6px 8px;border-radius:10px;background:#fff;font-size:12.5px}
.bs.tw .tw-rkl li .r{font-weight:900;text-align:center}.bs.tw .tw-rkl li .n{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bs.tw .tw-rkl li .n small{color:#8a7a66}.bs.tw .tw-rkl li b{font-size:14px;color:#3a2f6e}
.bs.tw .tw-rkl li.t1{background:#fff3c4}.bs.tw .tw-rkl li.me{box-shadow:inset 0 0 0 2px #3a8ee6}
@media (max-width:760px){.bs.tw .tw-view{height:min(40vh,340px)}.bs.tw .tw-s1 b{font-size:14px}.bs.tw .tw-rows{grid-template-columns:1fr}.bs.tw .tw-pc{padding:12px 2px 10px}.bs.tw .tw-pc b{font-size:12px}.bs.tw .tw-pc small{font-size:11px}}
`;
  document.head.append(st);
}
