// 경매장 서버 (2026-11-25 생활 대개편 3단계, 개발 환경). 규칙: assets/js/game-market.js
// 거래 안전 (D1 사전 시험으로 확인): 캐릭터가 바뀌는 거래는 play()가 '캐릭터 저장 + 가드 + 거래 문장'을 한 batch로 실행 (res.tx)
//   각 단계 뒤 가드(mk_g_* 표에 '0줄이면 넣기')가 실패하면 batch 전체가 되돌아감 → 이미 팔림 · 동시 구매 · 만료 · 취소와 겹침에도 골드/물건이 한쪽만 바뀌지 않음
//   같은 요청 id(rid)는 mk_req PRIMARY KEY → 두 번째는 전체 실패, 처음 결과를 돌려줌
//   판 사람 대금 · 산 물건 · 돌려받는 물건은 정산함(mk_mail)에 → 받을 때(play) 가방 여유를 보고 넣음, 못 넣으면 그대로 둠
import { npcInstOk, mkLg } from '../../assets/js/game-market.js';
import { outB } from '../../assets/js/game-craft.js';   // 2026-11-30 NPC 매입 기준 = 가장 싼 경로 원가
import { MK, rhu, mkSlots, mkStackOk, mkCatOf, mkValue, mkMarginOk, mkPriceOk, mkPriceRange, mkPrice, MK_PMAX, mkFee, NPC_MK, npcBuyP, accSlot, mkName, ACC_BY, FURN_BY, MK_FULL, MK_PAGE, mkFilter, mkFKey, mkFActive, mkFNorm } from '../../assets/js/game-market.js';
import { furnRollOpt } from '../../assets/js/game-house.js';
import { LDISH_BY } from '../../assets/js/game-legend.js';   // 2026-11-30 전설 요리 경매장   // 2026-11-30 가구 옵션 랜덤
import { matAdd, matQty, matTake, LIFE2, MAT_BY } from '../../assets/js/game-life.js';
import { NPC_NAMES, dayKey, accWorn, WEAR, WEAR_DAY, isFood, foodTake, foodGive, FISH_BY, CROP_BY, FISH_BAG, FARM } from '../../assets/js/game-rules.js';

const fail = (status, msg) => { const e = new Error(msg); e.status = status; e.mkHttp = true; throw e; };   // index.js가 사람이 읽는 오류로 돌려줌
const G = (DB, t, n) => (n == null ? DB.prepare(`INSERT INTO ${t} (x) SELECT 1 WHERE changes() = 0`) : DB.prepare(`INSERT INTO ${t} (x) SELECT 1 WHERE changes() <> ?`).bind(n));
const ridOk = r => typeof r === 'string' && /^[\w-]{8,64}$/.test(r);
const ledger = (DB, at, kind, uid, lid, item, qty, gold, note = '') => DB.prepare('INSERT INTO mk_ledger (at, kind, uid, lid, item, qty, gold, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(at, kind, uid, lid || null, item || null, qty || 0, Math.round(gold || 0), note);
const reqRow = (DB, rid, uid, res, at) => DB.prepare('INSERT INTO mk_req (rid, uid, res, at) VALUES (?, ?, ?, ?)').bind(rid, uid, JSON.stringify(res), at);
import { botStock, BSTK } from './bot-stock.js';   // 2026-12-29 클로드AI 고급 재료 판매
export const npcName = id => NPC_NAMES[[...String(id)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7) % NPC_NAMES.length];
// 가드 이름 → 사람이 읽는 말 (play가 batch 실패 때 씀)
export const MK_GUARD_MSG = { mk_g_list: '이미 팔렸거나 내려간 매물이에요', mk_g_slot: '등록할 수 있는 칸이 꽉 찼어요', mk_g_mail: '정산함이 바뀌었어요. 다시 열어 주세요', mk_g_item: '아이템 상태가 바뀌었어요. 다시 열어 주세요', mk_g_npc: 'NPC 예산이 모자라요' };

// ── 설정 (settings 'market'): 관리자가 켜고 끔. 운영 기본값 = NPC 구매 · 공급 끔, 예산 0 (GPT: 마을 금고 사용 금지)
let SET_MEM = { at: 0, v: null };
export const MK_DEF = { on: true, npcBuy: false, npcSell: false, budget: 0 };
export async function mkSettings(env, fresh) {
  if (fresh || !SET_MEM.v || Date.now() - SET_MEM.at > 15e3) { let v = {}; try { const r = await env.DB.prepare("SELECT v FROM settings WHERE k = 'market'").first(); v = r ? JSON.parse(r.v) : {}; } catch {} SET_MEM = { at: Date.now(), v: { ...MK_DEF, ...v } }; }
  return SET_MEM.v;
}
export async function mkSettingsSave(env, v, local) {
  const cur = await mkSettings(env, true), nv = { on: !!(v.on ?? cur.on), npcBuy: !!(v.npcBuy ?? cur.npcBuy), npcSell: !!(v.npcSell ?? cur.npcSell), budget: local ? Math.max(0, Math.min(5e7, Math.floor(+(v.budget ?? cur.budget) || 0))) : 0 };   // 운영(localhost가 아님)은 예산 늘 0
  await env.DB.prepare("INSERT INTO settings (k, v) VALUES ('market', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(JSON.stringify(nv)).run(); SET_MEM.at = 0; return nv;
}
async function reqPrev(env, rid, uid) { const r = await env.DB.prepare('SELECT res, uid FROM mk_req WHERE rid = ?').bind(rid).first(); if (r && r.uid !== uid) fail(400, '잘못된 요청이에요'); return r ? JSON.parse(r.res) : null; }
async function need(env, b, user) {
  if (!LIFE2.market) fail(403, '경매장은 아직 준비 중이에요'); const S = await mkSettings(env); if (!S.on) fail(503, '경매장이 잠시 멈췄어요');
  if (!ridOk(b.rid)) fail(400, '잘못된 요청이에요'); return S;
}

// ── 팔기: 재료(스택) 또는 개별 아이템(inst). 가방에서 빼고 매물로 (같은 batch)
export async function mkListH(c, b, at, out, env, user) {
  await need(env, b, user); const prev = await reqPrev(env, b.rid, user.id); if (prev) return { ...prev, dup: 1 };
  const DB = env.DB, L = c.life, kind = b.kind === 'inst' || b.kind === 'ld' || b.kind === 'lg' ? 'inst' : 'stack', tx = [];
  let it, src = '';
  if (kind === 'stack') {
    const id = String(b.item || ''), qty = Math.floor(+b.qty || 0); if (!mkStackOk(id)) fail(400, '거래할 수 없는 물건이에요');
    if (!(qty >= 1 && qty <= MK.qtyMax)) fail(400, `수량은 1~${MK.qtyMax}개예요`);
    const raw = id === 'wood' || id === 'stone', have = raw ? Math.floor(L.res?.[id] || 0) : matQty(c, id); if (have < qty) fail(400, `가진 수량이 모자라요 (${have} / ${qty})`);
    let fx = 0; if (isFood(id)) { fx = foodTake(c, id, qty); if (fx && fx <= at) fail(400, '섭취 기한이 끝난 음식이에요'); }   // 2026-11-26 산 음식(기한이 도는 것)부터 올림 → 남은 기한이 그대로 따라감
    if (raw) L.res[id] -= qty; else if (!matTake(c, id, qty)) fail(400, '가진 수량이 모자라요');
    const tN = Math.min(qty, Math.floor(L.matNpc?.[id] || 0)); if (tN > 0) { L.matNpc[id] -= tN; src = 'npc'; }   // NPC에게 산 원재료가 섞이면 출처 표시 (NPC가 다시 안 삼)
    it = { kind, item: id, qty, data: fx ? { fx } : {} };
  } else if (b.kind === 'ld') {   // 2026-11-30 사용자: 전설 요리 (life.ldi의 하나 → 개별 아이템 mk_items 'ld_<요리>', 바로 매물로)
    const A = Array.isArray(L.ldi) ? L.ldi : [], i = A.findIndex(x => +x.k === +b.inst); if (i < 0) fail(400, '그 전설 요리가 없어요');
    const x = A[i]; if (!LDISH_BY[x.d]) fail(400, '거래할 수 없는 요리예요'); A.splice(i, 1);
    const uuid = crypto.randomUUID(), data = { d: x.d, o: x.o, s: x.s, at: x.at, ...(x.iv ? { iv: x.iv } : {}) };
    tx.push(DB.prepare("INSERT INTO mk_items (uuid, owner, state, tpl, data, at) VALUES (?, ?, 'listed', ?, ?, ?)").bind(uuid, user.id, 'ld_' + x.d, JSON.stringify(data), at));
    it = { kind, item: 'ld_' + x.d, qty: 1, inst: uuid, data };
  } else if (b.kind === 'lg') {   // 2026-12-06 사용자: 전설 물고기 · 작물 (가방의 하나 → 개별 아이템 mk_items 'lgf_<물고기>' · 'lgc_<작물>', 바로 매물로)
    const id = String(b.item || ''), fish = id.startsWith('lgf_'); if (!mkLg(id)) fail(400, '전설 물고기 · 작물만 팔 수 있어요');
    const A = fish ? (Array.isArray(L.fbag) ? L.fbag : []) : (Array.isArray(L.farm?.bag) ? L.farm.bag : []), i = A.findIndex(x => +x.k === +b.inst && x.id === id.slice(4)); if (i < 0) fail(400, '가방에 없어요');
    const [x] = A.splice(i, 1), uuid = crypto.randomUUID(), data = fish ? { id: x.id, len: +x.len || 0, p: +x.p || 0, at: x.at || at } : { id: x.id, g: +x.g || 0, p: +x.p || 0, at: x.at || at };
    tx.push(DB.prepare("INSERT INTO mk_items (uuid, owner, state, tpl, data, at) VALUES (?, ?, 'listed', ?, ?, ?)").bind(uuid, user.id, id, JSON.stringify(data), at));
    it = { kind, item: id, qty: 1, inst: uuid, data };
  } else {
    const r = await DB.prepare("SELECT * FROM mk_items WHERE uuid = ? AND owner = ? AND state = 'bag'").bind(String(b.inst || ''), user.id).first(); if (!r) fail(400, '가방에 없는 아이템이에요');
    it = { kind, item: r.tpl, qty: 1, inst: r.uuid, data: JSON.parse(r.data || '{}') }; src = it.data.src || '';
    if (it.data.lock) fail(400, '잠긴 아이템이에요'); if (it.data.bd) fail(400, '한 번 착용한 장신구는 귀속돼서 팔 수 없어요'); if (accWorn(it.data, at)) fail(400, '사용 기간이 끝난 장신구예요');
    tx.push(DB.prepare("UPDATE mk_items SET state = 'listed' WHERE uuid = ? AND owner = ? AND state = 'bag'").bind(r.uuid, user.id), G(DB, 'mk_g_item'));
  }
  const v = mkValue(it); if (!(v > 0)) fail(400, '기준 가치가 없는 물건이에요');
  let m, P;   // 2026-11-25 7단계: 마진(5% 단위, 할인 포함) 또는 직접 가격(price, 정수 · 범위 검사)
  if (b.price != null) { P = b.price; if (!Number.isSafeInteger(P) || P < 1 || P > MK_PMAX) fail(400, '가격은 1 ~ 1조 G 사이 정수예요');   /* 2026-12-01 사용자: 직접 입력한 값 그대로 (적정 범위 밖도) */ m = Math.round((P / v - 1) * 100); }
  else { m = Math.floor(+b.margin); if (!mkMarginOk(it, m)) fail(400, '마진은 5% 단위, 범위 안에서만이에요'); P = Math.min(MK_PMAX, mkPrice(v, m)); }
  if (b.price == null && +b.want !== P) fail(409, '가격이 바뀌었어요. 다시 확인해 주세요');   // 2026-12-01 사용자: 가격을 직접 보내면 그대로 (범위만 확인)
  const id = crypto.randomUUID(), cat = mkCatOf(it.item), lim = mkSlots(c);
  tx.unshift(DB.prepare(`INSERT INTO mk_listing (id, seller, kind, item, qty, inst, data, cat, v, margin, price, status, at, exp, src)
      SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, ?, ? WHERE (SELECT COUNT(*) FROM mk_listing WHERE seller = ? AND status = 'open' AND src <> 'bot') < ?`)
    .bind(id, user.id, kind, it.item, it.qty, it.inst || null, JSON.stringify({ ...it.data, maker: it.data.maker || undefined }), cat, v, m, P, at, at + MK.hours * 3600e3, src, user.id, lim), G(DB, 'mk_g_slot'));
  const res = { listed: { id, item: it.item, qty: it.qty, price: P } };
  tx.push(ledger(DB, at, 'list', user.id, id, it.item, it.qty, P), reqRow(DB, b.rid, user.id, res, at));
  return { ...res, rid: b.rid, tx, log: ['mk-list', `${it.item}×${it.qty} ${P}`] };
}
// ── 내리기: 매물 → 정산함으로 돌려받음
export async function mkCancelH(c, b, at, out, env, user) {
  await need(env, b, user); const prev = await reqPrev(env, b.rid, user.id); if (prev) return { ...prev, dup: 1 };
  const DB = env.DB, l = await DB.prepare("SELECT * FROM mk_listing WHERE id = ? AND seller = ? AND status = 'open'").bind(String(b.id || ''), user.id).first(); if (!l) fail(409, MK_GUARD_MSG.mk_g_list);
  const res = { cancelled: { id: l.id } }, tx = [DB.prepare("UPDATE mk_listing SET status = 'cancelled', done_at = ? WHERE id = ? AND seller = ? AND status = 'open'").bind(at, l.id, user.id), G(DB, 'mk_g_list'),
    DB.prepare('INSERT INTO mk_mail (uid, kind, item, qty, inst, data, why, lid, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(user.id, l.kind, l.item, l.qty, l.inst, JSON.stringify({ ...JSON.parse(l.data || '{}'), src: l.src || undefined }), 'cancelled', l.id, at)];
  if (l.inst) tx.push(DB.prepare("UPDATE mk_items SET state = 'mail' WHERE uuid = ? AND owner = ? AND state = 'listed'").bind(l.inst, user.id), G(DB, 'mk_g_item'));
  tx.push(ledger(DB, at, 'cancel', user.id, l.id, l.item, l.qty, 0), reqRow(DB, b.rid, user.id, res, at));
  return { ...res, rid: b.rid, tx, log: ['mk-cancel', l.id] };
}
// ── 2026-12-03 사용자: 올린 매물 가격 바꾸기 (등록 시간 · 수량 그대로, 가격만). 사는 사람은 want(본 가격)가 다르면 거절돼서 바뀌는 순간 사도 안전
export async function mkRepriceH(c, b, at, out, env, user) {
  await need(env, b, user); const prev = await reqPrev(env, b.rid, user.id); if (prev) return { ...prev, dup: 1 };
  const DB = env.DB, l = await DB.prepare("SELECT * FROM mk_listing WHERE id = ? AND seller = ? AND status = 'open'").bind(String(b.id || ''), user.id).first(); if (!l || l.exp <= at) fail(409, MK_GUARD_MSG.mk_g_list);
  const P = b.price; if (!Number.isSafeInteger(P) || P < 1 || P > MK_PMAX) fail(400, '가격은 1 ~ 1조 G 사이 정수예요');
  if (P === l.price) fail(400, '지금과 같은 가격이에요');
  const m = Math.round((P / Math.max(1, l.v) - 1) * 100), res = { repriced: { id: l.id, price: P, old: l.price } };
  const tx = [DB.prepare("UPDATE mk_listing SET price = ?, margin = ? WHERE id = ? AND seller = ? AND status = 'open' AND price = ?").bind(P, m, l.id, user.id, l.price), G(DB, 'mk_g_list'),
    ledger(DB, at, 'reprice', user.id, l.id, l.item, l.qty, P, String(l.price)), reqRow(DB, b.rid, user.id, res, at)];
  return { ...res, rid: b.rid, tx, log: ['mk-reprice', `${l.id} ${l.price}→${P}`] };
}
// ── 사기: 골드는 캐릭터에서 (같은 batch), 물건은 정산함, 판 사람 대금도 정산함. 수수료 5% = 금고 1% + 소각 (기존 spend 1%는 안 씀)
export async function mkBuyH(c, b, at, out, env, user) {
  await need(env, b, user); const prev = await reqPrev(env, b.rid, user.id); if (prev) return { ...prev, dup: 1 };
  const DB = env.DB, l = await DB.prepare("SELECT * FROM mk_listing WHERE id = ? AND status = 'open'").bind(String(b.id || '')).first();
  if (!l || l.exp <= at) fail(409, MK_GUARD_MSG.mk_g_list); if (l.seller === user.id) fail(400, '내 매물은 살 수 없어요');
  if (+b.want !== l.price) fail(409, '가격이 바뀌었어요. 다시 확인해 주세요');
  const P = l.price; if (!(c.gold >= P)) fail(400, '골드가 부족해요');
  c.gold -= P; c._noEarn = 1; const cn = c.life.cnt || (c.life.cnt = {}); cn.mkBuyG = (cn.mkBuyG || 0) + P;   // 경제 기록: 거래는 '이전'
  const own = l.seller > 0 && l.src !== 'bot';   /* 'bot' = 클로드AI가 만들어 올린 고급 재료 → 대금은 NPC 공급품처럼 소각 */
  const F = own ? mkFee(P) : { fee: P, fund: Math.floor(P * MK.fund), burn: P - Math.floor(P * MK.fund), seller: 0 };   // NPC 공급품: 낸 돈 중 1% 금고, 나머지 소각
  const data = { ...JSON.parse(l.data || '{}'), ...(l.src ? { src: l.src } : {}), ...(l.npc || l.src === 'bot' ? { src: 'npc' } : {}) };
  if (accWorn(data, at) || (data.fx && data.fx <= at)) fail(409, '기간이 끝난 물건이에요');
  const isAcc = l.kind === 'inst' && !String(l.item).startsWith('furn_') && !String(l.item).startsWith('ld_') && !mkLg(l.item);   /* 2026-11-30 전설 요리는 사용 기간 없음 */ if (isAcc && !data.ex) data.ex = at + WEAR.accDays * WEAR_DAY; if (l.kind === 'stack' && isFood(l.item) && !data.fx) data.fx = at + WEAR.foodDays * WEAR_DAY;   // 2026-11-26 산 직후부터 기간이 돎
  const tx = [DB.prepare("UPDATE mk_listing SET status = 'sold', buyer = ?, rid = ?, done_at = ? WHERE id = ? AND status = 'open' AND price = ? AND exp > ? AND seller <> ?").bind(user.id, b.rid, at, l.id, P, at, user.id), G(DB, 'mk_g_list')];
  if (l.inst) tx.push(DB.prepare("UPDATE mk_items SET owner = ?, state = 'mail', data = ? WHERE uuid = ? AND state = 'listed'").bind(user.id, JSON.stringify(data), l.inst), G(DB, 'mk_g_item'));
  tx.push(DB.prepare('INSERT INTO mk_mail (uid, kind, item, qty, inst, data, why, lid, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(user.id, l.kind, l.item, l.qty, l.inst, JSON.stringify(data), 'bought', l.id, at));
  if (own) tx.push(DB.prepare("INSERT INTO mk_mail (uid, kind, gold, why, lid, at) VALUES (?, 'gold', ?, 'sold', ?, ?)").bind(l.seller, F.seller, l.id, at), ledger(DB, at, 'sell', l.seller, l.id, l.item, l.qty, F.seller));
  if (F.fund > 0) tx.push(DB.prepare('UPDATE village SET fund = fund + ? WHERE id = 1').bind(F.fund));
  tx.push(ledger(DB, at, !own ? 'npc_sell' : 'buy', user.id, l.id, l.item, l.qty, P), ledger(DB, at, 'fund', 0, l.id, null, 0, F.fund), ledger(DB, at, 'burn', 0, l.id, null, 0, F.burn));
  const res = { bought: { id: l.id, item: l.item, qty: l.qty, price: P } }; tx.push(reqRow(DB, b.rid, user.id, res, at));
  return { ...res, rid: b.rid, tx, log: ['mk-buy', `${l.item}×${l.qty} ${P}`] };
}
// ── 정산함 받기: 골드 · 재료 · 아이템. 재료 칸이 모자라면 그 편지는 그대로 둠 (잃지 않음)
export async function mkClaimH(c, b, at, out, env, user) {
  await need(env, b, user); const prev = await reqPrev(env, b.rid, user.id); if (prev) return { ...prev, dup: 1 };
  const DB = env.DB, rows = (await DB.prepare('SELECT * FROM mk_mail WHERE uid = ? AND claimed IS NULL ORDER BY id LIMIT 40').bind(user.id).all()).results;
  if (!rows.length) fail(400, '정산함이 비었어요');
  const ids = [], tx = [], got = { gold: 0, items: [] }, L = c.life;
  for (const r of rows) {
    if (r.kind === 'gold') { c.gold += r.gold; got.gold += r.gold; if (r.why === 'npc') got.npc = (got.npc || 0) + r.gold; ids.push(r.id); continue; }   // 2026-11-30 지시서 33: NPC 대금(새 골드)과 유저 거래 대금(이전)을 따로 셈
    if (r.kind === 'stack') {
      const raw = r.item === 'wood' || r.item === 'stone';
      if (raw) L.res[r.item] = (L.res[r.item] || 0) + r.qty; else if (!matAdd(c, r.item, r.qty)) continue;   // 칸이 없으면 다음에
      if (!raw && JSON.parse(r.data || '{}').src === 'npc') { const N = L.matNpc ||= {}; N[r.item] = (N[r.item] || 0) + r.qty; }
      if (!raw && isFood(r.item)) foodGive(c, r.item, r.qty, +JSON.parse(r.data || '{}').fx || 0);   // 2026-11-26 산 음식 · 돌려받은 산 음식은 기한을 이어서
      got.items.push([r.item, r.qty]); ids.push(r.id); continue;
    }
    if (mkLg(r.item)) {   // 2026-12-06 전설 물고기 · 작물: 받으면 다시 물고기 · 작물 가방으로 (꽉 찼으면 다음에)
      const d = JSON.parse(r.data || '{}'), fish = String(r.item).startsWith('lgf_'), A = fish ? (Array.isArray(L.fbag) ? L.fbag : (L.fbag = [])) : (Array.isArray((L.farm ||= {}).bag) ? L.farm.bag : (L.farm.bag = []));
      if (A.length >= (fish ? FISH_BAG : FARM.bag)) continue;
      A.push(fish ? { k: L.fbk = (L.fbk || 0) + 1, id: d.id, len: +d.len || 0, p: +d.p || 0, at: d.at || at } : { k: L.farm.seq = (L.farm.seq || 0) + 1, id: d.id, g: +d.g || 0, p: +d.p || 0, at: d.at || at });
      tx.push(DB.prepare("DELETE FROM mk_items WHERE uuid = ? AND owner = ? AND state = 'mail'").bind(r.inst, user.id), G(DB, 'mk_g_item')); got.items.push([r.item, 1]); ids.push(r.id); continue;
    }
    if (String(r.item).startsWith('ld_')) {   // 2026-11-30 전설 요리: 받으면 다시 life.ldi로 (개별 아이템은 지움)
      const d = JSON.parse(r.data || '{}'), A = Array.isArray(L.ldi) ? L.ldi : (L.ldi = []); A.push({ k: L.ldk = (L.ldk || 0) + 1, d: d.d, o: d.o || [], s: +d.s || 0, at: d.at || at, ...(d.iv ? { iv: +d.iv } : {}) });
      tx.push(DB.prepare("DELETE FROM mk_items WHERE uuid = ? AND owner = ? AND state = 'mail'").bind(r.inst, user.id), G(DB, 'mk_g_item')); got.items.push([r.item, 1]); ids.push(r.id); continue;
    }
    tx.push(DB.prepare("UPDATE mk_items SET state = 'bag' WHERE uuid = ? AND owner = ? AND state = 'mail'").bind(r.inst, user.id), G(DB, 'mk_g_item')); got.items.push([r.item, 1]); ids.push(r.id);
  }
  if (!ids.length) fail(400, '가방(재료 · 물고기 · 작물) 칸이 모자라서 받을 수 없어요');
  if (got.gold) { const cn = L.cnt || (L.cnt = {}), np = got.npc || 0; if (got.gold - np) cn.mkSellG = (cn.mkSellG || 0) + got.gold - np; if (np) cn.npcMkG = (cn.npcMkG || 0) + np; delete got.npc; c._noEarn = 1; }
  tx.unshift(DB.prepare(`UPDATE mk_mail SET claimed = ? WHERE uid = ? AND claimed IS NULL AND id IN (${ids.map(() => '?').join(',')})`).bind(at, user.id, ...ids), G(DB, 'mk_g_mail', ids.length));
  const res = { claimed: got }; tx.push(ledger(DB, at, 'claim', user.id, null, null, ids.length, got.gold), reqRow(DB, b.rid, user.id, res, at));
  return { ...res, rid: b.rid, tx, log: ['mk-claim', `${ids.length}개 ${got.gold}`] };
}
// ── 시험용 개별 아이템 (장신구 · 가구 제작 전, 이 컴퓨터 테스트 서버에서만): 품질 · 옵션이 붙은 가상 장신구를 mk_items에
export async function mkDevItemH(c, b, at, out, env, user) {
  if (!b._local) fail(403, '테스트 서버에서만 돼요');
  const tpl = ACC_BY[b.tpl] ? b.tpl : FURN_BY[b.tpl] ? b.tpl : 'ring_copper', q = ['rough', 'normal', 'good', 'great', 'master', 'legend'].includes(b.q) ? b.q : 'good';
  const o = Array.isArray(b.o) && b.o.length <= 4 ? b.o.map(x => ({ k: String(x.k || 'atkP').slice(0, 20), v: +x.v || 1, z: Math.max(0, Math.min(1, +x.z || 0)) })) : [{ k: 'atkP', v: 1.2, z: .75 }];   // 2026-11-25 7단계 고액 시험: 옵션 · 원가 지정 (테스트 서버만)
  const uuid = crypto.randomUUID(), data = { q, o, ...(FURN_BY[tpl] && { fo: furnRollOpt(FURN_BY[tpl]) }), maker: user.nick, dev: 1, ...(Number.isSafeInteger(b.b) && b.b > 0 ? { b: b.b } : {}) };
  return { item: { uuid, tpl, ...data }, tx: [env.DB.prepare("INSERT INTO mk_items (uuid, owner, state, tpl, data, at) VALUES (?, ?, 'bag', ?, ?, ?)").bind(uuid, user.id, tpl, JSON.stringify(data), at)] };
}

// ── 목록 (누구나 · 10초 기억): 열린 매물 (만료 전) + 판 사람 이름 / NPC 이름
let listCache, listLoading;
async function marketList(env) {
  if (listCache && Date.now() - listCache.at < 10e3) return listCache;
  if (!listLoading) {
    const at = Date.now();
    const query = env.DB.prepare(`SELECT l.id, l.seller, l.npc, l.kind, l.item, l.qty, l.inst, l.data, l.cat, l.v, l.margin, l.price, l.at, l.exp, l.src, u.nick FROM mk_listing l LEFT JOIN users u ON u.id = l.seller WHERE l.status = 'open' AND l.exp > ? ORDER BY l.at DESC LIMIT 5000`).bind(at).all().then(({ results: r }) => {
      const snapshot = { at, rows: r.map(x => ({ id: x.id, seller: x.seller, who: x.seller > 0 ? x.nick : `🏪 ${npcName(x.id)}`, npc: x.npc, kind: x.kind, item: x.item, qty: x.qty, data: JSON.parse(x.data || '{}'), cat: x.cat, v: x.v, margin: x.margin, price: x.price, unit: Math.round(x.price / x.qty), at: x.at, exp: x.exp, src: x.src })), filters: new Map() };
      if (listLoading === query) listCache = snapshot;
      return snapshot;
    }).finally(() => { if (listLoading === query) listLoading = null; });
    listLoading = query;
  }
  return listLoading;
}
// f: 검색 조건이 없으면 최신 매물, 있으면 조건에 맞는 매물을 페이지별로 보낸다.
export async function mkBrowse(env, user, f, page = 0) {
  if (!LIFE2.market) fail(403, '경매장은 아직 준비 중이에요');
  const { at, rows, filters } = await marketList(env);
  if (!mkFActive(f)) return { list: rows.slice(0, MK_FULL), total: rows.length, full: rows.length <= MK_FULL, at };
  const key = mkFKey(f);
  let hit = filters.get(key);
  if (!hit) {
    if (filters.size > 200) filters.clear();
    hit = mkFilter(rows, mkFNorm(f));
    filters.set(key, hit);
  }
  const pg = Math.max(0, Math.min(999, Math.floor(+page) || 0));
  return { list: hit.slice(pg * MK_PAGE, (pg + 1) * MK_PAGE), total: hit.length, page: pg, pages: Math.ceil(hit.length / MK_PAGE), at };
}
export const mkBrowseReset = () => { listCache = null; listLoading = null; };
// 내 매물 · 정산함 · 최근 거래 · 칸
export async function mkMine(env, user) {
  const DB = env.DB, [open, mail, hist] = await Promise.all([
    DB.prepare("SELECT id, item, qty, price, margin, v, at, exp, cat, data, src FROM mk_listing WHERE seller = ? AND status = 'open' ORDER BY at DESC").bind(user.id).all(),
    DB.prepare('SELECT id, kind, item, qty, gold, why, at FROM mk_mail WHERE uid = ? AND claimed IS NULL ORDER BY id DESC LIMIT 60').bind(user.id).all(),
    // 2026-12-02 사용자: 거래 기록 자세히 (가격 · 효과 · 등록 · 거래 시각) → 매물 표를 같이 읽음
    DB.prepare("SELECT g.lid, g.kind, g.item, g.qty, g.gold, g.at, l.price, l.data, l.at AS lat, l.done_at AS dat, l.npc, CASE WHEN g.kind = 'sell' THEN COALESCE(u.nick, CASE WHEN l.buyer > 0 THEN '탈퇴한 사람' END) END AS who FROM mk_ledger g LEFT JOIN mk_listing l ON l.id = g.lid LEFT JOIN users u ON g.kind = 'sell' AND u.id = l.buyer WHERE g.uid = ? AND g.kind IN ('list', 'cancel', 'buy', 'sell', 'npc_sell', 'expire') ORDER BY g.id DESC LIMIT 50").bind(user.id).all()]);
  const items = (await DB.prepare("SELECT uuid, tpl, data, state FROM mk_items WHERE owner = ? AND state = 'bag'").bind(user.id).all()).results.map(r => ({ uuid: r.uuid, tpl: r.tpl, data: JSON.parse(r.data || '{}') })).filter(x => !x.data.bd);
  const H = hist.results.map(r => { let d = {}; try { d = JSON.parse(r.data || '{}'); } catch {} return { ...r, data: d }; });
  const O = open.results.map(r => { let d = {}; try { d = JSON.parse(r.data || '{}'); } catch {} return { ...r, data: d }; });   /* 2026-12-16 사용자: 내 거래(판매 중)에 효과가 엉뚱하게 보이던 것 = data를 안 보냈음 */
  return { open: O, mail: mail.results, hist: H, items };
}
export async function mkRecentTrades(env) {
  const { results } = await env.DB.prepare(
    `SELECT l.id, l.item, l.qty, l.price, l.done_at AS at, l.seller, l.buyer,
       json_extract(l.data, '$.q') AS quality, seller.nick AS sellerName, buyer.nick AS buyerName
     FROM mk_listing l
     LEFT JOIN users seller ON seller.id = l.seller
     LEFT JOIN users buyer ON buyer.id = l.buyer
     WHERE l.status = 'sold' AND l.done_at IS NOT NULL AND l.qty > 0
     ORDER BY l.done_at DESC, l.id DESC LIMIT 100`
  ).all();
  return { trades: results.map(row => ({
    item: row.item, qty: row.qty, price: row.price, at: row.at, quality: row.quality,
    seller: row.seller === 0 ? npcName(row.id) : row.sellerName || '이름 알 수 없음',
    buyer: row.buyer === 0 ? npcName(row.id) : row.buyerName || '이름 알 수 없음',
  })) };
}

export async function mkRecentUnitPrice(env, item) {
  if (!(typeof item === 'string' && /^[a-z0-9_]{1,80}$/.test(item) && mkCatOf(item))) fail(400, '거래할 수 없는 품목이에요');
  return env.DB.prepare(
    `SELECT COUNT(*) AS count, ROUND(AVG(price * 1.0 / qty)) AS unit FROM (
       SELECT price, qty FROM mk_listing
       WHERE item = ? AND status = 'sold' AND done_at IS NOT NULL AND qty > 0
       ORDER BY done_at DESC, id DESC LIMIT 20
     )`
  ).bind(item).first();
}

// 시세: 품목별 24시간 판매 수 · 지금 매물 수, NPC 남은 예산
export async function mkStats(env) {
  const at = Date.now(), DB = env.DB, S = await mkSettings(env), day = dayKey(at);
  const [sold, open, spent] = await Promise.all([DB.prepare("SELECT item, COUNT(*) n, SUM(qty) q, MIN(price * 1.0 / qty) lo, SUM(price) * 1.0 / SUM(qty) avg FROM mk_listing WHERE status = 'sold' AND done_at > ? GROUP BY item").bind(at - 864e5).all(),
    DB.prepare("SELECT item, COUNT(*) n, SUM(qty) q, MIN(price * 1.0 / qty) lo FROM mk_listing WHERE status = 'open' AND exp > ? GROUP BY item").bind(at).all(),
    DB.prepare("SELECT v FROM mk_npc WHERE day = ? AND k = 'spent'").bind(day).first()]);
  // 2026-11-25 GPT: 품목별 24시간 NPC 공급 · NPC 매물 판매 · 유저끼리 판매 · NPC가 유저에게서 산 양 (재료 공급 과잉 검증용)
  const flow = (await DB.prepare(`SELECT item, SUM(CASE WHEN kind = 'npc_list' THEN qty ELSE 0 END) npcList, SUM(CASE WHEN kind = 'npc_sell' THEN qty ELSE 0 END) npcSold,
      SUM(CASE WHEN kind = 'buy' THEN qty ELSE 0 END) userSold, SUM(CASE WHEN kind = 'npc_buy' THEN qty ELSE 0 END) npcBought
    FROM mk_ledger WHERE at > ? AND kind IN ('npc_list', 'npc_sell', 'buy', 'npc_buy') AND item IS NOT NULL GROUP BY item`).bind(at - 864e5).all()).results;   // npc_sell = 유저가 NPC 매물을 삼, buy = 유저끼리
  return { sold: sold.results, open: open.results, flow, npc: { buy: !!S.npcBuy && S.budget > 0, sell: !!S.npcSell, budget: S.budget, left: Math.max(0, S.budget - (spent?.v || 0)) } };
}

// ── 크론 (5분마다): 만료 반환 · NPC 구매(10분마다) · NPC 공급(6시간마다). 접속한 사람이 없어도 돌아감. 밀린 판정은 한 번만 (소급 없음)
export async function mkTick(env, at = Date.now(), force = false) {   // force: 시험 버튼 (구매 · 공급 시간대를 안 기다림)
  if (!LIFE2.market) return { off: 1 };
  const DB = env.DB, out = { expired: 0, npcBuy: 0, npcSell: 0 };
  const ex = (await DB.prepare("SELECT * FROM mk_listing WHERE status = 'open' AND exp <= ? LIMIT 50").bind(at).all()).results;
  for (const l of ex) {
    const tx = [DB.prepare("UPDATE mk_listing SET status = 'expired', done_at = ? WHERE id = ? AND status = 'open' AND exp <= ?").bind(at, l.id, at), G(DB, 'mk_g_list')];
    if (l.seller > 0 && l.src !== 'bot') tx.push(DB.prepare('INSERT INTO mk_mail (uid, kind, item, qty, inst, data, why, lid, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(l.seller, l.kind, l.item, l.qty, l.inst, JSON.stringify({ ...JSON.parse(l.data || '{}'), src: l.src || undefined }), 'expired', l.id, at));
    if (l.inst) tx.push(DB.prepare("UPDATE mk_items SET state = 'mail' WHERE uuid = ? AND state = 'listed'").bind(l.inst), G(DB, 'mk_g_item'));
    tx.push(ledger(DB, at, 'expire', l.seller, l.id, l.item, l.qty, 0));
    try { await DB.batch(tx); out.expired++; } catch {}   // 그 사이 팔렸으면 가드가 막음 (아무것도 안 바뀜)
  }
  const S = await mkSettings(env, true);
  // 2026-11-25 차례마다 한 번만: 마지막으로 돈 차례 번호를 mk_npc('tick')에 적고 더 큰 번호일 때만 (크론이 늦거나 겹쳐도 같은 차례를 두 번 안 돎)
  if (S.npcBuy && S.budget > 0 && (force || await tickClaim(DB, 'buy', Math.floor(at / NPC_MK.every)))) out.npcBuy = await npcBuy(env, at, S);
  if (S.npcSell && (force || await tickClaim(DB, 'sell', Math.floor(at / NPC_MK.supplyEvery)))) out.npcSell = await npcSupply(env, at);
  if (force || await tickClaim(DB, 'bot', Math.floor((at + BSTK.kst) / BSTK.every))) out.bot = await botStock(env, at).catch(e => { console.error('botstock', e?.stack || e); return 0; });   // 하루 4번 (한국 0 · 6 · 12 · 18시 10분)
  if (out.expired || out.npcBuy || out.npcSell || out.bot) mkBrowseReset();
  return out;
}
async function tickClaim(DB, k, idx) {
  await DB.prepare("INSERT OR IGNORE INTO mk_npc (day, k, v) VALUES ('tick', ?, 0)").bind(k).run();
  return (await DB.prepare("UPDATE mk_npc SET v = ? WHERE day = 'tick' AND k = ? AND v < ?").bind(idx, k, idx).run()).meta.changes > 0;
}
// NPC 구매: 후보 1개 (판 사람 · 품목이 같은 매물은 하나로 묶어 균등 추첨 → 대량 등록으로 독점 못 함). 예산 · 1인 · 부위군 · 원물 한도는 batch 안 가드로
async function npcBuy(env, at, S, rnd = Math.random) {
  const DB = env.DB, day = dayKey(at), rows = (await DB.prepare("SELECT * FROM mk_listing WHERE status = 'open' AND seller > 0 AND npc = 0 AND src NOT IN ('npc', 'bot') AND at <= ? AND exp > ? AND price <= ?").bind(at - MK.listMin, at, S.budget).all()).results;
  // 2026-11-30 지시서 32: 살 수 없는 매물은 먼저 빼고 고름 (예전엔 같은 판매자 · 품목 중 가장 먼저 올린 것 하나만 후보라, 그게 안 되면 그 판매자의 다른 매물도 막혔음)
  const can = l => !(l.kind === 'stack' && l.v > NPC_MK.rawMaxV) && !(!l.inst && l.margin > NPC_MK.npcMaxM) && !String(l.item).startsWith('ld_') && !mkLg(l.item) && !(l.inst && at - l.at < NPC_MK.instWait) && !(l.inst && !npcInstOk(l, JSON.parse(l.data || '{}'), outB[l.item]));   // 재료 묶음 마진 30% 이하 · 전설 요리 안 삼 · 6시간 뒤 · 조잡 · 보통만 · 등록가 ≤ min(원가 B × 1.0, 50만)
  const grp = new Map(); for (const l of rows.filter(can)) { const k = `${l.seller}|${l.item}`; if (!grp.has(k) || l.at < grp.get(k).at) grp.set(k, l); }
  const cand = [...grp.values()]; if (!cand.length) return 0;
  const l = cand[Math.floor(rnd() * cand.length)], P = l.price, slot = accSlot(l.item), raw = l.kind === 'stack';
  if (rnd() >= npcBuyP(l.margin)) return 0;
  const uMax = l.inst ? Math.min(NPC_MK.userInstMax, Math.floor(S.budget * NPC_MK.userPct)) : Math.min(NPC_MK.userMax, Math.floor(S.budget * NPC_MK.userPct)), F = mkFee(P), gk = slot || (String(l.item).startsWith('furn_') ? 'furn' : '');   // 판매자 하루 금액: 장신구 · 가구 min(200만, 예산 20%) · 재료 min(100만, 예산 20%)
  const keys = [['spent', S.budget, P], ['cnt', NPC_MK.dayCnt, 1], [`u:${l.seller}`, uMax, P], [`uc:${l.seller}`, NPC_MK.userCnt, 1], ...(gk ? [[`g:${gk}`, NPC_MK.group[gk] || 0, 1]] : []), ...(raw ? [['raw', NPC_MK.rawBundles, 1], [`ri:${l.item}`, NPC_MK.rawPerItem, 1]] : [])];
  const tx = [DB.prepare("UPDATE mk_listing SET status = 'sold', buyer = 0, done_at = ? WHERE id = ? AND status = 'open' AND exp > ?").bind(at, l.id, at), G(DB, 'mk_g_list')];
  for (const [k, cap, add] of keys) tx.push(DB.prepare('INSERT OR IGNORE INTO mk_npc (day, k, v) VALUES (?, ?, 0)').bind(day, k), DB.prepare('UPDATE mk_npc SET v = v + ? WHERE day = ? AND k = ? AND v + ? <= ?').bind(add, day, k, add, cap), G(DB, 'mk_g_npc'));
  if (l.inst) tx.push(DB.prepare("UPDATE mk_items SET owner = 0, state = 'npc' WHERE uuid = ? AND state = 'listed'").bind(l.inst), G(DB, 'mk_g_item'));
  tx.push(DB.prepare("INSERT INTO mk_mail (uid, kind, gold, why, lid, at) VALUES (?, 'gold', ?, 'npc', ?, ?)").bind(l.seller, F.seller, l.id, at), ledger(DB, at, 'npc_buy', 0, l.id, l.item, l.qty, P, npcName(l.id)), ledger(DB, at, 'npc_pay', l.seller, l.id, l.item, l.qty, F.seller), ledger(DB, at, 'burn', 0, l.id, null, 0, F.fee, 'npc fee'));   // NPC가 낸 P = 판 사람 F.seller + 소각 수수료 (금고 · 예산으로 다시 안 감)
  try { await DB.batch(tx); return 1; } catch { return 0; }   // 예산 · 한도 · 이미 팔림 → 아무것도 안 바뀜
}
// NPC 공급: 품목마다 24시간 안에 적정가(기준 × 1.3 이하) 유저 매물이 없으면 1묶음 (기준 × 1.5), 품목마다 NPC 매물 최대 1, 하루 12묶음
async function npcSupply(env, at, rnd = Math.random) {
  const DB = env.DB, day = dayKey(at); let n = 0;
  // 2026-11-25 사용자: 1시간마다 갱신 → 안 팔린 NPC 매물은 내리고 새로 올림 (판 사람이 없어서 돌려줄 것 없음)
  const old = (await DB.prepare("SELECT id, item, qty FROM mk_listing WHERE npc = 1 AND seller = 0 AND status = 'open'").all()).results;
  for (const l of old) try { await DB.batch([DB.prepare("UPDATE mk_listing SET status = 'expired', done_at = ? WHERE id = ? AND status = 'open'").bind(at, l.id), G(DB, 'mk_g_list'), ledger(DB, at, 'expire', 0, l.id, l.item, l.qty, 0, 'npc 갱신')]); mkBrowseReset(); } catch {}
  for (const id of NPC_MK.supplyItems) {
    const m = MAT_BY[id]; if (!m) continue;
    // 2026-11-25 GPT: 지금 살 수 있는 유저 적정가 매물(남은 수량)이 기준. 예전에 있었더라도 다 팔렸으면 공급을 막지 않음
    const fair = await DB.prepare("SELECT COUNT(*) c FROM mk_listing WHERE item = ? AND seller > 0 AND status = 'open' AND exp > ? AND qty > 0 AND price * 1.0 / qty <= ?").bind(id, at, m.v * NPC_MK.fairMul).first();
    const has = await DB.prepare("SELECT COUNT(*) c FROM mk_listing WHERE item = ? AND npc = 1 AND status = 'open' AND exp > ?").bind(id, at).first();
    if (fair.c > 0 || has.c > 0) continue;   // has: 방금 내린 뒤라 보통 0 (그 사이 다른 차례가 올린 것만)
    const qty = NPC_MK.supplyQty[0] + Math.floor(rnd() * (NPC_MK.supplyQty[1] - NPC_MK.supplyQty[0] + 1)), v = m.v * qty, P = rhu(v * NPC_MK.supplyMul), lid = crypto.randomUUID();
    try { await DB.batch([DB.prepare("INSERT OR IGNORE INTO mk_npc (day, k, v) VALUES (?, 'supply', 0)").bind(day), DB.prepare("UPDATE mk_npc SET v = v + 1 WHERE day = ? AND k = 'supply' AND v + 1 <= ?").bind(day, NPC_MK.supplyDay), G(DB, 'mk_g_npc'),
      DB.prepare("INSERT INTO mk_listing (id, seller, npc, kind, item, qty, data, cat, v, margin, price, status, at, exp, src) VALUES (?, 0, 1, 'stack', ?, ?, '{}', ?, ?, 50, ?, 'open', ?, ?, 'npc')").bind(lid, id, qty, mkCatOf(id), v, P, at, at + NPC_MK.supplyEvery + 15 * 60e3),   // NPC 매물은 다음 갱신까지만
      ledger(DB, at, 'npc_list', 0, lid, id, qty, P)]); n++; } catch { break; }
  }
  return n;
}
// 관리자 복구 보호: 사본 시각 뒤에 거래 기록 · 열린 매물 · 안 받은 정산함이 있으면 되돌리지 않음 (판 물건 · 대금이 되살아나는 복제 막기)
export async function mkRestoreBlock(env, uid, snapAt) {
  const [lg, op, ml] = await Promise.all([env.DB.prepare('SELECT COUNT(*) c FROM mk_ledger WHERE uid = ? AND at > ?').bind(uid, snapAt).first().catch(() => ({ c: 0 })),
    env.DB.prepare("SELECT COUNT(*) c FROM mk_listing WHERE seller = ? AND status = 'open'").bind(uid).first().catch(() => ({ c: 0 })),
    env.DB.prepare('SELECT COUNT(*) c FROM mk_mail WHERE uid = ? AND claimed IS NULL').bind(uid).first().catch(() => ({ c: 0 }))]);
  return lg.c || op.c || ml.c ? `이 사람은 사본 뒤에 경매장 기록이 있어요 (거래 ${lg.c} · 열린 매물 ${op.c} · 정산함 ${ml.c}). 복제를 막으려고 되돌리지 않아요` : '';
}
export { npcBuy as _npcBuyForTest, npcSupply as _npcSupplyForTest };
