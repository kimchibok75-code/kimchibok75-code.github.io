// 치복 온라인 전직 스킬 연출 (2026-11-23). 사냥터(game.html renderHunt)가 씀. 위치는 월드 좌표
// 2026-11-23 사용자: 도형 연출은 유치해서 → 직업 문양 그림 + 빛(lighter)·불꽃으로 크고 화려하게. 직업마다 대표색
// 효과는 직업이 달라도 같고, 여기서는 모양만 다름. 실제 피해·어그로는 game.html(화면)·hunt.js(서버)가 따로 계산 → 이 파일은 그리기만
//
// ── 소환수 이미지 슬롯 (와일드헌터 · 서머너) ─────────────────────────────
// 사용자가 나중에 직접 그려서 넣는 그림. 그림이 없으면 단순한 도형(자리 표시)으로 그려지고 오류 없이 돌아감
// 넣는 법: assets/img/summon/ 폴더에 「파일 이름.webp」로 넣기만 하면 됨 (투명 배경. png는 webp로 바꿔서) → 다음 접속부터 저절로 그 그림을 씀 (코드 수정 필요 없음)
//   상태별 그림(선택): 「파일 이름-atk.webp」(공격·돌진) · 「-in.webp」(등장) · 「-out.webp」(퇴장). 없으면 기본 그림 하나로 위치·투명도·크기만 움직임
//   w: 화면에 그릴 너비(px, 사냥터 기준) · ax, ay: 기준점(0~1, 발 = ay) · flip: 원본이 왼쪽을 보면 true · z: 1이면 캐릭터 앞, 0이면 뒤 · shadow: 발밑 그림자
export const SUMMON_SLOTS = {
  wolf: { n: '늑대', file: 'wolf', w: 64, ax: .5, ay: .92, flip: false, z: 0, shadow: true, c: '#667F59' },    // 와일드헌터: 야수의 포효 · 야생의 대행진 · 야수의 본능
  boar: { n: '멧돼지', file: 'boar', w: 64, ax: .5, ay: .92, flip: false, z: 0, shadow: true, c: '#5d6b4c' },  // 와일드헌터: 야생의 대행진
  bear: { n: '곰', file: 'bear', w: 74, ax: .5, ay: .92, flip: false, z: 0, shadow: true, c: '#4f5f42' },      // 와일드헌터: 야생의 대행진
  fire: { n: '화염 정령', file: 'fire', w: 44, ax: .5, ay: .8, flip: false, z: 1, shadow: false, c: '#d9734a' },   // 서머너: 정령의 부름 · 정령왕의 분노 · 정령 동화
  ice: { n: '얼음 정령', file: 'ice', w: 44, ax: .5, ay: .8, flip: false, z: 1, shadow: false, c: '#8fc3d9' },
  bolt: { n: '번개 정령', file: 'bolt', w: 44, ax: .5, ay: .8, flip: false, z: 1, shadow: false, c: '#d9c25a' },
  earth: { n: '대지 정령', file: 'earth', w: 44, ax: .5, ay: .8, flip: false, z: 1, shadow: false, c: '#8a6f4f' },
};
const IMG = {};   // 'wolf' · 'wolf-atk' … → 불러온 Image (없으면 비어 있음)
export function jfxLoad(base = 'assets/img/summon/') {
  // 기본 그림(.webp)만 먼저 물어봄 → 있으면 그때 상태 그림(-atk/-in/-out)도 물어봄 (없는 파일을 너무 많이 찾지 않게)
  for (const s of Object.values(SUMMON_SLOTS)) {
    if (IMG[s.file] !== undefined) continue; IMG[s.file] = null;
    const im = new Image(); im.onload = () => { IMG[s.file] = im; for (const st of ['-atk', '-in', '-out']) { const x = new Image(); x.onload = () => { IMG[s.file + st] = x; }; x.src = `${base}${s.file}${st}.webp`; } };
    im.src = `${base}${s.file}.webp`;
  }
}
const slotImg = (k, st) => (st && IMG[SUMMON_SLOTS[k].file + '-' + st]) || IMG[SUMMON_SLOTS[k].file];
// 소환수 한 마리 그리기: 그림이 있으면 그림, 없으면 자리 표시 도형 (최종 그림인 척하지 않게 단순하게)
function drawSummon(g, k, x, y, o = {}) {
  const S = SUMMON_SLOTS[k], im = slotImg(k, o.st), sc = o.sc ?? 1, dir = o.dir ?? 1, a = o.a ?? 1;
  g.save(); g.globalAlpha *= a;
  if (S.shadow) { g.fillStyle = 'rgba(20,30,20,.22)'; g.beginPath(); g.ellipse(x, y + 2, S.w * .32 * sc, 5 * sc, 0, 0, 7); g.fill(); }
  g.translate(x, y); g.scale(sc * (dir < 0 !== S.flip ? -1 : 1), sc);
  if (im) { const w = S.w, h = w * im.height / im.width; g.drawImage(im, -w * S.ax, -h * S.ay, w, h); }
  else if (['wolf', 'boar', 'bear'].includes(k)) {   // 자리 표시: 몸통 + 머리 실루엣
    const w = S.w; g.fillStyle = S.c; g.beginPath(); g.ellipse(-w * .08, -w * .24, w * .32, w * .16, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(w * .14, -w * .34); g.lineTo(w * .4, -w * .28); g.lineTo(w * .2, -w * .14); g.closePath(); g.fill();
    if (k === 'wolf') { g.beginPath(); g.moveTo(w * .14, -w * .34); g.lineTo(w * .2, -w * .48); g.lineTo(w * .26, -w * .32); g.fill(); }
    g.fillRect(-w * .3, -w * .12, w * .07, w * .12); g.fillRect(w * .06, -w * .12, w * .07, w * .12);
  } else {   // 정령 자리 표시: 원소 결정 하나
    const r = S.w * .32; g.fillStyle = S.c; g.beginPath(); g.moveTo(0, -r * 2.2); g.lineTo(r * .8, -r * 1.2); g.lineTo(0, -r * .2); g.lineTo(-r * .8, -r * 1.2); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(0, -r * 2.2); g.lineTo(r * .8, -r * 1.2); g.lineTo(0, -r * 1.2); g.closePath(); g.fill();
  }
  g.restore();
}


// ── 직업 색 (지시문 팔레트) ──
export const JOB_COL = { berserker: '#A83732', paladin: '#F3DC8A', ranger: '#7A9C71', wildhunter: '#667F59', summoner: '#6497AE', strength: '#E0702C', warlock: '#795A9A', rapid: '#5CC8FF' };   // 2026-11-23 팔라딘 = 빛노란색 (전직의 특징)
const LITE = { berserker: '#ff6a5a', paladin: '#fff4c4',ranger: '#b8e6a0', wildhunter: '#a6d68a', summoner: '#9ad8f2', strength: '#ffb15a', warlock: '#c69cf0', rapid: '#9fdcff' };   // 빛용 밝은 색
const ELEM = ['fire', 'ice', 'bolt', 'earth'], ELEM_C = { fire: '#ff8a4a', ice: '#9fe3ff', bolt: '#ffe45a', earth: '#d0a070' };

// ── 2026-11-23 사용자: 도형 연출은 유치함 → 직업 문양 그림(내 디자인/직업 문양 … .png → assets/img/town/emb-<직업>.webp)을 중심으로, 빛·불꽃으로 화려하게 ──
let getArt = () => null;
export function jfxArt(fn) { getArt = fn; }   // game.html이 ART를 넘겨 줌 (emb-<직업>)
const TINT = new Map();
function emb(job, col) {   // 흰 문양을 그 색으로 칠한 캔버스 (색마다 한 번)
  const key = job + col; let c = TINT.get(key); if (c) return c;
  const im = getArt('emb-' + job); if (!im || !im.width) return null;
  c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d');
  x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); TINT.set(key, c); return c;
}
// 문양 하나 그리기: 가운데 (x, y), 높이 s, 색 col, 빛 번짐(glowA)
function drawEmb(g, job, x, y, s, col, a = 1, rot = 0, glowA = .8) {
  const im = emb(job, col), wi = emb(job, '#ffffff'); if (!im) return;
  const w = s * im.width / im.height;
  g.save(); g.translate(x, y); g.rotate(rot);
  if (glowA > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * glowA; g.drawImage(glowImg(col), -s * .9, -s * .9, s * 1.8, s * 1.8); for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) g.drawImage(im, -w / 2 + dx, -s / 2 + dy, w, s); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = a; g.drawImage(im, -w / 2, -s / 2, w, s);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * .45; g.drawImage(wi, -w / 2, -s / 2, w, s);   // 흰 속광
  g.restore();
}

// ── 효과 목록 ──
const FX = [], GR = [];   // FX = 위(캐릭터·몬스터 위), GR = 바닥(캐릭터 아래)
let MAXFX = 260;
let STRAND_N = 16;   // 워록 손아귀 연기 줄기 수
const BLUR_K = .22, BLUR_CV = typeof document !== 'undefined' ? [document.createElement('canvas'), document.createElement('canvas')] : [];   // 손아귀 연기 블러용 작은 판 (뒤 · 앞)
export function jfxLevel(k) { MAXFX = Math.max(60, Math.round(260 * k)); STRAND_N = Math.max(7, Math.round(16 * k)); }   // 그래픽 설정
let FXON = true;   // 2026-11-23 설정 → 스킬 이펙트 끄기: 빛·연기·고리·장막 등은 안 그리고, 와일드헌터 늑대(몰이·질풍·타기)만 그대로 보임 (사용자)
export function jfxOn(on) { FXON = !!on; if (!FXON) { FX.length = 0; GR.length = 0; } }
const add = (L, o) => { if (FXON && L.length < MAXFX) L.push({ t: 0, ...o }); };
const top = o => add(FX, o), ground = o => add(GR, o);
const ease = p => 1 - (1 - p) ** 3, back = p => Math.max(0, 1 + 2.2 * (p - 1) ** 3 + 1.2 * (p - 1) ** 2),   /* 0에서 아주 작은 음수가 나와 반지름 오류가 났음 */ fade = (p, a = .7) => (p < a ? 1 : Math.max(0, 1 - (p - a) / (1 - a)));
const rnd = (a, b) => a + Math.random() * (b - a);
const GLW = new Map();
function glowImg(c) { let g = GLW.get(c); if (g) return g; g = document.createElement('canvas'); g.width = g.height = 64; const x = g.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, c); r.addColorStop(.6, c + '66'); r.addColorStop(1, c + '00'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); GLW.set(c, g); return g; }
const SFT = new Map();
function softImg(c) { let g = SFT.get(c); if (g) return g; g = document.createElement('canvas'); g.width = g.height = 64; const x = g.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32);   // 흰 심 없이 그 색으로 부드럽게 번지는 빛
  r.addColorStop(0, c); r.addColorStop(.35, c + 'aa'); r.addColorStop(.7, c + '33'); r.addColorStop(1, c + '00'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); SFT.set(c, g); return g; }
// 빛 터짐 · 빛 고리 · 불꽃 줄기 (모두 lighter = 더하기 빛)
const glow = (L, x, y, c, r, life = .35, w = 0) => add(L, { life, w, lit: 1, d: (g, p) => { g.globalAlpha = (1 - p) ** 1.5; const s = r * (.6 + p * .6); g.drawImage(glowImg(c), x - s, y - s, s * 2, s * 2); } });
function ringL(L, x, y, c, r0, r1, life, w = 0, lw = 6, sy = .45) {
  add(L, { life, w, lit: 1, d: (g, p) => { const r = r0 + (r1 - r0) * ease(p), a = (1 - p) ** 1.3; g.strokeStyle = c; g.beginPath(); g.ellipse(x, y, r, r * sy, 0, 0, 7);
    for (const [k, al] of [[3.4, .12], [2, .22], [1, .5]]) { g.globalAlpha = a * al; g.lineWidth = (lw * (1 - p) + 1.5) * k; g.stroke(); } } });   // 여러 겹으로 흐리게 번지는 고리
}
function sparks(L, x, y, c, n, sp, life = .6, w = 0, up = 0) {
  // 2026-11-23 사용자: 딱딱한 불꽃 선 대신 부드럽게 번지는 빛 덩이 + 흐린 꼬리
  for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), v = sp * rnd(.35, 1), s = rnd(7, 13);
    add(L, { life: life * rnd(.6, 1), w, lit: 1, d: (g, p) => { const im = softImg(c);
      for (let j = 0; j < 3; j++) { const k = ease(Math.max(0, p - j * .04)), px = x + Math.cos(a) * v * k, py = y + Math.sin(a) * v * k * .7 - up * p, r = s * (1 - p * .5) * (1 - j * .25);
        g.globalAlpha = (1 - p) * (.75 - j * .2); g.drawImage(im, px - r, py - r, r * 2, r * 2); } } }); }
}
const motes = (L, x, y, c, n, r, life = 1.2, w = 0) => { for (let i = 0; i < n; i++) { const ox = rnd(-r, r), oy = rnd(-r * .4, r * .4), s = rnd(5, 11), vy = rnd(40, 110);
  add(L, { life: life * rnd(.6, 1), w, lit: 1, d: (g, p) => { g.globalAlpha = Math.sin(p * Math.PI); g.drawImage(glowImg(c), x + ox - s, y + oy - vy * p - s, s * 2, s * 2); } }); } };
// 문양이 커지며 나타났다 사라짐
const embPop = (L, job, x, y, s, col, life = 1.1, w = 0, o = {}) => add(L, { life, w, d: (g, p) => {
  const k = p < .25 ? back(p / .25) : 1 + (p - .25) * (o.grow ?? .35), a = p < .2 ? p / .2 : fade(p, o.hold ?? .55);
  drawEmb(g, job, x, y - (o.rise || 0) * p, s * k, col, a, (o.spin || 0) * p, o.glow ?? .9); } });

// 와일드헌터 소환수 (그림 슬롯이 있으면 그 그림)
function beast(L, k, x0, x1, y, dir, life = .4) { add(L, { life, d: (g, p) => { const e = ease(Math.min(1, p / .7)); drawSummon(g, k, x0 + (x1 - x0) * e, y + 2, { dir, a: fade(p, .75), sc: 1.2, st: p < .7 ? 'atk' : '' }); } }); }
// 레인저 화살 (빛 꼬리)
function arrowFall(L, tx, ty, c, w) { const sx = tx - 80, sy = ty - 170;
  add(L, { life: .2, w, lit: 1, d: (g, p) => { const k = ease(p), x = sx + (tx - sx) * k, y = sy + (ty - sy) * k; g.strokeStyle = c; g.lineWidth = 4; g.lineCap = 'round'; g.globalAlpha = .9;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - (tx - sx) * .25, y - (ty - sy) * .25); g.stroke(); g.globalAlpha = 1; g.drawImage(glowImg(c), x - 10, y - 10, 20, 20); } }); }

// ── Lv.100 광역 어그로: 문양이 머리 위로 크게 솟아 빛나고 → 충격파가 사냥터로 퍼짐 ──
export function jfxAggro(job, x, y, mons = []) {
  const c = JOB_COL[job] || '#888', l = LITE[job] || '#fff';
  glow(FX, x, y - 30, l, 150, .6); glow(FX, x, y - 30, '#ffffff', 70, .3);
  embPop(FX, job, x, y - 120, 150, c, 1.3, 0, { rise: 20, grow: .5 });
  for (const [k, r1] of [[0, 300], [.12, 420], [.24, 540]]) ringL(GR, x, y, k ? c : l, 20, r1, .9, k, 7);
  sparks(FX, x, y - 30, l, 30, 260, .7);
  if (job === 'wildhunter') add(GR, { life: 1, d: (g, p) => drawSummon(g, 'wolf', x - 12, y - 6, { a: p < .2 ? p / .2 : fade(p, .6), sc: 1.6, st: p < .6 ? 'atk' : '' }) });
  for (const m of mons.slice(0, 16)) { const my = m.y - 40 * (m.d?.s || 1); embPop(FX, job, m.x, my, 30, c, .8, .2, { glow: .6 }); }
}
// 광역 어그로가 켜져 있는 동안 (매 장면): 나에게서 퍼지는 파동 + 끌려오는 몬스터 위 작은 문양 · 나에게 이어지는 빛줄
export function jfxPull(g, job, x, y, t, left, mons) {
  if (!FXON) return;
  const c = JOB_COL[job] || '#888', l = LITE[job] || '#fff', a0 = Math.min(1, left / .8);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 2; k++) { const ph = (t + k * .5) % 1; g.globalAlpha = a0 * (1 - ph) * .7; g.strokeStyle = l; g.lineWidth = 5 * (1 - ph) + 1; g.beginPath(); g.ellipse(x, y, 30 + ph * 280, (30 + ph * 280) * .45, 0, 0, 7); g.stroke(); }
  g.globalAlpha = a0 * (.45 + .15 * Math.sin(t * 6)); g.drawImage(glowImg(c), x - 60, y - 30, 120, 60);
  let n = 0;
  for (const m of mons) { if (m.dead || m.boss || n > 24) continue; const d = Math.hypot(m.x - x, m.y - y); if (d < 30) continue; n++;
    g.globalAlpha = a0 * .3; g.strokeStyle = l; g.lineWidth = 2; g.setLineDash([8, 10]); g.lineDashOffset = -t * 90; g.beginPath(); g.moveTo(m.x, m.y - 12); g.lineTo(x, y - 12); g.stroke(); g.setLineDash([]); }
  g.restore();
  n = 0; for (const m of mons) { if (m.dead || m.boss || n > 24) continue; if (Math.hypot(m.x - x, m.y - y) < 30) continue; n++;
    drawEmb(g, job, m.x, m.y - 50 * (m.d?.s || 1) - Math.abs(Math.sin(t * 4 + m.x)) * 4, 20, c, a0 * .95, 0, .5); }
}

// ── Lv.110 전 맵 광역 공격: 쓰는 순간 하늘에 거대한 문양 → 타격마다 몬스터에게 문양이 내리꽂히며 빛·불꽃 ──
export function jfxStormCast(job, x, y) {
  const c = JOB_COL[job] || '#888', l = LITE[job] || '#fff';
  embPop(FX, job, x, y - 200, 260, c, 1.6, 0, { grow: .25, hold: .6 });
  glow(FX, x, y - 200, l, 260, 1); ringL(GR, x, y, l, 30, 600, 1.1, 0, 9);
}
export function jfxStormHit(job, i, n, m) {
  const c = JOB_COL[job] || '#888', l = LITE[job] || '#fff', x = m.x + rnd(-6, 6), y = m.y, cy = y - 22 * (m.d?.s || 1);
  const ec = job === 'summoner' ? ELEM_C[ELEM[i % 4]] : l, last = i === n - 1;
  // 문양이 위에서 떨어지며 꽂힘
  add(FX, { life: .38, d: (g, p) => { const k = Math.min(1, p / .35), yy = cy - 70 * (1 - ease(k)); drawEmb(g, job, x, yy, (last ? 64 : 46) * (1.4 - .4 * k), c, k < 1 ? k : fade(p, .5), 0, .9); } });
  glow(FX, x, cy, ec, last ? 110 : 70, .35, .12); glow(FX, x, cy, '#ffffff', 30, .22, .12);
  ringL(GR, x, y, ec, 8, last ? 90 : 55, .45, .12, 4);
  sparks(FX, x, cy, ec, last ? 14 : 7, last ? 150 : 90, .45, .12);
  if (job === 'ranger') arrowFall(FX, x + rnd(-10, 10), cy, l, 0);
  if (job === 'wildhunter') { const dir = i % 2 ? -1 : 1; beast(GR, ['wolf', 'boar', 'bear'][i % 3], x - dir * 110, x, y, dir); }
  if (job === 'summoner' && i >= 4) for (const e of ELEM) glow(FX, x + rnd(-24, 24), cy + rnd(-18, 10), ELEM_C[e], 60, .5, .15);
}

// ── Lv.120 전투 각성: 등 뒤에 큰 문양이 떠오르며 빛기둥 · 빛 알갱이 ──
export function jfxAwake(job, x, y) {
  const c = JOB_COL[job] || '#888', l = LITE[job] || '#fff';
  glow(FX, x, y - 30, l, 170, .7); glow(FX, x, y - 30, '#ffffff', 80, .35);
  embPop(GR, job, x, y - 46, 190, c, 1.3, 0, { grow: .2 });
  add(FX, { life: .9, lit: 1, d: (g, p) => { g.globalAlpha = (1 - p) * .85; const w = 34 * (1 - p * .5), h = 320 * ease(Math.min(1, p * 2)); const gr = g.createLinearGradient(0, y - h, 0, y); gr.addColorStop(0, l + '00'); gr.addColorStop(.6, l); gr.addColorStop(1, '#ffffff'); g.fillStyle = gr; g.fillRect(x - w / 2, y - h, w, h); } });
  ringL(GR, x, y, l, 20, 220, .8, 0, 7); sparks(FX, x, y - 30, l, 26, 220, .8); motes(FX, x, y - 20, l, 14, 50, 1.2);
  if (job === 'wildhunter') add(GR, { life: 1, d: (g, p) => drawSummon(g, 'wolf', x, y - 4, { a: (p < .2 ? p / .2 : fade(p, .55)) * .9, sc: 1.3, st: 'in' }) });
}
// 각성이 켜져 있는 동안 (매 장면, 캐릭터 뒤): 은은하게 숨 쉬는 문양 + 발밑 빛 + 올라가는 빛 알갱이
export function jfxAura(g, job, x, y, t, left) {
  if (!FXON) return;
  const c = JOB_COL[job] || '#888', l = LITE[job] || '#fff', a0 = Math.min(1, left / .6), k = 1 + Math.sin(t * 2.4) * .05;
  drawEmb(g, job, x, y - 46, 120 * k, c, a0 * .42, 0, .55);
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a0 * (.5 + .15 * Math.sin(t * 5)); g.drawImage(glowImg(c), x - 46, y - 16, 92, 32);
  for (let i = 0; i < 5; i++) { const ph = (t * .6 + i / 5) % 1, px = x + Math.sin(i * 2.4 + t) * 22; g.globalAlpha = a0 * Math.sin(ph * Math.PI) * .9; g.drawImage(glowImg(l), px - 5, y - 10 - ph * 70 - 5, 10, 10); }
  g.restore();
}

// ───────── 🛡️ 팔라딘 (2026-11-23 사용자: 팔라딘 먼저 개편 — 임팩트가 엄청나게. 모든 빛은 빛노란색) ─────────
const PG = '#ffe9a0', PL = '#fff6d0', PD = '#f0c860';   // 빛노란 · 아주 밝은 · 진한 금빛
// 빛의 대검 그림 (한 번만 그려 둠): 칼날은 흰 심 → 빛노란 가장자리, 금빛 가드·손잡이. 끝(칼끝)이 그림 맨 아래
let SWORD = null;
const SW_W = 160, SW_H = 250;   // 대검 그림 크기
const PB = .5;                   // 2026-11-23 사용자: 너무 밝음 → 팔라딘 빛 전체 밝기 배율
function swordImg() {
  if (SWORD) return SWORD;
  // 2026-11-23 사용자: 검은 더 두껍고 짧게 (예전 120×380, 칼날 반폭 17)
  const W = SW_W, H = SW_H, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), cx = W / 2;
  const bladeTop = 84, tip = H - 4, bw = 29;
  // 칼날 바깥 빛
  let gr = g.createLinearGradient(cx - bw * 2, 0, cx + bw * 2, 0); gr.addColorStop(0, 'rgba(255,233,160,0)'); gr.addColorStop(.5, 'rgba(255,240,190,.55)'); gr.addColorStop(1, 'rgba(255,233,160,0)');
  g.fillStyle = gr; g.beginPath(); g.moveTo(cx - bw * 2, bladeTop); g.lineTo(cx + bw * 2, bladeTop); g.lineTo(cx, tip); g.closePath(); g.fill();
  // 칼날
  gr = g.createLinearGradient(cx - bw, 0, cx + bw, 0); gr.addColorStop(0, '#f2cf6a'); gr.addColorStop(.32, '#fff6d6'); gr.addColorStop(.5, '#ffffff'); gr.addColorStop(.68, '#fff6d6'); gr.addColorStop(1, '#e8bd55');
  g.fillStyle = gr; g.beginPath(); g.moveTo(cx - bw, bladeTop); g.lineTo(cx + bw, bladeTop); g.lineTo(cx + bw * .86, tip - 48); g.lineTo(cx, tip); g.lineTo(cx - bw * .86, tip - 48); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, bladeTop + 8); g.lineTo(cx, tip - 14); g.stroke();   // 가운데 홈 빛
  // 가드 (양쪽으로 날개처럼 휜 금빛)
  gr = g.createLinearGradient(0, bladeTop - 22, 0, bladeTop + 12); gr.addColorStop(0, '#fff3c0'); gr.addColorStop(1, '#d9a83c'); g.fillStyle = gr;
  g.beginPath(); g.moveTo(cx - 70, bladeTop - 24); g.quadraticCurveTo(cx - 38, bladeTop - 2, cx, bladeTop - 10); g.quadraticCurveTo(cx + 38, bladeTop - 2, cx + 70, bladeTop - 24);
  g.quadraticCurveTo(cx + 52, bladeTop + 15, cx, bladeTop + 10); g.quadraticCurveTo(cx - 52, bladeTop + 15, cx - 70, bladeTop - 24); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(cx, bladeTop - 3, 11, 11, 0, 0, 7); g.fill(); g.fillStyle = '#ffd96a'; g.beginPath(); g.ellipse(cx, bladeTop - 3, 7, 7, 0, 0, 7); g.fill();   // 가운데 보석
  // 손잡이 · 끝 장식
  gr = g.createLinearGradient(cx - 9, 0, cx + 9, 0); gr.addColorStop(0, '#c99a3a'); gr.addColorStop(.5, '#fff0b8'); gr.addColorStop(1, '#c99a3a'); g.fillStyle = gr; g.fillRect(cx - 8, 28, 16, bladeTop - 36);
  g.fillStyle = '#ffe9a0'; g.beginPath(); g.moveTo(cx, 6); g.lineTo(cx + 15, 22); g.lineTo(cx, 38); g.lineTo(cx - 15, 22); g.closePath(); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(cx, 22, 5, 7, 0, 0, 7); g.fill();
  return (SWORD = c);
}
// 칼끝이 (x, y)에 꽂힌 대검. s = 크기 배율, a = 투명도, glowA = 뒤 빛
// 2026-11-23 사용자 그림(내 디자인/팔라딘 이펙트 검·마법진·팔라딘 이펙트 → pal-sword · pal-circle · pal-circle2, 흰 그림)을 노란 빛으로 칠해 씀
const PAL = new Map();
function palArt(name, kind) {   // kind: 'sword' = 위 연노랑 → 아래 금빛 / 'ring' = 연노랑 한 색
  const key = name + kind; if (PAL.has(key)) return PAL.get(key);
  const im = getArt(name); if (!im || !im.width) return null;
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d');
  x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in';
  // 2026-11-23 사용자: 검 색이 촌스러움 → 몸은 거의 흰 상아빛(위→아래 아주 옅은 노랑), 테두리만 금빛 (rim)
  if (kind === 'sword') { const gr = x.createLinearGradient(0, 0, 0, c.height); gr.addColorStop(0, '#fffdf6'); gr.addColorStop(.5, '#fff8e4'); gr.addColorStop(1, '#ffefc4'); x.fillStyle = gr; }
  else if (kind === 'rim') x.fillStyle = '#d9a43a';
  else if (kind === 'gold') x.fillStyle = '#ffc94a';
  else x.fillStyle = '#ffe28a';
  x.fillRect(0, 0, c.width, c.height); PAL.set(key, c); return c;
}
// 2026-11-23 사용자 고름: 시안 3(빛 결정, plan/팔라딘 검 시안.png) — 테두리 선 없이 반투명 노란 유리, 안쪽은 흰 빛, 둘레에 노란 빛 무리
// 한 번만 만들어 둠: SWB = 몸(보통 섞기), SWG = 빛 무리(더하기). 그림 둘레 여백 SWP
let SWB = null, SWG = null; const SWP = 48;
function swordLight() {
  if (SWB) return true;
  const im = getArt('pal-sword'); if (!im || !im.width) return false;
  const W = im.width + SWP * 2, H = im.height + SWP * 2, mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const A = mk(), ax = A.getContext('2d'); ax.drawImage(im, SWP, SWP);
  const Bc = mk(), bx = Bc.getContext('2d'); bx.filter = 'blur(5px)'; bx.drawImage(im, SWP, SWP);
  const a = ax.getImageData(0, 0, W, H).data, bl = bx.getImageData(0, 0, W, H).data;
  let mx = 0; for (let i = 3; i < a.length; i += 4) mx = Math.max(mx, (a[i] / 255) * (bl[i] / 255));
  const body = mk(), gx = body.getContext('2d'), out = gx.createImageData(W, H), o = out.data;
  for (let i = 0; i < a.length; i += 4) {
    const al = a[i + 3] / 255; if (!al) continue;
    // 2026-11-23 사용자: 다시 시안 3(빛 결정) — 반투명 노란 유리: 가장자리 노랑(255,204,64) → 안쪽 흰 빛(255,255,237), 가장자리는 조금 더 진하게
    const ins = (al * bl[i + 3] / 255) / (mx || 1), edge = Math.max(0, al - ins * 1.6);   // ins: 안쪽일수록 1
    o[i] = 255; o[i + 1] = Math.min(255, (204 * (1 - ins) + 255 * ins) | 0); o[i + 2] = Math.max(0, (64 * (1 - ins) + 237 * ins - edge * 20) | 0); o[i + 3] = al * .78 * 255;
  }
  gx.putImageData(out, 0, 0); SWB = body;
  const G = mk(), gg = G.getContext('2d');
  const tint = (col, blur, al) => { const t = mk(), tx = t.getContext('2d'); tx.drawImage(im, SWP, SWP); tx.globalCompositeOperation = 'source-in'; tx.fillStyle = col; tx.fillRect(0, 0, W, H); gg.filter = `blur(${blur}px)`; gg.globalAlpha = al; gg.drawImage(t, 0, 0); };
  tint('#ffbf26', 14, .6); gg.filter = 'none'; SWG = G;
  return true;
}
function drawSword(g, x, y, s, a = 1, glowA = 1) {
  if (swordLight()) {
    const im = getArt('pal-sword'), h = SW_H * s * 1.1, k = h / im.height, w = SWB.width * k, hh = SWB.height * k, px = x - w / 2, py = y - h - SWP * k;
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * Math.min(1.3, glowA); g.drawImage(SWG, px, py, w, hh); g.restore();
    g.save(); g.globalAlpha = a; g.drawImage(SWB, px, py, w, hh); g.restore();
    return;
  }
  const im = swordImg(), w = SW_W * s, h = SW_H * s;
  g.save(); g.globalCompositeOperation = 'lighter';
  g.globalAlpha = a * glowA * .22; g.drawImage(softImg(PG), x - w * 1.1, y - h * 1.05, w * 2.2, h * 1.15);
  g.globalAlpha = a * glowA * .25; g.drawImage(glowImg(PL), x - w * .55, y - h * .9, w * 1.1, w * 1.1);
  g.restore();
  g.save(); g.globalAlpha = a; g.drawImage(im, x - w / 2, y - h, w, h);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * .1 * glowA; g.drawImage(im, x - w / 2, y - h, w, h); g.restore();
}
// 2026-11-23 사용자: 너무 하얗기만 함 → 모든 팔라딘 빛은 노란색을 섞음 (흰 심 대신 연노랑, 바깥은 금빛). 밝기는 PB로 줄임
const PY = '#ffd45c', PW = '#fff1b8';   // 금빛 노랑 · 가장 밝은 곳(연노랑)
// 팔라딘 빛 덩이: 흰 심 없이 노란 빛으로 번짐
const pglow = (L, x, y, c, r, life = .35, w = 0, al = 1) => add(L, { life, w, lit: 1, d: (g, p) => { g.globalAlpha = (1 - p) ** 1.5 * PB * al; const s = r * (.6 + p * .6); g.drawImage(softImg(c), x - s, y - s, s * 2, s * 2); } });
// 빛 기둥 (위에서 아래로 떨어지는 빛줄기). w 너비, h 높이, a 밝기
function beam(g, x, y, w, h, a) {
  a *= PB; let gr = g.createLinearGradient(0, y - h, 0, y); gr.addColorStop(0, 'rgba(255,214,92,0)'); gr.addColorStop(.35, 'rgba(255,210,90,.5)'); gr.addColorStop(1, 'rgba(255,232,150,.9)');
  g.globalAlpha = a; g.fillStyle = gr; g.fillRect(x - w, y - h, w * 2, h);
  gr = g.createLinearGradient(x - w, 0, x + w, 0); gr.addColorStop(0, 'rgba(255,236,160,0)'); gr.addColorStop(.5, 'rgba(255,244,196,.85)'); gr.addColorStop(1, 'rgba(255,236,160,0)');
  g.globalAlpha = a * .8; g.fillStyle = gr; g.fillRect(x - w * .38, y - h, w * .76, h);
}

// 성역 전개: 하늘에서 빛의 대검이 내리꽂히며 → 섬광 · 충격파 3겹 · 빛 기둥 · 문양 마법진
export function jfxSanctCast(x, y) {
  const D = .42;   // 떨어지는 시간
  add(FX, { life: D, d: (g, p) => { const e = p * p, yy = y - 700 * (1 - e); drawSword(g, x, yy, 1.05, Math.min(1, p * 3), 1.3);
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .3 * p; g.drawImage(softImg(PY), x - 46, yy - SW_H - 260, 92, 300); g.restore(); } });
  // 꽂히는 순간
  pglow(FX, x, y - 40, PW, 220, .45, D); pglow(FX, x, y - 60, PY, 380, .9, D);
  add(FX, { life: .7, w: D, lit: 1, d: (g, p) => beam(g, x, y, 90 * (1 - p * .6), 900, (1 - p) ** 1.4) });
  for (const [k, r1, lw] of [[0, 380, 12], [.08, 560, 9], [.18, 760, 7]]) ringL(GR, x, y, k ? PY : PW, 30, r1, 1, D + k, lw);
  sparks(FX, x, y - 30, PY, 34, 420, .9, D, 40); sparks(FX, x, y - 10, PW, 20, 260, 1.1, D);
  motes(FX, x, y - 10, PY, 18, 160, 1.6, D);
  // 꽂히는 순간 마법진이 땅에 쫙 펼쳐짐 (사용자 그림, 없으면 문양)
  add(GR, { life: 1, w: D, lit: 1, d: (g, p) => { const mc = palArt('pal-circle', 'ring'); if (!mc) return; const r = SANCT_R * (.3 + .9 * back(Math.min(1, p / .4))) * (p > .4 ? 1 + (p - .4) * .15 : 1);
    g.translate(x, y); g.scale(1, .45); g.rotate(p * .8); g.globalAlpha = (p < .1 ? p / .1 : 1 - Math.max(0, p - .5) / .5) * .9; g.drawImage(mc, -r, -r, r * 2, r * 2); } });
  if (!getArt('pal-circle')) embPop(GR, 'paladin', x, y, 200, PY, 1.2, D, { grow: .4, glow: .5 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283;   // 땅을 따라 퍼지는 빛 줄기
    add(GR, { life: .6, w: D, lit: 1, d: (g, p) => { const r = 40 + 330 * ease(p); g.globalAlpha = (1 - p) * .45; g.strokeStyle = PY; g.lineWidth = 10 * (1 - p) + 2; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x + Math.cos(a) * r * .35, y + Math.sin(a) * r * .35 * .45); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * .45); g.stroke(); } }); }
}
// 성역이 켜져 있는 동안 (매 장면). layer 0 = 캐릭터 아래 (바닥 마법진 · 빛 사슬), 1 = 캐릭터 위 (대검 · 반구 장막)
export const SANCT_R = 190;
// 2026-11-23 사용자: 아우라는 반구(돔) 모양으로 — 원 테두리가 그대로 보이지 않게. 바닥 둘레선 없이, 돔 껍질이 가장자리로 갈수록 살짝 진해지는 빛
function domePath(g, x, y, R, H) {   // 땅 위에 엎어 놓은 반구: 위쪽 곡선 + 앞쪽 바닥 반원
  g.beginPath(); g.moveTo(x - R, y); g.bezierCurveTo(x - R, y - H * 1.33, x + R, y - H * 1.33, x + R, y); g.ellipse(x, y, R, R * .45, 0, 0, Math.PI); g.closePath();
}
export function jfxSanct(g, layer, x, y, t, left, age, mons) {
  if (!FXON) return;
  const a0 = Math.min(1, left / .9) * Math.max(0, Math.min(1, (age - .42) / .4)), R = SANCT_R, k = 1 + Math.sin(t * 2.2) * .03;
  g.save(); g.globalCompositeOperation = 'lighter';
  if (layer === 0) {
    // 바닥: 은은한 노란 빛 웅덩이 + 천천히 도는 문양 마법진 (안쪽만, 바깥 둘레선 없음)
    g.globalAlpha = a0 * .28; g.drawImage(softImg(PY), x - R * 1.1, y - R * .5, R * 2.2, R);
    const mc = palArt('pal-circle', 'ring');
    if (mc) {   // 사용자 그림 마법진: 땅에 눕혀서 천천히 돌고, 바깥에 한 겹 더 반대로 도는 흐린 마법진
      // 2026-11-23 사용자: 마법진이 거의 안 보임 → 보통 섞기(진한 금색)로 먼저 깔고 그 위에 빛을 더함
      const gold = palArt('pal-circle', 'gold');
      g.save(); g.translate(x, y); g.scale(1, .45);
      g.save(); g.rotate(t * .22); const r = R * 1.02 * k;
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = a0 * .75; g.drawImage(gold, -r, -r, r * 2, r * 2);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = a0 * (.45 + .15 * Math.sin(t * 3)); g.drawImage(mc, -r, -r, r * 2, r * 2); g.restore();
      g.save(); g.rotate(-t * .12); const r2 = R * .6; g.globalCompositeOperation = 'source-over'; g.globalAlpha = a0 * .45; g.drawImage(gold, -r2, -r2, r2 * 2, r2 * 2); g.restore();
      g.restore();
    } else {
      g.save(); g.translate(x, y); g.scale(1, .45); g.rotate(t * .25); g.strokeStyle = PY;
      for (const [r, lw, al] of [[R * .72, 2, .3], [R * .42, 3, .3]]) { g.globalAlpha = a0 * al; g.lineWidth = lw; g.beginPath(); g.arc(0, 0, r * k, 0, 7); g.stroke(); }
      g.restore();
    }
    // 끌려오는 몬스터에게 이어지는 빛 사슬
    let n = 0;
    for (const m of mons) { if (m.dead || m.boss || !m.drag || n > 20) continue; n++;
      const my = m.y - 16 * (m.d?.s || 1), d = Math.hypot(m.x - x, my - y), steps = Math.max(3, Math.floor(d / 22));
      for (let i = 1; i < steps; i++) { const f = i / steps, px = m.x + (x - m.x) * f, py = my + (y - 30 - my) * f + Math.sin(f * 6.283 + t * 8) * 4; g.globalAlpha = a0 * (.3 + .2 * Math.sin(t * 10 - i)); g.drawImage(softImg(PY), px - 7, py - 7, 14, 14); }
      g.globalAlpha = a0 * .45; g.drawImage(softImg(PY), m.x - 22, my - 22, 44, 44); }
  } else {
    // 반구 장막: 가운데는 거의 투명, 껍질(가장자리)로 갈수록 노란 빛이 은은히 → 공처럼 보이는 돔
    const H = R * .95, cy = y - H * .35;
    const gr = g.createRadialGradient(x, cy, R * .15, x, cy, R * 1.05); gr.addColorStop(0, 'rgba(255,200,60,.04)'); gr.addColorStop(.55, 'rgba(255,196,56,.10)'); gr.addColorStop(.88, 'rgba(255,200,64,.26)'); gr.addColorStop(1, 'rgba(255,214,96,.36)');   // 2026-11-23 사용자: 아우라에 노란색을 더 섞음
    g.globalAlpha = a0; g.fillStyle = gr; domePath(g, x, y, R, H); g.fill();
    // 돔 위쪽 하이라이트 (빛이 위에서 비치는 느낌)
    g.save(); domePath(g, x, y, R, H); g.clip();
    const hl = g.createRadialGradient(x - R * .25, y - H * .85, 0, x - R * .25, y - H * .85, R * .7); hl.addColorStop(0, 'rgba(255,222,120,.26)'); hl.addColorStop(1, 'rgba(255,210,90,0)');
    g.globalAlpha = a0 * (.8 + .2 * Math.sin(t * 2)); g.fillStyle = hl; g.fillRect(x - R, y - H * 1.4, R * 2, H * 1.4);
    // 돔 표면을 따라 천천히 올라가는 빛 줄기 (돔 안에서만 보임)
    for (let i = 0; i < 10; i++) { const u = ((i / 10 + t * .04) % 1) * 2 - 1, px = x + u * R * .95, hh = H * Math.sqrt(Math.max(0, 1 - u * u)) * 1.1, ph = (t * .35 + i * .37) % 1;
      g.globalAlpha = a0 * .1 * Math.sin(ph * Math.PI); const lg = g.createLinearGradient(0, y - hh, 0, y); lg.addColorStop(0, 'rgba(255,214,92,0)'); lg.addColorStop(1, 'rgba(255,226,130,1)'); g.fillStyle = lg; g.fillRect(px - 10, y - hh, 20, hh); }
    g.restore();
    for (let i = 0; i < 6; i++) { const ph = (t * .5 + i / 6) % 1, px = x + Math.sin(i * 2.1 + t * .7) * R * .7, s = 7; g.globalAlpha = a0 * Math.sin(ph * Math.PI) * .5; g.drawImage(softImg(PY), px - s, y - 10 - ph * 140 - s, s * 2, s * 2); }
    // 2026-11-23 사용자: 끌려오는 몬스터는 스턴 걸린 것처럼 머리 위에 빛이 빙글빙글 돎
    let n = 0;
    for (const m of mons) { if (m.dead || m.boss || !m.held || n > 30) continue; n++;
      const s = m.d?.s || 1, hx = m.x, hy = m.y - 46 * s - 6, rx = 13 + 4 * s, ry = rx * .38;
      g.globalAlpha = a0 * .18; g.strokeStyle = PY; g.lineWidth = 2; g.beginPath(); g.ellipse(hx, hy, rx, ry, 0, 0, 7); g.stroke();
      for (let k = 0; k < 3; k++) { const a = t * 5 + k * 2.094 + m.x * .01, px = hx + Math.cos(a) * rx, py = hy + Math.sin(a) * ry, front = Math.sin(a) > 0, r = front ? 7 : 5;
        g.globalAlpha = a0 * (front ? .85 : .45); g.drawImage(softImg(PY), px - r * 1.6, py - r * 1.6, r * 3.2, r * 3.2); g.drawImage(softImg(PW), px - r * .6, py - r * .6, r * 1.2, r * 1.2); } }
    g.restore(); g.save();
    // 대검: 꽂힌 채 숨 쉬듯 빛남, 끝날 때는 위로 빛 알갱이가 되어 흩어짐
    const out = left < .9 ? 1 - left / .9 : 0;
    if (age > .42) drawSword(g, x, y + 6, 1.05, 1 - out, 1 + .25 * Math.sin(t * 3));   // 떨어지는 동안은 jfxSanctCast가 그림
  }
  g.restore();
}
export function jfxSanctEnd(x, y) { sparks(FX, x, y - 140, PY, 26, 240, 1, 0, 80); motes(FX, x, y - 110, PW, 16, 50, 1.4); pglow(FX, x, y - 130, PY, 200, .6); }
// 끌려가는 몬스터 발밑 흙먼지 + 빛 부스러기
export function jfxDrag(x, y) { add(GR, { life: .5, d: (g, p) => { g.globalAlpha = (1 - p) * .35; g.fillStyle = '#c9b99a'; g.beginPath(); g.ellipse(x, y, 8 + p * 14, 3 + p * 5, 0, 0, 7); g.fill(); } }); if (Math.random() < .5) pglow(FX, x + rnd(-8, 8), y - rnd(4, 20), PY, 16, .4); }

// 심판의 빛: 쓰는 순간 하늘에 거대한 문양 + 사방에서 빛이 모임
export function jfxJudgeCast(x, y) {
  // 하늘에 마법진(사용자 그림)이 돌며 펼쳐지고, 가운데에 팔라딘 문양
  add(FX, { life: 1.8, lit: 1, d: (g, p) => { const mc = palArt('pal-circle2', 'ring'); if (!mc) return; const r = 190 * (.3 + .7 * back(Math.min(1, p / .25)));
    g.translate(x, y - 260); g.scale(1, .55); g.rotate(p * 1.5); g.globalAlpha = (p < .1 ? p / .1 : fade(p, .65)) * .7; g.drawImage(mc, -r, -r, r * 2, r * 2); } });
  embPop(FX, 'paladin', x, y - 260, 220, PY, 1.8, 0, { grow: .2, hold: .65, glow: .5 });
  pglow(FX, x, y - 260, PY, 340, 1.2); pglow(FX, x, y - 260, PW, 140, .5);
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283;   // 빛이 문양으로 빨려 듦
    add(FX, { life: .7, w: i * .015, lit: 1, d: (g, p) => { const r = 420 * (1 - ease(p)), px = x + Math.cos(a) * r, py = y - 260 + Math.sin(a) * r * .6; g.globalAlpha = Math.sin(p * Math.PI) * .6; g.drawImage(softImg(PY), px - 18, py - 18, 36, 36); } }); }
  ringL(GR, x, y, PY, 40, 700, 1.3, 0, 10);
}
// 한 마리에게 내리꽂히는 거대한 빛 (i = 몇 번째, n = 모두 몇 번). 마지막 타격이 가장 큼
export function jfxJudgeHit(i, n, m) {
  const x = m.x, y = m.y, last = i === n - 1, S = last ? 1.35 : 1, cy = y - 22 * (m.d?.s || 1);
  // 2026-11-23 사용자: 너비 줄이기 (기둥 70 → 36, 빛 덩이·고리도 작게)
  add(FX, { life: .14, lit: 1, d: (g, p) => beam(g, x, y, 5 + 14 * p, 1000 * ease(p), .9) });   // 내려오는 가는 빛줄
  add(FX, { life: .9, w: .12, lit: 1, d: (g, p) => { const w = (p < .15 ? 36 * (p / .15) : 36 * (1 - (p - .15) * .9)) * S; beam(g, x, y, w, 1100, (1 - p) ** 1.2);
    g.globalAlpha = (1 - p) * .45; g.drawImage(softImg(PW), x - w * 1.4, y - w * .6, w * 2.8, w * 1.2); } });   // 빛 기둥
  // 발밑에 마법진(사용자 그림)이 펼쳐졌다 사라짐
  add(GR, { life: 1, w: .1, lit: 1, d: (g, p) => { const mc = palArt('pal-circle2', 'ring'); if (!mc) return; const r = 62 * S * (.4 + .6 * back(Math.min(1, p / .3)));
    g.translate(x, y); g.scale(1, .45); g.rotate(p * 1.2); g.globalAlpha = (p < .1 ? p / .1 : 1 - Math.max(0, p - .45) / .55) * .8; g.drawImage(mc, -r, -r, r * 2, r * 2); } });
  pglow(FX, x, cy, PW, 70 * S, .3, .12); pglow(FX, x, cy, PY, 140 * S, .8, .12);
  ringL(GR, x, y, PW, 8, 100 * S, .55, .12, 6); ringL(GR, x, y, PY, 14, 160 * S, .9, .18, 4);
  sparks(FX, x, cy, PY, last ? 18 : 11, 260 * S, .8, .12, 60);
  for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283 + rnd(-.2, .2);   // 땅에 갈라지는 빛 균열
    add(GR, { life: .8, w: .12, lit: 1, d: (g, p) => { const r = 90 * S * ease(Math.min(1, p * 2)); g.globalAlpha = (1 - p) * .55; g.strokeStyle = PY; g.lineWidth = 4 * (1 - p) + 1;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r * .5 + rnd(-3, 3), y + Math.sin(a) * r * .5 * .45); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * .45); g.stroke(); } }); }
  motes(FX, x, y - 20, PY, last ? 8 : 4, 40, 1.3, .2);
}
// 팔라딘 기본 공격: 빛으로 앞을 가르는 초승달 베기 + 앞으로 뻗는 빛줄 (금빛 바깥 → 연노랑 안쪽)
export function jfxLightSlash(x, y, tx, ty) {
  const a = Math.atan2(ty - y, tx - x), R = 52, flip = Math.random() < .5 ? 1 : -1;
  add(FX, { life: .26, lit: 1, d: (g, p) => {
    g.save(); g.translate(x, y); g.rotate(a); g.scale(1, .7 * flip);
    const sp = 2.2, head = -sp / 2 + sp * ease(Math.min(1, p * 1.8)), tail = Math.max(-sp / 2, head - 1.6 + p * 1.2);   // 빛 끝(head)이 휘둘러 나가고 꼬리가 따라감
    for (const [lw, al, c] of [[26, .16, '#f0b432'], [15, .35, PY], [6, .6, PW]]) { g.globalAlpha = al * (1 - p); g.strokeStyle = c; g.lineWidth = lw * (1 - p * .5); g.lineCap = 'round';
      if (head > tail) { g.beginPath(); g.arc(0, 0, R, tail, head); g.stroke(); } }
    g.restore(); } });
  add(FX, { life: .22, lit: 1, d: (g, p) => { const L = 30 + 150 * ease(p), w = 7 * (1 - p); g.save(); g.translate(x, y); g.rotate(a);
    const gr = g.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, 'rgba(255,214,92,0)'); gr.addColorStop(.3, 'rgba(255,226,130,.7)'); gr.addColorStop(1, 'rgba(240,180,50,0)');
    g.globalAlpha = 1 - p; g.fillStyle = gr; g.beginPath(); g.ellipse(L * .5, 0, L * .5, w, 0, 0, 7); g.fill(); g.restore(); } });
  pglow(FX, tx, ty, PY, 50, .25); sparks(FX, tx, ty, PY, 5, 120, .4);
}

// ───────── 💀 워록 (2026-11-23 사용자: 죽음의 손아귀 · 죽음의 저주. 그림은 내 디자인/워록 *.png → warlock-art.py → wl-*.webp, 흰 그림을 보라로 칠해 씀) ─────────
// 2026-11-23 사용자: "빛이 나서 흑마법사 같지 않음" → 워록은 빛(더하기 'lighter')을 쓰지 않고, 어두운 보라 연기·그림자(보통 섞기)로만 그림
const WP = '#6d35c4', WM = '#4a1f80', WD = '#1f0a38', WK = '#12051f';   // 보라 · 진보라 · 아주 어두운 보라 · 거의 검정
const WLA = new Map();
function wlArt(name, col) {   // 흰 그림을 한 색으로 칠한 캔버스 (색마다 한 번)
  const key = name + col; if (WLA.has(key)) return WLA.get(key);
  const im = getArt(name); if (!im || !im.width) return null;
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d');
  x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); WLA.set(key, c); return c;
}
// 어두운 연기 덩이 (커지며 옅어짐) · 어두운 고리 · 흩어지는 연기 — 모두 보통 섞기
const dpuff = (L, x, y, c, r, life = .6, w = 0, a = .6) => add(L, { life, w, d: (g, p) => { g.globalAlpha = (1 - p) ** 1.3 * a; const s = r * (.5 + p * .7); g.drawImage(softImg(c), x - s, y - s * .8, s * 2, s * 1.6); } });
function dring(L, x, y, c, r0, r1, life, w = 0, lw = 6, sy = .45) {
  add(L, { life, w, d: (g, p) => { const r = r0 + (r1 - r0) * ease(p), a = (1 - p) ** 1.3; g.strokeStyle = c; g.beginPath(); g.ellipse(x, y, r, r * sy, 0, 0, 7);
    for (const [k, al] of [[3, .1], [1.8, .2], [1, .45]]) { g.globalAlpha = a * al; g.lineWidth = (lw * (1 - p) + 1.5) * k; g.stroke(); } } });
}
const dsmoke = (L, x, y, n, sp, life = .9, w = 0) => { for (let i = 0; i < n; i++) { const an = rnd(0, 6.283), v = sp * rnd(.3, 1), s = rnd(12, 26), c = [WP, WM, WD][i % 3];
  add(L, { life: life * rnd(.6, 1), w, d: (g, p) => { const k = ease(p), px = x + Math.cos(an) * v * k, py = y + Math.sin(an) * v * k * .7 - 20 * p, r = s * (1 + p * .8); g.globalAlpha = (1 - p) * .5; g.drawImage(softImg(c), px - r, py - r, r * 2, r * 2); } }); } };
// 검은 구체: 가운데는 완전히 검고, 둘레는 어두운 보라 연기가 감돌며 빨려 듦 (빛 없음)
function drawOrb(g, x, y, r, t, a = 1) {
  r = Math.max(.5, r || 0);   // 2026-11-23 커지는 첫 장면에 back(0)이 아주 작은 음수가 돼 그리기가 멈췄음 (사냥 중 가끔 이상한 네모)
  g.save(); g.globalAlpha = a * .55; g.drawImage(softImg(WK), x - r * 2.2, y - r * 2, r * 4.4, r * 4);   // 둘레 어둠
  for (let i = 0; i < 6; i++) { const an = t * 1.6 + i * 1.047, rr = r * (1.15 + .15 * Math.sin(t * 3 + i)), s = r * .7; g.globalAlpha = a * .35; g.drawImage(softImg(i % 2 ? WM : WP), x + Math.cos(an) * rr - s, y + Math.sin(an) * rr * .85 - s, s * 2, s * 2); }   // 감도는 보라 연기
  g.globalAlpha = a;
  const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, '#000000'); gr.addColorStop(.75, '#06020b'); gr.addColorStop(.92, '#2a0f4a'); gr.addColorStop(1, 'rgba(74,31,128,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  for (let i = 0; i < 3; i++) { const a0 = t * (2 + i * .5) + i * 2.1; g.globalAlpha = a * (.5 - i * .1); g.strokeStyle = i % 2 ? WM : WP; g.lineWidth = 2.4 - i * .4;
    g.beginPath(); g.ellipse(x, y, r * (.9 - i * .14), r * (.9 - i * .14) * .9, 0, a0, a0 + 1.7); g.stroke(); }
  g.restore();
}
// 사슬: (x0,y0) → (x1,y1), 고리가 번갈아 누움. sag = 가운데 처짐(+면 오른쪽 법선 쪽), s = 고리 크기
// 2026-11-23 사용자 고름 (plan/워록 사슬 시안 2.png): 테두리 없이 보라 한 색 (반사 없음). 뒤는 빛 대신 옅은 그림자
function drawChain(g, x0, y0, x1, y1, s = 1, sag = 0, a = 1) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 4) return;
  const n = Math.max(2, Math.floor(L / (10 * s))), nx = -dy / L, ny = dx / L, at = f => { const sg = Math.sin(f * Math.PI) * sag; return [x0 + dx * f + nx * sg, y0 + dy * f + ny * sg]; };
  g.save(); g.lineCap = 'round';
  // 2026-11-23 사용자: 그림자 삭제 → 사슬 둘레에 은은한 검은 빛 (어둠이 번지는 기운, 아래로 밀지 않음)
  const m = Math.max(4, Math.floor(L / (12 * s))), gs = 15 * s; g.globalAlpha = a * .2;
  for (let k = 0; k <= m; k++) { const [px, py] = at(k / m); g.drawImage(softImg(WK), px - gs, py - gs, gs * 2, gs * 2); }
  g.globalAlpha = a;
  for (let i = 0; i < n; i++) { const f = (i + .5) / n, [px, py] = at(f), flat = i % 2;
    const ds = Math.PI * Math.cos(f * Math.PI) * sag, tg = Math.atan2(dy + ny * ds, dx + nx * ds);   // 처진 곡선을 따라 고리 방향
    g.save(); g.translate(px, py); g.rotate(tg);
    const rx = 6.5 * s, ry = flat ? 1.4 * s : 3.6 * s;
    g.strokeStyle = '#6a32bd'; g.lineWidth = 2.6 * s; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.stroke();   // 2026-11-23 사용자: 하이라이트(반사) 넣지 말 것 — 보라 한 색
    g.restore(); }
  g.restore();
}
// 손아귀 · 죽음 표식: 테두리 없이 위 보라 → 아래 진보라 (사용자 고름, 2026-11-23 더 어둡게). 그림마다 한 번만 만들어 둠
const GRAD = new Map();
function gradArt(name) {
  if (GRAD.has(name)) return GRAD.get(name); const im = getArt(name); if (!im || !im.width) return null;
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d');
  x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; const gr = x.createLinearGradient(0, 0, 0, c.height); gr.addColorStop(0, '#a983e6'); gr.addColorStop(1, '#4a1f8f'); x.fillStyle = gr; x.fillRect(0, 0, c.width, c.height);
  GRAD.set(name, c); return c;
}
function drawHand(g, x, y, w, h, rot, a) {
  const im = gradArt('wl-hand'); if (!im) return;
  g.save(); g.translate(x, y); g.rotate(rot);
  g.globalAlpha = a * .45; g.drawImage(softImg(WD), -w * .9, -h * .8, w * 1.8, h * 1.6);   // 뒤 어두운 기운
  g.globalAlpha = a; g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
}

// 죽음의 손아귀: 쓰는 순간 맵 가운데에 어두운 차원이 열림 (검은 구체가 커지며 어두운 충격파, 연기가 빨려 듦, 바닥 마법진)
export const GRASP_Y = 86;   // 구체가 떠 있는 높이 (바닥에서)
export function jfxGraspCast(x, y) {
  const oy = y - GRASP_Y;
  add(FX, { life: .55, d: (g, p) => drawOrb(g, x, oy, 46 * back(Math.min(1, p / .7)), p * 20, Math.min(1, p * 3)) });
  for (const [k, r1] of [[0, 360], [.1, 520], [.22, 700]]) dring(GR, x, y, k ? WM : WP, 30, r1, 1.1, .35 + k, 8);
  for (let i = 0; i < 26; i++) { const a = rnd(0, 6.283), r0 = rnd(180, 380), c = [WP, WM, WD][i % 3];   // 빨려 드는 어둠 연기
    add(FX, { life: .6, w: rnd(0, .25), d: (g, p) => { const r = r0 * (1 - ease(p)), px = x + Math.cos(a) * r, py = oy + Math.sin(a) * r * .7; g.globalAlpha = Math.sin(p * Math.PI) * .55; g.drawImage(softImg(c), px - 14, py - 14, 28, 28); } }); }
  add(GR, { life: 1.1, w: .3, d: (g, p) => { const mc = wlArt('wl-circle', WM); if (!mc) return; const r = SANCT_R * (.3 + .9 * back(Math.min(1, p / .4)));
    g.translate(x, y); g.scale(1, .45); g.rotate(-p * .9); g.globalAlpha = (p < .1 ? p / .1 : 1 - Math.max(0, p - .5) / .5) * .8; g.drawImage(mc, -r, -r, r * 2, r * 2); } });
  dpuff(FX, x, oy, WD, 200, .7, .35, .7); dsmoke(FX, x, oy, 18, 260, .9, .4);
}
// 손아귀가 켜져 있는 동안 (매 장면). layer 0 = 바닥 마법진 · 보라 스모그, 1 = 구체 · 사슬 손아귀 (몬스터 위)
export function jfxGrasp(g, layer, x, y, t, left, age, mons, now) {
  if (!FXON) return;
  const a0 = Math.min(1, left / .9) * Math.max(0, Math.min(1, (age - .35) / .4)), R = SANCT_R, oy = y - GRASP_Y;
  if (layer === 0) {
    // 2026-11-23 사용자: 마법진은 바닥에 진하게 (진보라로 또렷하게 + 안쪽 보라로 한 번 더)
    const ml = wlArt('wl-circle', '#3b1470'), mi = wlArt('wl-circle', '#6a32bd');
    if (ml) { g.save(); g.translate(x, y); g.scale(1, .45); g.rotate(-t * .2); const r = R * 1.02; g.globalAlpha = a0 * .68; g.drawImage(ml, -r, -r, r * 2, r * 2);   // 2026-11-23 사용자: 살짝 연하게 (.9 → .68)
      g.globalAlpha = a0 * (.34 + .1 * Math.sin(t * 3)); g.drawImage(mi, -r * .985, -r * .985, r * 1.97, r * 1.97); g.restore(); }
    return;
  }
  // 구체 (숨 쉬듯 커졌다 작아짐)
  const out = left < .9 ? 1 - left / .9 : 0, r = 46 * (1 + Math.sin(t * 2.5) * .05) * (1 - out * .7);
  // 2026-11-23 사용자: 스모그가 계속 생겨나 빙글빙글 돌며 공중의 검은 구체 안으로 빨려 들어가 사라짐 (블랙홀처럼)
  //   바닥 마법진 둘레에서 생겨남 → 돌면서 구체 쪽으로 떠오름 → 가까워질수록 빨리 돌고 작아짐 → 구체 안에서 사라짐. 덩이마다 뒤에 꼬리 연기 2개
  // 2026-11-23 사용자 고름 (plan/워록 스모그 시안.png B): 가는 연기 줄기가 실처럼 피어올라 빙글빙글 돌며 구체로 빨려 듦. 입체적으로 —
  //   줄기 마디마다 구체 뒤쪽(sin < 0)이면 구체보다 먼저 옅게, 앞쪽이면 구체 위에 진하게 그려서 구체를 감아 도는 것처럼 보임
  if (age > .5) {
    const N = STRAND_N, K = 22, A = a0 * (1 - out), segs = [[], []];   // 0 = 뒤, 1 = 앞
    for (let i = 0; i < N; i++) {
      const q0 = (t * .2 + i / N) % 1, al = Math.min(1, q0 * 4) * (1 - Math.max(0, q0 - .86) / .14);   // 생겨날 때 서서히, 구체에 닿을 때 사라짐
      let prev = null;
      for (let k = 0; k <= K; k++) {
        const q = Math.max(0, q0 - (K - k) * .02), e = q * q * (3 - 2 * q), rr = R * 1.15 * (1 - e) + r * .55 * e, an = i * 2.399 + t * .6 + q * q * 7.5;   // 가까워질수록 빨리 돎
        const cy = y - 8 + (oy - (y - 8)) * e, sy = .45 + .45 * e, pt = [x + Math.cos(an) * rr, cy + Math.sin(an) * rr * sy, Math.sin(an)];
        if (prev && q > 0) { const f = k / K; segs[(prev[2] + pt[2]) / 2 > 0 ? 1 : 0].push([prev[0], prev[1], pt[0], pt[1], (2 + 6 * f) * (1 - e * .5), al * f]); }   // 머리 쪽일수록 굵고 진함
        prev = pt;
      }
    }
    // 2026-11-23 사용자: 더 블러 → 줄기를 작은 판(실제 크기의 BLUR_K배)에 그린 뒤 크게 늘려 붙임 = 부드럽게 번진 연기 (매 장면 필터 없이 가벼움)
    const bx = x - R * 1.45, by = oy - r - 40, bw = R * 2.9, bh = y + R * .62 - by;
    const strands = (L, depth, cv) => {
      const k = BLUR_K, W2 = Math.ceil(bw * k), H2 = Math.ceil(bh * k); if (cv.width !== W2 || cv.height !== H2) { cv.width = W2; cv.height = H2; }
      const q = cv.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W2, H2); q.setTransform(k, 0, 0, k, -bx * k, -by * k); q.lineCap = 'round';
      for (const [w, ka, col] of [[4, .12, '#3d1873'], [2, .2, '#4a1f80'], [1, .28, '#5a2a9e']]) { q.strokeStyle = col;
        for (const [x0, y0, x1, y1, lw, a] of L) { q.globalAlpha = Math.min(1, A * a * ka * depth); q.lineWidth = lw * w; q.beginPath(); q.moveTo(x0, y0); q.lineTo(x1, y1); q.stroke(); } }
      g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.globalAlpha = 1; g.drawImage(cv, bx, by, bw, bh); g.restore(); };
    strands(segs[0], .55, BLUR_CV[0]);   // 구체 뒤 (옅게)
    drawOrb(g, x, oy, r, t, 1 - out);
    strands(segs[1], 1, BLUR_CV[1]);     // 구체 앞
  }
  // 끌려오는 · 붙잡힌 몬스터마다: 구체에서 사슬이 뻗어 나가 손아귀가 붙잡음 (처음 붙잡을 때 사슬이 쭉 뻗음)
  let n = 0;
  for (const m of mons) { if (m.dead || m.boss || !m.held || n > 22) continue; n++;
    const s = m.d?.s || 1, mx = m.x, my = m.y - 20 * s, k = Math.min(1, Math.max(0, (now - (m.hAt || 0)) / .35)), dx = mx - x, dy = my - oy, d = Math.hypot(dx, dy) || 1;
    const sx = x + dx / d * r * .9, sy = oy + dy / d * r * .9, tx = sx + (mx - sx) * ease(k), ty = sy + (my - sy) * ease(k);
    drawChain(g, sx, sy, tx, ty, 1.1, Math.sin(t * 3 + m.x * .05) * 6 * k, a0);
    drawHand(g, tx, ty, 44 * Math.max(.8, s), 52 * Math.max(.8, s), Math.atan2(dy, dx) + Math.PI / 2, a0);
  }
}
export function jfxGraspEnd(x, y) {
  const oy = y - GRASP_Y;
  add(FX, { life: .4, d: (g, p) => drawOrb(g, x, oy, 46 * (1 - ease(p)), p * 30, 1 - p) });
  dpuff(FX, x, oy, WD, 180, .6, .3, .7); dsmoke(FX, x, oy, 22, 280, .9, .3); dring(GR, x, y, WM, 20, 300, .7, .3, 6);
}

// 죽음의 저주: 쓰는 순간 내 위로 어둠(사용자 그림 '워록 마법 효과')이 솟고, 발밑에 마법진
export function jfxCurseCast(x, y) {
  add(GR, { life: 1.4, d: (g, p) => { const mc = wlArt('wl-circle', WM); if (!mc) return; const r = 120 * (.3 + .7 * back(Math.min(1, p / .3)));
    g.translate(x, y); g.scale(1, .45); g.rotate(p * 1.2); g.globalAlpha = (p < .1 ? p / .1 : fade(p, .55)) * .8; g.drawImage(mc, -r, -r, r * 2, r * 2); } });
  add(FX, { life: 1.6, d: (g, p) => { const im = wlArt('wl-magic', WD), md = wlArt('wl-magic', WP); if (!im) return; const h = 260 * (.5 + .5 * ease(Math.min(1, p / .35))), w = h * im.width / im.height, a = p < .12 ? p / .12 : fade(p, .55);
    g.globalAlpha = a * .9; g.drawImage(im, x - w / 2, y - h + 10, w, h); g.globalAlpha = a * .4; g.drawImage(md, x - w / 2, y - h + 10, w, h); } });
  dpuff(FX, x, y - 90, WD, 240, 1, 0, .6); dring(GR, x, y, WM, 30, 620, 1.2, .15, 9);
  for (let i = 0; i < 18; i++) add(FX, { life: rnd(.9, 1.5), w: rnd(0, .4), d: (g, p) => { const ox = rnd(-90, 90), s = rnd(18, 34); g.globalAlpha = Math.sin(p * Math.PI) * .5; g.drawImage(softImg(i % 2 ? WD : WM), x + ox * (1 + p) - s, y - 30 - p * 160 - s, s * 2, s * 2); } });
}
// 저주가 걸려 있는 동안 (매 장면). C = {age, left, ch: [{x0, y0, x1, y1, sag, ph}]}
//   layer 0 = 맵 가장자리에 걸친 사슬 (흔들림), 1 = 모든 몬스터 머리 위 해골 인장
export function jfxCurse(g, layer, C, t, mons) {
  if (!FXON) return;
  const a0 = Math.min(1, C.left / .8) * Math.min(1, C.age / .5);
  if (layer === 0) {
    for (const c of C.ch) { const sw = Math.sin(t * 1.3 + c.ph) * 6, k = Math.min(1, Math.max(0, (C.age - c.w) / .4));
      if (k <= 0) continue; const ex = c.x0 + (c.x1 - c.x0) * ease(k), ey = c.y0 + (c.y1 - c.y0) * ease(k);
      drawChain(g, c.x0, c.y0, ex, ey, 2.2, c.sag + sw, a0 * .9); }   // 2026-11-23 사용자: 크게, 맵 가장자리(사이드)에만
    return;
  }
  let n = 0;
  for (const m of mons) { if (m.dead || n > 40) continue; n++;
    const s = m.d?.s || 1, bob = Math.sin(t * 3 + m.x * .07) * 3;
    g.save(); g.globalAlpha = a0 * (.4 + .15 * Math.sin(t * 5 + m.x)); g.drawImage(softImg(WD), m.x - 26, m.y - 62 * s + bob - 24, 52, 48); g.restore();   // 표식 뒤 어둠
    const im = gradArt('wl-seal'); if (im) { const w = 32 * Math.max(1, s * .9), h = w * im.height / im.width; g.save(); g.globalAlpha = a0; g.drawImage(im, m.x - w / 2, m.y - 62 * s + bob - h / 2, w, h); g.restore(); } }   // 2026-11-23 사용자: 테두리 없이 보라
}
export function jfxCurseHit(m) {
  const s = m.d?.s || 1, x = m.x, y = m.y - 22 * s;
  dpuff(FX, x, y, WM, 34 * s, .4, 0, .55); dsmoke(FX, x, y, 3, 60, .5);
  add(FX, { life: .35, d: (g, p) => { g.globalAlpha = (1 - p) * .6; g.fillStyle = WK; g.beginPath(); g.ellipse(x, y + 4, 14 * s * (1 + p), 8 * s * (1 + p), 0, 0, 7); g.fill(); } });
}

// ───────── 🐺 와일드헌터 (2026-11-23 사용자: 늑대 5마리 — 내 디자인/와일드 헌터 늑대들.png → wildhunter-art.py → wh-wolf1~5) ─────────
//   늑대 몰이: 늑대 4마리가 사냥터 가장자리에서 가운데로 몬스터를 몰아오고(달려 들어왔다 다시 나가기를 되풀이), 대장 늑대(1번 검은 늑대)는 가운데서 으르렁대며 거리를 유지
//   늑대 질풍: 늑대 5마리가 돌풍처럼 몬스터 사이를 빠르게 오가며 물어뜯음 (바람 자국 · 잔상)
const WG = '#9be86a', WGD = '#4f8f35', WGL = '#c8ff9a';   // 바람 연두 · 진한 풀색 · 밝은 연두 (2026-11-23 사용자: 하얀 대신 초록 발광)   // 바람 연두 · 진한 풀색
// 2026-11-23 사용자: 늑대에 외곽선 → 그림마다 한 번, 검은 실루엣을 둘레 16방향으로 밀어 깐 뒤 그림을 얹은 판을 만들어 둠 (게임 캐릭터·몬스터와 같은 굵은 검은 테두리)
// 자세 pose: 'wolf' 서 있기 · 'atk' 발톱으로 덮치기(그림은 왼쪽으로 덮침) · 'howl' 울부짖기 (2026-11-23 늑대 바리에이션)
const WOLFC = {}, WOLF_INK = 5;   // 원본(높이 220px) 기준 테두리 두께 (2026-11-23 사용자: 9 → 5, 덜 두껍게)
function wolfArt(k, pose = 'wolf') {
  const key = pose + k; if (WOLFC[key]) return WOLFC[key]; const im = getArt('wh-' + pose + k); if (!im || !im.width) return pose === 'wolf' ? null : wolfArt(k);
  const P = WOLF_INK + 2, c = document.createElement('canvas'); c.width = im.width + P * 2; c.height = im.height + P * 2; const x = c.getContext('2d');
  const sil = document.createElement('canvas'); sil.width = im.width; sil.height = im.height; const s = sil.getContext('2d'); s.drawImage(im, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = '#1a1420'; s.fillRect(0, 0, sil.width, sil.height);
  for (let i = 0; i < 16; i++) { const an = i / 16 * 6.283; x.drawImage(sil, P + Math.cos(an) * WOLF_INK, P + Math.sin(an) * WOLF_INK); }
  x.drawImage(im, P, P); c.pad = P; c.ih = im.height; return (WOLFC[key] = c);
}
function drawWolf(g, k, x, y, h, dir = 1, a = 1, tilt = 0, sq = 0, pose = 'wolf', z = 0) {   /* z = 점프 높이 (그림자는 땅에 두고 몸만 올림) */   // (x, y) = 발. h = 그림 높이(테두리 빼고). 그림은 앞을 봄 → 달릴 땐 기울이고 눌러서 속도감
  const im = wolfArt(k, pose); if (!im) return;
  const sc = h / im.ih, w = im.width * sc, hh = im.height * sc, pd = im.pad * sc;
  g.save(); g.globalAlpha = a * .25; g.fillStyle = '#1f2a1a'; g.beginPath(); g.ellipse(x, y + 1, w * .36 * (z ? Math.max(.5, 1 - z / 120) : 1), h * .07, 0, 0, 7); g.fill();   // 발밑 그림자
  g.globalAlpha = a; g.translate(x, y - z); g.rotate(tilt); g.scale(dir * (1 + sq * .12) * (pose === 'howl' ? .84 : 1), 1 - sq * .1); g.drawImage(im, -w / 2, -h - pd, w, hh); g.restore();   // 울부짖기는 가로만 살짝 좁게 (2026-11-23 사용자: 펑퍼짐함)
}
const wdust = (x, y, s = 1) => add(GR, { life: .5, d: (g, p) => { g.globalAlpha = (1 - p) * .35; g.fillStyle = '#b9a988'; g.beginPath(); g.ellipse(x, y, (6 + p * 12) * s, (2.5 + p * 4) * s, 0, 0, 7); g.fill(); } });
// 바람 자국: (x0,y0) → (x1,y1) 휘는 흰·연두 줄 몇 가닥이 빠르게 사라짐
function windLine(x0, y0, x1, y1, w = 0) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  for (let i = 0; i < 3; i++) { const off = (i - 1) * 7, bend = rnd(-14, 14);
    add(FX, { life: .32, w: w + i * .02, d: (g, p) => { g.globalAlpha = (1 - p) * (i === 1 ? .7 : .4); g.strokeStyle = i === 1 ? WGL : WG; g.lineWidth = (i === 1 ? 2.4 : 1.6) * (1 - p * .5); g.lineCap = 'round';
      const a = Math.max(0, p * 1.4 - .35), b = Math.min(1, p * 1.6); g.beginPath();
      for (let k = 0; k <= 8; k++) { const f = a + (b - a) * k / 8, s = Math.sin(f * Math.PI) * bend; const px = x0 + dx * f + nx * (off + s), py = y0 + dy * f + ny * (off + s); k ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); } }); }
}

// 2026-11-23 사용자: 팔라딘·워록보다 아쉬움 → 늑대마다 색이 있는 큰 발톱 자국(늑대 바리에이션의 발톱 색) · 흩날리는 나뭇잎 · 땅에 남는 발자국 · 울음 파동
const WCOL = ['#e9e9f2', '#ff8a3a', '#c8e05a', '#6fd0ff', '#b48cff'];   // 1 검정(은빛) · 2 붉은(불꽃) · 3 노란(풀잎) · 4 푸른(얼음) · 5 회색(보라)
function clawSlash(x, y, k, dir = 1, s = 1, w = 0) {   // 세 줄 초승달 발톱 자국이 휙 그어짐 (빛 + 색)
  const col = WCOL[(k - 1) % 5], R = 30 * s;
  add(FX, { life: .32, w, lit: 1, d: (g, p) => { const sw = Math.min(1, p / .35);
    for (let j = -1; j <= 1; j++) { g.save(); g.translate(x + j * 7 * s * dir, y + j * 5 * s); g.scale(dir, .8); const a0 = -2.3, a1 = a0 + 1.6 * sw;
      for (const [lw, al, c] of [[9, .25, col], [4.5, .6, col], [1.6, .95, WGL]]) { g.globalAlpha = al * (1 - p); g.strokeStyle = c; g.lineWidth = lw * s * (1 - p * .4); g.lineCap = 'round'; g.beginPath(); g.arc(0, R * .6, R, a0, a1); g.stroke(); }
      g.restore(); } } });
  glow(FX, x, y, col, 46 * s, .25, w);
}
function leaves(x, y, n = 6, sp = 140, w = 0) {   // 흩날리는 나뭇잎 (빙글빙글 돌며 떨어짐)
  for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), v = sp * rnd(.4, 1), rot = rnd(0, 6), vr = rnd(-9, 9), c = ['#8fbf5a', '#b9d66a', '#6f9a45'][i % 3], s = rnd(4, 7);
    add(FX, { life: rnd(.7, 1.2), w, d: (g, p) => { const px = x + Math.cos(a) * v * ease(p), py = y + Math.sin(a) * v * .6 * ease(p) + p * p * 40; g.globalAlpha = 1 - p * p; g.fillStyle = c;
      g.save(); g.translate(px, py); g.rotate(rot + vr * p); g.scale(1, Math.abs(Math.cos(p * 9 + rot)) * .8 + .2); g.beginPath(); g.ellipse(0, 0, s, s * .45, 0, 0, 7); g.fill(); g.restore(); } }); }
}
function paw(x, y, an) {   // 땅에 남는 발자국 (천천히 사라짐)
  add(GR, { life: 1.5, d: (g, p) => { g.globalAlpha = (1 - p) * .38; g.fillStyle = '#4a3c28';   /* 2026-11-23 사용자: 발자국 너무 자주 → 덜 자주, 빨리 사라짐 */ g.save(); g.translate(x, y); g.rotate(an); g.scale(1, .6);
    g.beginPath(); g.ellipse(0, 2, 4.2, 3.6, 0, 0, 7); g.fill(); for (const [dx, dy] of [[-4.2, -3], [-1.4, -5.2], [1.4, -5.2], [4.2, -3]]) { g.beginPath(); g.ellipse(dx, dy, 1.6, 1.9, 0, 0, 7); g.fill(); } g.restore(); } });
}
function howlWave(x, y, col = '#b8f06a', w = 0) {   // 2026-11-23 사용자: 대장 늑대 스킬도 초록, 더 눈에 띄게   // 울음 파동: 앞쪽으로 퍼지는 부채꼴 호 세 겹
  for (let j = 0; j < 3; j++) add(FX, { life: .7, w: w + j * .08, lit: 1, d: (g, p) => { const r = 28 + 150 * ease(p); g.globalAlpha = (1 - p) * .85; g.strokeStyle = col; g.lineWidth = 7 * (1 - p) + 1.6; g.lineCap = 'round';
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x, y, r, r * .7, 0, s < 0 ? Math.PI + .5 : -.5 - .9, s < 0 ? Math.PI + .5 + .9 : -.5); g.stroke(); } } });
}
// 2026-11-23 와일드헌터 기본 공격(화살)이 맞을 때: 초록 바람 고리 + 빛 + 나뭇잎 몇 장
export function jfxWildHit(x, y) { glow(FX, x, y, '#98d65a', 40, .25); ringL(GR, x, y + 14, '#c6f09a', 6, 34, .3, 0, 3); if (Math.random() < .5) leaves(x, y, 2, 70); add(FX, { life: .2, lit: 1, d: (g, p) => { g.globalAlpha = (1 - p) * .8; g.strokeStyle = '#eaffd6'; g.lineWidth = 2 * (1 - p) + .8; g.beginPath(); g.ellipse(x, y, 8 + p * 16, (8 + p * 16) * .5, 0, 0, 7); g.stroke(); } }); }
// 늑대 몰이 — 쓰는 순간: 가운데에 대장 늑대가 뛰어들고(먼지·충격파), 사방 가장자리에서 늑대 4마리가 나타남
export function jfxHerdCast(x, y) {
  add(FX, { life: .45, d: (g, p) => { const e = ease(p); drawWolf(g, 1, x, y - 140 * (1 - e) + Math.sin(e * Math.PI) * -30, 92, 1, Math.min(1, p * 3)); } });
  add(FX, { life: .8, w: .45, d: (g, p) => drawWolf(g, 1, x, y, 94, 1, fade(p, .7), 0, p < .15 ? .4 : 0, 'howl') });   // 떨어지자마자 울부짖기
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; add(GR, { life: .7, w: .45, d: (g, p) => { const r = 20 + 110 * ease(p); g.globalAlpha = (1 - p) * .35; g.fillStyle = '#b9a988'; g.beginPath(); g.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r * .45, 14 * (1 - p * .4), 6, 0, 0, 7); g.fill(); } }); }
  ringL(GR, x, y, '#e9dcc0', 20, 260, .8, .45, 6);
  add(GR, { life: 1, w: .4, d: (g, p) => { const zl = wlArt('wh-zone', '#9be05a'); if (!zl) return; const r = SANCT_R * (.3 + 1.3 * ease(p)); g.translate(x, y); g.scale(1, .45); g.rotate(p * .6); g.globalAlpha = (1 - p) * .85; g.drawImage(zl, -r, -r, r * 2, r * 2); } });   // 영역이 크게 퍼짐
  howlWave(x, y - 60, '#b8f06a', .5); leaves(x, y - 30, 14, 200, .45);
}
// 켜져 있는 동안 (매 장면). layer 0 = 가운데 흙빛 원(대장 자리), 1 = 늑대들 (몬스터 위)
const HERD_P = 4.2;   // 몰이 늑대 한 번 돌기 시간 (들어오기 → 둘레 돌아다니기 → 나가기)
export function jfxHerd(g, layer, x, y, t, left, age, mons) {
  const a0 = Math.min(1, left / .9) * Math.max(0, Math.min(1, (age - .35) / .4)), R = SANCT_R;
  if (layer === 0) {   /* 이펙트를 끄면 영역 고리는 안 그림 */ if (!FXON) return;   // 2026-11-23 사용자 그림 '와헌 늑대의 영역': 대장 둘레 바닥에 영역 고리 (몬스터가 멈추는 거리). 으르렁댈 때마다 툭 넓어졌다 돌아옴
    const zr = wlArt('wh-zone', '#24401a'), zl = wlArt('wh-zone', '#8fe04a'), gp = (t % 2) / 2, pulse = gp < .3 ? Math.sin(gp / .3 * Math.PI) * .12 : 0;
    g.save(); g.globalAlpha = a0 * .2; g.fillStyle = '#5a8a3a'; g.beginPath(); g.ellipse(x, y, R * .55, R * .55 * .45, 0, 0, 7); g.fill(); g.restore();
    if (zr) { g.save(); g.translate(x, y); g.scale(1, .45); g.rotate(t * .15); const r = R * .62 * (1 + pulse); g.globalAlpha = a0 * .7; g.drawImage(zr, -r - 3, -r - 3, r * 2 + 6, r * 2 + 6); g.globalAlpha = a0; g.drawImage(zl, -r, -r, r * 2, r * 2);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = a0 * (.35 + pulse * 3); g.drawImage(zl, -r, -r, r * 2, r * 2); g.restore(); }   // 초록 영역 + 빛 한 겹 (으르렁 때 더 밝게)
    return; }
  // 몰이 늑대 4마리 (2·3·4·5) — 2026-11-23 사용자: 가운데까지 오지 말고 중간까지만, 둘레를 더 돌아다니게
  //   가장자리에서 중간쯤(R × 1.25)까지 달려옴 → 그 둘레를 이리저리 돌아다니며 몰기(반지름도 조금씩 출렁) → 다시 바깥으로. 방향은 4방향 + 조금씩 흔들림
  for (let i = 0; i < 4; i++) {
    const tt = t + i * HERD_P / 4, ph = (tt / HERD_P) % 1, cyc = Math.floor(tt / HERD_P), sd = (cyc * 7 + i * 3) % 5 - 2, an0 = i * 1.571 + .4 + sd * .2, spin = (i % 2 ? 1 : -1) * (1.1 + Math.abs(sd) * .15);
    const rmid = R * 1.25, rout = R * 2.2, pos = p => {   // 그 순간 자리 (각도 · 반지름)
      if (p < .25) { const e = ease(p / .25); return [an0, rout + (rmid - rout) * e]; }
      if (p < .8) { const k = (p - .25) / .55; return [an0 + spin * k + Math.sin(k * 9 + i) * .08, rmid + Math.sin(k * 6.3 + i * 2) * R * .18]; }
      const e = (p - .8) / .2; return [an0 + spin, rmid + (rout - rmid) * e * e]; };
    const [an, r] = pos(ph), [an2, r2] = pos(Math.min(.999, ph + .01));
    const px = x + Math.cos(an) * r, py = y + Math.sin(an) * r * .45, qx = x + Math.cos(an2) * r2, vx = qx - px;
    const fade = ph > .9 ? 1 - (ph - .9) / .1 : ph < .06 ? ph / .06 : 1, howl = ph > .45 && ph < .58 && (cyc + i) % 2 === 0, bob = howl ? 0 : Math.abs(Math.sin(t * 14 + i)) * 5;   // 몰이 중간에 가끔 멈춰 울부짖기
    if (!howl && Math.random() < .22) wdust(px - Math.sign(vx) * 12, py + 2, .9);
    if (!howl && Math.random() < .018) paw(px + rnd(-6, 6), py + 3, Math.atan2(Math.sin(an2) * r2 * .45 - Math.sin(an) * r * .45, vx) + Math.PI / 2);   // 발자국
    if (howl && Math.random() < .08) howlWave(px, py - 40, '#b8f06a');
    drawWolf(g, i + 2, px, py - bob, howl ? 74 : 72, vx < 0 ? -1 : 1, a0 * fade, howl ? 0 : Math.sign(vx) * .1, howl ? 0 : .45, howl ? 'howl' : 'wolf');
  }
  // 대장 늑대 (1번): 가운데에서 천천히 방향을 바꾸며 서 있고, 2초마다 으르렁 → 퍼지는 고리 (몬스터와 거리 유지)
  const turn = Math.sin(t * .8) > 0 ? 1 : -1, gr = (t % 2) / 2;
  if (gr < .45 && FXON) {   // 2026-11-23 사용자 그림 '와헌 늑대 위협': 으르렁댈 때 대장 위로 늑대 얼굴이 크게 솟았다 사라짐 (어두운 테두리 + 호박색)
    const k = gr / .45, th = wlArt('wh-threat', '#c8ff7a'), tg2 = wlArt('wh-threat', '#4f9a2a');   // 2026-11-23 사용자: 지저분함 → 테두리 없이 한 겹 + 뒤에 부드러운 호박빛, 조금 작고 옅게
    if (th) { const s = 76 * (.7 + .45 * back(Math.min(1, k * 2.2))), w = s * th.width / th.height, hy = y - 150 - k * 16, al = a0 * (k < .12 ? k / .12 : 1 - Math.max(0, k - .4) / .6);
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * .7; g.drawImage(softImg('#7ed43a'), x - s * 1.2, hy - s * 1.2, s * 2.4, s * 2.4); g.globalCompositeOperation = 'source-over';
      g.globalAlpha = al; g.drawImage(tg2, x - w / 2 - 2, hy - s / 2 + 3, w + 4, s + 2); g.drawImage(th, x - w / 2, hy - s / 2, w, s);   // 짙은 초록 그림자 위에 밝은 초록 얼굴
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * .35; g.drawImage(th, x - w / 2, hy - s / 2, w, s); g.restore(); } }
  if (gr < .02) howlWave(x, y - 50);   // 으르렁 → 울음 파동
  drawWolf(g, 1, x, y, 92 * (1 + (gr < .12 ? .06 : 0)), turn, a0, 0, gr < .12 ? .4 : 0, gr < .3 ? 'howl' : 'wolf');   // 으르렁댈 때는 울부짖는 자세
}
export function jfxHerdEnd(x, y) { for (let i = 0; i < 8; i++) wdust(x + rnd(-40, 40), y + rnd(-10, 10), 1.3); ringL(GR, x, y, '#e9dcc0', 20, 200, .6, 0, 5); }

// 늑대 질풍 — 늑대 5마리가 몬스터 사이를 빠르게 오가며 물어뜯음
const GUST = { on: 0, t: 0, wolves: [] };
export function jfxGustStart(x, y, dur, ride) {   // ride: 내가 1번(검은 대장) 늑대를 타므로 나머지 4마리만 달려듦
  GUST.on = 1; GUST.t = dur; GUST.howl = .55;
  GUST.wolves = (ride ? [2, 3, 4, 5] : [1, 2, 3, 4, 5]).map((k, i) => { const a = i / 5 * 6.283; return { k, x: x + Math.cos(a) * 30, y: y + Math.sin(a) * 14, x0: x, y0: y, x1: x + Math.cos(a) * 30, y1: y + Math.sin(a) * 14, d: .2, s: 0, dir: 1 }; });
  for (let i = 0; i < 6; i++) windLine(x - 120 + rnd(-30, 30), y - 20 + rnd(-40, 40), x + 120 + rnd(-30, 30), y - 20 + rnd(-40, 40), i * .04);
  ringL(GR, x, y, WG, 20, 320, .7, 0, 6);
  for (let i = 0; i < 4; i++) add(FX, { life: .9, w: i * .06, lit: 1, d: (g, p) => { const r = 30 + 60 * p + i * 12; g.globalAlpha = (1 - p) * .6; g.strokeStyle = i % 2 ? WGL : WG; g.lineWidth = 3 * (1 - p) + 1; g.beginPath(); g.ellipse(x, y - 20 - p * 60 - i * 10, r, r * .32, 0, p * 9 + i, p * 9 + i + 3.6); g.stroke(); } });   // 솟아오르는 회오리
  leaves(x, y - 30, 16, 220); howlWave(x, y - 50, WG);
}
// 한 번 공격할 때: 목표 몬스터마다 늑대 한 마리가 지금 자리에서 그 몬스터 뒤쪽까지 쏜살같이 지나감 (몬스터를 관통하듯)
export function jfxGustTick(targets) {
  if (!GUST.on) return;
  targets.forEach((m, i) => { const w = GUST.wolves[i % GUST.wolves.length], tx = m.x, ty = m.y, dx = tx - w.x, dy = ty - w.y, L = Math.hypot(dx, dy) || 1, over = 26 + rnd(0, 20);
    w.x0 = w.x; w.y0 = w.y; w.x1 = tx + dx / L * over; w.y1 = ty + dy / L * over * .6; w.s = 0; w.d = Math.min(.26, .1 + L / 2600); w.dir = dx < 0 ? -1 : 1;
    windLine(w.x0, w.y0 - 16, w.x1, w.y1 - 16);
    clawSlash(tx, ty - 22 * (m.d?.s || 1), w.k, w.dir, Math.max(1, (m.d?.s || 1) * .9), w.d * .6);   // 그 늑대 색의 발톱 자국
    if (Math.random() < .35) leaves(tx, ty - 20, 3, 90, w.d * .6);
  });
}
export function jfxGustDraw(g, dt = dtNow) {   // 매 장면 (몬스터 위)
  if (!GUST.on && !GUST.wolves.length) return;
  GUST.t -= dt; GUST.howl = Math.max(0, (GUST.howl || 0) - dt); const end = GUST.t <= 0, fadeAll = Math.max(0, Math.min(1, (GUST.t + .5) / .5));
  if (end && fadeAll <= 0) { GUST.on = 0; GUST.wolves = []; return; }
  for (const w of GUST.wolves) {
    w.s = Math.min(1, w.s + dt / w.d); const e = 1 - (1 - w.s) ** 2, nx = w.x0 + (w.x1 - w.x0) * e, ny = w.y0 + (w.y1 - w.y0) * e, moving = w.s < 1;
    if (moving) for (let k = 1; k <= 3; k++) { const f = Math.max(0, e - k * .12); drawWolf(g, w.k, w.x0 + (w.x1 - w.x0) * f, w.y0 + (w.y1 - w.y0) * f, 70, -w.dir, .18 * (4 - k) / 3 * fadeAll, w.dir * .12, .3, 'atk'); }   // 잔상 (덮치는 자세)
    w.x = nx; w.y = ny;
    const pose = GUST.howl > 0 ? 'howl' : moving ? 'atk' : 'wolf';
    drawWolf(g, w.k, nx, ny - (moving ? Math.sin(e * Math.PI) * 10 : Math.abs(Math.sin(performance.now() / 90 + w.k)) * 3), pose === 'atk' ? 74 : 70, pose === 'atk' ? -w.dir : w.dir, fadeAll, moving ? w.dir * .12 : 0, moving ? .3 : 0, pose);
    if (moving && Math.random() < .4) wdust(nx, ny + 2, .7);
  }
}
// 2026-11-23 사용자: 늑대 질풍 중에는 늑대 한 마리(1번 검은 대장)를 타고 빠르게 뛰어다니며 쏨 — (x, y) = 발, 늑대를 먼저 그리고 캐릭터는 그 위에 (game.html)
// 2026-11-23 와일드헌터 동행 늑대 (마을): 작게, 걸을 때 통통 · 서 있을 땐 숨쉬기
export function jfxPet(g, k, x, y, h, dir, moving, t) {
  const bob = moving ? Math.abs(Math.sin(t * 13)) * 2.2 : 0, br = moving ? 0 : Math.sin(t * 2.2) * .025;
  drawWolf(g, k, x, y, h, dir, 1, moving ? dir * .05 : 0, moving ? .2 : -br, 'wolf', bob);
}
export function jfxRide(g, x, y, dir, moving, t, z = 0) {   // z = 점프 높이 (2026-11-23 늑대도 같이 뜀)
  if (z > 0) moving = false;
  const bob = moving ? Math.abs(Math.sin(t * 14)) * 4 : 0;
  drawWolf(g, 1, x, y, 80, dir, 1, moving ? dir * .06 : 0, moving ? .3 : 0, 'wolf', z + bob);
  if (moving && Math.random() < .3) wdust(x - dir * 22, y + 2, 1.1);
  if (moving && Math.random() < .025) paw(x - dir * 10 + rnd(-6, 6), y + 3, dir > 0 ? Math.PI / 2 : -Math.PI / 2);
}
export const RIDE_UP = 34;   // 늑대 등에 탄 캐릭터를 올리는 높이
export function jfxGustClear() { GUST.on = 0; GUST.wolves = []; }

let last = 0;
function step() { const now = performance.now(), dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now; return dt; }
function run(g, L, dt) {
  for (const e of L) { e.t += dt; if (e.t < (e.w || 0)) continue; const p = Math.min(1, (e.t - (e.w || 0)) / e.life); g.save();
    if (e.lit) g.globalCompositeOperation = 'lighter';
    try { e.d(g, p); } catch (err) { e.done = 1; console.warn('jfx', err); }   // 2026-11-23 효과 하나가 실패해도 그리기 상태(save/restore)가 꼬이지 않게
    g.restore(); if (p >= 1) e.done = 1; }
  for (let i = L.length - 1; i >= 0; i--) if (L[i].done) L.splice(i, 1);
}
let dtNow = 0;
export function jfxDrawGround(g) { dtNow = step(); run(g, GR, dtNow); }   // 캐릭터·몬스터보다 먼저
export function jfxDraw(g) { run(g, FX, dtNow); }                          // 캐릭터·몬스터 다음
export function jfxClear() { FX.length = 0; GR.length = 0; last = 0; GUST.on = 0; GUST.wolves = []; if (typeof BR !== 'undefined') { BR.on = 0; BR.ar = []; BR.hm = []; BR.fe = []; } }
export const jfxEmb = drawEmb;   // 전직 성공 연출도 같은 문양 그리기를 씀

// ── 2026-12-03 🏹 래피드슈터 (하늘색 · 백색): 과한 빛 · 폭발 대신 얇고 긴 화살 줄기와 잔상으로 속도감 ──
const RS = '#3fb4ff', RSL = '#9fdcff', RSD = '#2d8fd0';   // 2026-12-03 사용자: 더 하늘색으로 (흰빛 줄임)
// 화면에서만 쏘는 얇은 화살 한 줄기 (x0,y0 → x1,y1, 피해 없음)
export function jfxStreak(x0, y0, x1, y1, life = .16, w = 1) {   // w = 굵기 배율 (2026-12-04 질풍 유인 분신 화살은 굵게)
  add(FX, { life, d: (g, p) => { const k = ease(p), hx = x0 + (x1 - x0) * k, hy = y0 + (y1 - y0) * k, L = .35, tx = x0 + (x1 - x0) * Math.max(0, k - L), ty = y0 + (y1 - y0) * Math.max(0, k - L);
    g.lineCap = 'round'; g.strokeStyle = RS; g.globalAlpha = (1 - p) * .45; g.lineWidth = 4.5 * w; g.beginPath(); g.moveTo(tx, ty); g.lineTo(hx, hy); g.stroke();
    g.strokeStyle = RSL; g.globalAlpha = (1 - p * .6); g.lineWidth = 1.6 * w; g.beginPath(); g.moveTo(tx, ty); g.lineTo(hx, hy); g.stroke(); } });
}
export function jfxLureCast(x, y) { ringL(GR, x, y, RS, 30, SANCT_R * 1.2, .7, 0, 4); ringL(GR, x, y, RSL, 10, SANCT_R * .7, .5, .1, 3); sparks(FX, x, y - 30, RSL, 12, 220, .5); }
export function jfxLureEnd(x, y) { ringL(GR, x, y, RSL, SANCT_R, 20, .5, 0, 3); }
// 질풍 유인: 바닥에 바람 고리(가운데 = 모이는 곳) + 잔상 하나가 사냥터 바깥을 빠르게 돌며 붙잡힌 몬스터들에게 유인 화살을 날림 (연출만, 실제 나는 그대로 싸움)
export function jfxLure(g, layer, x, y, t, left, age, mons) {
  const a0 = Math.min(1, left / .9) * Math.min(1, age / .4), R = SANCT_R;
  if (layer === 0) { if (!FXON) return;
    g.save(); g.translate(x, y); g.scale(1, .45); g.globalCompositeOperation = 'lighter';
    g.globalAlpha = a0 * .5; g.drawImage(glowImg(RS), -R * .5, -R * .5, R, R);   // 2026-12-03 사용자: 점선 고리 뺌 → 모이는 곳에 은은한 빛만
    g.restore(); return; }
  if (!FXON) return;
  const rx = x * .8, ry = y * .72, sp = 2.2, ang = t * sp, at = a => [x + Math.cos(a) * rx, y + Math.sin(a) * ry];
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 6; i >= 0; i--) { const [px, py] = at(ang - i * .07), al = a0 * (i ? .5 * (1 - i / 7) : 1);   // 잔상 (뒤일수록 흐리게)
    g.globalAlpha = al * .5; g.drawImage(glowImg(RS), px - 22, py - 54, 44, 44);
    g.globalAlpha = al; g.fillStyle = i ? RS : RSL; g.beginPath(); g.ellipse(px, py - 22, 7, 15, 0, 0, 7); g.fill(); g.beginPath(); g.arc(px, py - 43, 6.5, 0, 7); g.fill(); }
  const held = mons.filter(m => m.held && !m.dead);
  if (held.length) { const ph = (t * 4) % 1, m = held[Math.floor(t * 4) % held.length], [px, py] = at(ang), k = ease(ph), hx = px + (m.x - px) * k, hy = py - 30 + (m.y - 20 - py + 30) * k;
    g.globalAlpha = a0 * (1 - ph) ; g.strokeStyle = RSL; g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(hx - (m.x - px) * .2, hy - (m.y - py) * .2); g.lineTo(hx, hy); g.stroke(); }
  g.restore();
}
export function jfxGhostStep(x, y) { glow(FX, x, y - 30, RS, 40, .35); }
// ───────── 🌠 무한 탄막 (2026-12-03 사용자: 직선만 뻗어 심심함 → 3배 퀄리티) ─────────
// 내 둘레를 도는 화살 포대 6개가 휘어지며 날아가는 화살을 쏨(나선 탄막) + 몬스터에게는 곡선으로 꽂히는 유도 화살 + 하늘색 깃털 + 발밑 마법진.
// 화살은 직선이 아니라 각속도로 휘고, 지나간 자리(꼬리)를 기억해 곡선 꼬리로 그림. 피해 계산과는 상관없는 연출
const BR = { on: 0, t: 0, ar: [], hm: [], fe: [], em: 0, hn: 0, fn: 0, flare: 0 };
const EMN = 6, EMR = 62;
const emPos = (x, y, i, t) => { const a = t * 1.8 + i / EMN * 6.283; return [x + Math.cos(a) * EMR, y - 34 + Math.sin(a) * EMR * .5, a]; };
export function jfxBarrStart() { BR.on = 1; BR.t = 0; BR.ar = []; BR.hm = []; BR.fe = []; BR.em = BR.hn = BR.fn = 0; BR.flare = 1; }
export function jfxBarrStop() { BR.on = 0; BR.ar = []; BR.hm = []; }
function feather(x, y, vx = 0, vy = 0) { if (BR.fe.length < 70) BR.fe.push({ x, y, vx: vx + (Math.random() - .5) * 60, vy: vy - 20 - Math.random() * 40, r: Math.random() * 6.28, vr: (Math.random() - .5) * 6, s: .7 + Math.random() * .6, t: 0, life: .9 + Math.random() * .7 }); }
export function jfxBarrUpdate(dt, x, y, tg) {   // tg: 유도 화살이 노릴 자리 [{x, y}]
  if (!FXON) return; BR.t += dt; BR.flare = Math.max(0, BR.flare - dt * 2.5);
  if (BR.on) {
    if ((BR.em += dt) >= .045) { BR.em = 0;   // 포대마다 바깥쪽으로 휘는 화살
      for (let i = 0; i < EMN; i++) { if (BR.ar.length > 150) break; const [ex, ey, a] = emPos(x, y, i, BR.t), d = a + .55 + Math.sin(BR.t * 3 + i) * .25;
        BR.ar.push({ x: ex, y: ey, a: d, v: 430 + Math.random() * 60, w: (i % 2 ? 1 : -1) * (1.2 + Math.random() * .6), t: 0, life: .62, tr: [] }); } }
    if ((BR.hn += dt) >= .11 && tg?.length) { BR.hn = 0;   // 유도 화살: 포대에서 몬스터로 휘어 꽂힘
      const m = tg[Math.floor(Math.random() * tg.length)], i = Math.floor(Math.random() * EMN), [ex, ey] = emPos(x, y, i, BR.t), s = Math.random() < .5 ? -1 : 1;
      const dx = m.x - ex, dy = m.y - ey, L = Math.hypot(dx, dy) || 1;
      BR.hm.push({ x0: ex, y0: ey, x1: m.x, y1: m.y, cx: (ex + m.x) / 2 - dy / L * L * .45 * s, cy: (ey + m.y) / 2 + dx / L * L * .45 * s - 40, t: 0, life: .26 + Math.random() * .08 }); }
    if ((BR.fn += dt) >= .09) { BR.fn = 0; const a = Math.random() * 6.28; feather(x + Math.cos(a) * 40, y - 40 + Math.sin(a) * 20); }
  }
  for (const A of BR.ar) { A.t += dt; A.a += A.w * dt; A.tr.push(A.x, A.y); if (A.tr.length > 16) A.tr.splice(0, 2); A.x += Math.cos(A.a) * A.v * dt; A.y += Math.sin(A.a) * A.v * dt * .62; }
  BR.ar = BR.ar.filter(A => A.t < A.life);
  for (const H of BR.hm) { H.t += dt; if (!H.hit && H.t >= H.life) { H.hit = 1; hitSpark(H.x1, H.y1); } }
  BR.hm = BR.hm.filter(H => H.t < H.life + .02);
  for (const F of BR.fe) { F.t += dt; F.vy += 30 * dt; F.vx *= .97; F.x += (F.vx + Math.sin(F.t * 5 + F.r) * 30) * dt; F.y += F.vy * dt; F.r += F.vr * dt; }
  BR.fe = BR.fe.filter(F => F.t < F.life);
}
function hitSpark(x, y) { jfxSoftHit(x, y); }
// 2026-12-03 사용자: 빛을 다 없애니 밋밋함 → 몬스터를 가리지 않을 만큼만 (작은 하늘색 빛 + 짧은 십자)
export function jfxSoftHit(x, y, s0 = 16) {
  add(FX, { life: .2, lit: 1, d: (g, p) => { const s = s0 * (1 - p * .3); g.globalAlpha = (1 - p) * .45; g.drawImage(glowImg(RS), x - s, y - s, s * 2, s * 2);
    g.globalAlpha = (1 - p) * .7; g.strokeStyle = RSL; g.lineWidth = 1.5 * (1 - p); g.beginPath(); g.moveTo(x - s * .7, y); g.lineTo(x + s * .7, y); g.moveTo(x, y - s * .7); g.lineTo(x, y + s * .7); g.stroke(); } });
}
function arrowHead(g, x, y, a, s) {   // 화살 머리 + 깃 (오른쪽이 앞)
  g.save(); g.translate(x, y); g.rotate(a);
  g.fillStyle = RSL; g.beginPath(); g.moveTo(9 * s, 0); g.lineTo(-2 * s, -3.6 * s); g.lineTo(0, 0); g.lineTo(-2 * s, 3.6 * s); g.closePath(); g.fill();
  g.fillStyle = RS; g.beginPath(); g.moveTo(-14 * s, 0); g.lineTo(-19 * s, -3.4 * s); g.lineTo(-16 * s, 0); g.lineTo(-19 * s, 3.4 * s); g.closePath(); g.fill();
  g.strokeStyle = '#e4f6ff'; g.lineWidth = 1.3 * s; g.beginPath(); g.moveTo(-15 * s, 0); g.lineTo(2 * s, 0); g.stroke();
  g.restore();
}
function curveTrail(g, pts, a, w = 1) {   // 꼬리: 뒤로 갈수록 가늘고 옅게
  const n = pts.length / 2; if (n < 2) return;
  for (let i = 1; i < n; i++) { const k = i / n; g.globalAlpha = a * k * .8; g.strokeStyle = k > .7 ? RSL : RS; g.lineWidth = (1 + k * 4) * w;
    g.beginPath(); g.moveTo(pts[(i - 1) * 2], pts[(i - 1) * 2 + 1]); g.lineTo(pts[i * 2], pts[i * 2 + 1]); g.stroke(); }
}
function bez(H, k) { const u = 1 - k; return [u * u * H.x0 + 2 * u * k * H.cx + k * k * H.x1, u * u * H.y0 + 2 * u * k * H.cy + k * k * H.y1]; }
export function jfxBarr(g, layer, x, y, t, left, age) {
  if (!FXON) return;
  const a0 = Math.min(1, age / .25) * Math.min(1, left / .35);
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  if (layer === 0) {   // 발밑 마법진: 펼쳐지듯 그려짐(0.4초) · 두 겹 고리 + 눈금 48개 + 서로 반대로 도는 육각별 + 안쪽 작은 원 6개
    const un = Math.min(1, age / .4) * 6.283, R = 92;
    g.translate(x, y); g.scale(1, .45);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, R * 1.3); gr.addColorStop(0, 'rgba(63,180,255,.34)'); gr.addColorStop(.6, 'rgba(63,180,255,.14)'); gr.addColorStop(1, 'rgba(63,180,255,0)');
    g.globalAlpha = a0 * (.85 + Math.sin(t * 8) * .15); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R * 1.3, 0, 7); g.fill();
    g.globalAlpha = a0; g.strokeStyle = RS; g.lineWidth = 3.5; g.beginPath(); g.arc(0, 0, R, -1.571, -1.571 + un); g.stroke();
    g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, R - 9, 1.571, 1.571 - un, true); g.stroke();
    g.save(); g.rotate(t * .8); g.strokeStyle = RSL; g.lineWidth = 2;
    for (let i = 0; i < 48; i++) { if (i / 48 * 6.283 > un) break; const a = i / 48 * 6.283, l = i % 4 ? 4 : 9; g.beginPath(); g.moveTo(Math.cos(a) * (R - 9), Math.sin(a) * (R - 9)); g.lineTo(Math.cos(a) * (R - 9 - l), Math.sin(a) * (R - 9 - l)); g.stroke(); }
    g.restore();
    for (const [rot, col, w] of [[t * 1.4, RS, 2.6], [-t * 1.1 + .52, RSL, 1.6]]) {   // 육각별 (삼각형 두 개)
      g.save(); g.rotate(rot); g.strokeStyle = col; g.lineWidth = w; g.globalAlpha = a0 * Math.min(1, age / .5);
      for (const o of [0, 3.1416]) { g.beginPath(); for (let k = 0; k <= 3; k++) { const a = o + k / 3 * 6.283 - 1.571, r = R * .66; k ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); }
      g.restore(); }
    g.save(); g.rotate(-t * 2); g.strokeStyle = RS; g.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; g.beginPath(); g.arc(Math.cos(a) * R * .38, Math.sin(a) * R * .38, 7, 0, 7); g.stroke(); }
    g.restore();
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = a0 * .6; g.drawImage(glowImg(RS), -30, -30, 60, 60);
    g.restore(); return;
  }
  // 위: 몸을 감는 바람 리본 → 깃털 → 휘는 화살 → 유도 화살 → 포대
  g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 2; k++) {   // 리본 두 줄 (앞뒤로 감김, 두께가 변함)
    for (let s = 1; s <= 30; s++) { const h0 = (s - 1) / 30, h1 = s / 30, f = h => [x + Math.cos(t * 9 + k * 3.14 + h * 8) * (26 + h * 10), y - 2 - h * 78 + Math.sin(t * 9 + k * 3.14 + h * 8) * 9];
      const [x0, y0] = f(h0), [x1, y1] = f(h1), front = Math.sin(t * 9 + k * 3.14 + h1 * 8) > 0;
      g.globalAlpha = a0 * (front ? .7 : .3) * Math.sin(h1 * 3.14); g.strokeStyle = front ? RSL : RS; g.lineWidth = 1 + Math.sin(h1 * 3.14) * 4; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); } }
  g.globalCompositeOperation = 'source-over';
  for (const F of BR.fe) {   // 하늘색 깃털
    const k = F.t / F.life; g.save(); g.translate(F.x, F.y); g.rotate(F.r); g.scale(F.s, F.s); g.globalAlpha = a0 * (k < .15 ? k / .15 : 1 - (k - .15) / .85) * .9;
    g.fillStyle = RS; g.beginPath(); g.ellipse(0, 0, 3.2, 9, 0, 0, 7); g.fill(); g.fillStyle = RSL; g.beginPath(); g.ellipse(-.6, -1, 1.6, 6.5, 0, 0, 7); g.fill();
    g.strokeStyle = '#e4f6ff'; g.lineWidth = .8; g.beginPath(); g.moveTo(0, -9); g.lineTo(0, 11); g.stroke(); g.restore(); }
  g.globalCompositeOperation = 'source-over';   // 2026-12-03 화살은 겹쳐도 하얗게 타지 않게 (몬스터 위로 몰릴 때 몬스터가 안 보였음)
  for (const A of BR.ar) { const k = A.t / A.life, al = (k < .1 ? k / .1 : k > .7 ? (1 - k) / .3 : 1) * a0; curveTrail(g, [...A.tr, A.x, A.y], al, 1.5); g.globalAlpha = al; arrowHead(g, A.x, A.y, Math.atan2(Math.sin(A.a) * .62, Math.cos(A.a)), 1.5); }   // 2026-12-03 사용자: 화살 더 크게
  for (const H of BR.hm) { const k = Math.min(1, H.t / H.life), pts = []; for (let j = 0; j <= 8; j++) { const kk = Math.max(0, k - .35 + j / 8 * .35); pts.push(...bez(H, kk)); }
    curveTrail(g, pts, a0, 1.6); const [hx, hy] = bez(H, k), [px, py] = bez(H, Math.max(0, k - .05)); g.globalAlpha = a0; arrowHead(g, hx, hy, Math.atan2(hy - py, hx - px), 1.7); }
  for (let i = 0; i < EMN; i++) {   // 화살 포대: 빛나는 마름모 + 도는 작은 고리 (뒤쪽 것은 흐리게)
    const [ex, ey, a] = emPos(x, y, i, t), back = Math.sin(a) < 0, s = 1 + BR.flare * .6 + Math.sin(t * 20 + i) * .06;
    g.globalAlpha = a0 * (back ? .45 : 1); g.drawImage(glowImg(RS), ex - 16 * s, ey - 16 * s, 32 * s, 32 * s);
    g.save(); g.translate(ex, ey); g.rotate(t * 4 + i); g.fillStyle = RSL; g.beginPath(); g.moveTo(0, -7 * s); g.lineTo(4.5 * s, 0); g.lineTo(0, 7 * s); g.lineTo(-4.5 * s, 0); g.closePath(); g.fill();
    g.strokeStyle = RS; g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, 10 * s, 0, 4.2); g.stroke(); g.restore(); }
  g.restore();
}
export function jfxBarrCast(x, y) {   // 시작: 하늘로 솟는 빛기둥 + 고리 + 깃털 폭발
  jfxBarrStart(); BR.flare = 1.5;
  add(FX, { life: .55, lit: 1, d: (g, p) => { const w = 70 * (1 - p * .6), h = 260; const gr = g.createLinearGradient(0, y - h, 0, y); gr.addColorStop(0, 'rgba(63,180,255,0)'); gr.addColorStop(.6, 'rgba(63,180,255,.55)'); gr.addColorStop(1, 'rgba(159,220,255,.9)');
    g.globalAlpha = 1 - p; g.fillStyle = gr; g.beginPath(); g.ellipse(x, y - h / 2, w / 2, h / 2, 0, 0, 7); g.fill(); } });
  ringL(GR, x, y, RS, 10, 170, .55, 0, 5); ringL(GR, x, y, RSL, 10, 110, .4, .08, 3);
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; feather(x, y - 40, Math.cos(a) * 220, Math.sin(a) * 120 - 60); }
}
export function jfxBarrPulse(x, y) { BR.flare = 1; ringL(GR, x, y, RS, 40, 170, .45, 0, 4); }
export function jfxBarrEnd(x, y) {   // 끝: 포대가 모여들었다가 36발이 휘돌며 사방으로 터짐
  jfxBarrStop(); ringL(GR, x, y, RS, 20, 240, .65, 0, 7); ringL(GR, x, y, RSL, 10, 170, .5, .06, 4);
  sparks(FX, x, y - 40, RSL, 26, 300, .7); sparks(FX, x, y - 40, RS, 20, 220, .6);
  add(FX, { life: .6, lit: 1, d: (g, p) => { g.lineCap = 'round';
    for (let i = 0; i < 36; i++) { const pts = []; for (let j = 0; j <= 10; j++) { const k = Math.max(0, p - .25 + j / 10 * .25), a = i / 36 * 6.283 + k * 1.6, r = 20 + ease(k) * 260; pts.push(x + Math.cos(a) * r, y - 34 + Math.sin(a) * r * .6); }
      curveTrail(g, pts, 1 - p, 1.6); const n = pts.length; g.globalAlpha = 1 - p; arrowHead(g, pts[n - 2], pts[n - 1], Math.atan2(pts[n - 1] - pts[n - 3], pts[n - 2] - pts[n - 4]), 1.6); } } });
}
