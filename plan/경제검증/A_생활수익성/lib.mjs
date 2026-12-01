// 공용: 실제 게임 규칙 모듈을 불러와 '버프 조건별 캐릭터'를 만들고, CSV(BOM) 쓰기 도우미
import fs from 'node:fs';
import * as R from '../../../assets/js/game-rules.js';
import * as L from '../../../assets/js/game-life.js';
export { R, L };
export const OUT = new URL('.', import.meta.url);
export function csv(name, rows) {   // rows: 배열의 배열 (첫 줄 = 머리)
  const esc = v => { const s = v == null ? '' : typeof v === 'number' ? (Number.isInteger(v) ? String(v) : String(Math.round(v * 1000) / 1000)) : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  fs.writeFileSync(new URL(name, OUT), '﻿' + rows.map(r => r.map(esc).join(',')).join('\r\n') + '\r\n');
}
// 결정적 난수 (같은 결과 재현)
export function rng(seed = 12345) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const pct = (a, q) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.max(0, Math.floor(q * (s.length - 1))))]; };
export const mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
export const 만 = n => Math.round(n / 1e4 * 10) / 10;

// ── 버프 조건 (README에 정의를 그대로 적음)
//  none   : 효과 없음 · 운 0
//  typical: 운 100 · 물고기 · 작물 도감 완성 · 칭호 절반(목록 짝수 번째) · 스킨 없음 · 기간제 버프 없음
//  max    : 운 300(값 상한 12%) · 모든 스킨(레이드 스킨 Lv10) · 모든 칭호 · 도감 · 테마 · 공동 건설 전부
//           + 분수 황금기 + 마을 사건(낚시=황금 물때, 농사=풍년 잔치) + 요리(해산물 모둠 life_gold) + 가구 life_gold 상한
//           (미식 스펙 gm은 상한이 없어서 따로 표시, 여기선 뺌)
const allSkinKeys = () => [...R.HATS.map(h => h.id), ...R.EYE_SKINS.map(e => 'eye:' + e.id), ...R.SUITS.map(s => 'suit:' + s.id), ...R.WSKINS.map(R.wskKey)];
export function makeChar(cond, lv = 200, kind = 'fish') {
  const c = R.newCharacter(); c.lv = lv; c.luk = 0; c.life = R.fixLife(c.life); c.hats = ['none']; c.life.titles = []; c.life.cnt = {};
  if (cond === 'typical' || cond === 'max') {
    c.luk = cond === 'max' ? 300 : 100;
    for (const f of R.FISH_LIST) c.life.cnt['fc_' + f.id] = 1; for (const x of R.CROP_LIST) c.life.cnt['cc_' + x.id] = 1;
    c.life.titles = R.TITLES.filter((t, i) => cond === 'max' || i % 2 === 0).map(t => t.id);
  }
  if (cond === 'max') {
    c.hats = ['none', ...allSkinKeys()]; c.life.rsk = Object.fromEntries(c.hats.map(k => [k, 512]));
    const gfx = {}; const add = o => { for (const [k, v] of Object.entries(o || {})) gfx[k] = (gfx[k] || 0) + v; };
    for (const v of R.VILLAGE) add(v.fx); add(R.EVENTS.find(e => e.n === (kind === 'farm' ? '풍년 잔치' : '황금 물때')).fx);
    c.gfx = gfx;
    const gb = R.wishBuff('golden', lv); c.life.buff = { k: 'golden', until: Date.now() + 3600e3, fx: gb.fx };
  }
  return c;
}
// 값 · 확률에 쓰는 숫자만 뽑기
export function condFx(cond, lv = 200, kind = 'fish') {
  const c = makeChar(cond, lv, kind), D = R.derive(c), fx = D.fx || {};
  const extra = cond === 'max' ? 4 + 2 : 0;   // 요리 해산물 모둠 10% × 0.4 = 4 · 가구 life_gold 상한 5% × 0.4 = 2 (둘 다 fishP · farmP)
  return {
    cond, fishPct: (fx.fishP || 0) + (fx.fishC || 0) + extra, farmPct: (fx.farmP || 0) + extra, lukV: D.lukV, lucky: D.lucky,
    fishZ: fx.fishZ || 0, gather: fx.gather || 0, cafeP: fx.cafeP || 0, expP: fx.expP || 0, c, D,
  };
}
// 실제 운영 사냥 수익 (2026-11-30 읽기 전용 조회, E_운영현황/레벨별_사냥수익.csv) → 레벨별 시간당 골드(버프 뺌) 로그-선형 맞춤
export function huntFit() {
  const t = fs.readFileSync(new URL('../E_운영현황/레벨별_사냥수익.csv', OUT), 'utf8').replace(/^﻿/, '').trim().split(/\r?\n/).slice(1).map(l => l.split(',').map(s => +s.replace(/"/g, '')));
  const pts = t.filter(r => r[1] > 0).map(r => [r[0], r[2] > 0 ? r[2] : r[1] * .9]);   // 버프 뺀 값이 0(기록 없음)이면 버프 포함 × 0.9
  const n = pts.length, sx = pts.reduce((a, p) => a + p[0], 0), sy = pts.reduce((a, p) => a + Math.log(p[1]), 0), sxx = pts.reduce((a, p) => a + p[0] * p[0], 0), sxy = pts.reduce((a, p) => a + p[0] * Math.log(p[1]), 0);
  const b = (n * sxy - sx * sy) / (n * sxx - sx * sx), a = (sy - b * sx) / n;
  const fit = lv => Math.exp(a + b * lv);
  // 가까운 실측(±12레벨) 중앙값이 있으면 그것, 없으면 로그-선형 맞춤 (Lv.170+ 위쪽은 맞춤이 실측보다 큼 → 실측 우선)
  const f = lv => { const near = pts.filter(p => Math.abs(p[0] - lv) <= 12).map(p => p[1]).sort((x, y) => x - y); return near.length >= 2 ? near[Math.floor((near.length - 1) / 2)] : fit(lv); };
  return { f, fit, a, b, pts };
}
