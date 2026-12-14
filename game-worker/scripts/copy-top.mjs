// 2026-11-22 진짜 서버의 레벨 랭킹 1위 캐릭터를 이 컴퓨터의 테스트 데이터베이스에 넣음 (진짜 서버는 읽기만 함)
// 실행: game-worker 폴더에서  node scripts/copy-top.mjs   (테스트 서버가 켜져 있어도 됨). 2026-11-22 한 번 받아 둠 (SnowDrab Lv.108) — 사용자가 다시 받으라고 할 때만 실행
// 계정·비밀번호는 안 가져오고 캐릭터 한 줄만 settings 표의 top_char에 넣음 → 관리자 화면 '랭킹 1위로 플레이'가 내 캐릭터에 덮어씀
import { execSync } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { localSql } from './local-sql.mjs';

const W = 'npx --yes wrangler@4.45.0 d1 execute kimchibok-game';
const remote = sql => {
  const out = execSync(`${W} --remote --json --command "${sql.replace(/"/g, '\\"')}"`, { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] });
  return JSON.parse(out.slice(out.indexOf('[')))[0].results;
};
// 랭킹과 같은 규칙: 테스트·zz 계정 빼고, 레벨 → 경험치 순
// 2026-12-15 사용자: 닉네임을 주면 그 사람으로 (예: node scripts/copy-top.mjs 민대21). 장신구 · 가구 실물(mk_items)도 top_items에
const who = process.argv[2], wq = who ? `u.nick = '${who.replace(/'/g, "''")}'` : `u.nick <> '테스트' AND u.nick NOT LIKE 'zz%'`;
const [top] = remote(`SELECT c.*, u.nick AS top_nick FROM characters c JOIN users u ON u.id = c.user_id WHERE ${wq} ORDER BY c.lv DESC, c.exp DESC LIMIT 1`);
if (!top) { console.log('랭킹 1위를 못 찾았어요'); process.exit(1); }
const v = JSON.stringify({ ...top, at: Date.now() }).replace(/'/g, "''");
const f = join(mkdtempSync(join(tmpdir(), 'cbt-')), 'top.sql');
writeFileSync(f, `INSERT INTO settings (k, v) VALUES ('top_char', '${v}') ON CONFLICT(k) DO UPDATE SET v = excluded.v;`);
localSql(`INSERT INTO settings (k, v) VALUES ('top_char', '${v}') ON CONFLICT(k) DO UPDATE SET v = excluded.v;`);
let items = []; try { items = remote(`SELECT * FROM mk_items WHERE owner = ${top.user_id}`); } catch {}
const iv = JSON.stringify(items).replace(/'/g, "''");
localSql(`INSERT INTO settings (k, v) VALUES ('top_items', '${iv}') ON CONFLICT(k) DO UPDATE SET v = excluded.v;`);
console.log(`장신구 · 가구 ${items.length}개`);   // 2026-11-23 로컬 SQLite에 직접 (local-sql.mjs)
console.log(`끝! ${who ? '' : '랭킹 1위 '}${top.top_nick} (Lv.${top.lv}) 캐릭터를 테스트 서버에 넣었어요`);
