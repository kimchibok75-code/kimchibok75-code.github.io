// 지시서 32 §4 장신구: 재료 등급 배율(ACC_TIER_MUL) 뒤 같은 옵션 효율 · 17칸 조합 · 효과 상한 조기 도달 · 14일 비용 vs 추가 수입 (서버 사냥 계산 hunt.settle)
// 실행 (이 폴더): node f4_장신구_등급효율.mjs [사냥시간=1] [반복=2]   → f4_*.csv · f4_요약.json   (약 30초)
import { mods, csv, json, r0, r2, r4, QIDS, QN, oddsAt, only } from './lib.mjs';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { ROOT } from './lib.mjs';
const HOURS = +(process.argv[2] || 1), REP = +(process.argv[3] || 2);
const N = await mods('new'), O = await mods('old'), H = await import(pathToFileURL(join(ROOT, 'game-worker/src/hunt.js')).href);
const { C, R, D } = N, { ACC_SLOTS, ACC_OPT, accFx, accCap, derive, raidDps, newCharacter, totalPoints, makeItem, SKILLS, SK_NEED, FIELDS } = R;
const TIER = C.ACC_TIER, TMUL = C.ACC_TIER_MUL, ACC_BY = C.ACC_BY;
const accR = C.RECIPES.filter(r => r.acc);
const focus = r => (r.hunt ? 'combat' : ACC_BY[r.out].focus);
// ── 1) 등급별 같은 옵션 효율: 옵션 1줄 평균값 × 등급 배율, 그 등급 가장 싼 결과물 B
const T1 = [];
for (let t = 1; t <= 5; t++) { const outs = Object.entries(TIER).filter(([, x]) => x === t).map(([id]) => id), Bs = outs.map(id => C.outB[id]).filter(Boolean), Bmin = Math.min(...Bs), Bmax = Math.max(...Bs);
  for (const o of D.options.filter(o => o.group !== 'life')) { const avg = (o.min + o.max) / 2 * TMUL[t];
    T1.push({ 등급: 'T' + t, 배율: TMUL[t], 결과물: outs.join(' '), 'B 최소': r0(Bmin), 'B 최대': r0(Bmax), 옵션: o.id, '1줄 평균값': r4(avg), '1줄 최대값': r4(o.max * TMUL[t]), '상한(17칸)': ACC_OPT[o.id]?.cap ?? o.cap,
      '상한 채우려면 최대값 몇 줄': r2((ACC_OPT[o.id]?.cap ?? o.cap) / (o.max * TMUL[t])), '전설(4줄) 1개 V 대비 옵션값/1천만골드': r4(avg / (Bmin * C.EV_Q.legend) * 1e7), '보통 1개(1줄) V 대비 /1천만': r4(avg / (Bmin * C.EV_Q.normal) * 1e7) }); } }
csv('f4_1_등급별_같은옵션효율.csv', T1);
// ── 2) 17칸 세트 (부위마다 그 등급 이하 중 가장 높은 등급 · 전투 성향 우선 · 같은 품질 10개 중 전투 점수 최고)
const SL17 = Object.entries(ACC_SLOTS).flatMap(([t, [, mx]]) => Array(mx).fill(t)), SL10 = ['ring', 'ring', 'ring', 'ring', 'ring', 'ring', 'brace', 'brace', 'neck', 'ear'], SL6 = Object.entries(ACC_SLOTS).flatMap(([t, [b]]) => Array(b).fill(t));
const recFor = (slot, T) => { const c = accR.filter(r => ACC_BY[r.out].slot === slot && (TIER[r.out] || 1) <= T && Math.abs(C.recB(r) - C.outB[r.out]) < 1);
  return c.sort((a, b) => (TIER[b.out] || 1) - (TIER[a.out] || 1) || (focus(b) === 'combat') - (focus(a) === 'combat') || C.recB(a) - C.recB(b))[0]; };
const cscore = o => o.reduce((a, x) => a + (ACC_OPT[x.k]?.group === 'combat' ? (C.OPT_W[x.k] || .8) * x.v / ACC_OPT[x.k].max : 0), 0);
let seed = 0;
function setOf(slots, q, T, M = N) { return slots.map((t, i) => { const r0_ = recFor(t, T), r = M.C.REC_BY[r0_.id]; let best = null; for (let j = 0; j < 10; j++) { const x = M.C.rollAcc(null, r, 'f4|' + (seed++), 0, only(q)); if (!best || cscore(x.o) > cscore(best.o)) best = x; }
  return { uuid: 'a' + i, tpl: r.out, slot: t, data: { ...best } }; }); }
const MAIN = { sword: 'str', bow: 'dex', staff: 'int' }, JOB = { sword: 'paladin', bow: 'wildhunter', staff: 'warlock' };
function make(cls, L, items, slotsOpen) {
  const c = newCharacter(); c.cls = cls; c.lv = L; c.exp = 0; c.str = c.dex = c.int = c.luk = 5; c[MAIN[cls]] += totalPoints(L);
  for (const s of ['sword', 'bow', 'staff', 'hat', 'armor', 'shoes']) { c.equip[s] = makeItem(s, 9, 'myth', null, []); c.enh[s] = 20; }
  c.life.sk = {}; for (const s of SKILLS) if (s.cls === cls) c.life.sk[s.id] = SK_NEED[9];
  c.life.jc = { job: JOB[cls], sk: { [JOB[cls]]: 7 }, n: 1, at: 0 };
  const extra = Math.max(0, slotsOpen - 6); c.life.accBuy = { ring: Math.min(8, extra), brace: Math.min(2, Math.max(0, extra - 8)), neck: Math.max(0, Math.min(1, extra - 10)) };
  if (items) { c._acc = items; c.life.jw = {}; for (const it of items) (c.life.jw[it.slot] ||= []).push(it.uuid); }
  c.potAt = 40; c.hp = derive(c).maxHp; return c; }
const fieldOf = L => FIELDS.reduce((a, f, i) => (f.min <= L ? i : a), 0);
function hunt(c, L) { const fi = fieldOf(L); let at = 1e12, kills = 0, gold = 0; c.pots = { s: 40, l: 20, xl: 10 }; H.startHunt(c, fi, at);
  for (let t = 0; t < HOURS * 3600; t += 30) { at += 30000; const g0 = c.gold; const o = H.settle(c, at); kills += o.kills || 0; gold += (c.gold - g0); c.lv = L; c.exp = 0; if (o.died) { c.hp = derive(c).maxHp; H.startHunt(c, fi, at); } if (t % 600 === 0) c.pots = { s: 40, l: 20, xl: 10 }; }
  return { kills: kills / HOURS, gold: gold / HOURS }; }
const COMBAT = D.options.filter(o => o.group === 'combat').map(o => o.id);
const CASES = [['없음', null], ['17칸 T1 뛰어남', ['great', SL17, 1]], ['17칸 T1 걸작', ['master', SL17, 1]], ['17칸 T1 전설', ['legend', SL17, 1]], ['17칸 T3 뛰어남', ['great', SL17, 3]], ['17칸 T3 걸작', ['master', SL17, 3]], ['17칸 최상급(T4·T5) 뛰어남', ['great', SL17, 5]],
  ['17칸 최상급 걸작', ['master', SL17, 5]], ['17칸 최상급 전설', ['legend', SL17, 5]], ['17칸 T1 전설 (변경 전: 등급 배율 없음)', ['legend', SL17, 1, 'old']], ['17칸 최상급 전설 (변경 전)', ['legend', SL17, 5, 'old']], ['10칸 T2 우수함', ['good', SL10, 2]], ['6칸 T1 보통', ['normal', SL6, 1]]];
const L = 170, rows = [], fill = []; const base = {};
for (const [nm, spec] of CASES) { const so = spec ? spec[1].length : 6; const runs = [];
  for (const cls of ['sword', 'bow', 'staff']) for (let k = 0; k < REP; k++) { const items = spec ? setOf(spec[1], spec[0], spec[2], spec[3] === 'old' ? O : N) : null, c = make(cls, L, items, so), h = hunt(c, L);
    const setV = items ? items.reduce((a, it) => a + C.evalOf(it.tpl, it.data), 0) : 0, setB = items ? items.reduce((a, it) => a + C.outB[it.tpl], 0) : 0;
    runs.push({ cls, ...h, dps: raidDps(derive(c)), setV, setB, fx: accFx(c), sum: R.accSum(c), c }); }
  const by = cls => runs.filter(r => r.cls === cls), av = (a, k) => a.reduce((s, x) => s + x[k], 0) / a.length;
  for (const cls of ['sword', 'bow', 'staff']) { const a = by(cls); if (!spec) base[cls] = { gold: av(a, 'gold'), dps: av(a, 'dps'), kills: av(a, 'kills') }; }
  const gp = ['sword', 'bow', 'staff'].map(cls => av(by(cls), 'gold') / base[cls].gold - 1), dp = ['sword', 'bow', 'staff'].map(cls => av(by(cls), 'dps') / base[cls].dps - 1);
  const setV = av(runs, 'setV'), q = spec?.[0], pq = q ? oddsAt(C, 1).find(x => x[0] === q)[1] : 1, selfCost = av(runs, 'setB') / pq;
  const G = r2(gp.reduce((a, x) => a + x, 0) / 3 * 100), DP = r2(dp.reduce((a, x) => a + x, 0) / 3 * 100);
  const row = { 경우: nm, 칸: so, '사냥골드 +%(3직업 평균)': G, '초당피해 +%': DP, 세트평가가치V: r0(setV), '세트 직접제작 원가(숙련100, B/p)': r0(selfCost) };
  for (const [tn, hr] of [['최상위', 40248300], ['상위', 22578270], ['중위', 5974290]]) { const add = G / 100 * hr * 9.6 * 14; row[tn + ' 14일 추가 사냥골드'] = r0(add); row[tn + ' (추가÷세트V)'] = setV ? r2(add / setV) : ''; row[tn + ' 세트V÷하루총수입%'] = setV ? r2(setV / 14 / (hr * 9.6 / .347) * 100) : ''; }
  rows.push(row);
  if (spec) { const c = runs[0].c, sm = runs[0].sum; const f = { 경우: nm }; for (const k of COMBAT) { const cap = accCap(c, k, so); f[k + ' 합/상한'] = `${r2(sm[k] || 0)}/${cap}`; f[k + ' 채움%'] = r0(Math.min(1, (sm[k] || 0) / cap) * 100); } f['상한 다 찬 전투옵션 수'] = COMBAT.filter(k => (sm[k] || 0) >= accCap(c, k, so)).length; fill.push(f); }
  console.log(JSON.stringify(row)); }
csv('f4_2_17칸조합_사냥효과_14일.csv', rows); csv('f4_3_효과상한_채움.csv', fill);
// ── 4) 상한 조기 도달: 최상급 전설을 칸마다 하나씩 더할 때 공격력 · 치명 피해 · 보스 피해 합이 상한에 닿는 칸 수 (17칸 기준 상한)
const early = [];
for (const [q, T] of [['legend', 5], ['legend', 1], ['master', 5], ['great', 5], ['great', 1]]) for (let rep = 0; rep < 20; rep++) { const items = setOf(SL17, q, T).sort((a, b) => cscore(b.data.o) - cscore(a.data.o)); const s = {}, hit = {};
  items.forEach((it, i) => { for (const o of it.data.o) { s[o.k] = (s[o.k] || 0) + o.v; if (!hit[o.k] && ACC_OPT[o.k] && s[o.k] >= ACC_OPT[o.k].cap) hit[o.k] = i + 1; } });
  early.push({ 품질: QN[q], 등급: 'T' + T, 반복: rep, 공격력_상한도달칸: hit.attack || '못 닿음', 치명피해: hit.crit_dmg || '못 닿음', 보스피해: hit.boss_dmg || '못 닿음', 체력: hit.hp || '못 닿음', 공속: hit.atk_speed || '못 닿음', 상한닿은옵션수: Object.keys(hit).length }); }
const eAgg = []; for (const [q, T] of [['legend', 5], ['legend', 1], ['master', 5], ['great', 5], ['great', 1]]) { const a = early.filter(x => x.품질 === QN[q] && x.등급 === 'T' + T), k = c => { const v = a.map(x => x[c]).filter(x => x !== '못 닿음'); return `${v.length}/20회 닿음` + (v.length ? `, 평균 ${r2(v.reduce((s, x) => s + x, 0) / v.length)}칸` : ''); };
  eAgg.push({ 품질: QN[q], 등급: 'T' + T, 공격력: k('공격력_상한도달칸'), 치명피해: k('치명피해'), 보스피해: k('보스피해'), 체력: k('체력'), 공속: k('공속'), '평균 상한 닿은 옵션 수': r2(a.reduce((s, x) => s + x.상한닿은옵션수, 0) / a.length) }); }
csv('f4_4_상한_조기도달.csv', eAgg);
const g = nm => rows.find(r => r.경우 === nm);
json('f4_요약.json', { 사냥Lv: L, 시간: HOURS, 반복: REP, 등급배율: TMUL, 등급표: TIER,
  'T1 전설 17칸': g('17칸 T1 전설'), '최상급 전설 17칸': g('17칸 최상급 전설'), '최상급 뛰어남 17칸': g('17칸 최상급(T4·T5) 뛰어남'), 'T3 뛰어남 17칸': g('17칸 T3 뛰어남'), '변경 전 T1 전설': g('17칸 T1 전설 (변경 전: 등급 배율 없음)'), '변경 전 최상급 전설': g('17칸 최상급 전설 (변경 전)'), 상한도달: eAgg });
