// 2026-12-28 시계태엽 성채 · 봉인된 마도서관 몬스터 스킬 그림 (사용자 소스 40장: fx-clk-* · fx-lib-*, 만들기 scripts/img-export/newfx-art.py)
//   움직임 · 판정 · 시간은 game.html GIM4 그대로이고 여기서는 그리기만. 그림을 아직 못 받았으면 false → game.html이 예전 코드 그림으로 그림
//   사냥터(전리품 던전 포함)에 들어갈 때만 받음 (g4Warm). 그림마다 [너비, 높이, 기준점 x, y (그림 안 비율)]
const IMG = {
  clk: { dial: [310, 314, .5, .5], hand: [27, 142, .48, .915], ring: [333, 123, .5, .5], dust: [192, 318, .5, .6], gear: [300, 300, .5, .5], slash: [316, 281, .55, .48], dash: [419, 112, .96, .5], hit: [298, 281, .5, .5], wick: [186, 186, .5, .5], wave: [385, 204, .5, .5], flash: [319, 316, .5, .5], bits: [223, 185, .5, .5],
    saw: [319, 319, .5, .5], swirl: [326, 319, .5, .5], strail: [329, 60, .95, .4], spark: [172, 165, .5, .5], freeze: [373, 148, .5, .5], path: [390, 82, 0, .5], zone: [384, 195, .5, .5], sawpath: [381, 231, 0, .5] },
  lib: { sheet: [164, 190, .5, .5], scroll: [233, 226, .5, .5], mtrail: [298, 93, .94, .45], scraps: [214, 231, .5, .5], sigil: [340, 160, .5, .5], orb: [150, 150, .5, .5], beam: [146, 402, .5, .91], boom: [363, 275, .5, .88], drop: [183, 184, .5, .5], pool: [356, 138, .5, .5], splash: [299, 264, .5, .9], bubbles: [199, 245, .5, .9],
    blade: [174, 330, .6, .5], arc: [265, 272, .5, .5], streak: [305, 185, .5, .5], motes: [276, 230, .5, .5], lpath: [383, 65, 0, .5], orbit: [386, 171, .5, .5], bog: [356, 138, .5, .5], cutpath: [390, 397, .5, .5] },
};
const S = {}, P0 = {}, OK = {};
export const g4Warm = id => (P0[id] ||= Promise.all(Object.keys(IMG[id]).map(k => new Promise(ok => { const i = new Image(); i.onload = () => { S[k] = i; ok(1); }; i.onerror = () => ok(0); i.src = `assets/img/town/fx-${id}-${k}.webp`; }))).then(r => { if (r.every(x => x)) OK[id] = true; else P0[id] = null; }));
const SET = { gearslash: 'clk', sawbolt: 'clk', windup: 'clk', clockstop: 'clk', pagestorm: 'lib', inkpool: 'lib', papercut: 'lib', forbid: 'lib' };
export const g4On = k => !!OK[SET[k] || k];
const TAU = Math.PI * 2, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), pr = (t, a, b) => cl((t - a) / (b - a)), out3 = k => 1 - (1 - k) ** 3, in3 = k => k ** 3, io = k => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k;
const ALL = { ...IMG.clk, ...IMG.lib };
// 그림 k를 기준점이 (x, y)에 오게 너비 w로. o: h 높이 · r 돌리기 · a 진하기 · f 좌우 뒤집기 · v 위아래 뒤집기
function im(g, k, x, y, w, o = {}) { const s = S[k], a = o.a ?? 1; if (!s || a <= .004 || w <= 0) return; const d = ALL[k], h = o.h ?? w * d[1] / d[0]; g.save(); g.globalAlpha *= Math.min(1, a); g.translate(x, y); if (o.r) g.rotate(o.r); if (o.f || o.v) g.scale(o.f ? -1 : 1, o.v ? -1 : 1); g.drawImage(s, -d[2] * w, -d[3] * h, w, h); g.restore(); }
const FIT = { freeze: [1.025, 1.095], zone: [1.02, 1.055], wave: [1.01, 1.025], ring: [1.07, 1.23], sigil: [1.063, 1.17], orbit: [1.07, 1.2] };   // 그림 속 타원이 딱 (r, r × sq)가 되게
const el = (g, k, x, y, r, sq, o = {}) => im(g, k, x, y, 2 * r * FIT[k][0], { ...o, h: 2 * r * sq * FIT[k][1] });
const shade = (g, x, y, r, sq, a) => { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(1, sq); const G = g.createRadialGradient(0, 0, r * .2, 0, 0, r); G.addColorStop(0, 'rgba(24,12,30,.6)'); G.addColorStop(1, 'rgba(24,12,30,0)'); g.fillStyle = G; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.restore(); };
const page = (g, i, x, y, w, r, a) => im(g, i % 2 ? 'scroll' : 'sheet', x, y, i % 2 ? w * 1.3 : w, { r, a });

// 바닥 예고 (drawGim4 자리). 그렸으면 true
export function g4Gim(g, m, q, G, T, t) {
  if (!g4On(q.k)) return false; const w = q.ph === 'warn', k = w ? cl(q.t / G.warn) : 1, s = m.d.s;
  if (q.k === 'gearslash' && w) { const L = 5 * T; g.save(); g.translate(m.x, m.y); g.scale(1, .7); g.rotate(q.a); g.beginPath(); g.rect(-4, -40, (L + 10) * out3(cl(k * 2)), 80); g.clip(); im(g, 'path', 0, 0, L, { h: 46, a: .55 + .45 * k }); g.restore(); }
  if (q.k === 'sawbolt' && w) { const L = 6 * T * out3(cl(k * 1.8)); g.save(); g.translate(m.x, m.y - 16); g.scale(1, .7); g.rotate(q.a); im(g, 'sawpath', 0, 0, L, { h: L * .818, a: .4 + .6 * k }); g.restore(); }
  if (q.k === 'windup') { const R = 3 * T; if (w) { const o = out3(cl(k * 3)); el(g, 'zone', m.x, m.y, R * (.7 + .3 * o), .7, { a: o * (.7 + .3 * Math.sin(t * 9) ** 2) }); el(g, 'zone', m.x, m.y, R * mix(.3, .96, io(k)), .7, { a: .75 * o }); }
    else { shade(g, m.x, m.y, R, .7, .5 * (1 - pr(q.t, .4, .75))); for (const r of [q.r2, q.r1]) if (r > 4) el(g, 'wave', m.x, m.y, r, .7, { a: 1 - pr(q.t, .5, .75) }); } }
  if (q.k === 'clockstop' && w) {   // 시계판 + 바늘 두 개 (짧은 바늘은 2/3)
    const R = 2.2 * T, o = out3(cl(k * 4)), z = R * (.75 + .25 * o); shade(g, q.cx, q.cy, R * 1.35, .7, o * .8); el(g, 'freeze', q.cx, q.cy, z * 1.05, .7, { a: o * (.8 + .2 * Math.sin(t * 14)) });
    g.save(); g.translate(q.cx, q.cy); g.scale(1, .7); const W = z * 1.86, u = W / 310; im(g, 'dial', 0, 0, W, { a: o * .96 }); im(g, 'hand', 0, 0, 27 * u * .9, { h: 142 * u * .67, r: -1 + k * 1.2, a: o }); im(g, 'hand', 0, 0, 27 * u, { h: 142 * u, r: io(k) * TAU, a: o }); g.restore();
  }
  if (q.k === 'pagestorm' && w) { for (const p of q.pages) { g.save(); g.translate(m.x, m.y - 24 * s); g.rotate(p.a); im(g, 'lpath', 14, 0, 5.2 * T * out3(cl(k * 1.6)), { h: 32, a: k }); g.restore(); } for (let i = 0; i < 5; i++) { const a = t * 4 + i / 5 * TAU, c = mix(46, 26, io(k)) * s; page(g, i, m.x + Math.cos(a) * c, m.y - 28 * s + Math.sin(a) * c * .45, 20 + 4 * k, a * 1.6, .5 + k * .5); } }
  if (q.k === 'inkpool') q.pts.forEach(([x, y], i) => { if (q['l' + i]) return; const o = out3(cl(k * 2.2 - i * .15)); im(g, 'bog', x, y, 2.3 * .95 * T * (.5 + .5 * o), { h: 1.24 * .95 * T * (.5 + .5 * o), a: o * (.75 + .25 * Math.sin(t * 10 + i)), f: i % 2 }); });
  if (q.k === 'papercut' && w) { const L = 4.2 * T * (.3 + .7 * out3(k)); g.save(); g.translate(m.x, m.y); g.scale(1, .65); im(g, 'cutpath', 0, 0, L * 2.1, { a: .35 + .6 * k }); g.restore(); }
  if (q.k === 'forbid') {
    const o = w ? out3(cl(k * 3)) : 1 - pr(q.t, .2, .5); shade(g, q.cx, q.cy, 1.9 * T, .6, o * .8); el(g, 'sigil', q.cx, q.cy, 1.7 * T * (1.25 - .25 * o), .6, { a: o * (w ? .55 + .45 * k : 1) }); if (w) { const R = 3 * T; el(g, 'orbit', q.cx, q.cy - 30, R * (1.15 - .15 * o), .55, { a: o * .55 }); orbs(g, q, R, t, o); }
  }
  return true;
}
function orbs(g, q, R, t, a) { for (const o of [...q.orbs].sort((x, y) => Math.sin(x.a + t * 2.4) - Math.sin(y.a + t * 2.4))) { const b = o.a + t * 2.4; im(g, 'orb', q.cx + Math.cos(b) * R, q.cy - 30 + Math.sin(b) * R * .55, 46 * (.85 + .15 * Math.sin(b)), { a }); } }
// 몬스터 위 (drawTop4 자리)
export function g4Top(g, m, q, T, t) {
  if (!g4On(q.k)) return false; const s = m.d.s, act = q.ph === 'act';
  if (q.k === 'gearslash' && act) { const c = Math.cos(q.a), v = Math.sin(q.a) * .7, an = Math.atan2(v, c), y = m.y - 20 * s, L = Math.hypot(m.x - q.sx, m.y - q.sy); if (L > 6) im(g, 'dash', m.x + c * 20 * s, y + v * 20 * s, L + 46 * s, { h: 46 * s, r: an }); im(g, 'gear', m.x, y, 62 * s, { r: m.spin || 0, a: .92 }); im(g, 'slash', m.x + c * 10 * s, y + v * 10 * s, 68 * s, { r: an, v: Math.sin(q.t * 40) < 0 }); }
  if (q.k === 'windup' && !act) im(g, 'wick', m.x, m.y - 62 * s, 30 + 5 * Math.sin(q.t * 26), { r: m.spin || 0 });
  if (q.k === 'windup' && act) { const k = pr(q.t, 0, .45); im(g, 'flash', m.x, m.y - 18 * s, 5.2 * T * out3(cl(k * 2.4)), { a: 1 - io(k), r: q.t * 1.2 }); }
  if (q.k === 'sawbolt' && act) for (const w of q.saws) if (w.x != null) { const d = q.t < .5 ? 0 : Math.PI, an = Math.atan2(Math.sin(w.a + d) * .7, Math.cos(w.a + d)); im(g, 'strail', w.x, w.y, 120, { h: 30, r: an }); im(g, 'saw', w.x, w.y, 46, { r: t * 26 }); im(g, 'swirl', w.x, w.y, 58, { r: t * 17 }); }
  if (q.k === 'pagestorm' && act) q.pages.forEach((p, i) => { if (p.dead) return; const a = 1 - pr(q.t, 1.05, 1.2); im(g, 'mtrail', p.x, p.y, 104, { h: 32, r: p.a, a }); page(g, i, p.x, p.y, 25, p.rot, a); });
  if (q.k === 'inkpool' && act) q.pts.forEach(([tx, ty], i) => { if (q['l' + i]) return; const e = cl((q.t - i * .1) / .5), at = e => [m.x + (tx - m.x) * e, m.y - 24 + (ty - m.y + 24) * e - Math.sin(e * Math.PI) * 110]; for (let n = 3; n >= 0; n--) { const [x, y] = at(Math.max(0, e - n * .06)); im(g, 'drop', x, y, 26 * (1 - n * .22), { a: n ? .5 - n * .1 : 1 }); } });
  if (q.k === 'papercut' && act) { const e = cl(q.t / .55), a0 = 1 - pr(q.t, .4, .6); g.save(); g.translate(m.x, m.y); g.scale(1, .65); im(g, 'cutpath', 0, 0, 4.2 * T * 2.1, { a: .6 * (1 - pr(q.t, 0, .35)) }); g.restore();
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, x = m.x + Math.cos(a) * 4.2 * T * e, y = m.y - 14 + Math.sin(a) * 4.2 * T * .65 * e, an = Math.atan2(Math.sin(a) * .65, Math.cos(a)), c = Math.cos(an), v = Math.sin(an); im(g, 'streak', x - c * 22, y - v * 22, 46, { r: an + .5, a: a0 * .8 }); im(g, 'arc', x - c * 10, y - v * 10, 50, { r: an + Math.PI / 4, a: a0 }); im(g, 'blade', x, y, 32 + 6 * e, { r: an, a: a0 }); } }
  if (q.k === 'forbid' && act && !q.boom) orbs(g, q, 3 * T * (1 - in3(cl(q.t / .35))), t, 1);
  return true;
}
// 잠깐 남는 효과 (HT.fx). 바닥에 깔리는 것
export function g4FxGround(g, e, t) {
  const k = cl(e.t / e.life);
  if (e.k === 'ink') { if (!OK.lib) return false; const o = out3(cl(e.t / .2)), a = cl((e.life - e.t) / .6), f = e.seed * 10 % 2 > 1; im(g, 'pool', e.x, e.y, 2.3 * e.r * o, { h: 1.24 * e.r * o, a, f }); for (let i = 0; i < 2; i++) { const u = (t * .5 + i * .5 + e.seed) % 1; im(g, 'bubbles', e.x + (i ? 13 : -13), e.y - u * 7, 20 * (.6 + .4 * u), { a: a * o * Math.sin(u * Math.PI), f: i }); } return true; }
  if (e.k === 'gtrail') { if (!OK.clk) return false; im(g, 'gear', e.x, e.y - 8, 52 * (1 - k * .3), { r: e.rot, a: (1 - k) * .28 }); return true; }
  if (e.k === 'cstop' && OK.clk) { const T = e.T, o = out3(k); shade(g, e.x, e.y, 3 * T, .7, .5 * (1 - k)); for (const [d, z] of [[0, 3.6], [.18, 2.7]]) { const u = pr(k, d, 1); if (u > 0) el(g, 'ring', e.x, e.y, z * T * (.55 + .45 * out3(u)), .7, { a: 1 - io(u) }); } }
  return false;
}
export function g4FxTop(g, e, t) {
  const k = cl(e.t / e.life), a = 1 - io(pr(k, .3, 1)), o = out3(cl(k * 3));
  if (e.k === 'pillar') { if (!OK.lib) return false; const z = e.z || 1; im(g, 'beam', e.x, e.y + 6, 104 * z * o * (1 - .5 * pr(k, .3, .8)), { h: 300, a: 1 - io(pr(k, .2, .75)) }); im(g, 'boom', e.x, e.y + 8, 190 * z * o, { a }); return true; }
  if (e.k === 'cstop' && OK.clk) for (const d of [-1, 0, 1]) im(g, 'dust', e.x + d * 46, e.y - 14 - (d ? 0 : 20) - 60 * out3(k), 62, { a, f: d > 0 });
  if (e.k === 'chit' && OK.clk) { im(g, 'hit', e.x, e.y, 128 * o, { a, r: k * .3 }); }
  if (e.k === 'cbits' && OK.clk) for (let i = 0; i < 5; i++) { const b = i / 5 * TAU + .4, d = 92 * out3(k); im(g, 'bits', e.x + Math.cos(b) * d, e.y - 18 + Math.sin(b) * d * .7 - Math.sin(k * Math.PI) * 26, 38, { r: b + k * 4, a }); }
  if (e.k === 'cspark' && OK.clk) im(g, 'spark', e.x, e.y, 44 + 40 * out3(k), { a, r: k });
  if (e.k === 'lbits' && OK.lib) im(g, 'scraps', e.x, e.y + 12 * k, 30 + 34 * out3(k), { a, r: (e.r || 0) + k * 1.4 });
  if (e.k === 'lsplash' && OK.lib) im(g, 'splash', e.x, e.y + 5, 76 * (.5 + .5 * o), { a, f: e.f });
  if (e.k === 'lstorm' && OK.lib) for (let i = 0; i < 6; i++) { const b = i / 6 * TAU, d = mix(88, 132, out3(k)); im(g, 'motes', e.x + Math.cos(b) * d, e.y - 14 + Math.sin(b) * d * .65, 52, { a, r: b }); }
  return false;
}
// 맵 사건: 금서의 낙인(바닥 진) · 굴러오는 거대 톱니 · 떠다니는 책장
export function g4Seal(g, x, y, R, k) { if (!OK.lib) return false; const o = out3(cl(k * 4)); shade(g, x, y, R * 1.2, .55, o * .8); el(g, 'sigil', x, y, R * (1.3 - .3 * o), .55, { a: o * (.55 + .45 * k) }); im(g, 'orb', x, y - 4, R * 1.5 * k, { a: k * .8 }); return true; }
export function g4Roll(g, x, y, R, rot) { if (!OK.clk) return false; im(g, 'gear', x, y, R * 2.1, { r: rot }); return true; }
export function g4Page(g, i, x, y, r, a) { if (!OK.lib) return false; page(g, i, x, y, 20, r, a); return true; }
