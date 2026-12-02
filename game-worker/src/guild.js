import { cleanChat } from './chat.js';
import { matAdd } from '../../assets/js/game-life.js';
import { cntAdd } from '../../assets/js/game-rules.js';
import { GUILD_OPEN_MS, GUILD_WORK_MS, GUILD_MAX_QTY, GUILD_MAX_GOLD, GUILD_TITLE_MAX, guildItem, guildQty, guildDefaultTitle } from '../../assets/js/game-guild.js';

function fail(status, message) {
  throw Object.assign(new Error(message), { status, mkHttp: true });
}

const orderFields = 'g.id, g.title, g.owner, g.worker, g.item, g.qty, g.gold, g.state, g.created, g.expires, g.due, g.done, u.nick';
const PAGE_SIZE = 24;

export async function guildBoard(env, user, at, page) {
  const DB = env.DB, uid = user.id;
  const offset = Math.max(0, Math.min(1000, Math.floor(Number(page) || 0))) * PAGE_SIZE;
  const jobs = [
    DB.prepare('SELECT ' + orderFields + " FROM guild_orders g JOIN users u ON u.id = g.owner WHERE g.expires > ? AND g.owner <> ? AND (g.state = 'open' OR (g.state = 'accepted' AND g.due <= ?)) ORDER BY g.created DESC, g.id LIMIT ? OFFSET ?").bind(at, uid, at, PAGE_SIZE + 1, offset),
    DB.prepare('SELECT ' + orderFields + " FROM guild_orders g JOIN users u ON u.id = g.owner WHERE g.owner = ? AND g.state IN ('open','accepted','delivered') ORDER BY g.created DESC").bind(uid),
    DB.prepare('SELECT ' + orderFields + " FROM guild_orders g JOIN users u ON u.id = g.owner WHERE g.worker = ? AND g.state = 'accepted' AND g.due > ?").bind(uid, at),
  ];
  const [board, mine, active] = await DB.batch(jobs);
  const withTitle = order => ({ ...order, title: order.title || guildDefaultTitle(order.id, order.item) });
  return { board: board.results.slice(0, PAGE_SIZE).map(withTitle),
    more: board.results.length > PAGE_SIZE, mine: mine.results.map(withTitle),
    active: active.results[0] ? withTitle(active.results[0]) : null, now: at };
}

const guard = DB => DB.prepare('INSERT INTO guild_guard (x) SELECT 1 WHERE changes() = 0');
const result = (DB, statement, action, id) => ({ guild: { id, action }, tx: [statement, guard(DB)], log: ['guild-' + action, id] });
const activeWorker = (DB, uid, at) => DB.prepare("SELECT id FROM guild_orders WHERE owner IS NOT NULL AND worker = ? AND state = 'accepted' AND due > ?").bind(uid, at).first();
function integer(value, min, max) { return Number.isSafeInteger(value) && value >= min && value <= max; }

export async function guildAction(action, c, b, at, env, user) {
  const DB = env.DB, uid = user.id;
  const id = typeof b?.id === 'string' && b.id.length <= 80 ? b.id : '';
  if (!id) fail(400, '의뢰 번호를 확인해 주세요');
  const row = await DB.prepare('SELECT * FROM guild_orders WHERE id = ?').bind(id).first();

  if (action === 'post') {
    const { item, qty, gold } = b;
    if (!/^[0-9a-f-]{36}$/.test(id) || typeof item !== 'string' || !guildItem(item) ||
        !integer(qty, 1, GUILD_MAX_QTY) || !integer(gold, 1, GUILD_MAX_GOLD)) fail(400, '품목, 수량, 총보상을 확인해 주세요');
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
    return result(DB, DB.prepare("INSERT OR IGNORE INTO guild_orders (id,owner,item,qty,gold,title,state,created,expires) VALUES (?,?,?,?,?,?,'open',?,?)")
      .bind(id, uid, item, qty, gold, title, at, at + GUILD_OPEN_MS), action, id);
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
  if (action === 'submit') {
    if (row.worker !== uid || row.state !== 'accepted' || row.due <= at) fail(409, '제출할 수 있는 의뢰가 아니에요');
    if (guildQty(c.life, row.item) < row.qty) fail(409, '생활가방에 재료가 부족해요');
    const raw = row.item === 'wood' || row.item === 'stone';
    const tagged = raw ? 0 : Math.max(0, Math.min(guildQty(c.life, row.item), c.life.matNpc?.[row.item] || 0));
    const npcQty = Math.min(row.qty, tagged);
    const bag = raw ? c.life.res : c.life.mat;
    bag[row.item] -= row.qty;
    if (npcQty) c.life.matNpc[row.item] -= npcQty;
    c.gold += row.gold;
    c._noEarn = 1;
    cntAdd(c, 'guildWorkG', row.gold);
    cntAdd(c, 'guildWork');
    delete c.life.guild;
    return result(DB, DB.prepare("UPDATE guild_orders SET state='delivered',done=?,npc_qty=? WHERE id=? AND worker=? AND state='accepted' AND due > ?")
      .bind(at, npcQty, id, uid, at), action, id);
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
    if (row.item === 'wood' || row.item === 'stone') c.life.res[row.item] = guildQty(c.life, row.item) + row.qty;
    else {
      if (!matAdd(c, row.item, row.qty)) fail(409, '생활가방의 재료 칸을 비운 뒤 다시 받아 주세요');
      if (row.npc_qty) { const tags = c.life.matNpc ||= {}; tags[row.item] = (tags[row.item] || 0) + row.npc_qty; }
      c.life.cnt['mt_' + row.item] -= row.qty;
    }
    cntAdd(c, 'guildClaim');
    return result(DB, DB.prepare("UPDATE guild_orders SET state='claimed' WHERE id=? AND owner=? AND state='delivered'").bind(id, uid), action, id);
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
