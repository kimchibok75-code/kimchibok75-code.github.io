// 생활 2단계 규칙 시험 (서버 없이): node game-worker/test/life2-unit.mjs
import { LIFE_DATA } from '../../assets/js/game-life-data.js';
import { LSK_POOL, LSK_GRADE, LSKINS as LSK15, lskPickSet, lskMissionList, lskMissionClaim, lskTrack, lmVal, LSK_MISSION, lskOwn, LSK_PARTS, lskShard, NODE_KINDS, nodeOdds, pickOdds, rollExtra, nodeKind, gatherRare, saverRare, rollPearl, rollFiber, PEARL, TOOLS, toolNext, toolsOf, toolPay, toolSpd, gatherSec, huntDrops, DROPS, matAdd, matQty, MATS, MAT_BY, lskFx, LSK_FX, lskRoll, lskAchList, lskAchClaim, lskTrade, lskGrant, LSK_SRC, LSK_RARITY, lifeXpBonus, lifeMigrate, lifeGain, LIFE_SK, LXP_TOTAL, LIFE2 } from '../../assets/js/game-life.js';
import { fixLife, FIELDS, GATHER, saverLife, makeItem } from '../../assets/js/game-rules.js';
import { settle, startHunt } from '../src/hunt.js';
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.log('❌', m); } else if (process.argv.includes('-v')) console.log('✅', m); };
const near = (a, b, e) => Math.abs(a - b) <= e;
let seed = 12345; const rnd = () => { let t = (seed += 0x6D2B79F5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };   // mulberry32
const ch = (o = {}) => { const c = { lv: 100, exp: 0, gold: 1e9, cls: 'sword', str: 10, dex: 10, int: 10, luk: 10, points: 0, hp: 500, equip: {}, enh: {}, hats: [], pots: {}, life: fixLife(null), ...o }; lifeMigrate(c, 0, 0); return c; };
const setLv = (c, k, lv) => { c.life.lx.xp[k] = LXP_TOTAL[lv]; };

// 1) 노드 확률 합 · 해금
for (const k of ['tree', 'rock']) {
  ok(near(NODE_KINDS[k].reduce((a, x) => a + x.p, 0), 1, 1e-9), `${k} 노드 확률 합 1`);
  for (const lv of [0, 9, 10, 29, 30, 59, 60, 100]) for (const rare of [0, 18]) {
    const w = nodeOdds(k, lv, rare), sum = Object.values(w).reduce((a, b) => a + b, 0);
    ok(near(sum, 1, 1e-9), `${k} Lv${lv} 희귀+${rare}% 합 1`);
    for (const x of NODE_KINDS[k]) if (x.k !== 'normal') ok((w[x.k] > 0) === (lv >= x.min), `${k} Lv${lv} ${x.k} 해금 = ${lv >= x.min}`);
  }
  ok(nodeOdds(k, 100, 18)[NODE_KINDS[k][1].k] > nodeOdds(k, 100, 0)[NODE_KINDS[k][1].k], `${k} 도구 희귀 가중치가 희귀 확률을 올림`);
}
for (const x of [...NODE_KINDS.tree, ...NODE_KINDS.rock]) ok(Object.values(x.extra).reduce((a, b) => a + b, 0) <= 1 + 1e-9, `${x.skill}/${x.k} 추가 재료 확률 합 ≤ 1`);

// 2) 100만 번: 노드 종류 · 추가 재료가 표 확률과 맞는지 (기대값 ±5σ)
const N = 1e6;
for (const k of ['tree', 'rock']) {
  const w = nodeOdds(k, 100, 0), cnt = {}, ex = {};
  for (let i = 0; i < N; i++) { const kind = pickOdds(w, rnd()); cnt[kind] = (cnt[kind] || 0) + 1; const e = rollExtra(k, kind, rnd()); if (e) ex[`${kind}:${e}`] = (ex[`${kind}:${e}`] || 0) + 1; }
  for (const [kind, p] of Object.entries(w)) { const sd = Math.sqrt(N * p * (1 - p)); ok(near(cnt[kind] || 0, N * p, 5 * sd + 1), `100만 번 ${k} ${kind}: ${cnt[kind]} (기대 ${Math.round(N * p)})`); }
  for (const x of NODE_KINDS[k]) for (const [id, p] of Object.entries(x.extra)) { const e = N * w[x.k] * p, sd = Math.sqrt(e); ok(near(ex[`${x.k}:${id}`] || 0, e, 5 * sd + 2), `100만 번 ${k}/${x.k} → ${id}: ${ex[`${x.k}:${id}`] || 0} (기대 ${Math.round(e)})`); }
}
{ let p = 0, f = 0; const c = ch(); for (let i = 0; i < N; i++) { if (rnd() < PEARL.fish) p++; if (rnd() < PEARL.crop) f++; } ok(near(p, N * .03, 5 * Math.sqrt(N * .03)), `100만 번 진주 ${p} (기대 30,000)`); ok(near(f, N * .05, 5 * Math.sqrt(N * .05)), `100만 번 섬유 ${f} (기대 50,000)`); }

// 3) 노드 종류는 같은 캔 횟수면 같음 (재접속 · 맵 이동으로 다시 굴릴 수 없음), 캐면 다음 회차
{ const c = ch(); setLv(c, 'wood', 100); const node = { i: 7, k: 'tree' };
  const a = nodeKind(c, 42, node), b = nodeKind(JSON.parse(JSON.stringify(c)), 42, node); ok(a === b, '같은 회차 = 같은 종류 (다시 계산해도)');
  const kinds = new Set(); for (let i = 0; i < 400; i++) { kinds.add(nodeKind(c, 42, node)); gatherRare(c, 42, node, rnd); } ok(kinds.size >= 3 && c.life.ncy[7] === 400, `캘 때마다 다음 회차 (나온 종류 ${[...kinds]})`);
  const lo = ch(); const kl = new Set(); for (let i = 0; i < 2000; i++) { kl.add(nodeKind(lo, 42, node)); lo.life.ncy = { 7: i }; } ok(kl.size === 1 && kl.has('normal'), 'Lv0은 일반 나무만'); }

// 4) 기본 자원과 추가 재료는 따로 (추가 재료는 재료 가방, 목재 · 석재는 그대로)
{ const c = ch(); setLv(c, 'mine', 100); const w0 = c.life.res.wood, s0 = c.life.res.stone; let ex = 0; for (let i = 0; i < 5000; i++) if (gatherRare(c, 9, { i: 3, k: 'rock' }, rnd).extra) ex++;
  ok(c.life.res.wood === w0 && c.life.res.stone === s0, '추가 재료는 목재 · 석재를 안 늘림'); ok(ex > 0 && Object.values(c.life.mat).reduce((a, b) => a + b, 0) === ex, `추가 재료 ${ex}개 = 재료 가방 합`); }

// 5) 도구 1~10단계: 값 · 조건 · 효과
{ const lk = ch({ gold: 1e10 }); lk.life.res.wood = 1e6; for (const id of ['ingot', 'fine_ingot', 'special_ingot', 'plank', 'fine_plank', 'special_plank', 'brick', 'cut_diamond']) matAdd(lk, id, 1e4); setLv(lk, 'wood', 100); lk.life.tool = { axe: 2 };
  LIFE2.craft = false; const NL = toolNext(lk, 'axe'); ok(NL.lock && !NL.ok && NL.next.tier === 4, `제작이 꺼져 있으면 4단계 잠금 표시 (${NL.lock})`); LIFE2.craft = true; ok(!toolNext(lk, 'axe').lock, '제작이 켜지면 4단계 열림 (4단계 승인)'); ok(!toolNext({ ...lk, life: { ...lk.life, tool: { axe: 0 } } }, 'axe').lock, '2단계(목재만)는 잠금 아님');   // 2026-11-27 3단계부터 판자도 씀
  LIFE2.craft = true; }
{ const c = ch({ gold: 1e10 }); c.life.res.wood = 1e6; for (const id of ['ingot', 'fine_ingot', 'special_ingot', 'plank', 'fine_plank', 'special_plank', 'brick', 'cut_diamond']) matAdd(c, id, 1e4);
  ok(TOOLS.length === 10 && TOOLS[0].spd === 0 && TOOLS[9].spd === 18, '도구 10단계 · 속도 0~18%');
  ok(toolNext(c, 'axe').ok === false && toolNext(c, 'axe').need[0][3] === false, 'Lv0에선 2단계 못 올림 (레벨 10 필요)');
  setLv(c, 'wood', 100); let g = c.gold;
  for (let t = 1; t < 10; t++) { const N2 = toolNext(c, 'axe'); ok(N2.ok && N2.next.tier === t + 1, `도끼 ${t + 1}단계 조건 OK`); c.gold -= N2.next.gold; toolPay(c, N2.next); c.life.tool = { ...(c.life.tool || {}), axe: t }; ok(toolSpd(c, 'axe') === TOOLS[t].spd, `도끼 ${t + 1}단계 속도 +${TOOLS[t].spd}%`); }
  ok(toolNext(c, 'axe').max, '10단계 = 최고'); LIFE2.craft = false; { const T = toolsOf('axe'); ok(g - c.gold === T.reduce((a, t) => a + t.gold, 0), `도끼 전체 값 ${T.reduce((a, t) => a + t.gold, 0).toLocaleString()} (2026-11-30 지시서 33: 도구마다 따로 toolsOf)`); }
  ok(near(gatherSec(c, 'tree', GATHER.tree.sec), GATHER.tree.sec / 1.18, 1e-9) && gatherSec(c, 'rock', GATHER.rock.sec) === GATHER.rock.sec, '도끼 속도는 나무 채집 시간에만 (바위 · 이동 · 재생은 그대로)'); }

// 6) 사냥 전리품: 180초마다 80%, 1시간 20개 · 보스 20% 1시간 3개, 사냥터를 바꿔도 같은 상한
{ const c = ch(); let t = 0, got = 0; for (let i = 0; i < 200; i++) { t += 180e3 / 10; const m = huntDrops(c, i % 2 ? 'plain' : 'snow', 18, 0, t, rnd); if (m) got += Object.values(m).reduce((a, b) => a + b, 0); }
  ok(got > 0 && got <= 20, `1시간(사냥터 번갈아) 일반 전리품 ${got} ≤ 20`);
  const c2 = ch(); let g2 = 0; for (let h = 0; h < 10; h++) { const m = huntDrops(c2, 'forest', 3600, 0, (h + 1) * 3600e3 + 1, rnd); g2 += m ? Object.values(m).reduce((a, b) => a + b, 0) : 0; }
  ok(g2 >= 10 * 10 && g2 <= 10 * 20, `10시간 몰아 보고 → 시간당 상한 안 (${g2}개, 기대 약 ${10 * 16})`);
  const c3 = ch(); let b = 0; for (let i = 0; i < 50; i++) { const m = huntDrops(c3, 'swamp', 0, 1, 1e6 + i * 1000, rnd); if (m?.boss_swamp) b += m.boss_swamp; } ok(b <= 3, `보스 전리품 1시간 3개까지 (${b})`);
  let r = 0; const c4 = ch(); for (let i = 0; i < 20000; i++) { c4.life.ldrop = { nx: 50, la: -1e9 }; if (huntDrops(c4, 'mine', 50, 0, i * 4e6, rnd)) r++; } ok(near(r / 20000, .8 * 60 / 180, .02), `일반 한 번 굴림 = 80% × 60/180 (${(r / 200).toFixed(1)}%, 2026-11-26 50~70초마다)`);
  { let n = 0, tk = []; const c5 = ch(); for (let i = 0; i < 3000; i++) { const a0 = c5.life.ldrop?.nx; huntDrops(c5, 'mine', 10, 0, 0, rnd); if (c5.life.ldrop.nx !== a0 && a0) tk.push(c5.life.ldrop.nx); } ok(tk.length > 100 && tk.every(x => x >= 50 && x <= 70) && new Set(tk).size > 10, `다음 기회는 50~70초 사이 무작위 (${Math.min(...tk)}~${Math.max(...tk)})`); }
  ok(huntDrops(ch(), 'plain', 49, 0, 1, rnd) === null, '50초가 안 되면 굴림 없음');
  for (const f of FIELDS) ok(DROPS[f.id] && MAT_BY[DROPS[f.id].normal] && MAT_BY[DROPS[f.id].boss], `${f.id} 전리품 표`); }

// 7) 실제 사냥 정산(hunt.js settle): 화면에서 잡은 몬스터 보고(hk)가 있을 때만 전리품 시간, 보고 없는 시간 · 오프라인은 0
{ const mk = () => { const c = ch({ lv: 30, str: 80, hp: 5000, pots: { s: 0, l: 0, xl: 0 }, equip: { sword: makeItem('sword', 1, 'normal') } }); startHunt(c, 0, 1e12);   /* 2026-11-26 main: 무기가 없으면 처치 보상 없음 */ c.life.hgr = [0, 0, 0]; return c; };
  const c = mk(), f = FIELDS[0]; let at = 1e12, got = 0; for (let i = 0; i < 40; i++) { at += 60e3; const o = settle(c, at, undefined, null, { k: { [f.mons[0]]: 5 } }); if (o?.mats) got += o.mats[DROPS[f.id].normal] || 0; }   /* 보스 전리품은 빼고 셈 */
  ok(got >= 4 && got <= 18 && c.life.ldrop.acc < 70, `화면 사냥 40분 → 일반 전리품 ${got}개 (기대 약 10.7)`);
  { const c = mk(), f = FIELDS[0]; let at = 1e12, n = 0; for (let i = 0; i < 40; i++) { at += 10e3; settle(c, at, undefined, null, null); at += 20e3; const o = settle(c, at, undefined, null, { k: { [f.mons[0]]: 10 }, ex: 120 }); n += o?.mats?.[DROPS[f.id].normal] || 0; }
    ok(n >= 12, `5배속 20분 + 보고 없는 요청 사이사이 → 전리품 ${n}개 (시간을 버리지 않음, 1시간 상한 20)`); }   /* 2026-11-26 사용자: 5배속 19분에 안 나옴 */
  const c2 = mk(); let g2 = 0; for (let i = 0; i < 40; i++) { const o = settle(c2, 1e12 + (i + 1) * 60e3, undefined, null, null); if (o?.mats) g2++; } ok(g2 === 0, '화면 보고 없는 정산은 전리품 없음');
  const c3 = mk(); const o3 = settle(c3, 1e12 + 3 * 3600e3, undefined, null, null); ok(!o3?.mats, '오프라인 3시간 → 전리품 없음'); }

// 8) 생활 도구 스킨 보유 효과: 부위 0.5% · 2부위 +1% · 4부위 +1%, 합계 10%까지, 분야별
{ const c = ch(); c.hats = ['lsk:rod:moon', 'lsk:axe:moon']; let F = lskFx(c); ok(F.fish === .5 && F.wood === .5 && F.all === 1, `2부위 ${JSON.stringify(F)}`);
  c.hats = ['rod', 'bobber', 'axe', 'pick', 'hoe', 'chair'].map(p => 'lsk:' + p + ':moon'); F = lskFx(c); ok(F.fish === 1.5 && F.all === 2 && F.fish + F.wood + F.mine + F.farm + F.all <= LSK_FX.cap, `6부위 ${JSON.stringify(F)}`);
  const t = Date.now(); ok(lifeXpBonus(c, t, 'fish') === 3.5 && lifeXpBonus(c, t, 'mine') === 2.5, `분야별 생활 경험치 보너스 낚시 ${lifeXpBonus(c, t, 'fish')} · 채광 ${lifeXpBonus(c, t, 'mine')}`); }

// 9) 1단계 추가 검증: LIFE_ON 끄고 켜도 중복 없음 · 사본 되돌리기 뒤 소급 다시 해도 안 늘어남 · Lv100 뒤 데이터 안 쌓임
{ const c = ch({ life: fixLife({ cnt: { crops: 50 } }) }); delete c.life.lx; lifeMigrate(c, 10, 1); const x1 = JSON.stringify(c.life.lx.xp);
  const snap = JSON.parse(JSON.stringify(c)); delete snap.life.lx; lifeMigrate(snap, 10, 2); ok(JSON.stringify(snap.life.lx.xp) === x1, '되돌린 사본(소급 전)으로 다시 소급 = 같은 값 (중복 없음)');
  lifeMigrate(c, 10, 3); lifeMigrate(c, 999, 4); ok(JSON.stringify(c.life.lx.xp) === x1, '소급은 계정마다 한 번 (기록이 늘어도 다시 안 함)');
  LIFE2.nodes = false; ok(gatherRare(c, 1, { i: 1, k: 'tree' }, rnd).kind === 'normal' && !c.life.ncy?.[1], '노드 기능 끄면 일반 · 회차 안 셈'); LIFE2.nodes = true;
  setLv(c, 'farm', 100); lifeGain(c, 'farm', 8, 1e13); const len0 = JSON.stringify(c.life.lx).length; for (let i = 1; i < 2000; i++) lifeGain(c, 'farm', 8, 1e13 + i * 3000); ok(c.life.lx.xp.farm === LXP_TOTAL[100] && JSON.stringify(c.life.lx).length <= len0 + 2, 'Lv100 뒤 경험치 · 저장 크기 안 늘어남'); }

// 10) 재료 종류 칸이 모자라면 넘친 몫은 보관함에 (안 사라짐)
{ const c = ch(); for (const m of MATS) matAdd(c, m.id, 1); ok(Object.keys(c.life.mat).length === MATS.length && !c.life.matOver, `재료 ${MATS.length}종 모두 들어감 (칸 100)`); }

// 11) 화면 보호기 벌목만 · 채광만: 시간당 160번, 다른 활동 0 (기존 '전체'는 80/80 그대로)
for (const [k, key] of [['woodonly', 'trees'], ['mineonly', 'rocks']]) { const c = ch(); const g = saverLife(c, 3600, k); ok(near(g[key], 160, 2) && g[key === 'trees' ? 'rocks' : 'trees'] === 0 && g.fish === 0 && g.crop === 0, `보호기 ${k}: ${key} ${g[key]}번`); }
{ const c = ch(); const g = saverLife(c, 3600, 'all'); ok(near(g.trees, 80, 2) && near(g.rocks, 80, 2), `보호기 전체: 나무 ${g.trees} · 바위 ${g.rocks} (예전과 같음)`); }
// 12) 생활 도구 스킨 얻기 (3단계 GPT 결정): 확률 · 낚싯대/찌 배타 · 중복 → 조각 · 업적 한 번 · 교환
{ const M = 2e6, cnt = {}; const c = ch(); c.hats = []; c.life.lsk = {};
  for (const w of ['fish', 'wood', 'mine', 'farm', 'hunt']) for (let i = 0; i < M; i++) { const L = lskRoll(c, w, rnd); if (L.length > 1) { ok(false, '한 번에 둘 이상'); break; } for (const x of L) cnt[x.part] = (cnt[x.part] || 0) + 1; }
  for (const [pt, [, p]] of Object.entries(LSK_POOL)) { const e = M * p, sd = Math.sqrt(e); ok(Math.abs((cnt[pt] || 0) - e) <= 5 * sd + 2, `200만 번 ${pt}: ${cnt[pt] || 0} (기대 ${Math.round(e)}, 15세트 공유 풀)`); }
  const tot = Object.values(cnt).reduce((a, b) => a + b, 0); ok(lskShard(c) === tot - c.hats.length && c.hats.length <= LSK15.length * 6, `처음 나온 ${c.hats.length}개 = 가방, 나머지 ${lskShard(c)}개 = 조각`);
  // 2026-11-25 GPT: 등급 60/35/5 → 그 등급 세트 균등
  { const N = 3e6, g = { normal: 0, rare: 0, legend: 0 }, per = {}; for (let i = 0; i < N; i++) { const id = lskPickSet(rnd); per[id] = (per[id] || 0) + 1; g[LSK15.find(S => S.id === id).r]++; }
    for (const [k, p] of LSK_GRADE) { const e = N * p, sd = Math.sqrt(e * (1 - p)); ok(Math.abs(g[k] - e) <= 5 * sd, `등급 ${k}: ${(g[k] / N * 100).toFixed(2)}% (기대 ${p * 100}%)`); }
    for (const S of LSK15) { const p = LSK_GRADE.find(q => q[0] === S.r)[1] / LSK15.filter(q => q.r === S.r).length, e = N * p, sd = Math.sqrt(e); ok(Math.abs(per[S.id] - e) <= 5 * sd, `세트 ${S.id}: ${(per[S.id] / N * 100).toFixed(3)}% (기대 ${(p * 100).toFixed(3)}%)`); } }
  // 세트 미션: 단계마다 없는 부위 하나 · 다 모은 세트는 보상 없이 완료 · 제작 미션은 잠김 · 예전 기록 한 번만
  { const c6 = ch(); c6.hats = []; c6.life.cnt = { fc_f1: 150, crops: 40 }; ok(lmVal(c6, 'fish') === 150, '예전 어종별 기록 → 낚시 미션 150');
    lskTrack(c6, 'fish'); ok(lmVal(c6, 'fish') === 151 && c6.life.lm0.fish === 150, '처음 셀 때 사본 고정 + 새로 1'); c6.life.cnt.fc_f1 = 999; ok(lmVal(c6, 'fish') === 151, '사본 뒤 예전 기록이 늘어도 두 번 안 셈');
    let M6 = lskMissionList(c6).find(m => m.set === 'duck'); ok(M6.ready && M6.next === 100, '오리 1단계 받을 수 있음');
    ok(lskMissionClaim(c6, 'duck', 'zzz').err, '없는 부위 거절'); const g1 = lskMissionClaim(c6, 'duck', 'rod'); ok(g1.new && lskOwn(c6, 'rod', 'duck'), '고른 부위 받음');
    ok(lskMissionClaim(c6, 'duck', 'bobber').err, '2단계(200)는 아직'); lskTrack(c6, 'fish', 60); ok(lskMissionClaim(c6, 'duck', 'rod').err, '이미 가진 부위는 못 고름');
    ok(lskMissionClaim(c6, 'duck', 'bobber').new && !lskShard(c6), '2단계 → 찌 (조각 없음)');
    const c7 = ch(); c7.hats = LSK_PARTS.map(([p]) => 'lsk:' + p + ':blossom'); c7.life.cnt = { crops: 150 }; const r7 = lskMissionClaim(c7, 'blossom', 'rod'); ok(r7.done && !lskShard(c7) && c7.life.lmc.blossom === 1, '다 모은 세트 → 보상 없이 단계 완료');
    ok(lskMissionList(ch()).find(m => m.set === 'steampunk').lock, '가공 · 제작 미션은 4단계 전까지 잠김');
    ok(Object.keys(LSK_MISSION).length === LSK15.length - 1 && !LSK_MISSION.moon, `달빛 여신 빼고 ${LSK15.length - 1}세트 미션`); }
  const c2 = ch(); c2.hats = []; ok(lskGrant(c2, 'moon', 'rod', 'drop').new && c2.life.lsk.rod === 'moon', '처음 얻으면 바로 씀 · 도감'); ok(lskGrant(c2, 'moon', 'rod', 'drop').dup && lskShard(c2) === 1, '중복 → 조각 1');
  const c3 = ch(); c3.hats = []; setLv(c3, 'fish', 30); let A = lskAchList(c3); ok(A.find(a => a.key === 'moon:rod').done && !A.find(a => a.key === 'moon:bobber').done, '낚시 Lv30 → 낚싯대 업적만');
  ok(lskAchClaim(c3, 'moon:rod').new && lskAchClaim(c3, 'moon:rod').err, '업적은 한 번만'); ok(lskAchClaim(c3, 'moon:bobber').err, '조건 모자라면 못 받음');
  const c4 = ch(); c4.hats = ['lsk:axe:moon']; setLv(c4, 'wood', 30); const r4 = lskAchClaim(c4, 'moon:axe'); ok(r4.done && !r4.new && !lskShard(c4), '이미 가진 스킨의 업적 = 조각 없이 완료');
  const c5 = ch(); c5.hats = []; for (const k of LIFE_SK) setLv(c5, k, 38); ok(lskAchList(c5).find(a => a.key === 'moon:chair').done, '통합 Lv150 → 의자 업적 (소급 레벨 포함)');
  const c6 = ch(); c6.hats = ['lsk:rod:moon']; c6.life.lskShard = 4; ok(lskTrade(c6, 'moon', 'axe').err, `조각 4 < ${LSK_RARITY.normal.cost} 거절`); c6.life.lskShard = 5; ok(lskTrade(c6, 'moon', 'axe').new && lskShard(c6) === 0, '조각 5 → 도끼'); c6.life.lskShard = 9; ok(lskTrade(c6, 'moon', 'rod').err && lskShard(c6) === 9, '가진 스킨은 교환 안 됨 (조각 그대로)');
  const c7 = ch(); c7.hats = []; let ch7 = 0; for (let i = 0; i < 4e5; i++) { c7.life.ldrop = { n: Array(20).fill(1e15) }; const m = huntDrops(c7, 'plain', 180, 0, 1e15 + 1, rnd); if (m?._lsk) ch7 += m._lsk.length; } ok(Math.abs(ch7 - 4e5 * .005) <= 5 * Math.sqrt(2000), `일반 전리품이 상한이어도 의자 기회는 따로 (${ch7}, 기대 2000)`);
  const c8 = ch(); c8.hats = []; const g8 = saverRare(c8, { trees: 2e5, rocks: 0, fish: 0, crops: 0 }, rnd); ok(Math.abs((g8._lsk || []).length - 2e5 * .00025) <= 5 * Math.sqrt(50) + 1, `보호기 벌목 20만 번 → 도끼 스킨 ${(g8._lsk || []).length} (기대 50)`); }
console.log(`${fail ? '❌' : '✅'} 생활 2단계 시험 ${n - fail}/${n}`); process.exit(fail ? 1 : 0);
