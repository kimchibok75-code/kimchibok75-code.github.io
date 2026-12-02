const DAY = 864e5;
const RULE = { days: 7, hours: 24, sales: 5, uplift: 10 };
const LIMIT = 6000;

// An instance UUID identifies one object. Stack matches are estimates using oldest recent purchases first.
export function marketResaleCandidates(buys, sales) {
  const events = [
    ...buys.map(row => ({ ...row, time: row.at, purchase: true })),
    ...sales.map(row => ({ ...row, time: row.listedAt, purchase: false })),
  ].sort((a, b) => a.time - b.time || Number(b.purchase) - Number(a.purchase));
  const pools = new Map(), reviewed = new Map();
  for (const event of events) {
    if (!event.qty || !event.gold || !event.time) continue;
    const key = JSON.stringify([event.uid, event.item, event.inst || '']);
    if (event.purchase) {
      if (!pools.has(key)) pools.set(key, { lots: [], head: 0 });
      pools.get(key).lots.push({ id: event.lid, at: event.at, unit: event.gold / event.qty, left: event.qty });
      continue;
    }
    const pool = pools.get(key);
    if (!pool) continue;
    let pending = event.qty, cost = 0, matched = 0;
    const purchases = [];
    while (pending && pool.head < pool.lots.length) {
      const lot = pool.lots[pool.head];
      if (!lot.left || event.time - lot.at > RULE.hours * 3600e3) { pool.head++; continue; }
      const qty = Math.min(lot.left, pending);
      pending -= qty;
      lot.left -= qty;
      matched += qty;
      cost += qty * lot.unit;
      if (purchases.length < 5) purchases.push({ lid: lot.id, at: lot.at, qty });
    }
    const proceeds = event.gold * matched / event.qty;
    if (!matched || proceeds < cost * (1 + RULE.uplift / 100) - 1e-6) continue;
    if (!reviewed.has(event.uid)) reviewed.set(event.uid, { id: event.uid, nick: event.nick, count: 0, exact: 0, profit: 0, evidence: [] });
    const result = reviewed.get(event.uid);
    const profit = Math.round(proceeds - cost);
    result.count++;
    result.exact += Number(Boolean(event.inst));
    result.profit += profit;
    result.evidence.push({ lid: event.lid, item: event.item, exact: Boolean(event.inst), qty: matched, cost: Math.round(cost),
      proceeds: Math.round(proceeds), profit, listedAt: event.listedAt, soldAt: event.at, purchases });
  }
  return [...reviewed.values()].filter(x => x.count >= RULE.sales)
    .sort((a, b) => b.count - a.count || b.profit - a.profit)
    .map(x => ({ ...x, evidence: x.evidence.sort((a, b) => b.soldAt - a.soldAt).slice(0, 5) }));
}

let cached, loading;
export async function marketResaleReview(env, at) {
  if (cached && at - cached.at < 90e3) return cached;
  if (!loading) loading = (async () => {
    const since = at - RULE.days * DAY;
    const [buy, sell] = await env.DB.batch([
      env.DB.prepare("SELECT g.uid, g.lid, g.item, g.qty, g.gold, g.at, l.inst FROM mk_ledger g JOIN mk_listing l ON l.id = g.lid WHERE g.kind IN ('buy','npc_sell') AND g.at >= ? AND g.uid > 0 ORDER BY g.at DESC, g.id DESC LIMIT ?").bind(since - RULE.hours * 3600e3, LIMIT + 1),
      env.DB.prepare("SELECT g.uid, g.lid, g.item, g.qty, g.gold, g.at, l.inst, l.at AS listedAt, u.nick FROM mk_ledger g JOIN mk_listing l ON l.id = g.lid JOIN users u ON u.id = g.uid WHERE g.kind = 'sell' AND g.at >= ? AND u.nick <> '테스트' AND u.nick NOT LIKE 'zz%' ORDER BY g.at DESC, g.id DESC LIMIT ?").bind(since, LIMIT + 1),
    ]);
    const rows = marketResaleCandidates(buy.results.slice(0, LIMIT), sell.results.slice(0, LIMIT));
    return cached = { at, rule: RULE, total: rows.length, limited: buy.results.length > LIMIT || sell.results.length > LIMIT, users: rows.slice(0, 30) };
  })().finally(() => { loading = null; });
  return loading;
}
