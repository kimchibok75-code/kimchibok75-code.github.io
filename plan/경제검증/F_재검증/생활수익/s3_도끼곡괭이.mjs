// §6-3 도끼 · 곡괭이 투자 회수 — 지금 vs 세 대안 (a 일반 자원 추가 · b 희귀 확률 + 채집 속도 · c 골드 가격 완화) + 묶음 추천안
// 실행 (프로젝트 루트): node "plan/경제검증/F_재검증/생활수익/s3_도끼곡괭이.mjs"
// → s3_대안별_회수시간.csv · s3_희귀공급.csv · s3_장신구_재료시간.csv
// ※ 재료 값은 전부 '기준가'(MAT_BY.v, 목재 20 · 석재 30) = 경매장 평가 기준. 운영에 NPC 매입이 없어서 실제 거래가가 아님
// 가정 (A_생활수익성 a2와 같음): 생활 Lv.90 고정(도구만 바꿈) · 보통 조건 · 다음 나무/바위까지 걷기 10초 · 희귀 가중치 상한은 대안마다 다름
import { R, L, CR, csv, condFx, r0, r1, r2 } from './fl.mjs';
const V = id => (id === 'wood' ? 20 : id === 'stone' ? 30 : L.MAT_BY[id]?.v || 0), NM = id => (id === 'wood' ? '목재' : id === 'stone' ? '석재' : L.MAT_BY[id]?.n || id);
const cf = condFx('typical', 200, 'fish'), LV = 90, WALK = 10;
// 대안 정의: 단계 t(0~9)마다 { amt: 기본 자원 추가 평균, spd %, rare %, cap(희귀 가중치 상한), legendX(전설 노드에도 희귀 배율을 줄지), gold, matK(재료 배율) }
const T = L.TOOLS, ALT = {
  now: { n: '지금 코드', amt: t => 0, spd: t => T[t].spd, rare: t => T[t].rare, cap: 50, legendX: true, gold: t => T[t].gold, matK: 1 },
  a: { n: '(a) 일반 자원 추가: 기본 자원 × (1 + 0.25 × (단계−1)) (10단계 ×3.25)', amtMul: t => 1 + .25 * t, amt: t => 0, spd: t => T[t].spd, rare: t => T[t].rare, cap: 50, legendX: true, gold: t => T[t].gold, matK: 1 },
  b: { n: '(b) 희귀 +10%/단계 (10단계 +90%, 상한 50 → 100) + 속도 +5%/단계 (10단계 +45%)', amt: t => 0, spd: t => 5 * t, rare: t => 10 * t, cap: 100, legendX: true, gold: t => T[t].gold, matK: 1 },
  b2: { n: '(b′) (b)와 같지만 전설 노드(황금 나무 · 전설 광맥)에는 배율 안 줌', amt: t => 0, spd: t => 5 * t, rare: t => 10 * t, cap: 100, legendX: false, gold: t => T[t].gold, matK: 1 },
  c: { n: '(c) 골드 1/10 · 재료 1/2 (효과는 그대로)', amt: t => 0, spd: t => T[t].spd, rare: t => T[t].rare, cap: 50, legendX: true, gold: t => T[t].gold / 10, matK: .5 },
  bc: { n: '(b+c) 묶음 추천안: (b′) 효과 + 골드 1/10 · 재료 1/2', amt: t => 0, spd: t => 5 * t, rare: t => 10 * t, cap: 100, legendX: false, gold: t => T[t].gold / 10, matK: .5 },
};
function odds(nodeK, lv, rare, legendX) {   // L.nodeOdds와 같은 식 + 전설 제외 선택
  const w = {}; for (const n of L.NODE_KINDS[nodeK]) { const k = n.min <= lv ? n.k : 'normal', boost = n.k !== 'normal' && n.min <= lv && (legendX || n.k !== 'legend'); w[k] = (w[k] || 0) + n.p * (boost ? 1 + rare / 100 : 1); }
  const s = Object.values(w).reduce((a, b) => a + b, 0); for (const k in w) w[k] /= s; return w;
}
function perHour(A, nodeK, t) {
  const G = R.GATHER[nodeK], amt = ((G.amt[0] + G.amt[1]) / 2) * (A.amtMul ? A.amtMul(t) : 1) + A.amt(t) + (cf.gather || 0), w = odds(nodeK, LV, Math.min(A.cap, A.rare(t)), A.legendX);
  const n = 3600 / (G.sec / (1 + A.spd(t) / 100) + WALK), mats = { [G.res]: amt * (1 + cf.lucky / 100) * n }, rareMats = {}; let rareShare = 0, legShare = 0;
  for (const [kind, p] of Object.entries(w)) { const d = L.NODE_KINDS[nodeK].find(x => x.k === kind); if (kind !== 'normal') rareShare += p; if (kind === 'legend') legShare += p; for (const [id, q] of Object.entries(d.extra)) { mats[id] = (mats[id] || 0) + p * q * n; if (kind !== 'normal') rareMats[id] = (rareMats[id] || 0) + p * q * n; } }
  const val = Object.entries(mats).reduce((a, [id, q]) => a + q * V(id), 0), rareVal = Object.entries(rareMats).reduce((a, [id, q]) => a + q * V(id), 0);
  return { n, mats, rareMats, val, rareVal, rareShare, legShare };
}
const cost = (A, t) => A.gold(t) + Object.entries(L.toolMats(T[t])).reduce((a, [id, q]) => a + V(id) * q * A.matK, 0);
// 1) 대안별 단계 회수 시간
const rows = [['대안', '도구', '단계', '이 단계 비용(골드 + 재료 기준가)', '누적 비용', '시간당 횟수', '시간당 기준 가치', '앞 단계보다 늘어난 가치/h', '회수 시간 h(이 단계)', '누적 회수 h(1단계 대비)', '희귀 노드 비율 %', '전설 노드 비율 %']];
const SUM = {};
for (const [key, A] of Object.entries(ALT)) for (const nodeK of ['tree', 'rock']) {
  let cum = 0; const base = perHour(A, nodeK, 0);
  for (let t = 1; t < 10; t++) {
    const a = perHour(A, nodeK, t - 1), b = perHour(A, nodeK, t), c = cost(A, t); cum += c; const d = b.val - a.val, dAll = b.val - base.val;
    rows.push([A.n, nodeK === 'tree' ? '도끼' : '곡괭이', t + 1, r0(c), r0(cum), r0(b.n), r0(b.val), r0(d), d > 0 ? r0(c / d) : '늘지 않음', dAll > 0 ? r0(cum / dAll) : '', r2(b.rareShare * 100), r2(b.legShare * 100)]);
    if (t === 9) SUM[key + nodeK] = { step10: c / d, all: cum / dAll, cum, val: b.val, base: base.val };
  }
}
csv('s3_대안별_회수시간.csv', rows);
// 2) 희귀 재료 공급 (10단계 · 1시간 채집) — 지금 대비 몇 배
const sup = [['대안', '도구', '10단계 시간당 기준 가치', '그중 희귀 노드 재료 기준가/h', '희귀 노드 재료 / 지금 %', '시간당 주요 희귀 재료 (개)', '전설 노드에서 나오는 다이아몬드 · 황금목/h', '1단계 대비 희귀 재료 배수']];
for (const [key, A] of Object.entries(ALT)) for (const nodeK of ['tree', 'rock']) {
  const b = perHour(A, nodeK, 9), now = perHour(ALT.now, nodeK, 9), t1 = perHour(A, nodeK, 0);
  const top = Object.entries(b.rareMats).sort((x, y) => y[1] * V(y[0]) - x[1] * V(x[0])).slice(0, 4).map(([id, q]) => `${NM(id)} ${r2(q)}`).join(' · ');
  const legId = nodeK === 'tree' ? 'gold_wood' : 'diamond', legQ = (b.rareMats[legId] || 0);
  sup.push([A.n, nodeK === 'tree' ? '도끼' : '곡괭이', r0(b.val), r0(b.rareVal), r1(b.rareVal / now.rareVal * 100), top, `${NM(legId)} ${r2(legQ)}`, r2(b.rareVal / t1.rareVal)]);
}
csv('s3_희귀공급.csv', sup);
// 3) 장신구 수요 쪽: 대표 장신구 하나에 드는 채집 재료(가공 전 원물로 풀어서) → 혼자 10단계로 모으는 채집 시간
//    가공은 첫 번째 제작법(주괴 = 광석 3 → 1, 판자 = 목재 3 → 1, 세공석 = 원석 1 → 1). 사냥 전리품 · 진주 · 섬유는 빼고 셈
const PROC = { ingot: { copper: 3 }, fine_ingot: { silver: 3 }, special_ingot: { mithril: 3 }, plank: { wood: 3 }, fine_plank: { fine_wood: 3 }, special_plank: { magic_wood: 3 }, cut_quartz: { quartz: 1 }, cut_amethyst: { amethyst: 1 }, cut_ruby: { ruby: 1 }, cut_sapphire: { sapphire: 1 }, cut_emerald: { emerald: 1 }, cut_diamond: { diamond: 1 }, cut_amber: { amber: 1 }, brick: { stone: 3 } };
const raw = inn => { const o = {}; for (const [id, q] of Object.entries(inn)) { const p = PROC[id]; if (p) for (const [r, k] of Object.entries(p)) o[r] = (o[r] || 0) + q * k; else o[id] = (o[id] || 0) + q; } return o; };
const ACCS = ['make_ring_copper', 'make_ring_ruby', 'make_neck_sapphire', 'make_ring_diamond', 'make_neck_star'];
const acc = [['대안', '장신구', '채집 원물 (개)', '벌목 시간 h', '채광 시간 h', '합계 시간 h', '지금 대비 %']];
const BASEH = {};
for (const [key, A] of Object.entries(ALT)) for (const id of ACCS) {
  const r = CR.REC_BY[id], need = raw(r.in), tr = perHour(A, 'tree', 9), rk = perHour(A, 'rock', 9);
  let ht = 0, hr = 0; const txt = [];
  for (const [m, q] of Object.entries(need)) { const ra = tr.mats[m], rb = rk.mats[m]; if (ra) ht = Math.max(ht, q / ra); else if (rb) hr = Math.max(hr, q / rb); else continue; txt.push(`${NM(m)} ${q}`); }
  const tot = ht + hr; if (key === 'now') BASEH[id] = tot;
  acc.push([A.n, r.n, txt.join(' · '), r2(ht), r2(hr), r2(tot), r1(tot / BASEH[id] * 100)]);
}
csv('s3_장신구_재료시간.csv', acc);
for (const [key, A] of Object.entries(ALT)) console.log(key, ['tree', 'rock'].map(k => `${k} 10단계 회수 ${r0(SUM[key + k].step10)}h · 1→10 누적 ${r0(SUM[key + k].all)}h · 누적비용 ${r1(SUM[key + k].cum / 1e8)}억`).join(' | '));
// 4) 거꾸로 계산: 단계마다 '이 단계 회수 = 목표 시간'이 되려면 비용(골드 + 재료 기준가)이 얼마여야 하나 (효과는 지금 / (b′) 두 가지)
const tgt = [['효과', '도구', '단계', '지금 비용', '늘어난 가치/h', '회수 200h 비용', '회수 500h 비용', '회수 1,000h 비용', '지금 비용 ÷ 500h 비용 (몇 배 비싼지)']];
const TOT = {};
for (const key of ['now', 'b2']) for (const nodeK of ['tree', 'rock']) for (let t = 1; t < 10; t++) {
  const A = ALT[key], d = perHour(A, nodeK, t).val - perHour(A, nodeK, t - 1).val, c = cost(ALT.now, t);
  tgt.push([A.n, nodeK === 'tree' ? '도끼' : '곡괭이', t + 1, r0(c), r0(d), r0(d * 200), r0(d * 500), r0(d * 1000), r1(c / (d * 500))]);
  TOT[key + nodeK] = (TOT[key + nodeK] || 0) + d * 500;
}
csv('s3_목표회수_허용비용.csv', tgt);
console.log('회수 500h를 모든 단계에 맞출 때 1→10 총비용:', Object.entries(TOT).map(([k, v]) => `${k} ${r1(v / 1e4)}만`).join(' · '));
