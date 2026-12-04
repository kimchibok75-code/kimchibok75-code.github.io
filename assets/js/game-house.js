// 하우징 · 가구 (2026-11-25 생활 대개편 5단계) — 화면(game.html)과 서버(game-worker)가 같이 씀
// 원본: 개발패키지 V1.1 02_상세규칙 [7], 12_furniture · 13_houses (game-life-data.js). GPT 5단계 승인 지시
// - 기존 집(치복동 · 단계 · 임대 수입)을 그대로 쓰고, 집 안 크기만 단계별 바닥(13_houses)으로. 벽은 바닥 위 2줄 (따로), 문은 아래 가운데
// - 좌표: 바닥 칸 (x 0~fw-1, y 0~fh-1). 벽 장식은 y = -1 (벽 아래 줄). 방 그림의 칸 = (x, y + 2)
// - 가구 실물은 mk_items 한 곳 (state 'placed' = 설치), 캐릭터에는 배치만 life.house.furn = [{ u: uuid, x, y, f: 좌우 반전 0/1, r: 돌리기 0~3 }]
// - 2026-11-25 돌리기 (검수 지시): 바닥 가구만 r = 0 · 90 · 180 · 270도 (시계 방향 0~3). 90 · 270도면 차지하는 칸의 가로 · 세로가 바뀜. 카펫 · 벽 장식은 안 돌림. r이 없는 예전 배치 = 0
//   그림은 통째로 눕히지 않고 방향마다 따로 (furn-<이름>-r1.webp 등, 위에서 내려다본 3/4 시점 그대로). 없으면 r0 그림 (r2는 r0을 좌우로 뒤집어서)
import { LIFE_DATA } from './game-life-data.js';
import './game-legend.js';   // 2026-11-26 전설 물고기 (표에 줄을 더함)
import { FURN_DIRS } from './game-life-art.js';

// 2026-11-25 검수 지시: 침대 2×3 → 1×2, 테이블 2×2 → 2×1. game-life-data.js는 자동 파일이라 여기서 덮어씀 (같은 물건을 고쳐서 가치 · 제작 쪽도 같은 값을 봄)
// scripts/img-export/life-art.py의 FURN_SIZE도 같은 값으로 (임시 그림 크기)
export const FURN_SIZE = { furn_bed: { w: 2, h: 3 },   /* 2026-11-26 사용자: 침대 1×2 → 2×3 */ furn_table: { w: 2, h: 1 } };
for (const f of LIFE_DATA.furniture) if (FURN_SIZE[f.id]) Object.assign(f, FURN_SIZE[f.id]);
export const FURNS = LIFE_DATA.furniture.filter(f => f.phase === 2);
export const FURN_BY = Object.fromEntries(FURNS.map(f => [f.id, f]));
export const HOUSE_ROOMS = LIFE_DATA.houses;   // tier 1~8 = life.house.lv 0~7
export const roomOf = lv => {
  const H = HOUSE_ROOMS[Math.max(0, Math.min(HOUSE_ROOMS.length - 1, Math.floor(lv || 0)))];
  return { tier: H.tier, fw: H.w, fh: H.h, occ: H.occ, obj: H.obj, wall: H.wall, rug: H.rug, w: H.w, h: H.h + 2, door: Math.floor(H.w / 2) };
};
// 품질 → 효과 배율 (V1.1). 같은 종류는 가장 좋은 하나만, 다른 종류가 같은 능력치면 합친 뒤 가구 상한
export const FURN_QMUL = { rough: .5, normal: 1, good: 1.5, great: 2, master: 3, legend: 5 };
// 2026-12-01 사용자: 가구 효과 싹 리뉴얼 — 미식 스펙(GOURMET)과 같은 19가지 · 합계 상한 없음
//   [fx 키, 이름, 단위, 기준값]. 기준값은 상한이 아니라 세기 단위: 실제 값 = 기준값 × 세기(FURN_STR ÷ 10) × 굴림(±20%) × 품질 배율. 같은 종류(tpl)는 가장 센 하나만 (그대로)
export const FURN_FX = { atkP: ['atkP', '공격력', '%', 5], hpP: ['hpP', '최대 체력', '%', 5], defP: ['defP', '방어', '%', 5], crit: ['crit', '치명타 확률', '%p', 2],
  bossP: ['bossP', '보스 피해', '%', 5], expP: ['expP', '사냥 경험치', '%', 5], goldP: ['goldP', '사냥 골드', '%', 5], spdP: ['spdP', '이동 속도', '%', 3],
  fishP: ['fishP', '물고기 값', '%', 2], farmP: ['farmP', '작물 값', '%', 2], lucky: ['lucky', '생활 대박 확률', '%', .3],
  lxAll: ['lxAll', '생활 경험치', '%', 5], fishSpd: ['fishSpd', '낚시 속도', '%', 3], woodSpd: ['woodSpd', '벌목 속도', '%', 3], mineSpd: ['mineSpd', '채광 속도', '%', 3], growSpd: ['growSpd', '작물 성장 속도', '%', 3],
  furnSpd: ['furnSpd', '가구 제작 속도', '%', 3], accSpd: ['accSpd', '장신구 제작 속도', '%', 3], cookSpd: ['cookSpd', '요리 제작 속도', '%', 3], lootP: ['lootP', '전리품 확률', '%', 3] };   /* 2026-12-02 사용자: 전리품 확률 */
export const FURN_LIFE = new Set(['fishP', 'farmP', 'lucky', 'lxAll', 'fishSpd', 'woodSpd', 'mineSpd', 'growSpd', 'furnSpd', 'accSpd', 'cookSpd', 'lootP']);   // 생활 쪽 (화면 연두색)
export const FURN_COMBAT = new Set(['atkP', 'hpP', 'defP', 'crit', 'bossP', 'expP', 'goldP']);   // 전투 효과: 일반 사냥만 (레이드 · 황금 던전은 pureFx라 저절로 빠짐)
// 예전 효과 (2026-11-30 ~ 12-01, 상한 표) → 새 효과로 옮김: 세기(값 ÷ 예전 상한)는 그대로, 종류는 가장 가까운 것 (물고기 · 작물 값은 uuid로 반반)
const FURN_FX_OLD = { hp: ['hpP', 10], attack: ['atkP', 3], combat_xp: ['expP', 5], life_xp: ['lxAll', 10], fish_xp: ['fishSpd', 5], farm_xp: ['growSpd', 5], life_gold: ['fishP', 5], gather_speed: ['woodSpd', 5], move: ['spdP', 3], luck: ['lucky', 5] };
const uHash = u => { let h = 0; for (const ch of String(u || '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
export const FURN_OPT_SPREAD = .2;
// 2026-11-30 지시서 32 (P1): 가구 기본 세기 시험값 FURN_STR (단위 없음) → 그 효과 상한의 STR ÷ 10 (보통 품질). 효과마다 단위가 달라도 상한 비율로 맞춤 · 품질 배율 · 같은 종류 하나 · 합계 상한은 그대로
//   예전 세기 = 원래 효과 val ÷ 그 상한 (싼 화분 0.2 · 소파 0.1이라 싼 가구가 더 셌음)
export const FURN_STR = { furn_planter: .4, furn_nightstand: .5, furn_wardrobe: .5, furn_table: .6, furn_bookcase: .7, furn_chair: .6, furn_aquarium: .8, furn_display: 1.1, furn_lamp: 1, furn_bed: 1.3, furn_rug: 1.6, furn_statue: 1.3, furn_sofa: 1.65, furn_wall_art: .9 };   // 2026-11-30 지시서 33: 소파 2.5 → 1.65 · 카펫 1.8 → 1.6 (전설 × 굴림 최대 1.2에서도 하나로 상한을 넘지 않게: 세기 ≤ 1.667)
export const furnFrac = F => (FURN_STR[F.id] != null ? FURN_STR[F.id] / 10 : F.val / (FURN_FX_OLD[F.fx]?.[1] || FURN_FX[F.fx]?.[3] || 1));
export function furnRollOpt(F, R = Math.random) {
  const ks = Object.keys(FURN_FX), k = ks[Math.min(ks.length - 1, Math.floor(R() * ks.length))], fr = furnFrac(F), m = 1 - FURN_OPT_SPREAD + 2 * FURN_OPT_SPREAD * R();
  return { k, v: Math.round(FURN_FX[k][3] * fr * m * 1000) / 1000 };
}
export const furnOpt = it => {   // 새 효과 { k, v: 보통 품질 값 } — 예전 효과 · 옵션 없는 예전 가구는 세기 그대로 새 효과로 옮겨서 읽음
  const F = FURN_BY[it?.tpl], o = it?.data?.fo; if (o && FURN_FX[o.k] && o.v > 0) return { k: o.k, v: +o.v };
  const ok = o && FURN_FX_OLD[o.k] && o.v > 0 ? o.k : F?.fx, ov = ok === o?.k ? +o.v : F?.val, D = FURN_FX_OLD[ok]; if (!D || !(ov > 0)) return null;
  const k = ok === 'life_gold' && uHash(it.uuid) % 2 ? 'farmP' : ok === 'gather_speed' && uHash(it.uuid) % 2 ? 'mineSpd' : D[0];
  return { k, v: Math.round(FURN_FX[k][3] * ov / D[1] * 1000) / 1000 };
};
export const furnOptVal = it => { const o = furnOpt(it); return o ? Math.round(o.v * (FURN_QMUL[it.data?.q] ?? 1) * 100) / 100 : 0; };   // 품질까지 곱한 값 (표시용)
// items = [{ uuid, tpl, data: { q, fo } }] 설치된 것 → { fx 키: 값 } (2026-12-01 상한 없음). 2026-12-03: 같은 효과(fx 키)는 설치한 것 중 가장 높은 값 하나만 (가구 종류 상관없음). detail = 화면 표시용
export function furnFx(items, detail) {
  const best = {}; for (const it of items || []) { const o = furnOpt(it); if (!o) continue; const m = FURN_QMUL[it.data?.q] ?? 1, sc = o.v * m, key = o.k; if (!best[key] || sc > best[key].sc) best[key] = { m, it, o, sc }; }   // 2026-12-03 사용자: 같은 효과는 두 번 더하지 않고 설치된 것 중 가장 높은 값 하나만 (가구 종류는 상관없음)
  const sum = {}; for (const { m, o } of Object.values(best)) sum[o.k] = (sum[o.k] || 0) + o.v * m;
  const fx = {}; for (const [k, v] of Object.entries(sum)) { const D = FURN_FX[k]; if (!D) continue; const x = Math.round(v * 1000) / 1000; fx[D[0]] = x; if (detail) detail[k] = { raw: x, got: x }; }
  if (detail) detail._best = Object.fromEntries(Object.entries(best).map(([t, b]) => [t, b.it.uuid]));
  return fx;
}
// 돌린 뒤 차지하는 칸 (바닥 가구만 90 · 270도에서 가로 · 세로가 바뀜). r이 없으면 0
export const furnRot = (F, r) => (F && F.layer === 'floor' ? ((Math.floor(+r || 0) % 4) + 4) % 4 : 0);
export const furnDim = (F, r) => (furnRot(F, r) & 1 ? { w: F.h, h: F.w } : { w: F.w, h: F.h });
export const furnCanRot = F => !!F && F.layer === 'floor';
// 배치 확인 (화면 미리보기 · 서버 검사 같은 함수). P = [{u, x, y, f, r}], items = [{uuid, tpl}] (u로 찾음)
export function furnCheck(lv, P, items) {
  const R = roomOf(lv), byU = Object.fromEntries((items || []).map(i => [i.uuid, i])), floor = new Map(), rug = new Map(), cnt = {}; let occ = 0, walls = 0, rugs = 0;
  if (!Array.isArray(P)) return { ok: false, err: '배치가 이상해요' }; if (P.length > R.obj) return { ok: false, err: `가구는 ${R.obj}개까지예요 (${R.tier}단계)` };
  const seen = new Set();
  for (const p of P) {
    const it = byU[p.u], F = it && FURN_BY[it.tpl]; if (!F) return { ok: false, err: '없는 가구예요' }; if (seen.has(p.u)) return { ok: false, err: '같은 가구를 두 번 놓을 수 없어요' }; seen.add(p.u);
    if (![p.x, p.y].every(Number.isInteger) || ![0, 1].includes(p.f || 0)) return { ok: false, err: '자리가 이상해요' };
    const r = p.r ?? 0; if (![0, 1, 2, 3].includes(r)) return { ok: false, err: '방향이 이상해요' }; if (r && F.layer !== 'floor') return { ok: false, err: '카펫 · 벽 장식은 돌릴 수 없어요' };
    const { w: fw, h: fh } = furnDim(F, r);
    cnt[F.id] = (cnt[F.id] || 0) + 1; if (cnt[F.id] > F.max) return { ok: false, err: `${F.n}은(는) ${F.max}개까지 놓을 수 있어요` };
    if (F.layer === 'wall') { if (p.y !== -1 || p.x < 0 || p.x + F.w > R.fw) return { ok: false, err: '벽 장식은 벽에만 걸 수 있어요' }; if (++walls > R.wall) return { ok: false, err: `벽 장식은 ${R.wall}개까지예요` };
      for (let x = p.x; x < p.x + F.w; x++) { const k = x + ',-1'; if (floor.has(k)) return { ok: false, err: '벽 장식끼리 겹쳐요', cell: k }; floor.set(k, p.u); } continue; }   // 벽 줄(y -1)은 바닥 밖이라 통행 검사에 안 들어감
    if (p.x < 0 || p.y < 0 || p.x + fw > R.fw || p.y + fh > R.fh) return { ok: false, err: '바닥 밖이에요' };
    const M = F.layer === 'rug' ? rug : floor;
    if (F.layer === 'rug' && ++rugs > R.rug) return { ok: false, err: `카펫은 ${R.rug}개까지예요` };
    for (let y = p.y; y < p.y + fh; y++) for (let x = p.x; x < p.x + fw; x++) { const k = x + ',' + y; if (M.has(k)) return { ok: false, err: F.layer === 'rug' ? '카펫끼리 겹쳐요' : '다른 가구와 겹쳐요', cell: k }; M.set(k, p.u); }
    if (F.layer === 'floor') { occ += fw * fh; if (occ > R.occ) return { ok: false, err: `바닥 점유 ${R.occ}칸을 넘어요` }; }
  }
  // 문 앞 칸은 비우고, 비어 있는 바닥은 모두 문에서 걸어갈 수 있어야 함 (갇힌 칸 없음)
  const door = R.door + ',' + (R.fh - 1); if (floor.has(door)) return { ok: false, err: '문 앞은 비워 두어야 해요' };
  const free = []; for (let y = 0; y < R.fh; y++) for (let x = 0; x < R.fw; x++) if (!floor.has(x + ',' + y)) free.push(x + ',' + y);
  const vis = new Set([door]), q = [door];
  while (q.length) { const [x, y] = q.shift().split(',').map(Number); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + a) + ',' + (y + b); if (x + a < 0 || y + b < 0 || x + a >= R.fw || y + b >= R.fh || floor.has(k) || vis.has(k)) continue; vis.add(k); q.push(k); } }
  if (vis.size < free.length) return { ok: false, err: '가구에 막혀 들어갈 수 없는 칸이 생겨요' };
  return { ok: true, occ, n: P.length, walls, rugs, R };
}
// 단계가 바뀌었을 때: 새 크기에서 안 되는 가구만 빼서 돌려줌 (먼저 놓은 것부터 남김)
export function furnKeep(lv, P, items) {
  const keep = [], out = []; for (const p of P || []) { const t = [...keep, p]; if (furnCheck(lv, t, items).ok) keep.push(p); else out.push(p); } return { keep, out };
}
// 그림 이름: r0 = 표의 img. 돌린 방향은 그 방향 그림이 있을 때만 (FURN_DIRS = life-art.py가 만든 목록), 없으면 r0 그림
// furnFlip: r2(뒤로 돌림)인데 r2 그림이 없으면 r0 그림을 좌우로 뒤집어 그림 (f와 겹치면 서로 지움)
const furnBase = id => FURN_BY[id]?.img || `furn-${String(id).replace(/^furn_/, '')}.webp`;   // 이미지 경로는 데이터 (가구 스킨 · 테마 가구도 표에 한 줄)
export const furnImg = (id, r) => { const b = furnBase(id), k = furnRot(FURN_BY[id], r); return k && (FURN_DIRS[b.replace(/\.webp$/, '')] || []).includes(k) ? b.replace(/\.webp$/, `-r${k}.webp`) : b; };
export const furnFlip = (id, r) => furnRot(FURN_BY[id], r) === 2 && furnImg(id, 2) === furnBase(id);
