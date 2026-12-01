// 생활 레벨 규칙 시험 (서버 없이): node game-worker/test/life-unit.mjs
import { LIFE_SK, LXP_TOTAL, LXP_MAX, lifeLv, lifeState, lifeGain, lifeGainAll, lifeRetroPlan, lifeMigrate, lifeXpBonus, LIFE_BUCKET, LIFE_RETRO } from '../../assets/js/game-life.js';
import { fixLife, LIFE_XP_EACH, offlineLife, saverLife, HUNT, SAVER } from '../../assets/js/game-rules.js';
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.log('❌', m); } };
const ch = (o = {}) => ({ lv: 100, exp: 123, gold: 0, cls: 'sword', str: 10, dex: 10, int: 10, luk: 10, equip: {}, enh: {}, hats: [], life: fixLife(o.life || null), ...o });

// 1) 경험치 표 · 레벨 경계
ok(LXP_MAX === 75670, 'Lv100 누적 75,670');
ok(lifeLv(0) === 0 && lifeLv(99) === 0 && lifeLv(100) === 1 && lifeLv(199) === 1 && lifeLv(200) === 2, '0~2 경계');
ok(lifeLv(LXP_TOTAL[99]) === 99 && lifeLv(LXP_MAX - 1) === 99 && lifeLv(LXP_MAX) === 100 && lifeLv(1e9) === 100 && lifeLv(-5) === 0, '99~100 경계 · 범위 밖');
for (let L = 0; L <= 100; L++) ok(lifeLv(LXP_TOTAL[L]) === L && (L === 0 || lifeLv(LXP_TOTAL[L] - 1) === L - 1), 'Lv' + L + ' 경계');

LIFE_BUCKET.on = true;   // 2026-12-01 운영은 상한 없음 (on: false) — 상한 장치 자체는 시험
// 2) 지급 · 전투 경험치 안 바뀜 · 상한 토큰
{ const c = ch(), t = 1e12; lifeMigrate(c, 0, t); const exp0 = c.exp, lv0 = c.lv;
  const r = lifeGain(c, 'fish', 5, t); ok(r.got === 5 && r.cut === 0, '낚시 5 지급 ' + JSON.stringify(r)); ok(c.exp === exp0 && c.lv === lv0, '전투 경험치 그대로');
  let got = 0; for (let i = 0; i < 300; i++) got += lifeGain(c, 'fish', 5, t).got;   // 같은 순간 1,500 → 남은 토큰 1,195만
  ok(got === LIFE_BUCKET.max - 5, `토큰 가득(${LIFE_BUCKET.max}) 뒤 상한 ` + got);   /* 2026-11-30 상한 1/10 */
  ok(lifeGain(c, 'fish', 5, t).got === 0, '토큰 없음 → 0');
  ok(lifeGain(c, 'fish', 5, t + 5 * LIFE_BUCKET.ms).got === 5, '토큰 5개 찬 뒤 5');
  ok(lifeGain(c, 'wood', 2, t).got === 2, '다른 분야는 따로');
  // 장기 평균: 1시간 동안 3초마다 5 → 1,200(+처음 가득 몫)만
  const c2 = ch(), B = LIFE_BUCKET.max, H = 3600e3 / LIFE_BUCKET.ms; lifeMigrate(c2, 0, t); let s = 0; for (let i = 0; i < H; i++) s += lifeGain(c2, 'mine', 3, t + i * LIFE_BUCKET.ms).got;
  ok(s <= B + H && s >= B + H - 10, `1시간 최대 = 처음 가득 ${B} + 충전 ${H} → ` + s);
  let s2 = 0; for (let i = H; i < 2 * H; i++) s2 += lifeGain(c2, 'mine', 3, t + i * LIFE_BUCKET.ms).got; ok(Math.abs(s2 - H) <= 2, `그다음 1시간은 ${H} → ` + s2);
}
// 3) Lv100 넘침 방지
{ const c = ch(); lifeMigrate(c, 0, 0); c.life.lx.xp.farm = LXP_MAX - 3; const r = lifeGain(c, 'farm', 8, 5e12); ok(c.life.lx.xp.farm === LXP_MAX && r.got === 3, 'Lv100에서 멈춤'); ok(lifeGain(c, 'farm', 8, 6e12).got === 0, 'Lv100 뒤 0'); }
// 4) 보너스: 2026-12-01 사용자 — 칭호 · 장비 등 경험치는 사냥만, 분수(버프 · 축복) · 이벤트 쿠폰은 전체 경험치 (생활에도), 초보자는 전투만
{ const t = Date.now(), c = ch({ lv: 10 }); ok(lifeXpBonus(c, t) === 0, '초보자 버프는 생활 보너스 아님 → ' + lifeXpBonus(c, t));
  c.life.cpn = { exp: t + 9e5 }; ok(lifeXpBonus(c, t) === 50, '경험치 쿠폰 +50 (전체 경험치)');
  c.life.wbl = t + 6e4; ok(lifeXpBonus(c, t) === 70, '쿠폰 + 분수의 축복 = +70'); delete c.life.cpn; lifeMigrate(c, 0, t);
  let g = 0; for (let i = 0; i < 10; i++) g += lifeGain(c, 'fish', 5, t).got; ok(g === 60, '축복 +20% → 50 × 1.2 = 60 (' + g + ')');
  const c3 = ch(); lifeMigrate(c3, 0, t); c3.life.wbl = t + 6e4; let g3 = 0; for (let i = 0; i < 3; i++) g3 += lifeGain(c3, 'wood', 2, t).got; ok(g3 === 7, '2 × 1.2 × 3 = 7.2 → 소수는 쌓임 (' + g3 + ', 남은 ' + c3.life.lx.r.wood + ')'); }
// 5) 소급
{ const c = ch({ life: { cnt: { fish: 999, crops: 100, wood: 30, stone: 21 } } });
  const P = lifeRetroPlan(c, 673); ok(P.src.fish[0] === 'fishing.count' && Math.abs(P.xp.fish - 673 * LIFE_XP_EACH.fish) < 1e-6, '낚시는 fishing.count 기준');
  ok(P.src.wood[0] === 'cnt.wood/3' && Math.abs(P.xp.wood - 10 * LIFE_XP_EACH.wood) < 1e-6 && P.src.mine[0] === 'cnt.stone/2' && Math.abs(P.xp.mine - 10 * LIFE_XP_EACH.mine) < 1e-6, '나무·바위 횟수가 없으면 개수로');
  ok(lifeRetroPlan(c, null).src.fish[0] === 'cnt.fish', 'fishing 없으면 cnt.fish');
  { const cc = ch({ life: { cnt: { cast: 2000, fish: 999 } } }), PC = lifeRetroPlan(cc, 673); ok(PC.src.fish[0] === 'cnt.cast' && Math.abs(PC.xp.fish - 2000 * LIFE_XP_EACH.fish) < 1e-6, '던진 횟수가 있으면 cnt.cast 기준 (2026-12-01)'); }
  const big = ch({ life: { cnt: { trees: 1e6, rocks: 0, crops: 0 } } }); const PB = lifeRetroPlan(big, 0); ok(PB.xp.wood === LXP_TOTAL[LIFE_RETRO.lv] && PB.lv.wood === LIFE_RETRO.lv && PB.cut.wood > 0, `Lv.${LIFE_RETRO.lv} 상한`);
  lifeMigrate(c, 673, 1); const x1 = JSON.stringify(c.life.lx.xp); lifeMigrate(c, 673, 2); ok(JSON.stringify(c.life.lx.xp) === x1, '두 번 해도 그대로');
  ok(c.life.lx.m.v === LIFE_RETRO.v && c.life.lx.m.src.fish[1] === 673 && c.exp === 123, '감사 기록 · 전투 경험치 그대로');
  const e = ch(); const PE = lifeRetroPlan(e, null); ok(['fish', 'wood', 'mine', 'farm'].every(k => PE.xp[k] === 0), '기록 없음 → 0'); }
// 6) 보호기 · 자리 비움: 전투 경험치 없음, 생활 경험치 묶음
{ const c = ch(); const e0 = c.exp, g = saverLife(c, 3600, 'all'); ok(c.exp === e0 && g.exp === 0 && g.lx, '보호기 → 생활 경험치 ' + JSON.stringify(g.lx));
  ok(Math.abs(g.lx.wood - 80 * LIFE_XP_EACH.wood) <= 4 * LIFE_XP_EACH.wood, '보호기 벌목 80번 × 나무 경험치'); 
  const c2 = ch(); const life = offlineLife(c2, 4 * 3600 * HUNT.offlineEff * (1 - HUNT.offlineHunt)); ok(c2.exp === 123 && life.exp === 0, '자리 비움 마을 몫 전투 경험치 0');
  const lh = 4 * 3600 * (1 - HUNT.offlineHunt) / 3600; ok(Math.abs(life.lx.wood - SAVER.life.trees * LIFE_XP_EACH.wood * lh * .1) < 1e-6, '자리 비움 벌목 = 80×2×(마을 일 2시간)×10% = ' + life.lx.wood.toFixed(1));
  const r = lifeGainAll(c2, life.lx, 1e12); ok(r.length >= 3, '묶음 지급 ' + JSON.stringify(r.map(x => [x.k, x.got]))); }
// 7) 소급 v1(Lv50) → v2(Lv70): 그때 기록한 횟수로 차이만, 그 뒤 직접 얻은 경험치는 그대로, 두 번 해도 그대로
{ const src = { fish: ['fishing.count', 1000], farm: ['cnt.crops', 10], wood: ['cnt.trees', 100], mine: ['cnt.rocks', 99999] };
  const c = ch(); lifeMigrate(c, 0, 1); const x = c.life.lx; x.m = { v: 1, at: 1, src, xp: { fish: 5000, farm: 80, wood: 200, mine: LXP_TOTAL[50] } };
  x.xp = { fish: 5000 + 777, farm: 80, wood: 200, mine: LXP_TOTAL[50] + 50 };   // 소급 뒤 직접 얻은 몫: 낚시 777 · 채광 50
  const P = lifeMigrate(c, 999999, 2);
  ok(x.m.v === 2 && P?.add, 'v1 계정 → v2 (차이)');
  ok(x.xp.fish === 5000 + 777 && P.add.fish === 0, `낚시: v1에서 상한 안 걸렸으면 더할 것 없음 (${x.xp.fish})`);
  ok(x.xp.mine === LXP_TOTAL[70] + 50 && P.add.mine === LXP_TOTAL[70] - LXP_TOTAL[50], `채광: Lv50 → Lv70 차이만 + 직접 얻은 50 그대로 (${x.xp.mine})`);
  ok(x.xp.farm === 80 && x.xp.wood === 200, '농사 · 벌목 그대로 (상한 안 걸림)');
  const before = JSON.stringify(x.xp); lifeMigrate(c, 999999, 3); ok(JSON.stringify(x.xp) === before, 'v2 뒤 다시 해도 그대로');
  const snap = JSON.parse(JSON.stringify(c)); snap.life.lx.m = { v: 1, at: 1, src, xp: { fish: 5000, farm: 80, wood: 200, mine: LXP_TOTAL[50] } }; snap.life.lx.xp = { fish: 5000, farm: 80, wood: 200, mine: LXP_TOTAL[50] };
  lifeMigrate(snap, 0, 4); ok(snap.life.lx.xp.mine === LXP_TOTAL[70], '관리자 복구로 v1 사본에 돌아가도 차이만 다시 (두 번 더하지 않음)'); }
console.log(`${fail ? '❌' : '✅'} 생활 레벨 시험 ${n - fail}/${n}`); process.exit(fail ? 1 : 0);
