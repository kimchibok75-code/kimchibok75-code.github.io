// ☕ 카페 타이쿤 밸런스 맞추기: 흉내 플레이어가 10곳을 차례로 해 보고, 목표 시간 · 손님 수에 맞게 비용 · 과제 보상 표를 만듦
//   node scripts/tycoon-balance.mjs          → assets/js/game-tycoon-table.js 다시 만듦
//   node scripts/tycoon-balance.mjs --check  → 지금 표로 해 보기만 (걸린 시간 · 한가한 시간)
//   흉내 플레이어: 1~3번째 매장은 켜 둔 채로, 4번째는 30분마다 6분, 그 뒤는 하루 4번(08 · 12:30 · 18:30 · 23시) 10분씩 접속
import fs from 'node:fs';
import { TY_T } from '../assets/js/game-tycoon-table.js';
import * as R from '../assets/js/game-tycoon-rules.js';
const { TY_S, TY_K, TY_RK, TY_MS } = R, CHECK = process.argv.includes('--check'), VERB = process.argv.includes('-v');
// [첫 비용, 마지막 비용 배수, 처음 본전(초), 끝 본전 첫 짐작(초)]
const BASE = [null, [200, 50, 9], [500, 250, 11], [1500, 2e3, 13], [5e3, 1e4, 22], [2e4, 1e5, 26], [1e5, 1e6, 30], [5e5, 1e7, 35], [3e6, 1e9, 40], [2e7, 1e11, 45], [2e8, 1e14, 60]];
const RF = [0, .75, .5, .4, .3, .25, .22, .2, .18, .16, .15];   // 과제 보상 합 ≈ 목표 시간 매출의 이만큼
const nice2 = v => { const p = 10 ** Math.max(0, Math.floor(Math.log10(v)) - 1); return Math.max(1, +(Math.round(v / p) * p).toPrecision(2)); };
const nice1 = v => { const p = 10 ** Math.floor(Math.log10(v)), m = v / p; return +((m < 1.25 ? 1 : m < 1.75 ? 1.5 : m < 2.5 ? 2 : m < 4 ? 3 : m < 7 ? 5 : 10) * p).toPrecision(2); };

// 직접 하는 과제: 러시 · 팁 · 단골 (매장마다 절반 · 전부)
const ACT = st => { const n = { R: [0, 2, 3, 5, 6, 8, 12, 16, 20, 25, 30][st], K: [0, 5, 15, 25, 40, 60, 80, 110, 150, 200, 250][st], V: [0, 1, 2, 3, 4, 5, 7, 9, 12, 15, 20][st] }, o = []; for (const k in n) { if (st > 3) o.push([k, 0, Math.ceil(n[k] / 3)]); o.push([k, 0, n[k]]); } return o; };
function challenges(st) {   // 종류만 (보상 0, 매출 목표는 나중에)
  const D = TY_S[st], n = D.slots.length, N = D.chN, C = [], add = (...c) => { const s = c.join(); if (!C.some(x => x.join() === s)) C.push(c); };
  if (st === 1) return [['i', 0, 1], ['L', 0, 3], ['H', 0, 1], ['K', 0, 5], ['A', 0, 1], ['V', 0, 1], ['H', 0, 2], ['R', 0, 2], ['L', 0, 10], ['c', 0, 80]];
  const maxH = Object.values(D.st).reduce((a, b) => a + b, 0), first = new Set(), gl = D.goal;
  add('L', gl, D.lv); add('c', 0, D.cus); add('r', 0, 1); add('H', 0, maxH);
  for (let z = 2; z <= D.z.length; z++) add('z', 0, z);
  D.slots.forEach((s, i) => { if (!first.has(s.k)) { first.add(s.k); add('i', i, 1); } });
  const cf = [.02, .1, .3, .6, .05, .2, .45, .8, .008, .15, .7].slice(0, Math.max(2, Math.round(N * .1))); cf.forEach(f => add('c', 0, nice1(D.cus * f)));
  [.15, .5, .04, .3, .7, .08, .85].slice(0, Math.max(2, Math.round(N * .08))).forEach(f => add('r', 0, f));
  for (let j = 1, k = Math.max(2, Math.round(N * .07)); j < k; j++) add('H', 0, Math.max(1, Math.round(maxH * j / k)));
  [3, 10, 25, 50, 100, 200, 300, 500, 750].filter(l => l < D.lv).forEach(l => add('L', gl, l));
  add('d', 0, Math.ceil(D.ad / 2)); if (N >= 25) add('d', 0, D.ad);
  [10, 25, 50, 100, 200, 300].filter(l => l <= D.lv * .5).forEach(l => add('A', 0, l));
  for (const r in D.st) if (C.length < N * .85) add('t', r, Math.ceil(D.tr / 2));
  for (let i = 0; i < n && C.length < N; i++) add('i', i, 1);
  const lv = [10, 25, 50, 100, 150, 200, 300, 400].filter(l => l <= D.lv * .7).reverse();
  for (let q = 0; C.length < N && q < 900; q++) add('L', (q * 7 + 1) % n, lv[Math.floor(q / n + q) % lv.length] || 5);
  if (C.length > N) { const keep = C.slice(0, N); return keep; }
  return C;
}
// 과제 후보를 잔뜩 만들어 흉내 플레이가 언제 끝내는지 보고, 목표 시간에 고르게 퍼지게 고름 (뒤로 갈수록 뜸해지되 끊기지 않게)
function pool(st, r, T) {
  const D = TY_S[st], C = [], add = (...c) => C.push(c), LV = [3, 5, 10, 25, 40, 50, 75, 100, 125, 150, 175, 200, 225, 250, 275, 300, 350, 400, 450, 500, 550, 600, 650, 700, 750, 800, 850, 900, 950, 1000].filter(l => l <= D.lv), maxH = Object.values(D.st).reduce((a, b) => a + b, 0);
  D.slots.forEach((_, i) => { add('i', i, 1); LV.forEach(l => add('L', i, l)); }); LV.forEach(l => add('A', 0, l)); for (let z = 2; z <= D.z.length; z++) add('z', 0, z);
  for (let h = 1; h <= maxH; h += maxH > 12 ? 2 : 1) add('H', 0, h); add('H', 0, maxH); for (let d = 2; d <= D.ad; d += 2) add('d', 0, d); for (const k in D.st) for (const q of [.34, .67, 1]) add('t', k, Math.ceil(D.tr * q));
  for (let f = .01; f < .99; f += f < .1 ? .02 : .06) add('c', 0, nice2(D.cus * f)); for (let f = .03; f < .92; f += .05) add('r', 0, nice2(r.rvAt(f)));
  return C.map(c => { c.t = r.seen(c); return c; }).filter(c => c.t != null);
}
function pickCh(st, r, T) {
  const D = TY_S[st], N = D.chN, key = c => c.join(), P = pool(st, r, T), end = r.t, out = [], got = new Set(), take = c => { if (!c || got.has(key(c))) return; got.add(key(c)); out.push(c); };
  const must = [['L', D.goal, D.lv], ['c', 0, D.cus], ['r', 0, nice2(r.rvAt(Math.min(.92, r.econT / T)))], ...ACT(st), ['H', 0, 1], ['H', 0, Math.ceil(Object.values(D.st).reduce((a, b) => a + b, 0) / 2)], ['H', 0, Object.values(D.st).reduce((a, b) => a + b, 0)]]; for (let z = 2; z <= D.z.length; z++) must.push(['z', 0, z]);
  must.forEach(c => { c.t = r.seen(c) ?? end; take(c); }); const seenK = new Set(); D.slots.forEach((s, i) => { if (!seenK.has(s.k)) { seenK.add(s.k); take(P.find(c => c[0] === 'i' && c[1] === i)); } });
  while (out.length < N) {   // 가장 비어 있는 시간대부터 채움
    const u = t => Math.pow(Math.max(0, t) / end, .5), ts = [0, ...out.map(c => u(c.t)), 1].sort((a, b) => a - b); let g = 0, at = 0; for (let i = 1; i < ts.length; i++) if (ts[i] - ts[i - 1] > g) { g = ts[i] - ts[i - 1]; at = (ts[i] + ts[i - 1]) / 2; }
    const cnt = k => out.filter(c => c[0] === k).length / out.length, W = { L: .5, A: .25, c: .22, r: .2, H: .2, t: .15, d: .15, i: .4, z: 1 };
    let b = null, bs = 1e9; for (const c of P) { if (got.has(key(c))) continue; const s = Math.abs(u(c.t) - at) + Math.max(0, cnt(c[0]) - W[c[0]]) * .5 + (c[0] === 'L' ? .15 * out.filter(o => o[0] === 'L' && o[1] === c[1]).length / 6 : 0); if (s < bs) { bs = s; b = c; } }
    if (!b) throw new Error('과제 후보 모자람 ' + st); take(b);
  }
  return out.map(c => [c[0], c[1], c[2]]);
}
// 접속 시간표: t(초) → 켜 있나, 다음에 바뀌는 때
function online(st, t) {
  const m = TY_S[st].min; if (m <= 120) return [true, Infinity];
  if (m <= 360) { const c = t % 1800; return c < 360 ? [true, t - c + 360] : [false, t - c + 1800]; }
  if (m <= 1080) { const c = t % 7200; return c < 480 ? [true, t - c + 480] : [false, t - c + 7200]; }   // 5번째: 2시간마다 8분
  const day = 86400, S = [0, 4.5, 10.5, 15].map(h => h * 3600), d = Math.floor(t / day) * day, c = t - d;
  for (let i = 0; i < 4; i++) { const long = t < 5400; if (c >= S[i] && c < S[i] + (long && i === 0 ? 5400 : 600)) return [true, d + S[i] + (long && i === 0 ? 5400 : 600)]; if (c < S[i]) return [false, d + S[i]]; }
  return [false, d + day];
}
function play(st, tal, limit) {
  const D = TY_S[st], tab = R.tyTab(st), P = R.tyNew(0); P.tal = { ...tal }; P.clr = st - 1;
  Object.assign(P, { st, g: TY_T[st].c0 * 1.5 * (1 + (tal.seed || 0)), f: D.slots.map(() => 0), h: {}, t: {}, ad: 0, z: 1, cu: 0, rv: 0, ch: tab.ch.map(() => 0), at: 0, t0: 0, sd: 12345 + st, cd: [], sp: 60e3, ru: 0, rn: 40e3, kt: 0, en: 75e3, rk: 0, n: { R: 0, K: 0, V: 0 }, gl: { ...HEART } });
  let t = 0, buys = 0, idle = 0, lastBuy = 0; const rvs = [], hist = [],  zat = [0], done = [], log = [], cusAt = [], T = TY_S[st].min * 60, go = s => { if (s <= 0) return; const c0 = P.cu; R.tySettle(P, (t + s) * 1000); if (!cusAt.length && P.cu >= D.cus) cusAt.push(t + s * (D.cus - c0) / (P.cu - c0)); t += s; rvs.push([t, P.rv, P.cu]); };
  const op = o => { const e = R.tyOp(P, o, t * 1000); if (e) throw new Error(st + ' ' + JSON.stringify(o) + ' ' + e); };
  while (t < limit) {
    if (!hist.length || JSON.stringify([P.f, P.h, P.t, P.ad, P.z, P.n]) !== hist.at(-1).k) hist.push({ n: { ...P.n }, t, k: JSON.stringify([P.f, P.h, P.t, P.ad, P.z, P.n]), buy: buys, f: [...P.f], h: Object.values(P.h).reduce((a, b) => a + b, 0), tr: { ...P.t }, ad: P.ad, z: P.z });
    let [on, till] = online(st, t);
    if (!on) { go(till - t); continue; }
    for (let i = 0; i < P.ch.length; i++) if (!P.ch[i] && R.tyCh(P, i).done) { done[i] = [t, R.tyStat(P).gpm / 60]; op(['c', i]); }
    if (P.ch.every(x => x)) break;
    if (t * 1000 >= P.sp) op(['v', Math.random() < .8 ? R.tyGuest(P).ans : (R.tyGuest(P).ans + 1) % 3]);
    if (t * 1000 >= P.rn) op(['r']); if (t * 1000 >= P.en + 8e3) op(['e']);
    { const k = Math.floor(R.tyTips(P, t * 1000)); if (k >= 3) op(['k', k - 1]); }   // 팁은 일부만 주움
    while (R.tyPicks(P) > 0) { const W = { gold: 9, drink: 5, cook: 5, sweet: 5, bulk: 4, word: 4.5, photo: 3, goods: 3, night: st > 4 ? 4 : 0, hand: 2, rush: 2, quick: 2, tip: 2, pal: 1 }, O = R.tyOffer(P); op(['m', O.indexOf([...O].sort((a, b) => W[b] - W[a])[0])]); }
    const s = R.tyStat(P), gpm = Math.max(s.gpm, 1e-9), C = [], need = new Set();
    P.ch.forEach((x, i) => { if (x) return; const [k, a, b] = tab.ch[i]; if (k === 'i' || k === 'L') need.add('f' + a); if (k === 'A') P.f.forEach((l, j) => l < b && need.add('f' + j)); if (k === 'h' || k === 'H') TY_RK.forEach(r => need.add('s' + r)); if (k === 't') need.add('t' + a); if (k === 'z') need.add('z'); if (k === 'd') need.add('a'); });
    const w = x => (s.cap[x] == null ? 0 : s.cap[x] <= s.cap[s.low] * 1.05 ? .7 : s.cap[x] < s.cap[s.low] * 1.35 ? .2 : .03), dG = (x, d) => gpm * d / s.cap[x] * w(x);
    const put = (key, o, c, d) => { if (!(c > 0) || !isFinite(c)) return; let pay = c / Math.max(d, 1e-12) * 60; if (need.has(key)) pay = Math.min(pay, T * .12); const wait = Math.max(0, (c - P.g) / gpm * 60); C.push([pay + wait * 1.5, o, c, wait]); };
    D.slots.forEach((sl, i) => {
      if (sl.z >= P.z) return; const L = P.f[i]; if (L >= D.lv) return; const val = tab.slots[i].val, ty = TY_K[sl.k].t;
      const nx = TY_MS.find(m => m > L) || D.lv, opts = L ? [Math.max(1, Math.min(D.lv - L, Math.ceil(L * .015))), Math.min(nx, D.lv) - L] : [1];
      for (const n of new Set(opts)) { const x = { make: 'make', order: 'order', seat: 'seat' }[ty], dc = s.cap[x] ? s.cap[x] * .5 / D.slots.filter(q => TY_K[q.k].t === ty).length * (L ? .6 * Math.log((L + n) / L) / Math.log(D.lv) : .4) : 0;
        put('f' + i, ['f', i, n], R.tyFCost(P, i, n), (val[L + n] - val[L]) * R.tyFMul(P, sl.k) * s.mul * Math.max(s.n, tab.a0) + dG(x, dc)); }
    });
    for (const r in D.st) { const x = R.TY_R[r].x, n = P.h[r] || 0;
      if (n < R.tyHireMax(D, r, P.z)) put('s' + r, ['s', r], R.tyHCost(P, r), x === 'mgr' ? gpm * .06 : dG(x, s.cap[x] * .5 / D.st[r]));
      if (n && (P.t[r] || 0) < D.tr) put('t' + r, ['t', r], R.tyTCost(P, r), x === 'mgr' ? gpm * .06 * n / D.tr : dG(x, s.cap[x] * .15 / D.tr)); }
    if (P.ad < D.ad) put('a', ['a'], R.tyACost(P), dG('arr', (tab.a1 - tab.a0) / D.ad));
    if (P.z < D.z.length) put('z', ['z'], R.tyZCost(P), gpm * .25);
    C.sort((a, b) => a[0] - b[0]);
    const b = C[0];
    if (!b) { go(Math.min(20 + T * .002, till - t)); continue; }
    if (b[3] <= 0) { op(b[1]); if (b[1][0] === 'z') zat.push(t); buys++; idle = Math.max(idle, (t - lastBuy) / T); lastBuy = t; go(st <= 3 ? 1.2 : .6); if (VERB && st < 3) log.push(`${t.toFixed(0)}s ${b[1].join(' ')}`); }
    else go(Math.max(.5, Math.min(b[3], till - t, Math.max(2, T * .002))));
  }
  const seen = c => { const [k, a, b] = c; if (k === 'c' || k === 'r') return rvs.find(x => x[k === 'c' ? 2 : 1] >= b)?.[0] ?? null; return hist.find(h => (k === 'i' ? h.f[a] > 0 : k === 'L' ? h.f[a] >= b : k === 'A' ? h.f.every(l => l >= b) : k === 'H' ? h.h >= b : k === 't' ? (h.tr[a] || 0) >= b : k === 'd' ? h.ad >= b : 'RKV'.includes(k) ? h.n[k] >= b : h.z >= b))?.t ?? null; };
  return { econT: lastBuy, seen, rvAt: f => rvs.find(x => x[0] >= T * f)?.[1] || P.rv, zat, t, P, done, buys, idle, cusT: cusAt[0] || t, log };
}
// 별 쓰는 순서: 값싼 것부터 골고루 (사업가 · 자동화 먼저)
function spendStars(tal, star) {
  const W = { biz: 1.3, off: 1.2, reg: 1, bar: .8, fast: .8, save: .9, seed: .4, vip: .2 };
  for (;;) { const c = Object.keys(R.TY_P).filter(k => (tal[k] || 0) < R.TY_P[k].max && R.tyPCost(tal[k] || 0) <= star).sort((a, b) => W[b] / R.tyPCost(tal[b] || 0) - W[a] / R.tyPCost(tal[a] || 0))[0]; if (!c) return star; star -= R.tyPCost(tal[c] || 0); tal[c] = (tal[c] || 0) + 1; }
}
const f2 = s => (s < 7200 ? (s / 60).toFixed(1) + '분' : s < 172800 ? (s / 3600).toFixed(1) + '시간' : (s / 86400).toFixed(1) + '일');
let tal = {}, star = 0, total = 0, HEART = {}; { let q = 9; Math.random = () => (q = q * 16807 % 2147483647) / 2147483647; }   // 늘 같은 흉내
for (let st = 1; st < TY_S.length; st++) {
  const D = TY_S[st], T = D.min * 60;
  if (!CHECK) {
    const [c0, k, t0] = BASE[st], ch0 = challenges(st); if (ch0.length !== D.chN) throw new Error(`과제 수 ${st}: ${ch0.length} ≠ ${D.chN}`);
    const X = { c0, c1: c0 * k, t0, t1: T * 2.5 / Math.log(k), a1: D.cus / D.min * 1.7, zc: D.z.map((_, z) => (z ? c0 * Math.pow(k, z / D.z.length * .7) : 0)), ch: ch0.map(c => [...c, 0]) }; TY_T[st] = X;
    let RV = ch0.map(c => (c[0] === 'r' ? c[2] : 0)); X.ch.forEach((c, i) => { if (RV[i]) c[2] = 1; });
    let best = null;
    for (let it = 0; it < 34; it++) {
      R.tyTabReset(); const r = play(st, tal, T * 4), err = Math.abs(Math.log(r.t / T)) + .4 * Math.abs(Math.log(r.cusT / (T * .8))) + .5 * Math.abs(Math.log(r.econT / (T * (st < 4 ? .85 : .95))));
      if (st > 1 && (it === 8 || it === 14)) { X.ch = pickCh(st, r, T).map(c => [...c, 0]); RV = X.ch.map(() => 0); continue; }
      if (it > 15 && (!best || err < best.err)) best = { err, X: JSON.parse(JSON.stringify(X)) };
      const q = .8 * (it < 20 ? 1 : .5); { const nz = D.z.length, last = T * [0, 0, .1, .12, .12, .12, .12, .15, .18, .2, .25][st]; for (let z = 1; z < nz; z++) { const want = nz < 3 ? 85 : 110 * Math.pow(last / 110, (z - 1) / (nz - 2)), got = r.zat[z] || T * 2; X.zc[z] = Math.max(z > 1 ? X.zc[z - 1] * 2.2 : c0 * 3, X.zc[z] * Math.pow(want / Math.max(20, got), q * .9)); } } if (st < 4) X.c1 = Math.max(c0 * 8, X.zc.at(-1) * 4, X.c1 * Math.pow(T * (st < 2 ? .6 : .75) / r.econT, q * 1.5)); else X.t1 = Math.min(T * 9, Math.max(1, X.t1 * Math.pow(T * .95 / r.econT, q * 1.2))); X.a1 *= Math.pow(r.cusT / (T * .8), q);
      // 보상 = 끝낸 때의 1초 매출 × (목표 시간 × RF ÷ 과제 수, 단 그때까지 걸린 시간의 30%까지), 매출 목표 = 그 비율만큼 진행했을 때
      if (it < 26) { const rs = T * RF[st] / D.chN; X.ch.forEach((c, i) => { const d = r.done[i] || [r.t, R.tyStat(r.P).gpm / 60], v = Math.max(d[1] * Math.max(12, Math.min(rs, d[0] * .3)), c0 * .5); c[3] = nice2(c[3] ? Math.sqrt(c[3] * v) : v); if (RV[i]) { const rv = r.rvAt(RV[i] * .92); c[2] = nice1(c[2] > 1 ? Math.sqrt(c[2] * rv) : rv); } }); }
    }
    Object.assign(TY_T[st], best.X); R.tyTabReset();
    const r = play(st, tal, T * 4), ord = X.ch.map((c, i) => [r.done[i]?.[0] ?? 1e12, c]).sort((a, b) => a[0] - b[0]); TY_T[st].ch = ord.map(x => x[1]); TY_T[st].zc = TY_T[st].zc.map(v => +v.toPrecision(3)); for (const k2 of ['t1', 'a1', 'c1']) TY_T[st][k2] = +TY_T[st][k2].toPrecision(5); R.tyTabReset();
  }
  const r = play(st, tal, T * 4), s = R.tyStat(r.P), w = r.P; total += r.t;
  console.log(`${st} ${D.n}: ${f2(r.t)} (목표 ${f2(T)}) · 손님 ${R.tyF(w.cu)} (목표 ${f2(r.cusT)}에 채움) · 누른 횟수 ${r.buys} · 마지막 구매 ${(r.econT / r.t * 100).toFixed(0)}% 시점 · 가장 긴 빈 시간 ${(r.idle * 100).toFixed(1)}% · 객단가 ${R.tyF(s.v)} · 손님/분 ${s.n.toFixed(1)} (낮은 칸 ${s.low}) · 기물 평균 Lv.${(w.f.reduce((a, b) => a + b) / w.f.length).toFixed(0)} · 과제 ${w.ch.filter(x => x).length}/${D.chN}`);
  console.log('    구역 열림', r.zat.map(f2).join(' · '), '| 과제 10·25·50·75% 시점', [.1, .25, .5, .75].map(q => r.done.filter(d => d && d[0] <= r.t * q).length).join(' '));
  if (VERB && st < 3) console.log(r.log.join(' | '));
  HEART = { ...w.gl }; console.log('    단골 하트 단계 합', R.tyHearts(w), '· 카드', w.cd.join(' '));
  star = spendStars(tal, star + D.star);
}
console.log('모두', f2(total), JSON.stringify(tal), '남은 별', star);
const TV = [...JSON.stringify(TY_T)].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0, 7).toString(36);
if (!CHECK) fs.writeFileSync(new URL('../assets/js/game-tycoon-table.js', import.meta.url), `// ☕ 카페 타이쿤 비용 · 과제 표 — scripts/tycoon-balance.mjs가 만듦 (손으로 고치지 말 것)\n// c0 첫 비용 · c1 마지막 비용 · t0/t1 본전 시간(초) · a1 손님 최대(1분) · ch 과제 [종류, 대상, 목표, 보상 골드]\nexport const TY_TV = '${TV}';   // 표가 바뀌면 달라짐 (저장된 과제 맞추기)\nexport const TY_T = [null,\n${TY_T.slice(1).map(x => '  ' + JSON.stringify(x)).join(',\n')},\n];\n`);
