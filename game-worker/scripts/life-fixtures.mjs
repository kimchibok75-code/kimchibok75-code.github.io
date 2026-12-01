// 생활 대개편 시험용 캐릭터 6명 (닉네임 zz로 시작 → 랭킹·감시에서 빠짐). 테스트 데이터베이스(SQLite)에만 씀
// 실행: node scripts/life-fixtures.mjs [sqlite 파일]   (파일을 안 주면 이 폴더의 테스트 DB. 테스트 서버가 꺼져 있을 때)
// 원본: 김치복(13) · 테스트(24) 캐릭터를 복사해서 모양만 바꿈. 로그인 토큰은 아래 TOKENS (시험 스크립트가 씀)
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';
import { localDbPath } from './local-sql.mjs';
import { HATS, EYE_SKINS, SUITS, WSKINS, CROP_LIST } from '../../assets/js/game-rules.js';

export const FIX = [
  { id: 9001, nick: 'zz새내기', from: 24, desc: '막 만든 캐릭터 (Lv1, 빈 생활 기록)' },
  { id: 9002, nick: 'zz고렙', from: 13, desc: '고레벨 (김치복 복사, 낚시 기록 있음, 텃밭 다 자람)' },
  { id: 9003, nick: 'zz풀스킨', from: 24, desc: '모든 스킨 보유' },
  { id: 9004, nick: 'zz구형', from: 24, desc: '예전 저장 형식 (상점 장비 · 생활 기록 없음)' },
  { id: 9005, nick: 'zz창고', from: 24, desc: '생활 재고 대량 (목재 6.3만 · 석재 4.7만 · 가방 꽉 참)' },
  { id: 9006, nick: 'zz집알바', from: 13, desc: '집 8단계 · 알바 고용' },
];
export const TOKENS = Object.fromEntries(FIX.map(f => [f.id, `zzfix-token-${f.id}-life-test-0000`]));
const hash = s => createHash('sha256').update(s).digest('base64url');

export function makeFixtures(path = localDbPath()) {
  const db = new DatabaseSync(path), t = Date.now();
  const cols = db.prepare("SELECT name FROM pragma_table_info('characters')").all().map(r => r.name);
  db.exec('BEGIN');
  try {
    for (const f of FIX) {
      for (const tb of ['characters', 'sessions', 'fishing', 'farming', 'houses']) db.prepare(`DELETE FROM ${tb} WHERE user_id = ?`).run(f.id);
      db.prepare('DELETE FROM users WHERE id = ?').run(f.id);
      db.prepare('INSERT INTO users (id, nick, nick_key, pw_hash, pw_salt, pw_iter, rec_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(f.id, f.nick, f.nick.toLowerCase(), 'x', 'x', 1, 'x', t);
      if (f.id === 9002) db.prepare('UPDATE users SET is_admin = 1 WHERE id = ?').run(f.id);   // 관리자 기능(경매장 설정 · 복구) 시험용 — 사본 DB에서만
      db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)').run(hash(TOKENS[f.id]), f.id, t + 30 * 864e5, t);
      const src = db.prepare('SELECT * FROM characters WHERE user_id = ?').get(f.from);
      if (!src) throw new Error(`원본 캐릭터 ${f.from}이 없어요 (테스트 데이터 다시 복사 필요)`);
      const r = { ...src, user_id: f.id, ver: 0, hunt: '', job_at: 0 }, L = JSON.parse(src.life || '{}');
      if (f.id === 9001) Object.assign(r, { lv: 1, exp: 0, gold: 500, points: 0, s_str: 4, s_dex: 4, s_int: 4, s_luk: 4, equip: '{}', bag: '[]', hats: '[]', enh: '{}', gacha: '{}', life: '' });
      if (f.id === 9002) { L.mat = { copper: 300, quartz: 40, iron: 100 }; r.life = JSON.stringify(L); }   // 경매장 시험용 재료
      if (f.id === 9002 && L.farm?.plots) { L.farm.plots = L.farm.plots.map(() => ({ at: t - 4e5, r: t - 1e5, id: CROP_LIST[0].id, g: 1.2, p: 100 })); L.farm.sell = {}; L.farm.bag = []; r.life = JSON.stringify(L); }   // 텃밭 다 자람 (수확 시험)
      if (f.id === 9002) { const fi = db.prepare('SELECT * FROM fishing WHERE user_id = ?').get(13); if (fi) { const c = Object.keys(fi); db.prepare(`INSERT INTO fishing (${c.join(',')}) VALUES (${c.map(() => '?').join(',')})`).run(...c.map(k => k === 'user_id' ? f.id : fi[k])); } }
      if (f.id === 9003) r.hats = JSON.stringify([...HATS.map(h => h.id), ...EYE_SKINS.map(e => 'eye:' + e.id), ...SUITS.map(s => 'suit:' + s.id), ...WSKINS.map(w => `wsk:${w.t}:${w.id}`)]);
      if (f.id === 9004) Object.assign(r, { lv: 12, exp: 0, equip: JSON.stringify({ weapon: { id: 'old1', name: '나무 검', wt: 'sword', atk: 5, price: 300, enh: 2 }, helm: { id: 'old2', name: '천 모자', def: 1, price: 120 } }), bag: '[]', enh: '{}', gacha: '{}', life: '' });
      if (f.id === 9005) { L.res = { ...(L.res || {}), wood: 63000, stone: 47000 }; L.shard = 127000000; L.fbag = Array.from({ length: 50 }, (_, i) => ({ k: i + 1, id: 1, len: 30, p: 100, at: t })); r.life = JSON.stringify(L); }
      if (f.id === 9006) { L.house = { ...(L.house || {}), lv: 7, at: t - 3 * 3600e3, acc: 0, d: 1 }; L.work = { lumber: { n: 10, at: t - 2 * 3600e3, acc: 0 }, quarry: { n: 10, at: t - 2 * 3600e3, acc: 0 } }; L.mat = { ...(L.mat || {}), copper: Math.max(60, L.mat?.copper || 0) }; r.life = JSON.stringify(L); }   // 2026-11-25 경매장 동시 구매 시험용 구리
      db.prepare(`INSERT INTO characters (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`).run(...cols.map(k => r[k] ?? null));
    }
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; } finally { db.close(); }
  return FIX.length;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('life-fixtures.mjs')) {
  const n = makeFixtures(process.argv[2]);
  console.log(`✅ 시험 캐릭터 ${n}명`); for (const f of FIX) console.log(`  ${f.id} ${f.nick} — ${f.desc}`);
}
