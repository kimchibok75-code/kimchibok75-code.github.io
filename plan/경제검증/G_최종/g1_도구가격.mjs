// 지시서 33 §4 도끼 · 곡괭이 가격 재설계: 단계마다 '늘어난 시간당 재료 가치 ΔR'(기준가, F_재검증/생활수익/s3 '지금 코드' 행) × 목표 회수 시간
// 실행 (프로젝트 루트): node plan/경제검증/G_최종/g1_도구가격.mjs  → g1_도구가격.csv + 게임 코드에 넣을 표(화면 출력)
// 규칙: 목표 회수 h = 150(2단계) → 500(10단계) 고르게 · 재료는 총비용의 약 40% (같은 재료 종류 유지, 한 개 값이 몫의 2배를 넘는 재료는 뺌) · 나머지 골드 · 골드는 단계마다 늘어남
// 속도 · 희귀 · 전설 노드 확률은 그대로 (효과는 안 바꿈). 재료 값은 거래가가 아닌 기준가
import fs from 'node:fs';
import * as L from '../../../assets/js/game-life.js';
const D = 'plan/경제검증/G_최종/', S3 = 'plan/경제검증/F_재검증/생활수익/s3_대안별_회수시간.csv';
const V = id => (id === 'wood' ? 20 : id === 'stone' ? 30 : L.MAT_BY[id]?.v || 0);
const rows = fs.readFileSync(S3, 'utf8').replace(/^﻿/, '').trim().split('\n').map(l => l.split(',')).filter(r => r[0] === '지금 코드');
const dR = { axe: {}, pick: {} }; for (const r of rows) dR[r[1] === '도끼' ? 'axe' : 'pick'][+r[2]] = +r[7];
// 재료 종류 (예전 표와 같은 종류, 곡괭이는 판자 대신 벽돌 · 주괴 위주로 → 채광 쪽 재료)
const KIND = {
  axe: { 2: ['wood'], 3: ['wood', 'plank'], 4: ['plank', 'ingot'], 5: ['fine_plank', 'ingot'], 6: ['fine_plank', 'ingot', 'brick'], 7: ['fine_plank', 'fine_ingot'], 8: ['special_plank', 'fine_ingot'], 9: ['special_plank', 'special_ingot'], 10: ['special_plank', 'special_ingot', 'cut_diamond'] },
  pick: { 2: ['stone'], 3: ['stone', 'brick'], 4: ['brick', 'ingot'], 5: ['brick', 'ingot', 'plank'], 6: ['brick', 'ingot', 'fine_plank'], 7: ['brick', 'fine_ingot', 'fine_plank'], 8: ['brick', 'fine_ingot', 'special_plank'], 9: ['brick', 'special_ingot', 'special_plank'], 10: ['brick', 'special_ingot', 'special_plank', 'cut_diamond'] },
};
const MAT_SHARE = .4, nice = g => { const p = 10 ** Math.max(3, Math.floor(Math.log10(g)) - 1); return Math.max(1000, Math.round(g / p) * p); };
const OUT = { axe: {}, pick: {} }, csv = [['도구', '단계', '목표 회수 h', 'ΔR 기준가/h', '총 예산', '골드', '재료', '재료 기준가', '총비용', '회수 h', '예전 총비용(골드 + 재료 기준가)', '예전 회수 h']];
for (const k of ['axe', 'pick']) {
  let prevG = 0;
  for (let t = 2; t <= 10; t++) {
    const h = 150 + (500 - 150) * (t - 2) / 8, R = dR[k][t], B = h * R, share = B * MAT_SHARE / KIND[k][t].length, oldT = L.TOOLS.find(x => x.tier === t), oldC = oldT.gold + Object.entries(L.toolMats(oldT)).reduce((a, [id, q]) => a + V(id) * q, 0);
    let mats = {}, gold;
    if (oldC <= B) { mats = { ...L.toolMats(oldT) }; gold = oldT.gold; }   // 목표 회수 시간은 상한: 예전 값이 이미 그 안이면 그대로 (싸게 두는 단계는 올리지 않음)
    else { for (const id of KIND[k][t]) { if (V(id) > share * 2) continue; mats[id] = Math.max(1, Math.round(share / V(id) / (V(id) < 100 ? 10 : 1)) * (V(id) < 100 ? 10 : 1)); }
      gold = Math.max(prevG + 1000, nice(B - Object.entries(mats).reduce((a, [id, q]) => a + V(id) * q, 0))); }
    prevG = gold; const mv = Object.entries(mats).reduce((a, [id, q]) => a + V(id) * q, 0), total = gold + mv;
    OUT[k][t] = [gold, mats];
    csv.push([k === 'axe' ? '도끼' : '곡괭이', t, Math.round(h), R, Math.round(B), gold, Object.entries(mats).map(([id, q]) => `${L.MAT_BY[id]?.n || (id === 'wood' ? '목재' : '석재')} ${q}`).join(' · '), mv, total, Math.round(total / R), oldC, Math.round(oldC / R)]);
  }
}
fs.writeFileSync(D + 'g1_도구가격.csv', '﻿' + csv.map(r => r.join(',')).join('\n'));
for (const r of csv) console.log(r.join(' | '));
console.log('\n// game-life.js TOOL_COST_K\n' + JSON.stringify(OUT));
for (const k of ['axe', 'pick']) console.log(k, '1→10 누적', csv.filter(r => r[0] === (k === 'axe' ? '도끼' : '곡괭이')).reduce((a, r) => a + r[8], 0).toLocaleString());
