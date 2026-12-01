// 생활 레벨 서버 시험 (따로 띄운 wrangler dev에 실제 요청): node game-worker/test/life-api.mjs http://127.0.0.1:8791
// 미리: scripts/life-fixtures.mjs로 시험 캐릭터를 넣은 DB 사본으로 서버를 켤 것 (zz고렙 텃밭은 다 자란 상태로)
import { TOKENS } from '../scripts/life-fixtures.mjs';
import { NODES } from '../../assets/js/game-map.js';
import { T } from '../../assets/js/game-rules.js';
const U = process.argv[2] || 'http://127.0.0.1:8791', H = { Origin: 'http://localhost:5173', 'Content-Type': 'application/json' };
const call = async (id, p, b) => { const r = await fetch(U + p, { method: b ? 'POST' : 'GET', headers: { ...H, Authorization: 'Bearer ' + TOKENS[id] }, body: b ? JSON.stringify(b) : undefined }); return r.json(); };
let fail = 0, n = 0; const ok = (c, m) => { n++; console.log((c ? '✅ ' : '❌ ') + m); if (!c) fail++; };
const lx = me => me?.me?.char?.life?.lx;
const sleep = ms => new Promise(r => setTimeout(r, ms));

// 1) 처음 접속 = 소급 (모든 시험 캐릭터)
const first = {};
for (const id of Object.keys(TOKENS)) {
  const m = await call(id, '/api/me'); first[id] = m;
  const x = lx(m); ok(x?.m?.v >= 1, `${id} 소급 기록 v${x?.m?.v} ${x ? JSON.stringify(x.xp) : m.error}`);
}
const m2 = await call(9002, '/api/me'); ok(JSON.stringify(lx(m2).xp) === JSON.stringify(lx(first[9002]).xp), '다시 접속해도 소급 안 늘어남');
ok(lx(first[9002]).m.src.fish[0] === 'fishing.count', 'zz고렙 낚시 소급 = fishing.count ' + JSON.stringify(lx(first[9002]).m.src.fish));
ok(Object.values(lx(first[9001]).xp).every(v => v === 0), 'zz새내기 = 모두 0');

// 2) 채집: 전투 경험치 그대로, 벌목/채광 경험치
const c0 = first[9002].me.char, exp0 = c0.exp, lv0 = c0.lv;
const busy = new Set(Object.keys(c0.life.nodes || {}).filter(k => c0.life.nodes[k] > Date.now()).map(Number));
for (const kind of ['tree', 'rock']) {
  const nd = NODES.find(q => q.k === kind && !q.off && !busy.has(q.i));
  const r = await call(9002, '/api/gather', { node: nd.i, x: (nd.x + .5) * T, y: (nd.y + .5) * T });
  const k = kind === 'tree' ? 'wood' : 'mine';
  ok(r.lx?.k === k && r.lx.got >= (kind === 'tree' ? 2 : 3) && !r.lexp, `${kind} → ${k} +${r.lx?.got} (전투 lexp ${r.lexp}) ${r.error || ''}`);
  ok(r.me.char.exp === exp0 && r.me.char.lv === lv0, `${kind} 뒤 전투 경험치 그대로 (${r.me.char.exp})`);
  await sleep(1300);
}
// 3) 수확 (zz고렙 텃밭은 다 자람)
const plots = (await call(9002, '/api/me')).me.char.life.farm.plots, gi = plots.findIndex(p => p && p.r < Date.now());
const h = await call(9002, '/api/farm/harvest', { i: gi });
ok(h.lx?.k === 'farm' && h.lx.got >= 8 && !h.lexp, `수확 → 농사 +${h.lx?.got} ${h.error || ''}`);
// 4) 낚시 (던지기 → 기다림 → 당기기)
let fished = false;
for (let i = 0; i < 6 && !fished; i++) {
  const c = await call(9002, '/api/fish/hand', { w: [8, 20], p: [8.5 * T, 20.5 * T] }); if (c.error) { ok(false, '던지기 ' + c.error); break; }
  await sleep(c.wait + 200); const r = await call(9002, '/api/fish/reel', {});
  if (r.caught) { fished = true; ok(r.lx?.k === 'fish' && r.lx.got >= 5 && !r.lexp && r.me.char.exp === exp0, `낚시 성공 → 낚시 +${r.lx?.got}, 전투 경험치 그대로`); }
  else { ok(!r.lx, '놓치면 경험치 없음'); await sleep(3100); }
}
// 4-2) 2단계: 채집 응답에 노드 종류 · 추가 재료, 도끼 올리기, 생활 도구 스킨 사기 · 쓰기 · 벗기
{ const me0 = (await call(9002, '/api/me')).me.char, nd = NODES.find(q => q.k === 'tree' && !q.off && !(me0.life.nodes?.[q.i] > Date.now()) && q.i !== 0);
  const g = await call(9002, '/api/gather', { node: nd.i, x: (nd.x + .5) * T, y: (nd.y + .5) * T }); ok(g.rare && typeof g.rare.kind === 'string', `채집 → 노드 종류 ${g.rare?.kind} · 추가 재료 ${g.rare?.extra || '없음'} ${g.error || ''}`);
  ok(g.me.char.life.ncy?.[nd.i] >= 1, '그 노드 캔 횟수 +1 (다음 회차)');
  const t0 = g.me.char.life.tool?.axe || 0, up = await call(9002, '/api/tool/up', { k: 'axe' }); ok(up.tool?.tier === t0 + 2 || /모자라요/.test(up.error || ''), `도끼 올리기 → ${up.tool ? up.tool.tier + '단계' : up.error}`);
  const bad = await call(9001, '/api/tool/up', { k: 'axe' }); ok(/레벨/.test(bad.error || ''), `Lv0 새내기는 못 올림: ${bad.error}`);
  const H = g.me.char.hats, free = ['axe', 'pick', 'hoe', 'chair', 'rod', 'bobber'].filter(p => !H.includes('lsk:' + p + ':moon'));
  if (free.length < 2) ok(true, '(달빛 여신을 이미 거의 다 가진 캐릭터라 사기 시험 건너뜀)'); else {
  const pa = free[0], pb = free[1], b1 = await call(9002, '/api/lskin/buy', { part: pa, id: 'moon' }); ok(b1.lskin?.part === pa && b1.me.char.hats.includes('lsk:' + pa + ':moon') && b1.me.char.life.lsk[pa] === 'moon', `(테스트 서버) 달빛 여신 ${pa} 받기 ${b1.error || ''}`);
  const b2 = await call(9002, '/api/lskin/buy', { part: pa, id: 'moon' }); ok(/이미/.test(b2.error || ''), '같은 스킨 두 번 못 받음');
  const w0 = await call(9002, '/api/lskin/wear', { part: pa, id: '' }); ok(!w0.me.char.life.lsk[pa], '벗기');
  const w1 = await call(9002, '/api/lskin/wear', { part: pb, id: 'moon' }); ok(/가지고 있지 않은/.test(w1.error || ''), '없는 부위는 못 씀'); }
  const x = await call(9002, '/api/lskin/buy', { part: 'sword', id: 'moon' }); ok(/없는 스킨/.test(x.error || ''), '없는 부위 거절'); }
// 5) 생활 랭킹 (zz 계정은 랭킹에서 빠지므로 목록 형식 · 내 순위만 확인)
const rk = await call(9002, '/api/rank?k=life'); ok(Array.isArray(rk.list) && rk.k === 'life' && rk.me, '생활 랭킹 응답 ' + (rk.error || `목록 ${rk.list.length}명`));
const sum = (await call(9002, '/api/me')).me.char.life.lx; ok(sum.s > 0 && sum.t > 0, `레벨 합계 s=${sum.s} · 경험치 합계 t=${sum.t}`);
console.log(`${fail ? '❌' : '✅'} 서버 시험 ${n - fail}/${n}`); process.exit(fail ? 1 : 0);
