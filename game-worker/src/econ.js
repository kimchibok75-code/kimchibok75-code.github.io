// 📊 생활 경제 지표 (2026-11-27 사용자: 과잉 공급 · 수요 검토용). 3시간마다 (한국 0 · 3 · 6 · … 시) 전체 자료를 한 줄로 모아 life_econ 표에 저장, 90일 보관
//   한 줄 = 그 순간의 '누적 · 보유' 값. 두 줄의 차이로 그 3시간 동안 얼마나 얻고 · 만들고 · 썼는지 계산 (관리자 화면 📊 경제 탭)
//   - held: 지금 모두가 가진 수 (재료 가방 life.mat + 목재 · 석재 life.res + 전설 요리 life.ldi + 물고기 · 작물 가방 등급별)
//   - got:  누적 얻은 수 (life.cnt.mt_<재료> = matAdd로 들어온 모든 것: 채집 · 손질 · 제작 완성 · 경매장 구매 등) + 직접 벤 목재 · 캔 석재(cnt.wood · stone)
//   - made: 누적 만든 수 (제작법마다 life.cnt.cf_<제작법> = 받은 완성품 수, 2026-11-27부터 셈) · eat: 요리를 먹은 수 (fu_<요리>)
//   - act:  낚은 · 수확한 · 손질한 · 판 횟수 등 (cnt)
//   - items: 장신구 · 가구 실물 (mk_items) 종류 · 상태별 수
//   - mk: 이 3시간 동안 경매장 원장 (mk_ledger) 종류 · 물건별 수량 · 골드 / list: 지금 열린 매물 (mk_listing) 물건별 수량 · 가장 싼 값
//   테스트 · zz 계정은 뺌
import { FISH_BY, CROP_BY } from '../../assets/js/game-rules.js';
export const ECON = { every: 3 * 3600e3, keep: 90 * 864e5 };
const ACT = ['fish', 'cast', 'crops', 'trees', 'rocks', 'wood', 'stone', 'prepF', 'prepC', 'fishSold', 'cropSold', 'crP', 'crF', 'crA', 'foodUse', 'lureUse', 'ldCook', 'ldEat', 'ldMeh', 'crD', 'requal'];
const ensure = DB => DB.prepare('CREATE TABLE IF NOT EXISTS life_econ (at INTEGER PRIMARY KEY, data TEXT NOT NULL)').run();   // migration 0031과 같음 (테스트 서버 DB에 아직 없어도 동작)
export async function lifeEcon(env, t, testNick) {
  await ensure(env.DB); const DB = env.DB, slot = Math.floor(t / ECON.every) * ECON.every;
  const rows = (await DB.prepare("SELECT c.gold, c.life FROM characters c JOIN users u ON u.id = c.user_id WHERE u.nick <> ? AND u.nick NOT LIKE 'zz%'").bind(testNick).all()).results;
  const held = {}, got = {}, made = {}, eat = {}, act = {}, add = (o, k, v) => { if (v > 0) o[k] = Math.round(((o[k] || 0) + v) * 100) / 100; };
  let gold = 0, n = 0;
  for (const r of rows) {
    let L; try { L = JSON.parse(r.life || '{}'); } catch { continue; } n++; gold += r.gold || 0;
    for (const [k, v] of Object.entries(L.mat || {})) add(held, k, +v || 0);
    for (const k of ['wood', 'stone']) add(held, k, +L.res?.[k] || 0);
    for (const x of Array.isArray(L.ldi) ? L.ldi : []) add(held, 'ldish', 1);   // 2026-11-30 전설 요리 v2 (조합 190가지라 한 칸으로)
    for (const f of L.fbag || []) add(held, 'fishbag_' + (FISH_BY[f.id]?.grade || '?'), 1);
    for (const f of L.farm?.bag || []) add(held, 'cropbag_' + (CROP_BY[f.id]?.grade || '?'), 1);
    const C = L.cnt || {};
    for (const [k, v] of Object.entries(C)) { if (typeof v !== 'number') continue;
      if (k.startsWith('mt_')) add(got, k.slice(3), v); else if (k.startsWith('cf_')) add(made, k.slice(3), v); else if (k.startsWith('fu_')) add(eat, k.slice(3), v); else if (k.startsWith('ld_')) add(eat, k, v); }
    for (const k of ACT) add(act, k, +C[k] || 0);
    add(got, 'wood', +C.wood || 0); add(got, 'stone', +C.stone || 0);
  }
  const items = {}; for (const r of (await DB.prepare('SELECT tpl, state, COUNT(*) n FROM mk_items GROUP BY tpl, state').all().catch(() => ({ results: [] }))).results) (items[r.tpl] ||= {})[r.state] = r.n;
  const mk = {}; for (const r of (await DB.prepare('SELECT kind, item, SUM(qty) q, SUM(gold) g, COUNT(*) c FROM mk_ledger WHERE at >= ? AND at < ? GROUP BY kind, item').bind(slot - ECON.every, slot).all().catch(() => ({ results: [] }))).results) (mk[r.kind] ||= {})[r.item || '-'] = [r.q || 0, r.g || 0, r.c || 0];
  const list = {}; for (const r of (await DB.prepare("SELECT item, SUM(qty) q, MIN(price) p, COUNT(*) c FROM mk_listing WHERE status = 'open' GROUP BY item").all().catch(() => ({ results: [] }))).results) list[r.item] = [r.q || 0, r.p || 0, r.c || 0];
  const data = { n, gold, held, got, made, eat, act, items, mk, list };
  await DB.batch([DB.prepare('INSERT OR REPLACE INTO life_econ (at, data) VALUES (?, ?)').bind(slot, JSON.stringify(data)), DB.prepare('DELETE FROM life_econ WHERE at < ?').bind(t - ECON.keep)]);
  return { at: slot, n };
}
export const econDue = t => { const d = new Date(t); return d.getUTCMinutes() < 5 && d.getUTCHours() % 3 === 0; };   // 한국 시간도 3의 배수 시 (UTC +9)
export async function econList(env, lim) {
  await ensure(env.DB);
  return (await env.DB.prepare('SELECT at, data FROM life_econ ORDER BY at DESC LIMIT ?').bind(Math.max(2, Math.min(240, lim | 0 || 16))).all()).results.map(r => ({ at: r.at, ...JSON.parse(r.data) }));
}

// 🍳 2026-12-01 사용자: 생활 콘텐츠에서 사람들이 무엇을 많이 만드는지 (관리자 화면 🍳 제작 탭). 부를 때 바로 모음 (저장 안 함)
//   made: 제작법마다 [누적 만든 수, 만든 사람 수, 가장 많이 만든 사람 닉, 그 수] (cnt.cf_<제작법>, 2026-11-27부터 셈) · eat: 요리마다 [먹은 수, 먹은 사람 수] (fu_<요리>)
//   day: 최근 24시간 만든 수 (3시간마다 모은 life_econ 두 줄의 차이, 없으면 빈칸) · 테스트 · zz 계정은 뺌
export async function craftStat(env, testNick) {
  const DB = env.DB, rows = (await DB.prepare("SELECT u.nick, c.life FROM characters c JOIN users u ON u.id = c.user_id WHERE u.nick <> ? AND u.nick NOT LIKE 'zz%'").bind(testNick).all()).results;
  const made = {}, eat = {}; let n = 0, makers = 0;
  for (const r of rows) {
    let C; try { C = JSON.parse(r.life || '{}').cnt || {}; } catch { continue; } n++; let any = 0;
    for (const [k, v] of Object.entries(C)) { if (typeof v !== 'number' || !(v > 0)) continue;
      if (k.startsWith('cf_')) { const id = k.slice(3), m = made[id] ||= [0, 0, '', 0]; m[0] += v; m[1]++; if (v > m[3]) { m[2] = r.nick; m[3] = v; } any = 1; }
      else if (k.startsWith('fu_')) { const e = eat[k.slice(3)] ||= [0, 0]; e[0] += v; e[1]++; } }
    makers += any;
  }
  await ensure(DB); const L = (await DB.prepare('SELECT at, data FROM life_econ WHERE at >= ? ORDER BY at DESC').bind(Date.now() - 27 * 3600e3).all()).results;
  let day = null, dayH = 0; if (L.length >= 2) { const A = JSON.parse(L[0].data), B = JSON.parse(L[L.length - 1].data); dayH = Math.round((L[0].at - L[L.length - 1].at) / 3600e3); day = {}; for (const [k, v] of Object.entries(A.made || {})) { const d = v - (B.made?.[k] || 0); if (d > 0) day[k] = Math.round(d * 100) / 100; } }
  return { n, makers, made, eat, day, dayH, at: Date.now() };
}
