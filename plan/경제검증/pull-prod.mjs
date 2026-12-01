// 운영 DB 읽기 전용 덤프 (2026-11-30 경제 검증): SELECT만 실행 → plan/경제검증/data/*.json
// 실행 (game-worker 폴더): node ../plan/경제검증/pull-prod.mjs
// 닉네임은 저장하지 않음 (테스트 · zz · 관리자 여부만 skip 표시)
import { execFileSync } from 'node:child_process'; import fs from 'node:fs';
const OUT = '../plan/경제검증/data'; fs.mkdirSync(OUT, { recursive: true });
const q = (name, sql) => {
  if (!/^\s*SELECT/i.test(sql)) throw new Error('SELECT만');
  const one = sql.replace(/\s+/g, ' ').trim(); if (one.includes('"')) throw new Error('큰따옴표 없이');
  const raw = execFileSync(`npx --yes wrangler@4.45.0 d1 execute kimchibok-game --remote --json --command "${one}"`, { encoding: 'utf8', shell: true, maxBuffer: 1 << 28 });
  const j = JSON.parse(raw.slice(raw.indexOf('[')));
  fs.writeFileSync(`${OUT}/${name}.json`, JSON.stringify(j[0].results)); console.log(name, j[0].results.length);
};
const J = k => `CASE WHEN json_valid(c.life) THEN json_extract(c.life, '$.${k}') END`;
q('chars', `SELECT c.user_id AS id, c.lv, c.gold, c.exp, c.updated_at AS upd, (u.nick = '테스트' OR u.nick LIKE 'zz%' OR u.is_admin = 1) AS skip, u.created_at AS joined,
  ${J('cnt')} AS cnt, ${J('fish.rod')} AS rod, ${J('fish.bait')} AS bait, ${J('farm.hoe')} AS hoe, ${J('farm.fert')} AS fert, ${J('res')} AS res, ${J('house.lv')} AS house,
  ${J('hgr')} AS hgr, ${J('seen')} AS seen, ${J('earn')} AS earn, ${J('work')} AS work, ${J('cafe')} AS cafe, ${J('inc')} AS inc, ${J('shard')} AS shard,
  CASE WHEN json_valid(c.life) THEN json_array_length(json_extract(c.life, '$.fbag')) END AS fbagN, CASE WHEN json_valid(c.life) THEN json_array_length(json_extract(c.life, '$.farm.bag')) END AS cbagN,
  CASE WHEN json_valid(c.life) THEN (SELECT SUM(json_extract(v.value, '$.p')) FROM json_each(json_extract(c.life, '$.fbag')) v) END AS fbagV,
  CASE WHEN json_valid(c.life) THEN (SELECT SUM(json_extract(v.value, '$.p')) FROM json_each(json_extract(c.life, '$.farm.bag')) v) END AS cbagV
  FROM characters c JOIN users u ON u.id = c.user_id`);
q('econ_day', `SELECT day, at, data FROM econ_day ORDER BY day`);
q('ccu', `SELECT at, n FROM ccu ORDER BY at`);
q('village', `SELECT * FROM village`);
q('fountain', `SELECT * FROM fountain`);
