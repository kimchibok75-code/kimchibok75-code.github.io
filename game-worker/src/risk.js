// 2026-12-15 사용자: 실제로 나쁜 사람을 거르는 절차 (같은 IP만으로는 아무 의미 없음)
// 근거: 작업장 · 부정 거래는 '여러 계정 → 한두 계정'으로 가치가 한쪽으로만 흐르는 모양이 핵심 (SIGCOMM 2011 금 파밍 네트워크 · AAAI 2011 거래망 · 엔씨 WWW 2018).
//   거래 하나만으로는 선물과 몰아주기를 못 가림 → 시세에서 많이 벗어난 거래로 '치우친 가치'를 재고, 받는 사람 수입에 비해 얼마나 큰지 + 같은 IP · 기기 + 여러 명이 한 사람에게 = 점수
// 절차: ① 한 시간마다 riskScan → risk_cases (받는 사람 한 줄) ② 관리자가 검토 대기를 보고 조치 riskAct (문제없음 · 경고 · 회수 · 거래 정지 · 영구 정지) ③ 모든 결정은 risk_log
import { MAT_BY } from '../../assets/js/game-life.js';

const DAY = 864e5, WIN = 30 * DAY;
export const RISK = {
  hi: 1.6, lo: 0.5,            // 시세보다 1.6배 넘게 비싸게 사거나 절반 아래로 싸게 팔면 '치우친 거래'
  minGap: 1e6,                 // 그 차이가 100만 골드는 넘어야 셈 (자잘한 흥정은 빼고)
  minCase: 5e6,                // 받은 치우친 가치 합이 500만 넘고
  minHours: 0.5,               // 받는 사람 사냥 수입 30분어치를 넘으면 검토 대기
  linkMul: 2,                  // 같은 IP · 기기 상대면 점수 2배
  reopen: 1.2,                 // 결정한 뒤 새로 받은 몫이 결정 때보다 20% + 100만 넘게 늘면 다시 검토 대기
  okDays: 30,
};
const median = a => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

// 지난 30일 '치우친 가치'를 사람 → 사람으로 모음. 화면 시험용으로 at을 넘길 수 있음
export async function riskEdges(env, t = Date.now()) {
  const DB = env.DB;
  const [sales, orders, links] = await DB.batch([
    DB.prepare(`SELECT id, seller, buyer, kind, item, qty, v, price, done_at AS at FROM mk_listing WHERE status = 'sold' AND npc = 0 AND seller > 0 AND buyer > 0 AND seller <> buyer AND done_at > ?`).bind(t - WIN),
    DB.prepare(`SELECT id, owner, worker, item, qty, gold, done AS at, state FROM guild_orders WHERE state IN ('delivered', 'claimed') AND owner > 0 AND worker > 0 AND owner <> worker AND done > ?`).bind(t - WIN),
    DB.prepare(`SELECT DISTINCT x.user_id AS a, y.user_id AS b FROM access x JOIN access y ON x.h = y.h AND x.kind = y.kind AND x.user_id < y.user_id WHERE x.kind IN ('ip', 'dev')`),
  ]);
  // 품목별 시세 = 30일 개당 거래가 중간값 (3건부터). 모자라면 경매장 기준 가치(v) · 재료 값
  const unit = new Map();
  for (const s of sales.results) if (s.kind === 'stack' && s.qty > 0) { if (!unit.has(s.item)) unit.set(s.item, []); unit.get(s.item).push(s.price / s.qty); }
  const fairUnit = id => { const a = unit.get(id); return a && a.length >= 3 ? median(a) : 0; };
  const L = new Set(links.results.map(r => r.a + '-' + r.b)), linked = (a, b) => L.has(Math.min(a, b) + '-' + Math.max(a, b));
  // 2026-12-15 사용자: 같은 IP · 기기 계정끼리의 거래는 시세와 상관없이 모두 검토 대기에 쌓음 (how 'link' = 시세대로라도 기록, 치우친 몫 g는 0)
  // 2026-12-21 사용자: 같은 IP · 기기 계정끼리 이뤄진 거래만 추적 (모르는 사람끼리 치우친 거래는 안 봄). m = 그 상대와 오간 골드 합 (거래 금액)
  const E = new Map(), add = (from, to, g, row) => {
    if (!linked(from, to)) return;
    const k = from + '>' + to; let e = E.get(k); if (!e) E.set(k, e = { from, to, g: 0, n: 0, m: 0, rows: [] });
    e.g += g; e.n++; e.m += +row.price || 0; if (e.rows.length < 30) e.rows.push(row);
  };
  for (const s of sales.results) {
    const fu = s.kind === 'stack' ? fairUnit(s.item) : 0, fair = Math.round(fu ? fu * s.qty : s.v);
    if (!(fair > 0)) { if (linked(s.seller, s.buyer)) add(s.buyer, s.seller, 0, { src: 'mk', id: s.id, item: s.item, qty: s.qty, price: s.price, fair: 0, at: s.at, how: 'link' }); continue; }
    const row = { src: 'mk', id: s.id, item: s.item, qty: s.qty, price: s.price, fair, at: s.at };
    if (s.price >= fair * RISK.hi && s.price - fair >= RISK.minGap) add(s.buyer, s.seller, s.price - fair, { ...row, how: 'high' });   // 비싸게 사 줌 = 산 사람 → 판 사람
    else if (s.price <= fair * RISK.lo && fair - s.price >= RISK.minGap) add(s.seller, s.buyer, fair - s.price, { ...row, how: 'low' });   // 싸게 넘김 = 판 사람 → 산 사람
    else if (linked(s.seller, s.buyer)) add(s.buyer, s.seller, 0, { ...row, how: 'link' });   // 같은 IP 계정끼리 시세대로 거래 → 골드 받은 쪽(판 사람)에 기록만
  }
  for (const o of orders.results) {
    const item = String(o.item || ''), lk = linked(o.owner, o.worker), lrow = { src: 'guild', id: o.id, item, qty: o.qty, price: o.gold, fair: 0, at: o.at, how: 'link' };
    if (item.startsWith('x:')) { if (lk) add(o.owner, o.worker, 0, lrow); continue; }   // 주문 제작 · 전설 의뢰는 시세를 못 잼 (같은 IP면 기록만)
    const fu = fairUnit(item) || MAT_BY[item]?.v || 0, fair = Math.round(fu * o.qty); if (!(fair > 0)) { if (lk) add(o.owner, o.worker, 0, lrow); continue; }
    const row = { src: 'guild', id: o.id, item, qty: o.qty, price: o.gold, fair, at: o.at };
    if (o.gold >= fair * RISK.hi && o.gold - fair >= RISK.minGap) add(o.owner, o.worker, o.gold - fair, { ...row, how: 'high' });   // 보상을 부풀림 = 의뢰인 → 수행자
    else if (o.gold <= fair * RISK.lo && fair - o.gold >= RISK.minGap) add(o.worker, o.owner, fair - o.gold, { ...row, how: 'low' });   // 헐값에 납품 = 수행자 → 의뢰인
    else if (lk) add(o.owner, o.worker, 0, { ...row, how: 'link' });
  }
  return { edges: [...E.values()], linked };
}

// 한 시간마다: 받는 사람마다 점수 → risk_cases. 결정이 끝난 사람은 기간 동안 그대로 두고, 새로 많이 받으면 다시 검토 대기
export async function riskScan(env, t = Date.now()) {
  const DB = env.DB, { edges, linked } = await riskEdges(env, t);
  const by = new Map();
  for (const e of edges) { if (!by.has(e.to)) by.set(e.to, []); by.get(e.to).push(e); }
  const ids = [...by.keys()]; if (!ids.length) return 0;
  const info = new Map();
  for (let i = 0; i < ids.length; i += 80) {
    const part = ids.slice(i, i + 80), r = await DB.prepare(`SELECT u.id, u.nick, u.is_admin, c.lv, CASE WHEN json_valid(c.life) THEN json_extract(c.life, '$.hgr[0]') END AS gpm FROM users u LEFT JOIN characters c ON c.user_id = u.id WHERE u.id IN (${part.map(() => '?').join(',')})`).bind(...part).all();
    for (const x of r.results) info.set(x.id, x);
  }
  const old = new Map((await DB.prepare('SELECT uid, status, until, dtot, dlk FROM risk_cases').all()).results.map(r => [r.uid, r]));
  const st = [];
  for (const [uid, list] of by) {
    const u = info.get(uid); if (!u || u.is_admin || /^(zz|테스트$|클로드AI$)/.test(u.nick || '')) continue;
    const total = list.reduce((s, e) => s + e.g, 0), hourly = Math.max(1e5, (+u.gpm || 0) * 60), hours = total / hourly;
    const lk = list.filter(e => linked(e.from, e.to)), givers = list.length;
    if (!(total >= RISK.minCase && hours >= RISK.minHours) && !lk.length) continue;   // 같은 IP 상대와 거래가 하나라도 있으면 늘 쌓음
    const lkN = lk.reduce((s, e) => s + e.n, 0), score = Math.round((hours * (lk.length ? RISK.linkMul : 1) + (givers >= 2 ? givers : 0) + lkN * .5) * 10) / 10;
    const moved = list.reduce((s, e) => s + e.m, 0);
    const data = JSON.stringify({ lkN, total, moved, hours: Math.round(hours * 10) / 10, hourly: Math.round(hourly), givers, linked: lk.map(e => e.from),
      in: list.sort((a, b) => b.m - a.m || b.g - a.g).slice(0, 12).map(e => ({ from: e.from, g: Math.round(e.g), m: Math.round(e.m), n: e.n, link: 1, rows: e.rows.slice(0, 10) })) });
    const o = old.get(uid);
    let status = 'open';   // 결정한 사람은 그대로, 결정 뒤에 새로 많이 받았으면 다시 검토 대기
    if (o && o.status !== 'open') status = total > (o.dtot || 0) * RISK.reopen + RISK.minGap || lkN > (o.dlk || 0) ? 'open' : o.status;   // 같은 IP 거래가 새로 생겨도 다시 검토 대기
    st.push(DB.prepare(`INSERT INTO risk_cases (uid, score, total, lk, data, at, status) VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(uid) DO UPDATE SET score = excluded.score, total = excluded.total, lk = excluded.lk, data = excluded.data, at = excluded.at, status = excluded.status`).bind(uid, score, Math.round(total), lkN, data, t, status));
  }
  st.push(DB.prepare('DELETE FROM risk_cases WHERE at < ? AND status IN (\'open\', \'ok\')').bind(t - 2 * DAY));   // 30일 창에서 빠져 이틀 넘게 안 잡히면 지움
  for (let i = 0; i < st.length; i += 80) await DB.batch(st.slice(i, i + 80));
  return st.length - 1;
}

// 관리자 목록 (닉네임 붙임)
export async function riskList(env, all) {
  const DB = env.DB, r = (await DB.prepare(`SELECT k.*, u.nick, u.trade_until, u.banned, c.lv, c.gold FROM risk_cases k JOIN users u ON u.id = k.uid LEFT JOIN characters c ON c.user_id = k.uid WHERE k.lk > 0 ${all ? '' : "AND k.status = 'open'"} ORDER BY (k.status = 'open') DESC, k.score DESC LIMIT 60`).all()).results;
  const ids = new Set(); for (const x of r) { x.data = JSON.parse(x.data || '{}'); for (const e of x.data.in || []) ids.add(e.from); }
  const nick = new Map(); const L = [...ids];
  for (let i = 0; i < L.length; i += 80) { const part = L.slice(i, i + 80); for (const u of (await DB.prepare(`SELECT id, nick FROM users WHERE id IN (${part.map(() => '?').join(',')})`).bind(...part).all()).results) nick.set(u.id, u.nick); }
  for (const x of r) for (const e of x.data.in || []) e.nick = nick.get(e.from) || '#' + e.from;
  const log = (await DB.prepare('SELECT l.*, u.nick FROM risk_log l LEFT JOIN users u ON u.id = l.uid ORDER BY l.at DESC LIMIT 40').all()).results;
  return { list: r, log, rule: RISK };
}

// 조치: ok 문제없음(30일 숨김) · warn 경고(그 사람에게 팝업) · claw 회수(받은 몫만큼 골드를 뺌) · tban 거래 정지 N일 · ban 영구 정지 · reopen 다시 검토
export async function riskAct(env, admin, b, t = Date.now()) {
  const DB = env.DB, uid = Number(b.uid), act = String(b.act || ''), note = String(b.note || '').slice(0, 200);
  const k = await DB.prepare('SELECT * FROM risk_cases WHERE uid = ?').bind(uid).first(); if (!k) throw Object.assign(new Error('검토 목록에 없는 사람이에요'), { status: 404 });
  const tx = [], up = (status, until = 0) => tx.push(DB.prepare('UPDATE risk_cases SET status = ?, until = ?, dtot = total, dlk = lk, decided_at = ?, note = ? WHERE uid = ?').bind(status, until, t, note, uid));
  let detail = '';
  if (act === 'ok') { up('ok', t + RISK.okDays * DAY); detail = `문제없음 ${RISK.okDays}일`; }
  else if (act === 'reopen') { up('open'); detail = '다시 검토'; }
  else if (act === 'warn') {
    const msg = String(b.msg || '').trim().slice(0, 200) || '특정 계정에 골드나 아이템을 몰아주는 거래가 확인되었어요. 같은 일이 다시 확인되면 거래 정지 등 제재가 이루어져요.';
    tx.push(DB.prepare("UPDATE characters SET life = json_set(CASE WHEN json_valid(life) THEN life ELSE '{}' END, '$.rwarn', json(?)), ver = ver + 1 WHERE user_id = ?").bind(JSON.stringify({ at: t, msg }), uid));
    up('warn', t + RISK.okDays * DAY); detail = '경고: ' + msg;
  } else if (act === 'claw') {
    const g = Math.floor(+b.gold || 0); if (!(g > 0)) throw Object.assign(new Error('회수할 골드를 적어 주세요'), { status: 400 });
    tx.push(DB.prepare('UPDATE characters SET gold = MAX(0, gold - ?), ver = ver + 1 WHERE user_id = ?').bind(g, uid));
    up('claw', t + RISK.okDays * DAY); detail = `회수 ${g.toLocaleString()}골드`;
  } else if (act === 'tban') {
    const d = Math.max(1, Math.min(365, Math.floor(+b.days || 7)));
    tx.push(DB.prepare('UPDATE users SET trade_until = ? WHERE id = ?').bind(t + d * DAY, uid));
    up('tban', t + d * DAY); detail = `거래 정지 ${d}일`;
  } else if (act === 'untban') { tx.push(DB.prepare('UPDATE users SET trade_until = 0 WHERE id = ?').bind(uid)); detail = '거래 정지 풂'; }
  else if (act === 'ban') {
    tx.push(DB.prepare("UPDATE users SET banned = 1, ban_until = 0, ban_msg = '' WHERE id = ?").bind(uid), DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(uid));
    up('ban', 0); detail = '영구 정지';
  } else throw Object.assign(new Error('없는 조치예요'), { status: 400 });
  tx.push(DB.prepare('INSERT INTO risk_log (at, admin, uid, act, detail) VALUES (?, ?, ?, ?, ?)').bind(t, admin.id, uid, act, (detail + (note ? ' · ' + note : '')).slice(0, 300)));
  await DB.batch(tx);
  return { ok: true, act, detail };
}
