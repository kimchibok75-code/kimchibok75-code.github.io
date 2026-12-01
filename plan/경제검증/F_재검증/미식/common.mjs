// F_재검증/미식 공용 도우미 (지시서 32 §5). 게임 파일은 import만 하고 고치지 않음.
// LD_FX.sMode · LD_FX.soft는 스크립트 안에서만 바꿔 씀 (파일 기본값 'cur' · null 그대로)
import fs from 'node:fs';
// ── 고정 씨앗: Math.random 자체를 바꿔서 게임 함수(legendFishPrice · ldRoll 등)도 같은 결과가 나오게
export function seed(n) { let a = n >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
seed(32032);
import * as D from '../../D_요리전설/lib.mjs';
export const { R, LG, LF_IDS, LC_IDS, legendFishPrice, legendCropPrice, legendFishMix, legendCropMix, legendFishPerCast, legendCropPerPlant, pick, CAST_H, HARV_H_PLOT, HUNT_GOLD_H, HUNT_H_DAY, quant, mean } = D;
import { CRAFT_LV, LD_SEC, REC_BY } from '../../../../assets/js/game-craft.js';
export { CRAFT_LV, LD_SEC, REC_BY };
export const OUT = new URL('./', import.meta.url);
export function csv(name, head, rows) {
  const esc = v => { const s = typeof v === 'number' ? (Number.isInteger(v) ? String(v) : String(Math.round(v * 1e6) / 1e6)) : String(v ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  fs.writeFileSync(new URL(name, OUT), '﻿' + [head, ...rows].map(r => r.map(esc).join(',')).join('\n') + '\n');
  console.log('저장', name, rows.length + '줄');
}
export const json = (name, o) => fs.writeFileSync(new URL(name, OUT), JSON.stringify(o, null, 1));
export const readJson = name => JSON.parse(fs.readFileSync(new URL(name, OUT), 'utf8'));
export const r0 = x => Math.round(x), r2 = x => Math.round(x * 100) / 100, r3 = x => Math.round(x * 1000) / 1000, r4 = x => Math.round(x * 1e4) / 1e4;
export const K = LG.GM_KEYS, G = LG.GOURMET, NK = K.length;
// 단위 (game-rules FX_N 기준): crit = %p, lucky = 확률에 바로 더하는 %(사실상 %p), 나머지 = %
export const UNIT = k => (k === 'crit' || k === 'lucky' ? '%p' : '%');
export const KN = k => R.FX_N?.[k]?.[0] || ({ bossP: '보스 피해', fishP: '물고기 값', farmP: '작물 값' })[k] || k;
// 모드 바꾸기 (시험 전용 플래그)
export const MODES = ['cur', 'lin'];
export const SOFTS = { A: null, B5: LG.GM_SOFT.B5, B10: LG.GM_SOFT.B10 };
export function setMode(sMode, soft = null) { LG.LD_FX.sMode = sMode; LG.LD_FX.soft = soft; }
// 요리 점수: 숨겨진 레시피가 아니면 × LD_MEH_K (craft.js ldFinish와 같음, 3자리 반올림)
export const dishS = (key, pf, pc) => { const s0 = LG.ldScore(pf, pc); return LG.ldHidden(key) ? s0 : Math.round(s0 * LG.LD_MEH_K * 1000) / 1000; };
// 효과 하나가 골라졌을 때 그 값의 기대값 (반올림 무시한 해석값) — 모드마다
export const Eq = s => (1 + 3 * s) / (2 + 3 * s);
export const statVal = (k, s, mode) => mode === 'lin' ? (G[k].lo + G[k].hi) / 2 * (.5 + 1.5 * s) : G[k].lo + (G[k].hi - G[k].lo) * Eq(s);
export const statMax = (k, s, mode) => mode === 'lin' ? G[k].hi * (.5 + 1.5 * s) : G[k].hi;
export const FEE = REC_BY.make_ldish?.fee || 0;
// 똑똑한 짝: 물고기 하나에 작물 후보 KCROP개 중 점수 가장 높은 것 (D_요리전설 03과 같은 가정)
export function oneDish(T, FM, CM, smart = true, KCROP = 5) {
  const f = pick(FM), pf = legendFishPrice(f, T); let best = null;
  for (let j = 0; j < (smart ? KCROP : 1); j++) { const c = pick(CM), pc = legendCropPrice(c, T), key = LG.ldKey(f, c), s = dishS(key, pf, pc); if (!best || s > best.s) best = { s, cost: pf + pc + FEE, hid: LG.ldHidden(key), key }; }
  return best;
}
// 대표 캐릭터 Lv.200 (D 03과 같은 방법): 포인트 모두 주 능력치, 6칸 9단계 신화 +25
export const BASE = { 낮음: { atkP: 100, goldP: 50, crit: 15, bossP: 30, hpP: 30, defP: 20 }, 높음: { atkP: 300, goldP: 150, crit: 30, bossP: 80, hpP: 60, defP: 40 } };
export function mk(cls, lv = 200) {
  const c = R.newCharacter(); c.lv = lv; c.cls = cls; const main = cls === 'sword' ? 'str' : cls === 'bow' ? 'dex' : 'int'; c[main] += R.totalPoints(lv);
  for (const s of ['sword', 'bow', 'staff', 'hat', 'armor', 'shoes']) c.equip[s] = R.makeItem(s, 9, 'myth'); c.enh = Object.fromEntries(['sword', 'bow', 'staff', 'hat', 'armor', 'shoes'].map(s => [s, 25])); return c;
}
export const addFx = (a, b) => { const o = { ...a }; for (const k in b) o[k] = (o[k] || 0) + b[k]; return o; };
export const applySoft = (raw, soft) => Object.fromEntries(K.map(k => [k, LG.gmApply(k, raw[k] || 0, soft)]));
// 운영 실측 (E_운영현황 2026-11-30): 4.6일 낚시 58,079번 · 수확 63,480번 → 하루
export const OPS = { castDay: 58079 / 4.6, harvDay: 63480 / 4.6, rodDist: { 1: 8, 2: 1, 3: 6, 4: 5, 5: 5, 6: 2, 7: 3, 8: 2, 9: 4, 10: 4 }, active: 40, ccu: 16.2, top1CastDay: 15563 / 19 };
