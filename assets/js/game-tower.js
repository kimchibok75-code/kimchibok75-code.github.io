// 🗼 무한의 탑 — 메인 화면(로비) 내용. 2026-12-08 처음 만듦 (지금은 관리자만, 전투 · 서버 저장은 아직)
// 다른 건물처럼 건물 팝업(bsOpen) 안에 들어감 (2026-12-08 사용자: 화면 전체로 새로 뜨면 안 됨). game.html towerSheet가 부름
//   body = 탑 (1~3층이 보이고 위로 끌어 올려 위층 구경) + 고른 층 정보 / foot(정비하기 · 시작 · 랭킹 · 나가기)는 game.html이 bbtn으로
// 층 고르기 · 스크롤 · 강화 고르기 층(layer)은 이 파일이 팝업 안에서 바로 처리 (팝업을 다시 그리지 않아 스크롤이 그대로)
// 규칙(층 유형 · 강화 선택지 · 시즌 배치)은 game-tower-rules.js — 서버와 같이 쓸 파일
import { TOWER, TOWER_TYPES, TOWER_GRADES, TOWER_BUFF_BY, towerBuffTxt, towerSeasonEnd, towerFloor, towerPicks, towerFix, towerNext, towerCanStart, towerMonName } from './game-tower-rules.js';
import { RAID_BOSS } from './game-rules.js';
export { TOWER, towerNext, towerCanStart };

const IMG = 'assets/img/town/';
const RAID_IMG = { rdragon: 'd-head', ogre: 'og-head', lich: 'lk-head', mirror: 'mw-idle' };
const REW = { gold: ['ev-pouch', '골드'], shard: ['shard', '장비 파편'], rs3: ['rs3', '화려한 옵션 변경권'] };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const monImg = k => `${IMG}mon-${k}.webp`;

// 상태: { s 시즌, f 깬 층, pick, b, sel 고른 층, FL 층 정보 기억, scroll }
export function twState(raw, old) {
  const st = towerFix(raw, Date.now()), same = old?.s === st.s;
  const T = { ...st, FL: same ? old.FL : new Map(), scroll: same ? old.scroll : null };
  T.sel = same && old.sel ? old.sel : towerNext(st);
  return T;
}
const floor = (T, n) => { let f = T.FL.get(n); if (!f) { f = towerFloor(T.s, n); T.FL.set(n, f); } return f; };
const floorThumb = f => f.raid ? `${IMG}${RAID_IMG[f.raid] || 'd-head'}.webp` : monImg(f.boss || f.mons[0]);

export const twTag = T => { const left = Math.max(0, Math.ceil((towerSeasonEnd(T.s) - Date.now()) / 864e5)); return `시즌 ${T.s} · ${left}일 남음 · Lv.${TOWER.minLv}부터 도전하는 끝없는 탑`; };
export const twStartTxt = T => { const nx = towerNext(T); return T.sel === nx ? `⚔️ ${nx}F 시작` : T.sel < nx ? `✓ ${T.sel}F 클리어함` : `⚔️ ${nx}F부터`; };

// ───────── 팝업 내용 ─────────
export function twBody(T, test) {
  const top = T.f + TOWER.show, rows = [];
  rows.push(`<div class="tw-cap"><i></i><span>∞</span><small>더 높은 층은 계속 이어져요</small></div>`);
  for (let n = top; n >= 1; n--) rows.push(floorHtml(T, n));
  rows.push(`<div class="tw-base"><div class="tw-door"></div></div>`);
  return `<div class="tw-view"><div class="tw-col">${rows.join('')}</div></div>
    <div class="tw-info">${infoHtml(T)}</div>
    ${test ? `<button type="button" class="tw-dev" data-tw="devpick">🧪 강화 선택지 미리 보기 (테스트 서버)</button>` : ''}
    <div class="tw-layer" hidden></div>`;
}
function floorHtml(T, n) {
  const f = floor(T, n), cur = n === towerNext(T), done = n <= T.f, raid = f.type === 'raid', t = TOWER_TYPES[f.type];
  const rw = f.reward.slice(0, 2).map(r => `<img src="${IMG}${REW[r.k]?.[0] || 'ev-pouch'}.webp" alt="" loading="lazy">`).join('');
  return `<button type="button" class="tw-fl${cur ? ' cur' : ''}${done ? ' done' : ''}${raid ? ' raid' : ''}${n === T.sel ? ' sel' : ''}" data-f="${n}" aria-label="${n}층">
    <span class="tw-bub mon"><img src="${floorThumb(f)}" alt="" loading="lazy"></span>
    <span class="tw-mid"><b>${n}F</b><small>${raid ? '레이드' : esc(t.n)}</small>${done ? '<em>✓ 클리어</em>' : cur ? '<em class="now">도전!</em>' : ''}</span>
    <span class="tw-bub rew">${rw}</span>
  </button>`;
}
function infoHtml(T) {
  const f = floor(T, T.sel), t = TOWER_TYPES[f.type], next = towerNext(T);
  const list = f.raid ? [{ k: f.raid, raid: 1 }] : [...(f.boss ? [{ k: f.boss, boss: 1 }] : []), ...f.mons.map(k => ({ k }))];
  const mons = list.map(m => `<span class="tw-mon${m.boss || m.raid ? ' b' : ''}"><img src="${m.raid ? `${IMG}${RAID_IMG[m.k] || 'd-head'}.webp` : monImg(m.k)}" alt="" loading="lazy"><small>${esc(m.raid ? RAID_BOSS[m.k]?.n || '' : towerMonName(m.k))}${m.boss && f.type === 'boss3' ? ' ×3' : ''}</small></span>`).join('');
  const rew = f.reward.map(r => `<span class="tw-rw"><img src="${IMG}${REW[r.k]?.[0]}.webp" alt=""><small>${esc(REW[r.k]?.[1] || '')}</small></span>`).join('');
  return `<div class="tw-ih"><b>${T.sel}F</b><span class="tw-type${f.type === 'raid' ? ' raid' : ''}">${t.i} ${esc(t.n)}</span>${T.sel === next ? '' : `<button type="button" class="tw-go" data-tw="cur">↓ ${next}F로</button>`}</div>
    <p class="tw-td">${esc(t.d)}${t.ready ? '' : ' <i>(층 유형은 곧 열려요)</i>'}</p>
    <div class="tw-rows"><div><h5>몬스터</h5><div class="tw-mons">${mons}</div></div><div><h5>보상</h5><div class="tw-rws">${rew}</div></div></div>
    ${T.b.length ? `<div class="tw-buffs">${T.b.map(([id, g]) => `<span style="--gc:${TOWER_GRADES[g]?.c}">${TOWER_BUFF_BY[id]?.i || ''} ${esc(towerBuffTxt(id, g))}</span>`).join('')}</div>` : ''}`;
}

// ───────── 팝업이 열린 뒤: 스크롤 · 층 고르기 · 강화 고르기 ─────────
// h: { iconize(el), sfx(k), toast(t), onSel() 고른 층이 바뀌면 (시작 버튼 글자) }
export function twReady(el, T, h) {
  const view = el.querySelector('.tw-view');
  el.style.setProperty('--fh', Math.max(78, Math.round((view.clientHeight - 30) / 3)) + 'px');   // 처음엔 입구 윗부분 + 1~3층
  if (T.scroll == null) scrollToFloor(el, T, T.sel, false); else view.scrollTop = T.scroll;
  view.addEventListener('scroll', () => { T.scroll = view.scrollTop; }, { passive: true });
  el.addEventListener('click', e => {
    const fl = e.target.closest('[data-f]');
    if (fl) { select(el, T, +fl.dataset.f, h); return; }
    const a = e.target.closest('[data-tw]')?.dataset.tw; if (!a) return;
    if (a === 'cur') { select(el, T, towerNext(T), h); scrollToFloor(el, T, T.sel, true); }
    if (a === 'devpick') pickOpen(el, T, h, true);
    if (a === 'pick') pickDo(el, T, h, +e.target.closest('[data-i]').dataset.i);
    if (a === 'pickx') pickClose(el);
  });
  if (!towerCanStart(T)) pickOpen(el, T, h);   // 고를 강화가 남아 있으면 그것부터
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

// 강화 고르기 (층을 깨면 · 다시 들어와도 이것부터). 서버 저장은 아직 (TODO: /api/tower/pick {fl, i})
export function pickOpen(el, T, h, dev) {
  const fl = T.pick || T.f || 1, ops = towerPicks(T.s, fl), L = el.querySelector('.tw-layer');
  T.pk = { fl, ops, dev: !!dev }; L.hidden = false;
  L.innerHTML = `<div class="tw-pk"><h4>✨ ${fl}F 클리어! 강화를 하나 고르세요</h4><p>무한의 탑 안에서만 적용돼요. 선택지는 모두 같아요.</p>
    <div class="tw-pks">${ops.map((o, i) => { const b = TOWER_BUFF_BY[o.id], g = TOWER_GRADES[o.g];
      return `<button type="button" class="tw-pc" data-tw="pick" data-i="${i}" style="--gc:${g.c}"><span class="g">${g.n}</span><span class="i">${b.i}</span><b>${b.n}</b><small>+${b.v[o.g]}${b.u}</small></button>`; }).join('')}</div>
    ${dev ? '<button type="button" class="tw-dev" data-tw="pickx">미리 보기 닫기</button>' : '<p class="tw-must">고르기 전에는 다음 층을 시작할 수 없어요</p>'}</div>`;
  h.iconize?.(L);
}
function pickDo(el, T, h, i) {
  const o = T.pk?.ops[i]; if (!o) return;
  h.sfx?.('click');
  if (T.pk.dev) { h.toast?.(`🧪 미리 보기: ${towerBuffTxt(o.id, o.g)} (저장 안 함)`); return pickClose(el); }
  h.toast?.('🚧 강화 저장은 준비 중이에요');
}
function pickClose(el) { const L = el.querySelector('.tw-layer'); L.hidden = true; L.innerHTML = ''; }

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
.bs.tw .tw-col{width:min(84%,340px);margin:0 auto;display:flex;flex-direction:column}
.bs.tw .tw-cap{position:relative;height:110px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;color:#fff;padding-bottom:8px}
.bs.tw .tw-cap i{position:absolute;bottom:0;left:50%;transform:translateX(-50%);border-left:80px solid transparent;border-right:80px solid transparent;border-bottom:84px solid #5b4b86}
.bs.tw .tw-cap span{position:relative;font-size:28px;font-weight:900;color:#ffe68a;text-shadow:0 0 12px #ffcc33,0 2px 0 #000}
.bs.tw .tw-cap small{position:relative;font-size:10px;opacity:.85}
.bs.tw .tw-fl{position:relative;height:var(--fh,110px);border:0;padding:0 6px;cursor:pointer;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:4px;font:inherit;color:#fff;min-height:0;
  background:repeating-linear-gradient(0deg,transparent 0 20px,rgba(0,0,0,.22) 20px 22px),repeating-linear-gradient(90deg,transparent 0 42px,rgba(0,0,0,.14) 42px 44px),linear-gradient(90deg,#4d4370,#6b5f96 30%,#776ba3 55%,#544a7c);
  box-shadow:inset 0 -5px 0 rgba(0,0,0,.35),inset 0 3px 0 rgba(255,255,255,.12);border-left:5px solid #3a3159;border-right:5px solid #3a3159;border-radius:0}
.bs.tw .tw-fl::after{content:"";position:absolute;left:-9px;right:-9px;bottom:-3px;height:8px;background:#3a3159;border-radius:3px;z-index:1}
.bs.tw .tw-fl.raid{background:repeating-linear-gradient(0deg,transparent 0 20px,rgba(0,0,0,.25) 20px 22px),linear-gradient(90deg,#6e2a2a,#a8443a 40%,#b8503f 60%,#6e2a2a);border-color:#4a1a1a}
.bs.tw .tw-fl.raid::after{background:#4a1a1a}
.bs.tw .tw-fl.done{filter:saturate(.45) brightness(.82)}
.bs.tw .tw-fl.cur{box-shadow:inset 0 -5px 0 rgba(0,0,0,.35),inset 0 0 0 3px #ffd84a,0 0 18px rgba(255,216,74,.55)}
.bs.tw .tw-fl.sel .tw-mid{background:rgba(255,216,74,.96);color:#3a2a00}
.bs.tw .tw-mid{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;padding:5px 9px;border-radius:11px;background:rgba(20,14,40,.75);min-width:76px}
.bs.tw .tw-mid b{font-size:19px;font-weight:900;line-height:1.05}.bs.tw .tw-mid small{font-size:10.5px;opacity:.92;white-space:nowrap}
.bs.tw .tw-mid em{font-style:normal;font-size:10.5px;font-weight:800;color:#9ef0a2}.bs.tw .tw-mid em.now{color:#ffd84a}.bs.tw .tw-fl.sel .tw-mid em{color:#7a4d00}
.bs.tw .tw-bub{position:relative;z-index:2;justify-self:center;display:flex;align-items:center;justify-content:center;gap:2px;height:min(78%,70px);aspect-ratio:1;border-radius:50%;background:rgba(255,255,255,.92);box-shadow:0 3px 0 rgba(0,0,0,.3)}
.bs.tw .tw-bub.rew{border-radius:14px;background:rgba(255,244,214,.95)}
.bs.tw .tw-bub img{max-width:78%;max-height:78%;object-fit:contain;filter:drop-shadow(0 1px 0 #000) drop-shadow(0 -1px 0 #000) drop-shadow(1px 0 0 #000) drop-shadow(-1px 0 0 #000)}
.bs.tw .tw-bub.rew img{max-width:46%;max-height:62%}.bs.tw .tw-bub.rew img:only-child{max-width:70%;max-height:70%}
.bs.tw .tw-base{height:64px;background:linear-gradient(#5b4f86 0 44px,#4f8a45 44px);margin:0 -22px;display:flex;justify-content:center}
.bs.tw .tw-door{width:46px;height:42px;margin-top:2px;border-radius:23px 23px 0 0;background:linear-gradient(#2a1d10,#4a3018);box-shadow:inset 0 0 0 4px #8a6a3a}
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
`;
  document.head.append(st);
}
