// §1 마을 금고 (유저 자산과 따로) 180일 예측 재대조 + 운영 선택지 비교 / §2 강화 · 뽑기 소각 100 · 75 · 50 · 25% + 상위 유저 성장 완료
// 실행 (프로젝트 폴더): node plan/경제검증/F_재검증/금고장기/v1b2_vault_burn.mjs   (먼저 r4_recon.mjs)
// 모형: 하루 흐름 회계 (행동 반응 없음 = 상한 쪽). 흐름 크기 = 운영 econ_day 4.6일 차이, 도둑 사건 흐름 = r4_결과.json
// 출력: v1_금고_예측.csv · v1_예전예측_재대조.csv · b2_소각감소.csv · v1b2_결과.json
import fs from 'node:fs';
import { rd, rdText, parseCsv, econ, js, csv, json, sum, E8, DAY, KEYS_IN, KEYS_OUT } from './lib.mjs';
const E = econ(), A = E[0], Z = E[E.length - 1], days = (Z.at - A.at) / DAY, d = k => ((Z.cnt[k] || 0) - (A.cnt[k] || 0)) / days;
const R4 = JSON.parse(fs.readFileSync(new URL('./r4_결과.json', import.meta.url), 'utf8'));
// 하루 흐름 (억 단위 아님, 골드)
const C_REC = sum(KEYS_IN.map(d)), ENH = d('enhG'), GACHA = d('gachaG'), GIVE = d('giveG'), OTH = sum(KEYS_OUT.map(d)) - ENH - GACHA - GIVE;
const H = R4.perDay.pay, D = R4.perDay.hon, L = R4.perDay.lost;   // 도둑 사건 지급 · 정직 기부 · 쓰러짐(중간 추정)
const M0 = Z.gold, V0 = +rd('data/village.json')[0].fund || Z.fund, FUND = .01;
// 상위 유저 (Lv.180+) 몫: 최근 7일 접속 유저의 누적 enhG · gachaG (2026-11-23부터 센 값)
const chars = rd('data/chars.json').filter(c => !c.skip), ACT = chars.filter(c => Z.at - (+c.seen || 0) < 7 * DAY).map(c => ({ lv: c.lv, cnt: js(c.cnt), hg: (js(c.hgr)[0] || 0) * 60 }));
const top = ACT.filter(a => a.lv >= 180), shE = sum(top.map(a => a.cnt.enhG || 0)) / sum(ACT.map(a => a.cnt.enhG || 0)), shG = sum(top.map(a => a.cnt.gachaG || 0)) / sum(ACT.map(a => a.cnt.gachaG || 0));
// 생성 증가 경로 (예전 sim_long과 같은 가정): Lv.200 아래 사람별 수입 하루 +0.5%, 1인 상한 = 최상위 시간당 6,454만 × 17.86시간
const bandHG = lv => (lv < 50 ? 10e4 : lv < 100 ? 70e4 : lv < 150 ? 597e4 : lv < 180 ? 2258e4 : 4025e4), CAP = 6454e4 * 17.86;
const W = ACT.map(a => ({ lv: a.lv, w: a.hg > 0 ? a.hg : bandHG(a.lv) })), sw = sum(W.map(x => x.w)), inc0 = W.map(x => C_REC * x.w / sw);
const growth = t => sum(W.map((x, i) => x.lv >= 200 ? inc0[i] : Math.min(CAP, inc0[i] * 1.005 ** t))) / C_REC;
const DAYS = [7, 30, 90, 180];
const ramp = (t, a, b, r) => t <= a ? 1 : t >= b ? r : 1 - (1 - r) * (t - a) / (b - a);   // a일부터 b일까지 1 → r
// 소각 시나리오: f(t) = 강화 · 뽑기 배율, o(t) = 그 밖 소비 배율
const SC = {
  s100: { n: '강화·뽑기 100% (지금 그대로)', f: () => 1 },
  s75: { n: '강화·뽑기 75%', f: () => .75 },
  s50: { n: '강화·뽑기 50%', f: () => .5 },
  s25: { n: '강화·뽑기 25%', f: () => .25 },
  topA: { n: '상위(Lv.180+) 성장 완료: 30~90일에 그들 강화·뽑기 → 20%', fe: t => 1 - shE * (1 - ramp(t, 30, 90, .2)), fg: t => 1 - shG * (1 - ramp(t, 30, 90, .2)) },
  topB: { n: '상위 성장 완료: 60~150일에 → 20%', fe: t => 1 - shE * (1 - ramp(t, 60, 150, .2)), fg: t => 1 - shG * (1 - ramp(t, 60, 150, .2)) },
  topC: { n: '상위 성장 완료(60~150일 → 20%) + 나머지 유저 소비도 75%', fe: t => .75 * (1 - shE * (1 - ramp(t, 60, 150, .2))) , fg: t => .75 * (1 - shG * (1 - ramp(t, 60, 150, .2))), o: () => .75 },
};
for (const s of Object.values(SC)) { s.fe ||= s.f; s.fg ||= s.f; s.o ||= () => 1; }
const PATHS = { flat: { n: '생성 그대로', g: () => 1 }, grow: { n: '생성 증가(하루 +0.5%, 상한)', g: growth } };
function run(sc, path, incl) {
  let M = M0, V = V0, cumC = 0, cumB = 0, cumSp = 0, cumRecNet = 0, cumTrueNet = 0; const snap = {};
  for (let t = 1; t <= 180; t++) {
    const g = path.g(t), C = C_REC * g + (incl ? H : 0), sp = (ENH * sc.fe(t) + GACHA * sc.fg(t) + OTH * sc.o(t)) * g, give = GIVE * g * sc.o(t);
    const B = sp + give + (incl ? D + L : 0);
    M += C - B; V += sp * FUND; cumC += C; cumB += B; cumSp += sp;
    cumRecNet += C_REC * g - sp - give; cumTrueNet += C_REC * g + H - sp - give - D - L;
    if (DAYS.includes(t)) snap[t] = { M, V, cumC, cumB, cumSp, acc: V - V0, resid: cumTrueNet - cumRecNet, give: GIVE * sum(Array.from({ length: t }, (_, i) => path.g(i + 1) * sc.o(i + 1))) };
  }
  return snap;
}
const RES = {}, b2 = [];
for (const [pk, p] of Object.entries(PATHS)) for (const [k, sc] of Object.entries(SC)) for (const incl of [0, 1]) {
  const s = run(sc, p, incl); RES[`${pk}.${k}.${incl}`] = s;
  for (const t of DAYS) b2.push([p.n, sc.n, incl ? '포함 (도둑 지급 · 정직 기부 · 쓰러짐)' : '제외 (예전 기록 키만)', t, E8(s[t].cumC), E8(s[t].cumB), E8(s[t].cumC - s[t].cumB), E8(s[t].M), Math.round(s[t].M / M0 * 100) / 100, E8(s[t].resid), E8(s[t].V)]);
}
csv('b2_소각감소.csv', ['생성 경로', '소각 시나리오', '흐름 모델', '날짜', '누적 생성', '누적 소각', '누적 순증(보유 골드 순증)', '유저 보유 골드', '지금 대비 배', '기록 회계 잔차(실제 − 기록 순증 누적)', '마을 금고(유지 · 안 씀)'], b2);
// §1 금고 선택지 (실제 흐름 = 포함 모델)
const OPT = [
  ['K', '유지 · 안 씀 (지금)', (s, t) => ({ V: s.V, dM: 0 })],
  ['A1', '금고로 공동 건설 비용을 대신 냄 (유저 기부 대신)', (s, t) => { const use = Math.min(s.V, s.give); return { V: s.V - use, dM: +use }; }],
  ['A2', '금고를 유저에게 안 나가는 마을 소비(공동 건설 추가 단계 · 이벤트 운영비)에 씀: 매일 적립분 + 지금 잔액을 180일에 나눠', (s, t) => { const use = Math.min(s.V, s.acc + V0 * t / 180); return { V: s.V - use, dM: 0 }; }],
  ['B1', '앞으로 1% 적립분을 금고에 안 쌓고 소각으로 표시 (유저 부담 그대로)', (s, t) => ({ V: V0, dM: 0 })],
  ['B2', '1%를 유저에게 더 받아 소각 (값 1% 오름)', (s, t) => ({ V: V0, dM: -s.acc })],
  ['참고', '(제안 아님) 금고가 유저 보상으로 풀린다면 생기는 새 골드', (s, t) => ({ V: 0, dM: +s.V })],
];
const v1 = [];
for (const [pk, p] of Object.entries(PATHS)) for (const k of ['s100', 's50', 'topB']) for (const t of DAYS) {
  const s = RES[`${pk}.${k}.1`][t];
  for (const [id, n, f] of OPT) { const o = f(s, t); v1.push([p.n, SC[k].n, t, id, n, E8(s.acc), E8(o.V), E8(o.dM), E8(s.M + o.dM), Math.round(o.V / (s.M + o.dM) * 100) / 100, id === '참고' ? '하면 안 되는 경우의 크기' : '운영자 결정 대기']); }
}
csv('v1_금고_예측.csv', ['생성 경로', '소각 시나리오', '날짜', '선택지', '설명', '그때까지 새 적립(1%)', '금고 잔액', '유저 보유 골드에 주는 영향', '유저 보유 골드', '금고 ÷ 유저 보유', '상태'], v1);
// 예전 예측(460~550억) 재대조: 예전 sim_long 금고 = 0에서 시작 · 소비 = 매일 보유 골드의 φ(사람별) + 경매장 거래 1% → 보유가 늘수록 소비 · 적립이 같이 늚
const old = parseCsv(rdText('변경전/C_경매장장기/장기_시나리오.csv')), oh = old[0], oi = oh.indexOf('마을 금고 누적 평균'), oMin = oh.indexOf('마을 금고 누적 최소'), oMax = oh.indexOf('마을 금고 누적 최대');
const olds = old.slice(1).filter(r => r[1] === '180').map(r => +r[oi]);
const rec = [
  ['예전 예측 (sim_long 10개 시나리오 180일 평균의 범위, 시작 잔액 0)', E8(Math.min(...olds)), E8(Math.max(...olds)), '보유 골드 × φ 소비가 매일 2.1억 이상 적립을 만들고 생성이 늘수록 늘어남'],
  ['실제 적립 경로 (기록 소각 − 기부)의 1% = 하루', E8((ENH + GACHA + OTH) * FUND), '', `econ_day 4.6일 금고 증가 하루 ${E8((Z.fund - A.fund) / days)}억과 비교`],
  ['지금 잔액', E8(V0), '', 'village.fund'],
  ...['s100', 's75', 's50', 's25', 'topA', 'topB', 'topC'].flatMap(k => Object.entries(PATHS).map(([pk, p]) => [`180일 금고 (유지 · 안 씀) — ${SC[k].n} · ${p.n}`, E8(RES[`${pk}.${k}.1`][180].V), E8(RES[`${pk}.${k}.1`][180].acc), '왼쪽 = 잔액(지금 잔액 포함), 오른쪽 = 새 적립만']))
];
csv('v1_예전예측_재대조.csv', ['항목', '억 (또는 최소)', '억 (최대 / 새 적립)', '설명'], rec);
json('v1b2_결과.json', { perDay: { C_REC, ENH, GACHA, GIVE, OTH, H, D, L }, M0, V0, topShare: { enh: shE, gacha: shG, n: top.length }, growth180: growth(180), RES });
console.log('하루 기록 생성', E8(C_REC), '· 강화', E8(ENH), '· 뽑기', E8(GACHA), '· 기타', E8(OTH), '· 기부', E8(GIVE), '· 도둑 지급', E8(H), '· 정직', E8(D));
console.log('상위 몫 강화', shE.toFixed(3), '뽑기', shG.toFixed(3), '· 생성 증가 180일 ×', growth(180).toFixed(2));
for (const k of Object.keys(SC)) console.log(SC[k].n, '| 180일 보유(포함, 그대로)', E8(RES[`flat.${k}.1`][180].M), '· (제외)', E8(RES[`flat.${k}.0`][180].M), '· 금고', E8(RES[`flat.${k}.1`][180].V), '/ 증가 경로 금고', E8(RES[`grow.${k}.1`][180].V));
