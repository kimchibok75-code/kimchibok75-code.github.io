// 생활 행동 시간 +20% 전후 비교 (2026-11-25 GPT 7번): node plan/sim-lifetime.mjs
// 도구 1 · 5 · 10단계(호미 · 낚싯대도 같은 단계)에서 직접 활동의 시간당 행동 수 · 생활 경험치(토큰 상한 1,200/시간) · 골드 · 희귀 재료 가치, 화면 보호기와 비교
// 직접 활동 = 행동 시간 + 다음 대상까지 걷기(평균 2.5초, 벌목 · 채광만). 낚시 = 입질 기다림(fishWait 표본 평균) + 쿨타임 3초 + 당기기 1초
const G = await import('../assets/js/game-rules.js'), L = await import('../assets/js/game-life.js');
const { FISHING, fishWait, fishHit, rollFish, fishPrice, FISH_BY, HOES, farmPlots, rollCrop, cropPrice, CROP_BY, SAVER, GATHER, LIFE_XP_EACH } = G;
const XP = LIFE_XP_EACH || { fish: 5, farm: 8, wood: 2, mine: 3 }, CAP = 1200, WALK = 2.5;
const EXTRA = { wood: 95454 / 600, mine: 129889 / 475 };   // 15_gather_ev: Lv.60 행동 1번의 희귀 재료 기대 가치 (옛 기준가)
const OLD = { tree: 1.6, rock: 2, wMin: 4000, wMax: 9000, grow: 180 }, NEW = { tree: GATHER.tree.sec, rock: GATHER.rock.sec, wMin: FISHING.waitMin, wMax: FISHING.waitMax, grow: 216 };
const mean = (f, n = 4000) => { let s = 0; for (let i = 0; i < n; i++) s += f(); return s / n; };
const waitMean = T => { const a = FISHING.waitMin, b = FISHING.waitMax; FISHING.waitMin = T.wMin; FISHING.waitMax = T.wMax; const m = mean(fishWait); FISHING.waitMin = a; FISHING.waitMax = b; return m / 1000; };
const rows = [];
for (const ti of [0, 4, 9]) {
  const spd = L.TOOLS[ti].spd, out = { tier: ti + 1 };
  for (const [nm, T] of [['전', OLD], ['후', NEW]]) {
    const wood = 3600 / (T.tree / (1 + spd / 100) + WALK), mine = 3600 / (T.rock / (1 + spd / 100) + WALK);
    const cast = 3600 / (waitMean(T) + 3 + 1), hit = fishHit(ti), fishN = cast * hit, fishG = mean(() => { const f = rollFish(ti, ti, false); return f ? fishPrice(FISH_BY[f.id] || f, f.len ?? f.l ?? 0) || f.p || 0 : 0; }, 1500);
    const H = HOES[ti], grow = T.grow * (1 - (H[3] || 0)), perPlot = 3600 / grow, plots = farmPlots(ti), cropG = mean(() => { const x = rollCrop(ti, ti); return x ? x.p || cropPrice(CROP_BY[x.id], x.g) : 0; }, 1500);
    out[nm] = { wood: Math.round(wood), mine: Math.round(mine), woodXp: Math.min(CAP, Math.round(wood * XP.wood)), mineXp: Math.min(CAP, Math.round(mine * XP.mine)), woodRare: Math.round(wood * EXTRA.wood), mineRare: Math.round(mine * EXTRA.mine),
      cast: Math.round(cast), fish: Math.round(fishN), fishXp: Math.min(CAP, Math.round(fishN * XP.fish)), fishG: Math.round(fishN * (isFinite(fishG) ? fishG : 0)), perPlot: +perPlot.toFixed(1), plots, crop: Math.round(perPlot * plots), farmXp: Math.min(CAP, Math.round(perPlot * plots * XP.farm)), cropG: Math.round(perPlot * plots * cropG) };
  }
  rows.push(out);
}
console.log('도구 단계 | 벌목/시간 전→후 | 채광 | 낚시 던지기 | 낚은 수 | 두둑당 수확(최대) | 텃밭 수확 | 경험치(벌·채·낚·농, 상한 1200) 전→후');
for (const r of rows) console.log(`${r.tier} | ${r['전'].wood}→${r['후'].wood} | ${r['전'].mine}→${r['후'].mine} | ${r['전'].cast}→${r['후'].cast} | ${r['전'].fish}→${r['후'].fish} | ${r['전'].perPlot}→${r['후'].perPlot} | ${r['전'].crop}→${r['후'].crop} | ${['wood', 'mine', 'fish', 'farm'].map(k => `${r['전'][k + 'Xp']}→${r['후'][k + 'Xp']}`).join(' · ')}`);
console.log('\n도구 단계 | 낚시 골드/시간 전→후 | 작물 골드/시간 | 벌목 희귀 가치 | 채광 희귀 가치 (옛 기준가)');
for (const r of rows) console.log(`${r.tier} | ${r['전'].fishG}→${r['후'].fishG} | ${r['전'].cropG}→${r['후'].cropG} | ${r['전'].woodRare}→${r['후'].woodRare} | ${r['전'].mineRare}→${r['후'].mineRare}`);
console.log('\n화면 보호기(전체 체크, 시간당): 벌목', Math.round(G.saverRates(['farm', 'tree', 'rock', 'fish', 'sea'])?.trees ?? SAVER.life.trees), '· 채광', SAVER.life.rocks, '· 낚시 던지기', Math.round(G.saverRates(['farm', 'tree', 'rock', 'fish', 'sea'])?.casts ?? 0), '· 두둑당 수확', SAVER.life.harvest);
if (process.env.OUT) (await import('node:fs')).writeFileSync(process.env.OUT, JSON.stringify(rows, null, 1));
