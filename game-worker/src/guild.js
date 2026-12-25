import { cleanChat } from './chat.js';
import { matAdd, matTake } from '../../assets/js/game-life.js';
import { cntAdd, foodTake, isFood, FISH_BAG, FARM } from '../../assets/js/game-rules.js';
import { GUILD_OPEN_MS, GUILD_WORK_MS, GUILD_MAX_QTY, GUILD_MAX_GOLD, GUILD_TITLE_MAX, guildItem, guildQty, guildDefaultTitle, gsParse, gsName, gsMatchInst, gsMatchLd, gsMatchLg, gsLg, GS_MAX_QTY } from '../../assets/js/game-guild.js';

function fail(status, message) {
  throw Object.assign(new Error(message), { status, mkHttp: true });
}

const orderFields = 'g.id, g.title, g.owner, g.worker, g.item, g.qty, g.gold, g.state, g.created, g.expires, g.due, g.done, u.nick';
const PAGE_SIZE = 24;
const orderTitle = order => ({ ...order, title: order.title || guildDefaultTitle(order.id, order.item) });

export async function guildNotice(env, user) {
  const [q, m] = await env.DB.batch([env.DB.prepare(
    "SELECT COUNT(*) AS pending, COALESCE(SUM(state = 'delivered'),0) AS ready FROM guild_orders WHERE owner = ? AND state IN ('open','accepted','delivered')"
  ).bind(user.id), env.DB.prepare('SELECT COUNT(*) AS mail FROM mk_mail WHERE uid = ? AND claimed IS NULL').bind(user.id)]);
  const { pending, ready } = q.results[0]; return { pending, ready, mail: m.results[0]?.mail || 0 };   // mail: 경매장 정산 대기 (2026-12-24 퀵 빨간 점)
}

export async function guildHistory(env) {
  const { results } = await env.DB.prepare(
    'SELECT ' + orderFields + ', w.nick AS workerNick FROM guild_orders g JOIN users u ON u.id = g.owner ' +
    "LEFT JOIN users w ON w.id = g.worker WHERE g.owner IS NOT NULL AND g.state IN ('delivered','claimed','cancelled') AND g.state <> 'cancelled' " +
    "ORDER BY g.done DESC, g.id DESC LIMIT 30"
  ).all();
  return { history: results.map(orderTitle), now: Date.now() };
}

// 2026-12-23 사용자: 지난 의뢰 다시 올리기 (내가 올렸던 의뢰 최근 10개, 품목 · 수량 · 보상이 같으면 하나로)
export async function guildPast(env, user) {
  const { results } = await env.DB.prepare('SELECT id, item, qty, gold, title, state, created FROM guild_orders WHERE owner = ? ORDER BY created DESC LIMIT 60').bind(user.id).all();
  const seen = new Set();
  return { past: results.filter(o => {
    const key = o.item + '|' + o.qty + '|' + o.gold;
    if (seen.has(key) || !(guildItem(o.item) || gsParse(o.item))) return false;
    return seen.add(key);
  }).slice(0, 10).map(orderTitle) };
}

export async function guildBoard(env, user, at, page) {
  const DB = env.DB, uid = user.id;
  const offset = Math.max(0, Math.min(1000, Math.floor(Number(page) || 0))) * PAGE_SIZE;
  const jobs = [
    DB.prepare('SELECT ' + orderFields + " FROM guild_orders g JOIN users u ON u.id = g.owner WHERE g.expires > ? AND (g.state = 'open' OR (g.state = 'accepted' AND (g.owner = ? OR g.due <= ?))) ORDER BY g.created DESC, g.id LIMIT ? OFFSET ?").bind(at, uid, at, PAGE_SIZE + 1, offset),
    DB.prepare('SELECT ' + orderFields + " FROM guild_orders g JOIN users u ON u.id = g.owner WHERE g.owner = ? AND g.state IN ('open','accepted','delivered') ORDER BY g.created DESC").bind(uid),
    DB.prepare('SELECT ' + orderFields + " FROM guild_orders g JOIN users u ON u.id = g.owner WHERE g.worker = ? AND g.state = 'accepted' AND g.due > ?").bind(uid, at),
  ];
  const [board, mine, active] = await DB.batch(jobs);
  const offers = mine.results.length ? await DB.prepare(
    "SELECT o.order_id, o.gold, u.nick FROM guild_offers o JOIN users u ON u.id = o.user_id " +
    "JOIN guild_orders g ON g.id = o.order_id WHERE g.owner = ? AND g.state IN ('open','accepted') AND g.expires > ? " +
    "AND o.gold > g.gold ORDER BY o.gold DESC, o.at DESC"
  ).bind(uid, at).all() : { results: [] };
  const offersByOrder = new Map();
  for (const offer of offers.results) {
    const group = offersByOrder.get(offer.order_id) || [];
    group.push({ gold: offer.gold, nick: offer.nick });
    offersByOrder.set(offer.order_id, group);
  }
  return { board: board.results.slice(0, PAGE_SIZE).map(orderTitle),
    more: board.results.length > PAGE_SIZE,
    mine: mine.results.map(order => ({ ...orderTitle(order), offers: offersByOrder.get(order.id) || [] })),
    active: active.results[0] ? orderTitle(active.results[0]) : null, now: at };
}

const guard = DB => DB.prepare('INSERT INTO guild_guard (x) SELECT 1 WHERE changes() = 0');
const result = (DB, statement, action, id) => ({ guild: { id, action }, tx: [statement, guard(DB)], log: ['guild-' + action, id] });
const activeWorker = (DB, uid, at) => DB.prepare("SELECT id FROM guild_orders WHERE owner IS NOT NULL AND worker = ? AND state = 'accepted' AND due > ?").bind(uid, at).first();
function integer(value, min, max) { return Number.isSafeInteger(value) && value >= min && value <= max; }

// 1천만 · 2억 5천만 · 1,500만 · 8,000 (억 · 만 단위, 한 칸이 천 단위로 딱 떨어지면 'N천')
function goldKo(n) {
  n = Math.max(0, Math.floor(n)); if (n < 10000) return n.toLocaleString('ko-KR');
  const part = (v, u) => (!v ? '' : (v % 1000 === 0 ? `${v / 1000}천` : v.toLocaleString('ko-KR')) + u);
  return [part(Math.floor(n / 1e8), '억'), part(Math.floor(n / 1e4) % 1e4, '만'), part(n % 1e4, '')].filter(Boolean).join(' ');
}
export async function guildAction(action, c, b, at, env, user, announce) {
  const DB = env.DB, uid = user.id;
  const id = typeof b?.id === 'string' && b.id.length <= 80 ? b.id : '';
  if (!id) fail(400, '의뢰 번호를 확인해 주세요');
  const row = await DB.prepare('SELECT * FROM guild_orders WHERE id = ?').bind(id).first();

  if (action === 'post') {
    const { item, qty, gold } = b;
    const spec = typeof item === 'string' ? gsParse(item) : null;   // 2026-12-03 주문 제작 의뢰 (가구 · 장신구 · 전설 요리)
    if (!/^[0-9a-f-]{36}$/.test(id) || typeof item !== 'string' || !(guildItem(item) || spec) ||
        !integer(qty, 1, spec ? GS_MAX_QTY : GUILD_MAX_QTY) || !integer(gold, 1, GUILD_MAX_GOLD)) fail(400, '품목, 수량, 총보상을 확인해 주세요');
    if (b.title != null && typeof b.title !== 'string') fail(400, '의뢰 제목을 확인해 주세요');
    const entered = (b.title || '').replace(/[\p{Cc}\p{Cf}]+/gu, ' ').replace(/\s+/g, ' ').trim();
    if (entered.length > GUILD_TITLE_MAX) fail(400, '의뢰 제목은 42자까지 적을 수 있어요');
    const filtered = entered ? cleanChat(entered) : null;
    if (filtered && !filtered.ok) fail(400, filtered.why || '의뢰 제목을 확인해 주세요');
    const title = filtered ? [...filtered.text].slice(0, GUILD_TITLE_MAX).join('') : guildDefaultTitle(id, item);
    if (row) {
      if (row.owner === uid && row.item === item && row.qty === qty && row.gold === gold &&
          (row.title || guildDefaultTitle(id, item)) === title) return { guild: { id, action } };
      fail(409, '이미 사용한 의뢰 번호예요');
    }
    const pending = await DB.prepare("SELECT COUNT(*) AS n FROM guild_orders WHERE owner = ? AND state IN ('open','accepted','delivered')").bind(uid).first();
    if (pending.n >= 5) fail(409, '등록한 의뢰는 최대 5건이에요. 기존 의뢰부터 정리해 주세요');
    if (c.gold < gold) fail(409, '골드가 부족해요');
    c.gold -= gold;
    cntAdd(c, 'guildPostG', gold);
    const posted = result(DB, DB.prepare("INSERT OR IGNORE INTO guild_orders (id,owner,item,qty,gold,title,state,created,expires) VALUES (?,?,?,?,?,?,'open',?,?)")
      .bind(id, uid, item, qty, gold, title, at, at + GUILD_OPEN_MS), action, id);
    posted.after = () => announce(
      '🧭 새 의뢰 / ' + (spec ? gsName(spec) : guildItem(item).n) + ' x ' + qty.toLocaleString('ko-KR') + ' / 보상 ' + goldKo(gold) + 'G'   // 2026-12-03 사용자: '새 의뢰 / 아이템명 x 숫자 / 보상 1천만G'
    );
    return posted;
  }

  if (action === 'accept') {
    if (row?.owner && row.state === 'accepted' && row.worker === uid && row.due > at) return { guild: { id, action } };
    if (await activeWorker(DB, uid, at)) fail(409, '진행 중인 길드 의뢰를 먼저 끝내 주세요');
    if (!row?.owner || row.owner === uid || row.expires <= at || !['open', 'accepted'].includes(row.state) ||
        (row.state === 'accepted' && row.due > at)) fail(409, '지금 수락할 수 없는 의뢰예요');
    const due = Math.min(row.expires, at + GUILD_WORK_MS);
    const statement = DB.prepare("UPDATE guild_orders SET state='accepted',worker=?,due=? WHERE id=? AND expires > ? AND (state='open' OR (state='accepted' AND due <= ?))")
      .bind(uid, due, id, at, at);
    c.life.guild = { id, item: row.item, qty: row.qty, due };
    return result(DB, statement, action, id);
  }

  if (!row?.owner) fail(409, '의뢰를 찾을 수 없어요');
  if (action === 'offer' || action === 'raise') {
    const mine = row.owner === uid;
    if (mine !== (action === 'raise')) fail(409, mine ? '내 의뢰의 보상은 직접 수정해 주세요' : '작성자만 보상을 수정할 수 있어요');
    if (row.expires <= at || !['open', 'accepted'].includes(row.state)) fail(409, '진행 가능한 의뢰의 보상만 변경할 수 있어요');
    if (action === 'offer' && row.state === 'accepted' && row.due > at && row.worker !== uid) fail(409, '수행 중인 모험가만 보상을 제안할 수 있어요');
    if (action === 'raise' && b.gold === row.gold) return { guild: { id, action } };
    if (!integer(b.gold, row.gold + 1, GUILD_MAX_GOLD)) fail(409, '현재보다 높은 총보상 골드를 입력해 주세요');
    if (action === 'offer') {
      const statement = DB.prepare(
        "INSERT INTO guild_offers (order_id,user_id,gold,at) SELECT id,?,?,? FROM guild_orders " +
        "WHERE id=? AND expires > ? AND gold < ? AND (state='open' OR (state='accepted' AND (due <= ? OR worker = ?))) " +
        "AND ((SELECT COUNT(*) FROM guild_offers WHERE order_id=?) < 20 OR EXISTS (SELECT 1 FROM guild_offers WHERE order_id=? AND user_id=?)) " +
        "ON CONFLICT(order_id,user_id) DO UPDATE SET gold=excluded.gold, at=excluded.at"
      ).bind(uid, b.gold, at, id, at, b.gold, at, uid, id, id, uid);
      return result(DB, statement, action, id);
    }
    const additional = b.gold - row.gold;
    if (c.gold < additional) fail(409, '추가로 맡길 골드가 부족해요');
    c.gold -= additional;
    cntAdd(c, 'guildPostG', additional);
    const statement = DB.prepare("UPDATE guild_orders SET gold=? WHERE id=? AND owner=? AND gold=? AND expires>? AND state IN ('open','accepted')")
      .bind(b.gold, id, uid, row.gold, at);
    const change = result(DB, statement, action, id);
    change.tx.push(DB.prepare('DELETE FROM guild_offers WHERE order_id=? AND gold<=?').bind(id, b.gold));
    return change;
  }
  if (action === 'submit') {
    if (row.worker !== uid || row.state !== 'accepted' || row.due <= at) fail(409, '제출할 수 있는 의뢰가 아니에요');
    const spec = gsParse(row.item);
    if (spec) {   // 2026-12-03 주문 제작: 가방에서 고른 물건(pick)이 모두 조건에 맞아야 함. 장신구 · 가구는 의뢰인 몫으로 'gmail' 보관, 전설 요리는 기록째로
      const pick = Array.isArray(b.pick) ? [...new Set(b.pick.map(String))] : [];
      if (pick.length !== row.qty || pick.some(x => x.length > 64)) fail(400, `조건에 맞는 물건을 ${row.qty}개 골라 주세요`);
      const tx = [];
      let keep;
      if (gsLg(spec.k)) {   // 2026-12-08 전설 물고기 · 작물: 가방의 하나(k)를 골라 기록째로 보관 → 의뢰인이 받으면 가방으로
        const fish = spec.k === 'lf', A = fish ? (Array.isArray(c.life.fbag) ? c.life.fbag : []) : (Array.isArray(c.life.farm?.bag) ? c.life.farm.bag : []), got = pick.map(k => A.find(x => String(x.k) === k));
        if (got.some(x => !x || !gsMatchLg(spec, x))) fail(409, '조건에 맞지 않거나 가방에 없는 ' + (fish ? '물고기' : '작물') + '가 있어요');
        if (fish) c.life.fbag = A.filter(x => !got.includes(x)); else c.life.farm.bag = A.filter(x => !got.includes(x));
        keep = { lg: got.map(({ k, ...x }) => x) };
      } else if (spec.k === 'ld') {
        const A = Array.isArray(c.life.ldi) ? c.life.ldi : [], got = pick.map(k => A.find(x => String(x.k) === k));
        if (got.some(x => !x || !gsMatchLd(spec, x))) fail(409, '조건에 맞지 않거나 없는 전설 요리가 있어요');
        c.life.ldi = A.filter(x => !got.includes(x)); keep = { ld: got.map(({ k, ...x }) => x) };
      } else {
        const rows = (await DB.prepare(`SELECT uuid, tpl, data FROM mk_items WHERE owner = ? AND state = 'bag' AND uuid IN (${pick.map(() => '?').join(',')})`).bind(uid, ...pick).all()).results;
        if (rows.length !== pick.length || rows.some(r => !gsMatchInst(spec, { uuid: r.uuid, tpl: r.tpl, data: JSON.parse(r.data || '{}') }, at))) fail(409, '조건에 맞지 않거나 가방에 없는 물건이 있어요');
        tx.push(DB.prepare(`UPDATE mk_items SET owner = ?, state = 'gmail' WHERE owner = ? AND state = 'bag' AND uuid IN (${pick.map(() => '?').join(',')})`).bind(row.owner, uid, ...pick), DB.prepare('INSERT INTO mk_g_item (x) SELECT 1 WHERE changes() != ?').bind(pick.length));   // 2026-12-25 최대 50개 → 한 문장으로 (하나라도 어긋나면 통째로 되돌림)
        keep = { u: pick };
      }
      c.gold += row.gold; c._noEarn = 1; cntAdd(c, 'guildWorkG', row.gold); cntAdd(c, 'guildWork'); delete c.life.guild;
      const done = result(DB, DB.prepare("UPDATE guild_orders SET state='delivered',done=?,npc_qty=0,food_lots=? WHERE id=? AND worker=? AND state='accepted' AND due > ? AND gold=?")
        .bind(at, JSON.stringify(keep), id, uid, at, row.gold), action, id);
      done.tx.push(...tx); return done;
    }
    if (guildQty(c.life, row.item) < row.qty) fail(409, '생활가방에 필요한 물품이 부족해요');
    const lots = [];
    if (isFood(row.item)) {
      foodTake(c, row.item, row.qty, lots);
      if (lots.reduce((sum, lot) => sum + lot[1], 0) !== row.qty) fail(409, '요리의 섭취 기한을 확인해 주세요');
    }
    const raw = row.item === 'wood' || row.item === 'stone';
    const tagged = raw ? 0 : Math.max(0, Math.min(guildQty(c.life, row.item), c.life.matNpc?.[row.item] || 0));
    const npcQty = Math.min(row.qty, tagged);
    if (raw) c.life.res[row.item] -= row.qty; else if (!matTake(c, row.item, row.qty)) fail(409, '생활가방에 필요한 물품이 부족해요');
    if (npcQty) c.life.matNpc[row.item] -= npcQty;
    c.gold += row.gold;
    c._noEarn = 1;
    cntAdd(c, 'guildWorkG', row.gold);
    cntAdd(c, 'guildWork');
    delete c.life.guild;
    return result(DB, DB.prepare("UPDATE guild_orders SET state='delivered',done=?,npc_qty=?,food_lots=? WHERE id=? AND worker=? AND state='accepted' AND due > ? AND gold=?")
      .bind(at, npcQty, lots.length ? JSON.stringify(lots) : null, id, uid, at, row.gold), action, id);
  }

  if (action === 'leave') {
    if (row.worker !== uid || row.state !== 'accepted' || row.due <= at) fail(409, '진행 중인 의뢰가 아니에요');
    delete c.life.guild;
    const statement = DB.prepare("UPDATE guild_orders SET state='open',worker=NULL,due=0 WHERE id=? AND worker=? AND state='accepted'").bind(id, uid);
    return result(DB, statement, action, id);
  }

  if (row.owner !== uid) fail(409, '내가 등록한 의뢰가 아니에요');
  if (action === 'claim') {
    if (row.state !== 'delivered') fail(409, '받을 물품이 없어요');
    if (gsParse(row.item)) {   // 2026-12-03 주문 제작: 보관해 둔 물건을 가방으로
      let keep = {}; try { keep = JSON.parse(row.food_lots || '{}') || {}; } catch {}
      const tx = [];
      if (Array.isArray(keep.lg)) {   // 2026-12-08 전설 물고기 · 작물: 가방에 자리가 다 있어야 받음
        const sp = gsParse(row.item), fish = sp.k === 'lf', L = c.life, A = fish ? (Array.isArray(L.fbag) ? L.fbag : (L.fbag = [])) : (Array.isArray((L.farm ||= {}).bag) ? L.farm.bag : (L.farm.bag = []));
        if (A.length + keep.lg.length > (fish ? FISH_BAG : FARM.bag)) fail(409, (fish ? '물고기' : '작물') + ' 가방을 ' + (A.length + keep.lg.length - (fish ? FISH_BAG : FARM.bag)) + '칸 비운 뒤 다시 받아 주세요');
        for (const x of keep.lg) A.push(fish ? { ...x, k: L.fbk = (L.fbk || 0) + 1 } : { ...x, k: L.farm.seq = (L.farm.seq || 0) + 1 });
      }
      if (Array.isArray(keep.ld)) { const A = Array.isArray(c.life.ldi) ? c.life.ldi : (c.life.ldi = []); for (const x of keep.ld) A.push({ ...x, k: c.life.ldk = (c.life.ldk || 0) + 1 }); }
      if (keep.u?.length) tx.push(DB.prepare(`UPDATE mk_items SET state = 'bag' WHERE owner = ? AND state = 'gmail' AND uuid IN (${keep.u.map(() => '?').join(',')})`).bind(uid, ...keep.u));
      cntAdd(c, 'guildClaim');
      const claimed = result(DB, DB.prepare("UPDATE guild_orders SET state='claimed',done=?,food_lots=NULL WHERE id=? AND owner=? AND state='delivered'").bind(at, id, uid), action, id);
      claimed.tx.push(...tx); return claimed;
    }
    const food = isFood(row.item);
    const lots = food ? JSON.parse(row.food_lots || '[]').filter(([until]) => until > at) : [];
    const received = food ? lots.reduce((sum, [, qty]) => sum + qty, 0) : row.qty;
    if (row.item === 'wood' || row.item === 'stone') c.life.res[row.item] = guildQty(c.life, row.item) + received;
    else if (received) {
      if (!matAdd(c, row.item, received)) fail(409, '생활가방의 재료 칸을 비운 뒤 다시 받아 주세요');
      c.life.cnt['mt_' + row.item] -= received;
      const npcQty = Math.min(received, row.npc_qty);
      if (npcQty) { const tags = c.life.matNpc ||= {}; tags[row.item] = (tags[row.item] || 0) + npcQty; }
      if (food) {
        const exp = c.life.fexp ||= {}, merged = new Map();
        for (const [until, qty] of [...(exp[row.item] || []), ...lots]) merged.set(until, (merged.get(until) || 0) + qty);
        exp[row.item] = [...merged].sort((a, b) => a[0] - b[0]);
      }
    }
    cntAdd(c, 'guildClaim');
    const claimed = result(DB, DB.prepare("UPDATE guild_orders SET state='claimed',done=?,food_lots=NULL WHERE id=? AND owner=? AND state='delivered'").bind(at, id, uid), action, id);
    if (food) Object.assign(claimed.guild, { received, expired: row.qty - received });
    return claimed;
  }

  if (action === 'cancel') {
    if (!(row.state === 'open' || (row.state === 'accepted' && row.due <= at))) fail(409, '수행 중이거나 제출된 의뢰는 취소할 수 없어요');
    c.gold += row.gold;
    c._noEarn = 1;
    cntAdd(c, 'guildRefundG', row.gold);
    return result(DB, DB.prepare("UPDATE guild_orders SET state='cancelled',done=? WHERE id=? AND owner=? AND (state='open' OR (state='accepted' AND due <= ?))").bind(at, id, uid, at), action, id);
  }
  fail(404, '의뢰 작업을 찾을 수 없어요');
}

// 2026-12-06 사용자: 의뢰 등록에서 품목을 고르면 최근 10건 완료(납품) 의뢰의 개당 평균가 (30초 기억)
const PRICE_MEM = new Map();
export async function guildPrice(env, item) {
  item = String(item || '').slice(0, 120); if (!item) return { item, n: 0 };
  const m = PRICE_MEM.get(item); if (m && Date.now() - m.at < 30e3) return m.v;
  const { results } = await env.DB.prepare("SELECT qty, gold FROM guild_orders WHERE item = ? AND owner IS NOT NULL AND state IN ('delivered','claimed') ORDER BY done DESC LIMIT 10").bind(item).all();
  const L = (results || []).filter(r => r.qty > 0 && r.gold > 0), q = L.reduce((a, r) => a + r.qty, 0), g = L.reduce((a, r) => a + r.gold, 0);
  const v = { item, n: L.length, avg: L.length ? Math.round(L.reduce((a, r) => a + r.gold / r.qty, 0) / L.length) : 0, wavg: q ? Math.round(g / q) : 0, lo: L.length ? Math.round(Math.min(...L.map(r => r.gold / r.qty))) : 0, hi: L.length ? Math.round(Math.max(...L.map(r => r.gold / r.qty))) : 0 };
  if (PRICE_MEM.size > 500) PRICE_MEM.clear(); PRICE_MEM.set(item, { at: Date.now(), v }); return v;
}
