// 2026-11-23 이 컴퓨터의 테스트 데이터베이스(wrangler dev --local의 SQLite 파일)에 SQL을 직접 넣음
// Node 26에서 wrangler 4.45의 `d1 execute --local --file`이 'FileHandle was closed during garbage collection' 오류로 깨져서 대신 씀 (Node 내장 node:sqlite)
// 테스트 서버(wrangler dev)가 꺼져 있을 때 쓰기 (켜져 있으면 파일이 잠겨 있을 수 있음)
import { DatabaseSync } from 'node:sqlite';
import { readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = join(dirname(fileURLToPath(import.meta.url)), '..', '.wrangler', 'state', 'v3', 'd1', 'miniflare-D1DatabaseObject');
export function localDbPath() {
  const fs = readdirSync(DIR).filter(f => f.endsWith('.sqlite') && f !== 'metadata.sqlite').map(f => join(DIR, f));
  if (!fs.length) throw new Error('테스트 데이터베이스 파일이 없어요. 먼저 테스트 서버를 한 번 켜 주세요');
  return fs.sort((a, b) => statSync(b).size - statSync(a).size)[0];   // 가장 큰 파일 = 게임 DB
}
export function localSql(sql) {
  const db = new DatabaseSync(localDbPath());
  try { db.exec('BEGIN'); db.exec(sql); db.exec('COMMIT'); } catch (e) { try { db.exec('ROLLBACK'); } catch {} throw e; } finally { db.close(); }
}
