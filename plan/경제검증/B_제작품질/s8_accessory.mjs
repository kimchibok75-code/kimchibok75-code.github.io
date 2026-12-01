// §8 장신구: 칸 비용 · 세트 비용 · 14일 교체 · 품질별 실제 전투 효율(서버 사냥 계산) · 유형별 유지비 · 제작자 수익 · 수급. node s8_accessory.mjs [세트표본=300] [사냥시간=1]
import { writeFileSync } from 'node:fs';
import { C, LF, MK, R, LIFE_DATA, csv, r0, r2, r4, oddsAt, QIDS, QN, stats, matV } from './lib.mjs';
const H = await import('../../../game-worker/src/hunt.js');
const NS = +(process.argv[2] || 300), HOURS = +(process.argv[3] || 1);
const { REC_BY, RECIPES, recB, rollAcc, evalOf, ACC_BY, salvageOf } = C;
const { ACC_SLOTS, ACC_OPT, accFx, derive, raidDps, raidDerive, newCharacter, totalPoints, makeItem, SKILLS, SK_NEED, FIELDS } = R;
// 1) 칸 늘리기
const slotRows = []; let acc = 0; LIFE_DATA.slots.forEach((s, i) => { acc += s.cost; slotRows.push({ 산횟수: s.i, 칸수: 6 + s.i, 이번값: s.cost, 누적: acc, 전투상한배율: r4(R.accCapMul(6 + s.i)) }); });
csv('8_장착칸_비용.csv', slotRows);
// 2) 부위마다 가장 싼 제작법 (전체 · 전투 성향)
const SLOT_OF = r => ACC_BY[r.out].slot, focus = r => (r.hunt ? 'combat' : ACC_BY[r.out].focus);
const accR = RECIPES.filter(r => r.acc), cheap = {}, cheapC = {};
for (const r of accR) { const t = SLOT_OF(r), B = recB(r); if (!cheap[t] || B < recB(cheap[t])) cheap[t] = r; if (focus(r) === 'combat' && (!cheapC[t] || B < recB(cheapC[t]))) cheapC[t] = r; }
const SL17 = Object.entries(ACC_SLOTS).flatMap(([t, [, mx]]) => Array(mx).fill(t)), SL6 = Object.entries(ACC_SLOTS).flatMap(([t, [b]]) => Array(b).fill(t));
const SL10 = [...SL6, 'ring', 'ring', 'brace', 'neck'];
// 3) 전투 효율: 실제 서버 사냥 계산(hunt.settle) + raidDps. 세트 = 품질 q의 '전투 성향 가장 싼 장신구'를 칸마다 무작위로 굴리되, 같은 품질에서 '좋은 것 고르기'(10개 중 전투 점수 최고)
const MAIN = { sword: 'str', bow: 'dex', staff: 'int' }, JOB = { sword: 'paladin', bow: 'wildhunter', staff: 'warlock' };
const cscore = o => o.reduce((a, x) => a + (ACC_OPT[x.k]?.group === 'combat' ? (C.OPT_W[x.k] || .8) * x.v / ACC_OPT[x.k].max : 0), 0);
let seed = 0;
function setOf(slots, q, pick = 10) {
  const odds = QIDS.map(k => [k, k === q ? 1 : 0]);
  return slots.map((t, i) => { const r = cheapC[t]; let best = null; for (let j = 0; j < pick; j++) { const x = rollAcc(null, r, 's8|' + (seed++), 0, odds); if (!best || cscore(x.o) > cscore(best.o)) best = x; } return { uuid: 'a' + i, tpl: r.out, slot: t, data: { ...best } }; });
}
function make(cls, L, items, slotsOpen) {
  const c = newCharacter(); c.cls = cls; c.lv = L; c.exp = 0; c.str = c.dex = c.int = c.luk = 5; c[MAIN[cls]] += totalPoints(L);
  const g = L >= 170 ? 'myth' : L >= 150 ? 'legend' : L >= 100 ? 'epic' : 'rare', enh = L >= 170 ? 20 : L >= 150 ? 17 : L >= 100 ? 14 : 10, sk = L >= 150 ? 10 : L >= 100 ? 9 : 7, st = L >= 150 ? 9 : L >= 100 ? 8 : 6;
  for (const s of ['sword', 'bow', 'staff', 'hat', 'armor', 'shoes']) { c.equip[s] = makeItem(s, st, g, null, []); c.enh[s] = enh; }
  c.life.sk = {}; for (const s of SKILLS) if (s.cls === cls) c.life.sk[s.id] = SK_NEED[sk - 1];
  if (L >= 100) c.life.jc = { job: JOB[cls], sk: { [JOB[cls]]: L >= 120 ? 7 : L >= 110 ? 3 : 1 }, n: 1, at: 0 };
  const extra = Math.max(0, slotsOpen - 6); c.life.accBuy = { ring: Math.min(8, extra), brace: Math.min(2, Math.max(0, extra - 8)), neck: Math.max(0, Math.min(1, extra - 10)) };
  if (items) { c._acc = items; c.life.jw = {}; for (const it of items) (c.life.jw[it.slot] ||= []).push(it.uuid); }
  c.potAt = 40; c.hp = derive(c).maxHp; return c;
}
const fieldOf = L => FIELDS.reduce((a, f, i) => (f.min <= L ? i : a), 0);
function hunt(c, L) { const fi = fieldOf(L); let at = 1e12, kills = 0, gold = 0; c.pots = { s: 40, l: 20, xl: 10 }; H.startHunt(c, fi, at);
  for (let t = 0; t < HOURS * 3600; t += 30) { at += 30000; const g0 = c.gold; const o = H.settle(c, at); kills += o.kills || 0; gold += (c.gold - g0); c.lv = L; c.exp = 0; if (o.died) { c.hp = derive(c).maxHp; H.startHunt(c, fi, at); } if (t % 600 === 0) c.pots = { s: 40, l: 20, xl: 10 }; }
  return { kills: kills / HOURS, gold: gold / HOURS }; }
const CASES = [['없음', null, 6], ['6칸 보통', ['normal', SL6], 6], ['6칸 우수함', ['good', SL6], 6], ['10칸 뛰어남', ['great', SL10], 10], ['17칸 뛰어남', ['great', SL17], 17], ['17칸 걸작', ['master', SL17], 17], ['17칸 전설', ['legend', SL17], 17]];
const eff = [];
for (const L of [60, 120, 170]) for (const cls of ['sword', 'bow', 'staff']) { let base;
  for (const [nm, spec, so] of CASES) { const runs = [];
    for (let k = 0; k < 4; k++) { const items = spec ? setOf(spec[1], spec[0]) : null, c = make(cls, L, items, so), h = hunt(c, L); runs.push({ ...h, dps: raidDps(derive(c)), raid: raidDps(raidDerive(c)), fx: accFx(c) }); }
    const av = k => runs.reduce((a, x) => a + x[k], 0) / runs.length, row = { Lv: L, 직업: L >= 100 ? JOB[cls] : cls, 경우: nm, 시간당처치: r0(av('kills')), 시간당골드_시뮬: r0(av('gold')), 초당피해: r0(av('dps')), 레이드피해: r0(av('raid')) };
    if (!spec) base = row; else { row['처치%'] = r2((row.시간당처치 / base.시간당처치 - 1) * 100); row['골드%'] = r2((row.시간당골드_시뮬 / base.시간당골드_시뮬 - 1) * 100); row['피해%'] = r2((row.초당피해 / base.초당피해 - 1) * 100); row['레이드%'] = r2((row.레이드피해 / base.레이드피해 - 1) * 100); }
    row.효과 = JSON.stringify(runs[0].fx); eff.push(row); console.log(JSON.stringify(row)); } }
csv('8_품질별_전투효율.csv', eff);
// 4) 세트 비용: 시장 매수(평가가치 중앙 = V, 하한 0.5V, 상한) · 직접 제작(숙련 60/100, 그 품질 이상 1개 원가)
const vMed = {}; for (const t of Object.keys(ACC_SLOTS)) for (const q of QIDS) { const r = cheapC[t], B = recB(r), a = []; for (let i = 0; i < 5000; i++) a.push(evalOf(r.out, rollAcc(null, r, 'v|' + t + q, i, QIDS.map(k => [k, k === q ? 1 : 0])))); vMed[t + q] = stats(a).median; }
const pGe = (s, q) => { const o = oddsAt(s), i = QIDS.indexOf(q); return o.slice(i).reduce((a, x) => a + x[1], 0); };
const setCost = (slots, q, mode, s) => slots.reduce((a, t) => { const r = cheapC[t], B = recB(r); if (mode === 'V') return a + vMed[t + q]; if (mode === 'lo') return a + Math.ceil(vMed[t + q] * .5); if (mode === 'hi') return a + MK.mkPriceRange({ kind: 'inst', item: r.out, data: { q } }, vMed[t + q])[1]; return a + B / pGe(s, q); }, 0);
// 유형 (E_운영현황 2026-11-30): 사냥 시간당 골드 중앙 · 하루 총수입 추정 = 시간당 × 9.6시간(사냥 총액 맞춤) ÷ 0.347(사냥 몫)
const TYPES = [['신규 Lv<50', 99360, 'normal', SL6], ['일반 Lv50~99', 696270, 'good', SL6], ['중위 Lv100~149', 5974290, 'great', SL10], ['상위 Lv150~179', 22578270, 'master', SL17], ['최상위 Lv180+', 40248300, 'legend', SL17], ['최상위 · 걸작만', 40248300, 'master', SL17]];
const keep = [];
for (const [nm, hr, q, sl] of TYPES) { const day = hr * 9.6 / .347, slotC = LIFE_DATA.slots.slice(0, sl.length - 6).reduce((a, s) => a + s.cost, 0);
  const V = setCost(sl, q, 'V'), lo = setCost(sl, q, 'lo'), hi = setCost(sl, q, 'hi'), m60 = setCost(sl, q, 'mk', .6), m100 = setCost(sl, q, 'mk', 1);
  keep.push({ 유형: nm, 사냥시간당골드: hr, 하루총수입추정: r0(day), 칸수: sl.length, 품질: QN[q], 칸늘리기_1회비용: slotC, '세트_평가가치(V)': r0(V), 세트_하한가: r0(lo), 세트_상한가: r0(hi), 세트_직접제작_숙련60: r0(m60), 세트_직접제작_숙련100: r0(m100),
    '14일교체_하루비용(V)': r0(V / 14), '하루비용÷하루수입%(V)': r2(V / 14 / day * 100), '하루비용÷하루수입%(상한)': r2(hi / 14 / day * 100), '하루비용÷하루수입%(제작60)': r2(m60 / 14 / day * 100), '세트V = 사냥 몇 시간': r2(V / hr), '칸늘리기 = 사냥 몇 시간': r2(slotC / hr) }); }
csv('8_유형별_유지비.csv', keep);
// 5) 제작자 기대 수익 (1회 제작당, 숙련별): 모든 결과를 평가가치(V) · 하한가로 판다고 볼 때 vs 원가 / 수요가 받쳐 주는지
const crafter = [];
for (const id of ['make_ear_copper', 'make_ring_copper', 'make_ring_copper_drop_canyon', 'make_brace_wood_sap', 'make_ear_library']) { const r = REC_BY[id], B = recB(r), salv = salvageOf(id).reduce((a, [k, q]) => a + matV(k) * q, 0);
  for (const lv of [0, 60, 100]) { const odds = oddsAt(lv / 100); let ev = 0, evLo = 0; const n = 100000; for (let i = 0; i < n; i++) { const x = rollAcc(null, r, 'cr|' + id + lv, i, odds), v = evalOf(r.out, { b: B, ...x }); ev += v; evLo += Math.ceil(v * .5); }
    crafter.push({ 제작법: id, 숙련Lv: lv, 원가: B, '1회 평균 V': r0(ev / n), '1회 평균 하한가': r0(evLo / n), '수익(V로 팜, 수수료 뒤)': r0(ev / n * .95 - B), '수익(하한가)': r0(evLo / n * .95 - B), '분해만 할 때 손실': r0(salv - B) }); } }
csv('8_제작자_기대수익.csv', crafter);
// 6) 수급: 수요 = 활동 유저 × 칸 ÷ 14일, 공급 = 제작자 1명이 하루 만들 수 있는 수 (대기열 · 재료 채집 시간)
const RATE = LF.ECON_RATE, gh = r => { let m = 0; const f = (rr, mult) => { for (const [id, q] of Object.entries(rr.in)) { const mm = LF.MAT_BY[id]; const sub = mm?.type === '가공품' ? RECIPES.find(x => x.out === id) : null; if (sub) f(sub, q * mult / (sub.qty || 1)); else if (RATE[id]) m = Math.max(m, q * mult / RATE[id]); else if (/^drop_/.test(id)) m = Math.max(m, q * mult / 16); else if (/^boss_/.test(id)) m = Math.max(m, q * mult / 3); } }; f(r, 1); return m; };
const sup = accR.map(r => { const h = gh(r); return { 제작법: r.id, 원가: recB(r), '1개 재료 채집시간h(병목 재료, 대략)': r4(h), '채집 1시간당 제작 수': r2(1 / h), '숙련100 전설 1개 채집시간h': r2(h / .02), '숙련100 걸작이상 1개 채집시간h': r2(h / .15), '대기열 한계(하루 10시간 접속, 4칸×20개, Lv100)': r0(10 * 3600 / (r.sec * .7)) }; });
csv('8_공급_채집시간.csv', sup);
const demand = [[40, 6], [40, 10], [40, 17], [24, 17]].map(([u, s]) => ({ 활동유저: u, '1인칸수': s, '하루 수요(14일 교체)': r2(u * s / 14) }));
csv('8_수요.csv', demand);
writeFileSync(new URL('./8_요약.json', import.meta.url), JSON.stringify({ 칸늘리기총액: acc, cheapCombat: Object.fromEntries(Object.entries(cheapC).map(([t, r]) => [t, [r.id, recB(r)]])), cheapAll: Object.fromEntries(Object.entries(cheap).map(([t, r]) => [t, [r.id, recB(r)]])) }, null, 1));
console.log('done');
