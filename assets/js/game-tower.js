// 🗼 무한의 탑 — 메인 화면(로비). 2026-12-08 처음 · 2026-12-20 전면 설계 · 2026-12-20 UI 다시 (사용자: 휴대폰 먼저 → PC로 넓힘, 구구절절 금지 = 설명은 i 아이콘 · 작은 글씨)
// 다른 건물처럼 건물 팝업(bsOpen) 안에 들어감. game.html towerSheet가 부름
//   휴대폰: 요약 줄 → 탑(위로 끌어 올려 위층 구경) → 고른 층 카드 / PC: 왼쪽 탑 · 오른쪽 요약 + 층 카드
//   foot(시작 · 정비 · 랭킹 · 나가기)는 game.html이 bbtn으로
// 카드 고르기 · 정비 · 칭호 · 랭킹 · 고급 자원은 화면 전체를 어둡게 덮는 창(ov, body에 붙음)
// 규칙(층 유형 · 특성 · 카드 · 주간 배치 · 보상)은 game-tower-rules.js — 서버와 같이 쓰는 파일
import { TOWER, TOWER_TYPES, TOWER_AFFIX, TOWER_GRADES, TOWER_BUFF_BY, TOWER_REW_N, TOWER_TK_SHARD, TOWER_RTK, towerRtkN, towerBuffTxt, towerFxTxt, towerFx, towerSeasonEnd, towerPicks, towerFix, towerNext, towerCanStart, towerDone, towerRerollLeft, towerMonName, towerSpec, towerDerive, towerNeed, towerPetOn, towerPet, towerTkList } from './game-tower-rules.js';
import { RAID_BOSS, TITLES, TITLE_GROUPS, raidDps, fxText } from './game-rules.js';
import { MAT_BY } from './game-life.js';
export { TOWER, TOWER_REW_N, TOWER_AFFIX, towerNext, towerCanStart, towerDone, towerSpec, towerDerive, towerBuffTxt, towerPetOn };

const IMG = 'assets/img/town/';
const RAID_IMG = { rdragon: 'd-head', ogre: 'og-head', lich: 'lk-head', mirror: 'mw-idle' };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const monImg = k => `${IMG}mon-${k}.webp`;
const rwImg = k => `${IMG}${TOWER_REW_N[k]?.[0] || 'ev-pouch'}.webp`;
export const twPow = v => v >= 1e8 ? `${Math.round(v / 1e7) / 10}억` : v >= 1e4 ? `${Math.round(v / 1e4).toLocaleString()}만` : String(Math.round(v));
const rwN = (k, n) => k === 'gold' ? twPow(n) : k === 'shard' ? twPow(n) : n > 1 ? `×${n}` : '';
const rwTxt = (k, n) => k === 'gold' ? `골드 ${twPow(n)}` : k === 'shard' ? `장비 파편 ${twPow(n)}` : `${TOWER_REW_N[k]?.[1] || k}${n > 1 ? ` ×${n}` : ''}`;
const itip = t => `<button type="button" class="itip" aria-label="설명" data-tip="${esc(t)}">i</button>`;   // game.html과 같은 i 아이콘 (누르면 말풍선)

let H = {};   // game.html이 넘겨줌: { iconize, sfx, toast }
export function twInit(h) { H = { ...H, ...h }; twCss(); }

// 상태: { s 주, f 깬 층, pick, b, rr, pr, last, sel 고른 층, FL 층 정보 기억, scroll, me 내 캐릭터, tk 칭호 선택권 수 }
export function twState(raw, old, me) {
  const st = towerFix(raw, Date.now()), same = old?.s === st.s;
  const T = { ...st, FL: same ? old.FL : new Map(), scroll: same ? old.scroll : null, me: me || old?.me || null };
  T.sel = same && old.sel ? Math.min(TOWER.maxF, old.sel) : Math.min(TOWER.maxF, towerNext(st));
  T.tk = me?.life?.twTk | 0;
  return T;
}
const floor = (T, n) => { let f = T.FL.get(n); if (!f) { f = towerSpec(T.s, n); T.FL.set(n, f); } return f; };
const floorThumb = f => f.raid ? `${IMG}${RAID_IMG[f.raid] || 'd-head'}.webp` : monImg(f.boss?.k || f.mons[0]);   // f = towerSpec (boss = {k, n, hp})
export const twPower = T => { try { return T.me ? raidDps(towerDerive(T.me, T)) : 0; } catch { return 0; } };   // 지금 탑 전투력 (카드 포함, 펫 능력 빼고)

const leftTxt = T => { const ms = Math.max(0, towerSeasonEnd(T.s) - Date.now()), d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5); return d ? `${d}일 ${h}시간` : `${h}시간 ${Math.floor(ms % 36e5 / 6e4)}분`; };
export const twTag = T => `${T.s}주차 · ${leftTxt(T)} 뒤 초기화`;
export const twStartTxt = T => { if (towerDone(T)) return '🏆 꼭대기 정복!'; const nx = towerNext(T); return T.sel === nx ? `⚔️ ${nx}F 도전` : T.sel < nx ? `✓ ${T.sel}F 클리어` : `⚔️ ${nx}F부터`; };

// ───────── 팝업 내용 ─────────
function hudHtml(T) {
  return `<div class="tw-hud">
    <span class="tw-h"><i>🏆</i><b>${T.f}<small>/${TOWER.maxF}F</small></b></span>
    <span class="tw-h"><i>⚔️</i><b>${twPow(twPower(T))}</b></span>
    <span class="tw-h"><i>🃏</i><b>${T.b.length}<small>장</small></b></span>
    ${T.tk ? `<button type="button" class="tw-h tk" data-tw="titles"><i>🎟️</i><b>${T.tk}</b></button>` : ''}
    ${itip('매주 일요일 0시에 층 · 카드가 처음으로 · 탑 안은 기간제 버프 · 음식 효과 · 물약 없음 · 들어갈 때 체력 가득 · 펫 능력은 들어가자마자 켜짐')}
  </div>`;
}
// 탑 배경: 위로 갈수록 밤하늘 (별 · 달) → 아래는 노을 · 구름 (층마다 구름 몇 개, 정해진 자리)
function skyHtml() {
  return `<div class="tw-sky" aria-hidden="true"><i class="tw-moon"></i></div>`;
}
export function twBody(T, test) {
  const rows = [`<div class="tw-cap"><span>👑</span><small>${TOWER.maxF}F</small></div>`];
  for (let n = TOWER.maxF; n >= 1; n--) rows.push(floorHtml(T, n));
  rows.push(`<div class="tw-base"></div>`);
  return `<div class="tw-main"><div class="tw-l"><div class="tw-view">${skyHtml()}<div class="tw-col">${rows.join('')}</div></div></div>
    <div class="tw-r"><div class="tw-hudw">${hudHtml(T)}</div><div class="tw-info">${infoHtml(T)}</div><div class="tw-nxw">${nextHtml(T)}</div>
    ${test ? `<div class="tw-devs"><button type="button" data-tw="devpick">🧪 카드 미리 보기</button><button type="button" data-x="twreset">🧪 처음부터</button><button type="button" data-x="twskip">🧪 층 정하기</button></div>` : ''}</div></div>`;
}
function floorHtml(T, n) {
  const f = floor(T, n), cur = n === towerNext(T), done = n <= T.f, raid = f.type === 'raid', t = TOWER_TYPES[f.type], mile = f.reward.length > 1;
  const rw = (mile ? f.reward.filter(r => r.k !== 'gold') : f.reward).slice(0, 2).map(r => `<img src="${rwImg(r.k)}" alt="" loading="lazy">`).join('');
  const ax = f.affix.map(k => TOWER_AFFIX[k]?.i || '').join('');
  return `<button type="button" class="tw-fl${cur ? ' cur' : ''}${done ? ' done' : ''}${raid ? ' raid' : ''}${f.elite ? ' elite' : ''}${mile ? ' mile' : ''}${n === T.sel ? ' sel' : ''}" data-f="${n}" aria-label="${n}층">
    <span class="tw-bub mon"><img src="${floorThumb(f)}" alt="" loading="lazy"></span>
    <span class="tw-mid"><b>${n}F</b><small>${esc(t.s || t.n)}${ax ? ` ${ax}` : ''}</small>${done ? '<em>✓</em>' : cur ? '<em class="now">도전!</em>' : ''}</span>
    <span class="tw-bub rew">${rw}</span>
  </button>`;
}
function infoHtml(T) {
  const f = floor(T, T.sel), t = TOWER_TYPES[f.type], next = Math.min(TOWER.maxF, towerNext(T)), pw = twPower(T), need = towerNeed(T.sel), done = T.sel <= T.f;
  const list = f.raid ? [{ k: f.raid, raid: 1 }] : [...(f.boss ? [{ k: f.boss.k, boss: 1 }] : []), ...f.mons.map(k => ({ k }))];
  const mons = list.map(m => `<span class="tw-ic${m.boss || m.raid ? ' b' : ''}" title="${esc(m.raid ? RAID_BOSS[m.k]?.n || '' : towerMonName(m.k))}"><img src="${m.raid ? `${IMG}${RAID_IMG[m.k] || 'd-head'}.webp` : monImg(m.k)}" alt="" loading="lazy">${m.boss && f.type === 'boss3' ? '<em>×3</em>' : ''}</span>`).join('');
  const rew = f.reward.map(r => `<span class="tw-ic rw${r.k === 'tk' ? ' tk' : ''}" title="${esc(rwTxt(r.k, r.n))}"><img src="${rwImg(r.k)}" alt="">${rwN(r.k, r.n) ? `<em>${rwN(r.k, r.n)}</em>` : ''}</span>`).join('');
  const goal = f.goal ? `몬스터 ${f.goal}${f.boss ? ' → 보스' : ''}` : f.boss ? `보스 ${f.boss.n}` : '';
  const ax = f.affix.map(k => { const a = TOWER_AFFIX[k]; return `<span class="tw-ax" style="--ac:${a.c}">${a.i} ${esc(a.n)}${itip(a.d)}</span>`; }).join('');
  const r = pw / need, pc = r >= 1.15 ? 'ok' : r >= 1 ? 'near' : r >= .85 ? 'warn' : 'low', w = Math.min(100, r / 1.5 * 100);
  return `<div class="tw-ih"><b>${T.sel}F</b><span class="tw-type${f.type === 'raid' ? ' raid' : f.elite ? ' elite' : ''}">${t.i} ${esc(t.n)}</span>${itip(t.d)}${T.sel === next || towerDone(T) ? '' : `<button type="button" class="tw-go" data-tw="cur">${next}F로</button>`}</div>
    <div class="tw-gl"><span>🎯 ${goal}</span><span>⏱ ${f.dur}초</span>${ax}</div>
    <div class="tw-mt ${pc}" title="내 탑 전투력 / 권장"><div class="tw-mtb"><i style="width:${w}%"></i><u></u></div><span><b>${twPow(pw)}</b> / 권장 ${twPow(need)}</span></div>
    <div class="tw-row"><div class="tw-ics">${mons}</div><div class="tw-ics rws${done ? ' got' : ''}">${done ? '<small class="tw-got">이번 주 받음 ✓</small>' : ''}${rew}</div></div>`;
}
function nextHtml(T) {   // PC 오른쪽: 앞으로 받을 큰 보상 (다음 5층 단위 두 곳)
  const out = []; for (let n = T.f + 1; n <= TOWER.maxF && out.length < 2; n++) { const f = floor(T, n); if (f.reward.length > 1) out.push(f); }
  if (!out.length) return '';
  return `<div class="tw-nx"><h5>다음 큰 보상</h5>${out.map(f => `<button type="button" class="tw-nxr" data-f="${f.n}"><b>${f.n}F</b><span>${f.reward.filter(r => r.k !== 'gold').map(r => `<span class="tw-ic sm${r.k === 'tk' ? ' tk' : ''}" title="${esc(rwTxt(r.k, r.n))}"><img src="${rwImg(r.k)}" alt="">${rwN(r.k, r.n) ? `<em>${rwN(r.k, r.n)}</em>` : ''}</span>`).join('')}</span></button>`).join('')}</div>`;
}
export function twRefresh(el, T) {   // 요약 · 정보 · 층 목록 다시 (카드 · 칭호가 바뀐 뒤)
  const s = el.querySelector('.tw-hudw'); if (s) { s.innerHTML = hudHtml(T); H.iconize?.(s); }
  const i = el.querySelector('.tw-info'); if (i) { i.innerHTML = infoHtml(T); H.iconize?.(i); }
  const n = el.querySelector('.tw-nxw'); if (n) { n.innerHTML = nextHtml(T); H.iconize?.(n); }
}

// ───────── 팝업이 열린 뒤: 스크롤 · 층 고르기 ─────────
// h: { onSel(), pick(fl, i) → 새 상태 | null, reroll(fl) → 새 상태 | null, title(id) → true, rank(w) → {top, me, s, n} }
export function twReady(el, T, h) {
  Object.assign(H, h); const view = el.querySelector('.tw-view');
  el.style.setProperty('--fh', Math.max(74, Math.round((view.clientHeight - 24) / 3)) + 'px');
  { const col = el.querySelector('.tw-col'), sky = el.querySelector('.tw-sky'); if (col && sky) sky.style.height = col.offsetHeight + 'px'; }   // 하늘 = 탑 전체 높이 (위 밤하늘 → 아래 노을)
  if (T.scroll == null) scrollToFloor(el, T, T.sel, false); else view.scrollTop = T.scroll;
  view.addEventListener('scroll', () => { T.scroll = view.scrollTop; }, { passive: true });
  el.addEventListener('click', e => {
    const fl = e.target.closest('[data-f]'); if (fl) { select(el, T, +fl.dataset.f); return; }
    const a = e.target.closest('[data-tw]')?.dataset.tw; if (!a) return;
    if (a === 'cur') { select(el, T, Math.min(TOWER.maxF, towerNext(T))); scrollToFloor(el, T, T.sel, true); }
    if (a === 'devpick') pickOpen(el, T, true);
    if (a === 'titles') titleOpen(el, T);
  });
  if (T.pick) pickOpen(el, T);   // 고를 카드가 남아 있으면 그것부터
}
export function scrollToFloor(el, T, n, smooth) {
  const f = el.querySelector(`.tw-fl[data-f="${n}"]`), v = el.querySelector('.tw-view'); if (!f || !v) return;
  const y = n <= 2 ? v.scrollHeight : f.offsetTop - v.clientHeight + f.offsetHeight * 1.6 + 24;
  v.scrollTo({ top: Math.max(0, y), behavior: smooth ? 'smooth' : 'auto' }); T.scroll = v.scrollTop;
}
function select(el, T, n) {
  if (n === T.sel) return; T.sel = n;
  el.querySelectorAll('.tw-fl.sel').forEach(e => e.classList.remove('sel'));
  el.querySelector(`.tw-fl[data-f="${n}"]`)?.classList.add('sel');
  const info = el.querySelector('.tw-info'); info.innerHTML = infoHtml(T); H.iconize?.(info);
  H.sfx?.('click'); H.onSel?.();
}

// ───────── 화면 전체를 덮는 창 (body에 붙음 → 배경 전체가 어두워짐) ─────────
function ov(html, cls = '') {
  let O = document.getElementById('twOv');
  if (!O) { O = document.createElement('div'); O.id = 'twOv'; document.body.append(O); O.addEventListener('click', e => { if (e.target === O && O.dataset.cl === '1') ovClose(); }); }
  O.className = cls; O.dataset.cl = cls.includes('must') ? '0' : '1'; O.hidden = false; O.innerHTML = `<div class="tw-box">${html}</div>`; H.iconize?.(O); return O;
}
export function ovClose() { const O = document.getElementById('twOv'); if (O) { O.hidden = true; O.innerHTML = ''; O.onclick = null; } }
const xBtn = '<button type="button" class="tw-x" data-o="x" aria-label="닫기">✕</button>';
const ovWire = (O, fn) => { O.onclick = e => { const b = e.target.closest('[data-o]'); if (!b) return; if (b.dataset.o === 'x') return ovClose(); fn(b.dataset.o, b); }; };

// 강화 카드 고르기 (층을 깨면 · 다시 들어와도 이것부터)
function cardHtml(o, i) {
  const b = TOWER_BUFF_BY[o.id], g = TOWER_GRADES[o.g];
  return `<button type="button" class="tw-pc g${o.g}" data-o="p${i}" style="--gc:${g.c}"><span class="g">${g.n}</span><span class="i">${b.i}</span><b>${esc(b.n)}</b>${b.fx.map(([k, vs]) => { const t = towerFxTxt(k, vs[o.g - 1]); return `<small>${esc(b.fx.length > 1 ? t : '+' + t.split(' +')[1])}</small>`; }).join('')}</button>`;
}
export function pickOpen(el, T, dev) {
  const fl = T.pick || T.f || 1, ops = towerPicks(T.s, fl, dev ? (T.devR = (T.devR | 0) + 1) : T.pr | 0), left = towerRerollLeft(T);
  T.pk = { fl, ops, dev: !!dev };
  const O = ov(`<h4>✨ ${fl}F 클리어!</h4><p class="tw-sub">강화 카드 한 장 · 이번 주 탑 안에서만</p>
    <div class="tw-pks">${ops.map(cardHtml).join('')}</div>
    ${dev ? '<button type="button" class="tw-lnk" data-o="x">미리 보기 닫기</button>' : `<button type="button" class="tw-rr" data-o="rr"${left ? '' : ' disabled'}>🎲 다시 뽑기 <b>${left}/${TOWER.rerolls}</b></button><br><button type="button" class="tw-lnk" data-o="x">나중에 고르기</button>`}`, dev ? 'pk' : 'pk must');
  ovWire(O, a => { if (a === 'rr') return rerollDo(el, T); if (a[0] === 'p') pickDo(el, T, +a.slice(1)); });
}
function pickDo(el, T, i) {
  const o = T.pk?.ops[i]; if (!o) return; H.sfx?.('click');
  if (T.pk.dev) { H.toast?.(`🧪 미리 보기: ${towerBuffTxt(o.id, o.g)} (저장 안 함)`); return ovClose(); }
  if (T.pk.busy) return; T.pk.busy = true;
  const O = document.getElementById('twOv'); O?.querySelectorAll('.tw-pc').forEach((b, k) => b.classList.add(k === i ? 'chosen' : 'faded'));
  Promise.resolve(H.pick?.(T.pk.fl, i)).then(st => { if (T.pk) T.pk.busy = false; if (!st) { O?.querySelectorAll('.tw-pc').forEach(b => b.classList.remove('chosen', 'faded')); return; } Object.assign(T, st); T.pk = null; setTimeout(() => { ovClose(); twRefresh(el, T); H.onSel?.(); }, 420); });
}
function rerollDo(el, T) {
  if (!T.pk || T.pk.busy || !towerRerollLeft(T)) return; T.pk.busy = true; H.sfx?.('click');
  Promise.resolve(H.reroll?.(T.pk.fl)).then(st => { if (T.pk) T.pk.busy = false; if (!st) return; Object.assign(T, st); document.querySelector('#twOv .tw-pks')?.classList.add('spin'); setTimeout(() => pickOpen(el, T), 240); });
}

// 정비하기: 이번 주 카드 · 합친 효과만 (짧게)
export function prepOpen(el, T) {
  const fx = towerFx(T), base = T.me ? (() => { try { return raidDps(towerDerive(T.me, { b: [] })); } catch { return 0; } })() : 0, pw = twPower(T);
  const cnt = new Map(); for (const [id, g] of T.b) { const k = id + ':' + g; cnt.set(k, (cnt.get(k) || 0) + 1); }
  const cards = [...cnt].sort((a, b) => +b[0].split(':')[1] - +a[0].split(':')[1]).map(([k, n]) => { const [id, g] = k.split(':'), b = TOWER_BUFF_BY[id], G = TOWER_GRADES[g];
    return `<span class="tw-mc" style="--gc:${G?.c}" title="${esc(towerBuffTxt(id, +g))}"><i>${b?.i || ''}</i><b>${esc(b?.n || id)}</b>${n > 1 ? `<em>×${n}</em>` : ''}</span>`; }).join('');
  const O = ov(`${xBtn}<h4>🛠️ 정비</h4>
    <div class="tw-pw2"><span>${twPow(base)}</span><i>→</i><b>${twPow(pw)}</b><em>×${base ? (pw / base).toFixed(2) : '1.00'}</em></div>
    ${cards ? `<div class="tw-mcs">${cards}</div>` : '<p class="tw-none">아직 카드가 없어요</p>'}
    ${Object.keys(fx).length ? `<div class="tw-fxs">${Object.entries(fx).map(([k, v]) => `<span>${esc(towerFxTxt(k, k === 'cdr' ? Math.min(TOWER.cdrMax, v) : v))}</span>`).join('')}</div>` : ''}
    <p class="tw-foot">🎲 다시 뽑기 ${towerRerollLeft(T)}/${TOWER.rerolls}${(() => { const p = T.me?.life?.pet, P = T.me ? towerPet(T.me) : null; return p?.cur && p.ab ? ` · ${P?.ok ? `${P.i || '🐾'} ${esc(P.n)} 들어가면 켜짐` : '🐾 펫 배고픔 (능력 꺼짐)'}` : ''; })()}${T.last?.f ? ` · 지난 주 ${T.last.f}F` : ''}</p>`);
  ovWire(O, () => {});
}
// 랭킹
export function rankOpen(el, T, w = 'cur') {
  const O = ov(`${xBtn}<h4>🏆 주간 랭킹 ${itip('가장 높은 층 · 같으면 먼저 오른 사람 · 이번 주 1위 = 👑 탑의 지배자 왕관')}</h4><div class="tw-rkt"><button type="button" data-o="cur" class="${w === 'cur' ? 'on' : ''}">이번 주</button><button type="button" data-o="last" class="${w === 'last' ? 'on' : ''}">지난 주</button></div><div class="tw-rkl"><p class="tw-none">불러오는 중…</p></div>`, 'rk');
  ovWire(O, a => rankOpen(el, T, a));
  Promise.resolve(H.rank?.(w)).then(r => {
    const box = O.querySelector('.tw-rkl'); if (!box) return;
    if (!r) { box.innerHTML = '<p class="tw-none">불러오지 못했어요</p>'; return; }
    const row = (x, i, me) => `<li class="${me ? 'me' : ''}${i < 3 ? ' t' + (i + 1) : ''}"><span class="r">${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</span><span class="n">${esc(x.nick)} <small>Lv.${x.lv}</small></span><b>${x.f}F</b></li>`;
    box.innerHTML = r.top.length ? `<ol>${r.top.map((x, i) => row(x, i, x.id === r.me?.id)).join('')}</ol>${r.me && r.me.rank > r.top.length ? `<ol class="mine">${row(r.me, r.me.rank - 1, true)}</ol>` : ''}<p class="tw-foot">${r.s}주차 · ${r.n}명</p>` : '<p class="tw-none">아직 아무도 오르지 않았어요</p>';
    H.iconize?.(box);
  });
}

// 칭호 선택권 (30F 보상): 전체 칭호 중 아직 없는 것 하나. 탑 창 · 가방 소모품 둘 다 → 고른 id를 돌려줌 (취소 null)
export function ttPick(owned, tk) {
  return new Promise(res => {
    const list = towerTkList(owned), S = { q: '', g: '', sel: null };
    const fxTxt = t => { try { return fxText(t.fx || {}) || '효과 없음'; } catch { return ''; } };
    const draw = () => {
      const q = S.q.trim(), L = list.filter(t => (!S.g || t.g === S.g) && (!q || t.n.includes(q) || fxTxt(t).includes(q)));
      const gs = TITLE_GROUPS.filter(g => list.some(t => t.g === g));
      const O = ov(`${xBtn}<h4>🎟️ 칭호 선택권 <b class="tw-tkn">${tk}장</b></h4>
        ${list.length ? `<input class="tw-q" type="search" placeholder="칭호 · 효과 찾기" value="${esc(S.q)}" data-o="q">
        <div class="tw-gch"><button type="button" data-o="g:" class="${S.g ? '' : 'on'}">전체 ${list.length}</button>${gs.map(g => `<button type="button" data-o="g:${esc(g)}" class="${S.g === g ? 'on' : ''}">${esc(g)}</button>`).join('')}</div>
        <ul class="tw-tl">${L.slice(0, 200).map(t => `<li><button type="button" data-o="t:${t.id}" class="${S.sel === t.id ? 'on' : ''}"><b>「${esc(t.n)}」</b><small>${esc(fxTxt(t))}</small><em>${esc(t.g)}</em></button></li>`).join('') || '<p class="tw-none">찾는 칭호가 없어요</p>'}</ul>
        <button type="button" class="tw-ok" data-o="ok"${S.sel && tk ? '' : ' disabled'}>${S.sel ? `「${esc(list.find(t => t.id === S.sel)?.n || '')}」 받기` : '칭호를 골라 주세요'}</button>` : `<p class="tw-none">모든 칭호를 가졌어요! 다음 선택권은 장비 파편 ${twPow(TOWER_TK_SHARD)}으로 바뀌어요</p>`}`, 'tt');
      ovWire(O, a => { if (a === 'ok') { ovClose(); return res(S.sel); } if (a.startsWith('g:')) { S.g = a.slice(2); S.sel = null; return draw(); } if (a.startsWith('t:')) { S.sel = a.slice(2); return draw(); } });
      const inp = O.querySelector('.tw-q'); if (inp) { inp.oninput = () => { S.q = inp.value; clearTimeout(S.tm); S.tm = setTimeout(() => { draw(); const n = document.querySelector('#twOv .tw-q'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 250); }; }
      const x = O.querySelector('[data-o="x"]'); if (x) x.addEventListener('click', () => res(null), { once: true });
    };
    draw();
  });
}
function titleOpen(el, T) {
  Promise.resolve(ttPick(T.me?.life?.titles || [], T.tk)).then(id => { if (!id) return; Promise.resolve(H.title?.(id)).then(ok => { if (ok) { T.tk--; twRefresh(el, T); } }); });
}
// 고급 자원 선택권: 고른 자원 id (취소 null)
export function rtkPick() {
  return new Promise(res => {
    let sel = null;
    const draw = () => {
      const O = ov(`${xBtn}<h4>💎 고급 자원 선택권</h4><div class="tw-rtk">${TOWER_RTK.map(id => `<button type="button" data-o="r:${id}" class="${sel === id ? 'on' : ''}"><img src="${IMG}item-${id}.webp" alt=""><b>${esc(MAT_BY[id]?.n || id)}</b><em>×${towerRtkN(id).toLocaleString()}</em></button>`).join('')}</div>
        <button type="button" class="tw-ok" data-o="ok"${sel ? '' : ' disabled'}>${sel ? `${esc(MAT_BY[sel]?.n || sel)} ×${towerRtkN(sel).toLocaleString()} 받기` : '자원을 골라 주세요'}</button>`, 'rtk');
      ovWire(O, a => { if (a === 'ok') { ovClose(); return res(sel); } if (a.startsWith('r:')) { sel = a.slice(2); draw(); } });
      O.querySelector('[data-o="x"]')?.addEventListener('click', () => res(null), { once: true });
    };
    draw();
  });
}

// ───────── 모양 (휴대폰 먼저, 761px 위 = PC) ─────────
export function twCss() {
  if (document.getElementById('twCss')) return;
  const st = document.createElement('style'); st.id = 'twCss';
  st.textContent = `
.bs.tw{position:relative}
.bs.tw .tw-main{display:flex;flex-direction:column;gap:8px}
.bs.tw .tw-l{order:2}.bs.tw .tw-r{display:contents}.bs.tw .tw-hudw{order:1}.bs.tw .tw-info{order:3}.bs.tw .tw-devs{order:4}
.bs.tw .tw-hud{display:flex;align-items:center;gap:6px}
.bs.tw .tw-h{flex:1;display:flex;align-items:center;justify-content:center;gap:4px;height:34px;border-radius:10px;background:#fff;border:1.5px solid #e7d9bd;font:inherit;color:#2a2233;min-width:0;padding:0 4px}
.bs.tw .tw-h i{font-style:normal;font-size:14px}.bs.tw .tw-h b{font-size:14px;font-weight:900;white-space:nowrap}.bs.tw .tw-h small{font-size:10px;opacity:.55;font-weight:700}
.bs.tw .tw-h.tk{flex:0 0 auto;padding:0 10px;cursor:pointer;border-color:#e8a21b;background:linear-gradient(#fff8e0,#ffe7a8);animation:twTk 1.6s ease-in-out infinite}
@keyframes twTk{50%{box-shadow:0 0 0 3px rgba(232,162,27,.35)}}
.bs.tw .tw-hud .itip{flex:0 0 auto}
/* 탑 */
.bs.tw .tw-view{position:relative;height:min(42dvh,360px);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;scrollbar-width:none;border-radius:16px;background:#0b1030;box-shadow:inset 0 0 0 1.5px rgba(0,0,0,.25)}
.bs.tw .tw-view::-webkit-scrollbar{display:none}
.bs.tw .tw-sky{position:absolute;left:0;right:0;top:0;height:var(--th,100%);pointer-events:none;background:#0b1030 url(${IMG}tw-sky.webp) center top/100% 100% no-repeat}   /* 2026-12-20 코드 그림 하늘 (scripts/img-export/tower-sky.py) */
.bs.tw .tw-moon{position:absolute;top:28px;left:5%;width:46px;height:46px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fffbe6,#f3e2a6 60%,#d9c27c);box-shadow:0 0 24px 8px rgba(255,236,170,.35)}
.bs.tw .tw-cl{position:absolute;height:30px;border-radius:999px;background:radial-gradient(closest-side,rgba(255,255,255,var(--o)),rgba(255,255,255,0));filter:blur(2px)}
.bs.tw .tw-col{position:relative;width:min(84%,380px);margin:0 auto;display:flex;flex-direction:column}
.bs.tw .tw-cap{height:70px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:4px;color:#ffe68a}
.bs.tw .tw-cap span{font-size:30px;filter:drop-shadow(0 0 10px #ffcc33)}.bs.tw .tw-cap small{font-size:11px;font-weight:900;letter-spacing:1px}
.bs.tw .tw-fl{position:relative;aspect-ratio:720/331;border:0;padding:0 8% 6.5%;cursor:pointer;display:grid;grid-template-columns:1fr auto 1fr;align-items:end;gap:4px;font:inherit;color:#fff;background:none;margin-top:-3px}
.bs.tw .tw-fl::before{content:"";position:absolute;inset:0;background:url(${IMG}tw-floor.webp) center/100% 100% no-repeat;pointer-events:none}
.bs.tw .tw-fl.raid::before{background-image:url(${IMG}tw-floor-raid.webp)}
.bs.tw .tw-fl.done::before{filter:saturate(.45) brightness(.82)}
.bs.tw .tw-fl.cur::before{filter:drop-shadow(0 0 3px #ffd84a) drop-shadow(0 0 8px rgba(255,216,74,.8))}
.bs.tw .tw-fl.sel .tw-mid{background:#ffd84a;color:#3a2a00}
.bs.tw .tw-mid{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;padding:3px 9px;border-radius:10px;background:rgba(20,14,40,.8);min-width:62px;margin-bottom:2%}
.bs.tw .tw-mid b{font-size:16px;font-weight:900;line-height:1.05}.bs.tw .tw-mid small{font-size:10px;opacity:.92;white-space:nowrap}
.bs.tw .tw-mid em{font-style:normal;font-size:10px;font-weight:800;color:#9ef0a2}.bs.tw .tw-mid em.now{color:#ffd84a}.bs.tw .tw-fl.sel .tw-mid em{color:#7a4d00}
.bs.tw .tw-fl.elite .tw-mid{box-shadow:inset 0 0 0 2px #b58cff}
.bs.tw .tw-bub{position:relative;z-index:2;justify-self:center;display:flex;align-items:center;justify-content:center;gap:2px;height:min(36%,54px);margin-bottom:9%;aspect-ratio:1;border-radius:50%;background:rgba(255,255,255,.92);box-shadow:0 3px 0 rgba(0,0,0,.3)}
.bs.tw .tw-bub.rew{border-radius:14px;background:rgba(255,244,214,.95)}.bs.tw .tw-fl.mile .tw-bub.rew{background:linear-gradient(#fff3c4,#ffd978);box-shadow:0 3px 0 rgba(0,0,0,.3),0 0 0 2px #e8a21b}
.bs.tw .tw-bub img{max-width:78%;max-height:78%;object-fit:contain;filter:drop-shadow(0 1px 0 #000) drop-shadow(0 -1px 0 #000) drop-shadow(1px 0 0 #000) drop-shadow(-1px 0 0 #000)}
.bs.tw .tw-bub.rew img{max-width:46%;max-height:62%}.bs.tw .tw-bub.rew img:only-child{max-width:70%;max-height:70%}
.bs.tw .tw-base{height:24px;margin:-6px -40px 0;background:linear-gradient(#5f9f52,#3e7a36);border-radius:50% 50% 0 0 / 12px 12px 0 0}
/* 층 카드 */
.bs.tw .tw-info{background:#fff;border:1.5px solid #e7d9bd;border-radius:14px;padding:9px 10px;display:flex;flex-direction:column;gap:7px}
.bs.tw .tw-ih{display:flex;align-items:center;gap:6px}.bs.tw .tw-ih>b{font-size:19px;font-weight:900}
.bs.tw .tw-type{font-size:12px;font-weight:800;padding:2px 9px;border-radius:999px;background:#ece6ff;color:#4a3a8a;white-space:nowrap}.bs.tw .tw-type.raid{background:#ffe3df;color:#a8312a}.bs.tw .tw-type.elite{background:#efe2ff;color:#6a3fb0}
.bs.tw .tw-go{margin-left:auto;border:0;background:#3a2f6e;color:#fff;font:inherit;font-size:12px;font-weight:800;padding:4px 10px;border-radius:999px;cursor:pointer}
.bs.tw .tw-gl{display:flex;flex-wrap:wrap;align-items:center;gap:5px;font-size:12px;font-weight:800;color:#3a2f6e}
.bs.tw .tw-gl>span:not(.tw-ax){padding:2px 8px;border-radius:999px;background:#f3eee4}
.bs.tw .tw-ax{display:inline-flex;align-items:center;gap:3px;padding:2px 4px 2px 8px;border-radius:999px;background:color-mix(in srgb,var(--ac) 14%,#fff);color:var(--ac)}
.bs.tw .tw-mt{display:flex;align-items:center;gap:8px;font-size:12px}
.bs.tw .tw-mtb{position:relative;flex:1;height:8px;border-radius:999px;background:#eee6d6;overflow:hidden}.bs.tw .tw-mtb i{position:absolute;inset:0 auto 0 0;border-radius:999px}.bs.tw .tw-mtb u{position:absolute;top:-2px;bottom:-2px;left:66.7%;width:2px;background:#3a2f6e;opacity:.55}
.bs.tw .tw-mt.ok i{background:#3bb35a}.bs.tw .tw-mt.near i{background:#e8b21b}.bs.tw .tw-mt.warn i{background:#f08a2a}.bs.tw .tw-mt.low i{background:#e0463a}
.bs.tw .tw-mt span{white-space:nowrap;color:#6b5f55}.bs.tw .tw-mt span b{color:#2a2233}
.bs.tw .tw-row{display:flex;justify-content:space-between;align-items:flex-end;gap:8px}
.bs.tw .tw-ics{display:flex;flex-wrap:wrap;gap:4px;align-items:flex-end}.bs.tw .tw-ics.rws{justify-content:flex-end}
.bs.tw .tw-ic{position:relative;width:40px;height:40px;border-radius:10px;background:#f3ede0;display:grid;place-items:center}
.bs.tw .tw-ic img{max-width:84%;max-height:84%;object-fit:contain}.bs.tw .tw-ic.b{background:#ffe7c2;box-shadow:inset 0 0 0 2px #e8a23a}.bs.tw .tw-ic.tk{background:#fff1c9;box-shadow:inset 0 0 0 2px #e8a21b}
.bs.tw .tw-ic em{position:absolute;right:-3px;bottom:-4px;font-style:normal;font-size:9.5px;font-weight:900;color:#fff;background:#3a2f6e;border-radius:999px;padding:0 4px;line-height:15px}
.bs.tw .tw-ics.got .tw-ic{opacity:.45;filter:saturate(.4)}.bs.tw .tw-got{width:100%;text-align:right;font-size:10.5px;font-weight:800;color:#1f8a3a}
.bs.tw .tw-devs{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 10px}.bs.tw .tw-devs button{border:0;background:none;color:#8a7a9a;font:inherit;font-size:11px;text-decoration:underline;cursor:pointer}
.bs.tw .tw-nxw{display:none}
.bs.tw .tw-nx{background:#fff;border:1.5px solid #e7d9bd;border-radius:14px;padding:9px 10px}.bs.tw .tw-nx h5{margin:0 0 6px;font-size:11.5px;color:#8a7a66}
.bs.tw .tw-nxr{width:100%;display:flex;align-items:center;gap:10px;border:0;background:#faf5ea;border-radius:10px;padding:6px 8px;margin-top:4px;font:inherit;cursor:pointer}.bs.tw .tw-nxr>b{font-size:15px;font-weight:900;color:#3a2f6e;min-width:36px}.bs.tw .tw-nxr>span{display:flex;flex-wrap:wrap;gap:4px}
.bs.tw .tw-ic.sm{width:32px;height:32px;border-radius:8px}
/* 아래 버튼: 도전 크게 + 셋 작게 */
.bs.tw .bs-foot{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.bs.tw .bs-foot .bb{width:auto;margin:0;min-height:40px;font-size:13px}
.bs.tw .bs-foot .bb[data-x="start"]{grid-column:1/-1;order:-1;min-height:48px;font-size:16px}
@media (min-width:761px){
  .modal>.sheet:has(.bs.tw){width:min(920px,100%)}
  .bs.tw .tw-main{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:12px;align-items:start}
  .bs.tw .tw-l{order:0}.bs.tw .tw-r{display:flex;flex-direction:column;gap:8px}
  .bs.tw .tw-view{height:min(62dvh,540px)}
  .bs.tw .tw-col{width:min(66%,330px)}
  .bs.tw .tw-nxw{display:block;order:4}.bs.tw .tw-hudw{order:1}.bs.tw .tw-info{order:2}.bs.tw .tw-devs{order:5}
  .bs.tw .bs-foot{grid-template-columns:2fr 1fr 1fr 1fr}.bs.tw .bs-foot .bb[data-x="start"]{grid-column:auto;order:0}
}
/* 덮는 창 (화면 전체) */
#twOv{position:fixed;inset:0;z-index:85;background:rgba(6,6,18,.78);display:flex;align-items:center;justify-content:center;padding:14px;animation:twIn .14s ease-out}#twOv[hidden]{display:none}
@keyframes twIn{from{opacity:0}}
#twOv .tw-box{position:relative;width:100%;max-width:400px;max-height:calc(100dvh - 28px);overflow-y:auto;background:#fffaf0;color:#2a2233;border-radius:18px;padding:16px 14px 14px;box-shadow:0 12px 40px rgba(0,0,0,.45)}
#twOv.pk .tw-box{background:none;box-shadow:none;color:#fff;text-align:center;max-width:440px}
#twOv h4{margin:0 0 4px;font-size:17px;display:flex;align-items:center;gap:6px}#twOv.pk h4{justify-content:center;font-size:20px}
#twOv .tw-sub{margin:0 0 12px;font-size:12px;opacity:.75}
#twOv .tw-x{position:absolute;top:8px;right:8px;width:32px;height:32px;border:0;border-radius:50%;background:#efe6d4;font-size:15px;font-weight:900;cursor:pointer;color:#4a4036}
#twOv .tw-none{font-size:12px;color:#8a7a66;text-align:center;margin:12px 0}
#twOv .tw-foot{margin:10px 0 0;font-size:11px;color:#8a7a66;text-align:center}
#twOv .tw-pks{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
#twOv .tw-pc{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;padding:16px 4px 12px;border-radius:16px;border:3px solid var(--gc);background:linear-gradient(#fffdf6,#f1e8d6);font:inherit;color:#2a2233;cursor:pointer;transition:transform .15s}
#twOv .tw-pc:hover{transform:translateY(-3px)}
#twOv .tw-pc .g{position:absolute;top:-10px;left:50%;transform:translateX(-50%);background:var(--gc);color:#fff;font-size:11px;font-weight:800;padding:1px 8px;border-radius:999px;white-space:nowrap}
#twOv .tw-pc .i{font-size:30px}#twOv .tw-pc b{font-size:13px}#twOv .tw-pc small{font-size:12px;font-weight:900;color:#1f7a3a;line-height:1.15}
#twOv .tw-pc.g3{background:linear-gradient(#fbf6ff,#ecdfff)}#twOv .tw-pc.g4{background:linear-gradient(#fff8e2,#ffe0a0);box-shadow:0 0 18px rgba(232,162,27,.8)}
#twOv .tw-pc.chosen{transform:scale(1.08)}#twOv .tw-pc.faded{opacity:.3}
#twOv .tw-pks.spin{animation:twSpin .24s ease-in}@keyframes twSpin{to{transform:rotateY(90deg);opacity:.2}}
#twOv .tw-rr{margin-top:14px;border:0;border-radius:999px;padding:8px 18px;background:#ffd84a;color:#3a2a00;font:inherit;font-weight:900;cursor:pointer}#twOv .tw-rr[disabled]{opacity:.4;cursor:default}
#twOv .tw-lnk{margin-top:12px;border:0;background:none;color:#cfc6ff;font:inherit;text-decoration:underline;cursor:pointer}
#twOv .tw-pw2{display:flex;align-items:center;justify-content:center;gap:8px;padding:9px;border-radius:12px;background:#efe8ff;font-size:13px;margin:6px 0 10px}#twOv .tw-pw2 b{font-size:17px}#twOv .tw-pw2 em{font-style:normal;font-weight:900;color:#6a3fb0}#twOv .tw-pw2 i{font-style:normal;opacity:.5}
#twOv .tw-mcs{display:grid;grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:5px}
#twOv .tw-mc{position:relative;display:flex;flex-direction:column;align-items:center;padding:6px 2px 5px;border-radius:10px;background:#fff;box-shadow:inset 0 0 0 2px var(--gc)}#twOv .tw-mc i{font-style:normal;font-size:20px}#twOv .tw-mc b{font-size:11px}#twOv .tw-mc em{position:absolute;top:2px;right:4px;font-style:normal;font-size:10px;font-weight:900;color:#6a3fb0}
#twOv .tw-fxs{display:flex;flex-wrap:wrap;gap:4px;margin-top:8px}#twOv .tw-fxs span{font-size:11.5px;font-weight:700;padding:2px 8px;border-radius:999px;background:#e6f6e9;color:#1f6a33}
#twOv .tw-rkt{display:flex;gap:6px;margin:6px 0 8px}#twOv .tw-rkt button{flex:1;border:0;border-radius:999px;padding:7px;background:#eee6d6;font:inherit;font-weight:800;cursor:pointer}#twOv .tw-rkt button.on{background:#3a2f6e;color:#fff}
#twOv .tw-rkl ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:3px}#twOv .tw-rkl ol.mine{margin-top:6px;border-top:2px dashed #e7d9bd;padding-top:6px}
#twOv .tw-rkl li{display:grid;grid-template-columns:30px 1fr auto;align-items:center;gap:6px;padding:7px 9px;border-radius:10px;background:#fff;font-size:13px}
#twOv .tw-rkl li .r{font-weight:900;text-align:center}#twOv .tw-rkl li .n{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#twOv .tw-rkl li .n small{color:#8a7a66}#twOv .tw-rkl li b{font-size:14px;color:#3a2f6e}
#twOv .tw-rkl li.t1{background:#fff3c4}#twOv .tw-rkl li.me{box-shadow:inset 0 0 0 2px #3a8ee6}
#twOv .tw-tkn{font-size:12px;background:#e8a21b;color:#fff;border-radius:999px;padding:1px 8px}
#twOv .tw-q{width:100%;box-sizing:border-box;height:38px;border-radius:10px;border:1.5px solid #e2d6bf;padding:0 12px;font:inherit;margin:6px 0}
#twOv .tw-gch{display:flex;gap:5px;overflow-x:auto;scrollbar-width:none;padding-bottom:4px}#twOv .tw-gch::-webkit-scrollbar{display:none}
#twOv .tw-gch button{flex:0 0 auto;border:0;border-radius:999px;padding:5px 10px;background:#eee6d6;font:inherit;font-size:12px;font-weight:800;cursor:pointer;white-space:nowrap}#twOv .tw-gch button.on{background:#3a2f6e;color:#fff}
#twOv .tw-tl{list-style:none;margin:6px 0 0;padding:0;display:flex;flex-direction:column;gap:4px;max-height:min(46dvh,380px);overflow-y:auto}
#twOv .tw-tl button{width:100%;display:grid;grid-template-columns:1fr auto;grid-template-areas:"n g" "f f";gap:1px 6px;text-align:left;padding:8px 10px;border-radius:10px;border:1.5px solid #eee3cd;background:#fff;font:inherit;cursor:pointer}
#twOv .tw-tl b{grid-area:n;font-size:13px}#twOv .tw-tl small{grid-area:f;font-size:11.5px;color:#1f6a33;font-weight:700}#twOv .tw-tl em{grid-area:g;font-style:normal;font-size:10.5px;color:#8a7a66}
#twOv .tw-tl button.on{border-color:#e8a21b;background:#fff6dc;box-shadow:0 0 0 2px rgba(232,162,27,.4)}
#twOv .tw-ok{display:block;width:100%;margin-top:10px;height:44px;border:0;border-radius:12px;background:#e8553a;color:#fff;font:inherit;font-size:15px;font-weight:900;cursor:pointer}#twOv .tw-ok[disabled]{background:#cfc6b6;cursor:default}
#twOv .tw-rtk{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:6px}
#twOv .tw-rtk button{display:flex;flex-direction:column;align-items:center;gap:1px;padding:8px 2px;border-radius:12px;border:1.5px solid #eee3cd;background:#fff;font:inherit;cursor:pointer}
#twOv .tw-rtk img{width:36px;height:36px;object-fit:contain}#twOv .tw-rtk b{font-size:11.5px}#twOv .tw-rtk em{font-style:normal;font-size:11px;font-weight:900;color:#6a3fb0}
#twOv .tw-rtk button.on{border-color:#e8a21b;background:#fff6dc}
@media (min-width:761px){#twOv .tw-box{max-width:460px}#twOv.tt .tw-box{max-width:560px}#twOv .tw-rtk{grid-template-columns:repeat(4,1fr)}}
`;
  document.head.append(st);
}
