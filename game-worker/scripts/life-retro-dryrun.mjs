// 생활 레벨 소급 미리 보기 (dry-run): 실제로 바꾸지 않고, 예전 기록으로 계산하면 분야별 레벨이 어떻게 퍼지는지 익명 분포로만 보여 줌
// 실행: node scripts/life-retro-dryrun.mjs [sqlite 파일]   (기본: 이 폴더 테스트 DB. 닉네임 · id는 출력하지 않음)
// 진짜 서버 분포는 운영자 승인을 받은 뒤 읽기 전용으로만 (개발 지시서 1단계)
import { DatabaseSync } from 'node:sqlite';
import { localDbPath } from './local-sql.mjs';
import { LIFE_SK, LIFE_INFO, LIFE_RETRO, lifeRetroPlan } from '../../assets/js/game-life.js';

const db = new DatabaseSync(process.argv[2] || localDbPath(), { readOnly: true });
const rows = db.prepare("SELECT c.life, c.lv, f.count AS fc FROM characters c JOIN users u ON u.id = c.user_id LEFT JOIN fishing f ON f.user_id = c.user_id WHERE u.nick NOT LIKE 'zz%' AND u.nick <> '테스트'").all();
const B = [0, 1, 10, 20, 30, 40, 50], bucket = lv => B.reduce((a, b) => (lv >= b ? b : a), 0), dist = {}, capped = {}, srcs = {};
for (const k of LIFE_SK) { dist[k] = Object.fromEntries(B.map(b => [b, 0])); capped[k] = 0; srcs[k] = {}; }
const sums = [];
for (const r of rows) {
  let L = {}; try { L = JSON.parse(r.life || '{}'); } catch {}
  const P = lifeRetroPlan({ life: L }, r.fc ?? null);
  let s = 0; for (const k of LIFE_SK) { dist[k][bucket(P.lv[k])]++; if (P.cut[k] > 0) capped[k]++; srcs[k][P.src[k][0]] = (srcs[k][P.src[k][0]] || 0) + 1; s += P.lv[k]; }
  sums.push(s);
}
sums.sort((a, b) => a - b);
const q = p => sums.length ? sums[Math.min(sums.length - 1, Math.floor(p * sums.length))] : 0;
console.log(`🧮 생활 레벨 소급 미리 보기 — 캐릭터 ${rows.length}명 (상한 Lv.${LIFE_RETRO.lv}, 실제로 바꾸지 않음)`);
for (const k of LIFE_SK) console.log(`  ${LIFE_INFO[k].i} ${LIFE_INFO[k].n}: ` + B.map((b, i) => `${b}${B[i + 1] ? '~' + (B[i + 1] - 1) : '+'} ${dist[k][b]}명`).join(' · ') + ` | 상한에 걸림 ${capped[k]}명 | 기준 ${JSON.stringify(srcs[k])}`);
console.log(`  🌱 합계 레벨: 중앙값 ${q(.5)} · 상위 10% ${q(.9)} · 최고 ${sums.at(-1) ?? 0}`);
db.close();
