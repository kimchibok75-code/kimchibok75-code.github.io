// 2026-11-28 🪞 거울 마녀 레이드 시험 (이 컴퓨터 테스트 서버 전용, 서버 쪽 판정만 확인)
//   준비: node scripts/heist-bots.mjs make 8 (테스트 서버 꺼진 채) + 목격봇1을 관리자로 → 테스트 서버 켜기
//   실행: node scripts/mirror-bots.mjs [인원=6] [오답 섞기 0/1=1] [로그 파일]
//   봇: 보스 · 감옥 · 궁극기 거울을 때리고, 일그러진 자아 때는 처음 몇 초 오답 분신을 때렸다가(회복 확인) 차례로 다른 분신으로 옮김 (정답은 모름)
const API = 'http://localhost:8787', O = { origin: 'http://localhost:5173' }, N = +process.argv[2] || 6, WRONG = process.argv[3] !== '0';
const tk = i => 'zzheisttoken-' + String(i).padStart(8, '0');
const call = async (i, p, b) => { const r = await fetch(API + p, { method: b ? 'POST' : 'GET', headers: { ...O, Authorization: 'Bearer ' + tk(i), 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || r.status); return j; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const op = await call(1, '/api/admin/raid', { boss: 'mirror' }); log('레이드 열기', op.start);
for (let i = 1; i <= N; i++) { const j = await call(i, '/api/raid/join', { start: op.start }); if (i === 1) log('참여', JSON.stringify(j.raid || j).slice(0, 120)); }
await call(1, '/api/admin/raid-now', {}); log('3초 뒤 시작');
const S = { ev: null, evs: [], res: [], heal: 0, ph: [], hp: 0, max: 0, ends: 0, mt: {} };
const bots = [];
for (let i = 1; i <= N; i++) {
  const ws = new WebSocket(API.replace('http', 'ws') + '/raid-ws', { headers: O }); const B = { i, ws, uid: 9000 + i, x: (6 + i * 2.3) * 32, y: 15 * 32, cl: 0, clT: 0, dead: 0 };
  ws.onopen = () => ws.send(JSON.stringify({ t: 'auth', token: tk(i) }));
  ws.onmessage = e => { const m = JSON.parse(e.data); if (i !== 1) return;
    if (m.t === 'mwh') S.heal += m.h.reduce((a, h) => a + h[1], 0);
    if (m.t === 'mwr') { S.res.push(`${m.k}:${m.cancel ? 'cancel' : m.ok ? 'ok' : 'fail'}`); log('결과', m.k, m.cancel ? '취소' : m.ok ? '성공' : '실패', m.tg ? 'tg=' + m.tg : ''); }
    if (m.t === 'mwph') { S.ph.push(m.ph); log('페이즈', m.ph); }
    if (m.mw) { S.hp = m.hp; S.max = m.max; S.mw = m.mw; const ev = m.mw.ev; if (ev && ev.id !== S.ev?.id) { S.evs.push(ev.k); log('패턴', ev.k, ev.k === 'self' ? `대상 ${ev.tn}` : ev.k === 'jail' ? `갇힘 ${ev.tg}` : '', `hp ${(m.hp / m.max * 100).toFixed(1)}%`); } S.ev = ev; }
    if (m.t === 'end') { S.ends = 1; log('끝', m.fail ? '실패' : '처치', 'hp', m.hp); } };
  bots.push(B);
}
await sleep(4500);
const t0 = Date.now();
while (!S.ends && Date.now() - t0 < 330e3) {
  const ev = S.ev, E = S.mw?.e || [];
  for (const B of bots) {
    if (B.ws.readyState !== 1) continue;
    B.x = Math.max(60, Math.min(27 * 32, B.x + (Math.random() - .5) * 90)); B.y = Math.max(11 * 32, Math.min(20 * 32, B.y + (Math.random() - .5) * 60));
    const jailed = E.some(e => e[1] === 'p' && e[5] === B.uid), s = {};
    let d = 220000 + Math.random() * 60000;   // 봇 초당 피해 비슷하게 (서버가 한도로 자름)
    if (ev?.k === 'self') { const ids = S.mw.cl || []; if (Date.now() - B.clT > 3500) { B.cl = (B.cl + 1) % 3; B.clT = Date.now(); } const id = WRONG ? 'c' + ((B.cl + B.i) % 3) : 'c' + B.cl; if (ids.includes(id)) s[id] = d; d = 0; }
    else { const tg = E.filter(e => e[1] === 'u' || (e[1] === 'p' && e[5] !== B.uid)); if (tg.length) { s[tg[B.i % tg.length][0]] = d * .8; d *= .2; } }
    B.ws.send(JSON.stringify({ t: 'p', x: Math.round(B.x), y: Math.round(B.y), d: jailed ? 0 : Math.round(d), dead: 0, r: 0, ...(Object.keys(s).length && !jailed ? { s } : {}) }));
  }
  await sleep(1000);
}
log('요약: 패턴', S.evs.join(','), '| 결과', S.res.join(','), '| 페이즈', S.ph.join(','), '| 오답 회복 합', S.heal, '| 끝', S.ends ? 'yes' : 'no');
const cnt = {}; for (const k of S.evs) cnt[k] = (cnt[k] || 0) + 1; log('패턴별 횟수', JSON.stringify(cnt));
let rep = 0; for (let i = 1; i < S.evs.length; i++) if (S.evs[i] === S.evs[i - 1]) rep++; log('같은 패턴 연속', rep);
for (const B of bots) try { B.ws.close(); } catch {}
process.exit(0);
