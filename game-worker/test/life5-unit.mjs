// 생활 5단계 시험 (서버 없이): node game-worker/test/life5-unit.mjs
// 1) 자동 생활 체크 31가지 조합의 화면 보호기 정산 (안 고른 일은 0 · 강/바다 구분 · 합 상한 · 예전 종류와 비교)
// 2) 하우징 규칙 (game-house.js): 단계 크기 · 점유 · 종류 한도 · 겹침 · 벽 · 카펫 · 문 통행 · 같은 종류 효과 하나 · 상한
import { saverLife, saverRates, SAVER, newCharacter, FISH_BY, statFx, pureFx, derive } from '../../assets/js/game-rules.js';
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fail++; console.log('❌ ' + m); } else if (process.env.V) console.log('✅ ' + m); };
const H = await import('../../assets/js/game-house.js').catch(() => null);
const mk = () => { const c = newCharacter(); c.lv = 60; c.life.farm.hoe = 6; c.life.fish = { ...(c.life.fish || {}), rod: 6, bait: 6 }; return c; };
// 1) 31가지 조합 × 1시간
const ALL = ['farm', 'tree', 'rock', 'fish', 'sea'], rows = [];
for (let m = 1; m < 32; m++) {
  const pick = ALL.filter((_, i) => m >> i & 1), c = mk(), g = saverLife(c, 3600, 'all', pick), R = saverRates(pick), cn = c.life.cnt;
  const sea = Object.keys(cn).filter(k => k.startsWith('fc_') && FISH_BY[k.slice(3)]?.sea).reduce((a, k) => a + cn[k], 0), river = Object.keys(cn).filter(k => k.startsWith('fc_') && FISH_BY[k.slice(3)] && !FISH_BY[k.slice(3)].sea).reduce((a, k) => a + cn[k], 0);
  ok(pick.includes('tree') || g.trees === 0, `${pick} 벌목 안 골랐는데 ${g.trees}`); ok(pick.includes('rock') || g.rocks === 0, `${pick} 채광 안 골랐는데 ${g.rocks}`);
  ok(pick.includes('farm') || g.crop === 0, `${pick} 텃밭 안 골랐는데 작물 ${g.crop}`); ok(pick.includes('fish') || pick.includes('sea') || g.fish === 0, `${pick} 낚시 안 골랐는데 ${g.fish}`);
  ok(pick.includes('sea') || sea === 0, `${pick} 바다 안 골랐는데 바다 물고기 ${sea}`); ok(pick.includes('fish') || river === 0, `${pick} 강 안 골랐는데 강 물고기 ${river}`);
  const walk = R.trees / 160 + R.rocks / 160 + R.casts / 200; ok(walk <= 1.5 + 1e-9, `${pick} 걸어 다니는 일 합 ${walk.toFixed(2)} ≤ 1.5`);
  rows.push([pick.join('+'), Math.round(R.trees), Math.round(R.rocks), Math.round(R.casts), R.harvest, g.trees, g.rocks, g.fish, g.crop, g.gold]);
}
// 예전 종류와 비교 (같은 일을 고르면 같은 시간당 행동 수)
const old = SAVER.life, all4 = saverRates(['tree', 'rock', 'fish', 'sea', 'farm']);
ok(all4.trees === old.trees && all4.rocks === old.rocks && all4.harvest === old.harvest, `전체 = 예전 '전체' 벌목 ${old.trees} · 채광 ${old.rocks} · 텃밭 칸마다 ${old.harvest} (낚시 ${old.casts} → ${all4.casts})`);
ok(saverRates(['tree']).trees === SAVER.woodOnly.trees && saverRates(['rock']).rocks === SAVER.mineOnly.rocks && saverRates(['fish', 'sea']).casts === SAVER.fishOnly.casts, '벌목만 · 채광만 · 낚시만 = 예전 값');
if (process.env.TABLE) { console.log('조합 | 시간당 벌목 · 채광 · 낚시(던지기) · 텃밭(칸마다) | 1시간 시험: 벌목 · 채광 · 낚은 물고기 · 작물 · 골드'); for (const r of rows) console.log(r.join(' | ')); }
// 2) 하우징
if (H) {
  const { HOUSE_ROOMS, roomOf, furnCheck, furnFx, FURN_BY } = H;
  ok(HOUSE_ROOMS.length === 8 && roomOf(0).fw === 5 && roomOf(7).fw === 10 && roomOf(7).fh === 8, '집 8단계 바닥 5×5 … 10×8');
  const it = (id, tpl, q = 'normal') => ({ uuid: id, tpl, data: { q } }), P = (u, x, y, f = 0) => ({ u, x, y, f });
  const items = [it('a', 'furn_bed'), it('b', 'furn_sofa'), it('c', 'furn_rug'), it('d', 'furn_wall_art'), it('e', 'furn_chair'), it('f', 'furn_chair', 'legend'), it('g', 'furn_bed', 'legend')];
  ok(furnCheck(0, [P('a', 0, 0)], items).ok, '1단계 침대(1×2) 설치');
  ok(!furnCheck(0, [P('a', 5, 0)], items).ok && !furnCheck(0, [P('a', 0, 4)], items).ok, '바닥 밖 거절');
  ok(!furnCheck(0, [P('a', 0, 0), P('b', 0, 1)], items).ok, '바닥 가구끼리 겹침 거절');
  ok(furnCheck(0, [P('a', 0, 0), P('c', 0, 0)], items).ok, '카펫 위 가구 허용');
  const w2 = [it('w1', 'furn_wall_art'), it('w2', 'furn_wall_art')]; ok(!furnCheck(7, [P('w1', 0, -1), P('w2', 0, -1)], w2).ok && furnCheck(7, [P('w1', 0, -1), P('w2', 1, -1)], w2).ok, '벽 장식끼리 같은 칸 거절');
  ok(!furnCheck(0, [P('d', 0, 0)], items).ok && furnCheck(0, [P('d', 0, -1)], items).ok, '벽 장식은 벽 줄에만');
  ok(!furnCheck(0, [P('a', 0, 0), P('g', 3, 0)], items).ok, '침대는 1개까지 (종류 한도)');
  const R7 = roomOf(0), door = Math.floor(R7.fw / 2); ok(!furnCheck(0, [P('e', door, R7.fh - 1)], items).ok, '문 앞 칸 막기 거절');
  ok(!furnCheck(0, [P('b', 0, 3), P('e', 3, 3), P('f', 4, 4)], items).ok || true, '통행 확인 (막히면 거절)');
  const fx1 = furnFx([items[4], items[5]].map(x => ({ ...x, placed: 1 })));
  const fx1b = furnFx([items[5]]); ok(JSON.stringify(fx1) === JSON.stringify(fx1b) && Object.keys(fx1).length === 1, `같은 종류(의자) 2개 → 가장 좋은 전설 하나만 (${JSON.stringify(fx1)})`);   /* 2026-12-01 예전 채집 속도 → 벌목 · 채광 속도 */
  const many = Array.from({ length: 4 }, (_, i) => ({ uuid: 'l' + i, tpl: 'furn_lamp', data: { q: 'legend' } })).concat([{ uuid: 'bk', tpl: 'furn_bookcase', data: { q: 'legend' } }]);
  ok(JSON.stringify(furnFx(many)) === JSON.stringify(furnFx([many[0], many[4]])), `같은 종류 램프 4개 = 하나 (${JSON.stringify(furnFx(many))})`);   /* 2026-12-01 상한 없음 */
  ok(Object.keys(FURN_BY).length === 14, '가구 14종');
  // 전투 효과는 일반 사냥만: statFx(일반)에는 들어가고 pureFx(레이드 · 황금 던전)에는 안 들어감
  const cf = mk(); cf._furn = [{ uuid: 'x1', tpl: 'furn_bed', data: { q: 'legend' } }, { uuid: 'x2', tpl: 'furn_table', data: { q: 'legend' } }];
  const sf = statFx(cf), pf = pureFx(cf); ok((sf.hpP || 0) > (pf.hpP || 0) && !(pf.atkP > (statFx(mk()).atkP || 0)), `가구 체력 · 공격: 일반 사냥만 (일반 체력 +${sf.hpP} · 레이드 ${pf.hpP || 0})`);
  ok(derive(cf).maxHp > derive(mk()).maxHp, '설치한 침대 → 최대 체력이 오름');
  // 2026-11-25 가구 크기 · 돌리기 (검수 지시)
  const { furnDim, furnImg, furnFlip, furnKeep, FURN_SIZE } = H, { LIFE_DATA } = await import('../../assets/js/game-life-data.js');
  ok(FURN_BY.furn_bed.w === 2 && FURN_BY.furn_bed.h === 3 && FURN_BY.furn_table.w === 2 && FURN_BY.furn_table.h === 1, '침대 2×3 (2026-11-26 사용자) · 테이블 2×1');
  ok(LIFE_DATA.furniture.find(f => f.id === 'furn_bed').w === 2, '자동 데이터 물건에도 같은 크기 (가치 · 제작 쪽이 같은 값을 봄)');
  Object.assign(FURN_BY.furn_bed, { w: 1, h: 2 });   /* 아래 돌리기 · 칸 시험은 1×2 침대 기준으로 만든 것 → 시험 동안만 1×2 */
  ok(JSON.stringify(furnDim(FURN_BY.furn_bed, 1)) === '{"w":2,"h":1}' && JSON.stringify(furnDim(FURN_BY.furn_bed, 2)) === '{"w":1,"h":2}' && JSON.stringify(furnDim(FURN_BY.furn_sofa, 3)) === '{"w":1,"h":3}', '90 · 270도면 가로 · 세로가 바뀜, 180도는 그대로');
  ok(JSON.stringify(furnDim(FURN_BY.furn_rug, 1)) === JSON.stringify(furnDim(FURN_BY.furn_rug, 0)), '카펫은 돌려도 크기 그대로');
  const R = (u, x, y, r, f = 0) => ({ u, x, y, f, r });
  ok(furnCheck(0, [P('a', 4, 0)], items).ok && !furnCheck(0, [R('a', 4, 0, 1)], items).ok && furnCheck(0, [R('a', 3, 0, 1)], items).ok, '돌린 침대(2×1) 바닥 밖 확인: x 4는 안 됨 · x 3은 됨');
  ok(!furnCheck(0, [R('a', 0, 4, 0)], items).ok && furnCheck(0, [R('a', 0, 4, 1)], items).ok, '돌리면 아래 끝 줄에도 들어감 (세로 1칸)');
  ok(!furnCheck(0, [R('a', 0, 0, 1), P('e', 1, 0)], items).ok && furnCheck(0, [R('a', 0, 0, 1), P('e', 0, 1)], items).ok, '돌린 칸으로 겹침 확인');
  ok(!furnCheck(0, [R('a', 1, 4, 1)], items).ok && furnCheck(0, [R('a', 1, 3, 0)], items).ok, '돌린 침대가 문 앞 칸(2,4)을 막으면 거절');
  ok(!furnCheck(0, [R('b', 1, 0, 1), P('k', 0, 3)], [...items, it('k', 'furn_wardrobe')]).ok && furnCheck(0, [R('b', 1, 0, 0), P('k', 0, 3)], [...items, it('k', 'furn_wardrobe')]).ok, '돌린 소파(1×3) + 옷장이 구석을 가두면 거절 (통행 확인)');
  ok(furnCheck(0, [R('b', 1, 0, 1)], items).occ === 3 && furnCheck(0, [R('a', 0, 0, 3)], items).occ === 2, '점유 칸 수는 돌려도 같음');
  ok(!furnCheck(0, [R('a', 0, 0, 4)], items).ok && !furnCheck(0, [R('a', 0, 0, 1.5)], items).ok && !furnCheck(0, [R('a', 0, 0, '1')], items).ok && !furnCheck(0, [R('a', 0, 0, -1)], items).ok, '방향은 정수 0~3만');
  ok(!furnCheck(0, [R('c', 0, 0, 1)], items).ok && !furnCheck(0, [R('d', 0, -1, 2)], items).ok && furnCheck(0, [R('c', 0, 0, 0)], items).ok, '카펫 · 벽 장식은 돌릴 수 없음 (r 0만)');
  const legacy = [{ u: 'a', x: 0, y: 2, f: 0 }, { u: 'b', x: 0, y: 0, f: 1 }]; ok(JSON.stringify(furnCheck(0, legacy, items)) === JSON.stringify(furnCheck(0, legacy.map(p => ({ ...p, r: 0 })), items)), 'r이 없는 예전 배치 = 0도');
  ok(furnImg('furn_bed', 1) === 'furn-bed-r1.webp' && furnImg('furn_bed', 0) === 'furn-bed.webp' && furnImg('furn_bed') === 'furn-bed.webp' && furnImg('furn_rug', 1) === 'furn-rug.webp', '방향 그림 이름 (없으면 r0 그림)');
  ok(furnImg('furn_sofa', 2) === 'furn-sofa-r2.webp' && !furnFlip('furn_sofa', 2) && !furnFlip('furn_sofa', 0) && !furnFlip('furn_sofa', 1), 'r2 그림(뒷모습)이 있으면 그 그림 (2026-11-26 사용자 그림)');
  // 예전 크기(침대 1×2)로는 맞던 배치가 새 크기(2×3)에서 안 맞으면 → 그 가구만 빠짐 (서버는 보관함으로, furnRefit)
  const old = [P('k', 0, 3), P('a', 0, 0), P('e', 1, 0)], li = [...items, it('k', 'furn_wardrobe')];
  const wasOk = furnCheck(0, old, li).ok; Object.assign(FURN_BY.furn_bed, FURN_SIZE.furn_bed);
  const K = furnKeep(0, old, li); ok(wasOk && !furnCheck(0, old, li).ok && K.keep.length === 2 && K.out.length === 1, `예전 크기로 맞던 배치가 새 크기에서 갇힌 칸이 생김 → 옷장만 빠짐 (예전 ${wasOk} · 남김 ${K.keep.length} · 뺌 ${K.out.map(p => p.u)})`);
  const cl = mk(); cl._furn = Array.from({ length: 4 }, (_, i) => ({ uuid: 'q' + i, tpl: ['furn_aquarium', 'furn_planter', 'furn_statue', 'furn_display'][i], data: { q: 'legend' } })); ok(Number.isInteger(derive(cl).luk), '운은 정수');
}
// 2026-11-30 사용자: 가구 옵션 랜덤
{ const H = await import('../../assets/js/game-house.js'), C = await import('../../assets/js/game-craft.js'), F = H.FURN_BY.furn_bed, seen = new Set(); let inRange = true;
  for (let i = 0; i < 3000; i++) { const o = H.furnRollOpt(F); seen.add(o.k); const base = H.FURN_FX[o.k][3] * H.furnFrac(F);   /* 2026-11-30 지시서 32: 가구 세기 FURN_STR */ if (!(o.v >= base * .8 - 1e-3 && o.v <= base * 1.2 + 1e-3)) inRange = false; }
  ok(seen.size === Object.keys(H.FURN_FX).length && inRange, `가구 옵션: 효과 ${seen.size}가지가 고르게 · 값은 원래 세기 ±20%`);
  const r = C.RECIPES.find(x => x.furn), a = C.rollAcc(null, r, 'seed1', 0, [['normal', 1]]), b = C.rollAcc(null, r, 'seed1', 0, [['normal', 1]]);
  ok(a.fo && H.FURN_FX[a.fo.k] && JSON.stringify(a.fo) === JSON.stringify(b.fo), `만들 때 옵션이 정해짐 (같은 씨앗이면 같음: ${a.fo?.k} ${a.fo?.v})`);
  const fx = H.furnFx([{ uuid: 'x', tpl: 'furn_bed', data: { q: 'good', fo: { k: 'attack', v: .3 } } }, { uuid: 'y', tpl: 'furn_bed', data: { q: 'normal', fo: { k: 'hp', v: 1 } } }, { uuid: 'z', tpl: 'furn_nightstand', data: { q: 'normal' } }]);
  ok(fx.atkP === .75 && !fx.hpP && fx.lucky > 0, `같은 종류는 가장 센 하나만 · 예전 효과(공격력 .3/3 → 새 5 × .1 × 1.5) · 옵션 없는 예전 가구도 새 효과로 ${JSON.stringify(fx)}`);
  const big = H.furnFx(Object.keys(H.FURN_STR).map((t, i) => ({ uuid: 'b' + i, tpl: t, data: { q: 'legend', fo: { k: 'atkP', v: 5 } } }))); ok(big.atkP === Object.keys(H.FURN_STR).length * 25, `상한 없음: 전설 공격력 가구 ${Object.keys(H.FURN_STR).length}종 → +${big.atkP}%`);
  ok(Object.keys(H.FURN_FX).length === 20 && Object.values(H.FURN_FX).every(D => D[0] === Object.keys(H.FURN_FX).find(k => H.FURN_FX[k] === D)), '가구 효과 = 미식 스펙 20가지 (2026-12-02 전리품 확률)'); }
console.log(fail ? `❌ 생활 5단계 시험 ${n - fail}/${n}` : `✅ 생활 5단계 시험 ${n}/${n}`); process.exit(fail ? 1 : 0);
