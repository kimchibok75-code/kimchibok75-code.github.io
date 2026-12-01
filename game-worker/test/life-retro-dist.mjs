// 소급 분포 (익명): 운영 DB 읽기 전용 결과 JSON(닉네임 · id 없음)을 받아 상한 50/60/70 비교
// 입력: wrangler d1 execute --remote --json 결과 파일 (열: g(u 실제/t 테스트), lv, fc, cf, cr, tr, rk, wd, st)
import { readFileSync } from 'node:fs';
import { LIFE_SK, LIFE_INFO, LXP_TOTAL, lifeLv } from '../../assets/js/game-life.js';
import { LIFE_XP_EACH } from '../../assets/js/game-rules.js';
const rows = JSON.parse(readFileSync(process.argv[2], 'utf8'))[0].results;
const n = v => (Number.isFinite(+v) && +v > 0 ? Math.floor(+v) : 0), has = v => v !== null && v !== undefined;
function plan(r) {   // lifeRetroPlan과 같은 기준 (실제 보유 재료가 아니라 활동 기록 cnt만)
  return {
    fish: has(r.fc) ? ['직접', n(r.fc)] : has(r.cf) ? ['추정', n(r.cf)] : ['없음', 0],
    farm: has(r.cr) ? ['직접', n(r.cr)] : ['없음', 0],
    wood: has(r.tr) ? ['직접', n(r.tr)] : has(r.wd) ? ['추정', Math.floor(n(r.wd) / 3)] : ['없음', 0],
    mine: has(r.rk) ? ['직접', n(r.rk)] : has(r.st) ? ['추정', Math.floor(n(r.st) / 2)] : ['없음', 0],
  };
}
const stat = a => { const s = [...a].sort((x, y) => x - y), sum = s.reduce((x, y) => x + y, 0); return { avg: s.length ? +(sum / s.length).toFixed(1) : 0, med: s.length ? s[Math.floor(s.length / 2)] : 0, max: s.at(-1) ?? 0 }; };
for (const g of ['u', 't']) {
  const R = rows.filter(r => r.g === g); if (!R.length) continue;
  console.log(`\n=== ${g === 'u' ? '실제 유저' : '테스트 계정'} ${R.length}명 ===`);
  const P = R.map(plan);
  for (const k of LIFE_SK) { const src = {}; for (const p of P) src[p[k][0]] = (src[p[k][0]] || 0) + 1; console.log(`  ${LIFE_INFO[k].n} 기록: ${Object.entries(src).map(([a, b]) => `${a} ${b}명`).join(' · ')}`); }
  for (const cap of [50, 60, 70, 100]) {
    const capXp = LXP_TOTAL[cap], sums = [];
    console.log(`  --- 상한 Lv.${cap}${cap === 100 ? ' (상한 없음 참고)' : ''} ---`);
    const per = {}; for (const k of LIFE_SK) per[k] = [];
    let reach = Object.fromEntries(LIFE_SK.map(k => [k, 0]));
    for (const p of P) { let s = 0; for (const k of LIFE_SK) { const raw = p[k][1] * LIFE_XP_EACH[k], lv = lifeLv(Math.min(capXp, raw)); per[k].push(lv); if (raw >= capXp) reach[k]++; s += lv; } sums.push(s); }
    for (const k of LIFE_SK) { const S = stat(per[k]), B = [0, 1, 10, 20, 30, 40, 50, 60, 70]; const d = B.map((b, i) => [b, per[k].filter(v => v >= b && (i === B.length - 1 || v < B[i + 1])).length]).filter(x => x[1]).map(([b, c]) => `${b}${b ? '+' : ''}:${c}`).join(' ');
      console.log(`  ${LIFE_INFO[k].i} 평균 ${S.avg} · 중앙 ${S.med} · 최고 ${S.max} · 상한 도달 ${reach[k]}명 | 분포 ${d}`); }
    const S = stat(sums); console.log(`  🌱 합계 평균 ${S.avg} · 중앙 ${S.med} · 최고 ${S.max}`);
  }
}
