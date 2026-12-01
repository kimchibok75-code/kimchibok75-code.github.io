// 3) 전설 물고기 공급 저 150 · 중 300 · 고 400 (한 달) × 구매 방식 (1인 독점 / 일반 상위 구매자 / 최상위 균등 / 혼자 자급)
//    × 30 · 90 · 180 · 365일 → 미식 스펙 (s공식 cur/lin × 상한 A/B5/B10) → Lv.200 사냥 골드 · 레이드(보스) 피해 · 경험치
//    02_결과.json의 '요리 1개당 원시값 평균'을 씀 (먼저 02를 돌릴 것). 큰 수는 기대값(원시값 = 1개당 × 개수)에 연착륙을 적용
// 실행: node "plan/경제검증/F_재검증/미식/03_공급_시나리오.mjs"
import { R, LG, K, csv, json, readJson, r0, r2, r3, r4, legendFishPerCast, legendCropPerPlant, CAST_H, HARV_H_PLOT, OPS, SOFTS, BASE, mk, addFx, applySoft, HUNT_GOLD_H, HUNT_H_DAY, CRAFT_LV, LD_SEC, REC_BY } from './common.mjs';
import { CRAFT } from '../../../../assets/js/game-craft.js';
const J = readJson('02_결과.json'), PD = J.perDish;

// ── A) 공급 근거: 장비 단계별 전설 확률 → 운영 낚시량에 대입
const tierRows = []; let pU = 0, nU = 0;
for (let t = 0; t <= 9; t++) { const pf = legendFishPerCast(t, t), pc = legendCropPerPlant(t, t), n = OPS.rodDist[t + 1] || 0; pU += pf * n; nU += n;
  tierRows.push([t + 1, n, (pf * 100).toFixed(4), (pc * 100).toFixed(4), r2(pf * CAST_H), r2(pf * 300), r2(pf > 0 ? 1 / (pf * CAST_H) : Infinity), r0(OPS.castDay * 30 * pf)]); }
pU /= nU;
const pHi = (legendFishPerCast(7, 7) * 2 + legendFishPerCast(8, 8) * 4 + legendFishPerCast(9, 9) * 4) / 10;   // 장비 Lv8 이상 10명만 낚는다고 볼 때
const evid = [
  ['운영 하루 낚시 (4.6일 실측)', r0(OPS.castDay)], ['운영 하루 수확 (실측)', r0(OPS.harvDay)],
  ['낚싯대 분포 그대로 (사람 수 가중) 평균 전설/던짐 %', (pU * 100).toFixed(4)], ['→ 한 달 전설 물고기', r0(OPS.castDay * 30 * pU)],
  ['장비 Lv8 이상 10명이 다 낚는다고 볼 때 %', (pHi * 100).toFixed(4)], ['→ 한 달 전설 물고기', r0(OPS.castDay * 30 * pHi)],
  ['모두 장비 Lv10이라고 볼 때 → 한 달', r0(OPS.castDay * 30 * legendFishPerCast(9, 9))],
  ['한 달 150마리에 필요한 평균 전설/던짐 %', (150 / (OPS.castDay * 30) * 100).toFixed(4)], ['한 달 300마리', (300 / (OPS.castDay * 30) * 100).toFixed(4)], ['한 달 400마리', (400 / (OPS.castDay * 30) * 100).toFixed(4)],
  ['1위 유저 하루 던짐 (19일 실측)', r0(OPS.top1CastDay)], ['→ 장비 Lv10이면 한 달 자급 전설 물고기', r0(OPS.top1CastDay * 30 * legendFishPerCast(9, 9))],
  ['손 낚시 속도 어림 (입질 평균 7.8초 + 쿨 3초 + 반응 1초)', '약 300번/h'], ['화면 보호기 가정 SAVER.life.casts', CAST_H + '번/h'],
];
csv('03a_공급_근거_장비별.csv', ['장비Lv', '운영인원(낚싯대)', '전설물고기/던짐 %', '전설작물/수확 %', '전설물고기/시간(130번)', '전설물고기/시간(손 300번)', '물고기1마리_시간(h,130번)', '운영낚시량 전부 이 단계면 한달'], tierRows);
csv('03b_공급_근거_요약.csv', ['항목', '값'], evid);

// ── B) 제작 병목: 대기열 칸 CRAFT.queue(3, 생활 합 175 이상 4) · 개당 30분 × (1 − 0.3 × 요리Lv/100)
const minPer = LD_SEC / 60 * (1 - CRAFT_LV.time);   // 요리 Lv100 = 21분
const cap = h => h * 60 / minPer + CRAFT.queue;     // 하루 접속 h시간이면 만들 수 있는 수 (접속 중엔 계속 채움 + 끈 동안 칸 3개)
const bott = [];
for (const L of [150, 300, 400]) { const perDay = L / 30; bott.push([L, r2(perDay), r2(Math.max(0, (perDay - CRAFT.queue) * minPer / 60)), r2(cap(HUNT_H_DAY)), r2(perDay / cap(HUNT_H_DAY) * 100) + '%', r2(CRAFT.queue * minPer) + '분마다 채워야 함']); }
csv('03c_제작병목.csv', ['한달 전설물고기(=요리)', '하루 요리 수', '독점자가 직접 요리할 때 필요한 하루 접속(h, 요리Lv100)', '1명 하루 최대(6.2h 접속)', '1명 용량 대비', '비고'], bott);

// ── C) 구매 방식 × 기간 → 먹은 수
const BUY = [   // [이름, 공급 중 몫(null = 자급), 1개당 원시값 표 (시장 = 무작위 짝, 자급 = 똑똑한 짝)]
  ['1인 독점 (시장 공급 100%)', 1, 'random'], ['일반 상위 구매자 (1위 몫 25%)', .25, 'random'], ['최상위 12명 균등 (8.3%)', 1 / 12, 'random'], ['혼자 자급 (1위 유저 낚시량, 장비 Lv10)', null, 'smart'],
];
const selfMonth = OPS.top1CastDay * 30 * legendFishPerCast(9, 9);
const DAYS = [30, 90, 180, 365];
// 대표 캐릭터 3직업 · 기존 효과 낮음/높음
const CH = ['sword', 'bow', 'staff'].map(cls => mk(cls, 200));
function impact(gm, bn) {
  const B = BASE[bn]; let h = 0, rd = 0, gl = 0;
  for (const c of CH) { const D0 = R.derive(c, { fx: B, nb: false }), D1 = R.derive(c, { fx: addFx(B, gm), nb: false }), r0_ = R.raidDps(D0), r1 = R.raidDps(D1);
    const hunt = (r1 / (1 + D1.bossP / 100)) / (r0_ / (1 + D0.bossP / 100)), g = (100 + D1.goldB) / (100 + D0.goldB);
    h += (Math.pow(hunt, .5) * g - 1) * 100; rd += (r1 / r0_ - 1) * 100; gl += (g - 1) * 100; }
  return { hunt: h / 3, raid: rd / 3, gold: gl / 3 };
}
const rows = [], lv200 = [];
const dayGold = HUNT_GOLD_H['Lv170+'] * HUNT_H_DAY;
for (const L of [150, 300, 400]) for (const [bn, share, pair] of BUY) {
  if (share == null && L !== 150) continue;   // 자급은 공급 시나리오와 무관 → 한 번만
  const perMonth = share == null ? selfMonth : L * share;
  for (const days of DAYS) {
    const N = perMonth * days / 30;
    for (const mode of ['cur', 'lin']) {
      const per = PD[`${mode}_${pair}`], raw = Object.fromEntries(K.map(k => [k, per[k] * N])), costSum = per.cost * N;
      for (const [sn, soft] of Object.entries(SOFTS)) {
        const ap = applySoft(raw, soft);
        rows.push([share == null ? '자급' : L, bn, days, r0(N), mode, sn, r2(costSum / 1e8), r3(ap.atkP), r3(ap.goldP), r3(ap.bossP), r3(ap.crit), r3(ap.spdP), r3(ap.lucky), r3(raw.atkP), r3(raw.expP), r3(ap.expP)]);
        if (days === 365 || days === 180 || (days === 30 && share === 1)) {
          const gmNoExp = { ...ap }; delete gmNoExp.expP;   // Lv.200: 경험치는 0 (addExp가 막음)
          for (const base of ['낮음', '높음']) { const I = impact(gmNoExp, base);
            lv200.push([share == null ? '자급' : L, bn, days, r0(N), mode, sn, base, r2(I.hunt), r2(dayGold * I.hunt / 100 / 1e4), r2(I.raid), r2(I.gold), r3(ap.expP), r2(costSum / 1e8), r2(costSum / (dayGold * Math.max(1e-9, I.hunt / 100)))]); }
        }
      }
    }
  }
}
csv('03d_시나리오_누적.csv', ['한달공급(전설물고기)', '구매방식', '일수', '먹은수', 's공식', '상한안', '재료값합계(억)', '공격력%(적용)', '골드%', '보스%', '치명%p', '이동%', '대박%p', '공격력_원시값', '경험치_원시값', '경험치_적용값'], rows);
csv('03e_Lv200_사냥영향.csv', ['한달공급', '구매방식', '일수', '먹은수', 's공식', '상한안', '기존효과가정', '사냥수입증가%(α0.5, 3직업평균)', 'Lv170+ 하루 사냥골드 증가(만)', '레이드(보스 포함) 피해 증가%', '골드배율 증가%', '경험치_적용값(Lv200은 효과 0)', '재료값합계(억)', '본전 일수(재료값 ÷ 하루 증가)'], lv200);

// ── D) 구매 비용 vs 사냥 수입 (독점)
const costRows = [];
for (const L of [150, 300, 400]) for (const mode of ['cur', 'lin']) { const c = PD[`${mode}_random`].cost * L; costRows.push([L, mode, r2(c / 1e8), r2(dayGold * 30 / 1e8), r2(c / (dayGold * 30) * 100) + '%', r2(c / dayGold)]); }
csv('03f_독점_구매비용.csv', ['한달공급', 's공식', '한달 재료값(억, 판매가 기준)', 'Lv170+ 한달 사냥 골드(억, 하루 6.2h)', '사냥 수입 대비', '사냥 며칠치'], costRows);
json('03_결과.json', { selfMonth, pU, pHi, minPer });
console.log(evid.map(r => r.join(': ')).join('\n'));
console.log(bott.map(r => r.join(' | ')).join('\n'));
console.log(costRows.map(r => r.join(' | ')).join('\n'));
console.log(lv200.filter(r => r[2] === 365 && r[6] === '낮음').map(r => r.join(' | ')).join('\n'));
