// §4 낚시 · 농사 수익성 (단계 1~10 × 버프 3조건 × 직접/화면 보호기/같이)
// 실행: node a1_낚시농사.mjs [시간 수=10000]  → a1_낚시_단계별.csv · a1_농사_단계별.csv · a1_낚시농사_같이.csv · a1_검증_샘플러.csv
import { R, L, csv, rng, pct, mean, condFx, huntFit } from './lib.mjs';
const H = huntFit(), HOURS = +process.argv[2] || 10000;   // 몬테카를로: 단계 · 조건마다 1만 시간 (1시간에 약 300번 → 약 300만 번 굴림)
const REACT = .7;        // 가정: 결과를 보고 다시 던지기까지 0.7초 (화면 연출 · 손 반응)
const FARM_HANDLE = 3;   // 가정: 농사 한 칸 한 바퀴 = 자라는 시간 + 3초 (누르기 · 다시 심기)
// ── 입질 시간 기대값 (fishWait 그대로 100만 번)
let ws = 0; const WN = 1e6; for (let i = 0; i < WN; i++) ws += R.fishWait(); const EW = ws / WN / 1000;
const CYC = EW + R.FISHING.cooldown / 1000 + REACT, CASTS = 3600 / CYC;   // 화면: 결과가 나온 뒤 3초 쉬고 다시 던짐 (서버 쿨타임 3초는 던진 때부터라 입질 시간에 묻힘)
// ── 빠른 샘플러 (rollFish와 같은 순서: 등급 → 어종(가중치) → 크기 균등 → 값). 검증은 아래에서 진짜 rollFish와 비교
function fishSampler(t, sea) {
  const P = R.fishPool(t, t, sea), tv = R.FISH_TV[R.gTier(t, t)];
  const G = Object.entries(P.grades).map(([g, p]) => { const l = P.lists[g], tot = l.reduce((a, f) => a + f.p, 0); return { g, p, l: l.map(f => ({ f, w: f.p / tot, hi: Math.min(f.max, P.maxLen) })) }; });
  const roll = r => {
    let x = r(), gi = G[G.length - 1]; for (const g of G) { gi = g; if (x < g.p) break; x -= g.p; }
    let q = r(), it = gi.l[gi.l.length - 1]; for (const y of gi.l) { if (q < y.w) { it = y; break; } q -= y.w; }
    const len = Math.round((it.f.min + r() * (it.hi - it.f.min)) * 10) / 10; return { g: gi.g, p: R.fishPrice(it.f, len, tv), id: it.f.id };
  };
  let E = 0; const Eg = { normal: 0, rare: 0, legend: 0 };   // 닫힌 식 기대값 (크기 균등 → 2,000칸 적분)
  for (const g of G) for (const y of g.l) { let s = 0; const K = 2000; for (let k = 0; k < K; k++) { const len = Math.round((y.f.min + (k + .5) / K * (y.hi - y.f.min)) * 10) / 10; s += R.fishPrice(y.f, len, tv); } const v = g.p * y.w * s / K; E += v; Eg[g.g] += v; }
  return { roll, E, Eg, grades: P.grades };
}
function cropSampler(t) {
  const P = R.cropPool(t, t), tv = R.CROP_TV[R.gTier(t, t)];
  const G = Object.entries(P.grades).map(([g, p]) => { const l = P.lists[g], wt = x => (g === 'legend' ? x.w || 1 : 1), tot = l.reduce((a, x) => a + wt(x), 0); return { g, p, l: l.map(x => ({ x, w: wt(x) / tot, hi: Math.min(x.max, P.maxG) })) }; });
  const tri = (lo, hi, u) => { if (hi <= lo) return lo; const c = (lo + hi) / 2; return Math.round(u < .5 ? lo + Math.sqrt(u * (hi - lo) * (c - lo)) : hi - Math.sqrt((1 - u) * (hi - lo) * (hi - c))); };
  const roll = r => {
    let q0 = r(), gi = G[G.length - 1]; for (const g of G) { gi = g; if (q0 < g.p) break; q0 -= g.p; }
    let q = r(), it = gi.l[gi.l.length - 1]; for (const y of gi.l) { if (q < y.w) { it = y; break; } q -= y.w; }
    return { g: gi.g, p: R.cropPrice(it.x, tri(it.x.min, it.hi, r()), tv), id: it.x.id };
  };
  let E = 0; const Eg = { normal: 0, rare: 0, legend: 0 };
  for (const g of G) for (const y of g.l) { let s = 0; const K = 4000; for (let k = 0; k < K; k++) s += R.cropPrice(y.x, tri(y.x.min, y.hi, (k + .5) / K), tv); const v = g.p * y.w * s / K; E += v; Eg[g.g] += v; }
  return { roll, E, Eg, grades: P.grades, grow: Math.max(1, Math.ceil(180 * (1 - R.HOES[t][3]))), plots: R.farmPlots(t) };
}
// ── 검증: 빠른 샘플러 평균 = 진짜 rollFish / rollCrop 평균 (20만 번씩)
const ver = [['종류', '단계', '진짜 함수 평균', '샘플러 평균', '닫힌 식', '샘플러/닫힌 식 차이 %', '진짜/닫힌 식 차이 %']];
for (const t of [0, 5, 9]) {
  const S = fishSampler(t, true), r = rng(t + 1); let a = 0, b = 0; const N = 2e5; for (let i = 0; i < N; i++) { a += R.rollFish(t, t, true).price; b += S.roll(r).p; }
  ver.push(['낚시(바다)', t + 1, a / N, b / N, S.E, (b / N / S.E - 1) * 100, (a / N / S.E - 1) * 100]);
  const C = cropSampler(t), r2 = rng(t + 9); a = 0; b = 0; for (let i = 0; i < N; i++) { a += R.rollCrop(t, t).p; b += C.roll(r2).p; }
  ver.push(['농사', t + 1, a / N, b / N, C.E, (b / N / C.E - 1) * 100, (a / N / C.E - 1) * 100]);
}
csv('a1_검증_샘플러.csv', ver);
const CONDS = ['none', 'typical', 'max'], CN = { none: '효과 없음', typical: '보통', max: '최대' };
// ── 낚시 1시간 몬테카를로 (입질 시간도 매번 굴림 → 시간당 던지기 수도 흔들림). 서버 fishOnce: 값 × (1 + (fishP + fishC + 운 값)/100), 대박이면 한 마리 더
function fishHour(Ss, cf, r, hit) {
  let t = 0, g = 0, n = 0, rare = 0, leg = 0, caught = 0, i = 0; const m = 1 + (cf.fishPct + cf.lukV) / 100;
  for (;;) {
    t += R.fishWait() / 1000 + R.FISHING.cooldown / 1000 + REACT; if (t > 3600) break; n++; const S = Ss[i++ & 1];   // 강 · 바다 번갈아 (가정 50:50)
    if (r() >= hit) continue; caught++; const f = S.roll(r), v = Math.min(R.FISH_PRICE_MAX, Math.round(f.p * m)), k = r() * 100 < cf.lucky ? 2 : 1;
    g += v * k; if (f.g === 'rare') rare += k; if (f.g === 'legend') leg += k;
  }
  return { g, n, rare, leg, caught };
}
const fishRows = [['단계(Lv)', '필요 캐릭터 Lv', '필요 낚시 Lv', '조건', '시간당 던지기', '낚을 확률', '한 마리 기대 값(효과 전)', '시간당 골드 기대(닫힌 식)', 'MC 평균', 'MC 중앙', 'MC p10', 'MC p90', 'MC p99', '시간당 희귀', '시간당 전설', '값 중 전설 몫 %', '진주 개수/h', '진주 기준 가치/h', '기본 생활 경험치/h(상한 전)', '상한 뒤 기본 경험치/h', '올리는 값(낚싯대+미끼)', '앞 단계보다 늘어난 골드/h', '회수 시간(h)', '같은 레벨 사냥 골드/h(실측)', '사냥 대비 %', 'Lv.200 사냥 대비 %']];
const FISHG = {}, PEARL_V = L.MAT_BY.pearl?.v || 0, H200 = H.f(200);
for (const cond of CONDS) {
  let prev = null;
  for (let t = 0; t < 10; t++) {
    const lv = R.GEAR_LV[t], cf = condFx(cond, Math.max(lv, 1), 'fish'), Ss = [fishSampler(t, false), fishSampler(t, true)], hit = R.fishHit(t, { fishZ: cf.fishZ });
    const Eraw = (Ss[0].E + Ss[1].E) / 2, closed = CASTS * hit * Eraw * (1 + (cf.fishPct + cf.lukV) / 100) * (1 + cf.lucky / 100);
    const r = rng(1000 + t * 7 + CONDS.indexOf(cond)), hs = []; let rs = 0, ls = 0, caught = 0;
    for (let h = 0; h < HOURS; h++) { const o = fishHour(Ss, cf, r, hit); hs.push(o.g); rs += o.rare; ls += o.leg; caught += o.caught; }
    const mc = mean(hs), legShare = ((Ss[0].Eg.legend + Ss[1].Eg.legend) / 2) / Eraw * 100, base = caught / HOURS * R.LIFE_XP_EACH.fish;
    const cost = t ? R.GEAR_GOLD.rod[t] + R.GEAR_GOLD.bait[t] : 0, gain = prev == null ? null : mc - prev, hunt = H.f(lv);
    FISHG[cond + t] = { mc, hit, Eraw, cf };
    fishRows.push([t + 1, lv, R.GEAR_LLV[t], CN[cond], Math.round(CASTS), hit, Math.round(Eraw), Math.round(closed), Math.round(mc), Math.round(pct(hs, .5)), Math.round(pct(hs, .1)), Math.round(pct(hs, .9)), Math.round(pct(hs, .99)), rs / HOURS, ls / HOURS, legShare, caught / HOURS * .03, Math.round(caught / HOURS * .03 * PEARL_V), base, Math.min(120, base), cost, gain == null ? '' : Math.round(gain), gain > 0 ? Math.round(cost / gain * 10) / 10 : '', Math.round(hunt), mc / hunt * 100, mc / H200 * 100]);
    prev = mc;
  }
}
csv('a1_낚시_단계별.csv', fishRows);
// ── 농사 (직접: 모든 칸을 다 자라자마자 수확 · 다시 심음). 서버 harvest: 값 × (1 + (farmP + 운 값)/100) — farmC는 안 씀, 대박이면 하나 더
function farmHour(C, cf, r, perPlot) {
  let g = 0, rare = 0, leg = 0; const x0 = perPlot * C.plots, N = Math.floor(x0) + (r() < x0 % 1 ? 1 : 0), m = 1 + (cf.farmPct + cf.lukV) / 100;
  for (let i = 0; i < N; i++) { const x = C.roll(r), v = Math.min(R.FARM.priceMax, Math.round(x.p * m)), k = r() * 100 < cf.lucky ? 2 : 1; g += v * k; if (x.g === 'rare') rare += k; if (x.g === 'legend') leg += k; }
  return { g, rare, leg };
}
const farmRows = [['단계(Lv)', '필요 캐릭터 Lv', '필요 농사 Lv', '조건', '밭 칸', '자라는 시간(초)', '시간당 수확(직접)', '한 포기 기대 값(효과 전)', '시간당 골드 기대(닫힌 식)', 'MC 평균', 'MC 중앙', 'MC p10', 'MC p90', 'MC p99', '시간당 희귀', '시간당 전설', '값 중 전설 몫 %', '섬유/h', '기본 생활 경험치/h(상한 전)', '상한 뒤', '올리는 값(호미+비료)', '앞 단계보다 늘어난 골드/h', '회수 시간(h)', '같은 레벨 사냥 골드/h', '사냥 대비 %', 'Lv.200 사냥 대비 %', '화면 보호기 농사 골드/h (칸당 12번)']];
const FARMG = {};
for (const cond of CONDS) {
  let prev = null;
  for (let t = 0; t < 10; t++) {
    const lv = R.GEAR_LV[t], cf = condFx(cond, Math.max(lv, 1), 'farm'), C = cropSampler(t), perPlot = 3600 / (C.grow + FARM_HANDLE), hv = perPlot * C.plots;
    const closed = hv * C.E * (1 + (cf.farmPct + cf.lukV) / 100) * (1 + cf.lucky / 100);
    const r = rng(5000 + t * 7 + CONDS.indexOf(cond)), hs = []; let rs = 0, ls = 0;
    const NH = Math.max(HOURS, Math.ceil(3e6 / hv));   // 굴림 300만 번 이상
    for (let h = 0; h < NH; h++) { const o = farmHour(C, cf, r, perPlot); hs.push(o.g); rs += o.rare; ls += o.leg; }
    const mc = mean(hs), cost = t ? R.GEAR_GOLD.hoe[t] + R.GEAR_GOLD.fert[t] : 0, gain = prev == null ? null : mc - prev, hunt = H.f(lv);
    const sv = 12 * C.plots * C.E * (1 + cf.farmPct / 100);   // 보호기: farmP만 (운 값 · 대박 없음 — 서버 saverLife 그대로)
    FARMG[cond + t] = { mc, hv, sv, C };
    farmRows.push([t + 1, lv, R.GEAR_LLV[t], CN[cond], C.plots, C.grow, Math.round(hv), Math.round(C.E), Math.round(closed), Math.round(mc), Math.round(pct(hs, .5)), Math.round(pct(hs, .1)), Math.round(pct(hs, .9)), Math.round(pct(hs, .99)), rs / NH, ls / NH, C.Eg.legend / C.E * 100, hv * .05, hv * R.LIFE_XP_EACH.farm, Math.min(120, hv * R.LIFE_XP_EACH.farm), cost, gain == null ? '' : Math.round(gain), gain > 0 ? Math.round(cost / gain * 10) / 10 : '', Math.round(hunt), mc / hunt * 100, mc / H200 * 100, Math.round(sv)]);
    prev = mc;
  }
}
csv('a1_농사_단계별.csv', farmRows);
// ── 같이 하기 · 화면 보호기 · 자리 비움 (기대값)
//  같이(직접): 강가에서 낚시하다가 한 바퀴(자라는 시간 + 45초)마다 밭으로 가서 칸을 모두 수확 · 심음 (걷기 30초 + 칸마다 2초 = 낚시 못 하는 시간)
//  화면 보호기: 체크 낚시 + 농사 → 낚시 200번/h(걷는 일이 낚시 하나라 몫 1) + 칸마다 12번/h. 낚시 값 = fishP + fishC (운 값 · 대박 없음), 작물 = farmP만
//  자리 비움(게임 끔): 생활 수입 0 (offlineAway는 사냥 50%만 줌)
const comb = [['단계', '조건', '직접 낚시만 골드/h', '직접 농사만 골드/h', '같이(직접) 골드/h', '같이 = 같은 레벨 사냥 대비 %', '같이 = Lv.200 사냥 대비 %', '화면 보호기(낚시+농사) 골드/h', '보호기 = 직접 같이 대비 %', '자리 비움 생활 골드/h', '같이 할 때 기본 경험치/h 낚시 · 농사(상한 전)']];
const COMB = {};
for (const cond of CONDS) for (let t = 0; t < 10; t++) {
  const F = FISHG[cond + t], P = FARMG[cond + t], C = P.C, round = C.grow + 45, lost = 30 + 2 * C.plots, fishShare = Math.max(0, 1 - lost / round);
  const farmH = C.plots * 3600 / round, both = F.mc * fishShare + P.mc * farmH / P.hv, lv = R.GEAR_LV[t];
  const svFish = 200 * Math.min(.99, F.hit) * F.Eraw * (1 + F.cf.fishPct / 100), sv = svFish + P.sv;
  COMB[cond + t] = { both, sv };
  comb.push([t + 1, CN[cond], Math.round(F.mc), Math.round(P.mc), Math.round(both), both / H.f(lv) * 100, both / H200 * 100, Math.round(sv), sv / both * 100, 0, `${Math.round(CASTS * fishShare * F.hit * .5)} · ${Math.round(farmH * .55)}`]);
}
csv('a1_낚시농사_같이.csv', comb);
console.log('입질 기대 %s초 · 한 번 %s초 · 시간당 던지기 %s · Lv.200 사냥 %s만', EW.toFixed(2), CYC.toFixed(2), CASTS.toFixed(0), Math.round(H200 / 1e4));
for (const c of CONDS) console.log(c, 'fish', [0, 4, 7, 8, 9].map(t => Math.round(FISHG[c + t].mc / 1e4) + '만').join(' '), '| farm', [0, 4, 7, 8, 9].map(t => Math.round(FARMG[c + t].mc / 1e4) + '만').join(' '), '| both', [7, 8, 9].map(t => Math.round(COMB[c + t].both / 1e4) + '만').join(' '));
