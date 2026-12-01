// 생활 6단계 서버 시험 (따로 띄운 시험 서버): node game-worker/test/life-cook-api.mjs http://127.0.0.1:8791 <사본 sqlite>
// 식재료 손질 (전설 확인 · 도감 그대로) · 카페 요리 대기열 (공방 · 세공소와 따로) · 요리 받기 · 먹기 · 바꾸기 확인 · 다시 먹기(쌓이지 않음) · 경매장 등록
// · 가구 / 장신구 가방 따로 100칸 · 장신구 바꿀 칸 고르기
import { TOKENS } from '../scripts/life-fixtures.mjs';
import { CRAFT } from '../../assets/js/game-craft.js';
import { PREP_FISH, MAT_BY } from '../../assets/js/game-life.js';
import { mkPrice } from '../../assets/js/game-market.js';
const U = process.argv[2] || 'http://127.0.0.1:8791', DBP = process.argv[3], H = { Origin: 'http://localhost:5173', 'Content-Type': 'application/json' };
const call = async (id, p, b) => { const r = await fetch(U + p, { method: b ? 'POST' : 'GET', headers: { ...H, Authorization: 'Bearer ' + TOKENS[id] }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json().catch(() => ({})); j._s = r.status; return j; };
let fail = 0, n = 0; const ok = (c, m) => { n++; console.log((c ? '✅ ' : '❌ ') + m); if (!c) fail++; };
const me = async id => (await call(id, '/api/me')).me.char;
const sql = async fn => { const { DatabaseSync } = await import('node:sqlite'); const db = new DatabaseSync(DBP); try { return fn(db); } finally { db.close(); } };
const rid = () => 'r' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
const U5 = 9005;
await sql(db => { const r = db.prepare('SELECT life FROM characters WHERE user_id = ?').get(U5), L = JSON.parse(r.life);
  L.fbag = [{ k: 1, id: 'f12', len: 50, p: 100, at: 0 }, { k: 2, id: 'f12', len: 50, p: 100, at: 0 }, { k: 3, id: 'f1', len: 3, p: 2, at: 0 }, { k: 4, id: 'f26', len: 300, p: 5000, at: 0 }];
  L.farm = { ...(L.farm || {}), bag: [{ k: 1, id: 'c19', g: 100, p: 70, at: 0 }, { k: 2, id: 'c15', g: 100, p: 50, at: 0 }], seq: 10, sell: {} }; L.fsell = {};
  L.mat = { ...(L.mat || {}), fish_common: 60, vegetable: 60, fruit: 40, grain: 40, fish_rare: 10, sap: 5 }; L.cq = []; L.food = null; L.jw = {}; L.accBuy = {};
  L.cnt = { ...(L.cnt || {}), fc_f12: 2 }; db.prepare('UPDATE characters SET life = ?, gold = ?, lv = 200, ver = ver + 1 WHERE user_id = ?').run(JSON.stringify(L), 1e8, U5); db.exec(`DELETE FROM mk_items WHERE owner = ${U5}`); });
// 1) 손질
const p30 = PREP_FISH.f12, c0 = await me(U5);
ok((await call(U5, '/api/cook/prep', { fish: [3] }))._s === 400 && (await me(U5)).life.fbag.some(x => x.k === 3), '아주 작은 물고기(송사리) 하나만 → 1개도 안 나와서 거절 (가방에 그대로)');   // 2026-11-27 사용자: 소수점 아래 버림 · 1개 이상
ok((await call(U5, '/api/cook/prep', { fish: [4] }))._s === 400, '전설(김치 잉어)은 확인 없이 거절');
const pr = await call(U5, '/api/cook/prep', { fish: [1, 2], crop: [1, 2] }), c1 = pr.me?.char;
ok(pr.got && c1?.life.mat.fish_common === c0.life.mat.fish_common + p30.n * 2 && c1.life.fbag.length === 2 && !c1.life.farm.bag.length, `물고기 2 · 작물 2 손질 → 생선살 +${p30.n * 2} ${JSON.stringify(pr.got)} ${pr.error || ''}`);
ok(c1?.life.cnt.fc_f12 === 2, '손질해도 도감 · 낚은 기록 그대로');
const pl = await call(U5, '/api/cook/prep', { fish: [4], legend: 1 }); ok(pl.got?.fish_rare > 0, `전설은 확인(legend)하면 손질 → 고급 생선살 +${pl.got?.fish_rare}`);   // 2026-11-27 전설 생선살 · 비늘은 뺌 (사용자)
// 2) 요리 주문 · 대기열 따로 · 받기
const o1 = await call(U5, '/api/craft/order', { r: 'make_food_fish_steak', n: 3 }), o2 = await call(U5, '/api/craft/order', { r: 'make_food_deluxe', n: 1 });
ok(o1.order && o2.order, `요리 주문 2개 ${o1.error || ''} ${o2.error || ''}`);
const cap = (await me(U5)).life.cq.length; for (let k = cap; k < 3; k++) await call(U5, '/api/craft/order', { r: 'make_food_fruit_pie', n: 1 });
const full = await call(U5, '/api/craft/order', { r: 'make_food_fruit_pie', n: 1 }); ok(full._s === 400 && /카페|대기열/.test(full.error || ''), `카페 대기열 3칸 다음 거절 (${full.error})`);
await call(U5, '/api/craft/dev/skip', { ms: 600e3 }); const cl = await call(U5, '/api/craft/claim', { bld: 'restaurant' }); const c2 = cl.me?.char;
ok(c2 && c2.life.mat.food_fish_steak >= 3 && c2.life.mat.food_deluxe >= 1 && !c2.life.cq.length, `완성 요리 받기 (스테이크 ${c2?.life.mat.food_fish_steak} · 정식 ${c2?.life.mat.food_deluxe})`);
ok(cl.claimed?.lx?.some(g => g.k === 'cook' && g.got > 0) && (c2?.life.lx?.xp?.cook || 0) > 0, `요리를 받으면 요리 레벨 경험치 (+${cl.claimed?.lx?.find(g => g.k === 'cook')?.got})`);   // 2026-11-27 제작 레벨
// 3) 먹기 · 바꾸기 · 다시 먹기
const fOf = (j, id) => (j.food || []).find(f => f.id === id);   // 2026-11-26 요리 3칸 (life.food = 목록)
const u1 = await call(U5, '/api/food/use', { id: 'food_fish_steak' }); ok(fOf(u1, 'food_fish_steak') && fOf(u1, 'food_fish_steak').until - fOf(u1, 'food_fish_steak').at === 30 * 60e3, '스테이크 먹기 → 30분');
const u2 = await call(U5, '/api/food/use', { id: 'food_deluxe' }); ok(u2._s === 200 && u2.food.length === 2, '다른 요리는 빈 칸에 같이 (3칸까지)');
const u3 = u2; ok(fOf(u3, 'food_deluxe') && u3.me.char.life.mat.food_deluxe === c2.life.mat.food_deluxe - 1, '먹으면 요리 하나 줄어듦');
const st = (await me(U5)).life.mat.food_fish_steak, u4 = await call(U5, '/api/food/use', { id: 'food_fish_steak' }), u5 = await call(U5, '/api/food/use', { id: 'food_fish_steak' });
ok(fOf(u5, 'food_fish_steak') && fOf(u5, 'food_fish_steak').until - fOf(u5, 'food_fish_steak').at === 30 * 60e3 && u5.food.length === 2 && u5.me.char.life.mat.food_fish_steak === st - 2, '같은 요리 다시 먹기 = 30분으로 다시 (쌓이지 않음, 칸 그대로)');
ok((await call(U5, '/api/food/use', { id: 'food_seafood' }))._s === 400, '없는 요리는 거절');
// 4) 경매장 등록 (스택)
await sql(db => { const r = db.prepare('SELECT life FROM characters WHERE user_id = 9003').get(), L = JSON.parse(r.life || '{}'); L.mat = { ...(L.mat || {}), food_deluxe: 3 }; db.prepare('UPDATE characters SET life = ?, ver = ver + 1 WHERE user_id = 9003').run(JSON.stringify(L)); });   /* 9005는 앞 시험에서 등록 칸이 꽉 참 → 9003으로 */
  const ls = await call(9003, '/api/market/list', { rid: rid(), kind: 'stack', item: 'food_deluxe', qty: 2, margin: 100, want: mkPrice(MAT_BY.food_deluxe.v * 2, 100) });
ok(ls._s === 200 || ls.listing || ls.listed, `요리 경매장 등록 (마진 상한 100%) ${ls.error || ''}`);
// 5) 가방 따로: 장신구 100칸이 꽉 차도 가구는 가방으로
await sql(db => { const s = db.prepare("INSERT INTO mk_items (uuid, owner, state, tpl, data, at) VALUES (?, ?, ?, ?, ?, 0)"); for (let i = 0; i < CRAFT.bag; i++) s.run('cka' + i, U5, 'bag', 'ring_copper', '{"q":"normal","o":[]}');
  s.run('ckst', U5, 'stored', 'ring_ruby', '{"q":"normal","o":[]}'); s.run('ckfu', U5, 'stored', 'furn_chair', '{"q":"normal"}'); });
ok((await call(U5, '/api/acc/take', { uuid: 'ckst' }))._s === 400, '장신구 가방 100칸 꽉 참 → 장신구 꺼내기 거절');
ok((await call(U5, '/api/acc/take', { uuid: 'ckfu' })).taken, '가구 가방은 따로라 가구는 꺼내짐');
ok(await sql(db => db.prepare(`SELECT COUNT(*) n FROM mk_items WHERE owner = ${U5}`).get().n) === CRAFT.bag + 2, '나누는 동안 아이템이 지워지지 않음');
// 6) 장신구 바꿀 칸 고르기 (반지 2칸 꽉 참 → 두 번째와 바꿈)
await call(U5, '/api/acc/equip', { uuid: 'cka0' }); await call(U5, '/api/acc/equip', { uuid: 'cka1' });
const sw = await call(U5, '/api/acc/equip', { uuid: 'cka2', swap: 'cka1' }), R = sw.me?.char?.life?.jw?.ring || [];
ok(R.includes('cka0') && R.includes('cka2') && !R.includes('cka1'), `고른 칸(두 번째)과 바꿈 ${JSON.stringify(R)} ${sw.error || ''}`);
// 7) 2026-11-25 7단계 특수 미끼 · 특수 비료: 만들기 · 켜기 · 낚시 한 번 / 심기 한 칸마다 1번 · 효과 없으면 안 씀 · 바꾸기 확인 · 경매장
{ const { waterIn, seaAt } = await import('../../assets/js/game-map.js'), { LURES } = await import('../../assets/js/game-rules.js');
  let W = null; for (let y = 0; y < 72 && !W; y++) for (let x = 0; x < 80 && !W; x++) if (waterIn(x, y) && !seaAt(x, y)) W = [x, y];
  const setL = f => sql(db => { const r = db.prepare('SELECT life FROM characters WHERE user_id = ?').get(U5), L = JSON.parse(r.life); f(L); db.prepare('UPDATE characters SET life = ?, ver = ver + 1 WHERE user_id = ?').run(JSON.stringify(L), U5); });
  await setL(L => { L.mat = { ...(L.mat || {}), fish_common: 40, grain: 50, sap: 5, vegetable: 40, fiber: 3 }; L.cq = []; L.lure = {}; L.fish = { ...(L.fish || {}), rod: 5, bait: 3 }; L.farm.fert = 3; L.farm.hoe = 0; L.farm.plots = Array(9).fill(null); L.fbag = []; L.fsell = {}; delete L.fcast; L.fcAt = 0; });
  const ob = await call(U5, '/api/craft/order', { r: 'make_lure_bait', n: 1 }), of = await call(U5, '/api/craft/order', { r: 'make_lure_fert', n: 1 });
  ok(ob.order && of.order, `특수 미끼 · 특수 비료 주문 ${ob.error || ''} ${of.error || ''}`);
  await call(U5, '/api/craft/dev/skip', { ms: 600e3 }); const cl7 = await call(U5, '/api/craft/claim', { bld: 'restaurant' }), m7 = cl7.me?.char?.life?.mat || {};
  ok(m7.lure_bait === 1 && m7.lure_fert === 1, `완성품 받기 (미끼 ${m7.lure_bait} · 비료 ${m7.lure_fert})`);
  const LL = (l, id) => (l.lure?.open?.[id] || 0) + Math.floor(l.mat?.[id] || 0) * LURES[id].uses;   // 2026-11-30 체크박스: 남은 횟수 = 뜯은 것 + 가진 개수 × uses
  const ub = await call(U5, '/api/lure/use', { id: 'lure_bait', on: 1 }); ok(ub.lure?.bait === 'lure_bait' && ub.on?.left === LURES.lure_bait.uses && ub.me.char.life.mat.lure_bait === 1, `특수 미끼 체크 → ${ub.on?.left}번 (아직 안 뜯음) ${ub.error || ''}`);
  const fishOne = async () => { const h = await call(U5, '/api/fish/hand', { w: W, lf5: 1 }); if (!h.wait) return h; await new Promise(r => setTimeout(r, h.wait + 650)); const r = await call(U5, '/api/fish/reel', { lf5: 1 }); await new Promise(r2 => setTimeout(r2, 700)); return r; };
  const f1 = await fishOne(), l1 = (await me(U5)).life, left1 = LL(l1, 'lure_bait'); ok(f1.caught !== undefined && left1 === LURES.lure_bait.uses - 1 && f1.lure?.left === left1 && l1.mat.lure_bait === 0, `낚시 한 번 (${f1.caught ? '낚음' : '놓침'}) → 하나 뜯어 ${left1}번 남음 ${f1.error || ''}`);
  const f2 = await fishOne(), left2 = LL((await me(U5)).life, 'lure_bait'); ok(left2 === left1 - 1, `두 번째 낚시 (${f2.caught ? '낚음' : '놓침'}) → ${left2}번 ${f2.error || ''}`);
  await setL(L => { L.fish.bait = 9; delete L.fcast; L.fcAt = 0; });
  const f3 = await fishOne(), c3 = await me(U5); ok(LL(c3.life, 'lure_bait') === left2 && !f3.lure && (c3.life.cnt.lu_lure_bait || 0) === 2, `미끼 Lv10이면 낚아도 안 씀 ${f3.error || ''}`);
  const off = await call(U5, '/api/lure/use', { id: 'lure_bait', on: 0 }); ok(off.lure?.bait === '' && off.lure?.open?.lure_bait === left2, '끄면 체크만 풀리고 뜯은 횟수는 남음');
  ok((await call(U5, '/api/lure/use', { id: 'lure_bait', on: 1 }))._s === 400, '미끼 Lv10에 기본 특수 미끼는 켜지 않음');
  await setL(L => { L.mat.lure_bait_gold = 1; });
  const ug = await call(U5, '/api/lure/use', { id: 'lure_bait_gold', on: 1 }); ok(ug.lure?.bait === 'lure_bait_gold' && ug.on?.left === LURES.lure_bait_gold.uses, '반짝 특수 미끼 체크 (확인 창 없이)');
  const f4 = await fishOne(), left4 = LL((await me(U5)).life, 'lure_bait_gold'); ok(left4 === LURES.lure_bait_gold.uses - 1, `최고 단계에서도 반짝 특수 미끼는 씀 → ${left4}번 ${f4.error || ''}`);
  const uf = await call(U5, '/api/lure/use', { id: 'lure_fert', on: 1 }); ok(uf.lure?.fert === 'lure_fert' && uf.lure?.bait === 'lure_bait_gold', '특수 비료 체크 (미끼 칸과 따로)');
  const p1 = await call(U5, '/api/farm/plant', { i: 0 }), p2 = await call(U5, '/api/farm/plant', { i: 1 });
  ok(p1.lure?.left === LURES.lure_fert.uses - 1 && p2.lure?.left === LURES.lure_fert.uses - 2, `심을 때마다 1번 (${p1.lure?.left} → ${p2.lure?.left}) ${p1.error || ''}`);
  const pa = await call(U5, '/api/farm/plant', { all: 1 }), cpa = await me(U5); ok(pa.planted === 4 && LL(cpa.life, 'lure_fert') === LURES.lure_fert.uses - 6, `빈 칸 모두 심기 (${pa.planted}칸) → 칸 수만큼`);
  await setL(L => { L.farm.fert = 9; L.farm.plots = Array(9).fill(null); });
  const p9 = await call(U5, '/api/farm/plant', { i: 0 }), c9 = await me(U5); ok(p9.planted === 1 && !p9.lure && LL(c9.life, 'lure_fert') === LURES.lure_fert.uses - 6, '비료 Lv10이면 심어도 안 씀');
  { await setL(L => { L.mat.food_fish_stew = 2; L.food = [{ id: 'food_fish_stew', until: Date.now() - 1000, at: Date.now() - 31 * 60e3 }]; L.fauto = 0; });
    const a0 = await me(U5); ok(!(a0.life.mat.food_fish_stew < 2), '자동으로 다시 먹기 기본은 꺼짐 (안 먹음)');
    const fo = await call(U5, '/api/food/auto', { on: 1 }); ok(fo.fauto === 1, `자동으로 다시 먹기 켜기 ${fo.error || ''} ${fo._s || ''}`);
    const a1 = (await me(U5)).life; ok(a1.mat.food_fish_stew === 1 && (Array.isArray(a1.food) ? a1.food : [a1.food]).some(x => x?.id === 'food_fish_stew' && x.until > Date.now()), `켜 두면 끝난 요리를 하나 더 먹음 (남음 ${a1.mat.food_fish_stew})`);
    await call(U5, '/api/food/auto', { on: 0 }); }
  await sql(db => { const r = db.prepare('SELECT life FROM characters WHERE user_id = 9006').get(), L = JSON.parse(r.life || '{}'); L.mat = { ...(L.mat || {}), lure_fert: 2 }; db.prepare('UPDATE characters SET life = ?, ver = ver + 1 WHERE user_id = 9006').run(JSON.stringify(L)); });
  const lm = await call(9006, '/api/market/list', { rid: rid(), kind: 'stack', item: 'lure_fert', qty: 1, margin: 0, want: mkPrice(MAT_BY.lure_fert.v, 0) });
  ok(lm._s === 200 || lm.listing || lm.listed, `특수 비료 경매장 등록 (값 ${MAT_BY.lure_fert.v} = 원가) ${lm.error || ''}`); }
console.log(fail ? `❌ 요리 시험 ${n - fail}/${n}` : `✅ 요리 시험 ${n}/${n}`); process.exit(fail ? 1 : 0);
