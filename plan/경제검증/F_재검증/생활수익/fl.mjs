// F 재검증 · 생활 수익 공용 도우미 (게임 파일은 import만, 고치지 않음)
// A_생활수익성/lib.mjs의 버프 조건 · 운영 사냥 맞춤을 그대로 다시 씀. CSV는 이 폴더에 씀 (A 폴더 CSV는 건드리지 않음)
import fs from 'node:fs';
import * as CR from '../../../../assets/js/game-craft.js';   // 가공품 기준가를 다시 계산하게 먼저 불러옴
import { R, L, condFx, huntFit, rng, pct, mean } from '../../A_생활수익성/lib.mjs';
export { R, L, CR, condFx, huntFit, rng, pct, mean };
export const OUT = new URL('./', import.meta.url);
export function csv(name, rows) {
  const esc = v => { const s = v == null ? '' : typeof v === 'number' ? (Number.isInteger(v) ? String(v) : String(Math.round(v * 1000) / 1000)) : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  fs.writeFileSync(new URL(name, OUT), '﻿' + rows.map(r => r.map(esc).join(',')).join('\r\n') + '\r\n');
  console.log('저장', name, rows.length - 1, '줄');
}
export const 만 = n => Math.round(n / 1e4 * 10) / 10;
export const r0 = Math.round, r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;
// 결정적으로 돌리기: Math.random을 고정 씨앗 난수로 잠깐 바꿈 (게임 함수 안의 Math.random도 같은 씨앗)
export function seeded(seed, fn) { const o = Math.random; Math.random = rng(seed); try { return fn(); } finally { Math.random = o; } }
// 변경 전 / 후 값 배율 (지시서 32 §6: 9단계만 바뀜)
export const TV_BEFORE = { fish: 38.5, crop: 37.2 }, TV_AFTER = { fish: R.FISH_TV[8], crop: R.CROP_TV[8] };
export function withTV(which, fn) {   // which = 'before' | 'after'
  const f0 = R.FISH_TV[8], c0 = R.CROP_TV[8], T = which === 'before' ? TV_BEFORE : TV_AFTER;
  R.FISH_TV[8] = T.fish; R.CROP_TV[8] = T.crop; try { return fn(); } finally { R.FISH_TV[8] = f0; R.CROP_TV[8] = c0; }
}
// ── 낚시 · 농사 등급별 기대값 (닫힌 식: 크기 균등 / 무게 삼각분포를 칸으로 적분). mod = 특수 미끼 · 비료 희귀 배율 {rare}
export function fishGrades(rod, bait, sea, tvTier, mod = null) {
  const P = R.fishPool(rod, bait, sea, mod), tv = R.FISH_TV[tvTier ?? R.gTier(rod, bait)], E = {}, perFish = [];
  for (const [g, p] of Object.entries(P.grades)) {
    const l = P.lists[g] || [], tot = l.reduce((a, f) => a + f.p, 0); let eg = 0;
    for (const f of l) { const hi = Math.min(f.max, P.maxLen), K = 400; let s = 0; for (let k = 0; k < K; k++) { const len = Math.round((f.min + (k + .5) / K * (hi - f.min)) * 10) / 10; s += R.fishPrice(f, len, tv); } const ef = s / K, w = f.p / tot; eg += w * ef; perFish.push({ id: f.id, g, prob: p * w, ev: ef }); }
    E[g] = { p, ev: eg };
  }
  return { E, ev: Object.values(E).reduce((a, x) => a + x.p * x.ev, 0), perFish, grades: P.grades };
}
const tri = (lo, hi, u) => { if (hi <= lo) return lo; const c = (lo + hi) / 2; return Math.round(u < .5 ? lo + Math.sqrt(u * (hi - lo) * (c - lo)) : hi - Math.sqrt((1 - u) * (hi - lo) * (hi - c))); };
export function cropGrades(hoe, fert, tvTier, mod = null) {
  const P = R.cropPool(hoe, fert, mod), tv = R.CROP_TV[tvTier ?? R.gTier(hoe, fert)], E = {}, perCrop = [];
  for (const [g, p] of Object.entries(P.grades)) {
    const l = P.lists[g] || [], wt = x => (g === 'legend' ? x.w || 1 : 1), tot = l.reduce((a, x) => a + wt(x), 0); let eg = 0;
    for (const x of l) { const hi = Math.min(x.max, P.maxG), K = 800; let s = 0; for (let k = 0; k < K; k++) s += R.cropPrice(x, tri(x.min, hi, (k + .5) / K), tv); const ex = s / K, w = wt(x) / tot; eg += w * ex; perCrop.push({ id: x.id, g, prob: p * w, ev: ex }); }
    E[g] = { p, ev: eg };
  }
  return { E, ev: Object.values(E).reduce((a, x) => a + x.p * x.ev, 0), perCrop, grades: P.grades };
}
// ── 사람 행동 가정 (A_생활수익성과 같음): 결과 뒤 3초 쉬기 + 반응 0.7초, 농사 한 칸 = 자라는 시간 + 3초
export const REACT = .7, FARM_HANDLE = 3;
export const EW = seeded(777, () => { let s = 0; const N = 4e5; for (let i = 0; i < N; i++) s += R.fishWait(); return s / N / 1000; });
export const CASTS = 3600 / (EW + R.FISHING.cooldown / 1000 + REACT);
export const growSec = t => Math.max(1, Math.ceil(180 * (1 - R.HOES[t][3])));
export const H = huntFit(), H200 = H.f(200);
