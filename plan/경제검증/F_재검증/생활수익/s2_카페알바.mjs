// §6-2 카페 알바 vs 같은 레벨 사냥 (무장비 · 화면 보호기 포함) · Lv.165 전후 역전 · 알바왕 세트 얻는 시간 · 선택지 비교
// 실행 (프로젝트 루트): node "plan/경제검증/F_재검증/생활수익/s2_카페알바.mjs"
// → s2_레벨별_카페vs사냥.csv · s2_운영실측_비교.csv · s2_알바왕_세트.csv · s2_선택지.csv
import { R, csv, H, rng, pct, mean, r0, r1 } from './fl.mjs';
const JOB_H = 3600 / 65;   // 1번 60초 + 다시 시작 5초 (화면 보호기 saverJobs와 같음: end + 5초에 다음 알바)
const tipE = cl => R.JOB_GUEST.slots.length * R.JOB_GUEST.chance * R.JOB_GUEST.tip(cl) * 1.1 * (1 + R.JOB_GUEST.vip * (R.JOB_GUEST.vipMul - 1));   // k 0.8~1.4 평균 1.1
const cafeH = (cl, cafeP = 0) => JOB_H * (R.JOB.pay(cl) + tipE(cl)) * (1 + cafeP / 100);
const CONDS = [['효과 없음(무장비 · 스킨 없음)', 0], ['칭호만(카페 칭호 3개 +4%)', 4], ['알바왕 세트 6부위(+60%)', 60], ['알바왕 + 칭호(+64%)', 64]];
// 1) 레벨별 (100~200, Lv.155~180은 한 레벨씩)
const LVS = [100, 110, 120, 130, 139, 140, 150, ...Array.from({ length: 26 }, (_, i) => 155 + i), 185, 190, 195, 200];
const rows = [['캐릭터 Lv', '쓸 수 있는 알바 레벨(cafeCap)', '알바비/번', '팁 기대/번', ...CONDS.map(c => c[0] + ' 골드/h'), '같은 레벨 사냥 골드/h(운영 실측, ±12레벨 중앙)', '사냥 로그 맞춤 골드/h', ...CONDS.map(c => c[0] + ' / 사냥 %'), '사냥 화면 보호기 골드/h(=100%)', '카페 화면 보호기 골드/h(효과 없음, =100%)', '게임 끈 시간: 사냥 50% / 카페 0']];
for (const lv of LVS) {
  const cl = R.cafeCap(lv), h = H.f(lv), v = CONDS.map(c => cafeH(cl, c[1]));
  rows.push([lv, cl, R.JOB.pay(cl), r0(tipE(cl)), ...v.map(r0), r0(h), r0(H.fit(lv)), ...v.map(x => r1(x / h * 100)), r0(h), r0(v[0]), `${r0(h * .5)} / 0`]);
}
csv('s2_레벨별_카페vs사냥.csv', rows);
// 2) 운영 실측 사냥 기록 한 명씩 (Lv.140 이상) — 평균 맞춤이 아닌 실제 사람 기준으로 몇 명이 카페보다 덜 버는지
const real = [['운영 캐릭터 Lv', '사냥 골드/h(버프 뺌)', '카페 알바 레벨', '카페 효과 없음 골드/h', '카페 / 사냥 %', '알바왕+칭호 골드/h', '알바왕+칭호 / 사냥 %']];
let under0 = 0, under64 = 0, n = 0;
for (const [lv, g] of H.pts.filter(p => p[0] >= 140)) { const cl = R.cafeCap(lv), a = cafeH(cl), b = cafeH(cl, 64); real.push([lv, r0(g), cl, r0(a), r1(a / g * 100), r0(b), r1(b / g * 100)]); n++; if (a > g) under0++; if (b > g) under64++; }
real.push(['요약', `Lv.140+ 기록 ${n}명`, '', `카페(효과 없음)가 더 많은 사람 ${under0}명`, '', `알바왕+칭호가 더 많은 사람 ${under64}명`, '']);
csv('s2_운영실측_비교.csv', real);
// 3) 알바왕 세트: 목표 6개 (KINGS.cafe) — 알바 몇 번 · 몇 시간 · 그동안 번 골드. 진짜 jobGuests(jobAt, cl)로 손님 · VIP를 굴림 (2,000번, 시작 시각 씨앗 고정)
const G = R.KINGS.cafe.goals;
function maidRun(seed, charLv) {
  const r = rng(seed); let lv = 1, xp = 0, job = 0, guest = 0, vip = 0, maxCl = 0, gold = 0, cafeP = 0; const got = new Array(G.length).fill(0), at = [];
  for (; job < 5000;) {
    const cl = Math.min(lv, R.cafeCap(charLv)), jobAt = 1.7e12 + Math.floor(r() * 1e11), gl = R.jobGuests(jobAt, cl);
    gold += (R.JOB.pay(cl) + R.jobTips(jobAt, cl)) * (1 + cafeP / 100); job++; guest += gl.length; vip += gl.filter(g => g.vip).length;
    xp += R.CAFE.xp(gl.length); while (lv < R.CAFE.max && xp >= R.CAFE.need(lv)) { xp -= R.CAFE.need(lv); lv++; }
    maxCl = Math.max(maxCl, Math.min(lv, R.cafeCap(charLv)));
    const c = { job, guest, vip, cafeLv: maxCl };
    G.forEach((g, i) => { if (!got[i] && g.v(c) >= g.need) { got[i] = job; cafeP += 10; } });
    if (got.every(Boolean)) break;
  }
  return { got, job, gold, done: got.every(Boolean) };
}
const maid = [['캐릭터 Lv', '목표', '필요', '달성까지 알바 수 중앙', 'p90', '시간(h) 중앙', '비고']];
for (const charLv of [165, 90, 60]) {
  const runs = Array.from({ length: 2000 }, (_, i) => maidRun(1000 + i, charLv));
  G.forEach((g, i) => { const xs = runs.map(o => o.got[i]).filter(Boolean); maid.push([charLv, g.t, g.need, xs.length ? pct(xs, .5) : '못 함', xs.length ? pct(xs, .9) : '', xs.length ? r1(pct(xs, .5) / JOB_H) : '', xs.length < runs.length ? `캐릭터 Lv.${charLv}은 알바 레벨 상한 ${R.cafeCap(charLv)} (cafeCap) → ${runs.length - xs.length}/${runs.length}번 못 함` : '']); });
  const done = runs.filter(o => o.done), js = done.map(o => o.job), gs = done.map(o => o.gold);
  maid.push([charLv, '6부위 모두', '', js.length ? pct(js, .5) : '못 함', js.length ? pct(js, .9) : '', js.length ? r1(pct(js, .5) / JOB_H) : '', js.length ? `세트를 모으는 동안 번 골드 중앙 ${r0(pct(gs, .5))} (비용은 0, 시간만)` : '']);
}
csv('s2_알바왕_세트.csv', maid);
// 4) 선택지 (운영자 결정 대기): Lv.165 · 180 · 200에서 알바왕+칭호(+64%) 시간당 · 사냥 대비
const K0 = [0.5, 0.7, 1.1, 1.5, 2.6, 5.7, 13.1, 27, 73.4, 223.8];
const tvWith = (K, cl) => { const k = K.map(v => v / 1.6), x = Math.max(3, Math.min(30, cl)) / 3 - 1, i = Math.min(8, Math.floor(x)), a = k[i], b = k[i + 1]; return Math.max(1, a * Math.pow(b / a, x - i)); };
const cafeAlt = (cl, cafeP, K = K0) => JOB_H * (Math.round((200 + cl * 32) * tvWith(K, cl)) + R.JOB_GUEST.slots.length * R.JOB_GUEST.chance * (20 + cl * 5.2) * tvWith(K, cl) * 1.1 * 1.24) * (1 + cafeP / 100);
const OPTS = [
  ['0. 그대로 (지금 코드)', lv => cafeAlt(R.cafeCap(lv), 64), lv => cafeAlt(R.cafeCap(lv), 64), '변경 없음. 손 = 화면 보호기 = 같음'],
  ['A. 화면 보호기 알바(saverJobs)만 60%', lv => cafeAlt(R.cafeCap(lv), 64), lv => cafeAlt(R.cafeCap(lv), 64) * .6, '손으로 하면 그대로, 손 안 대는 수입만 줄임 (사냥 보호기는 100%라 형평성 문제 → 사냥 쪽과 같이 정해야)'],
  ['B. CAFE_TV_K 마지막 값 223.8 → 135', lv => cafeAlt(R.cafeCap(lv), 64, [...K0.slice(0, 9), 135]), lv => cafeAlt(R.cafeCap(lv), 64, [...K0.slice(0, 9), 135]), '알바 레벨 28~30 구간만 내려감 (Lv.165 이상만 영향)'],
  ['C. 알바왕 부위 +10% → +5%', lv => cafeAlt(R.cafeCap(lv), 34), lv => cafeAlt(R.cafeCap(lv), 34), '세트 가진 사람만 영향. 효과 없음 1,875만은 그대로'],
  ['D. 알바 레벨 30 = 캐릭터 Lv.180부터 (cafeCap 마지막 칸 165 → 180)', lv => cafeAlt(lv >= 180 ? 30 : Math.min(27, R.cafeCap(lv)), 64), lv => cafeAlt(lv >= 180 ? 30 : Math.min(27, R.cafeCap(lv)), 64), 'Lv.165~179 역전 구간만 없앰. 최대 수입은 그대로'],
];
const opt = [['선택지', '대상 Lv', '손 알바 골드/h (알바왕+칭호)', '화면 보호기 골드/h', '사냥 골드/h', '손 / 사냥 %', '보호기 / 사냥 %', '설명']];
for (const [nm, hand, sv, d] of OPTS) for (const lv of [165, 170, 180, 200]) { const h = H.f(lv), a = hand(lv), b = sv(lv); opt.push([nm, lv, r0(a), r0(b), r0(h), r1(a / h * 100), r1(b / h * 100), d]); }
csv('s2_선택지.csv', opt);
const cross = CONDS.map(([nm, p]) => { const l = LVS.find(lv => cafeH(R.cafeCap(lv), p) >= H.f(lv)); return `${nm}: ${l ? 'Lv.' + l : '없음'}`; });
console.log('카페가 사냥(±12레벨 중앙)을 처음 넘는 레벨 →', cross.join(' | '));
console.log('Lv.165 카페(효과 없음) %s만 · 알바왕+칭호 %s만 · 사냥 %s만 · Lv.200 사냥 %s만', r0(cafeH(30) / 1e4), r0(cafeH(30, 64) / 1e4), r0(H.f(165) / 1e4), r0(H.f(200) / 1e4));
