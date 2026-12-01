// §4 벌목 · 채광(도끼 · 곡괭이 투자 효율) · 카페 알바 · 벌목소/채석장 알바 · 집 임대
// 실행: node a2_채집알바집.mjs → a2_채집_도구별.csv · a2_도구_투자회수.csv · a2_채집_걷기민감도.csv · a2_카페알바.csv · a2_고용알바.csv · a2_집임대.csv
import * as CR from '../../../assets/js/game-craft.js';   // 가공품 기준 가치를 다시 계산하게 먼저 불러옴
import { NODES } from '../../../assets/js/game-map.js';
import { R, L, csv, rng, pct, mean, condFx, huntFit } from './lib.mjs';
const H = huntFit(), V = id => (id === 'wood' ? 20 : id === 'stone' ? 30 : L.MAT_BY[id]?.v || 0);
const ON = NODES.filter(n => !n.off), NT = ON.filter(n => n.k === 'tree').length, NR = ON.filter(n => n.k === 'rock').length;
// ── 채집 한 번 기대 가치 (서버 /api/gather + gatherRare 그대로): 기본 자원 (amt + fx.gather) × (대박이면 2배) + 노드 종류(생활 Lv · 도구 희귀%) × 추가 재료 하나
function perGather(nodeK, lv, toolT, cf) {
  const G = R.GATHER[nodeK], baseAmt = (G.amt[0] + G.amt[1]) / 2 + (cf.gather || 0), base = baseAmt * (1 + cf.lucky / 100) * V(G.res);
  const w = L.nodeOdds(nodeK, lv, Math.min(50, L.TOOLS[toolT].rare)), out = { base, extra: 0, rareNode: 0, legendNode: 0, mats: {} };
  for (const [kind, p] of Object.entries(w)) {
    const def = L.NODE_KINDS[nodeK].find(n => n.k === kind); if (kind !== 'normal') out.rareNode += p; if (kind === 'legend') out.legendNode += p;
    for (const [id, q] of Object.entries(def.extra)) { out.extra += p * q * V(id); out.mats[id] = (out.mats[id] || 0) + p * q; }
  }
  out.total = out.base + out.extra; return out;
}
const WALK = { tree: 10, rock: 10 };   // 가정: 다음 다 자란 나무 · 바위까지 걷는 시간 10초 (마을 나무 70 · 바위 51개가 넓게 흩어짐). 민감도 표 따로
const cycle = (nodeK, toolT, walk) => R.GATHER[nodeK].sec / (1 + L.TOOLS[toolT].spd / 100) + walk;
const rows = [['종류', '도구 단계', '필요 생활 Lv', '생활 Lv(가정)', '조건', '한 번(초, 걷기 포함)', '시간당 횟수', '한 번 기본 자원 가치', '한 번 추가 재료 가치', '시간당 기준 가치', '희귀 노드 비율 %', '전설 노드 비율 %', '시간당 희귀 노드', '시간당 주요 추가 재료', '기본 경험치/h(상한 전)', '상한 뒤', 'NPC 골드/h (경매장 NPC 매입 운영 꺼짐)']];
const GT = {};
for (const cond of ['none', 'typical', 'max']) for (const nodeK of ['tree', 'rock']) for (let t = 0; t < 10; t++) {
  const lv = Math.max(L.TOOLS[t].min, [0, 10, 20, 30, 40, 50, 60, 70, 80, 90][t]), cf = condFx(cond, 200, 'fish'), P = perGather(nodeK, lv, t, cf), cyc = cycle(nodeK, t, WALK[nodeK]), n = 3600 / cyc;
  const top = Object.entries(P.mats).sort((a, b) => b[1] * V(b[0]) - a[1] * V(a[0])).slice(0, 3).map(([id, q]) => `${L.MAT_BY[id]?.n} ${Math.round(q * n * 10) / 10}`).join(' · ');
  const xp = n * R.LIFE_XP_EACH[nodeK === 'tree' ? 'wood' : 'mine'];
  GT[cond + nodeK + t] = { n, P, val: n * P.total };
  rows.push([nodeK === 'tree' ? '벌목' : '채광', t + 1, L.TOOLS[t].min, lv, cond, Math.round(cyc * 100) / 100, Math.round(n), Math.round(P.base), Math.round(P.extra), Math.round(n * P.total), P.rareNode * 100, P.legendNode * 100, Math.round(n * P.rareNode * 10) / 10, top, xp, Math.min(120, xp), 0]);
}
csv('a2_채집_도구별.csv', rows);
// ── 도구 투자: 단계마다 골드 + 재료(기준 가치) / 늘어난 시간당 가치 → 회수 시간. 같은 생활 Lv(90)에서 도구만 바꿀 때와, 단계 해금 Lv일 때 둘 다
const inv = [['종류', '단계', '골드', '재료', '재료 기준 가치', '총 비용', '속도 +%', '희귀 +%', '시간당 횟수 증가 %(걷기 10초)', '시간당 가치 증가(Lv.90 고정)', '회수 시간 h (Lv.90 고정)', '시간당 가치 증가(걷기 3초)', '회수 h (걷기 3초)', '누적 비용']];
let cum = { tree: 0, rock: 0 };
for (const nodeK of ['tree', 'rock']) for (let t = 1; t < 10; t++) {
  const T = L.TOOLS[t], mats = L.toolMats(T), mv = Object.entries(mats).reduce((a, [id, q]) => a + V(id) * q, 0), cost = T.gold + mv; cum[nodeK] += cost;
  const cf = condFx('typical', 200, 'fish'), val = (tt, walk) => 3600 / cycle(nodeK, tt, walk) * perGather(nodeK, 90, tt, cf).total;
  const d10 = val(t, 10) - val(t - 1, 10), d3 = val(t, 3) - val(t - 1, 3), dn = (cycle(nodeK, t - 1, 10) / cycle(nodeK, t, 10) - 1) * 100;
  inv.push([nodeK === 'tree' ? '도끼' : '곡괭이', t + 1, T.gold, L.toolMatTxt(T, ' · '), Math.round(mv), Math.round(cost), T.spd, T.rare, dn, Math.round(d10), Math.round(cost / d10), Math.round(d3), Math.round(cost / d3), Math.round(cum[nodeK])]);
}
csv('a2_도구_투자회수.csv', inv);
// ── 걷기 민감도 + 다시 자람 한도 (서버는 채집 사이 1.2초만 막음 → 이론상 최대는 다시 자람이 한도)
const sens = [['종류', '도구', '걷기 0초(봇)', '걷기 3초', '걷기 6초', '걷기 10초', '걷기 15초', '마을 전체 다시 자람 한도/h', '서버 최소 간격 한도/h(1.2초)']];
for (const nodeK of ['tree', 'rock']) for (const t of [0, 9]) {
  const N = nodeK === 'tree' ? NT : NR, rg = R.GATHER[nodeK].regrow, cap = N / ((rg[0] + rg[1]) / 2 / 3600e3);
  sens.push([nodeK === 'tree' ? '벌목' : '채광', t + 1, ...[0, 3, 6, 10, 15].map(w => Math.round(3600 / Math.max(R.GATHER.gap / 1000, cycle(nodeK, t, w)))), Math.round(cap), Math.round(3600 / (R.GATHER.gap / 1000))]);
}
csv('a2_채집_걷기민감도.csv', sens);
// ── 카페 알바: 1번 60초 + 다시 시작 5초 (화면 보호기 saverJobs와 같음). 알바 레벨 = 캐릭터 레벨이 허락하는 최대(cafeCap)
const cafe = [['캐릭터 Lv', '쓸 수 있는 알바 레벨', '알바비/번', '팁 기대/번', '조건(cafeP %)', '시간당 골드 기대', 'MC 중앙', 'p10', 'p90', 'p99', '같은 레벨 사냥 대비 %', '알바 레벨까지 필요한 알바 수(누적)']];
const needTo = lv => { let s = 0; for (let l = 1; l < lv; l++) s += R.CAFE.need(l); return s; };
for (const [cname, cafeP] of [['효과 없음', 0], ['보통(칭호 4%)', 4], ['최대(알바왕 60 + 칭호 4)', 64]]) for (const lv of [1, 10, 20, 30, 50, 70, 90, 110, 140, 165, 200]) {
  const cl = R.cafeCap(lv), pay = R.JOB.pay(cl), tipE = R.JOB_GUEST.slots.length * R.JOB_GUEST.chance * R.JOB_GUEST.tip(cl) * 1.1 * (1 + R.JOB_GUEST.vip * (R.JOB_GUEST.vipMul - 1));
  const jobs = 3600 / 65, mul = 1 + cafeP / 100, E = jobs * (pay + tipE) * mul;
  const r = rng(lv * 3 + cafeP), hs = []; let seed = 0;
  for (let h = 0; h < 4000; h++) { let g = 0; for (let j = 0; j < Math.floor(jobs) + (r() < jobs % 1 ? 1 : 0); j++) g += (pay + R.jobTips(Math.floor(r() * 1e12) + seed++, cl)) * mul; hs.push(g); }
  const avgXp = R.CAFE.xp(7 * .75); const n = Math.ceil(needTo(cl) / avgXp);
  cafe.push([lv, cl, pay, Math.round(tipE), cname, Math.round(E), Math.round(pct(hs, .5)), Math.round(pct(hs, .1)), Math.round(pct(hs, .9)), Math.round(pct(hs, .99)), E / H.f(lv) * 100, n]);
}
csv('a2_카페알바.csv', cafe);
// ── 벌목소 · 채석장 고용 알바 (자리에 없어도 쌓임, 최대 10시간)
const work = [['건물', '고용 번호', '이 알바 시간당', '누적 시간당', '고용 골드', '고용 재료', '고용 재료 기준 가치', '이 알바 시간당 기준 가치', '회수 시간 h (가치 기준)', '24시간 기준 하루 가치(10시간마다 받으면)', '운영 4.6일 실제 수집(이번 하향 전)']];
for (const k of ['lumber', 'quarry']) for (let i = 1; i <= 10; i++) {
  const W = R.WORK[k], c = W.hire(i), one = R.workOne(k, i), res = k === 'lumber' ? 'wood' : 'stone', rc = c[res] * V(res), vh = one * V(res);
  work.push([W.n, i, one, R.workRate(k, i), c.gold, `${k === 'lumber' ? '목재' : '석재'} ${c[res]}`, rc, vh, Math.round((c.gold + rc) / vh), Math.round(R.workRate(k, i) * 24 * V(res)), i === 1 ? (k === 'lumber' ? '목재 412,216 (예전 11/h 기준)' : '석재 289,373 (예전 8/h 기준)') : '']);
}
csv('a2_고용알바.csv', work);
// ── 집 임대 (호화로운 집부터 inc/h, 12시간까지 쌓임)
const house = [['단계', '이름', '골드', '목재', '석재', '가공품', '이 단계 총 비용(기준 가치)', '누적 비용', '시간당 임대', '이 단계로 늘어난 임대/h', '이 단계 회수 h', '누적 회수 h', '12시간마다 받을 때 하루 임대', '24시간 접속 안 하면 하루 실제(12h 상한)']];
let hc = 0, prevInc = 0;
R.HOUSE_TIERS.forEach((T, i) => {
  if (!T.cost) { house.push([i + 1, T.n, 0, 0, 0, '', 0, 0, 0, 0, '', '', 0, 0]); return; }
  const mv = Object.entries(T.mats || {}).reduce((a, [id, q]) => a + V(id) * q, 0), cost = T.cost.gold + T.cost.wood * 20 + T.cost.stone * 30 + mv; hc += cost;
  const inc = T.inc || 0, d = inc - prevInc;
  house.push([i + 1, T.n, T.cost.gold, T.cost.wood, T.cost.stone, Object.entries(T.mats || {}).map(([id, q]) => `${L.MAT_BY[id]?.n} ${q}`).join(' · '), Math.round(cost), Math.round(hc), inc, d, d > 0 ? Math.round(cost / d) : '', inc ? Math.round(hc / inc) : '', inc * 24, inc * R.HOUSE_INC_CAP]);
  prevInc = inc;
});
csv('a2_집임대.csv', house);
console.log('나무 %d · 바위 %d (켜진 것)', NT, NR);
for (const k of ['tree', 'rock']) console.log(k, [0, 4, 9].map(t => `T${t + 1} ${Math.round(GT['typical' + k + t].n)}회 ${Math.round(GT['typical' + k + t].val / 1e4 * 10) / 10}만`).join(' | '));
