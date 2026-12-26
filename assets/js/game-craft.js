// 가공 · 제작 · 장신구 (2026-11-25 생활 대개편 4단계) — 화면(game.html)과 서버(game-worker)가 같이 씀
// 원본: 개발패키지 V1.1 02_상세규칙 [4] 제작 · [5] 장신구, 06_recipes · 07_accessories · 08_quality · 09_options · 10_slots (game-life-data.js)
// - 제작 숙련도 = 기존 생활 레벨 (따로 제작 레벨 없음). 실패 없음. 품질은 장신구만 6단계 (가공품 · 소모품은 품질 없음)
// - 주문할 때 재료 · 골드를 먼저 냄 (시작 전 취소만 돌려줌). 대기열은 공방 · 세공소 공용 3칸 (통합 생활 Lv.175부터 4칸), 한 번에 하나씩 차례로 (동시 제작 1개)
//   주문당 수량 1~20, 한 주문 안에서도 하나씩. 접속을 끊어도 시간으로 진행 (서버가 시각으로 계산)
// - 결과(품질 · 옵션)는 주문할 때 서버가 정한 씨앗(seed)과 순번으로 정해짐 → 다시 접속하거나 여러 번 받아도 같은 결과 (재추첨 불가)
// - 장신구 실물은 mk_items 한 곳에만 (경매장과 같은 표). 캐릭터에는 장착한 uuid만 (life.acc)
import { XMAS, xmWork, xmDone } from './game-xmas.js';
import { LIFE_DATA } from './game-life-data.js';
import { gmFx, LDISH } from './game-legend.js';   // 2026-11-26 전설 물고기 (표에 줄을 더함)
import { prepOfItem, MAT_BY, lifeState, lifeSum, rand01, hash32, ECON_V2, LIFE6 } from './game-life.js';
import { FISH_BY as FB_R, CROP_BY as CB_R, ACC_OPT, ACC_OPTS, accOptN, ACC_SLOTS, FOOD_BIG, LURES, FOOD_LIST, furnFxC, accFx, titleFx, skinFx, PET_ITEM, PET } from './game-rules.js';
import { FURN_BY as FURN_BY_HS, furnRollOpt } from './game-house.js';   // 2026-11-30 가구 옵션 랜덤

export const CRAFT = { queue: 3, queue175: 4, qtyMax: 9999, procMax: 9999,   /* 2026-12-19 사용자: 모든 제작소 한 번에 최대 9999개 (예전 1000) */ bag: 300, accBag: 300, salvage: .2 };   /* 2026-12-09 사용자: 가구 보관함을 가방에 합침 · 가구 가방 300 (넘으면 비울 때까지 가구 제작 못 함) */   /* 2026-12-04 사용자: 장신구 가방 300 (가구 가방 bag 100 그대로) */   /* 2026-12-02 사용자: 분해 30% → 20% */   // 2026-11-25 사용자: 가공은 주문당 100개까지 (V1.1은 20, 장신구는 20 그대로)
export const qtyMaxOf = r => (r?.uniq ? CRAFT.qtyMax : CRAFT.procMax);   // 2026-12-03 모두 1000 (예전 장신구 · 가구 20 · 가공 100)
export const FACS = { workshop: { n: '공방', i: '🪚', sk: 'wood' }, jeweler: { n: '세공소', i: '💎', sk: 'mine' }, restaurant: { n: '레스토랑', i: '🍽️', sk: 'fish' } };   // 2026-11-25 6단계 카페 요리 (요리 레벨은 따로 없음)
const FAC_OF = { 공방: 'workshop', 세공소: 'jeweler', 카페: 'restaurant' };   // 2026-11-28 사용자: 요리는 레스토랑 (자동 데이터의 fac '카페' 그대로 → 건물만 레스토랑)
export const ACC_BY = Object.fromEntries(LIFE_DATA.accessories.map(a => [a.id, a]));
export const QUALS = LIFE_DATA.quality;   // rough 조잡함 → legend 전설 (mul · margin · opts · p0 · p100)
export const QUAL_BY = Object.fromEntries(QUALS.map(q => [q.id, q]));
// 1차(phase 1) 제작법만: 가공 19 · 장신구 30 (가구 · 요리는 5 · 6단계)
// 2026-11-25 5단계: 가구 14종(공방, phase 2)도. uniq = 개별 아이템(장신구 · 가구, 품질 있음), furn = 가구(옵션 없음)
export const RECIPES = LIFE_DATA.recipes.filter(r => FAC_OF[r.fac] && (r.phase === 1 || (r.phase === 2 && r.type === '가구') || (r.phase === 3 && r.type === '소모품' && LIFE6.cook))).map(r => ({ ...r, bld: FAC_OF[r.fac], acc: r.type === '장신구', furn: r.type === '가구', uniq: r.type === '장신구' || r.type === '가구', hunt: Object.keys(r.in).some(id => /^(drop|boss)_/.test(id)) }));
// 2026-11-25 사용자: 아래 단계 가공품 → 위 단계로 승급 (모아 둔 목재 · 석재 쓸 곳). V1.1 표에 없는 추가 제작법 (보고서에 적음)
// 기준 원가가 바로 만드는 것(그 단계 원물)보다 늘 비싸게 (×1.14~1.44) → 승급으로 이익이 나지 않음. 레벨 조건 · 숙련 가중치는 바로 만드는 제작법과 같음
// 2026-11-25 6단계 (GPT): 경제 재조정 뒤 승급 원가 = 바로 만들기의 1.15~1.4배로 다시 맞춤 (ECON_V2 꺼짐이면 예전 값)
const UPG = ECON_V2 ? [['make_up_fine_plank', 'make_fine_plank', { plank: 30, wood: 60 }, 100], ['make_up_special_plank', 'make_special_plank', { fine_plank: 9, wood: 200 }, 300],
  ['make_up_fine_ingot', 'make_fine_ingot', { ingot: 11, stone: 60 }, 300], ['make_up_special_ingot', 'make_special_ingot', { fine_ingot: 18, stone: 200 }, 1000]]
  : [['make_up_fine_plank', 'make_fine_plank', { plank: 20, wood: 30 }, 100], ['make_up_special_plank', 'make_special_plank', { fine_plank: 4, wood: 60 }, 300],
  ['make_up_fine_ingot', 'make_fine_ingot', { ingot: 4, stone: 30 }, 300], ['make_up_special_ingot', 'make_special_ingot', { fine_ingot: 7, stone: 100 }, 1000]];
// 2026-11-25 6단계 (GPT 4번): 비싼 원물 대체 제작법 = 개당 원가가 정규 제작법의 1.0~1.25배가 되게 수량 조정 (바뀐 재료 값 기준)
const ALT_FIX = { make_ingot_iron: { in: { iron: 4 }, qty: 2 }, make_fine_ingot_gold: { qty: 2 }, make_cloth_drop_mine: { qty: 8 }, make_special_plank_gold: { in: { gold_wood: 1 }, qty: 3 } };
if (ECON_V2) for (const r of RECIPES) if (ALT_FIX[r.id]) Object.assign(r, ALT_FIX[r.id], { alt: 1 });
// 2026-12-08 사용자: 일반 판자 · 일반 주괴(구리 · 철광석) · 벽돌 가공 속도 1.5배 (시간 ÷1.5 → 직접 주문 · 알바 모두)
export const FAST2 = new Set(['make_plank', 'make_ingot', 'make_ingot_iron', 'make_brick']);
for (const r of RECIPES) if (FAST2.has(r.id)) r.sec = r.sec / 1.5;
// 2026-12-26 사용자: 수액도 공방 가공으로 (목재를 많이 써서). 목재 100 → 수액 1: 나무를 베면 수액 1개에 목재 약 76개가 같이 나옴 (운영 누적) → 그보다 비싸게, 수액 값(800)은 그대로
RECIPES.splice(RECIPES.findIndex(r => r.id === 'make_plank') + 1, 0, { ...RECIPES.find(r => r.id === 'make_plank'), id: 'make_sap', n: '수액 짜기', in: { wood: 100 }, fee: 20, sec: 10, out: 'sap', qty: 1 });
export const UPG_IDS = new Set(UPG.map(u => u[0]));
for (const [id, base, inn, fee] of UPG) { const B = RECIPES.find(r => r.id === base); if (!B) continue; const from = Object.keys(inn)[0];
  RECIPES.push({ ...B, id, in: inn, fee, sec: 20, n: `${MAT_BY[B.out]?.n || B.out} (${MAT_BY[from]?.n || from}로 승급)`, up: 1, hunt: false }); }
// 2026-11-25 7단계: 특수 미끼 · 특수 비료 (카페, V1.1 표에 없는 추가 제작법). 남아도는 식재료를 많이 씀. 2026-12-03 사용자: 한 번 만들면 미끼 30개 / 비료 20개 (1개 = 1번, game-rules.js LURES pack)
// 값 = 이 제작법 원가 그대로 (아래 recB) → 만들어 팔아도 이익 없음. 분해 없음 (스택 아이템)
export const LURE_RECIPES = [['make_lure_bait', 'lure_bait', { fish_common: 30, grain: 20, sap: 1 }, 500], ['make_lure_bait_gold', 'lure_bait_gold', { fish_rare: 5, fruit: 15, fiber: 2, sap: 3 }, 2000],   /* 2026-12-01 사용자: 전설 확률 ×1.3을 더한 만큼 재료 · 제작비를 더 받음 (예전 2 · 6 · 1 · 2, 1000) */   /* 2026-11-30 지시서 33: 반짝 미끼 재료 고급 생선살 10 → 2 · 과일 20 → 6 (10단계 수입 ÷ 포기한 원물 판매가 1.63, plan/경제검증/G_최종/g2) */
  ['make_lure_fert', 'lure_fert', { vegetable: 30, grain: 20, fiber: 1 }, 500], ['make_lure_fert_gold', 'lure_fert_gold', { fruit: 20, vegetable: 20, fiber: 3, sap: 2 }, 2000],
  /* 2026-12-26 씨앗: 20개에 10만 골드 (1개 5천 = 최고 장비 한 칸 평균 수입 약 3만 8천의 13%) */
  ['make_lure_seed_veg', 'lure_seed_veg', { vegetable: 20, fiber: 1 }, 100000], ['make_lure_seed_fruit', 'lure_seed_fruit', { fruit: 20, fiber: 1 }, 100000], ['make_lure_seed_grain', 'lure_seed_grain', { grain: 20, fiber: 1 }, 100000]];   /* 2026-12-01 사용자: 예전 8 · 8 · 2 · 1, 1000 */   // 2026-11-30 지시서 33: 반짝 비료 과일 25 → 8 · 채소 30 → 8 (10단계 1.71)
for (const [, out] of LURE_RECIPES) if (MAT_BY[out] && LURES[out]) MAT_BY[out].n = LURES[out].n;   // 2026-12-01 사용자: 이름에 횟수 (특수 미끼 ×30)
if (LIFE6.cook) for (const [id, out, inn, fee] of LURE_RECIPES) RECIPES.push({ id, n: MAT_BY[out]?.n || out, fac: '카페', phase: 3, in: inn, fee, sec: 20, min: 0, w: { fish: .5, farm: .5 }, out, qty: LURES[out]?.pack || 1, type: '소모품', bld: 'restaurant', acc: false, furn: false, uniq: false, hunt: false, lure: 1 });
// 🍱 2026-12-01 사용자: 대용량 음식 = 레스토랑 제작법 (일반 요리처럼 주문 → 대기열). 같은 음식 10개 → 1개, 효과 그대로 · 2시간 (game-rules FOOD_BIG)
//   재료 표에도 넣음 (matAdd가 MAT_BY만 받음). 요리 경험치 있음 · 경매장 거래 됨 (사용자), '요리 하나 더'만 없음 (공짜로 늘어나지 않게)
if (LIFE6.cook) for (const F of LIFE_DATA.food) { if (F.legend) continue; const base = RECIPES.find(r => r.out === F.id && r.bld === 'restaurant'), m = MAT_BY[F.id]; if (!base || !m) continue; const id = F.id + '_big';
  MAT_BY[id] = { ...m, id, n: '대용량 ' + m.n, v: m.v * FOOD_BIG.n, v0: m.v * FOOD_BIG.n, big: F.id };
  RECIPES.push({ id: 'make_big_' + F.id, n: '대용량 ' + m.n, fac: '카페', phase: 3, in: { [F.id]: FOOD_BIG.n }, fee: 0, sec: base.sec * 2, min: base.min, w: base.w, out: id, qty: 1, type: '소모품', bld: 'restaurant', acc: false, furn: false, uniq: false, hunt: false, big: 1 }); }
// 🐾 2026-12-11 사용자: 펫 용품 (1회용). 재료는 지금 안 쓰이고 쌓이는 것만 (plan/펫-소모품-기획.md: 남는 양의 70~85%를 빨아들이게)
//   과일 · 고급 주괴 · 특수 주괴 · 마력목은 이미 모자라서 안 씀. 목걸이 = 상위 세공석 5종 중 아무거나 · 꾸러미 = 사냥터 10곳 전리품 중 아무거나 (제작법이 여러 개, 결과는 같은 물건)
export const PET_RECIPES = [
  // 2026-12-13 사용자: 재료 다시 (서버 경제 기록 12-09 → 12-13, 4일 · 62명의 하루 남는 양) — 잘 안 쓰고 쌓이는 자원 위주, 12시간 용품은 크게 (plan/펫-소모품-기획.md 7번) → 같은 날 사용자: 너무 많음 → 생활러가 대량 생산해 팔 수 있게 처음 값의 약 10%로
  //   하루 1명 = 쿠키 4 · 육포 1 · 정식 0.5 · 공 · 삑삑이 · 샴푸 · 목걸이 각 1, 펫 쓰는 18명이 남는 양의 약 50~90%를 씀
  ['make_pet_cookie', 'pet_cookie', 'restaurant', { grain: 15, sap: 4, vegetable: 30 }, 100, 20, '펫 바삭 쿠키'],
  ['make_pet_jerky', 'pet_jerky', 'restaurant', { fish_common: 60, fish_rare: 20, grain: 5 }, 150, 40, '펫 쫀득 육포'],
  ['make_pet_feast', 'pet_feast', 'restaurant', { fish_rare: 80, fish_common: 40, vegetable: 150, grain: 30 }, 500, 90, '펫 든든 정식'],
  ['make_pet_ball', 'pet_ball', 'workshop', { brick: 150, stone: 800, plank: 60, fiber: 10 }, 2000, 180, '통통 장난감 공'],
  ['make_pet_squeak', 'pet_squeak', 'workshop', { brick: 100, wood: 500, resin: 8, cloth: 1 }, 2000, 180, '말랑 삑삑이'],
  ['make_pet_shampoo', 'pet_shampoo', 'jeweler', { pearl: 4, cut_quartz: 4, fiber: 10, resin: 4 }, 3000, 240, '반짝 거품 샴푸'],
  // 2026-12-13 사용자: 세공석마다 값이 너무 달라(자수정 4.5만 · 루비 등 7만 · 다이아몬드 48만) 개수로 맞출 수 없음 → 잘 안 쓰는 자수정 세공석 하나로만
  ['make_pet_neck', 'pet_neck', 'jeweler', { cut_amethyst: 1, pearl: 2, ingot: 10, fiber: 10 }, 2000, 240, '딸랑 방울 목걸이'],
  // 2026-12-12 사용자: 세공소에서 🎟️ 펫 외형 뽑기권 (안 쓰고 쌓이는 사냥 · 보스 전리품 + 진주 · 수정 세공석, 일부러 어렵게: 30분 · 10만 골드 · 세공소 잠금 분야(채광) Lv.30)
  ...['plain', 'forest', 'canyon', 'factory', 'mine', 'swamp', 'volcano', 'snow', 'clock', 'library'].map(f => ['make_pet_gt_' + f, 'pet_gt', 'jeweler', { ['drop_' + f]: 400, ['boss_' + f]: 80, pearl: 60, cut_quartz: 80 }, 100000, 1800, `펫 외형 뽑기권 (${MAT_BY['drop_' + f]?.n || f} 사용)`]),
];
export const PET_GT = { id: 'pet_gt', n: '펫 외형 뽑기권', i: '🎟️', min: 30 };
// 2026-12-11 사용자: 펫샵 공개 전엔 진짜 사이트 화면에 펫 용품 제작법 · 재료를 아예 넣지 않음 (공방 · 레스토랑 목록에 보였음).
//   서버(location 없음)와 이 컴퓨터 테스트 서버(localhost)에서만 넣음. 서버는 craftOrderH가 관리자만 받음
const PET_CRAFT_ON = !PET.dev || typeof location === 'undefined' || !/(^|\.)kimchibok\.(com|pages\.dev)$/.test(location.hostname || '');   /* 진짜 사이트 주소(kimchibok.com · *.kimchibok.pages.dev)만 뺌 */
if (PET_CRAFT_ON) MAT_BY[PET_GT.id] ||= { id: PET_GT.id, n: PET_GT.n, type: '소모품', v: 0, v0: 0, phase: 3, img: `item-${PET_GT.id}.webp`, pet: 1, i: PET_GT.i };
if (PET_CRAFT_ON) for (const I of Object.values(PET_ITEM)) MAT_BY[I.id] ||= { id: I.id, n: I.n, type: '소모품', v: 0, v0: 0, phase: 3, img: `item-${I.id}.webp`, pet: 1, i: I.i };
if (PET_CRAFT_ON) for (const [id, out, bld, inn, fee, sec, n] of PET_RECIPES) RECIPES.push({ id, n, fac: bld === 'restaurant' ? '카페' : bld === 'jeweler' ? '세공소' : '공방', phase: 3, in: inn, fee, sec, min: out === PET_GT.id ? PET_GT.min : 0, w: {}, out, qty: 1, type: '소모품', bld, acc: false, furn: false, uniq: false, hunt: false, pet: 1 });
// 2026-12-16 사용자: 🔧 장신구 연장 도구 (세공소 가공) — 한 번 쓰면 +7일, 필요 개수 = 장신구 평가 가치 ÷ 10만 (최소 1, accExtN). 분해하면 25% 확률로 가치 ÷ 20만 개 (accExtDrop).
//   재료 = 일반 주괴 6 + 수정 세공석 1 (약 1.6만 골드어치). 경매장 · 길드 거래 (phase 3 소모품)
export const ACC_EXT_TOOL = { id: 'acc_ext', n: '장신구 연장 도구', i: '🔧', v: 15800, per: 100000, drop: .25, dropPer: 200000 };
export const ACC_EXT_MAT = MAT_BY[ACC_EXT_TOOL.id] ||= { id: ACC_EXT_TOOL.id, n: ACC_EXT_TOOL.n, type: '소모품', v: ACC_EXT_TOOL.v, v0: ACC_EXT_TOOL.v, phase: 3, img: 'item-acc_ext.webp', i: ACC_EXT_TOOL.i };
RECIPES.push({ id: 'make_acc_ext', n: ACC_EXT_TOOL.n, fac: '세공소', phase: 3, in: { ingot: 6, cut_quartz: 1 }, fee: 500, sec: 300, min: 0, w: {}, out: ACC_EXT_TOOL.id, qty: 1, type: '소모품', bld: 'jeweler', acc: false, furn: false, uniq: false, hunt: false });
// 화면 이름: 데이터 이름이 id 그대로인 가공 제작법은 결과물 이름으로, 같은 결과물의 다른 제작법은 (주재료 이름) 붙임
for (const r of RECIPES) { const first = RECIPES.find(q => q.out === r.out), base = ACC_BY[r.out]?.n || MAT_BY[r.out]?.n || r.out, alt = first !== r, k = Object.keys(r.in).find(id => !(id in first.in)) || Object.keys(r.in)[0], main = MAT_BY[k]?.n || k;
  if (/^[a-z_]+( 대체 제작)?$/.test(r.n) || /대체$|형$/.test(r.n)) r.n = alt ? `${base} (${main} 사용)` : base; }
// 2026-12-16 사용자: 특수 주괴를 조금 쉽게 (진짜 서버 누적: 미스릴 3개로 1,138개 · 고급 주괴 18개 승급으로 562개, 미스릴은 은의 약 1/14) → 미스릴 3 → 2 (+50%), 승급 고급 주괴 18 · 석재 200 → 12 · 150 (재료값 25.4만 → 17만, 결과 21.1만보다 싸짐)
for (const r of RECIPES) { if (r.id === 'make_special_ingot') r.in = { mithril: 2 }; else if (r.id === 'make_up_special_ingot') r.in = { fine_ingot: 12, stone: 150 }; }
export const REC_BY = Object.fromEntries(RECIPES.map(r => [r.id, r]));
// 2026-11-27 사용자: 🌟 전설 요리 (전설 물고기 1 + 전설 채소 · 과일 1)도 레스토랑 대기열에서 오래 (30분). RECIPES에는 없음 (요리 목록에 안 나옴) — 결과(어떤 요리인지)는 받을 때 서버가 정함
export const LD_SEC = 1800, LD_LV = 40;   // 2026-11-27 사용자: 전설 요리는 요리 Lv.40부터
REC_BY.make_ldish = { id: 'make_ldish', n: '전설 요리', bld: 'restaurant', fac: '카페', sec: LD_SEC, in: {}, fee: 0, qty: 1, out: 'ldish', ld: 1, uniq: false, min: LD_LV, w: { fish: .5, farm: .5 }, type: '요리' };
// 2026-11-25 6단계: 재료 값이 바뀌었으니 가공품 · 장신구 · 가구 · 요리 기준 가치를 다시 계산 (배율을 또 곱하지 않음)
// 가공품 = 정규 제작법(그 결과물의 첫 제작법 = 가장 싼 원물) 원가 ÷ 결과 수. 대체 · 승급 제작법으로 만들어도 같은 값 (02 [9])
// 장신구 · 가구 · 요리 = 첫 제작법 원가 B (장신구 품질 · 옵션 배율은 경매장 mkValue에서)
if (ECON_V2) {
  for (const r of RECIPES) if (!r.uniq && !r.up && MAT_BY[r.out]?.type === '가공품' && RECIPES.find(q => q.out === r.out) === r) MAT_BY[r.out].v = Math.round((Object.entries(r.in).reduce((a, [id, q]) => a + (id === 'wood' ? 20 : id === 'stone' ? 30 : MAT_BY[id]?.v || 0) * q, 0) + r.fee) / (r.qty || 1));
  for (const r of RECIPES) if (r.uniq || MAT_BY[r.out]?.food) { const first = RECIPES.find(q => q.out === r.out); if (first !== r) continue; const B = Object.entries(r.in).reduce((a, [id, q]) => a + (id === 'wood' ? 20 : id === 'stone' ? 30 : MAT_BY[id]?.v || 0) * q, 0) + r.fee;
    const T = ACC_BY[r.out] || LIFE_DATA.furniture.find(f => f.id === r.out) || LIFE_DATA.food.find(f => f.id === r.out); if (T) { T.v0 ??= T.v; T.v = B; } if (MAT_BY[r.out]?.food) MAT_BY[r.out].v = B; }
}
const matV = id => (id === 'wood' ? 20 : id === 'stone' ? 30 : MAT_BY[id]?.v || 0);
// 완성품 기준 원가 B = 넣은 재료의 기준 가치 합 + 제작비 (가공품의 결과 가치는 표의 고정값)
export const recB = r => Object.entries(r.in).reduce((a, [id, q]) => a + matV(id) * q, 0) + r.fee;
for (const r of RECIPES) if (r.lure && MAT_BY[r.out]) { r.std = recB(r); MAT_BY[r.out].v = MAT_BY[r.out].v0 = Math.round(recB(r) / (r.qty || 1)); }   // 7단계 특수 미끼 · 비료 값 = 원가
for (const r of RECIPES) if (r.pet) { r.std = recB(r); const m = MAT_BY[r.out]; if (m && (!m.v || recB(r) < m.v)) m.v = m.v0 = recB(r); }   // 2026-12-11 펫 용품 값 = 가장 싼 제작법의 원가
// 2026-11-27 사용자: 제작 레벨 (가구 제작 · 장신구 제작 · 요리). 제작법 잠금 = 그 제작 레벨 (가공품은 예전처럼 벌목 · 채광 레벨)
export const CRAFT_OF = { workshop: 'furn', jeweler: 'acc', restaurant: 'cook' };   // 건물 → 제작 분야 (시간 줄임 · 경험치)
export const recSk = r => (r.furn ? 'furn' : r.acc ? 'acc' : r.bld === 'restaurant' ? 'cook' : FACS[r.bld].sk);   // 잠금에 쓰는 분야
export const recLv = (c, r) => lifeState(c)[recSk(r)].lv;
export const recOpen = (c, r) => recLv(c, r) >= r.min;
export const craftLv = (c, r) => lifeState(c)[CRAFT_OF[r.bld]]?.lv || 0;
// 숙련 혜택: 제작 시간 Lv.100 −30% (그 건물 모든 제작법, 주문할 때 정함) · 품질 (가구 · 장신구, recSkill) · 요리 하나 더 (Lv.100 30%, 받을 때)
export const CRAFT_LV = { time: .3, cookMore: .3, qual: .6, legendAt: 40, xp: { furn: .2, acc: .2, cook: .3, proc: .03 }, ldXp: 60,   /* 2026-12-02 사용자: 공방 · 세공소 가공품 경험치가 너무 많음 → 1/10 (.3 → .03, 가구 · 장신구 · 요리는 그대로) */   /* 2026-11-30 사용자: 요리 · 가구 · 장신구 제작 레벨이 너무 잘 오름 → 경험치 1/10 (낚시 1시간쯤과 비슷하게) */ retro: { crF: 40, crA: 60, lv: 50 } };
// 🍽️ 2026-12-01 사용자: 음식 도감 = 찾은 숨겨진 전설 레시피(life.ldr) + 먹어 본 일반 요리(cnt.fu_, 대용량 빼고). FOOD_DEX.per개마다 요리 제작 속도 +FOOD_DEX.spd%
export const FOOD_DEX = { per: 5, spd: 2 };
export const foodDexN = c => { const R = c?.life?.ldr || {}, C = c?.life?.cnt || {}; return LDISH.filter(d => R[d.id]).length + FOOD_LIST.filter(F => !F.big && (C['fu_' + F.id] || C['fu_' + F.id + '_big'])).length; };
export const foodDexMax = () => LDISH.length + FOOD_LIST.filter(F => !F.big).length;
export const foodDexSpd = c => Math.floor(foodDexN(c) / FOOD_DEX.per) * FOOD_DEX.spd;
// 2026-12-08 사용자: 가공품(공방 = 가구 제작 레벨, 세공소 = 장신구 제작 레벨) 속도 = 1 + 레벨 × 0.5% (PROC_LV) → Lv.100 1.5배 (예전 −30%). 가구 · 장신구 · 요리는 그대로 −30%
export const procCraft = r => !!r && !r.uniq && !r.ld && (r.bld === 'workshop' || r.bld === 'jeweler');
export const PROC_LV = .5;   // 레벨 1당 가공 속도 +0.5% (Lv.100 +50%)
export const craftLvMul = (c, r) => { const lv = Math.min(100, craftLv(c, r)); return procCraft(r) ? 1 / (1 + PROC_LV * lv / 100) : 1 - CRAFT_LV.time * lv / 100; };
export const craftTimeMul = (c, r) => (c?.gfx?.xm ? XMAS.craft : 1) * craftLvMul(c, r) / (1 + ((K => (gmFx(c)[K] || 0) + (furnFxC(c)[K] || 0) + (accFx(c)[K] || 0) + (titleFx(c)[K] || 0) + (skinFx(c)[K] || 0))(r.furn ? 'furnSpd' : r.acc ? 'accSpd' : r.bld === 'restaurant' ? 'cookSpd' : '') + (r.bld === 'restaurant' && !r.furn && !r.acc ? foodDexSpd(c) : 0)) / 100);   // 2026-12-01 미식 스펙 · 음식 도감   // 2026-12-01 미식 스펙 가구 · 장신구 · 요리 제작 속도 (가공품은 없음)
export const albaTimeMul = (c, r) => craftTimeMul(c, r) / (c?.gfx?.xm ? XMAS.craft : 1);   // 알바에 저장하는 시간 배율: 크리스마스 몫은 빼고 (알바는 xmDone이 기간 안에서만 2배, 안 빼면 4배가 되고 기간 뒤에도 남음)
export const cookMoreP = c => CRAFT_LV.cookMore * Math.min(100, lifeState(c).cook.lv) / 100;
// 경험치 (한 번 만들 때): 원가^0.4 × 분야 배율 → 보통 가구 약 120 · 장신구 약 330 · 요리 약 70 · 가공품은 30%
export const craftXp = r => { if (r.ld) return CRAFT_LV.ldXp; const k = r.uniq ? recSk(r) : r.bld === 'restaurant' ? 'cook' : 'proc'; return Math.max(1, Math.round(Math.pow(recB(r) / (r.uniq ? 1 : 1), .4) * CRAFT_LV.xp[k])); };
// 품질 확률: 08_quality 초보(p0) → 최고(p100) 선형 보간. 숙련도 = 제작법 skill_weights로 생활 레벨 가중 평균
export const recSkill = (c, r) => { const st = lifeState(c); let s = 0, w = 0; for (const [k, v] of Object.entries(r.w)) { s += (st[k]?.lv || 0) * v; w += v; } const g = w ? s / w : 0; return r.uniq ? CRAFT_LV.qual * craftLv(c, r) + (1 - CRAFT_LV.qual) * g : g; };   // 2026-11-27 가구 · 장신구 품질 = 제작 레벨 60% + 재료 쪽 생활 레벨 40%
export function qualOdds(c, r) {
  const s = Math.max(0, Math.min(100, recSkill(c, r))) / 100;
  const unlock = CRAFT_LV.legendAt, level = Math.min(100, craftLv(c, r));
  const legendScale = r.furn || r.acc ? Math.max(0, level - unlock + 1) / (101 - unlock) : 1;
  const raw = QUALS.map(q => [q.id, Math.max(0, q.p0 + (q.p100 - q.p0) * s) * (q.id === 'legend' ? legendScale : 1)]);
  const sum = raw.reduce((a, x) => a + x[1], 0) || 1;
  return raw.map(([k, p]) => [k, p / sum]);
}
// 씨앗 → 그 순번의 난수 (같은 씨앗 · 순번이면 늘 같은 값)
const rngOf = key => { let i = 0; return () => rand01(`${key}|${i++}`); };
// 장신구 한 개 굴리기: 품질 → 옵션 개수(품질) → 옵션 (가중 비복원: 기본 1, 부위 선호 ×1.5, 장신구 성향(전투/생활) ×1.5, 사냥 소재 대체 제작법은 전투 ×1.5로 성향을 대신) → 수치 min~max 균등 0.01
// 2026-11-30 지시서 32 (P1): 장신구 옵션 수치 × 재료 등급 배율 (시험 초기값). 결과물마다 등급을 정해 둠 → 대체 제작법(싼 재료 · 전리품)으로 만들어도 같은 물건은 같은 등급
//   z(등급 표시 · 평가용 굴림 0~1)는 배율과 상관없이 그대로. 이미 가진 장신구는 안 바뀜 (만들 때 수치가 정해짐)
export const ACC_TIER_MUL = { 1: .5, 2: .65, 3: .8, 4: .9, 5: 1 };
export const ACC_TIER = { ring_copper: 1, neck_quartz: 1, ear_copper: 1, brace_wood: 1, ring_ruby: 2, ring_emerald: 2, ring_amber: 2, ring_tusk: 2, neck_sapphire: 3, ear_amethyst: 2,
  neck_canyon: 3, ear_ember: 3, brace_cobra: 3, brace_moon: 3, ring_diamond: 4, brace_clock: 4, neck_star: 4, ear_library: 5, ring_world: 4, neck_abyss: 5 };   /* 2026-12-14 생활형 상위 장신구 */
export const ACC_TIER_K = id => ACC_TIER_MUL[ACC_TIER[id] || 1];
export const ACC_COMBAT_W = 6;
// 2026-12-20 사용자: 테마 옵션이 더 잘 뜨게 (전투형 전투 옵션 약 64% → 80%, 생활형 생활 옵션 약 67% → 80%) · 균형형은 전투 · 생활이 반반으로 시작해 번갈아 섞임
export const ACC_FOCUS_W = (focus, g) => focus === 'combat' ? (g === 'combat' ? ACC_COMBAT_W : 1) : focus === 'life' ? (g === 'life' ? 3 : 1) : focus === 'balanced' ? (g === 'combat' ? 1.6 : 1) : 1;
// 2026-12-20 사용자: 높은 품질일수록 수치 바닥을 올림 (굴림 0~1을 바닥 ~ 1로) · 전설은 두 번 굴려 높은 쪽
export const ACC_Q_FLOOR = { rough: 0, normal: 0, good: .08, great: .15, master: .25, legend: .4 };
export function rollAcc(c, r, seed, k, odds = qualOdds(c, r)) {
  const R = rngOf(`${seed}|${k}`), A = ACC_BY[r.out], x = R(); let a = 0, q = odds.findLast(([, p]) => p > 0)?.[0] || 'normal';
  for (const [id, p] of odds) { a += p; if (x < a) { q = id; break; } }
  if (r.furn) return { q, o: [], fo: FURN_BY_HS[r.out] ? furnRollOpt(FURN_BY_HS[r.out], R) : undefined, b: recB(r), r: r.id };   // 가구: 품질 + 2026-11-30 랜덤 옵션 하나 (furnRollOpt)
  const focus = r.hunt ? 'combat' : A.focus, pool = ACC_OPTS.map(o => [o, (o.fav === A.slot ? 1.5 : 1) * ACC_FOCUS_W(focus, o.group)]), o = [], leg = q === 'legend', fl = ACC_Q_FLOOR[q] || 0;   /* 2026-12-16 민들래: 사냥형에 생활 옵션이 잘 뜸 (전투 7종 < 생활 11종이라 사냥형도 전투 48%) → 사냥형만 전투 가중치 1.5 → 3 */
  for (let n = QUAL_BY[q].opts; n > 0 && pool.length; n--) {
    const tot = pool.reduce((s, p) => s + p[1], 0), pick = () => { let y = R() * tot, i = 0; for (; i < pool.length - 1; i++) { y -= pool[i][1]; if (y < 0) break; } return i; };
    let i = pick(); if (leg) { const j = pick(); if (pool[j][1] > pool[i][1]) i = j; }   /* 2026-12-20 사용자: 전설은 옵션도 두 번 뽑아 테마에 더 맞는 쪽 */
    const [[O]] = pool.splice(i, 1), r0 = leg ? Math.max(R(), R()) : R(), q0 = fl + (1 - fl) * r0, v = Math.round((O.min + q0 * (O.max - O.min)) * ACC_TIER_K(r.out) * 100) / 100; o.push({ k: O.id, v, z: Math.round(q0 * 1000) / 1000 });
    if (focus === 'balanced') for (const p of pool) if (p[0].group === O.group) p[1] *= .45;   /* 균형형: 방금 나온 쪽(전투/생활)은 다음에 덜 → 섞여 나옴 */
  }
  return { q, o, b: recB(r), r: r.id, v2: 1 };   /* 2026-12-16 ×2.5 범위로 굴린 장신구 표시 (accOptsOf가 다시 곱하지 않게) */
}
// 대기열: life.cq = [{ id, r, n(수량), at(주문 시각), seed, got(받은 수), npc(NPC 출처 재료 비율) }]
// 2026-11-25 사용자: 공방 · 세공소 대기열을 따로 (V1.1은 공용 한 줄). 건물마다 칸 수 cqCap, 건물마다 앞 주문이 끝나야 다음 주문 시작 → 두 건물은 동시에 만듦
// 2026-12-05 사용자: 🧑‍🔧 알바 — 공방 · 세공소 · 레스토랑에서 가공품(요리) 하나를 맡기면 원래 시간 × 5로 하나씩 계속 만듦.
//   재료 · 골드는 하나가 다 만들어질 때 내 것에서 씀 → 다음 하나를 만들 재료가 없으면 멈춤. 다 만든 것은 모아 뒀다가 [받기]
//   저장 life.alba[건물] = { r: 제작법, at: 지금 만드는 하나를 시작한 때, n: 모인 개수(받기 전), on: 1 일하는 중, why: 'mat' 재료 부족 · 'stop' 그만둠, spd: 시간 배율 }
//   화면과 서버가 같은 albaRun으로 계산 (서버는 요청마다 albaSettle로 실제 재료를 씀)
export const ALBA = { mul: 5 };
export const albaOk = (r, bld) => !!r && r.bld === bld && !r.uniq && !r.ld;
export const albaUnit = (r, spd) => Math.max(1000, Math.round((r?.sec || 10) * 1000 * ALBA.mul * (spd || 1)));
export const albaMore = (c, r, used = {}, fee = 0) => Math.max(0, Math.min(...Object.entries(r.in).map(([id, q]) => Math.floor((haveOf(c, id) - (used[id] || 0)) / q)), r.fee ? Math.floor((Math.floor(c?.gold || 0) - fee) / r.fee) : Infinity));
// 🍽️ 레스토랑 알바 = 재료 손질 (2026-12-05 사용자): 물고기 · 작물 등급을 체크하면 가방에서 그 등급을 하나씩 10초마다 손질
//   저장 life.alba.restaurant = { prep: { f: [등급…], c: [등급…] }, at, n: 손질한 수(받기 전), acc: { 식재료: 개수 }, on, why }
//   싼 것부터 (값 p 작은 순). 창고 · 가방 밖 것은 안 씀. 받을 때 식재료로
export const PREP_ALBA = { sec: 10, grades: ['normal', 'rare', 'legend'] };
// 🔁 2026-12-22 사용자: 레스토랑 재료 교환 (옆 식당) — 생선살은 생선살끼리, 작물은 작물끼리만. swapN(줄 것, 받을 것) = 받을 것 1개에 드는 개수 (0 = 못 바꿈)
//   일반 생선살 5 → 희귀 1 · 희귀 1 → 일반 1 · 채소 · 과일 · 곡물끼리 3 → 1. 돌려 바꿔도 처음보다 늘지 않게
export const SWAP = { ids: ['fish_common', 'fish_rare', 'vegetable', 'fruit', 'grain'], fish: ['fish_common', 'fish_rare'], max: 99999 };
export const swapN = (a, b) => (a === b || !SWAP.ids.includes(a) || !SWAP.ids.includes(b) || SWAP.fish.includes(a) !== SWAP.fish.includes(b) ? 0 : a === 'fish_rare' ? 1 : a === 'fish_common' ? 5 : 3);
export const PREP_BOOT = { id: 'f15', P: { to: 'drop_plain', n: 1 } };   // 2026-12-14 낡은 장화 분해 = 야생 가죽 1 (낚시점 분해와 같음)
export const prepAlbaList = (c, g) => {
  const L = c?.life || {}, out = [], gf = new Set(g?.f || []), gc = new Set(g?.c || []);
  for (const it of L.fbag || []) { const f = FB_R[it.id]; if (f && gf.has(f.grade) && (prepOfItem('fish', it.id) || it.id === PREP_BOOT.id)) out.push({ t: 'f', k: +it.k, id: it.id, p: +it.p || 0 }); }   /* 2026-12-14 사용자: 일반 물고기를 고르면 낡은 장화도 분해 (→ 야생 가죽) */
  for (const it of L.farm?.bag || []) { const x = CB_R[it.id]; if (x && gc.has(x.grade) && prepOfItem('crop', it.id)) out.push({ t: 'c', k: +it.k, id: it.id, p: +it.p || 0 }); }
  return out.sort((a, b) => a.p - b.p || a.k - b.k);
};
function prepAlbaRun(c, A, now) {
  // 2026-12-05 사용자: 손질할 게 떨어져도 멈추지 않고 기다림 (why 'wait') → 고른 등급이 가방에 들어오면 그때부터 10초
  const unit = PREP_ALBA.sec * 1000, list = prepAlbaList(c, A.prep), used = [], gain = {}; let at = A.at || now, n = A.n || 0, on = !!A.on, why = on ? '' : A.why || '', i = 0;
  if (!on && why === 'mat') { on = true; why = ''; at = now; }   // 2026-12-05 사용자: 예전에 '재료 떨어져 멈춤'이던 것도 켜진 채로
  while (on && i < list.length && now >= xmDone(at, unit)) {
    const it = list[i++], P = it.id === PREP_BOOT.id ? PREP_BOOT.P : prepOfItem(it.t === 'f' ? 'fish' : 'crop', it.id); used.push(it); n++; at = xmDone(at, unit);
    gain[P.to] = (gain[P.to] || 0) + P.n; for (const [id, q] of Object.entries(P.ex || {})) gain[id] = (gain[id] || 0) + q;
  }
  if (on && i >= list.length) { why = 'wait'; at = now; }   // 다 했으면 지금부터 기다림
  const acc = { ...(A.acc || {}) }; for (const [id, q] of Object.entries(gain)) acc[id] = (acc[id] || 0) + q;
  const nx = on ? list[i] : null;
  const wait = why === 'wait';
  return { prep: true, unit, at, n, on, why, wait, used, gain, acc, next: nx, more: list.length - i, left: on && !wait ? Math.max(0, xmDone(at, unit) - now) : 0, p: on && !wait ? Math.min(1, xmWork(at, now) / unit) : 0 };
}
export function albaRun(c, bld, now = Date.now()) {
  const A0 = c?.life?.alba?.[bld]; if (A0?.prep) return bld === 'restaurant' ? prepAlbaRun(c, A0, now) : null;
  const A = A0, r = A && REC_BY[A.r]; if (!r) return null;
  // 2026-12-05 사용자: 재료가 없어도 그만두기 전까지 켜져 있음 → 재료 · 골드가 들어오면 그때부터 알아서 다시 (why 'wait')
  const unit = albaUnit(r, A.spd), used = {}; let at = A.at || now, n = A.n || 0, on = !!A.on, why = on ? '' : A.why || '', fee = 0, k = 0;
  if (!on && why === 'mat') { on = true; why = ''; at = now; }   // 예전 '재료 떨어져 멈춤'도 켜진 채로
  while (on && albaMore(c, r, used, fee) && now >= xmDone(at, unit) && k++ < 20000) {
    for (const [id, q] of Object.entries(r.in)) used[id] = (used[id] || 0) + q; fee += r.fee; n++; at = xmDone(at, unit);
  }
  const more = albaMore(c, r, used, fee), wait = on && !more; if (wait) { why = 'wait'; at = now; }
  return { r, unit, at, n, on, why, wait, used, fee, out: n * (r.qty || 1), left: on && !wait ? Math.max(0, xmDone(at, unit) - now) : 0, p: on && !wait ? Math.min(1, xmWork(at, now) / unit) : 0, more };
}
/* 2026-12-19 사용자: 제작 현황 칸 = 그 건물 제작 레벨 기준 (기본 3칸 · 20레벨마다 +1 → Lv.100 8칸). 예전 통합 생활 Lv.175 4칸보다 줄지 않음 */
export const CQ_LV = { per: 20, max: 8 };
export const cqCap = (c, bld) => { const old = lifeSum(c) >= 175 ? CRAFT.queue175 : CRAFT.queue, k = CRAFT_OF[bld]; if (!k) return old; const lv = Math.min(100, lifeState(c)[k]?.lv || 0); return Math.max(old, Math.min(CQ_LV.max, CRAFT.queue + Math.floor(lv / CQ_LV.per))); };
export const cqBld = o => REC_BY[o?.r]?.bld || 'workshop';
export function cqView(c, now = Date.now(), bld) {
  const t = {}; return (Array.isArray(c?.life?.cq) ? c.life.cq : []).map(o => {
    const r = REC_BY[o.r], b = cqBld(o), sec = Math.round((r?.sec || 10) * 1000 * (o.spd || 1)),   /* 2026-11-25 과일차: 주문할 때 정한 제작 시간 배율 */ start = Math.max(o.at, t[b] || 0), end = start + o.n * sec; t[b] = end;
    const done = now <= start ? 0 : Math.min(o.n, Math.floor((now - start) / sec)); return { ...o, bld: b, sec, start, end, done, ready: done - (o.got || 0), started: now > start };
  }).filter(o => !bld || o.bld === bld);
}
// 주문 비용 · 가진 수 (목재 · 석재는 생활 자원, 나머지는 재료 가방)
export const haveOf = (c, id) => Math.max(0, Math.floor(id === 'wood' || id === 'stone' ? c?.life?.res?.[id] || 0 : c?.life?.mat?.[id] || 0));
export function orderNeed(c, r, n) { return Object.entries(r.in).map(([id, q]) => ({ id, need: q * n, have: haveOf(c, id) })).concat([{ id: 'gold', need: r.fee * n, have: Math.floor(c?.gold || 0) }]); }
// 분해: 넣은 재료 종류마다 floor(수량 × 30%) (1개짜리는 0), 제작비 · 품질 · 옵션은 반영 안 함 → 넣은 것보다 많이 나올 수 없음
export const salvageOf = rid => { const r = REC_BY[rid]; return r ? Object.entries(r.in).map(([id, q]) => [id, Math.floor(q * CRAFT.salvage)]).filter(x => x[1] > 0) : []; };
// 장착 칸: 기본 반지 2 · 목걸이 1 · 귀걸이 1 · 팔찌 2 = 6, 늘려서 최대 17 (반지 10 · 목걸이 2 · 팔찌 4). 늘리는 값은 산 횟수 순서대로 10_slots
export const ACC_SLOT_N = { ring: '반지', neck: '목걸이', ear: '귀걸이', brace: '팔찌' };
export const accSlotN = (c, t) => Math.min(ACC_SLOTS[t][1], ACC_SLOTS[t][0] + Math.max(0, Math.floor(c?.life?.accBuy?.[t] || 0)));
export const accBought = c => Object.keys(ACC_SLOTS).reduce((a, t) => a + Math.max(0, Math.floor(c?.life?.accBuy?.[t] || 0)), 0);
export const accSlotCost = c => (Object.keys(ACC_SLOTS).every(t => ACC_SLOTS[t][0] >= ACC_SLOTS[t][1]) ? null : LIFE_DATA.slots[accBought(c)]?.cost ?? null);   /* 2026-12-16 6칸 고정이면 칸 사기 없음 */
export const accSlotPaid = c => LIFE_DATA.slots.slice(0, accBought(c)).reduce((a, x) => a + (x?.cost || 0), 0);   // 2026-12-16 지금까지 칸 사느라 쓴 골드 (6칸 개편 때 돌려줌)   // 다음 한 칸 값 (다 샀으면 null)
export const accEquipped = c => Object.values(c?.life?.jw || {}).flat().filter(Boolean);
export const optName = k => ACC_OPT[k]?.n || k;
export const optText = o0 => { const o = accOptN(o0); return o ? `${optName(o.k)} +${o.v}${ACC_OPT[o.k]?.unit || ''}` : ''; };   // 2026-12-01 예전 옵션은 새 효과로 옮겨 보여 줌
// ═════ 2026-11-25 7단계 (GPT): 값 세 가지를 나눔 — ① 제작 원가 B (data.b, 실제 투입 재료 + 제작비) ② 평가 가치 V (품질 · 옵션, 아래 evalOf) ③ 판매가 (유저가 경매장에서 정함)
// 평가 가치는 NPC 즉시 판매가 · 확정 NPC 구매가로 쓰지 않음 (NPC는 원가 기준, game-market NPC_MK). 품질 가격 배율은 능력치 배율(옵션 수 · FURN_QMUL)과 따로
// 보통 품질 평가 가치 = a × (B ÷ b0)^k: 싼 구리 장신구 ~ 다이아 · 보스 장신구의 원가 차이(약 140배)를 목표 가격대(보통 20만~100만)로 눌러 담음
export const QV = { acc: { rough: .4, normal: 1, good: 4, great: 15, master: 70, legend: 300 }, furn: { rough: .35, normal: 1, good: 5, great: 20, master: 80, legend: 300 } };
export const EN = { acc: [200000, 23400, 1 / 3], furn: [100000, 6300, .45] };
// 옵션 수요 가중치 (전투 핵심 옵션 높게, 생활 옵션도 시장이 있게). 옵션 계수 = 0.7 + 0.9 × 평균(가중치 × 수치 비율 z) → 0.7 ~ 약 1.9
export const OPT_W = { attack: 1.3, crit_dmg: 1.3, boss_dmg: 1.2, atk_speed: 1.25, crit: 1.15, ultimate: 1.15, hp: .8, pdef: .7, mdef: .7, combat_xp: .9, hunt_gold: .9,
  life_xp: 1, life_lucky_pp: 1.1, rare_weight: 1.1, gather_speed: .9, fish_xp: .75, wood_xp: .75, mine_xp: .75, farm_xp: .75, move: .7 };
export const optF = o => (Array.isArray(o) && o.length ? .7 + .9 * o.reduce((a, x) => a + (OPT_W[x.k] ?? .8) * Math.max(0, Math.min(1, +x.z || 0)), 0) / o.length : 1);
export const evalKind = tpl => (ACC_BY[tpl] ? 'acc' : String(tpl || '').startsWith('furn_') ? 'furn' : null);
export const evalNormal = (kind, B) => { const [a, b0, k] = EN[kind]; return a * Math.pow(Math.max(1, B) / b0, k); };
// ═════ 2026-11-30 지시서 32 (P0): 평가 가치 = 기준 원가 B × 품질 배율 (예전 evalNormal은 원가와 따로 놀아 원가의 100~217배였음)
//   B = 그 결과물을 만드는 제작법 중 가장 싼 것의 (재료 기준 가치 × 수량 + 제작비) ÷ 만드는 수 — 비싼 대체 제작법으로 같은 물건을 고평가할 수 없게. 실제로 넣은 원가 data.b는 기록 · 분해용으로만
//   품질 배율 EV_Q (시험 초기값, 출시 확정 아님) · 옵션 계수는 0.85~1.15로 작게 (품질 배율과 겹쳐 과하게 커지지 않게)
export const EVAL_V2 = true;
export const EV_Q = { rough: .5, normal: 1.2, good: 2.5, great: 6, master: 15, legend: 60 };
export const outB = (() => { const m = {}; for (const r of RECIPES) { if (r.ld) continue; const b = recB(r) / (r.qty || 1); if (!(r.out in m) || b < m[r.out]) m[r.out] = b; } return m; })();
export const evOptF = o => (Array.isArray(o) && o.length ? .85 + .3 * o.reduce((a, x) => a + Math.max(0, Math.min(1, +x.z || 0)), 0) / o.length : 1);
export function evalOfOld(tpl, data) {
  const kind = evalKind(tpl); if (!kind) return 0;
  const B = +data?.b || (kind === 'acc' ? ACC_BY[tpl]?.v : LIFE_DATA.furniture.find(f => f.id === tpl)?.v) || 0;
  return Math.round(evalNormal(kind, B) * (QV[kind][data?.q] ?? 1) * (kind === 'acc' ? optF(data?.o) : 1));
}
export function evalOf(tpl, data) {
  if (!EVAL_V2) return evalOfOld(tpl, data);
  const kind = evalKind(tpl); if (!kind) return 0;
  const B = outB[tpl] || (kind === 'acc' ? ACC_BY[tpl]?.v : LIFE_DATA.furniture.find(f => f.id === tpl)?.v) || 0;
  return Math.max(1, Math.round(B * (EV_Q[data?.q] ?? 1) * (kind === 'acc' ? evOptF(data?.o) : 1)));
}
export const accV = it => evalOf(it?.tpl, it?.data);
export const accExtN = it => Math.max(1, Math.round(accV0(it) / ACC_EXT_TOOL.per));   // 2026-12-16 +7일에 드는 연장 도구 수 (비쌀수록 많이, 기준 = 제작 가치 × 품질 배율 보통 1 ~ 전설 3.5)
// 2026-12-16 사용자: 분해 = 원래 재료는 한 개씩 ACC_SALV_P(50%) 확률 + 연장 도구는 확률 25% × min(1, 가치 ÷ 20만), 개수 = 가치 ÷ 20만 (최소 1)
//   기대 회수 (재료값 대비): 구리 반지 8% → 6.4% · 루비 반지 10% → 6.4% · 다이아 반지 12% → 8% · 심해 목걸이 11.5% → 7.7% (싸게 사서 분해하는 게 주괴를 사는 것보다 이득이던 것)
export const ACC_SALV_P = .5;
export const accExtDropP = it => ACC_EXT_TOOL.drop * Math.min(1, accV0(it) / ACC_EXT_TOOL.dropPer);
export const accExtDropN = it => Math.max(1, Math.round(accV0(it) / ACC_EXT_TOOL.dropPer));   /* 2026-12-17 나오면 몇 개 (비쌀수록 많이) */
export const accExtDrop = (it, r) => (r < accExtDropP(it) ? accExtDropN(it) : 0);
export const accSalvRoll = (list, R = Math.random) => list.map(([id, q]) => { let n = 0; for (let i = 0; i < q; i++) if (R() < ACC_SALV_P) n++; return [id, n]; }).filter(([, n]) => n > 0);   // 분해할 때 (r = 0~1 난수)
export const accV0 = it => Math.round((it?.data?.b || ACC_BY[it?.tpl]?.v || 0) * (QUAL_BY[it?.data?.q]?.mul || 1) * (1 + .25 * ((it?.data?.o || []).reduce((a, o) => a + (+o.z || 0), 0) / Math.max(1, (it?.data?.o || []).length))) + .5 - 1e-9);
export { hash32 };
