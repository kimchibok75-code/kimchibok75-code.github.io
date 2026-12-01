// 일반 요리 · 특수 미끼/비료: 만드는 비용(MAT_BY 기준가 + 제작비, 그리고 실제 기회비용) vs 쓰면 늘어나는 수입
// 실행: node 01_음식_미끼.mjs [표본수=100000]   (단계마다 · 미끼마다 낚시 N번 · 심기 N번 Monte Carlo)
import { R, MAT_BY, PREP_FISH, PREP_CROP, csv, r0, r2, CAST_H, HARV_H_PLOT, HUNT_GOLD_H } from './lib.mjs';
import { RECIPES, recB } from '../../../assets/js/game-craft.js';
const N = +process.argv[2] || 100000;

// ── 1) 단계별 낚시 · 농사 한 번의 기대 수입 (내 장비 rod=bait=t, hoe=fert=t, 값 배율 = 내 장비 단계)
function fishEV(t, lure) {   // lure: null | 'up' | 'rare'
  let sum = 0, leg = 0, n = 0; const hit = R.fishHit(t);
  for (let i = 0; i < N; i++) {
    const sea = i % 2 === 1, bt = lure === 'up' ? Math.min(9, t + 2) : t, mod = lure === 'rare' ? { rare: 1.25 } : null;
    const f = R.rollFish(t, bt, sea, mod, R.gTier(t, t)); sum += f.price; if (f.grade === 'legend') leg++; n++;
  }
  return { ev: hit * sum / n, leg: hit * leg / n };
}
function cropEV(t, lure) {
  let sum = 0, leg = 0, n = 0;
  for (let i = 0; i < N; i++) { const ft = lure === 'up' ? Math.min(9, t + 2) : t, mod = lure === 'rare' ? { rare: 1.25 } : null; const x = R.rollCrop(t, ft, mod, R.gTier(t, t)); if (!x) continue; sum += x.p; if (R.CROP_BY[x.id].grade === 'legend') leg++; n++; }
  return { ev: sum / n, leg: leg / n };
}
// ── 2) 식재료 한 개의 기회비용 (그 식재료를 얻으려고 손질한 물고기 · 작물을 팔았으면 받았을 골드), 일반 · 희귀만 (전설은 기본 손질 아님)
function ingOpp(t) {
  const acc = {}; const add = (to, sale, n) => { const a = acc[to] ||= [0, 0]; a[0] += sale; a[1] += n; };
  for (let i = 0; i < N / 2; i++) { const f = R.rollFish(t, t, i % 2 === 1, null, R.gTier(t, t)); if (f.grade === 'legend') continue; const P = PREP_FISH[f.id]; add(P.to, f.price, P.n); }
  for (let i = 0; i < N / 2; i++) { const x = R.rollCrop(t, t, null, R.gTier(t, t)); if (!x || R.CROP_BY[x.id].grade === 'legend') continue; const P = PREP_CROP[x.id]; add(P.to, x.p, P.n); }
  const o = {}; for (const [k, [s, n]] of Object.entries(acc)) o[k] = s / n; return o;
}
const REST = RECIPES.filter(r => r.bld === 'restaurant');
const oppCost = (r, opp) => Object.entries(r.in).reduce((a, [id, q]) => a + q * (opp[id] ?? MAT_BY[id]?.v ?? 0), 0) + r.fee;

const fishRows = [], cropRows = [], lureRows = [], ingRows = [], foodRows = [];
const LURE_DEF = { lure_bait: ['fish', 'up'], lure_bait_gold: ['fish', 'rare'], lure_fert: ['crop', 'up'], lure_fert_gold: ['crop', 'rare'] };
for (let t = 0; t <= 9; t++) {
  const F0 = fishEV(t, null), Fu = fishEV(t, 'up'), Fr = fishEV(t, 'rare'), C0 = cropEV(t, null), Cu = cropEV(t, 'up'), Cr = cropEV(t, 'rare'), opp = ingOpp(t);
  const plots = R.farmPlots(t), fishH = F0.ev * CAST_H, farmH = C0.ev * HARV_H_PLOT * plots;
  fishRows.push([t + 1, r0(F0.ev), r0(Fu.ev), r0(Fr.ev), (F0.leg * 100).toFixed(4), (Fu.leg * 100).toFixed(4), r0(fishH)]);
  cropRows.push([t + 1, plots, r0(C0.ev), r0(Cu.ev), r0(Cr.ev), (C0.leg * 100).toFixed(4), (Cu.leg * 100).toFixed(4), r0(farmH)]);
  ingRows.push([t + 1, ...['fish_common', 'fish_rare', 'vegetable', 'fruit', 'grain'].map(k => [MAT_BY[k].v, r0(opp[k] || 0)]).flat()]);
  for (const r of REST.filter(r => r.lure)) {
    const [kind, mode] = LURE_DEF[r.out], uses = R.LURES[r.out].uses, base = kind === 'fish' ? F0 : C0, w = kind === 'fish' ? (mode === 'up' ? Fu : Fr) : (mode === 'up' ? Cu : Cr);
    const gain = (w.ev - base.ev) * uses, cB = recB(r), cO = oppCost(r, opp), usable = !(mode === 'up' && t >= 9);
    lureRows.push([t + 1, R.LURES[r.out].n, uses, cB, r0(cO), usable ? r0(gain) : '효과없음(최고단계)', usable ? r2(gain / cB) : '', usable ? r2(gain / cO) : '', usable ? ((w.leg - base.leg) * uses).toFixed(4) : '']);
  }
  // 일반 요리 (30분). 가치: 해산물 = 물고기 · 작물 값 +4%(10×0.4) × 30분 낚시+농사 / 특선 정식 공격력 +3% · 생선 스튜 사냥 경험치 +5% · 과일 파이 이동 +3% = 사냥 수입 영향 (아래 가정) / 생활 경험치 요리 = 그 활동 30분 × 증가분 = 절약 분
  for (const r of REST.filter(r => !r.lure)) {
    const Fd = R.FOOD_BY[r.out], cB = recB(r), cO = oppCost(r, opp); let val = '', note = '';
    if (Fd.fx === 'life_gold') { const k = Fd.val * R.LIFE_PRICE_K / 100; val = r0(k * (fishH + farmH) * .5); note = `물고기·작물 값 +${Fd.val * R.LIFE_PRICE_K}% × 30분 (낚시 ${CAST_H}번/h + 텃밭 ${HARV_H_PLOT}번/칸/h)`; }
    else if (Fd.fx === 'attack') { const g = HUNT_GOLD_H['Lv170+']; val = r0(g * .5 * (Math.pow(1 + Fd.val / 100, .5) - 1)); note = `Lv170+ 사냥 3,961만/h × 30분 × (1.03^0.5−1) (처치 속도 ∝ 피해^0.5 가정)`; }
    else if (Fd.fx === 'combat_xp') { note = `사냥 경험치 +${Fd.val}% 30분 = 사냥 1.5분어치 경험치 (Lv.200은 0)`; }
    else if (Fd.fx === 'move') { note = '이동 +3% (수입 영향 작음, 계산 안 함)'; }
    else if (Fd.fx === 'craft_speed') { note = '제작 시간 −20% (시간만, 골드 아님)'; }
    else { note = `${Fd.fx} +${Fd.val}% × 30분 = 그 활동 ${Fd.val * .3}분어치 경험치 절약`; }
    foodRows.push([t + 1, Fd.n, Fd.fx, Fd.val, cB, r0(cO), val, val !== '' ? r2(val / cB) : '', val !== '' ? r2(val / cO) : '', note]);
  }
  console.log('단계', t + 1, '완료');
}
csv('01a_낚시_한번_기대수입.csv', ['장비Lv', '기본_기대값', '특수미끼(+2단계)', '반짝특수미끼(희귀×1.25)', '전설확률%_기본', '전설확률%_특수미끼', '시간당_낚시수입(130번)'], fishRows);
csv('01b_심기_한번_기대수입.csv', ['장비Lv', '밭칸', '기본_기대값', '특수비료(+2단계)', '반짝특수비료', '전설확률%_기본', '전설확률%_특수비료', '시간당_농사수입(칸당12번)'], cropRows);
csv('01c_식재료_기회비용.csv', ['장비Lv', '일반생선살_기준가', '일반생선살_기회비용', '희귀생선살_기준가', '희귀생선살_기회비용', '채소_기준가', '채소_기회비용', '과일_기준가', '과일_기회비용', '곡물_기준가', '곡물_기회비용'], ingRows);
csv('01d_특수미끼비료_손익.csv', ['장비Lv', '이름', '횟수', '원가(MAT_BY+제작비)', '기회비용(재료를 팔았으면)', '묶음당_추가수입', '수익배수_원가', '수익배수_기회비용', '묶음당_추가전설수'], lureRows);
csv('01e_일반요리_손익.csv', ['장비Lv', '요리', '효과', '값', '원가', '기회비용', '30분_가치(골드)', '배수_원가', '배수_기회비용', '설명'], foodRows);
