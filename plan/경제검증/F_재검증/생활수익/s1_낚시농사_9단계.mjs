// §6-1 낚시 · 농사 9단계 값 배율 (FISH_TV[8] 38.5 → 52, CROP_TV[8] 37.2 → 50) 변경 전/후
// 실행 (프로젝트 루트에서): node "plan/경제검증/F_재검증/생활수익/s1_낚시농사_9단계.mjs"
// → s1_단계별_전후.csv (8 · 9 · 10단계 × 조건 3 × 전/후) · s1_단계증가분.csv · s1_몬테카를로_확인.csv
import { R, condFx, csv, fishGrades, cropGrades, withTV, CASTS, EW, growSec, FARM_HANDLE, H, H200, rng, pct, mean, seeded, r0, r1 } from './fl.mjs';
const CONDS = ['none', 'typical', 'max'], CN = { none: '효과 없음', typical: '보통', max: '최대' };
const TIERS = [7, 8, 9];   // 화면 단계 8 · 9 · 10
// 한 단계 · 한 조건의 시간당 수입 (닫힌 식 = A_생활수익성 a1과 같은 식)
function calc(t, cond) {
  const lv = R.GEAR_LV[t], cfF = condFx(cond, lv, 'fish'), cfC = condFx(cond, lv, 'farm');
  const F = [fishGrades(t, t, false), fishGrades(t, t, true)], Eraw = (F[0].ev + F[1].ev) / 2, hit = R.fishHit(t, { fishZ: cfF.fishZ });
  const fish = CASTS * hit * Eraw * (1 + (cfF.fishPct + cfF.lukV) / 100) * (1 + cfF.lucky / 100);
  const C = cropGrades(t, t), grow = growSec(t), plots = R.farmPlots(t), hv = 3600 / (grow + FARM_HANDLE) * plots;
  const farm = hv * C.ev * (1 + (cfC.farmPct + cfC.lukV) / 100) * (1 + cfC.lucky / 100);
  const round = grow + 45, lost = 30 + 2 * plots, share = Math.max(0, 1 - lost / round), both = fish * share + farm * (plots * 3600 / round) / hv;
  const sv = 200 * Math.min(.99, hit) * Eraw * (1 + cfF.fishPct / 100) + 12 * plots * C.ev * (1 + cfC.farmPct / 100);   // 화면 보호기 (낚시 + 농사 체크)
  const legF = ((F[0].E.legend?.p || 0) * (F[0].E.legend?.ev || 0) + (F[1].E.legend?.p || 0) * (F[1].E.legend?.ev || 0)) / 2 / Eraw * 100, legC = (C.E.legend?.p || 0) * (C.E.legend?.ev || 0) / C.ev * 100;
  return { lv, fish, farm, both, sv, legF, legC, oneFish: Eraw, oneCrop: C.ev };
}
const res = {};
for (const w of ['before', 'after']) withTV(w, () => { for (const c of CONDS) for (const t of TIERS) res[w + c + t] = calc(t, c); });
const rows = [['단계', '필요 캐릭터 Lv', '조건', '전/후', '9단계 값 배율(낚시 · 농사)', '물고기 한 마리 기대(효과 전)', '작물 한 포기 기대(효과 전)', '낚시만 골드/h', '농사만 골드/h', '낚시+농사 같이 골드/h', '화면 보호기 골드/h', '같은 레벨 사냥 골드/h(운영 실측)', '낚시만 / 사냥 %', '농사만 / 사냥 %', '같이 / 사냥 %', '같이 / Lv.200 사냥 %', '낚시 값 중 전설 몫 %', '농사 값 중 전설 몫 %']];
for (const c of CONDS) for (const t of TIERS) for (const w of ['before', 'after']) {
  const x = res[w + c + t], hunt = H.f(x.lv);
  rows.push([t + 1, x.lv, CN[c], w === 'before' ? '변경 전' : '변경 후', w === 'before' ? '38.5 · 37.2' : `${R.FISH_TV[8]} · ${R.CROP_TV[8]}`, r0(x.oneFish), r0(x.oneCrop), r0(x.fish), r0(x.farm), r0(x.both), r0(x.sv), r0(hunt), r1(x.fish / hunt * 100), r1(x.farm / hunt * 100), r1(x.both / hunt * 100), r1(x.both / H200 * 100), r1(x.legF), r1(x.legC)]);
}
csv('s1_단계별_전후.csv', rows);
// 단계 올릴 때 늘어나는 몫 + 회수 시간 (그 분야 장비 두 개 값)
const inc = [['조건', '전/후', '분야', '올라가는 단계', '앞 단계 골드/h', '이 단계 골드/h', '늘어난 골드/h', '배수', '올리는 값(장비 두 개)', '회수 시간(h)']];
for (const c of CONDS) for (const w of ['before', 'after']) for (const [k, n, cost] of [['fish', '낚시', t => R.GEAR_GOLD.rod[t] + R.GEAR_GOLD.bait[t]], ['farm', '농사', t => R.GEAR_GOLD.hoe?.[t] ?? null]]) {
  for (let i = 1; i < TIERS.length; i++) {
    const a = res[w + c + TIERS[i - 1]][k], b = res[w + c + TIERS[i]][k], t = TIERS[i];
    const cc = k === 'fish' ? cost(t) : (R.GEAR_GOLD.hoe ? R.GEAR_GOLD.hoe[t] + R.GEAR_GOLD.fert[t] : null);
    inc.push([CN[c], w === 'before' ? '변경 전' : '변경 후', n, `${t} → ${t + 1}`, r0(a), r0(b), r0(b - a), r1(b / a * 100) / 100, cc ?? '', cc ? r1(cc / (b - a)) : '']);
  }
}
csv('s1_단계증가분.csv', inc);
// 몬테카를로 확인 (보통 조건 9단계, 진짜 rollFish · rollCrop로 1시간 3,000번, 씨앗 고정) — 닫힌 식과 맞는지 + 중앙값
const mc = [['분야', '전/후', '닫힌 식 평균', 'MC 평균', 'MC 중앙', 'MC p10', 'MC p90', '평균 차이 %']];
for (const w of ['before', 'after']) withTV(w, () => seeded(w === 'before' ? 91 : 92, () => {
  const t = 8, cf = condFx('typical', R.GEAR_LV[t], 'fish'), hit = R.fishHit(t, { fishZ: cf.fishZ }), m = 1 + (cf.fishPct + cf.lukV) / 100, n = Math.round(CASTS);
  const hs = []; for (let h = 0; h < 3000; h++) { let g = 0; for (let i = 0; i < n; i++) { if (Math.random() >= hit) continue; const f = R.rollFish(t, t, i & 1 ? true : false, null, t); g += Math.min(R.FISH_PRICE_MAX, Math.round(f.price * m)) * (Math.random() * 100 < cf.lucky ? 2 : 1); } hs.push(g); }
  const cl = res[w + 'typical' + t].fish; mc.push(['낚시', w === 'before' ? '변경 전' : '변경 후', r0(cl), r0(mean(hs)), r0(pct(hs, .5)), r0(pct(hs, .1)), r0(pct(hs, .9)), r1((mean(hs) / cl - 1) * 100)]);
  const cc = condFx('typical', R.GEAR_LV[t], 'farm'), mm = 1 + (cc.farmPct + cc.lukV) / 100, hv = 3600 / (growSec(t) + FARM_HANDLE) * R.farmPlots(t), hs2 = [];
  for (let h = 0; h < 3000; h++) { let g = 0; const N = Math.floor(hv) + (Math.random() < hv % 1 ? 1 : 0); for (let i = 0; i < N; i++) { const x = R.rollCrop(t, t, null, t); g += Math.min(R.FARM.priceMax, Math.round(x.p * mm)) * (Math.random() * 100 < cc.lucky ? 2 : 1); } hs2.push(g); }
  const c2 = res[w + 'typical' + t].farm; mc.push(['농사', w === 'before' ? '변경 전' : '변경 후', r0(c2), r0(mean(hs2)), r0(pct(hs2, .5)), r0(pct(hs2, .1)), r0(pct(hs2, .9)), r1((mean(hs2) / c2 - 1) * 100)]);
}));
csv('s1_몬테카를로_확인.csv', mc);
console.log('입질 기대 %s초 · 시간당 던지기 %s · Lv.140 사냥 %s만 · Lv.165 %s만 · Lv.200 %s만', EW.toFixed(2), CASTS.toFixed(0), r0(H.f(140) / 1e4), r0(H.f(165) / 1e4), r0(H200 / 1e4));
for (const c of CONDS) console.log(CN[c], TIERS.map(t => `T${t + 1} 같이 ${r0(res['before' + c + t].both / 1e4)}→${r0(res['after' + c + t].both / 1e4)}만 (${r0(res['before' + c + t].both / H.f(R.GEAR_LV[t]) * 100)}→${r0(res['after' + c + t].both / H.f(R.GEAR_LV[t]) * 100)}%)`).join(' | '));
