// 2026-11-26 💰 도둑 사건 시험용 가상 캐릭터 (이 컴퓨터 테스트 서버 전용)
//   만들기:  node scripts/heist-bots.mjs make 12      ← 테스트 서버가 꺼져 있을 때. zzh1~zzh12 (id 9001~), 겉모습은 세트마다 다르게
//   대기:    node scripts/heist-bots.mjs run 6       ← 테스트 서버가 켜져 있을 때. 사건이 열리면 봇 6명이 목격 → 체포되면 감옥 구경
//            (숫자를 4 이하로 하면 도주 성공 시험)
import { createHash } from 'node:crypto';
const [, , cmd = 'run', nArg] = process.argv;
const tk = i => 'zzheisttoken-' + String(i).padStart(8, '0'), ID = i => 9000 + i;
const SETS = ['rdragon', 'ogre', 'lich', 'fishking', 'farmking', 'huntking', 'magic', 'cyber', 'wind', 'cheetah', 'mecha', 'winter', 'bingom', 'maid', 'lumberking', 'mineking'];
const HAIRS = ['short', 'side', 'bowl', 'spiky', 'long', 'tied', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'h7', 'h8'];
const HC = ['#3a2a20', '#1d1d1d', '#a0522d', '#d4a017', '#c0392b', '#7f8c8d', '#2e86c1', '#27ae60'];
const FACES = ['#ffe0c2', '#f5c9a0', '#e0a77a', '#c98d5e', '#8d5a3b'];

if (cmd === 'make') {
  const { DatabaseSync } = await import('node:sqlite'); const { localDbPath } = await import('./local-sql.mjs');
  const n = Math.min(30, Math.max(1, +nArg || 12)), db = new DatabaseSync(localDbPath());
  const h = s => createHash('sha256').update(s).digest('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const src = db.prepare("SELECT id FROM users WHERE nick = '테스트'").get() || db.prepare('SELECT id FROM users ORDER BY id LIMIT 1').get();
  const uc = db.prepare('PRAGMA table_info(users)').all().map(r => r.name), cc = db.prepare('PRAGMA table_info(characters)').all().map(r => r.name);
  db.exec('BEGIN');
  db.prepare('DELETE FROM sessions WHERE user_id BETWEEN 9001 AND 9030').run(); db.prepare('DELETE FROM characters WHERE user_id BETWEEN 9001 AND 9030').run(); db.prepare('DELETE FROM users WHERE id BETWEEN 9001 AND 9030').run();
  for (let i = 1; i <= n; i++) {
    const id = ID(i), nick = '목격봇' + i, set = SETS[(i - 1) % SETS.length], cls = ['sword', 'bow', 'staff'][i % 3];
    db.prepare(`INSERT INTO users (${uc.join(',')}) SELECT ${uc.map(c => c === 'id' ? id : c === 'nick' || c === 'nick_key' ? `'${nick}'` : c === 'is_admin' ? 0 : c).join(',')} FROM users WHERE id = ?`).run(src.id);
    db.prepare(`INSERT INTO characters (${cc.join(',')}) SELECT ${cc.map(c => c === 'user_id' ? id : c === 'gold' ? 5000000 : c === 'hunt' ? "''" : c).join(',')} FROM characters WHERE user_id = ?`).run(src.id);
    const ow = db.prepare('SELECT hats FROM characters WHERE user_id = ?').get(id); let hats = []; try { hats = JSON.parse(ow.hats) || []; } catch {}
    for (const k of [set, 'eye:' + set, 'suit:' + set, `wsk:sword:${set}`, `wsk:bow:${set}`, `wsk:staff:${set}`]) if (!hats.includes(k)) hats.push(k);
    const set2 = (c, v) => { try { db.prepare(`UPDATE characters SET ${c} = ? WHERE user_id = ?`).run(v, id); } catch {} };
    set2('hats', JSON.stringify(hats)); set2('hat', set); set2('eyes', set); set2('suit', set); set2('wsk', JSON.stringify({ sword: set, bow: set, staff: set })); set2('cls', cls);
    set2('hair', HAIRS[i % HAIRS.length]); set2('hair_c', HC[i % HC.length]); set2('face', FACES[i % FACES.length]);
    db.prepare("UPDATE characters SET life = json_remove(json_set(life, '$.aura', ?), '$.jail') WHERE user_id = ? AND json_valid(life)").run(set, id);
    db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)').run(h(tk(i)), id, Date.now() + 30 * 864e5, Date.now());
  }
  db.exec('COMMIT'); db.close(); console.log(`가상 캐릭터 ${n}명을 만들었어요 (목격봇1 ~ 목격봇${n})`); process.exit(0);
}

// 대기: 사건이 열리면 목격 · 체포되면 감옥 구경
const API = 'http://localhost:8787', O = { origin: 'http://localhost:5173' }, JOIN = +nArg || 6;
const call = async (i, p, b) => { try { const r = await fetch(API + p, { method: b ? 'POST' : 'GET', headers: { ...O, Authorization: 'Bearer ' + tk(i), 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); return { ok: r.ok, ...(await r.json().catch(() => ({}))) }; } catch { return { ok: false }; } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const done = new Set(), visited = new Set();
console.log(`🤖 목격봇 ${JOIN}명 대기 중… (사건이 열리면 목격, 체포되면 감옥 구경 · 끄려면 Ctrl+C)`);
for (;;) {
  const s = await call(1, '/api/heist'), a = s.active;
  if (a?.ph === 'recruit' && !done.has(a.id)) {
    done.add(a.id); console.log(`🚨 사건 ${a.id} 모집 시작 → 목격봇 ${JOIN}명 목격`);
    for (let i = 1; i <= JOIN; i++) { await sleep(400 + Math.random() * 1500); const r = await call(i, '/api/heist/witness', { id: a.id }); console.log(`  목격봇${i}: ${r.ok ? `목격 (${r.n}명)` : r.error}`); }
  }
  for (const c of s.cases || []) if (c.ph === 'jail' && !visited.has(c.id)) { visited.add(c.id); console.log(`⛓️ 사건 ${c.id} 체포 → 목격봇 감옥 구경`); for (let i = 1; i <= JOIN; i++) await call(i, '/api/heist/visit', { id: c.id, on: 1 }); }
  await sleep(1500);
}
