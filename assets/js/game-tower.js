// 🗼 무한의 탑 — 메인 화면(로비). 2026-12-08 처음 만듦 (지금은 관리자만, 전투 · 서버 저장은 아직)
// 휴대폰 기준 화면 하나: 위 = 제목 · ✕ / 가운데 = 탑 (1~3층이 보이고 위로 끌어 올려 위층 구경) / 아래 = 고른 층 정보 + 버튼 4개
// PC · 가로 화면도 가운데 휴대폰 비율(9:16) 칸 하나 (치복 서바이버즈와 같음)
// 규칙(층 유형 · 강화 선택지 · 시즌 배치)은 game-tower-rules.js — 서버와 같이 쓸 파일
// game.html이 host로 넘겨줌: lv · admin · test · state()(life.tower, 없으면 null) · toast(t) · sfx(k) · onExit()
import { TOWER, TOWER_TYPES, TOWER_GRADES, TOWER_BUFF_BY, towerBuffTxt, towerSeason, towerSeasonEnd, towerFloor, towerPicks, towerFix, towerNext, towerCanStart, towerMonName } from './game-tower-rules.js';
import { RAID_BOSS } from './game-rules.js';

let root = null, host = null, ST = null, SEL = 1, FL = new Map();
const IMG = 'assets/img/town/';
const RAID_IMG = { rdragon: 'd-head', ogre: 'og-head', lich: 'lk-head', mirror: 'mw-idle' };
const REW = { gold: ['ev-pouch', '골드'], shard: ['shard', '장비 파편'], rs3: ['rs3', '화려한 옵션 변경권'] };
const $ = q => root.querySelector(q);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const floor = n => { let f = FL.get(n); if (!f) { f = towerFloor(ST.s, n); FL.set(n, f); } return f; };
const monImg = k => `${IMG}mon-${k}.webp`;
const floorThumb = f => f.raid ? `${IMG}${RAID_IMG[f.raid] || 'd-head'}.webp` : monImg(f.boss || f.mons[0]);
const floorMonName = f => f.raid ? (RAID_BOSS[f.raid]?.n || '레이드 보스') : towerMonName(f.boss || f.mons[0]);

// ───────── 열기 · 닫기 ─────────
export function towerOpen(h) {
  if (root) return;
  host = h; injectCss(); FL = new Map();
  ST = towerFix(h.state?.() || null, Date.now());
  SEL = towerNext(ST);
  root = document.createElement('div'); root.id = 'twRoot';
  root.innerHTML = `<div class="tw-stage" id="twStage">
    <header class="tw-head"><div class="tw-ttl"><b>🗼 무한의 탑</b><small id="twSeason"></small></div><button type="button" class="tw-x" data-a="x" aria-label="닫기">✕</button></header>
    <div class="tw-view" id="twView"><div class="tw-col" id="twCol"></div></div>
    <section class="tw-pan" id="twPan"></section>
    <div class="tw-layer" id="twLayer" hidden></div>
  </div>`;
  document.body.append(root);
  root.addEventListener('click', onClick);
  addEventListener('keydown', onKey, true); addEventListener('resize', resize);
  build(); resize(); panel();
  requestAnimationFrame(() => scrollTo(SEL, false));
  if (!towerCanStart(ST)) pickOpen();   // 고를 강화가 남아 있으면 그것부터 (닫을 수 없음)
}
export function towerClose() {
  if (!root) return;
  removeEventListener('keydown', onKey, true); removeEventListener('resize', resize);
  root.remove(); root = null; FL = new Map();
  const h = host; host = null; h?.onExit?.();
}
function onKey(e) {
  if (!root) return;
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if ($('#twLayer').hidden) towerClose(); return; }
  e.stopPropagation();   // 탑 화면 동안 마을 키(걷기 · 공격)가 안 먹게
}
function resize() {
  if (!root) return;
  const iw = innerWidth, ih = innerHeight, phone = iw / ih <= .7, W = phone ? iw : Math.min(iw, Math.round(ih * 9 / 16));
  const st = $('#twStage'); st.style.width = W + 'px'; st.style.left = Math.round((iw - W) / 2) + 'px';
  root.classList.toggle('pc', !phone);
  const v = $('#twView'); root.style.setProperty('--fh', Math.max(90, Math.round((v.clientHeight - 56) / 3)) + 'px');   // 처음엔 입구 윗부분 + 1~3층이 들어오게
}

// ───────── 탑 그리기 (아래부터 1층) ─────────
function build() {
  const s = ST.s, left = Math.max(0, Math.ceil((towerSeasonEnd(s) - Date.now()) / 864e5));
  host?.iconize?.(root.querySelector('.tw-ttl')); $('#twSeason').textContent = `시즌 ${s} · ${left}일 남음 · Lv.${TOWER.minLv}부터`;
  const top = ST.f + TOWER.show, rows = [];
  rows.push(`<div class="tw-cap"><i></i><span>∞</span><small>더 높은 층은 계속 이어져요</small></div>`);
  for (let n = top; n >= 1; n--) rows.push(floorHtml(n));
  rows.push(`<div class="tw-base"><div class="tw-door"></div><small>무한의 탑 입구</small></div>`);
  $('#twCol').innerHTML = rows.join(''); host?.iconize?.($('#twCol'));
}
function floorHtml(n) {
  const f = floor(n), cur = n === towerNext(ST), done = n <= ST.f, raid = f.type === 'raid', t = TOWER_TYPES[f.type];
  const rw = f.reward.slice(0, 2).map(r => `<img src="${IMG}${REW[r.k]?.[0] || 'ev-pouch'}.webp" alt="${esc(REW[r.k]?.[1] || '')}" loading="lazy">`).join('');
  return `<button type="button" class="tw-fl${cur ? ' cur' : ''}${done ? ' done' : ''}${raid ? ' raid' : ''}${n === SEL ? ' sel' : ''}" data-f="${n}" aria-label="${n}층">
    <span class="tw-bub mon"><img src="${floorThumb(f)}" alt="" loading="lazy"></span>
    <span class="tw-mid"><b>${n}F</b><small>${t.i} ${raid ? '레이드' : esc(t.n)}</small>${done ? '<em>✓ 클리어</em>' : cur ? '<em class="now">도전!</em>' : ''}</span>
    <span class="tw-bub rew">${rw}</span>
  </button>`;
}
function scrollTo(n, smooth) {
  const el = root?.querySelector(`.tw-fl[data-f="${n}"]`), v = $('#twView'); if (!el) return;
  const y = n <= 2 ? v.scrollHeight : el.offsetTop - v.clientHeight + el.offsetHeight * 1.6 + 56;   // 1 · 2층이면 맨 아래(입구), 아니면 고른 층이 아래에서 두 번째쯤
  v.scrollTo({ top: Math.max(0, y), behavior: smooth ? 'smooth' : 'auto' });
}
function select(n) {
  if (n === SEL) return; SEL = n;
  root.querySelectorAll('.tw-fl.sel').forEach(e => e.classList.remove('sel'));
  root.querySelector(`.tw-fl[data-f="${n}"]`)?.classList.add('sel');
  host?.sfx?.('click'); panel();
}

// ───────── 아래 패널: 고른 층 정보 + 버튼 ─────────
function panel() {
  const f = floor(SEL), t = TOWER_TYPES[f.type], next = towerNext(ST), lvOk = (host?.lv || 0) >= TOWER.minLv;
  const list = f.raid ? [{ k: f.raid, raid: 1 }] : [...(f.boss ? [{ k: f.boss, boss: 1 }] : []), ...f.mons.map(k => ({ k }))];
  const mons = list.map(m => `<span class="tw-mon${m.boss || m.raid ? ' b' : ''}"><img src="${m.raid ? `${IMG}${RAID_IMG[m.k] || 'd-head'}.webp` : monImg(m.k)}" alt="" loading="lazy"><small>${esc(m.raid ? RAID_BOSS[m.k]?.n || '' : towerMonName(m.k))}${m.boss ? (f.type === 'boss3' ? ' ×3' : '') : ''}</small></span>`).join('');
  const rew = f.reward.map(r => `<span class="tw-rw"><img src="${IMG}${REW[r.k]?.[0]}.webp" alt=""><small>${esc(REW[r.k]?.[1] || '')}</small></span>`).join('');
  const startTxt = SEL === next ? `${next}F 시작` : SEL < next ? `${SEL}F 클리어함` : `${next}F부터`;
  const why = !lvOk ? `Lv.${TOWER.minLv}부터 도전할 수 있어요` : !towerCanStart(ST) ? '먼저 강화를 골라야 해요' : '';
  $('#twPan').innerHTML = `<div class="tw-info">
      <div class="tw-ih"><b>${SEL}F</b><span class="tw-type${f.type === 'raid' ? ' raid' : ''}">${t.i} ${esc(t.n)}</span>${SEL === next ? '' : `<button type="button" class="tw-go" data-a="cur">↓ ${next}F로</button>`}</div>
      <p class="tw-td">${esc(t.d)}${t.ready ? '' : ' <i>(층 유형은 곧 열려요)</i>'}</p>
      <div class="tw-rows"><div><h5>몬스터</h5><div class="tw-mons">${mons}</div></div><div><h5>보상</h5><div class="tw-rws">${rew}</div></div></div>
      ${ST.b.length ? `<div class="tw-buffs">${ST.b.map(([id, g]) => `<span style="--gc:${TOWER_GRADES[g]?.c}">${TOWER_BUFF_BY[id]?.i || ''} ${esc(towerBuffTxt(id, g))}</span>`).join('')}</div>` : ''}
    </div>
    ${why ? `<p class="tw-why">${why}</p>` : ''}
    <div class="tw-btns"><button type="button" class="tw-b" data-a="prep">🛠️ 정비하기</button><button type="button" class="tw-b main" data-a="start">⚔️ ${startTxt}</button>
      <button type="button" class="tw-b" data-a="rank">🏆 랭킹</button><button type="button" class="tw-b" data-a="exit">🚪 나가기</button></div>
    ${host?.test ? `<button type="button" class="tw-dev" data-a="devpick">🧪 강화 선택지 미리 보기 (테스트 서버)</button>` : ''}`;
  host?.iconize?.($('#twPan'));
}
const soon = t => { host?.sfx?.('click'); host?.toast?.(t || '🚧 준비 중이에요'); };
function onClick(e) {
  const fl = e.target.closest('[data-f]'); if (fl) return select(+fl.dataset.f);
  const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
  if (a === 'x' || a === 'exit') { host?.sfx?.('click'); return towerClose(); }
  if (a === 'cur') { select(towerNext(ST)); return scrollTo(SEL, true); }
  if (a === 'prep') return soon('🛠️ 정비하기는 준비 중이에요');
  if (a === 'rank') return soon('🏆 무한의 탑 랭킹은 준비 중이에요');
  if (a === 'start') {
    if ((host?.lv || 0) < TOWER.minLv) return soon(`Lv.${TOWER.minLv}부터 도전할 수 있어요`);
    if (!towerCanStart(ST)) return pickOpen();
    if (SEL !== towerNext(ST)) { select(towerNext(ST)); scrollTo(SEL, true); return; }
    return soon(`⚔️ ${SEL}F 전투는 준비 중이에요`);   // TODO: 층 유형별 전투 (TOWER_TYPES[f.type].ready)
  }
  if (a === 'devpick') return pickOpen(true);
  if (a === 'pick') return pickDo(+e.target.closest('[data-i]').dataset.i);
  if (a === 'pickx') return pickClose();
}

// ───────── 강화 고르기 (층을 깨면 · 다시 들어와도 이것부터, 닫을 수 없음) ─────────
let PK = null;
function pickOpen(dev) {
  const fl = ST.pick || ST.f || 1, ops = towerPicks(ST.s, fl);
  PK = { fl, ops, dev: !!dev };
  const L = $('#twLayer'); L.hidden = false;
  L.innerHTML = `<div class="tw-pk"><h3>✨ ${fl}F 클리어! 강화를 하나 고르세요</h3><p>무한의 탑 안에서만 적용돼요. 선택지는 모두 같아요.</p>
    <div class="tw-pks">${ops.map((o, i) => { const b = TOWER_BUFF_BY[o.id], g = TOWER_GRADES[o.g];
      return `<button type="button" class="tw-pc" data-a="pick" data-i="${i}" style="--gc:${g.c}"><span class="g">${g.n}</span><span class="i">${b.i}</span><b>${b.n}</b><small>+${b.v[o.g]}${b.u}</small></button>`; }).join('')}</div>
    ${dev ? '<button type="button" class="tw-dev" data-a="pickx">미리 보기 닫기</button>' : '<p class="tw-must">고르기 전에는 다음 층을 시작할 수 없어요</p>'}</div>`;
  host?.iconize?.(L);
}
function pickDo(i) {
  const o = PK?.ops[i]; if (!o) return;
  host?.sfx?.('click');
  if (PK.dev) { host?.toast?.(`🧪 미리 보기: ${towerBuffTxt(o.id, o.g)} (저장 안 함)`); return pickClose(); }
  // TODO 서버: /api/tower/pick {fl, i} → life.tower.b에 넣고 pick = 0. 지금은 저장하지 않음
  soon('🚧 강화 저장은 준비 중이에요');
}
function pickClose() { PK = null; const L = $('#twLayer'); L.hidden = true; L.innerHTML = ''; }

// ───────── 모양 ─────────
function injectCss() {
  if (document.getElementById('twCss')) return;
  const st = document.createElement('style'); st.id = 'twCss';
  st.textContent = `
#twRoot{position:fixed;inset:0;z-index:9000;background:#0d0b14;font-family:"IBM Plex Sans KR",sans-serif;user-select:none;-webkit-user-select:none;color:#2a2233}
.tw-stage{position:absolute;top:0;bottom:0;display:flex;flex-direction:column;overflow:hidden;background:linear-gradient(#1b1640 0%,#3a2f6e 45%,#7b6aa8 80%,#b9a6cf 100%)}
#twRoot.pc .tw-stage{box-shadow:0 0 0 1px rgba(255,255,255,.08),0 0 60px rgba(0,0,0,.7)}
.tw-head{display:flex;align-items:center;gap:8px;padding:max(10px,env(safe-area-inset-top)) 12px 8px;color:#fff;background:linear-gradient(rgba(10,8,25,.75),rgba(10,8,25,0))}
.tw-ttl{display:flex;flex-direction:column;line-height:1.2}.tw-ttl b{font-size:19px;letter-spacing:.5px;text-shadow:0 2px 0 #000}.tw-ttl small{font-size:12px;opacity:.8}
.tw-x{margin-left:auto;width:42px;height:42px;border-radius:12px;border:2px solid rgba(255,255,255,.8);background:rgba(0,0,0,.4);color:#fff;font-size:20px;font-weight:900;cursor:pointer}
.tw-view{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;scrollbar-width:none;
  background:radial-gradient(circle at 20% 15%,rgba(255,255,255,.7) 0 1px,transparent 2px),radial-gradient(circle at 70% 40%,rgba(255,255,255,.5) 0 1px,transparent 2px),radial-gradient(circle at 40% 70%,rgba(255,255,255,.4) 0 1px,transparent 2px);background-size:120px 140px,90px 110px,150px 170px;background-attachment:local}
.tw-view::-webkit-scrollbar{display:none}
.tw-col{width:min(78%,330px);margin:0 auto;display:flex;flex-direction:column;align-items:stretch}
.tw-cap{position:relative;height:150px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;color:#fff;padding-bottom:10px}
.tw-cap i{position:absolute;bottom:0;left:50%;transform:translateX(-50%);width:0;height:0;border-left:90px solid transparent;border-right:90px solid transparent;border-bottom:110px solid #5b4b86;filter:drop-shadow(0 -2px 0 #8a78bd)}
.tw-cap span{position:relative;font-size:34px;font-weight:900;color:#ffe68a;text-shadow:0 0 14px #ffcc33,0 2px 0 #000}
.tw-cap small{position:relative;font-size:11px;opacity:.8;margin-top:2px}
.tw-fl{position:relative;height:var(--fh,140px);border:0;padding:0 8px;cursor:pointer;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:6px;font:inherit;color:#fff;
  background:repeating-linear-gradient(0deg,transparent 0 22px,rgba(0,0,0,.22) 22px 24px),repeating-linear-gradient(90deg,transparent 0 46px,rgba(0,0,0,.14) 46px 48px),linear-gradient(90deg,#4d4370,#6b5f96 30%,#776ba3 55%,#544a7c);
  box-shadow:inset 0 -6px 0 rgba(0,0,0,.35),inset 0 4px 0 rgba(255,255,255,.12);border-left:6px solid #3a3159;border-right:6px solid #3a3159}
.tw-fl::after{content:"";position:absolute;left:-10px;right:-10px;bottom:-4px;height:10px;background:#3a3159;border-radius:3px;z-index:1}
.tw-fl.raid{background:repeating-linear-gradient(0deg,transparent 0 22px,rgba(0,0,0,.25) 22px 24px),linear-gradient(90deg,#6e2a2a,#a8443a 40%,#b8503f 60%,#6e2a2a);border-color:#4a1a1a}
.tw-fl.raid::after{background:#4a1a1a}
.tw-fl.done{filter:saturate(.45) brightness(.82)}
.tw-fl.cur{box-shadow:inset 0 -6px 0 rgba(0,0,0,.35),inset 0 0 0 3px #ffd84a,0 0 24px rgba(255,216,74,.55)}
.tw-fl.sel .tw-mid{background:rgba(255,216,74,.95);color:#3a2a00}
.tw-mid{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;gap:1px;padding:6px 10px;border-radius:12px;background:rgba(20,14,40,.72);min-width:84px}
.tw-mid b{font-size:22px;font-weight:900;line-height:1}.tw-mid small{font-size:11px;opacity:.9;white-space:nowrap}
.tw-mid em{font-style:normal;font-size:11px;font-weight:800;color:#9ef0a2}.tw-mid em.now{color:#ffd84a}.tw-fl.sel .tw-mid em{color:#7a4d00}
.tw-bub{position:relative;z-index:2;justify-self:center;display:flex;align-items:center;justify-content:center;gap:2px;width:min(100%,82px);aspect-ratio:1;border-radius:50%;background:rgba(255,255,255,.9);box-shadow:0 3px 0 rgba(0,0,0,.3),inset 0 0 0 3px rgba(0,0,0,.08)}
.tw-bub.rew{border-radius:16px;background:rgba(255,244,214,.95)}
.tw-bub img{max-width:78%;max-height:78%;object-fit:contain;filter:drop-shadow(0 1px 0 #000) drop-shadow(0 -1px 0 #000) drop-shadow(1px 0 0 #000) drop-shadow(-1px 0 0 #000)}
.tw-bub.rew img{max-width:46%;max-height:62%}.tw-bub.rew img:only-child{max-width:70%;max-height:70%}
.tw-base{position:relative;height:96px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:0;
  background:linear-gradient(#5b4f86 0 70px,#4f8a45 70px,#3d6f35);margin:0 -24px;border-radius:0 0 18px 18px}
.tw-door{width:58px;height:66px;margin-top:4px;border-radius:29px 29px 0 0;background:linear-gradient(#2a1d10,#4a3018);box-shadow:inset 0 0 0 4px #8a6a3a}
.tw-base small{color:#fff;font-size:11px;margin-top:10px;opacity:.85}
.tw-pan{flex:none;background:#fff8ec;border-radius:20px 20px 0 0;padding:12px 12px max(12px,env(safe-area-inset-bottom));box-shadow:0 -6px 20px rgba(0,0,0,.4)}
.tw-info{background:#fff;border:2px solid #e7d9bd;border-radius:14px;padding:10px}
.tw-ih{display:flex;align-items:center;gap:8px}.tw-ih>b{font-size:20px;font-weight:900}
.tw-type{font-size:12px;font-weight:800;padding:3px 9px;border-radius:999px;background:#ece6ff;color:#4a3a8a}.tw-type.raid{background:#ffe3df;color:#a8312a}
.tw-go{margin-left:auto;border:0;background:#3a2f6e;color:#fff;font:inherit;font-size:12px;font-weight:800;padding:5px 10px;border-radius:999px;cursor:pointer}
.tw-td{margin:5px 0 6px;font-size:12px;color:#6b5f55}.tw-td i{color:#b07a00;font-style:normal}
.tw-rows{display:grid;grid-template-columns:1fr auto;gap:10px}.tw-rows h5{margin:0 0 3px;font-size:11px;color:#9a8a75}
.tw-mons,.tw-rws{display:flex;gap:6px;flex-wrap:wrap}
.tw-mon,.tw-rw{display:flex;flex-direction:column;align-items:center;width:58px}
.tw-mon img,.tw-rw img{width:44px;height:44px;object-fit:contain;background:#f3ede0;border-radius:10px;padding:3px}
.tw-mon.b img{background:#ffe7c2;box-shadow:inset 0 0 0 2px #e8a23a}
.tw-mon small,.tw-rw small{font-size:10px;line-height:1.15;text-align:center;color:#4a4036;margin-top:2px;word-break:keep-all}
.tw-buffs{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.tw-buffs span{font-size:11px;font-weight:700;padding:2px 7px;border-radius:999px;background:#f5f0ff;box-shadow:inset 0 0 0 1.5px var(--gc)}
.tw-why{margin:8px 0 0;font-size:12px;font-weight:700;color:#c0392b;text-align:center}
.tw-btns{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}
.tw-b{min-height:48px;border-radius:14px;border:2px solid #d8c8a8;background:#fff;font:inherit;font-size:15px;font-weight:800;color:#3a2f22;cursor:pointer;box-shadow:0 3px 0 #d8c8a8}
.tw-b:active{transform:translateY(2px);box-shadow:0 1px 0 #d8c8a8}
.tw-b.main{background:linear-gradient(#ffcf4a,#f2a51a);border-color:#c97f00;color:#3a2200;box-shadow:0 3px 0 #a86a00}
.tw-dev{display:block;margin:8px auto 0;border:0;background:none;color:#7a6a9a;font:inherit;font-size:12px;text-decoration:underline;cursor:pointer}
.tw-layer{position:absolute;inset:0;z-index:5;background:rgba(8,6,20,.78);display:grid;place-items:center;padding:16px}.tw-layer[hidden]{display:none}
.tw-pk{width:100%;max-width:380px;text-align:center;color:#fff}.tw-pk h3{margin:0 0 4px;font-size:19px}.tw-pk>p{margin:0 0 14px;font-size:12px;opacity:.8}
.tw-pks{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.tw-pc{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:14px 4px 12px;border-radius:16px;border:3px solid var(--gc);background:linear-gradient(#fffdf6,#f1e8d6);font:inherit;color:#2a2233;cursor:pointer;box-shadow:0 0 18px color-mix(in srgb,var(--gc) 60%,transparent)}
.tw-pc .g{position:absolute;top:-10px;left:50%;transform:translateX(-50%);background:var(--gc);color:#fff;font-size:11px;font-weight:800;padding:1px 8px;border-radius:999px}
.tw-pc .i{font-size:30px}.tw-pc b{font-size:13px}.tw-pc small{font-size:14px;font-weight:900;color:#1f7a3a}
.tw-pk .tw-must{margin-top:12px;font-size:12px;color:#ffd84a}
`;
  document.head.append(st);
}
