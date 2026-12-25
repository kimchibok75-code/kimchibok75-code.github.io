import { MAT_BY, hash32, TICKETS, tkQty } from './game-life.js';
import { FOOD_BY, FISH_LIST, FISH_BY, CROP_LIST, CROP_BY } from './game-rules.js';

export const GUILD_OPEN_MS = 72 * 3600e3;
export const GUILD_WORK_MS = 24 * 3600e3;
export const GUILD_MAX_QTY = 10000;
export const GUILD_MAX_GOLD = 10000000000;   // 2026-12-03 사용자: 1억 → 100억
export const GUILD_TITLE_MAX = 42;

const titleTemplates = {
  소모품: [   // 2026-12-13 펫 용품 · 펫 외형 뽑기권
    n => '우리 펫에게 ' + n + ' 선물하고 싶어요',
    n => n + ' 급구합니다',
    n => '펫이 ' + n + ' 기다려요',
    n => n + ' 넉넉히 구해요',
  ],
  식재료: [   // 2026-12-21 건의(스드1): 생선살 · 희귀 생선살 · 과일 · 채소 · 곡물
    n => '오늘 저녁 장보기 · ' + n,
    n => '레스토랑 주방이 텅 비었어요 · ' + n,
    n => n + ' 넉넉히 구해요',
    n => '요리하다 재료가 떨어졌어요 · ' + n,
  ],
  요리: [
    n => n + ' 먹으려고 점심을 안 먹었어요',
    n => '길드 회식 메뉴 · ' + n,
    n => '냄비는 제가 씻을게요 · ' + n,
    n => '모험은 배부른 다음에 · ' + n,
  ],
  원물: [
    n => n + ' 한 짐만 부탁해요',
    n => '창고가 텅 비었어요 · ' + n,
    n => '길 떠나는 김에 ' + n + ' 어때요?',
    n => n + ', 제가 캐려다 삽만 부러졌어요',
    n => '오늘도 재료가 모자라요 · ' + n,
    n => '창고지기가 찾습니다 · ' + n,
    n => '장바구니에 ' + n + ' 담아 주세요',
    n => '비 오기 전에 ' + n + ' 좀 구해 주세요',
  ],
  전리품: [
    n => '사냥 다녀오는 길에 · ' + n,
    n => '장비는 챙겼고 ' + n + '만 없어요',
    n => '오늘의 수색 목록 1번 · ' + n,
    n => '배낭에 남는 ' + n + ' 있나요?',
    n => '몹한테 물었더니 대답이 없네요 · ' + n,
    n => '용감한 모험가를 찾습니다 · ' + n,
    n => '전리품 자루 확인 부탁 · ' + n,
    n => '발자국을 따라가면 · ' + n,
  ],
  '보스 소재': [
    n => '대장한테 빌려 올 것 · ' + n,
    n => '보스 방에 두고 온 물건 · ' + n,
    n => '길드장이 직접 붙인 쪽지 · ' + n,
    n => '소문이 사실이라면 · ' + n,
    n => '가실 분? 저는 길드에서 기다릴게요 · ' + n,
    n => '보스에게는 비밀 · ' + n,
    n => '멀쩡히 돌아오는 게 첫째 · ' + n,
    n => '이걸 구하면 한턱낼게요 · ' + n,
  ],
  가공품: [
    n => '공방 불 켜신 분 계세요? · ' + n,
    n => '오늘 마감인데 ' + n + '이 모자라요',
    n => '망치 잘 쓰는 분께 · ' + n,
    n => '작업대 한 칸만 빌려 주세요 · ' + n,
    n => '견습생의 첫 부탁 · ' + n,
    n => '잘 만든 ' + n + ' 환영!',
    n => '손재주 좋은 모험가를 찾습니다 · ' + n,
    n => '공방 문 닫기 전에 · ' + n,
  ],
};
const specTitles = [n => '주문 제작 · ' + n, n => '이런 물건 찾고 있어요 · ' + n, n => '꼭 맞는 걸로 부탁해요 · ' + n, n => '솜씨 좋은 모험가에게 · ' + n];
export function guildDefaultTitle(id, item) {
  const sp = gsParse(item); if (sp) { const s = gsName(sp); return [...specTitles[hash32(id) % specTitles.length](s)].slice(0, GUILD_TITLE_MAX).join(''); }   // 2026-12-03 주문 제작 의뢰
  const material = guildItem(item);
  if (!material) return '길드 물품 조달 의뢰';
  const titles = titleTemplates[material.type];
  return [...titles[hash32(id) % titles.length](material.n)].slice(0, GUILD_TITLE_MAX).join('');
}

const guildTypes = new Set(['원물', '전리품', '보스 소재', '가공품']);
export const guildItem = id => {
  if (!Object.hasOwn(MAT_BY, id)) return null;
  const m = MAT_BY[id];
  const food = FOOD_BY[id];
  return (m.phase === 1 && guildTypes.has(m.type)) || m.type === '식재료' || m.pet || m.tk || /^lure_(bait|fert)/.test(id) || id === 'acc_ext' ||   /* 2026-12-16 장신구 연장 도구 */   /* 2026-12-13 사용자: 펫 용품 · 뽑기권도 의뢰 · 2026-12-15 특수 미끼 · 비료도 */
    (m.type === '요리' && food && !food.legend) ? m : null;
};
export const guildItems = () => Object.values(MAT_BY).filter(m => guildItem(m.id));
export function guildQty(life, id) {
  if (TICKETS[id]) return tkQty(life, id);   // 2026-12-24 쿠폰 · 뽑기권
  const bag = id === 'wood' || id === 'stone' ? life?.res : life?.mat;
  return Math.max(0, Math.floor(bag?.[id] || 0));
}

// ───────── 2026-12-03 사용자: 주문 제작 의뢰 (가구 · 장신구 · 전설 요리) ─────────
// 의뢰 품목 문자열 = 'x:<종류>:<품목 id 또는 *>:<등급 최소>:<등급 최대>:<옵션>' (guild_orders.item에 그대로, 표 바꾸지 않음)
// 판단 기준: 종류 · (고른 품목) · 등급 범위 · 대표 옵션 하나. 제출은 가방에서 조건에 맞는 것을 골라서 (개수 = 수량)
import { ACC_BY, FURN_BY, QUAL } from './game-market.js';
import { furnOpt } from './game-house.js';
import { LDISH_BY } from './game-legend.js';
import { ACC_OPTS, ACC_OPT, accOptsOf, accWorn } from './game-rules.js';
import { ACC_TIER_K, ACC_TIER_MUL, ACC_SLOT_N } from './game-craft.js';
// 2026-12-25 빈ㅡ이 건의: 장신구 의뢰를 종류로도 (품목 자리에 '*ring' · '*neck' · '*ear' · '*brace' = 아무 반지 · 목걸이 · 귀걸이 · 팔찌)
export const GS_ACC_T = Object.keys(ACC_SLOT_N).map(k => ['*' + k, '아무 ' + ACC_SLOT_N[k]]);
const gsAccT = t => (String(t)[0] === '*' && t !== '*' ? GS_ACC_T.find(x => x[0] === t) || null : null);
export const gsAny = t => String(t)[0] === '*';   // 품목을 하나로 정하지 않음
export const GS_KINDS = { acc: ['💍', '장신구'], furn: ['🪑', '가구'], ld: ['🌟', '전설 요리'], lf: ['🐟', '전설 물고기'], lc: ['🌾', '전설 작물'] };
// 2026-12-08 사용자: 전설 물고기 · 작물 의뢰 (종류를 고르거나 '아무 전설 물고기/작물'). 등급 · 옵션은 없음 → 'x:lf:<물고기 id | *>:0:0:any'
export const gsLg = k => k === 'lf' || k === 'lc';
const LG_BY = k => (k === 'lf' ? FISH_BY : CROP_BY);
export const GS_MAX_QTY = 50;   // 2026-12-25 사용자: 10 → 50
const QIDS = ['rough', 'normal', 'good', 'great', 'master', 'legend'];
export const gsGrades = k => (gsLg(k) ? ['-'] : k === 'ld' ? ['하', '중', '상', '최상'] : QIDS.map(q => QUAL[q]?.n || q));
export const gsTpls = k => (k === 'acc' ? Object.values(ACC_BY) : k === 'furn' ? Object.values(FURN_BY) : k === 'lf' ? FISH_LIST.filter(f => f.grade === 'legend') : k === 'lc' ? CROP_LIST.filter(f => f.grade === 'legend') : []);
export const GS_OPTS = ACC_OPTS.map(o => [o.id, o.n]);
// 2026-12-15 사용자: 장신구 의뢰는 대표 옵션의 수치 범위(최소 · 최대)도 적을 수 있음 → 끝에 ':<최소×100>:<최대×100>' (0 = 제한 없음)
export const gsHasV = s => s && s.k === 'acc' && s.o !== 'any' && (s.vlo > 0 || s.vhi > 0);
export const gsMake = s => `x:${s.k}:${s.t || '*'}:${s.lo | 0}:${s.hi | 0}:${s.o}` + (gsHasV(s) ? `:${Math.round((s.vlo || 0) * 100)}:${Math.round((s.vhi || 0) * 100)}` : '');
// 그 장신구(아무 장신구면 모든 단계)에서 이 옵션이 나올 수 있는 값 [최소, 최대] (등급은 옵션 개수만 바꾸고 값은 안 바꿈)
export function gsOptRange(t, o) {
  const O = ACC_OPT[o === 'crit' ? 'critD' : o]; if (!O) return null;
  const ks = gsAccT(t) ? Object.values(ACC_BY).filter(a => '*' + a.slot === t).map(a => ACC_TIER_K(a.id)) : t && t !== '*' ? [ACC_TIER_K(t)] : Object.values(ACC_TIER_MUL), lo = Math.min(...ks), hi = Math.max(...ks);
  return [Math.round(O.min * lo * 100) / 100, Math.round(O.max * hi * 100) / 100, O.unit || ''];
}
export function gsParse(item) {
  const m = /^x:(acc|furn|ld|lf|lc):([\w*-]{1,40}):(\d):(\d):(\w{1,20})(?::(\d{1,7}):(\d{1,7}))?$/.exec(String(item || '')); if (!m) return null;
  const [, k, t, lo, hi, o, va, vb] = m, G = gsGrades(k).length;
  if (gsLg(k)) return lo === '0' && hi === '0' && o === 'any' && (t === '*' || LG_BY(k)[t]?.grade === 'legend') ? { k, t, lo: 0, hi: 0, o } : null;
  if (+lo > +hi || +hi >= G || !(o === 'any' || GS_OPTS.some(([id]) => id === o))) return null;   // 2026-12-14 사용자: 대표 옵션 '옵션 무관'(any)
  if (t !== '*' && !(k === 'acc' ? ACC_BY[t] || gsAccT(t) : k === 'furn' ? FURN_BY[t] : LDISH_BY[t])) return null;
  if (va != null) { const vlo = +va / 100, vhi = +vb / 100; if (k !== 'acc' || o === 'any' || (vhi > 0 && vlo > vhi) || !(vlo > 0 || vhi > 0)) return null; return { k, t, lo: +lo, hi: +hi, o, vlo, vhi }; }
  return { k, t, lo: +lo, hi: +hi, o };
}
export const gsOptName = o => (o === 'any' ? '옵션 무관' : GS_OPTS.find(([id]) => id === o)?.[1] || o);
export function gsName(s) {
  if (typeof s === 'string') s = gsParse(s); if (!s) return '';
  const [, kn] = GS_KINDS[s.k], G = gsGrades(s.k), tn = s.t === '*' ? '아무 ' + kn : gsAccT(s.t) ? gsAccT(s.t)[1] : (gsLg(s.k) ? LG_BY(s.k)[s.t] : ACC_BY[s.t] || FURN_BY[s.t] || LDISH_BY[s.t])?.n || s.t;
  if (gsLg(s.k)) return s.t === '*' ? tn : `${tn} (${kn})`;
  const vr = gsHasV(s) ? ` ${s.vlo > 0 ? s.vlo : ''}~${s.vhi > 0 ? s.vhi : ''}${gsOptRange(s.t, s.o)?.[2] || ''}` : '';
  return `${tn} (${s.lo === s.hi ? G[s.lo] : G[s.lo] + '~' + G[s.hi]} · ${gsOptName(s.o)}${vr})`;
}
const ldG = q => (q >= .9 ? 3 : q >= .7 ? 2 : q >= .4 ? 1 : 0);   // game-legend ldGrade와 같은 기준
// 개별 아이템(장신구 · 가구: mk_items {uuid, tpl, data}) 이 조건에 맞나
export function gsMatchInst(s, it, at = Date.now()) {
  if (!s || s.k === 'ld' || !it) return false; const d = it.data || {};
  if (s.k === 'acc' ? !ACC_BY[it.tpl] : !FURN_BY[it.tpl]) return false;
  if (gsAccT(s.t) ? '*' + ACC_BY[it.tpl]?.slot !== s.t : s.t !== '*' && it.tpl !== s.t) return false;
  if (d.bd || d.lock || (s.k === 'acc' && accWorn(d, at))) return false;
  const qi = QIDS.indexOf(d.q); if (qi < s.lo || qi > s.hi) return false;
  if (s.o === 'any') return true;
  const so = s.o === 'crit' ? 'critD' : s.o;   /* 2026-12-14 예전 '치명타 확률' 의뢰 = 치명타 피해 */
  return s.k === 'acc' ? accOptsOf(d).some(o => o.k === so && (!(s.vlo > 0) || o.v >= s.vlo - 1e-9) && (!(s.vhi > 0) || o.v <= s.vhi + 1e-9)) : furnOpt(it)?.k === so;
}
// 전설 요리(life.ldi의 하나 {k, d, o: [[효과, 값, 굴림]]})
export function gsMatchLd(s, x) {
  if (!s || s.k !== 'ld' || !x || !LDISH_BY[x.d]) return false;
  if (s.t !== '*' && x.d !== s.t) return false;
  return (x.o || []).some(([k, , q]) => (s.o === 'any' || (k === 'crit' ? 'critD' : k) === (s.o === 'crit' ? 'critD' : s.o)) && ldG(+q || 0) >= s.lo && ldG(+q || 0) <= s.hi);
}
// 2026-12-08 전설 물고기 · 작물 (물고기 가방 life.fbag · 작물 가방 life.farm.bag의 하나 {k, id, len|g, p, at})
export function gsMatchLg(s, x) {
  if (!s || !gsLg(s.k) || !x) return false;
  return LG_BY(s.k)[x.id]?.grade === 'legend' && (s.t === '*' || x.id === s.t);
}

// ───────── 2026-12-16 사용자 (스드1 · 쫑글이 채팅): 🏪 길드 납품소 = NPC 상점. 남아도는 하급 자원 → 납품 포인트 → 원하는 자원 사기
// 2026-12-17 사용자: 목재 1개 = 1점 기준으로 다시. 1점 ≈ 10골드어치 → 납품은 기준 가치 ÷ 20 (석재 · 벽돌은 올림), 교환은 기준 가치 ÷ 10 = 하급 자원 2골드어치로 원하는 자원 1골드어치
// 진짜 서버 65명 보유(12-16): 석재 888만 · 목재 384만 · 벽돌 43만 · 일반 판자 43만 · 식물 섬유 11만 · 일반 주괴 6.9만 (모두 쓸 데가 모자람)
// 사용자: 일주일 한도 너무 적음 → 약 4~5배 (특수 주괴 7 → 30). 한 사람이 일주일에 모두 사면 378만 점 = 목재 378만 개 (석재면 189만 개)
export const GUILD_NPC = {
  pts: { wood: 1, stone: 2, plank: 4, brick: 6, copper: 20, iron: 35, sap: 40, fine_wood: 50, ingot: 65, resin: 75, fiber: 75 },
  groups: [['bar', '주괴 · 판자'], ['raw', '광석 · 목재 · 진주'], ['gem', '보석']],
  shop: [
    { id: 'special_ingot', cost: 14100, week: 30, g: 'bar' }, { id: 'special_plank', cost: 2730, week: 100, g: 'bar' },
    { id: 'fine_ingot', cost: 1380, week: 300, g: 'bar' }, { id: 'fine_plank', cost: 310, week: 1000, g: 'bar' },
    { id: 'mithril', cost: 7000, week: 30, g: 'raw' }, { id: 'gold_ore', cost: 1100, week: 300, g: 'raw' }, { id: 'silver', cost: 450, week: 800, g: 'raw' },
    { id: 'magic_wood', cost: 900, week: 300, g: 'raw' }, { id: 'quartz', cost: 750, week: 300, g: 'raw' }, { id: 'pearl', cost: 1250, week: 200, g: 'raw' },
    { id: 'amethyst', cost: 4500, week: 50, g: 'gem' }, { id: 'amber', cost: 3500, week: 50, g: 'gem' },
    { id: 'ruby', cost: 7000, week: 15, g: 'gem' }, { id: 'sapphire', cost: 7000, week: 15, g: 'gem' }, { id: 'emerald', cost: 7000, week: 15, g: 'gem' },
  ],
};
export const npcWeek = (t = Date.now()) => Math.floor((Math.floor((t + 9 * 3600e3) / 86400e3) + 4) / 7);   // 한국 일요일 0시마다 (서버 weekNo와 같은 식)
export const npcBought = (life, id, t = Date.now()) => (life?.gnw?.w === npcWeek(t) ? life.gnw.n?.[id] || 0 : 0);
