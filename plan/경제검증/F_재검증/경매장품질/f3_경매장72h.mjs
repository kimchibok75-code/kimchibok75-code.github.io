// 지시서 32 §9: 경매장 72시간 판매율 변경 전/후 (C_경매장장기/sim_market.mjs를 복사해 고침 — 원본은 안 건드림). **예측이며 운영에서 확인한 값이 아님**
// 실행 (이 폴더): node f3_경매장72h.mjs [씨앗수=3]   → 변경 전 코드(51763c3) · 변경 후 코드를 같은 씨앗으로 돌려 f3_*.csv
// 원본과 다른 점: (1) 게임 모듈을 변경 전/후 두 벌로 불러옴 (2) 변경 후 NPC 규칙을 서버 npcBuy와 같게 (조잡·보통만 · 가격 ≤ min(가장 싼 경로 B, 50만) · 하루 40건 · 판매자 5건 · 판매자 금액 min(200만, 예산20%) · 가구 하루 5)
//   (3) 전설 요리 거래 가치: 변경 후 = 재료 두 개 값 + 제작비 (iv) (4) 72시간 안 판매율(처음 등록부터 72h 안에 팔린 비율, 재등록 포함) 추가 (5) 악용자: 변경 후엔 조잡·보통을 NPC 상한가에 올리는 최선 전략 · 제작 원가를 같이 셈
// 원본 가정(수입 · 공급 · 수요 · 접속률)은 그대로 — C_경매장장기/README.md 참고
import { mods, csv as csvO, json as jsonO } from './lib.mjs';
import { rng, mean, sum, q, stat, pick } from '../../C_경매장장기/lib.mjs';
import fs from 'node:fs';
const csv = (name, head, rows) => csvO(name, rows.map(r => Object.fromEntries(head.map((h, i) => [h, r[i]]))));
const SEEDS = +(process.argv[2] || 3), DAYS = 30, H = 24;
const ALL = {};
for (const WHICH of ['old', 'new']) {
const M = await mods(WHICH), NEWR = WHICH === 'new';
const LIFE_DATA = M.D, { RECIPES, recB, qualOdds, rollAcc } = M.C, { MAT_BY } = M.LF, { mkFee, mkValue, NPC_MK, npcBuyP, MK, ldValue, MK_TIER_MARGIN } = M.MK;
const DS = JSON.parse(fs.readFileSync(new URL(NEWR ? '../../C_경매장장기/dish_stats.json' : '../../변경전/C_경매장장기/dish_stats.json', import.meta.url), 'utf8'));
const LDFEE = RECIPES.find(r => r.id === 'make_ldish')?.fee || 0;
const Q6 = ['rough', 'normal', 'good', 'great', 'master', 'legend'], qi = x => Q6.indexOf(x);
const lvC = lv => ({ life: { lx: { xp: Object.fromEntries(['fish', 'wood', 'mine', 'farm', 'furn', 'acc', 'cook'].map(k => [k, LIFE_DATA.xpTotal[Math.min(100, lv)]])) } } });
const ACC = RECIPES.filter(r => r.acc && RECIPES.find(x => x.out === r.out) === r), FUR = RECIPES.filter(r => r.furn);
const SLOT = Object.fromEntries(LIFE_DATA.accessories.map(a => [a.id, a.slot]));
const FOODS = LIFE_DATA.food;
// 원물 (경매 가능한 1차 재료 중 생활 유저가 남는 것을 내놓는 품목)
const RAWS = ['copper', 'iron', 'silver', 'gold_ore', 'quartz', 'amethyst', 'fiber', 'pearl', 'sap', 'resin', 'fine_wood', 'drop_plain', 'drop_forest', 'drop_canyon'].filter(id => MAT_BY[id]);
// 노드 기대값 (Lv.100, 1번 캘 때) — LIFE_DATA.nodes 그대로
const nodeEV = sk => LIFE_DATA.nodes.filter(n => n.skill === sk).reduce((a, n) => a + n.p * ((n.q[0] + n.q[1]) / 2 * (MAT_BY[n.base]?.v || (n.base === 'wood' ? 20 : 30)) + Object.entries(n.extra).reduce((b, [id, p]) => b + p * (MAT_BY[id]?.v || 0), 0)), 0);
const EV_WOOD = nodeEV('wood'), EV_MINE = nodeEV('mine');

// 유형 (운영 2026-11-30: 활성 40명 = 신규 8 · 일반 2 · 중위 8 · 상위 10 · 최상위 12 → 생활 전문 · 자동 생활을 따로 떼어 냄 = 가정)
const HG = { newbie: 10e4, normal: 70e4, mid: 597e4, high: 2258e4, top: 4025e4 };   // 사냥 시간당 골드 중앙값 (운영)
const INC_K = 6.2 * 2.88;   // 하루 사냥 6.2시간 (운영 화면 켠 사냥 시간) × 전체 생성/사냥 생성 = 209.4억/72.8억
const TYPES = [['newbie', .18], ['normal', .05], ['mid', .17], ['high', .22], ['top', .23], ['lifePro', .08], ['autoLife', .07]];
const ONLINE = { newbie: .2, normal: .3, mid: .4, high: .45, top: .55, lifePro: .5, autoLife: .5 };   // 한 시간에 접속해 있을 확률 → 동시접속/활성 ≈ 0.40 (운영 16.2/40)
const SLOTS_L = { lifePro: 30, autoLife: 15, mid: 10, high: 10, top: 10, normal: 10, newbie: 10 };
const ACC_SLOTS = { newbie: 6, normal: 6, mid: 8, high: 12, top: 17 };   // 장착 칸 (가정: 칸을 산 정도)
const FOOD_DAY = { newbie: 0, normal: .5, mid: 1, high: 3, top: 6 };   // 하루 요리 수요 (가정)

function run(N, opt, seed) {
  const R = rng(seed), users = [];
  const counts = TYPES.map(([t, f]) => [t, Math.max(t === 'lifePro' || t === 'top' ? 1 : 0, Math.round(N * f))]);
  for (const [t, n] of counts) for (let k = 0; k < n; k++) users.push({ id: users.length + 1, t, wallet: 0, stock: [], acc: [], furn: {}, food: 0, ld: 0, gm: 0, sold: 0, got: 0, npcGot: 0 });
  const sellers = users.filter(u => ['lifePro', 'autoLife'].includes(u.t)), combat = users.filter(u => !['lifePro', 'autoLife'].includes(u.t));
  if (opt.exploit) sellers[0].exploit = 1;
  let book = [], LID = 0; const C = {}; const cat = k => (C[k] ||= { listed: 0, soldU: 0, soldN: 0, valU: 0, valN: 0, waitH: [], relist: 0, expiredFinal: 0, margin: [], s72: 0 });
  const npc = { spent: 0, daySpent: [], burn: 0, fund: 0, supplySold: 0 }; let burn = 0, fund = 0, transfer = 0;
  const buyers = { ldTop: {}, legTop: {} };
  const mkItem = (u, day) => {   // 생산 1개 (판매자 재고)
    const x = R();
    if (u.exploit && opt.npc) { const r = FUR[(u.xi = ((u.xi || 0) + 1)) % FUR.length];   /* 악용자는 가구 14종을 돌아가며 (NPC 후보가 판 사람·품목 묶음이라 종류를 늘려야 자주 뽑힘) */ const o = rollAcc(lvC(90), r, 'x' + seed, LID++, qualOdds(lvC(90), r)); u.costB = (u.costB || 0) + recB(r); return { kind: 'inst', cat: 'furn', item: r.out, B: recB(r), data: { b: recB(r), q: o.q, o: [] } }; }
    if (x < .45) { const r = pick(R, ACC.filter(r => r.min <= (u.t === 'lifePro' ? 90 : 60))); const o = rollAcc(lvC(u.t === 'lifePro' ? 90 : 60), r, 's' + seed, LID++, qualOdds(lvC(u.t === 'lifePro' ? 90 : 60), r)); return { kind: 'inst', cat: 'acc', item: r.out, B: recB(r), data: { b: recB(r), q: o.q, o: o.o } }; }
    if (x < .7) { const r = pick(R, FUR); const o = rollAcc(lvC(u.t === 'lifePro' ? 90 : 60), r, 'f' + seed, LID++, qualOdds(lvC(u.t === 'lifePro' ? 90 : 60), r)); return { kind: 'inst', cat: 'furn', item: r.out, B: recB(r), data: { b: recB(r), q: o.q, o: [] } }; }
    if (x < .85) { const f = pick(R, FOODS), qty = 10 + Math.floor(R() * 20); return { kind: 'stack', cat: 'food', item: f.id, qty, B: f.v * qty, fx: day + 5 }; }
    const id = pick(R, RAWS), qty = Math.max(1, Math.round(3e5 / MAT_BY[id].v)); return { kind: 'stack', cat: 'raw', item: id, qty, B: MAT_BY[id].v * qty };
  };
  const V = it => (it.cat === 'ld' ? (NEWR ? Math.round(it.B + LDFEE) : ldValue(it.s)) : it.kind === 'stack' ? MAT_BY[it.item]?.v * it.qty || FOODS.find(f => f.id === it.item).v * it.qty : mkValue({ kind: 'inst', item: it.item, data: it.data }));
  const mMax = it => (it.cat === 'ld' || it.cat === 'food' ? 100 : it.kind === 'stack' ? MK_TIER_MARGIN.t1 : { rough: 30, normal: 100, good: 100, great: 100, master: 150, legend: 200 }[it.data.q]);
  const list = (u, it, h) => { const v = it.v ??= V(it); it.m ??= opt.startM ?? 0; if (u.exploit) it.m = -50; it.P = Math.max(1, Math.round(v * (1 + it.m / 100)));
    if (u.exploit && NEWR && it.kind === 'inst' && it.cat !== 'ld' && NPC_MK.instQ.includes(it.data.q)) { const cap = Math.min(Math.floor(M.C.outB[it.item]), NPC_MK.instMaxP), lo = Math.ceil(v * .5), hi = Math.floor(v * (1 + mMax(it) / 100)); if (cap >= lo) { it.P = Math.min(cap, hi); it.m = Math.round((it.P / v - 1) * 20) * 5; } }   /* 변경 후 악용자 최선: 조잡·보통을 NPC 상한가에 */ it.at ??= h; it.lat = h; it.exp = h + MK.hours; it.seller = u.id; it.lid = ++LID; book.push(it); cat(it.cat).listed++; };
  const sell = (it, buyer, h, isNpc) => {   // 거래 완료
    book.splice(book.indexOf(it), 1); const F = mkFee(it.P), s = users[it.seller - 1]; s.got += F.seller; s.sold++;
    const c = cat(it.cat); c.waitH.push(h - it.at); if (h - it.at <= 72) c.s72++; c.margin.push(it.m);
    if (isNpc) { c.soldN++; c.valN += it.P; s.npcGot += F.seller; npc.spent += it.P; npc.burn += F.fee; } else { c.soldU++; c.valU += it.P; if (buyer.t === 'lifePro') buyer.got -= it.P; else buyer.wallet -= it.P; transfer += F.seller; burn += F.burn; fund += F.fund; }
  };
  let npcDay = { spent: 0, u: {}, g: {}, raw: 0, ri: {}, cnt: 0, uc: {} };
  for (let day = 0; day < DAYS; day++) {
    npcDay = { spent: 0, u: {}, g: {}, raw: 0, ri: {}, cnt: 0, uc: {} };
    // 하루 시작: 수입(생활 소비 몫) · 생산 · 기간 만료
    for (const u of combat) u.wallet += HG[u.t] * INC_K * opt.s * (opt.whale && u === combat.find(x => x.t === 'top') ? opt.whale : 1);
    for (const u of combat) { u.acc = u.acc.filter(a => a.ex > day); }
    for (const u of sellers) {
      // 생활 전문: 하루 6시간 (벌목 · 채광 3시간 → 재료 원가만큼 제작 · 원물, 낚시 · 농사 3시간 → 요리 · 전설 요리) / 자동 생활: 보호기 12시간, 행동 수 1/6
      const mat = (u.t === 'lifePro' ? 1.5 * (500 * EV_WOOD + 400 * EV_MINE) : 12 * 80 * (EV_WOOD + EV_MINE) / 2) * opt.supply;
      let left = mat; for (let g = 0; g < 400 && left > 0; g++) { const it = mkItem(u, day); left -= it.B; u.stock.push(it); }
      const ldN = (u.t === 'lifePro' ? 1.2 : .6) * opt.supply; for (let n = ldN + R(); n >= 1; n--) { const hid = R() < .7, s = (hid ? DS.res.g9_hidden : DS.res.g9_meh).s * (.7 + .6 * R()); u.stock.push({ kind: 'inst', cat: 'ld', item: 'ld', s, B: DS.res.g9_hidden.fishP + DS.res.g9_hidden.cropP }); }
      if (u.stock.length > 600) u.stock.splice(0, u.stock.length - 600);   // 재고가 너무 쌓이면 오래된 것 버림(판매자가 분해 · 직접 사용한다고 봄)
    }
    for (let hh = 0; hh < H; hh++) {
      const h = day * H + hh;
      // 만료: 72시간 → 판매자 재고로, 10%p 내려 다시 (−50%까지) — 내릴 수 없으면 최종 만료로 셈
      for (const it of book.slice()) if (it.exp <= h) { book.splice(book.indexOf(it), 1); const c = cat(it.cat); if (it.m <= -50 || (it.fx && it.fx <= day)) { c.expiredFinal++; continue; } c.relist++; it.m = Math.max(-50, it.m - 10); users[it.seller - 1].stock.unshift(it); }
      // 판매자 등록 (접속했을 때): 빈 칸을 평가 가치 높은 것부터
      for (const u of sellers) { if (R() > ONLINE[u.t]) continue; const on = book.filter(x => x.seller === u.id).length; if (on >= SLOTS_L[u.t]) continue; u.stock.sort((a, b) => (b.v ??= V(b)) - (a.v ??= V(a))); for (let k = on; k < SLOTS_L[u.t] && u.stock.length; k++) list(u, u.stock.shift(), h); }
      // 구매자 (접속했을 때 한 번 둘러봄)
      for (const u of combat) {
        if (R() > ONLINE[u.t]) continue;
        const lim = u.wallet * .6;
        // 전설 요리: 상위 · 최상위가 영구 능력치로 삼 (지갑 80% 안, 가장 싼 것)
        if ((u.t === 'top' || u.t === 'high') && opt.ldBuy) { const c = book.filter(x => x.cat === 'ld' && x.P <= u.wallet * .8).sort((a, b) => a.P - b.P)[0]; if (c) { sell(c, u, h, 0); u.ld++; buyers.ldTop[u.id] = (buyers.ldTop[u.id] || 0) + 1; } }
        // 장신구: 빈 칸 / 가장 낮은 칸보다 좋은 품질 중 가장 높은 품질, 같은 품질이면 싼 것
        const nS = ACC_SLOTS[u.t]; const worst = u.acc.length < nS ? -1 : Math.min(...u.acc.map(a => qi(a.q)));
        const ca = book.filter(x => x.cat === 'acc' && x.P <= lim && qi(x.data.q) > worst).sort((a, b) => qi(b.data.q) - qi(a.data.q) || a.P - b.P)[0];
        if (ca && R() < .5) { sell(ca, u, h, 0); if (u.acc.length >= nS) u.acc.splice(u.acc.findIndex(a => qi(a.q) === worst), 1); u.acc.push({ q: ca.data.q, ex: day + 14 }); if (ca.data.q === 'legend') buyers.legTop[u.id] = (buyers.legTop[u.id] || 0) + 1; }
        // 가구: 종류마다 지금보다 좋은 것
        const cf = book.filter(x => x.cat === 'furn' && x.P <= lim * .5 && (!u.furn[x.item] || qi(u.furn[x.item]) < qi(x.data.q))).sort((a, b) => qi(b.data.q) - qi(a.data.q) || a.P - b.P)[0];
        if (cf && R() < .3) { sell(cf, u, h, 0); u.furn[cf.item] = cf.data.q; }
        // 요리: 하루 수요를 접속 시간에 나눠 (묶음 단위로 사서 씀)
        if (u.food < FOOD_DAY[u.t] * (day + 1) && R() < .5) { const c = book.filter(x => x.cat === 'food' && x.P <= lim && (!x.fx || x.fx > day)).sort((a, b) => a.P / a.qty - b.P / b.qty)[0]; if (c) { sell(c, u, h, 0); u.food += c.qty; } }
      }
      // 생활 전문의 원물 수요: 원가 1.3배 아래면 사서 제작에 씀 (제작품 평가 가치가 원가보다 훨씬 커서 이익)
      for (const u of sellers.filter(s => s.t === 'lifePro')) { if (R() > ONLINE[u.t]) continue; const c = book.filter(x => x.cat === 'raw' && x.seller !== u.id && x.P <= x.v * 1.3)[0]; if (c && u.got > c.P) { sell(c, u, h, 0); u.spentRaw = (u.spentRaw || 0) + c.P; } }
      // NPC 구매: 10분마다 후보 1개 (실제 규칙)
      if (opt.npc) for (let t = 0; t < 6; t++) {
        const cand = new Map(); for (const l of book) { if (l.cat === 'ld') continue; if (h - l.lat < 1 / 6) continue; if (l.P > opt.budget) continue; if (NEWR && l.kind === 'inst' && !(NPC_MK.instQ.includes(l.data.q) && l.P <= Math.min(Math.floor(M.C.outB[l.item]), NPC_MK.instMaxP))) continue; if (NEWR && l.kind === 'stack' && (l.v > NPC_MK.rawMaxV || l.m > NPC_MK.npcMaxM)) continue; if (NEWR && l.kind === 'inst' && h - l.lat < 6) continue; const k = l.seller + '|' + l.item; if (!cand.has(k) || cand.get(k).lat > l.lat) cand.set(k, l); }
        const cs = [...cand.values()]; if (!cs.length) continue; const l = cs[Math.floor(R() * cs.length)], raw = l.kind === 'stack';
        if (raw && l.v > NPC_MK.rawMaxV) continue; if (raw && l.m > NPC_MK.npcMaxM) continue; if (!raw && h - l.lat < 6) continue;
        if (R() >= npcBuyP(l.m)) continue;
        const uMax = raw ? Math.min(NPC_MK.userMax, opt.budget * NPC_MK.userPct) : NEWR ? Math.min(NPC_MK.userInstMax, opt.budget * NPC_MK.userPct) : opt.budget * NPC_MK.userPct, sl = SLOT[l.item] || (NEWR && String(l.item).startsWith('furn_') ? 'furn' : '');
        if (NEWR && (npcDay.cnt + 1 > NPC_MK.dayCnt || (npcDay.uc[l.seller] || 0) + 1 > NPC_MK.userCnt)) continue;
        if (npcDay.spent + l.P > opt.budget) continue; if ((npcDay.u[l.seller] || 0) + l.P > uMax) continue;
        if (sl && (npcDay.g[sl] || 0) + 1 > NPC_MK.group[sl]) continue; if (raw && (npcDay.raw + 1 > NPC_MK.rawBundles || npcDay.ri[l.item])) continue;
        npcDay.spent += l.P; npcDay.u[l.seller] = (npcDay.u[l.seller] || 0) + l.P; if (sl) npcDay.g[sl] = (npcDay.g[sl] || 0) + 1; if (raw) { npcDay.raw++; npcDay.ri[l.item] = 1; } npcDay.cnt++; npcDay.uc[l.seller] = (npcDay.uc[l.seller] || 0) + 1;
        sell(l, null, h, 1);
      }
    }
    npc.daySpent.push(npcDay.spent);
  }
  const res = { N, cats: {}, transfer, burn, fund, npcSpent: npc.spent, npcBurn: npc.burn, npcPerDay: mean(npc.daySpent), npcBudgetUse: opt.npc ? mean(npc.daySpent) / opt.budget : 0, openEnd: book.length, openEndV: sum(book.map(b => b.v)), stockEnd: sum(sellers.map(s => s.stock.length)), stockEndV: sum(sellers.map(s => sum(s.stock.map(x => x.v ??= V(x))))) };
  for (const [k, c] of Object.entries(C)) { const sold = c.soldU + c.soldN; res.cats[k] = { listed: c.listed, sold, soldU: c.soldU, soldN: c.soldN, sellThrough: sold / Math.max(1, c.listed), npcShareV: c.valN / Math.max(1, c.valN + c.valU), waitH: mean(c.waitH), waitP90: q(c.waitH, .9), relistRate: c.relist / Math.max(1, c.listed), st72: c.s72 / Math.max(1, c.listed - c.relist), expiredFinal: c.expiredFinal, avgMargin: mean(c.margin), valU: c.valU, valN: c.valN }; }
  const ldT = Object.values(buyers.ldTop), lgT = Object.values(buyers.legTop); res.ldTop1 = ldT.length ? Math.max(...ldT) / sum(ldT) : 0; res.legTop1 = lgT.length ? Math.max(...lgT) / sum(lgT) : 0; res.ldSold = sum(ldT);
  res.sellerIncome = sellers.map(s => ({ t: s.t, user: s.got + (s.spentRaw || 0) - s.npcGot, npc: s.npcGot, exploit: !!s.exploit, costB: s.costB || 0 }));
  res.ccu = sum(users.map(u => ONLINE[u.t]));
  return res;
}
const SC = [
  ['NPC 끔 (운영 기본)', { s: .01, npc: 0, supply: 1, ldBuy: 1 }],
  ['NPC 켬 · 예산 500만', { s: .01, npc: 1, budget: 5e6, supply: 1, ldBuy: 1 }],
  ['NPC 켬 · 예산 5천만(테스트 상한)', { s: .01, npc: 1, budget: 5e7, supply: 1, ldBuy: 1 }],
  ['NPC 켬 5천만 + 악용 1명(싼 가구 −50%)', { s: .01, npc: 1, budget: 5e7, supply: 1, ldBuy: 1, exploit: 1 }],
  ['NPC 끔 · 생활 소비 0.3% (거래량 적음)', { s: .003, npc: 0, supply: 1, ldBuy: 1 }],
  ['NPC 끔 · 공급 3배 (과잉 생산)', { s: .01, npc: 0, supply: 3, ldBuy: 1 }],
  ['NPC 끔 · 최상위 1명 소비 20배 (독점)', { s: .01, npc: 0, supply: 1, ldBuy: 1, whale: 20 }],
];
const Ns = [10, 20, 50, 100], all = [], rowsC = [], rowsS = [];
for (const N of Ns) for (const [nm, opt] of SC) {
  const rs = []; for (let s = 0; s < SEEDS; s++) rs.push(run(N, opt, 1000 + s * 17 + N));
  const avg = f => mean(rs.map(f)), mm = f => { const a = rs.map(f); return [Math.min(...a), Math.max(...a)]; };
  all.push({ N, sc: nm, runs: rs });
  rowsS.push([N, Math.round(avg(r => r.ccu) * 10) / 10, nm, Math.round(avg(r => r.transfer)), Math.round(avg(r => r.burn + r.npcBurn)), Math.round(avg(r => r.fund)), Math.round(avg(r => r.npcSpent)), Math.round(avg(r => r.npcPerDay)), Math.round(avg(r => r.npcBudgetUse) * 1000) / 10, Math.round(avg(r => r.openEnd)), Math.round(avg(r => r.openEndV)), Math.round(avg(r => r.stockEnd)), Math.round(avg(r => r.stockEndV)), Math.round(avg(r => r.ldSold)), Math.round(avg(r => r.ldTop1) * 100), Math.round(avg(r => r.legTop1) * 100), ...mm(r => r.transfer).map(Math.round), Math.round(avg(r => mean(r.sellerIncome.filter(x => x.exploit).map(x => x.npc)) || 0)), Math.round(avg(r => mean(r.sellerIncome.filter(x => !x.exploit).map(x => x.npc)) || 0)), Math.round(avg(r => mean(r.sellerIncome.filter(x => x.exploit).map(x => x.npc * 1 - x.costB)) || 0))]);
  for (const k of ['acc', 'furn', 'food', 'raw', 'ld']) { const g = f => avg(r => (r.cats[k] ? f(r.cats[k]) : 0)); rowsC.push([N, nm, k, Math.round(g(c => c.listed)), Math.round(g(c => c.sold)), Math.round(g(c => c.sellThrough) * 1000) / 10, Math.round(g(c => c.soldN)), Math.round(g(c => c.npcShareV) * 1000) / 10, Math.round(g(c => c.waitH) * 10) / 10, Math.round(g(c => c.waitP90) * 10) / 10, Math.round(g(c => c.relistRate) * 1000) / 10, Math.round(g(c => c.st72) * 1000) / 10, Math.round(g(c => c.expiredFinal)), Math.round(g(c => c.avgMargin) * 10) / 10, Math.round(g(c => c.valU)), Math.round(g(c => c.valN))]); }
  console.log(N, nm, 'transfer', Math.round(avg(r => r.transfer) / 1e6) + 'M', 'npc', Math.round(avg(r => r.npcSpent) / 1e6) + 'M');
}
ALL[WHICH] = { rowsS, rowsC };
}

const HS = ['활성 유저', '평균 동시접속(모형)', '시나리오', '30일 유저→판매자 이전', '30일 소각', '30일 금고(1%)', '30일 NPC 지급(새 골드)', 'NPC 하루 평균', 'NPC 예산 사용률%', '끝 열린 매물 수', '열린 매물 평가가치', '끝 판매자 재고 수', '재고 평가가치', '전설 요리 판매 수', '전설 요리 1위 몫%', '전설 장신구 1위 몫%', '이전 최소', '이전 최대', '악용자 NPC 수입(30일)', '다른 판매자 평균 NPC 수입', '악용자 NPC수입−제작원가(30일)'];
const HC = ['활성 유저', '시나리오', '분류', '등록 수', '판매 수', '판매율%(30일)', 'NPC 구매 수', 'NPC 몫%', '평균 판매시간h', '판매 p90 h', '재등록 비율%', '72시간 안 판매율%', '최종 만료', '평균 마진%', '유저 구매액', 'NPC 구매액'];
const pair = (o, n, H) => o.map((r, i) => { const x = { 비교: '' }; H.forEach((h, j) => { if (j < (H === HS ? 3 : 3)) x[h] = r[j]; else { x[h + '_전'] = r[j]; x[h + '_후'] = n[i][j]; } }); return x; });
csv('f3_경매장_요약_전후.csv', ['_'], []);
csvO('f3_경매장_요약_전후.csv', pair(ALL.old.rowsS, ALL.new.rowsS, HS));
csvO('f3_경매장_분류별_전후.csv', pair(ALL.old.rowsC, ALL.new.rowsC, HC));
jsonO('f3_요약.json', { 씨앗: SEEDS, 주의: '예측 (모의실험). 운영에서 관측한 판매율이 아님. 경매장은 운영에서 아직 열리지 않음', 기본_72h: ALL.new.rowsC.filter(r => r[1] === 'NPC 끔 (운영 기본)').map((r, i) => ({ N: r[0], 분류: r[2], 전: ALL.old.rowsC.filter(x => x[1] === 'NPC 끔 (운영 기본)')[i][11], 후: r[11] })) });
