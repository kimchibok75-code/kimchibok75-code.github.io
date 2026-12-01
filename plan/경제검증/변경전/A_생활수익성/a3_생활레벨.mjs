// §11 생활 레벨 성장: 분야별 Lv.1→100 시간 (시간당 기본 경험치 상한 120, 30초에 1개) · 장비 단계 · 보너스(0 · 90 · 210% + 실제 최대) · 상한에 깎이는 몫 · 제작 레벨 비용 · 부자/보통 · 여러 분야 동시
// 실행: node a3_생활레벨.mjs → a3_보너스_최대.csv · a3_채집_레벨시간.csv · a3_채집_진행_부자보통.csv · a3_제작_레벨비용.csv · a3_여러분야_동시.csv · a3_상한_토큰시험.csv
import * as CR from '../../../assets/js/game-craft.js';
import { R, L, csv, condFx } from './lib.mjs';
const T100 = L.LXP_TOTAL[100], CAP = L.LIFE_BUCKET.max;   // 75,670 · 120
// ── 1) 생활 경험치 보너스: 실제 함수 lifeXpBonus로 '최대'를 계산 (영구 + 기간제)
const B = [['구성', '보너스 %', '설명']];
{
  const c = condFx('max', 200, 'fish').c, now = Date.now();
  c.gfx = {}; c.life.buff = null; c.life.wbl = 0;
  const perm0 = L.lifeXpBonus(c, now, 'fish'); B.push(['영구 (모든 스킨 · 레이드 스킨 Lv10 · 모든 칭호 · 도감 · 테마, 장비 옵션 없음)', perm0, '스킨 · 칭호 expP 합']);
  for (const s of ['armor', 'hat', 'shoes', c.cls]) c.equip[s] = { ...(c.equip[s] || R.makeItem(s)), o: [['expP', R.OPT_MAX.expP]] };
  const perm = L.lifeXpBonus(c, now, 'fish'); B.push(['+ 장비 옵션 경험치 20% × 4칸 (방어구 3 + 무기)', perm, 'OPT_MAX.expP 20']);
  c.gfx = {}; for (const v of R.VILLAGE) for (const [k, x] of Object.entries(v.fx)) c.gfx[k] = (c.gfx[k] || 0) + x;
  const vill = L.lifeXpBonus(c, now, 'fish'); B.push(['+ 공동 건설 전부', vill, '']);
  c.life.buff = { k: 'golden', until: now + 3600e3, fx: R.wishBuff('golden', 200).fx }; c.life.wbl = now + 60e3;
  const buff = L.lifeXpBonus(c, now, 'fish'); B.push(['+ 분수 황금기 + 분수의 축복', buff, '']);
  c.gfx.expP = (c.gfx.expP || 0) + R.FAKE_LIVE.fx.expP; const fake = L.lifeXpBonus(c, now, 'fish'); B.push(['+ 방송하는 척 (매일 21~23시)', fake, 'FAKE_LIVE expP 50']);
  c.gfx.expP += R.LIVE_FX.expP - R.FAKE_LIVE.fx.expP + 25; const live = L.lifeXpBonus(c, now, 'fish'); B.push(['+ 진짜 방송(100) + 마을 사건 몬스터 대이동(25)', live, 'LIVE_FX expP 100 · 사건 expP 25']);
  B.push(['+ 생활 전용 상한 (도구 스킨 · 장신구 · 가구 · 요리)', live + L.LIFE_BONUS_NEW_CAP, `LIFE_BONUS_NEW_CAP ${L.LIFE_BONUS_NEW_CAP}`]);
  globalThis.MAXB = { perm: perm + L.LIFE_BONUS_NEW_CAP, all: live + L.LIFE_BONUS_NEW_CAP };
}
csv('a3_보너스_최대.csv', B);
// ── 2) 채집 분야별 시간당 기본 경험치 (단계마다, a1 · a2와 같은 가정)
const CASTS = 313, WALK = 10;
const base = {
  fish: t => CASTS * R.fishHit(t, {}) * R.LIFE_XP_EACH.fish,
  farm: t => R.farmPlots(t) * 3600 / (Math.ceil(180 * (1 - R.HOES[t][3])) + 3) * R.LIFE_XP_EACH.farm,
  wood: t => 3600 / (R.GATHER.tree.sec / (1 + L.TOOLS[t].spd / 100) + WALK) * R.LIFE_XP_EACH.wood,
  mine: t => 3600 / (R.GATHER.rock.sec / (1 + L.TOOLS[t].spd / 100) + WALK) * R.LIFE_XP_EACH.mine,
};
const BON = [0, 90, 210, Math.round(globalThis.MAXB.all)];
const lv = [['분야', '장비 단계(고정)', '기본 경험치/h(상한 전)', '상한 뒤', '상한에 깎이는 몫 %', ...BON.map(b => `Lv.100까지 시간 (보너스 +${b}%)`), '상한이 없을 때 시간(+0%)']];
for (const k of ['fish', 'farm', 'wood', 'mine']) for (const t of [0, 4, 7, 9]) {
  const b0 = base[k](t), b1 = Math.min(CAP, b0);
  lv.push([L.LIFE_INFO[k].n, t + 1, Math.round(b0), Math.round(b1), Math.max(0, (1 - CAP / b0) * 100), ...BON.map(b => Math.round(T100 / (b1 * (1 + b / 100)))), Math.round(T100 / b0)]);
}
csv('a3_채집_레벨시간.csv', lv);
// ── 3) 진행 시뮬 (낚시 · 농사): 단계는 생활 Lv 조건(GEAR_LLV)과 돈이 되면 올림. 캐릭터 Lv.200 (레벨 제한 없음).
//   부자: 돈 제한 없음 · 보통: 그 분야로 번 돈(보통 조건)만으로 삼 (다른 수입 없음 = 가장 느린 경우)
const gearCost = t => R.GEAR_GOLD.rod[t] + R.GEAR_GOLD.bait[t];
import fs from 'node:fs';
const readCsv = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8').replace(/^﻿/, '').trim().split(/\r?\n/).map(l => l.split(','));
const incomeOf = (file) => { const rows = readCsv(file); const h = rows[0], ci = h.indexOf('조건'), mi = h.indexOf('MC 평균'); const o = {}; for (const r of rows.slice(1)) if (r[ci] === '보통') o[+r[0] - 1] = +r[mi]; return o; };
const INC = { fish: incomeOf('a1_낚시_단계별.csv'), farm: incomeOf('a1_농사_단계별.csv') };
const prog = [['분야', '유형', '보너스 %', '도달 시간 Lv.30', 'Lv.50', 'Lv.75', 'Lv.90', 'Lv.100', '10단계 산 시각(h)', '그때까지 번 골드', '상한에 버린 기본 경험치 합']];
for (const k of ['fish', 'farm']) for (const rich of [true, false]) for (const bon of [0, 90, 210]) {
  let xp = 0, t = 0, gold = 0, h = 0, lost = 0, t10 = null; const dt = 1 / 60, at = {};
  while (xp < T100 && h < 20000) {
    while (t < 9 && L.lifeLv(xp) >= R.GEAR_LLV[t + 1] && (rich || gold >= gearCost(t + 1))) { t++; if (!rich) gold -= gearCost(t); if (t === 9) t10 = h; }
    const b0 = base[k](t), b1 = Math.min(CAP, b0); lost += Math.max(0, b0 - CAP) * dt;
    xp += b1 * (1 + bon / 100) * dt; gold += INC[k][t] * dt; h += dt;
    for (const m of [30, 50, 75, 90, 100]) if (!at[m] && L.lifeLv(xp) >= m) at[m] = h;
  }
  prog.push([L.LIFE_INFO[k].n, rich ? '부자(돈 무제한)' : '보통(이 분야 수입만)', bon, ...[30, 50, 75, 90, 100].map(m => Math.round(at[m] || 0)), t10 == null ? '못 삼' : Math.round(t10), Math.round(gold), Math.round(lost)]);
}
csv('a3_채집_진행_부자보통.csv', prog);
// ── 4) 제작 레벨 비용: 그 레벨에서 열린 제작법 중 '경험치 1당 원가'가 가장 싼 것으로 (가공품도 그 건물 분야 경험치를 줌)
//   원가 = recB (재료 기준 가치 + 수수료). 시간은 상한 120/h 때문에 Lv.100까지 630.6h(+0%) 고정. 실제 제작 시간이 상한보다 빠른지도 봄
const cr = [['분야', '레벨 구간', '가장 싼 제작법', '그 제작법 잠금(분야 · Lv)', '한 개 원가', '한 개 기본 경험치', '경험치 1당 원가', '구간 필요 경험치', '구간 원가(보너스 0%)', '구간 원가(+210%)', '그중 수수료 골드(+0%)', '한 시간 제작 가능 기본 경험치(대기열 1칸)', '구간 시간 h(+0%, 상한)']];
for (const sk of ['furn', 'acc', 'cook']) {
  const list = CR.RECIPES.filter(r => CR.CRAFT_OF[r.bld] === sk && !r.ld);
  for (const [a, b] of [[0, 20], [20, 40], [40, 60], [60, 80], [80, 100]]) {
    // 잠금: 가공품은 공방 = 벌목 · 세공소 = 채광 레벨, 장신구 · 가구 · 요리는 그 제작 레벨 → 둘 다 같은 레벨이라고 가정
    const open = list.filter(r => r.min <= a), best = open.sort((x, y) => CR.recB(x) / CR.craftXp(x) - CR.recB(y) / CR.craftXp(y))[0];
    const per = CR.recB(best) / CR.craftXp(best), need = L.LXP_TOTAL[b] - L.LXP_TOTAL[a], fee = best.fee / CR.craftXp(best) * need;
    cr.push([L.LIFE_INFO[sk].n, `${a}~${b}`, best.n, `${L.LIFE_INFO[CR.recSk(best)].n} ${best.min}`, Math.round(CR.recB(best)), CR.craftXp(best), Math.round(per), need, Math.round(per * need), Math.round(per * need / 3.1), Math.round(fee), Math.round(3600 / best.sec * CR.craftXp(best) * best.qty / best.qty), Math.round(need / CAP * 10) / 10]);
  }
}
csv('a3_제작_레벨비용.csv', cr);
// ── 5) 여러 분야 동시 (분야마다 상한이 따로라서 병렬이면 합계가 늘어남)
const par = [['방식', '같이 오르는 분야', '분야별 기본 경험치/h (상한 뒤)', '합계 기본 경험치/h', '7분야 Lv.700까지 시간 h(+0%)', '+210%면 h']];
const both = { fish: Math.min(CAP, 313 * (1 - (30 + 18) / (90 + 45)) * .99 * .5), farm: Math.min(CAP, 9 * 3600 / (90 + 45) * .55) };
const sv = R.saverRates(['farm', 'tree', 'rock', 'fish', 'sea']), svx = { wood: sv.trees * .4, mine: sv.rocks * .45, fish: sv.casts * .99 * .5, farm: sv.harvest * 9 * .55 };
const scen = [
  ['직접 낚시만 (10단계)', { fish: Math.min(CAP, base.fish(9)) }],
  ['직접 낚시 + 농사 같이 (10단계)', both],
  ['화면 보호기 전체 체크 (낚시 · 농사 · 벌목 · 채광)', Object.fromEntries(Object.entries(svx).map(([k, v]) => [k, Math.min(CAP, v)]))],
  ['직접 낚시+농사 + 제작 대기열 3곳 (매시간 받기)', { ...both, furn: CAP, acc: CAP, cook: CAP }],
  ['보호기 전체 + 제작 대기열 3곳', { ...Object.fromEntries(Object.entries(svx).map(([k, v]) => [k, Math.min(CAP, v)])), furn: CAP, acc: CAP, cook: CAP }],
];
for (const [n, m] of scen) {
  const tot = Object.values(m).reduce((a, b) => a + b, 0), worst = Math.max(...Object.values(m).map(v => T100 / v)), rest = 7 - Object.keys(m).length;
  par.push([n, Object.keys(m).map(k => L.LIFE_INFO[k].n).join(' · '), Object.entries(m).map(([k, v]) => `${L.LIFE_INFO[k].n} ${Math.round(v)}`).join(' · '), Math.round(tot), rest ? `${Math.round(worst)} (나머지 ${rest}분야는 따로)` : Math.round(worst), Math.round(worst / 3.1)]);
}
csv('a3_여러분야_동시.csv', par);
// ── 6) 상한 토큰 시험 (실제 lifeGain 함수): 새 캐릭터 · 한꺼번에 받기 · 1시간마다 받기 · 오래 쉬고 받기 · fast 인자
const tk = [['시험', '결과']];
const fresh = () => { const c = R.newCharacter(); c.life = R.fixLife(c.life); return c; };
{ const c = fresh(), t0 = 1e12; const g = L.lifeGain(c, 'furn', 5000, t0, 0); tk.push(['새 캐릭터가 바로 기본 5,000 받기', `받음 ${g.got} · 깎임 ${g.cut} (처음 통 = ${CAP})`]); }
{ const c = fresh(), t0 = 1e12; L.lifeGain(c, 'furn', 1, t0, 0); const g = L.lifeGain(c, 'furn', 20000, t0 + 10 * 3600e3, 0); tk.push(['10시간 제작을 모아서 한 번에 받기 (기본 20,000)', `받음 ${g.got} · 깎임 ${g.cut} → 통 최대 ${CAP}만 받음 (쌓아 두면 손해)`]); }
{ const c = fresh(), t0 = 1e12; let s = 0; L.lifeGain(c, 'furn', CAP, t0, 0); for (let h = 1; h <= 10; h++) s += L.lifeGain(c, 'furn', 2000, t0 + h * 3600e3, 0).got; tk.push(['1시간마다 받기 10번 (매번 기본 2,000)', `합계 ${s} = 시간당 ${s / 10}`]); }
{ const c = fresh(), t0 = 1e12; L.lifeGain(c, 'fish', CAP, t0, 0); let s = 0; for (let i = 1; i <= 3600; i++) s += L.lifeGain(c, 'fish', .5, t0 + i * 1000, 0)?.got || 0; tk.push(['1초마다 0.5씩 1시간 (통을 먼저 비움)', `받음 ${s} (기대 120 근처, 소수 나머지 r 포함)`]); }
{ const c = fresh(), t0 = 1e12; L.lifeGain(c, 'fish', CAP, t0, 0); const g = L.lifeGain(c, 'fish', 1000, t0 + 360e3, 0, 10); tk.push(['fast=10 (테스트 서버 10배속 인자)으로 6분 뒤', `받음 ${g.got} → 서버는 fast를 lf5(b)=b._local일 때만 10으로 줌 (_로 시작하는 값은 요청에서 지워지고, 주소가 localhost일 때만 서버가 붙임)`]); }
{ const c = fresh(), t0 = 1e12; L.lifeGain(c, 'fish', CAP, t0, 0); const g = L.lifeGain(c, 'fish', 1000, t0 - 3600e3, 0); tk.push(['시계를 거꾸로 (now가 더 이른 요청)', `받음 ${g?.got} (dt = max(0, …)라 안 참)`]); }
{ const c = fresh(), t0 = 1e12; const g1 = L.lifeGain(c, 'fish', 100, t0, 300); tk.push(['보너스 300%일 때 기본 100', `받음 ${g1.got} (상한은 기본 경험치에만, 보너스는 그 뒤에 곱함)`]); }
csv('a3_상한_토큰시험.csv', tk);
console.log('최대 보너스', globalThis.MAXB);
for (const r of prog.slice(1)) console.log(r.join(' | '));
