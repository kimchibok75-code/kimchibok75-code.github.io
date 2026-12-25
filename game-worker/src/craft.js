// 가공 · 제작 · 장신구 서버 (2026-11-25 생활 대개편 4단계, 개발 환경). 규칙: assets/js/game-craft.js
// - 주문: 재료 · 골드를 먼저 빼고 life.cq에 씨앗(seed)과 함께 적음 → 결과는 씨앗 + 순번으로 정해짐 (재접속 · 반복 요청으로 재추첨 불가)
// - 받기: 끝난 개수만큼 가공품은 재료 가방에, 장신구는 mk_items에 (uuid = 주문 id + 순번 → INSERT OR IGNORE, 캐릭터 저장과 한 batch라 두 번 생기지 않음)
//   장신구 가방(state 'bag')이 100개면 완성품 보관(state 'stored')으로
// - 장착 · 해제 · 분해 · 보관함에서 꺼내기도 캐릭터 저장과 같은 batch + 가드 (mk_g_item)
import { SWAP, swapN, FACS, ALBA, albaOk, albaRun, albaMore, PREP_ALBA, prepAlbaList, QUALS, QUAL_BY, CRAFT, qtyMaxOf, REC_BY, ACC_BY, recOpen, recSk, craftTimeMul, albaTimeMul, craftXp, cookMoreP, cqCap, cqView, cqBld, haveOf, rollAcc, qualOdds, salvageOf, accSlotN, accSlotCost, accEquipped, accSlotPaid, accV0, accExtN, accExtDrop, accSalvRoll, ACC_EXT_TOOL } from '../../assets/js/game-craft.js';
import { ACC_SLOTS, accWorn, WEAR, WEAR_DAY, foodTake } from '../../assets/js/game-rules.js';
import { FURN_BY, furnCheck, furnKeep, roomOf } from '../../assets/js/game-house.js';
import { LIFE2, LIFE6, matAdd, lskTrack, prepOfItem, MAT_BY, LIFE_INFO, lifeGain } from '../../assets/js/game-life.js';
import { LDISH_BY, LD_ING, ldKey, ldScore, ldRoll, gmEat, ldDishOf, LD_MEH_K, LD_HIDDEN, ldHidden } from '../../assets/js/game-legend.js';
import { isBigFish, FISH_BY, CROP_BY, petOk } from '../../assets/js/game-rules.js';
import { FOOD_BY, FOOD_MIN, foodOn, foodsOn, foodMin, FOOD_SLOTS, foodCraftMul, LURES, lureUseCheck, lureActivate, foodBase } from '../../assets/js/game-rules.js';

const fail = (status, msg) => { const e = new Error(msg); e.status = status; e.mkHttp = true; throw e; };
const G = DB => DB.prepare('INSERT INTO mk_g_item (x) SELECT 1 WHERE changes() = 0');
const on = () => { if (!LIFE2.craft) fail(403, '제작은 아직 준비 중이에요'); };
const cnt = (c, k, n = 1) => { const C = c.life.cnt || (c.life.cnt = {}); C[k] = (C[k] || 0) + n; };

// 장착한 장신구 · 설치한 가구 실물 읽기 (play · 내 정보에서 한 번). 둘 다 없으면 DB를 안 읽음 (2026-11-25 가구도 같은 한 번에)
export async function accLoad(env, c, uid) {
  if (!c.life.jw6) {   // 2026-12-16 사용자: 장신구 6칸 개편 — 처음 한 번 산 칸 값 돌려주고, 넘치게 낀 것은 가치 높은 것만 남기고 가방으로
    c.life.jw6 = 1; const paid = accSlotPaid(c); delete c.life.accBuy; if (paid > 0) { c.gold = (c.gold || 0) + paid; cnt(c, 'accSlotRefG', paid); }
    const all = accEquipped(c), off = []; if (all.length > Object.values(ACC_SLOTS).reduce((a, [, m]) => a + m, 0) || Object.keys(ACC_SLOTS).some(t => (c.life.jw?.[t] || []).length > ACC_SLOTS[t][1])) {
      const rows = (await env.DB.prepare(`SELECT uuid, tpl, data FROM mk_items WHERE owner = ? AND state = 'equip' AND uuid IN (${all.map(() => '?').join(',')})`).bind(uid, ...all).all()).results, val = new Map(rows.map(r => [r.uuid, accV0({ tpl: r.tpl, data: JSON.parse(r.data || '{}') })]));
      for (const t of Object.keys(ACC_SLOTS)) { const L = c.life.jw?.[t] || [], lim = ACC_SLOTS[t][1]; if (L.length <= lim) continue; const keep = [...L].sort((a, x) => (val.get(x) || 0) - (val.get(a) || 0)).slice(0, lim); off.push(...L.filter(u => !keep.includes(u))); c.life.jw[t] = keep; }
      for (let i = 0; i < off.length; i += 90) { const part = off.slice(i, i + 90); await env.DB.prepare(`UPDATE mk_items SET state = 'bag' WHERE owner = ? AND state = 'equip' AND uuid IN (${part.map(() => '?').join(',')})`).bind(uid, ...part).run(); }
    }
    if (paid > 0 || off.length) c.life.accRefund = { g: paid, n: off.length, at: Date.now() };   // 화면이 한 번 알려 줌
  }
  const acc = accEquipped(c), fu = (c.life.house?.furn || []).map(p => p.u), ids = [...acc, ...fu]; if (!ids.length) { c._acc = []; c._furn = []; return; }
  const rows = (await env.DB.prepare(`SELECT uuid, tpl, data, state FROM mk_items WHERE owner = ? AND state IN ('equip', 'placed') AND uuid IN (${ids.map(() => '?').join(',')})`).bind(uid, ...ids).all()).results;
  const map = r => ({ uuid: r.uuid, tpl: r.tpl, data: JSON.parse(r.data || '{}') });
  c._acc = rows.filter(r => r.state === 'equip').map(map); c._furn = rows.filter(r => r.state === 'placed').map(map);
  /* 2026-12-09 사용자: 기간이 끝나도 칸에 그대로 (옵션만 안 들어감 = accSum이 accWorn을 건너뜀) */   // 2026-11-26 사용 기간이 끝난 장신구는 칸에서 빠짐 (play가 'worn'으로)
  const ok = new Set(c._acc.map(x => x.uuid)); for (const t of Object.keys(c.life.jw || {})) c.life.jw[t] = (c.life.jw[t] || []).filter(u => ok.has(u));   // 없어진 것은 칸에서 뺌
  const okF = new Set(c._furn.map(x => x.uuid)); if (c.life.house?.furn) c.life.house.furn = c.life.house.furn.filter(p => okF.has(p.u));   // 팔렸거나 없는 가구는 배치에서 뺌 (복구 · 복제 막기)
}
const take = (c, id, n) => { const L = c.life; if (id === 'wood' || id === 'stone') L.res[id] -= n; else L.mat[id] -= n; };
// 2026-11-25 6단계 (GPT 2번): 가구 · 장신구 가방을 따로 100칸씩 (실물 저장소는 mk_items 그대로, tpl로 나눠 셈 → 지워지는 것 없음)
const isFurn = tpl => String(tpl || '').startsWith('furn_');
const bagCount = async (DB, uid, furn) => (await DB.prepare(`SELECT COUNT(*) n FROM mk_items WHERE owner = ? AND state = 'bag' AND substr(tpl, 1, 5) ${furn ? '=' : '<>'} 'furn_'`).bind(uid).first()).n || 0;
const give = (c, id, n) => { const L = c.life; if (id === 'wood' || id === 'stone') { L.res[id] = (L.res[id] || 0) + n; return n; } return matAdd(c, id, n); };

export function craftOrderH(c, b, at) {
  on(); const r = REC_BY[String(b.r || '')], n = Math.floor(+b.n || 0); if (!r) fail(400, '없는 제작법이에요');
  if (r.pet && !petOk(c, c._adm)) fail(400, '펫 용품은 아직 만들 수 없어요');   // 2026-12-11 펫샵 공개 전엔 관리자만 (화면 탭도 숨김)
  if (!recOpen(c, r)) fail(400, `${LIFE_INFO[recSk(r)].n} Lv.${r.min}부터 만들 수 있어요`);
  if (!(n >= 1 && n <= qtyMaxOf(r))) fail(400, `수량은 1~${qtyMaxOf(r)}개예요`);
  const Q = Array.isArray(c.life.cq) ? c.life.cq : (c.life.cq = []); if (Q.filter(o => cqBld(o) === r.bld).length >= cqCap(c, r.bld)) fail(400, `${({ workshop: '공방', cafe: '카페', restaurant: '레스토랑', jeweler: '세공소' })[r.bld] || '제작'} 대기열이 꽉 찼어요 (${cqCap(c, r.bld)}칸)`);   // 2026-11-25 건물마다 따로
  for (const [id, q] of Object.entries(r.in)) if (haveOf(c, id) < q * n) fail(400, `재료가 모자라요 (${id} ${haveOf(c, id)} / ${q * n})`);
  const fee = r.fee * n; if ((c.gold || 0) < fee) fail(400, '골드가 부족해요');
  if (r.furn) { const pend = Q.reduce((a, o) => { const R2 = REC_BY[o.r]; return a + (R2?.furn ? Math.max(0, (o.n - (o.got || 0)) * (R2.qty || 1)) : 0); }, 0), have = +b._fn || 0, want = n * (r.qty || 1);   // 2026-12-09 사용자: 가구 가방(300)이 꽉 차면 더 못 만듦 — 만들고 있는 것까지 칸을 미리 셈
    if (have + pend + want > CRAFT.bag) fail(400, have + pend >= CRAFT.bag ? `가구 가방이 꽉 찼어요 (${have}${pend ? ` + 만드는 중 ${pend}` : ''} / ${CRAFT.bag}개). 가구를 팔거나 분해해서 비워 주세요` : `가구 가방에 ${CRAFT.bag - have - pend}개만 더 들어가요 (가방 ${have} + 만드는 중 ${pend} / ${CRAFT.bag})`); }
  // NPC에게 산 재료가 들어가면 그 비율을 적어 둠 (결과물도 NPC 출처 → NPC가 다시 안 삼, 분해해도 따라감)
  let npcIn = 0, allIn = 0; const N = c.life.matNpc || {}, npcMats = {};
  for (const [id, q] of Object.entries(r.in)) { const need = q * n, t = Math.min(need, Math.floor(N[id] || 0)); if (t > 0) { N[id] -= t; npcMats[id] = t; } npcIn += t; allIn += need; take(c, id, need); }
  const seed = crypto.randomUUID(), o = { id: 'o' + seed.slice(0, 12), r: r.id, n, at, seed, got: 0, npc: allIn ? Math.round(npcIn / allIn * 1000) / 1000 : 0, npcMats, fee, ...(r.uniq && { qo: qualOdds(c, r) }), ...((sp => sp < 1 && { spd: Math.round(sp * 1e4) / 1e4 })(foodCraftMul(c, at) * craftTimeMul(c, r) / (b._local && b.lf5 ? 10 : 1))) };   /* 2026-11-27 제작 레벨: 시간 Lv.100 −30% (주문할 때) */   /* 2026-11-27 생활 10배속(테스트 서버만)이면 제작 시간 ÷10 */   /* 2026-11-25 과일차: 주문할 때만 정함 (이미 넣은 주문은 안 바뀜) */   // qo: 주문할 때의 품질 확률 (받는 때 레벨이 바뀌어도 같음)
  Q.push(o); return { order: { id: o.id, r: r.id, n }, fee, _spend: fee };
}
// 2026-12-21 사용자: 제작 현황에서 끌어서 순서 바꾸기 (다른 건물 주문은 그대로)
// 2026-12-22 사용자: 만들고 있는 주문도 옮김 — 다 만든 개수는 완성품으로 남기고, 만들던 1개 진행만 버린 채 남은 개수를 옮긴 자리에서 새로 시작
export function craftMoveH(c, b, at) {
  on();
  const Q = c.life.cq || [], bld = String(b.bld || ''), ids = Array.isArray(b.ids) ? b.ids.map(String) : [];
  const V = cqView(c, at, bld), live = V.filter(o => o.done < o.n), wait = live.map(o => o.id);
  if (ids.length !== wait.length || new Set(ids).size !== ids.length || ids.some(id => !wait.includes(id))) fail(400, '제작 현황이 바뀌었어요. 다시 해 주세요');
  if (ids.every((id, i) => id === wait[i])) return { ok: 1 };
  const by = Object.fromEntries(Q.map(o => [o.id, o])), cur = live.find(o => o.started), keep = [];
  if (cur && ids[0] !== cur.id) {
    const o = by[cur.id], d = cur.done;
    if (d > 0) {
      const fee = o.fee ?? (REC_BY[o.r]?.fee || 0) * o.n, rest = { ...o, id: 'o' + crypto.randomUUID().slice(0, 12), n: o.n - d, got: 0, seed: crypto.randomUUID(), fee: Math.round(fee * (o.n - d) / o.n) };
      o.fee = fee - rest.fee; o.n = d; keep.push(o); by[rest.id] = rest; ids[ids.indexOf(cur.id)] = rest.id;
    }
  }
  const moved = cur && ids[0] !== cur.id, mine = ids.map(id => by[id]); if (moved) for (const o of mine) o.at = at;   // 만들던 주문을 옮기면 새 맨 앞이 지금부터 시작 (예전 시각이면 지난 시간만큼 저절로 진행돼 버림)
  const liveSet = new Set(wait);
  c.life.cq = Q.filter(o => cqBld(o) !== bld || !liveSet.has(o.id)).concat(keep, mine);
  return { ok: 1, ...(moved && { cut: 1 }) };
}
export function craftCancelH(c, b, at) {
  on();
  const Q = c.life.cq || [], id = String(b.id || '');
  const i = Q.findIndex(x => x.id === id);
  if (i < 0) fail(400, '없는 주문이에요');
  const o = cqView(c, at)[i], order = Q[i], r = REC_BY[o.r];
  const keep = Math.max(o.done, o.got || 0), remaining = o.n - keep;
  if (remaining <= 0) fail(400, '이미 완료됐어요. 완성품을 받아 주세요');

  const fee = o.fee ?? r.fee * o.n;
  const refund = Math.round(fee * remaining / o.n);
  if (r.ld) {
    for (const { t, v } of order.li || []) ldBag(c, t).push(v);
    if (order.lf) (c.life.fbag ||= []).push(order.lf);
    if (order.lc) (c.life.farm.bag ||= []).push(order.lc);
  } else {
    const N = c.life.matNpc ||= {};
    for (const [mat, qty] of Object.entries(r.in)) {
      const restored = give(c, mat, qty * remaining);
      const npcLeft = o.npcMats ? Math.max(0, (o.npcMats[mat] || 0) - qty * keep) : Math.round((o.npc || 0) * qty * remaining);
      const provenance = Math.min(restored, npcLeft);
      if (provenance > 0) N[mat] = (N[mat] || 0) + provenance;
    }
    c.gold += refund;
  }

  const waiting = Q.slice(i + 1).filter(x => cqBld(x) === o.bld);
  for (const x of waiting) x.at = Math.min(x.at, at);
  if (waiting.length && o.start <= at) waiting[0].at = at;
  if (keep > (o.got || 0)) Object.assign(order, { n: keep, fee: fee - refund });
  else Q.splice(i, 1);
  return { cancelled: id, refund: r.ld ? 0 : refund, ready: keep - (o.got || 0) };
}
const UQ_CLAIM = 500;
const CRAFT_XP_SK = r => ({ workshop: 'furn', jeweler: 'acc', restaurant: 'cook' })[r.bld];   // 경험치 = 그 건물 제작 분야 (가공품도 조금)
export async function craftClaimH(c, b, at, out, env, user) {
  on(); const V = cqView(c, at, ['workshop', 'jeweler', 'restaurant'].includes(b?.bld) ? b.bld : undefined).filter(o => o.ready > 0); if (!V.length) return { claimed: { mats: {}, items: [] } };   // bld: 그 건물 것만 받기 (없으면 모두). 받을 것이 없으면 바로 끝 (주석에 들어가 빠졌던 것 고침)
  let uqN = 0; const DB = env.DB, bag = { a: await bagCount(DB, user.id, false), f: await bagCount(DB, user.id, true) }; const tx = [], mats = {}, items = [], lx = {}, moreN = {}, ldOut = [], rowsIns = [];
  for (const o of V) {
    const r = REC_BY[o.r], Q = c.life.cq.find(x => x.id === o.id);
    if (r.uniq && !r.ld) { o.ready = Math.min(o.ready, Math.max(0, UQ_CLAIM - uqN)); if (!o.ready) continue; o.done = (o.got || 0) + o.ready; }   /* 2026-12-19 받을 몫을 먼저 자름 (경험치 · 기록도 받은 만큼만) */
    cnt(c, 'cf_' + r.id, r.ld || r.uniq ? o.ready : o.ready * r.qty);   // 2026-11-27 제작법마다 만든 수 (경제 지표)
    const xs = CRAFT_XP_SK(r); if (xs) { const g = lifeGain(c, xs, craftXp(r) * o.ready, at); if (g) (lx[xs] ||= { k: xs, got: 0, up: 0, a: 0, t: 0 }), lx[xs].got += g.got, lx[xs].up += g.up, lx[xs].lv = g.lv, lx[xs].a = Math.round((lx[xs].a + g.a) * 1000) / 1000, lx[xs].t = Math.round((lx[xs].t + g.t) * 1000) / 1000, lx[xs].bp = g.bp, lx[xs].bt = g.bt; }   /* 2026-12-02 머리 위 XP 고정+기간제 */   // 2026-11-27 제작 경험치 (한 번 만들 때마다)
    let more = 0; if (!r.uniq && !r.ld && r.bld === 'restaurant' && !r.lure && !r.big) { const p = cookMoreP(c); for (let i = 0; i < o.ready; i++) if (Math.random() < p) more++; }   // 요리 레벨: 하나 더 (Lv.100 30%)
    if (r.ld) { for (let i = 0; i < o.ready; i++) ldOut.push(ldFinish(c, o, at)); }
    else if (!r.uniq) { const k = o.ready * r.qty + more, got = give(c, r.out, k); if (more) moreN[r.out] = (moreN[r.out] || 0) + more; mats[r.out] = (mats[r.out] || 0) + got; if (o.npc > 0) { const N = c.life.matNpc ||= {}; N[r.out] = (N[r.out] || 0) + Math.ceil(got * o.npc); } lskTrack(c, 'procUnits', k); cnt(c, 'crP', k); }
    else { let i = o.got || 0; for (; i < o.done && uqN < UQ_CLAIM; i++, uqN++) {   /* 2026-12-19 9999개 주문: 장신구 · 가구는 한 번 받기에 500개까지, 나머지는 다음 받기 */
      const rolled = rollAcc(c, r, o.seed, i, Array.isArray(Q.qo) ? Q.qo : qualOdds(c, r)), uuid = `${o.id}-${i}`, bk = isFurn(r.out) ? 'f' : 'a', st = bk === 'f' || bag[bk] < CRAFT.accBag ? 'bag' : 'stored';   /* 2026-12-09 가구는 늘 가방 (보관함 없음, 주문 때 칸을 미리 봄) */ if (st === 'bag') bag[bk]++;
      const data = { ...rolled, maker: user.nick, at, ...(o.npc > 0 && { src: 'npc' }) };
      rowsIns.push([uuid, user.id, st, r.out, JSON.stringify(data), at]);   // 2026-12-03 한 번에 1000개까지 만들 수 있어서 15줄씩 묶어 넣음 (아래)
      items.push({ uuid, tpl: r.out, state: st, ...data }); lskTrack(c, 'craftItems'); if (r.acc) { lskTrack(c, 'craftAcc'); cnt(c, 'crA'); } else cnt(c, 'crF'); cnt(c, 'crQ_' + data.q);
    } Q.got = i; continue; }
    Q.got = o.done;
  }
  for (let i = 0; i < rowsIns.length; i += 15) { const R = rowsIns.slice(i, i + 15); tx.push(DB.prepare('INSERT OR IGNORE INTO mk_items (uuid, owner, state, tpl, data, at) VALUES ' + R.map(() => '(?, ?, ?, ?, ?, ?)').join(', ')).bind(...R.flat())); }
  // Preserve the first remaining start in each queue when removing claimed orders.
  const keptBuildings = new Set();
  for (const o of cqView(c, at)) {
    if (o.got >= o.n || keptBuildings.has(o.bld)) continue;
    keptBuildings.add(o.bld);
    c.life.cq.find(x => x.id === o.id).at = o.start;
  }
  c.life.cq = c.life.cq.filter(x => x.got < x.n); return { claimed: { mats, items, lx: Object.values(lx), more: moreN, ...(ldOut.length && { ld: ldOut }) }, tx };
}
// ───── 🧑‍🔧 알바 (2026-12-05 사용자): 규칙은 game-craft.js albaRun ─────
// 요청마다 play()가 albaSettle → 다 만든 만큼 재료를 쓰고 모아 둠 (돌려주는 값 = 쓴 골드, index.js가 spend 'craftG')
export function albaSettle(c, at) {
  const AL = c.life?.alba; if (!AL || typeof AL !== 'object') return 0; let fee = 0;
  for (const bld of Object.keys(AL)) {
    { const A = AL[bld], r = A && !A.prep && !A.x && REC_BY[A.r]; if (r) { if (A.spd && A.spd < albaTimeMul(c, r) * .66) { const s = Math.round(A.spd * 2e4) / 1e4; if (s < 1) A.spd = s; else delete A.spd; } A.x = 1; } }   // 2026-12-25 이벤트 중에 맡겨 '제작 시간 절반'이 저장된 알바: 그 몫을 빼고 xmDone으로만 2배
    const v = albaRun(c, bld, at); if (!v) { delete AL[bld]; continue; }
    if (v.prep) {   // 재료 손질: 손질한 물고기 · 작물을 가방에서 빼고 식재료는 모아 둠
      const A = AL[bld], fk = new Set(v.used.filter(x => x.t === 'f').map(x => x.k)), ck = new Set(v.used.filter(x => x.t === 'c').map(x => x.k)), L = c.life;
      if (fk.size) L.fbag = (L.fbag || []).filter(it => !fk.has(+it.k)); if (ck.size && L.farm) L.farm.bag = (L.farm.bag || []).filter(it => !ck.has(+it.k));
      cnt(c, 'prepF', fk.size); cnt(c, 'prepC', ck.size); A.at = v.at; A.n = v.n; A.on = v.on ? 1 : 0; A.why = v.why; A.acc = v.acc; continue;
    }
    for (const [id, q] of Object.entries(v.used)) take(c, id, q);
    const A = AL[bld]; A.at = v.at; A.n = v.n; A.on = v.on ? 1 : 0; A.why = v.why; fee += v.fee;
    if (v.n > (A.cn || 0)) { cnt(c, 'cf_' + v.r.id, (v.n - (A.cn || 0)) * v.r.qty); A.cn = v.n; }
  }
  return fee;
}
function albaGive(c, bld, at) {   // 모인 것 받기 (2026-12-05 사용자: 알바가 만든 건 제작 경험치 없음)
  const A = c.life.alba?.[bld];
  if (A?.prep) {   // 손질한 식재료: 정수만 받고 소수는 남김
    const acc = A.acc || {}, mats = {}; let any = 0;
    for (const [id, q] of Object.entries(acc)) { const w = Math.floor(Math.round(q * 100) / 100); if (w >= 1) { mats[id] = matAdd(c, id, w); acc[id] = Math.round((q - w) * 100) / 100; any = 1; } if (!(acc[id] > 0)) delete acc[id]; }
    if (!any) return null; cnt(c, 'albaN', A.n || 0); A.n = 0; A.acc = acc; return { mats, n: Object.values(mats).reduce((a, b) => a + b, 0) };
  }
  const r = A && REC_BY[A.r]; if (!r || !(A.n > 0)) return null;
  const k = A.n * r.qty, got = give(c, r.out, k), lx = null;
  lskTrack(c, 'procUnits', k); cnt(c, 'crP', k); cnt(c, 'albaN', A.n); A.n = 0; A.cn = 0;
  return { id: r.out, q: got, lx };
}
const ALBA_BLD = b => { const bld = String(b?.bld || ''); if (!FACS[bld]) fail(400, '없는 건물이에요'); return bld; };
export function albaStartH(c, b, at) {
  if (b?.prep) {   // 레스토랑 재료 손질
    on(); cook(); const bld = ALBA_BLD(b); if (bld !== 'restaurant') fail(400, '재료 손질은 레스토랑 알바만 해요');
    const gs = x => [...new Set((Array.isArray(x) ? x : []).filter(g => PREP_ALBA.grades.includes(g)))], g = { f: gs(b.prep.f), c: gs(b.prep.c) };
    if (!g.f.length && !g.c.length) fail(400, '손질할 등급을 골라 주세요');
    const AL = c.life.alba && typeof c.life.alba === 'object' ? c.life.alba : (c.life.alba = {}), old = AL[bld], got = old && !old.prep ? albaGive(c, bld, at) : null;
    AL[bld] = { prep: g, at, n: old?.prep ? old.n || 0 : 0, acc: old?.prep ? old.acc || {} : {}, on: 1, why: '' };
    return { alba: { bld, prep: g }, ...(got && { albaGot: got }) };
  }
  on(); const bld = ALBA_BLD(b), r = REC_BY[String(b.r || '')];
  if (!albaOk(r, bld)) fail(400, '알바에게 맡길 수 없는 제작법이에요');
  if (!recOpen(c, r)) fail(400, `${LIFE_INFO[recSk(r)].n} Lv.${r.min}부터 만들 수 있어요`);
  const AL = c.life.alba && typeof c.life.alba === 'object' ? c.life.alba : (c.life.alba = {}), got = albaGive(c, bld, at);   // 다른 걸 맡기면 모인 것은 먼저 받음
  const sp = foodCraftMul(c, at) * albaTimeMul(c, r);
  AL[bld] = { r: r.id, at, n: 0, on: 1, why: '', x: 1, ...(sp < 1 && { spd: Math.round(sp * 1e4) / 1e4 }) };
  return { alba: { bld, r: r.id }, ...(got && { albaGot: got }) };
}
export function albaStopH(c, b) {
  on(); const bld = ALBA_BLD(b), A = c.life.alba?.[bld]; if (!A) fail(400, '일하는 알바가 없어요');
  A.on = 0; A.why = 'stop'; if (!(A.n > 0) && !Object.keys(A.acc || {}).length) delete c.life.alba[bld];
  return { albaStop: bld };
}
export function albaClaimH(c, b, at) {
  on(); const bld = ALBA_BLD(b), got = albaGive(c, bld, at); if (!got) fail(400, '받을 것이 없어요');
  const A = c.life.alba[bld]; if (!A.on && !Object.keys(A.acc || {}).length) delete c.life.alba[bld];
  return { albaGot: got };
}
// 장착 칸 늘리기 (산 횟수 순서대로 10_slots 값, 부위마다 최대)
export function accSlotH(c, b) {
  on(); const t = String(b.t || ''); if (!ACC_SLOTS[t]) fail(400, '없는 부위예요');
  if (accSlotN(c, t) >= ACC_SLOTS[t][1]) fail(400, '이 부위는 더 늘릴 수 없어요'); const cost = accSlotCost(c); if (cost == null) fail(400, '모든 칸을 늘렸어요');
  if ((c.gold || 0) < cost) fail(400, '골드가 부족해요'); const B = c.life.accBuy ||= {}; B[t] = (B[t] || 0) + 1; return { slot: t, n: accSlotN(c, t), _spend: cost };
}
export async function accEquipH(c, b, at, out, env, user) {
  on(); const DB = env.DB, u = String(b.uuid || ''), row = await DB.prepare("SELECT uuid, tpl, data FROM mk_items WHERE uuid = ? AND owner = ? AND state = 'bag'").bind(u, user.id).first(); if (!row) fail(400, '가방에 없는 장신구예요');
  const d0 = JSON.parse(row.data || '{}'); const first = !d0.ex;   /* 2026-12-09 기간이 끝난 것도 낄 수 있음 (옵션만 안 들어감) */ if (first) d0.ex = at + WEAR.accDays * WEAR_DAY; d0.bd = 1;   /* 2026-11-30 사용자: 한 번 착용하면 귀속 (경매장에 못 팖) */   // 2026-11-26 직접 만든 것은 처음 낄 때부터 2주
  const t = ACC_BY[row.tpl]?.slot; if (!t) fail(400, '장신구가 아니에요'); const A = c.life.jw ||= {}, L = A[t] = (A[t] || []).filter(Boolean), tx = [];
  if (L.length >= accSlotN(c, t)) { const off = String(b.swap || ''); if (!L.includes(off)) fail(400, `${t} 칸이 꽉 찼어요. 바꿀 장신구를 골라 주세요`);
    L.splice(L.indexOf(off), 1); tx.push(DB.prepare("UPDATE mk_items SET state = 'bag' WHERE uuid = ? AND owner = ? AND state = 'equip'").bind(off, user.id), G(DB)); c._acc = (c._acc || []).filter(x => x.uuid !== off); }
  L.push(u); tx.push(DB.prepare("UPDATE mk_items SET state = 'equip', data = ? WHERE uuid = ? AND owner = ? AND state = 'bag'").bind(JSON.stringify(d0), u, user.id), G(DB));
  (c._acc ||= []).push({ uuid: u, tpl: row.tpl, data: d0 }); return { equipped: u, ex: d0.ex, started: first ? 1 : 0, tx };
}
// 2026-12-05 🎒 장신구 프리셋 착용: 프리셋에 없는 낀 것은 가방으로, 프리셋 것 중 가방에 있는 것은 낌 (칸 수 · 사용 기간 확인). 팔렸거나 분해된 것은 건너뜀
// 2026-12-05 사용자: 테스트 서버 전용 — 가상 장신구를 가방에 넉넉히 (품질 · 옵션 무작위, data.dev = 1)
export async function accDevFillH(c, b, at, out, env, user) {
  const DB = env.DB, R = Object.values(REC_BY).filter(r => ACC_BY[r.out] && !r.furn), have = await bagCount(DB, user.id, false), n = Math.max(0, Math.min(+b.n || 120, CRAFT.accBag - have)), tx = [];
  const QW = [['rough', 1], ['normal', 3], ['good', 4], ['great', 3], ['master', 2], ['legend', 1]], qPick = () => { let x = Math.random() * 14; for (const [q, w] of QW) { if ((x -= w) < 0) return q; } return 'good'; };
  for (let i = 0; i < n && R.length; i++) { const r = R[Math.floor(Math.random() * R.length)], d = rollAcc(c, r, `dev${at}${i}${Math.random()}`, i, [[qPick(), 1]]), uuid = crypto.randomUUID();
    tx.push(DB.prepare("INSERT INTO mk_items (uuid, owner, state, tpl, data, at) VALUES (?, ?, 'bag', ?, ?, ?)").bind(uuid, user.id, r.out, JSON.stringify({ ...d, maker: user.nick, dev: 1 }), at + i)); }
  return { accN: tx.length, tx };
}
export async function accPresetUseH(c, P, at, out, env, user) {
  on(); const DB = env.DB, want = {}; for (const t of Object.keys(ACC_SLOTS)) want[t] = [...new Set((P?.[t] || []).map(String))].slice(0, accSlotN(c, t));
  const all = Object.values(want).flat(), rows = all.length ? (await DB.prepare(`SELECT uuid, tpl, data, state FROM mk_items WHERE owner = ? AND uuid IN (${all.map(() => '?').join(',')})`).bind(user.id, ...all).all()).results : [];
  const by = new Map(rows.map(r => [r.uuid, r])), A = c.life.jw ||= {}, tx = [], miss = []; let on2 = 0, off = 0;
  for (const t of Object.keys(ACC_SLOTS)) {
    const keep = want[t].filter(u => { const r = by.get(u); if (!r || ACC_BY[r.tpl]?.slot !== t || !['bag', 'equip'].includes(r.state)) { miss.push(u); return false; } return true; });
    for (const u of (A[t] || []).filter(Boolean)) if (!keep.includes(u)) { tx.push(DB.prepare("UPDATE mk_items SET state = 'bag' WHERE uuid = ? AND owner = ? AND state = 'equip'").bind(u, user.id), G(DB)); c._acc = (c._acc || []).filter(x => x.uuid !== u); off++; }
    for (const u of keep) { const r = by.get(u); if (r.state === 'equip') continue; const d0 = JSON.parse(r.data || '{}'); if (!d0.ex) d0.ex = at + WEAR.accDays * WEAR_DAY; d0.bd = 1;
      tx.push(DB.prepare("UPDATE mk_items SET state = 'equip', data = ? WHERE uuid = ? AND owner = ? AND state = 'bag'").bind(JSON.stringify(d0), u, user.id), G(DB)); (c._acc ||= []).push({ uuid: u, tpl: r.tpl, data: d0 }); on2++; }
    A[t] = keep;
  }
  return { gpUse: { k: 'j', on: on2, off, miss: miss.length }, tx };
}
// 2026-12-22 사용자: ✨ 자동 장착 {s: {ring: [uuid…], neck, ear, brace}} = 프리셋 착용과 같은 처리, 하나라도 못 끼면 통째로 거절
export async function accAutoH(c, b, at, out, env, user) {
  const s = b.s && typeof b.s === 'object' ? b.s : {}, P = {}; for (const t of Object.keys(ACC_SLOTS)) P[t] = Array.isArray(s[t]) ? s[t].slice(0, 20) : [];
  const n = Object.values(P).flat().length; if (!n) fail(400, '착용할 장신구가 없어요'); if (Object.keys(P).some(t => new Set(P[t].map(String)).size > accSlotN(c, t))) fail(400, '장신구 칸보다 많아요');
  const r = await accPresetUseH(c, P, at, out, env, user); if (r.gpUse.miss) fail(400, '가방에 없는 장신구가 있어요. 다시 골라 주세요'); return r;
}
export function accUnequipH(c, b, at, out, env, user) {
  on(); const u = String(b.uuid || ''), A = c.life.jw || {}, t = Object.keys(A).find(k => (A[k] || []).includes(u)); if (!t) fail(400, '장착하지 않은 장신구예요');
  A[t] = A[t].filter(x => x !== u); c._acc = (c._acc || []).filter(x => x.uuid !== u);
  return { unequipped: u, tx: [env.DB.prepare("UPDATE mk_items SET state = 'bag' WHERE uuid = ? AND owner = ? AND state = 'equip'").bind(u, user.id), G(env.DB)] };
}
// 분해: 가방 · 보관함의 장신구만 (장착 · 매물 · 정산함은 안 됨). 재료 30% (1개짜리는 0), NPC 출처면 돌려받는 재료도 NPC 출처
// 2026-11-30 사용자: 여러 개 한 번에 {uuids: [...]} (예전 {uuid}도 됨, 한 번에 100개까지)
export async function accDismantleH(c, b, at, out, env, user) {
  on(); const DB = env.DB, us = [...new Set((Array.isArray(b.uuids) ? b.uuids : [b.uuid]).map(x => String(x || '')).filter(Boolean))].slice(0, 100); if (!us.length) fail(400, '분해할 장신구를 골라 주세요');
  const rows = []; for (let i = 0; i < us.length; i += 90) { const part = us.slice(i, i + 90); rows.push(...(await DB.prepare(`SELECT uuid, tpl, data FROM mk_items WHERE owner = ? AND state IN ('bag', 'stored') AND uuid IN (${part.map(() => '?').join(',')})`).bind(user.id, ...part).all()).results); }   // 2026-12-06 사용자: 100개를 고르면 오류 (D1은 한 문장에 값 100개까지 — 100 + 주인 = 101) → 90개씩 나눠 읽음
  if (rows.length !== us.length) fail(400, '분해할 수 없는 장신구가 있어요 (장착 · 매물 중이면 먼저 빼 주세요)');
  if (rows.some(r => { try { return JSON.parse(r.data || '{}').lock; } catch { return false; } })) fail(400, '잠긴 장신구는 분해할 수 없어요 (잠금을 먼저 풀어 주세요)');   /* 2026-12-14 스드1 건의: 장신구 잠금 */
  const back = {}, tx = [];
  for (const row of rows) { const d = JSON.parse(row.data || '{}'), rid = d.r || Object.values(REC_BY).find(r => r.out === row.tpl)?.id;
    const SV = salvageOf(rid), isAcc = ACC_BY[row.tpl] && !isFurn(row.tpl);   /* 2026-12-16 장신구는 재료 한 개씩 50% 확률 (가구는 그대로) */
    for (const [id, q] of (isAcc ? accSalvRoll(SV) : SV)) { const g = give(c, id, q); back[id] = (back[id] || 0) + g; if (d.src === 'npc' && g > 0) { const N = c.life.matNpc ||= {}; N[id] = (N[id] || 0) + g; } }
    if (ACC_BY[row.tpl] && !isFurn(row.tpl)) { const td = accExtDrop({ tpl: row.tpl, data: d }, Math.random()); if (td) back[ACC_EXT_TOOL.id] = (back[ACC_EXT_TOOL.id] || 0) + give(c, ACC_EXT_TOOL.id, td); }   /* 2026-12-16 분해하면 가끔 연장 도구 */
    cnt(c, 'crD'); tx.push(DB.prepare("DELETE FROM mk_items WHERE uuid = ? AND owner = ? AND state IN ('bag', 'stored')").bind(row.uuid, user.id), G(DB)); }
  return { dismantled: us.length === 1 ? us[0] : us, n: rows.length, back, tx };
}
// 2026-12-09 사용자: 장신구 기간 연장 = 같은 종류 장신구 하나를 써서 7일 더 (남은 기간은 최대 28일까지). 쓸 것은 가방에서 저절로 (잠금 · 장착 · 매물 아닌 것 중 기간이 끝났거나 덜 좋은 것부터)
// 2026-12-14 스드1 건의: 장신구 잠금 (data.lock) — 잠긴 것은 분해 · 기간 연장 재료 · 경매장 팔기에서 빠짐. 한 번 더 누르면 풂
export async function accLockH(c, b, at, out, env, user) {
  on(); const DB = env.DB, u = String(b.uuid || ''), row = await DB.prepare("SELECT uuid, tpl, data, state FROM mk_items WHERE uuid = ? AND owner = ? AND state IN ('bag', 'equip', 'stored')").bind(u, user.id).first(); if (!row || !ACC_BY[row.tpl] || isFurn(row.tpl)) fail(400, '장신구가 없어요');
  const d = JSON.parse(row.data || '{}'); if (d.lock) delete d.lock; else d.lock = 1;
  return { accLock: { uuid: u, lock: d.lock ? 1 : 0 }, tx: [DB.prepare("UPDATE mk_items SET data = ? WHERE uuid = ? AND owner = ? AND state = ?").bind(JSON.stringify(d), u, user.id, row.state), G(DB)] };
}
export const ACC_EXT = { days: 7, max: 28 };
export async function accExtendH(c, b, at, out, env, user) {
  on(); const DB = env.DB, u = String(b.uuid || ''), row = await DB.prepare("SELECT uuid, tpl, data, state FROM mk_items WHERE uuid = ? AND owner = ? AND state IN ('bag', 'equip', 'stored')").bind(u, user.id).first(); if (!row || !ACC_BY[row.tpl]) fail(400, '장신구가 없어요');
  const d0 = JSON.parse(row.data || '{}'), base = Math.max(at, d0.ex || at + WEAR.accDays * WEAR_DAY), cap = at + ACC_EXT.max * WEAR_DAY; if (base >= cap - 36e5) fail(400, `남은 기간은 최대 ${ACC_EXT.max}일까지예요`);
  if (b.tool) {   // 2026-12-16 🔧 연장 도구로 연장 (개수 = accExtN)
    const n = accExtN({ tpl: row.tpl, data: d0 }), have = Math.floor(c.life.mat?.[ACC_EXT_TOOL.id] || 0); if (have < n) fail(400, `연장 도구가 모자라요 (${n}개 필요, 지금 ${have}개)`);
    c.life.mat[ACC_EXT_TOOL.id] = have - n; if (!c.life.mat[ACC_EXT_TOOL.id]) delete c.life.mat[ACC_EXT_TOOL.id]; cnt(c, 'accExt'); d0.ex = Math.min(cap, base + ACC_EXT.days * WEAR_DAY);
    return { extended: u, ex: d0.ex, tools: n, tx: [DB.prepare("UPDATE mk_items SET data = ? WHERE uuid = ? AND owner = ? AND state = ?").bind(JSON.stringify(d0), u, user.id, row.state), G(DB)] };
  }
  const Q = ['rough', 'normal', 'good', 'great', 'master', 'legend'], L = ((await DB.prepare("SELECT uuid, data FROM mk_items WHERE owner = ? AND tpl = ? AND state = 'bag' AND uuid <> ?").bind(user.id, row.tpl, u).all()).results || []).map(r => ({ uuid: r.uuid, d: JSON.parse(r.data || '{}') })).filter(r => !r.d.lock);
  if (!L.length) fail(400, `가방에 같은 장신구(${ACC_BY[row.tpl].n || '같은 종류'})가 하나 더 있어야 해요`);
  L.sort((a, x) => (accWorn(x.d, at) - accWorn(a.d, at)) || (Q.indexOf(a.d.q) - Q.indexOf(x.d.q)) || ((a.d.ex || 9e15) - (x.d.ex || 9e15)));
  const pick = String(b.use || ''), use = pick ? L.find(x => x.uuid === pick) : L[0]; if (!use) fail(400, '고른 장신구를 쓸 수 없어요 (같은 종류 · 가방 · 잠금 아님)'); d0.ex = Math.min(cap, base + ACC_EXT.days * WEAR_DAY);
  return { extended: u, ex: d0.ex, used: use.uuid, tx: [DB.prepare("DELETE FROM mk_items WHERE uuid = ? AND owner = ? AND state = 'bag'").bind(use.uuid, user.id), G(DB), DB.prepare("UPDATE mk_items SET data = ? WHERE uuid = ? AND owner = ? AND state = ?").bind(JSON.stringify(d0), u, user.id, row.state), G(DB)] };
}
// 2026-12-16 사용자: 끼고 있는 장신구 모두 한 번에 +7일 (연장 도구로). 기간이 짧은 것부터, 28일 꽉 찬 것 · 도구가 모자란 것은 건너뜀
export async function accExtendAllH(c, b, at, out, env, user) {
  on(); const DB = env.DB, ids = accEquipped(c), T = ACC_EXT_TOOL.id; if (!ids.length) fail(400, '끼고 있는 장신구가 없어요');
  const rows = ((await DB.prepare(`SELECT uuid, tpl, data FROM mk_items WHERE owner = ? AND state = 'equip' AND uuid IN (${ids.map(() => '?').join(',')})`).bind(user.id, ...ids).all()).results || []).map(r => ({ ...r, d: JSON.parse(r.data || '{}') }));
  const cap = at + ACC_EXT.max * WEAR_DAY, have = Math.floor(c.life.mat?.[T] || 0), tx = [], done = []; let used = 0, short = 0;
  rows.sort((a, x) => (a.d.ex || 9e15) - (x.d.ex || 9e15));
  for (const r of rows) { const base = Math.max(at, r.d.ex || at + WEAR.accDays * WEAR_DAY); if (base >= cap - 36e5) continue; const n = accExtN({ tpl: r.tpl, data: r.d }); if (have - used < n) { short++; continue; }
    used += n; r.d.ex = Math.min(cap, base + ACC_EXT.days * WEAR_DAY); done.push(r.uuid); tx.push(DB.prepare("UPDATE mk_items SET data = ? WHERE uuid = ? AND owner = ? AND state = 'equip'").bind(JSON.stringify(r.d), r.uuid, user.id), G(DB)); }
  if (!done.length) fail(400, short ? `연장 도구가 모자라요 (지금 ${have}개)` : '모두 최대 기간(28일)이에요');
  c.life.mat[T] = have - used; if (!c.life.mat[T]) delete c.life.mat[T]; cnt(c, 'accExt', done.length);
  return { extAll: { n: done.length, tools: used, short }, tx };
}
export async function accTakeH(c, b, at, out, env, user) {   // 보관함 → 가방 (가방 100개 미만일 때)
  on(); const DB = env.DB, u = String(b.uuid || ''), row = await DB.prepare("SELECT tpl FROM mk_items WHERE uuid = ? AND owner = ? AND state = 'stored'").bind(u, user.id).first(); if (!row) fail(400, '보관함에 없는 물건이에요');
  const F = isFurn(row.tpl), n = await bagCount(DB, user.id, F); const cap = F ? CRAFT.bag : CRAFT.accBag; if (n >= cap) fail(400, `${F ? '가구' : '장신구'} 가방이 꽉 찼어요 (${cap}개)`); return { taken: u, tx: [DB.prepare("UPDATE mk_items SET state = 'bag' WHERE uuid = ? AND owner = ? AND state = 'stored'").bind(u, user.id), G(DB)] };
}
// 내 장신구 전부 (가방 · 보관함 · 장착 · 매물 · 정산함)
export async function accList(env, user) {
  const rows = (await env.DB.prepare("SELECT uuid, tpl, data, state FROM mk_items WHERE owner = ? AND state IN ('bag', 'stored', 'equip', 'listed', 'mail') ORDER BY at DESC LIMIT 400").bind(user.id).all()).results;
  return { items: rows.map(r => ({ uuid: r.uuid, tpl: r.tpl, state: r.state, data: JSON.parse(r.data || '{}') })), bag: CRAFT.accBag, bagF: CRAFT.bag };   // 2026-11-25 가구 · 장신구 가방 각각 100
}
// 시험용 (테스트 서버 · localhost만): 대기열 시각을 ms만큼 앞으로 당김 = 그만큼 시간이 흐른 것과 같음 (접속을 끊은 동안 진행 시험)
export function craftSkipH(c, b) { if (!b._local) fail(403, '테스트 서버에서만 돼요'); const ms = Math.max(0, Math.min(864e5, +b.ms || 0)); for (const o of c.life.cq || []) o.at -= ms; for (const A of Object.values(c.life.alba || {})) if (A?.at) A.at -= ms;   /* 2026-12-05 알바도 */ return { skipped: ms }; }

// ── 2026-11-25 가구 설치 · 이동 · 철거 (5단계). 아이템 상태(mk_items)와 집 배치(life.house.furn)를 캐릭터 저장과 한 batch로 → 하나라도 어긋나면 모두 되돌림
const houseOf = c => { const h = c.life.house; if (!h || !h.d) fail(400, '먼저 치복동에 집을 지어 주세요'); h.furn = Array.isArray(h.furn) ? h.furn : []; return h; };
// 2026-11-25 돌리기: r = 0~3 (바닥 가구만, 정수 0~3이 아니면 furnCheck가 거절). 안 보내면 r0 (설치 = 0, 옮기기 = 지금 방향 그대로)
const spot = (b, r0 = 0) => ({ x: Math.floor(+b.x), y: Math.floor(+b.y), f: +b.f ? 1 : 0, r: b.r == null || b.r === '' ? r0 : +b.r });
export async function furnPlaceH(c, b, at, out, env, user) {
  on(); const h = houseOf(c), DB = env.DB, u = String(b.uuid || ''), row = await DB.prepare("SELECT uuid, tpl, data FROM mk_items WHERE uuid = ? AND owner = ? AND state IN ('bag', 'stored')").bind(u, user.id).first();
  if (!row || !FURN_BY[row.tpl]) fail(400, '가방에 없는 가구예요'); const it = { uuid: row.uuid, tpl: row.tpl, data: JSON.parse(row.data || '{}') }, P = [...h.furn, { u, ...spot(b) }], chk = furnCheck(h.lv, P, [...(c._furn || []), it]);
  if (!chk.ok) fail(400, chk.err); h.furn = P; (c._furn ||= []).push(it); cnt(c, 'fuPlace');
  return { placed: u, tx: [DB.prepare("UPDATE mk_items SET state = 'placed' WHERE uuid = ? AND owner = ? AND state IN ('bag', 'stored')").bind(u, user.id), G(DB)] };
}
export function furnMoveH(c, b, at, out, env, user) {   // 원래 자리 → 새 자리(· 방향)를 한 번에 (실패하면 원래 자리 그대로). 돌리기 = 같은 자리 + 새 r
  on(); const h = houseOf(c), u = String(b.uuid || ''), i = h.furn.findIndex(p => p.u === u); if (i < 0) fail(400, '설치하지 않은 가구예요');
  const P = h.furn.map((p, k) => (k === i ? { u, ...spot(b, p.r || 0) } : p)), chk = furnCheck(h.lv, P, c._furn || []); if (!chk.ok) fail(400, chk.err); h.furn = P;
  return { moved: u, r: P[i].r, tx: [env.DB.prepare("UPDATE mk_items SET state = 'placed' WHERE uuid = ? AND owner = ? AND state = 'placed'").bind(u, user.id), G(env.DB)] };
}
export async function furnRemoveH(c, b, at, out, env, user) {   // 철거 → 가방 (꽉 차면 보관함). 배치 기록이 없는 '설치' 상태(복구 등으로 남은 것)도 여기서 꺼냄
  on(); const h = houseOf(c), DB = env.DB, u = String(b.uuid || ''), st = 'bag';   /* 2026-12-09 가구 보관함 없음 */
  if (!h.furn.some(p => p.u === u) && !(c._furn || []).some(x => x.uuid === u)) fail(400, '설치하지 않은 가구예요');
  h.furn = h.furn.filter(p => p.u !== u); c._furn = (c._furn || []).filter(x => x.uuid !== u);
  return { removed: u, to: st, tx: [DB.prepare("UPDATE mk_items SET state = ? WHERE uuid = ? AND owner = ? AND state = 'placed'").bind(st, u, user.id), G(DB)] };
}
// 2026-11-26 집 꾸미기 새 편집기: 화면에서 마음대로 바꾼 뒤 '저장'에 한 번만 → 배치 전체를 받아 한꺼번에 검사 · 적용
// b.layout = [{u, x, y, r, f}] (새 배치 전체), b.rid = 같은 저장을 두 번 보내도 한 번만 (선택)
// - 내 가구(가방 · 보관함 · 설치)만, 같은 uuid 두 번 X, furnCheck(범위 · 겹침 · 한도 · 문 앞 · 갇힌 칸)로 배치 전체를 검사 → 하나라도 어긋나면 통째로 거절
// - 새로 놓은 것 → 'placed', 빠진 것 → 'bag' (가구 가방이 꽉 차면 'stored', 지우지 않음), 그대로인 것도 '아직 설치 중'인지 가드 → 캐릭터 저장과 한 batch
export async function furnSaveH(c, b, at, out, env, user) {
  on(); const h = houseOf(c), DB = env.DB, L0 = b.layout;
  if (!Array.isArray(L0)) fail(400, '배치가 이상해요'); if (L0.length > 200) fail(400, '가구가 너무 많아요');
  const rid = b.rid == null ? '' : String(b.rid).slice(0, 40); if (rid && h.sr === rid) return { saved: h.furn.length, same: 1 };   // 같은 저장을 다시 보냄 (응답을 못 받고 다시 누름)
  const L = L0.map(p => ({ u: String(p?.u ?? ''), x: +p?.x, y: +p?.y, f: p?.f == null || p?.f === '' ? 0 : +p.f, r: p?.r == null || p?.r === '' ? 0 : +p.r }));
  const seen = new Set(); for (const p of L) { if (!p.u) fail(400, '없는 가구예요'); if (seen.has(p.u)) fail(400, '같은 가구를 두 번 놓을 수 없어요'); seen.add(p.u); }
  const rows = L.length ? (await DB.prepare(`SELECT uuid, tpl, data, state FROM mk_items WHERE owner = ? AND state IN ('bag', 'stored', 'placed') AND uuid IN (${L.map(() => '?').join(',')})`).bind(user.id, ...L.map(p => p.u)).all()).results : [];
  const byU = Object.fromEntries(rows.map(r => [r.uuid, r]));
  for (const p of L) { const r = byU[p.u]; if (!r) fail(400, '내 가방 · 보관함에 없는 가구가 있어요'); if (!FURN_BY[r.tpl]) fail(400, '가구가 아닌 물건이 있어요'); }
  const items = rows.map(r => ({ uuid: r.uuid, tpl: r.tpl, data: JSON.parse(r.data || '{}') })), chk = furnCheck(h.lv, L, items); if (!chk.ok) fail(400, chk.err);
  const newU = new Set(L.map(p => p.u)), oldU = new Set([...h.furn.map(p => p.u), ...(c._furn || []).map(x => x.uuid)]);
  const added = L.filter(p => byU[p.u].state !== 'placed'), kept = L.filter(p => byU[p.u].state === 'placed'), removed = [...oldU].filter(u => !newU.has(u));
  const fromBag = added.filter(p => byU[p.u].state === 'bag').length; let room = removed.length ? CRAFT.bag - (await bagCount(DB, user.id, true) - fromBag) : 0;
  const to = {}, tx = [];
  for (const p of added) tx.push(DB.prepare("UPDATE mk_items SET state = 'placed' WHERE uuid = ? AND owner = ? AND state = ?").bind(p.u, user.id, byU[p.u].state), G(DB));
  for (const p of kept) tx.push(DB.prepare("UPDATE mk_items SET state = 'placed' WHERE uuid = ? AND owner = ? AND state = 'placed'").bind(p.u, user.id), G(DB));   // 저장하는 사이 팔리거나 분해됐으면 통째로 되돌림
  for (const u of removed) { const st = 'bag'; room--;   /* 2026-12-09 가구 보관함 없음 */ to[u] = st; tx.push(DB.prepare("UPDATE mk_items SET state = ? WHERE uuid = ? AND owner = ? AND state = 'placed'").bind(st, u, user.id), G(DB)); }
  h.furn = L.map(p => ({ u: p.u, x: p.x, y: p.y, f: p.f, r: p.r })); if (rid) h.sr = rid; c._furn = items; cnt(c, 'fuSave');
  return { saved: L.length, added: added.length, removed: removed.length, to, tx };
}
// 집 단계가 바뀐 뒤 · 가구 크기가 바뀐 뒤 (2026-11-25 침대 · 테이블): 안 맞는 가구만 보관함으로 (지우지 않음). play()가 요청마다 부름 → 다 맞으면 바로 끝
export async function furnRefit(c, env, user) {
  const h = c.life.house; if (!h?.furn?.length || furnCheck(h.lv, h.furn, c._furn || []).ok) return []; const K = furnKeep(h.lv, h.furn, c._furn || []); if (!K.out.length) return [];
  h.furn = K.keep; c._furn = (c._furn || []).filter(x => !K.out.some(p => p.u === x.uuid)); const st = 'bag'; return K.out.map(p => env.DB.prepare("UPDATE mk_items SET state = ? WHERE uuid = ? AND owner = ? AND state = 'placed'").bind(st, p.u, user.id));
}
// 다른 사람 집 안 (누구나): 단계 · 배치 · 가구 종류 · 품질 (15초 기억)
const ROOM_MEM = new Map();
export async function houseRoom(env, id) {
  id = Math.floor(+id); const m = ROOM_MEM.get(id); if (m && Date.now() - m.at < 15e3) return m.v;
  const r = await env.DB.prepare('SELECT life FROM characters WHERE user_id = ?').bind(id).first(); if (!r) fail(404, '없는 집이에요');
  let h = {}; try { h = JSON.parse(r.life || '{}').house || {}; } catch {}
  const P = Array.isArray(h.furn) ? h.furn : [], rows = P.length ? (await env.DB.prepare(`SELECT uuid, tpl, data FROM mk_items WHERE owner = ? AND state = 'placed' AND uuid IN (${P.map(() => '?').join(',')})`).bind(id, ...P.map(p => p.u)).all()).results : [];
  const by = Object.fromEntries(rows.map(x => [x.uuid, x])), v = { lv: h.lv || 0, furn: P.filter(p => by[p.u]).map(p => ({ ...p, tpl: by[p.u].tpl, q: JSON.parse(by[p.u].data || '{}').q || 'normal', ...(h.aq?.[p.u]?.id && { aq: { id: h.aq[p.u].id, len: h.aq[p.u].len } }) })) };   // aq: 수조 물고기 (2026-11-26)
  if (ROOM_MEM.size > 300) ROOM_MEM.clear(); ROOM_MEM.set(id, { at: Date.now(), v }); return v;
}
export const houseRoomReset = id => ROOM_MEM.delete(Math.floor(+id));

// ── 2026-11-25 6단계: 카페 식재료 손질 · 요리 사용 ──
// 손질: 물고기 가방(life.fbag) · 작물 가방(life.farm.bag)의 고른 것(k) → 식재료 (수율은 game-life.js PREP). 창고 · 도감 · 낚은 기록(cnt)은 그대로
// 전설은 기본 대상이 아님: legend: 1을 같이 보내야 (화면이 한 번 더 확인)
const cook = () => { if (!LIFE6.cook || !LIFE2.craft) fail(403, '요리는 아직 준비 중이에요'); };
export function cookPrepH(c, b) {   // 2026-11-27 사용자: 식재료마다 합친 뒤 소수점 아래는 버림 (조각을 모아 두지 않음), 합쳐서 1개도 안 나오면 손질 안 됨
  cook(); const L = c.life, tot = {}, n = { fish: 0, crop: 0 }, pick = {};
  for (const [kind, list, src] of [['fish', b.fish, L.fbag || []], ['crop', b.crop, L.farm?.bag || []]]) {
    const ks = new Set((Array.isArray(list) ? list : []).slice(0, 300).map(Number)); pick[kind] = ks;
    for (const it of src.filter(x => ks.has(+x.k))) { const P = prepOfItem(kind, it.id); if (!P) fail(400, '손질할 수 없는 것이 있어요'); if (P.legend && !b.legend) fail(400, '전설은 따로 확인한 뒤 손질해요');
      tot[P.to] = (tot[P.to] || 0) + P.n; for (const [id, q] of Object.entries(P.ex || {})) tot[id] = (tot[id] || 0) + q; n[kind]++; }
  }
  if (!n.fish && !n.crop) fail(400, '손질할 것을 골라 주세요');
  const whole = Object.fromEntries(Object.entries(tot).map(([id, q]) => [id, Math.floor(Math.round(q * 100) / 100)]));
  if (!Object.values(whole).some(q => q >= 1)) fail(400, '손질하면 식재료가 1개 이상 나와야 해요 (소수점 아래는 버려져요). 더 골라 주세요');
  L.fbag = (L.fbag || []).filter(it => !pick.fish.has(+it.k)); if (L.farm) L.farm.bag = (L.farm.bag || []).filter(it => !pick.crop.has(+it.k));
  const got = {}; for (const [id, q] of Object.entries(whole)) if (q >= 1) got[id] = matAdd(c, id, q);
  delete L.prepR;   // 예전 조각 모으기 기록은 없앰
  cnt(c, 'prepF', n.fish); cnt(c, 'prepC', n.crop); return { prepped: n, got };
}
// 🔁 2026-12-22 재료 교환 {a 줄 것, b 받을 것, n 받을 개수}
export function cookSwapH(c, b) {
  cook(); const a = String(b.a || ''), t = String(b.b || ''), r = swapN(a, t), n = Number(b.n); if (!r) fail(400, '바꿀 수 없는 재료예요');
  if (!Number.isInteger(n) || n < 1 || n > SWAP.max) fail(400, '개수를 확인해 주세요');
  const M = c.life.mat || {}, use = r * n; if (Math.floor(M[a] || 0) < use) fail(400, '재료가 모자라요');
  M[a] -= use; const got = matAdd(c, t, n); cnt(c, 'swap'); cnt(c, 'swO_' + a, use); cnt(c, 'swI_' + t, n);
  return { swap: { a, b: t, use, got: got || n }, log: ['swap', `${a} ${use} → ${t} ${n}`] };
}
// 요리 사용: 한 번에 1종 30분. 다른 요리가 켜져 있으면 replace: 1이 있어야 (화면 확인창), 같은 요리는 다시 30분으로 (쌓이지 않음)
export function foodUseH(c, b, at) {
  cook(); const id = String(b.id || ''), F = FOOD_BY[id]; if (!F) fail(400, '없는 요리예요');
  if (Math.floor(c.life.mat?.[id] || 0) < 1) fail(400, '요리가 없어요');
  // 2026-11-26 사용자: 동시에 3종까지. 같은 요리는 시간만 다시, 칸이 다 찼으면 drop(뺄 요리 id)이 있어야 (화면에서 고름)
  const L = foodsOn(c, at).map(x => ({ ...x })), same = L.find(x => foodBase(x.id) === foodBase(id)), until = at + foodMin(F) * 60e3;   // 2026-12-01 대용량 · 보통은 같은 음식 (칸 하나)
  if (same && same.until > until) fail(400, `${FOOD_BY[same.id].n} 효과가 더 오래 남아 있어요 (먹으면 시간이 줄어요)`);
  if (!same && L.length >= FOOD_SLOTS) { const di = L.findIndex(x => x.id === b.drop); if (di < 0) fail(409, `요리 효과는 ${FOOD_SLOTS}개까지예요. 뺄 효과를 골라 주세요`); L.splice(di, 1); }
  foodTake(c, id, 1); c.life.mat[id] -= 1; if (same) Object.assign(same, { id, until, at }); else L.push({ id, until, at }); c.life.food = L;   /* 2026-11-26 산 음식(기한 가까운 것)부터 먹음 */ cnt(c, 'foodUse'); cnt(c, 'fu_' + id); return { food: c.life.food };
}
// 🍱 2026-12-01 대용량 음식은 레스토랑 제작법 (game-craft.js make_big_*)
// 🌟 2026-11-30 전설 요리 v2 (사용자): 전설 재료 아무거나 통째로 2개 (물고기 가방 · 작물 가방, 같은 종류 2개도 됨) → 그 조합의 요리. 실패 없음
//   b.items = [{ t: 'f' | 'c', k }, { t, k }]. 대기열에서 개당 30분 (LD_SEC, 요리 레벨로 줄어듦). 옵션은 받을 때 랜덤 (두 재료 값이 비쌀수록 좋은 옵션)
const ldBag = (c, t) => (t === 'f' ? (c.life.fbag ||= []) : ((c.life.farm ||= {}).bag ||= []));
export function ldCookH(c, b, at) {
  cook(); const L = c.life, it = Array.isArray(b.items) ? b.items.slice(0, 3) : [];
  if (it.length !== 2) fail(400, '전설 재료 2개를 골라 주세요');
  const pick = it.map(x => { const t = x?.t === 'c' ? 'c' : 'f', bag = ldBag(c, t), i = bag.findIndex(y => +y.k === +x.k), v = bag[i], D = v && (t === 'f' ? FISH_BY : CROP_BY)[v.id];
    if (!v || D?.grade !== 'legend' || !LD_ING[v.id]) fail(400, '가방에서 전설 물고기 · 채소 · 과일 · 곡물을 골라 주세요'); return { t, v }; });
  if (pick[0].t === pick[1].t) fail(400, '전설 물고기 하나 + 전설 채소 · 과일 · 곡물 하나를 골라 주세요');   // 2026-11-30 사용자: 물고기 + 작물만
  if (!recOpen(c, REC_BY.make_ldish)) fail(400, `전설 요리는 요리 Lv.${REC_BY.make_ldish.min}부터 만들 수 있어요`);   // 2026-11-27 사용자
  const Q = Array.isArray(L.cq) ? L.cq : (L.cq = []); if (Q.filter(o => cqBld(o) === 'restaurant').length >= cqCap(c, 'restaurant')) fail(400, `레스토랑 대기열이 꽉 찼어요 (${cqCap(c, 'restaurant')}칸)`);
  for (const { t, v } of pick) { const bag = ldBag(c, t); bag.splice(bag.findIndex(y => y === v), 1); }
  cnt(c, 'ldCook');
  const r = REC_BY.make_ldish, sp = foodCraftMul(c, at) * craftTimeMul(c, r) / (b._local && b.lf5 ? 10 : 1),   /* 2026-12-21 사용자: 과일차가 전설 요리 시간도 줄임 */ seed = crypto.randomUUID(), key = ldKey(pick[0].v.id, pick[1].v.id);
  const o = { id: 'o' + seed.slice(0, 12), r: r.id, n: 1, at, seed, got: 0, npc: 0, fee: 0, ld: key, li: pick.map(({ t, v }) => ({ t, v })), ...(sp < 1 && { spd: Math.round(sp * 1e4) / 1e4 }) }; Q.push(o);
  return { order: { id: o.id, r: r.id, n: 1, ld: key } };
}
// 받을 때: 그 조합 요리 1개 + 랜덤 옵션 (처음 만든 조합이면 도감에 기록)
function ldFinish(c, o, at) {
  const L = c.life, Q = (L.cq || []).find(x => x.id === o.id) || o, li = Q.li || [{ v: Q.lf }, { v: Q.lc }], key = Q.ld || ldKey(li[0]?.v?.id, li[1]?.v?.id);
  if (!key || !LDISH_BY[key]) return { err: 1 };
  const d = ldDishOf(key), meh = d.id === 'meh', s0 = ldScore(li[0]?.v?.p, li[1]?.v?.p), s = meh ? Math.round(s0 * LD_MEH_K * 1000) / 1000 : s0;   // 2026-11-30 숨겨진 레시피가 아니면 그저 그런 요리 (점수 × LD_MEH_K)
  const opt = ldRoll(s), R = L.ldr ||= {}, M = L.ldm ||= {}, fresh = meh ? !M[key] : !R[key], A = Array.isArray(L.ldi) ? L.ldi : (L.ldi = []);
  const iv = Math.round((+li[0]?.v?.p || 0) + (+li[1]?.v?.p || 0) + (REC_BY.make_ldish?.fee || 0));   // 2026-11-30 지시서 32: 거래 기준 가치 = 재료 두 개 실제 값 + 제작비
  const item = { k: L.ldk = (L.ldk || 0) + 1, d: d.id, o: opt, s, at, iv }; A.push(item); if (fresh) { if (meh) M[key] = at; else R[key] = [at, d.a, d.b]; }
  return { id: d.id, combo: key, in: li.map(x => x?.v?.id).filter(Boolean), k: item.k, o: opt, s, fresh: fresh ? 1 : 0, meh: meh ? 1 : 0 };
}
// 먹기: 가진 전설 요리(k) 1개 → 옵션이 미식 스펙(life.gm)에 더해짐 (효과마다 상한). 먹은 횟수 cnt.ld_<조합>
// 2026-12-20 사용자: 경매장 · 길드로 받은 숨겨진 레시피 요리도 먹으면 레시피 해금 + 이미 먹은 요리(cnt.ld_<조합>)도 도감에 (play()가 매번, 30개만 봄)
export function ldLearn(c, at) {
  const L = c.life; if (!L) return 0; const C = L.cnt || {}; let n = 0;
  for (const k of LD_HIDDEN) if (C['ld_' + k] > 0 && !(L.ldr ||= {})[k]) { const d = ldDishOf(k); L.ldr[k] = [at, d.a, d.b, 'eat']; n++; }
  return n;
}
export function ldEatH(c, b) {
  cook(); const A = Array.isArray(c.life.ldi) ? c.life.ldi : [], i = A.findIndex(x => +x.k === +b.k); if (i < 0) fail(400, '그 전설 요리가 없어요');
  const x = A.splice(i, 1)[0], add = gmEat(c, x.o); const learn = ldHidden(x.d) && !(c.life.ldr ||= {})[x.d]; if (learn) { const d = ldDishOf(x.d); c.life.ldr[x.d] = [Date.now(), d.a, d.b, 'eat']; } cnt(c, 'ld_' + x.d); cnt(c, 'ldEat'); if ((x.o || []).some(o => +o?.[2] >= .9)) cnt(c, 'ldTop');   /* 2026-12-01 최상 등급 먹기 (칭호) */ const kt = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 16).replace('T', ' '); return { ldEat: { d: x.d, k: x.k, add, tmp: add.tmp, gm: c.life.gm, ...(learn && { learn: 1 }) }, log: ['ld-eat', `${kt} KST · ${ldDishOf(x.d)?.n || x.d} (${x.d}) #${x.k} · ${(x.o || []).map(o => o[0] + '+' + o[1]).join(', ')}`] };   // 2026-12-20 사용자: 먹은 날 · 시간 기록 (activity ld-eat)
}
// 2026-11-25 7단계: 특수 미끼 · 특수 비료 켜기 (재료 가방에서 1개 → life.lure 칸에 횟수). 규칙은 game-rules.js LURES
// 같은 것이면 횟수를 더하고, 다른 것이 켜져 있으면 replace: 1이 있어야 (409, 화면 확인창). 이미 최고 단계라 효과가 없는 기본형은 거절 (아이템을 안 씀)
export function lureUseH(c, b) {   // 2026-11-30 사용자: 체크박스 {id, on} — 켜 두면 쓸 때마다 소모 (같은 종류의 다른 것은 꺼짐), 끄면 뜯은 것은 그대로
  cook(); const id = String(b.id || ''), L = LURES[id]; if (!L) fail(400, '없는 아이템이에요'); const on = b.on !== false && b.on !== 0;
  const why = lureUseCheck(c, id, on); if (why) fail(400, why);
  const s = lureActivate(c, id, on); if (on) cnt(c, 'lureUse'); return { lure: c.life.lure, on: s ? { k: L.k, ...s } : null };
}
// 2026-11-30 사용자: 같은 요리 자동으로 다시 먹기 켜기 · 끄기 {on}
// 2026-12-01 사용자: 같은 요리 자동으로 다시 먹기 없앰 (foodAutoH)
// 2026-12-06 사용자: 생활 가방 개발자 소환 (테스트 서버만) — 전설 요리 {k: 'ld', n} · 가구 {k: 'furn', n} (품질 · 옵션 무작위, data.dev = 1)
export async function lifeDevFillH(c, b, at, out, env, user) {
  if (!b._local) fail(400, '테스트 서버에서만 돼요');
  const n0 = Math.max(1, Math.min(50, Math.round(+b.n || 1)));
  if (b.k === 'ld') {
    const A = Array.isArray(c.life.ldi) ? c.life.ldi : (c.life.ldi = []), keys = Object.keys(LDISH_BY).filter(k => k !== 'meh' && ldDishOf(k).id !== 'meh');
    for (let i = 0; i < n0 && keys.length; i++) { const key = keys[Math.floor(Math.random() * keys.length)], s = Math.round(Math.random() * 1000) / 1000; A.push({ k: c.life.ldk = (c.life.ldk || 0) + 1, d: key, o: ldRoll(s), s, at: at + i, iv: 0, dev: 1 }); }
    return { msg: `🧪 전설 요리 ${n0}개를 넣었어요` };
  }
  if (b.k === 'furn') {
    const DB = env.DB, R = Object.values(REC_BY).filter(r => r.furn && FURN_BY[r.out]), have = await bagCount(DB, user.id, true), n = Math.max(0, Math.min(n0, CRAFT.bag - have)), tx = [];
    const QW = [['rough', 1], ['normal', 3], ['good', 4], ['great', 3], ['master', 2], ['legend', 1]], qPick = () => { let x = Math.random() * 14; for (const [q, w] of QW) { if ((x -= w) < 0) return q; } return 'good'; };
    for (let i = 0; i < n && R.length; i++) { const r = R[Math.floor(Math.random() * R.length)], d = rollAcc(c, r, `devf${at}${i}${Math.random()}`, i, [[qPick(), 1]]);
      tx.push(DB.prepare("INSERT INTO mk_items (uuid, owner, state, tpl, data, at) VALUES (?, ?, 'bag', ?, ?, ?)").bind(crypto.randomUUID(), user.id, r.out, JSON.stringify({ ...d, maker: user.nick, dev: 1 }), at + i)); }
    return { msg: `🧪 가구 ${tx.length}개를 넣었어요${tx.length < n0 ? ' (가구 가방이 꽉 참)' : ''}`, tx };
  }
  fail(400, '잘못된 요청이에요');
}
