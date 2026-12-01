// 지시서 33 §9: 운영 DB 사본으로 마이그레이션 검증 (원본 안 건드림)
//   준비: node plan/경제검증/G_최종/g3_마이그레이션.mjs prep <사본 sqlite>   (운영 캐릭터 전체를 사본에 넣고 로그인 토큰을 만듦)
//   검사: node plan/경제검증/G_최종/g3_마이그레이션.mjs check <사본 sqlite> http://127.0.0.1:8792  (모두 /api/me 두 번 → 불변 조건 확인)
//   운영 캐릭터는 plan/경제검증/data/prod_chars_full.json (읽기 전용 SELECT로 받은 것, gitignore). 결과는 합계 · 건수만 g3_결과.json에
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
const [mode, DBP, U] = process.argv.slice(2), SRC = 'plan/경제검증/data/prod_chars_full.json';
const rows = JSON.parse(fs.readFileSync(SRC, 'utf8'))[0].results, OFF = 700000;   // 사본 안 다른 계정과 안 겹치게 id에 더함
const tok = id => `mig-token-${id}-0000000000000000`, hash = s => createHash('sha256').update(s).digest('base64url');
const J = s => { try { return JSON.parse(s || '{}'); } catch { return {}; } };
if (mode === 'prep') {
  const db = new DatabaseSync(DBP), cols = db.prepare("SELECT name FROM pragma_table_info('characters')").all().map(r => r.name), t = Date.now();
  db.exec('BEGIN');
  for (const r of rows) {
    const id = r.user_id + OFF; db.prepare('DELETE FROM characters WHERE user_id = ?').run(id); db.prepare('DELETE FROM users WHERE id = ?').run(id); db.prepare('DELETE FROM sessions WHERE user_id = ?').run(id);
    db.prepare('INSERT INTO users (id, nick, nick_key, pw_hash, pw_salt, pw_iter, rec_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(id, 'mig' + r.user_id, 'mig' + r.user_id, 'x', 'x', 1, 'x', t);
    const use = cols.filter(k => k in r), vals = use.map(k => (k === 'user_id' ? id : r[k]));
    db.prepare(`INSERT INTO characters (${use.join(',')}) VALUES (${use.map(() => '?').join(',')})`).run(...vals);
    db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)').run(hash(tok(id)), id, t + 864e5, t);
  }
  db.exec('COMMIT'); console.log('넣음', rows.length, '명 · 운영에만 있는 열', Object.keys(rows[0]).filter(k => !cols.includes(k) && !['nick', 'is_admin'].includes(k)).join(',') || '없음');
}
if (mode === 'check') {
  const H = { Origin: 'http://localhost:5173' }, get = async id => { const r = await fetch(U + '/api/me', { headers: { ...H, Authorization: 'Bearer ' + tok(id) } }); return { s: r.status, j: await r.json().catch(() => ({})) }; };
  const db = () => new DatabaseSync(DBP), row = id => { const d = db(); try { return d.prepare('SELECT gold, lv, life, hunt FROM characters WHERE user_id = ?').get(id); } finally { d.close(); } };
  const R = { n: rows.length, err: [], goldDown: 0, gmChanged: 0, cafeChanged: 0, toolChanged: 0, lxDown: 0, ldiChanged: 0, unk: 0, unkSum: 0, secondChange: 0, jwLost: 0, oneTime: {}, gearOk: 0 };
  for (const r of rows) {
    const id = r.user_id + OFF, L0 = J(r.life), a = await get(id);
    if (a.s !== 200) { R.err.push([a.s, String(a.j?.error || '').slice(0, 60)]); continue; }
    const r1 = row(id), L1 = J(r1.life), b = await get(id), r2 = row(id), L2 = J(r2.life);
    if (r1.gold < r.gold) R.goldDown++;
    if (JSON.stringify(L0.gm || {}) !== JSON.stringify(L1.gm || {})) R.gmChanged++;
    if ((L0.cafe?.lv || 1) !== (L1.cafe?.lv || 1) || (L0.cafe?.xp || 0) > (L1.cafe?.xp || 0) + 1e-9) R.cafeChanged++;
    if (JSON.stringify(L0.tool || {}) !== JSON.stringify(L1.tool || {})) R.toolChanged++;
    for (const k of Object.keys(L0.lx?.xp || {})) if ((L1.lx?.xp?.[k] || 0) < (L0.lx.xp[k] || 0)) { R.lxDown++; break; }
    if ((L0.ldi || []).length !== (L1.ldi || []).length) R.ldiChanged++;
    for (const t of Object.keys(L0.jw || {})) if ((L0.jw[t] || []).length && !(L1.jw?.[t] || []).length) R.jwLost++;
    const u = (+L1.cnt?.goldUnk || 0) - (+L0.cnt?.goldUnk || 0); if (u) { R.unk++; R.unkSum += u; }
    for (const k of Object.keys(a.j)) if (['rsGift', 'shardBack', 'reprice', 'refund', 'fishCoin', 'farmCoin', 'away'].includes(k)) R.oneTime[k] = (R.oneTime[k] || 0) + 1;
    if (r2.gold !== r1.gold || JSON.stringify(L2.gm) !== JSON.stringify(L1.gm) || JSON.stringify(L2.tool) !== JSON.stringify(L1.tool) || (L2.shard || 0) !== (L1.shard || 0) || JSON.stringify(L2.rsc) !== JSON.stringify(L1.rsc)) { R.secondChange++; (R.second ||= []).push({ hunt: !!J(row(id).hunt ?? 'null'), dGold: r2.gold - r1.gold, gm: JSON.stringify(L2.gm) !== JSON.stringify(L1.gm), tool: JSON.stringify(L2.tool) !== JSON.stringify(L1.tool), shard: (L2.shard || 0) - (L1.shard || 0), rsc: JSON.stringify(L2.rsc) !== JSON.stringify(L1.rsc), svOn: !!L1.sv?.on }); }
    if (a.j?.me?.char && Number.isFinite(a.j.me.char.gold)) R.gearOk++;
  }
  fs.writeFileSync('plan/경제검증/G_최종/g3_결과.json', JSON.stringify(R, null, 1)); console.log(JSON.stringify(R));
}
