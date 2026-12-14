// 2026-12-15 사용자: 진짜 서버의 캐릭터 한 명을 이 컴퓨터 테스트 서버에 그대로 옮김 (진짜 서버는 읽기만)
// 실행: game-worker 폴더에서  node scripts/copy-user.mjs 민대21   (테스트 서버가 켜져 있어도 됨)
//   가져오는 것: 캐릭터 · 집 · 낚시/농사 기록 · 장신구/가구 실물(mk_items) · 서바이버즈. 비밀번호 · 복구 코드는 안 가져옴
//   로그인: 같은 id로 새 계정을 만들고 토큰 'zzcopytoken-<id 8자리>'를 줌 → 화면에서 localStorage cbt-token에 넣으면 그 캐릭터로 들어감
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { localDbPath } from './local-sql.mjs';
const nick = process.argv[2]; if (!nick) { console.log('닉네임을 적어 주세요'); process.exit(1); }
const W = 'npx --yes wrangler@4.45.0 d1 execute kimchibok-game';
const q = s => `'${String(s).replace(/'/g, "''")}'`;
const remote = sql => { const out = execSync(`${W} --remote --json --command "${sql.replace(/"/g, '\\"')}"`, { encoding: 'utf8', maxBuffer: 256 << 20, stdio: ['ignore', 'pipe', 'ignore'] }); return JSON.parse(out.slice(out.indexOf('[')))[0].results; };
const [u] = remote(`SELECT id, nick, created_at, terms FROM users WHERE nick = ${q(nick)}`); if (!u) { console.log('그 닉네임을 못 찾았어요'); process.exit(1); }
const id = u.id, T = ['characters', 'houses', 'fishing', 'farming', 'surv'], rows = {};
for (const t of T) { try { rows[t] = remote(`SELECT * FROM ${t} WHERE user_id = ${id}`); } catch { rows[t] = []; } }
try { rows.mk_items = remote(`SELECT * FROM mk_items WHERE owner = ${id}`); } catch { rows.mk_items = []; }
const { DatabaseSync } = await import('node:sqlite'); const db = new DatabaseSync(localDbPath());
const cols = t => db.prepare(`PRAGMA table_info(${t})`).all().map(r => r.name);
const ins = (t, r) => { const cs = cols(t).filter(c => c in r); db.prepare(`INSERT OR REPLACE INTO ${t} (${cs.join(',')}) VALUES (${cs.map(() => '?').join(',')})`).run(...cs.map(c => r[c] ?? null)); };
const h = s => createHash('sha256').update(s).digest('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
db.exec('BEGIN');
for (const t of [...T.filter(t => t !== 'characters'), 'characters', 'sessions']) try { db.prepare(`DELETE FROM ${t} WHERE user_id = ?`).run(id); } catch {}
try { db.prepare('DELETE FROM mk_items WHERE owner = ?').run(id); } catch {}
db.prepare('DELETE FROM users WHERE id = ? OR nick = ?').run(id, u.nick);
const src = db.prepare("SELECT * FROM users WHERE nick = '테스트'").get(), uc = cols('users');   // 비밀번호 칸은 테스트 계정 것 (진짜 비밀번호는 안 가져옴)
db.prepare(`INSERT INTO users (${uc.join(',')}) VALUES (${uc.map(() => '?').join(',')})`).run(...uc.map(c => c === 'id' ? id : c === 'nick' ? u.nick : c === 'nick_key' ? u.nick.toLowerCase() : c === 'is_admin' ? 0 : c === 'created_at' ? u.created_at : c === 'terms' ? u.terms : src[c] ?? null));
for (const t of T) for (const r of rows[t]) ins(t, r);
for (const r of rows.mk_items) ins('mk_items', r);
const tk = 'zzcopytoken-' + String(id).padStart(8, '0');   /* 토큰은 20글자 이상이어야 함 */ db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)').run(h(tk), id, Date.now() + 30 * 864e5, Date.now());
db.exec('COMMIT'); db.close();
const c = rows.characters[0] || {};
console.log(`끝! ${u.nick} (id ${id}, Lv.${c.lv}) · 집 ${rows.houses.length} · 장신구/가구 ${rows.mk_items.length}개 · 로그인 토큰 ${tk}`);
