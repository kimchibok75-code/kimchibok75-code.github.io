// 치복 타운 전직 스킬 연출 (2026-11-23). 사냥터(game.html renderHunt)가 씀. 위치는 월드 좌표
// 아트 방향 (사용자 지시문 6장): 납작한 2D 벡터 · 단정한 도형 · 빛 번짐(lighter·shadowBlur)·화면 흰 번쩍·만화 글자 없음. 직업마다 대표색 1개 + 보조색 조금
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
export const JOB_COL = { berserker: '#A83732', paladin: '#D8B767', ranger: '#7A9C71', wildhunter: '#667F59', summoner: '#6497AE', warlock: '#795A9A' };
const SUB = { berserker: '#5a1f1c', paladin: '#8a6f2e', ranger: '#3f5a3a', wildhunter: '#3a4a30', summoner: '#2f5266', warlock: '#3a2a4e' };
const ELEM = ['fire', 'ice', 'bolt', 'earth'];

// ── 효과 목록 ──
const FX = [], GR = [];   // FX = 위(캐릭터·몬스터 위), GR = 바닥(캐릭터 아래)
let MAXFX = 160;
export function jfxLevel(k) { MAXFX = Math.max(40, Math.round(160 * k)); }   // 그래픽 설정
const add = (L, o) => { if (L.length < MAXFX) L.push({ t: 0, ...o }); };
const top = o => add(FX, o), ground = o => add(GR, o);
const ease = p => 1 - (1 - p) ** 3, fade = (p, a = .7) => (p < a ? 1 : Math.max(0, 1 - (p - a) / (1 - a)));
const rnd = (a, b) => a + Math.random() * (b - a);
function jagRing(g, x, y, r, sy, n, jag) { g.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * 6.283, rr = r * (i % 2 ? 1 - jag : 1); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * sy); } g.closePath(); }
function ringStroke(g, x, y, r, c, w, sy = .5) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(x, y, Math.max(.1, r), Math.max(.1, r * sy), 0, 0, 7); g.stroke(); }
function dust(x, y, c, n) { for (let i = 0; i < n; i++) { const a = rnd(3.4, 6), v = rnd(30, 70); top({ life: rnd(.3, .5), d: (g, p) => { g.globalAlpha = 1 - p; g.fillStyle = c; const s = 3 * (1 - p * .5); g.fillRect(x + Math.cos(a) * v * p - s / 2, y + Math.sin(a) * v * p * .5 - s / 2, s, s); } }); } }

// ── Lv.100 광역 어그로 연출 ──
export function jfxAggro(job, x, y, mons = []) {
  const c = JOB_COL[job] || '#888', s = SUB[job] || '#444';
  switch (job) {
    case 'berserker':   // 내리찍기 → 각진 붉은 충격파 띠 2개가 차례로 + 먼지 조금
      for (const [d, r1] of [[0, 150], [.15, 210]]) ground({ life: .55, w: d, d: (g, p) => { const k = ease(p); g.globalAlpha = 1 - p; g.strokeStyle = c; g.lineWidth = 7 * (1 - p) + 1.5; jagRing(g, x, y, 14 + (r1 - 14) * k, .5, 28, .06); g.stroke(); } });
      dust(x, y, '#b9a48a', 6); break;
    case 'paladin':   // 발밑 금색 문양이 30도 돌고 → 광륜 하나가 퍼짐
      ground({ life: .7, d: (g, p) => { const rot = Math.min(1, p / .55) * .52; g.globalAlpha = fade(p, .6); g.save(); g.translate(x, y); g.scale(1, .5); g.rotate(rot); g.strokeStyle = c; g.lineWidth = 2.2;
        g.beginPath(); g.arc(0, 0, 46, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 34, 0, 7); g.stroke();
        for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; g.beginPath(); g.moveTo(Math.cos(a) * 34, Math.sin(a) * 34); g.lineTo(Math.cos(a) * 46, Math.sin(a) * 46); g.stroke(); }
        g.restore(); } });
      ground({ life: .45, w: .3, d: (g, p) => { g.globalAlpha = 1 - p; ringStroke(g, x, y, 46 + ease(p) * 160, c, 3); } }); break;
    case 'ranger':   // 하늘로 화살 1발 (0.3초) → 신호탄처럼 얇은 올리브 파동 + 작은 화살 조각
      top({ life: .3, d: (g, p) => { const yy = y - 30 - ease(p) * 130; g.save(); g.translate(x, yy); g.rotate(-1.5708); arrowShape(g, c, s, 1); g.restore(); } });
      top({ life: .5, w: .3, d: (g, p) => { g.globalAlpha = 1 - p; ringStroke(g, x, y - 160, 8 + ease(p) * 70, c, 2, .8); } });
      ground({ life: .5, w: .3, d: (g, p) => { g.globalAlpha = 1 - p; ringStroke(g, x, y, 20 + ease(p) * 190, c, 2.2); } });
      for (let i = 0; i < 4; i++) { const a = rnd(0, 6.28); top({ life: .45, w: .32, d: (g, p) => { g.globalAlpha = 1 - p; g.fillStyle = s; g.fillRect(x + Math.cos(a) * 40 * p - 2, y - 160 + Math.sin(a) * 30 * p + 40 * p * p - 1, 4, 2); } }); }
      break;
    case 'wildhunter':   // 캐릭터 뒤에 늑대(슬롯)가 잠깐 나타나 포효 → 숲색 원형 파동
      ground({ life: .75, d: (g, p) => { const a = p < .2 ? p / .2 : fade(p, .65); drawSummon(g, 'wolf', x - 10, y - 6, { a: a * .9, sc: 1.1 + p * .1, dir: 1, st: p > .2 && p < .6 ? 'atk' : '' }); } });
      ground({ life: .5, w: .25, d: (g, p) => { g.globalAlpha = 1 - p; ringStroke(g, x, y, 20 + ease(p) * 180, c, 4); } }); break;
    case 'summoner':   // 작은 원소 결정 4개가 나타나 반 바퀴 → 고리가 되어 퍼지며 사라짐
      top({ life: .8, d: (g, p) => { const turn = Math.min(1, p / .55) * Math.PI, R = 30 + (p > .55 ? ease((p - .55) / .45) * 90 : 0); g.globalAlpha = fade(p, .6);
        for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + turn; crystal(g, x + Math.cos(a) * R, y - 18 + Math.sin(a) * R * .5, SUMMON_SLOTS[ELEM[i]].c, 7); }
        if (p > .55) ringStroke(g, x, y - 18, R, c, 2); } }); break;
    case 'warlock':   // 검보라 파동 + 몬스터 위에 세 갈래 저주 표식
      ground({ life: .55, d: (g, p) => { g.globalAlpha = 1 - p; ringStroke(g, x, y, 16 + ease(p) * 170, c, 5); } });
      for (const m of mons.slice(0, 14)) top({ life: .7, w: .15, d: (g, p) => { g.globalAlpha = fade(p, .6); hook(g, m.x, m.y - 46 * (m.d?.s || 1), c, 1); } });
      break;
  }
}
function arrowShape(g, c, s, k = 1) {   // 긴 다각형 화살 (오른쪽이 촉)
  g.fillStyle = s; g.fillRect(-18 * k, -1.2 * k, 26 * k, 2.4 * k);
  g.fillStyle = c; g.beginPath(); g.moveTo(14 * k, 0); g.lineTo(6 * k, -4 * k); g.lineTo(6 * k, 4 * k); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(-14 * k, 0); g.lineTo(-20 * k, -4 * k); g.lineTo(-17 * k, 0); g.lineTo(-20 * k, 4 * k); g.closePath(); g.fill();
}
function crystal(g, x, y, c, r) { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - r * 1.5); g.lineTo(x + r, y); g.lineTo(x, y + r * 1.2); g.lineTo(x - r, y); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.moveTo(x, y - r * 1.5); g.lineTo(x + r, y); g.lineTo(x, y); g.closePath(); g.fill(); }
function hook(g, x, y, c, s) { g.strokeStyle = c; g.lineWidth = 2.4 * s; g.lineCap = 'round'; for (const a of [-.6, 0, .6]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.sin(a) * 10 * s, y - 8 * s, x + Math.sin(a) * 14 * s + (a ? Math.sign(a) * 4 : 0), y - 14 * s); g.stroke(); } g.lineCap = 'butt'; }

// ── Lv.110 전 맵 광역 공격: 몬스터 한 마리에 한 번 맞는 순간 (i = 몇 번째 타격, n = 전체 타수) ──
export function jfxStormHit(job, i, n, m) {
  const c = JOB_COL[job] || '#888', s = SUB[job] || '#444', x = m.x + rnd(-6, 6), y = m.y, h = 22 * (m.d?.s || 1), cy = y - h;
  switch (job) {
    case 'berserker': {   // 두꺼운 곡선 검기가 크게 가로지름: 좌→우, 우→좌, 짧은 대각
      const dir = [1, -1, 1, -1, 1][i % 5], a = i % 3 === 2 ? .7 * dir : 0;
      top({ life: .28, d: (g, p) => { g.globalAlpha = fade(p, .4); g.save(); g.translate(x, cy); g.rotate(a); g.scale(dir, 1); g.fillStyle = c;
        const sw = Math.min(1, p / .35); g.beginPath(); g.arc(0, 18, 44, -2.6, -2.6 + 2.2 * sw); g.arc(0, 26, 40, -2.6 + 2.2 * sw, -2.6, true); g.closePath(); g.fill(); g.restore(); } });
      ground({ life: .4, d: (g, p) => { g.globalAlpha = (1 - p) * .5; g.fillStyle = s; g.fillRect(x - 10, y - 1, 20, 2); } }); break;
    }
    case 'paladin':   // 얇은 금색 예고 원 → 위에서 짧은 금빛 기둥 → 작은 기하 조각
      ground({ life: .5, d: (g, p) => { g.globalAlpha = fade(p, .7); ringStroke(g, x, y, 16, c, 1.6); } });
      top({ life: .32, w: .12, d: (g, p) => { const k = Math.min(1, p / .35); g.globalAlpha = fade(p, .5); g.fillStyle = c; const hh = 90 * k * (p > .5 ? 1 - (p - .5) * 1.6 : 1); g.fillRect(x - 5, y - hh, 10, hh); } });
      for (let k = 0; k < 3; k++) { const a = rnd(3.6, 5.8); top({ life: .35, w: .2, d: (g, p) => { g.globalAlpha = 1 - p; g.fillStyle = c; g.save(); g.translate(x + Math.cos(a) * 24 * p, y - 6 + Math.sin(a) * 18 * p); g.rotate(p * 3); g.fillRect(-2.5, -2.5, 5, 5); g.restore(); } }); }
      break;
    case 'ranger': {   // 비스듬히 떨어지는 화살 (위치를 조금씩 흔듦) → 박히는 작은 흔적
      const ox = rnd(-12, 12), oy = rnd(-4, 4), tx = x + ox, ty = y + oy, sx = tx - 60, sy = ty - 120;
      top({ life: .18, d: (g, p) => { const k = ease(p); g.save(); g.translate(sx + (tx - sx) * k, sy + (ty - 8 - sy) * k); g.rotate(Math.atan2(ty - sy, tx - sx)); arrowShape(g, c, s, .8); g.restore(); } });
      ground({ life: .5, w: .18, d: (g, p) => { g.globalAlpha = 1 - p; g.strokeStyle = s; g.lineWidth = 2; g.beginPath(); g.moveTo(tx - 6, ty); g.lineTo(tx + 6, ty); g.stroke(); g.save(); g.translate(tx, ty - 6); g.rotate(1.1); g.fillStyle = s; g.fillRect(-7, -1, 12, 2); g.restore(); } });
      break;
    }
    case 'wildhunter': {   // 늑대·멧돼지·곰(슬롯)이 옆에서 짧게 돌진 → 흙먼지
      const k = ['wolf', 'boar', 'bear'][i % 3], dir = i % 2 ? -1 : 1, sx = x - dir * 90;
      top({ life: .32, d: (g, p) => { const e = ease(Math.min(1, p / .7)); drawSummon(g, k, sx + (x - sx) * e, y + 2, { dir, a: fade(p, .75), sc: .85, st: p < .7 ? 'atk' : '' }); } });
      dust(x, y, '#b9a48a', 3); break;
    }
    case 'summoner': {   // 화염 → 얼음 → 번개 → 대지 → 네 원소 동시
      const list = i >= 4 ? ELEM : [ELEM[i % 4]];
      for (const e of list) {
        const ec = SUMMON_SLOTS[e].c, jx = list.length > 1 ? rnd(-14, 14) : 0;
        if (IMG[SUMMON_SLOTS[e].file]) top({ life: .4, d: (g, p) => drawSummon(g, e, x + jx, cy - 20 + 10 * p, { a: fade(p, .5), sc: .7 }) });   // 정령 그림이 있으면 잠깐 등장
        if (e === 'fire') top({ life: .35, d: (g, p) => { g.globalAlpha = fade(p, .5); g.fillStyle = ec; g.beginPath(); for (let a = 0; a < 6.3; a += .7) { const r = (12 + Math.sin(a * 3 + i) * 4) * (.6 + ease(p) * .6); g.lineTo(x + jx + Math.cos(a) * r, cy + Math.sin(a) * r * .8); } g.closePath(); g.fill(); } });
        if (e === 'ice') for (let k = 0; k < 4; k++) { const a = k / 4 * 6.283 + .4; top({ life: .35, d: (g, p) => { g.globalAlpha = 1 - p; g.fillStyle = ec; g.save(); g.translate(x + jx + Math.cos(a) * 16 * ease(p), cy + Math.sin(a) * 12 * ease(p)); g.rotate(a); g.beginPath(); g.moveTo(0, -7); g.lineTo(3, 0); g.lineTo(0, 7); g.lineTo(-3, 0); g.closePath(); g.fill(); g.restore(); } }); }
        if (e === 'bolt') top({ life: .22, d: (g, p) => { g.globalAlpha = 1 - p; g.strokeStyle = ec; g.lineWidth = 3; g.beginPath(); let yy = cy - 60; g.moveTo(x + jx, yy); for (let k = 0; k < 4; k++) { yy += 15; g.lineTo(x + jx + (k % 2 ? 7 : -7), yy); } g.stroke(); } });
        if (e === 'earth') top({ life: .4, d: (g, p) => { g.globalAlpha = fade(p, .6); g.fillStyle = ec; const k = Math.min(1, p / .3); g.beginPath(); g.moveTo(x + jx - 14, y); g.lineTo(x + jx - 8, y - 18 * k); g.lineTo(x + jx + 4, y - 22 * k); g.lineTo(x + jx + 14, y); g.closePath(); g.fill(); } });
      }
      break;
    }
    case 'warlock': {   // 발밑 탁한 보라 균열이 조금씩 퍼지고, 타격마다 짧게 솟는 암흑 → 마지막엔 안쪽으로 무너짐
      const last = i === n - 1, grow = (i + 1) / n;
      ground({ life: .5, d: (g, p) => { g.globalAlpha = fade(p, .6) * .9; g.strokeStyle = c; g.lineWidth = 1.8; for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + .3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 26 * grow, y + Math.sin(a) * 12 * grow); g.lineTo(x + Math.cos(a + .25) * 34 * grow, y + Math.sin(a + .25) * 16 * grow); g.stroke(); } } });
      if (last) top({ life: .45, d: (g, p) => { g.globalAlpha = 1 - p * .6; g.fillStyle = s; g.beginPath(); g.ellipse(x, y - 8, 30 * (1 - ease(p)), 14 * (1 - ease(p)), 0, 0, 7); g.fill(); } });
      else top({ life: .3, d: (g, p) => { g.globalAlpha = fade(p, .5); g.fillStyle = s; const hh = 34 * Math.sin(p * Math.PI); g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x, y - hh); g.lineTo(x + 6, y); g.closePath(); g.fill(); } });
      break;
    }
  }
}

// ── Lv.120 전투 각성: 쓰는 순간 ──
export function jfxAwake(job, x, y) {
  const c = JOB_COL[job] || '#888', s = SUB[job] || '#444';
  if (job === 'berserker') for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; top({ life: .8, d: (g, p) => { g.globalAlpha = fade(p, .5); g.fillStyle = c; g.save(); g.translate(x + Math.cos(a) * 22, y - 22 - p * 26 + Math.sin(a) * 8); g.rotate(a); g.beginPath(); g.moveTo(0, -6); g.lineTo(2.5, 4); g.lineTo(-2.5, 4); g.closePath(); g.fill(); g.restore(); } }); }
  if (job === 'paladin') ground({ life: .9, d: (g, p) => { g.globalAlpha = fade(p, .6); ringStroke(g, x, y, 20 + ease(p) * 30, c, 3); } });
  if (job === 'ranger') top({ life: .6, d: (g, p) => { g.globalAlpha = fade(p, .5); g.strokeStyle = c; g.lineWidth = 2; for (const o of [0, Math.PI]) { g.beginPath(); g.ellipse(x, y - 20, 26, 12, 0, o + p * 6, o + p * 6 + 1.6); g.stroke(); } } });
  if (job === 'wildhunter') ground({ life: .8, d: (g, p) => { const a = p < .2 ? p / .2 : fade(p, .55); drawSummon(g, 'wolf', x, y - 4, { a: a * .8, sc: .9, st: 'in' }); } });
  if (job === 'summoner') top({ life: .8, d: (g, p) => { g.globalAlpha = Math.min(1, p * 3); for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + p * 2; crystal(g, x + Math.cos(a) * 26 * ease(p), y - 22 + Math.sin(a) * 10, SUMMON_SLOTS[ELEM[i]].c, 5); } } });
  if (job === 'warlock') ground({ life: 1, d: (g, p) => { g.globalAlpha = fade(p, .5); g.save(); g.translate(x, y); g.scale(1, .5); g.rotate(p * .6); g.strokeStyle = c; g.lineWidth = 2.4; g.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 2 * 2.513 - 1.57; g.lineTo(Math.cos(a) * 52, Math.sin(a) * 52); } g.closePath(); g.stroke(); g.beginPath(); g.arc(0, 0, 52, 0, 7); g.stroke(); g.restore(); } });
}
// 각성이 켜져 있는 동안 (매 장면, 바닥 쪽): 잔잔하게
export function jfxAura(g, job, x, y, t, left) {
  const c = JOB_COL[job] || '#888', s = SUB[job] || '#444', a0 = Math.min(1, left / .6);   // 끝날 때 0.6초 동안 사라짐
  g.save(); g.globalAlpha = a0;
  if (job === 'berserker') { const pul = (t % 3) < .4 ? 1 - (t % 3) / .4 : 0; g.fillStyle = s + '66'; jagRing(g, x, y + 2, 24 + pul * 6, .4, 18, .12); g.fill(); }
  else if (job === 'paladin') { const k = 1 + Math.sin(t * 2) * .06; g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y + 2, 22, 8, 0, 0, 7); g.stroke(); g.globalAlpha = a0 * .7; g.beginPath(); g.arc(x, y - 34, 20 * k, Math.PI, 0); g.stroke(); }
  else if (job === 'ranger') { g.strokeStyle = c; g.lineWidth = 1.6; for (const o of [0, Math.PI]) { g.beginPath(); g.ellipse(x, y - 20, 24, 11, 0, o + t * 2.2, o + t * 2.2 + 1.3); g.stroke(); } }
  else if (job === 'wildhunter') { g.strokeStyle = s; g.lineWidth = 2.6; g.lineCap = 'round'; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(x - 10 + i * 7, y - 3); g.lineTo(x + 10 + i * 7, y + 6); g.stroke(); } g.lineCap = 'butt'; }
  else if (job === 'summoner') { for (let i = 0; i < 4; i++) { const sp = .6 + i * .15, a = t * sp + i * 1.57; crystal(g, x + Math.cos(a) * 30, y - 22 + Math.sin(a) * 10, SUMMON_SLOTS[ELEM[i]].c, 4); } }
  else if (job === 'warlock') { g.fillStyle = s + '66'; g.beginPath(); g.ellipse(x, y + 2, 26, 9, 0, 0, 7); g.fill(); const ph = (t * .7) % 1; g.globalAlpha = a0 * (1 - ph); g.fillStyle = c; g.fillRect(x + Math.sin(t * 3) * 20 - 2, y - ph * 30 - 2, 4, 4); }
  g.restore();
}

let last = 0;
function step() { const now = performance.now(), dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now; return dt; }
function run(g, L, dt) {
  for (const e of L) { e.t += dt; if (e.t < (e.w || 0)) continue; const p = Math.min(1, (e.t - (e.w || 0)) / e.life); g.save(); e.d(g, p); g.restore(); if (p >= 1) e.done = 1; }
  for (let i = L.length - 1; i >= 0; i--) if (L[i].done) L.splice(i, 1);
}
let dtNow = 0;
export function jfxDrawGround(g) { dtNow = step(); run(g, GR, dtNow); }   // 캐릭터·몬스터보다 먼저
export function jfxDraw(g) { run(g, FX, dtNow); }                          // 캐릭터·몬스터 다음
export function jfxClear() { FX.length = 0; GR.length = 0; last = 0; }
