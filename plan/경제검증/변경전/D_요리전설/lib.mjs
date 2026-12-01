// 공용 도우미 (D_요리전설 검증, 읽기 전용 · 게임 파일은 import만 하고 고치지 않음)
import fs from 'node:fs';
import * as R from '../../../assets/js/game-rules.js';
import * as LG from '../../../assets/js/game-legend.js';
import { MAT_BY } from '../../../assets/js/game-life.js';
import { PREP_FISH, PREP_CROP } from '../../../assets/js/game-life.js';
export { R, LG, MAT_BY, PREP_FISH, PREP_CROP };

export const OUT = new URL('./', import.meta.url);
// UTF-8 BOM CSV
export function csv(name, head, rows) {
  const esc = v => { const s = typeof v === 'number' ? (Number.isInteger(v) ? String(v) : String(Math.round(v * 1e6) / 1e6)) : String(v ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  fs.writeFileSync(new URL(name, OUT), '﻿' + [head, ...rows].map(r => r.map(esc).join(',')).join('\n') + '\n');
  console.log('저장', name, rows.length + '줄');
}
export const quant = (arr, q) => { const a = Float64Array.from(arr).sort(); if (!a.length) return 0; const i = (a.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i); return a[lo] + (a[hi] - a[lo]) * (i - lo); };
export const mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
export const r0 = x => Math.round(x), r2 = x => Math.round(x * 100) / 100, r4 = x => Math.round(x * 1e4) / 1e4;

// ── 전설 재료 실제 값 표본 (게임 함수 그대로: 길이 균등 [min, min(max, 낚싯대 최대)], 무게 삼각분포 [min, min(max, 호미 최대)])
//    전설 값은 장비 단계 배율(FISH_TV/CROP_TV)을 안 받지만 낚싯대 · 호미의 최대 크기 상한을 받음. fishP · farmP 효과(fm)는 1로 둠
export const LF_IDS = LG.LD_IDS.filter(k => k[0] === 'f'), LC_IDS = LG.LD_IDS.filter(k => k[0] === 'c');
export function legendFishPrice(id, rod) { const f = R.FISH_BY[id], hi = Math.min(f.max, R.RODS[rod][1]); if (hi < f.min || rod + 1 < f.rod) return null; const len = Math.round((f.min + Math.random() * (hi - f.min)) * 10) / 10; return R.fishPrice(f, len, 1); }
const triG = (lo, hi) => { if (hi <= lo) return lo; const u = Math.random(), c = (lo + hi) / 2; return Math.round(u < .5 ? lo + Math.sqrt(u * (hi - lo) * (c - lo)) : hi - Math.sqrt((1 - u) * (hi - lo) * (hi - c))); };
export function legendCropPrice(id, hoe) { const x = R.CROP_BY[id], H = R.HOES[hoe]; if (hoe + 1 < x.hoe || x.min > H[1]) return null; const g = triG(x.min, Math.min(x.max, H[1])); return R.cropPrice(x, g, 1); }
// 전설 등급 안에서 어종 비율 (게임 rollFish/rollCrop 가중치). 물고기는 강 · 바다를 반반 던진다고 봄
export function legendFishMix(rod, bait) {
  const out = {}; for (const sea of [false, true]) { const P = R.fishPool(rod, bait, sea); const L = P.lists.legend; if (!L) continue; const tot = L.reduce((a, f) => a + f.p, 0); for (const f of L) out[f.id] = (out[f.id] || 0) + .5 * f.p / tot; }
  const s = Object.values(out).reduce((a, b) => a + b, 0); for (const k in out) out[k] /= s || 1; return out;
}
export function legendCropMix(hoe, fert) { const P = R.cropPool(hoe, fert); const L = P.lists.legend; if (!L) return {}; const tot = L.reduce((a, x) => a + (x.w || 1), 0); return Object.fromEntries(L.map(x => [x.id, (x.w || 1) / tot])); }
// 한 번 던질 때 / 심을 때 전설이 나올 확률 (물고기는 낚을 확률까지)
export const legendFishPerCast = (rod, bait) => { let p = 0; for (const sea of [false, true]) p += .5 * (R.fishPool(rod, bait, sea).grades.legend || 0); return p * R.fishHit(rod); };
export const legendCropPerPlant = (hoe, fert) => R.cropPool(hoe, fert).grades.legend || 0;
export const pick = mix => { let r = Math.random(); const e = Object.entries(mix); for (const [k, p] of e) { if (r < p) return k; r -= p; } return e[e.length - 1][0]; };
// 활동 속도 (게임 코드 자체 가정): 화면 보호기 SAVER.life = 1시간 낚시 130번 · 텃밭 칸마다 12번 수확
export const CAST_H = R.SAVER.life.casts, HARV_H_PLOT = R.SAVER.life.harvest;
// 운영 실측 (plan/경제검증/E_운영현황, 2026-11-30): 레벨별 사냥 시간당 골드 중앙값 (버프 포함) · 활성 유저 하루 사냥 6.2시간
export const HUNT_GOLD_H = { 'Lv100-129': 390e4, 'Lv130-149': 860e4, 'Lv150-169': 1695e4, 'Lv170+': 3961e4 }, HUNT_H_DAY = 6.2;
