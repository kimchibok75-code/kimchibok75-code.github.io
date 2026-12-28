// 치복 온라인 — 게임 규칙 (화면 game.html 과 서버 game-worker 가 같이 씀)
// 숫자는 plan/웹게임-기획서.md 3장·4장과 같아요. 여기를 고치면 화면과 서버가 함께 바뀌어요.

import { XMAS, xmasOn, xmWork } from './game-xmas.js';   // 🎄 2026-12-24 크리스마스 이벤트
import { FISH_TABLE } from './game-fish.js';
import { LIFE_DATA as LD_ACC } from './game-life-data.js';
import { SKY } from './game-sky.js'; import { SEA } from './game-sea.js';
import { gmFx, gmCritFix, LD_NAMED, ldRoll, ldHidden, LDISH as LDISH_T, ldGrainKey } from './game-legend.js';   // 2026-11-26 전설 물고기 재료 · 요리 · 장신구 · 가구 (표에 줄을 더함, 먼저 불러야 함)
import { furnFx } from './game-house.js';   // 2026-11-25 가구 (5단계)   // 2026-11-25 장신구 옵션 (4단계)
import { CROP_TABLE, HOE_TABLE, FERT_TABLE, CROP_ING } from './game-crop.js';
import { FSHADOW } from './game-map.js';   // 2026-12-04 화면 보호기 낚시 그림자 덤 (game-map.js는 아무것도 안 불러와서 꼬이지 않음)

export const T = 32;                 // 타일 한 칸 크기 (px)
export const MW = 80, MH = 72;       // 마을 지도 칸 수 (지도 모양은 game-map.js)
export const START = { x: 40.5 * T, y: 34.5 * T };   // 광장 분수 아래
export const FACES = ['#ffe0c2', '#f7c9a0', '#d9a77a', '#a8754f', '#ffd4e0', '#c9f0d2', '#d6e4ff', '#fff3b0', '#ffffff', '#7c7c86', '#ffeedf', '#ffd6c2', '#e9bb92', '#c48a60', '#7a4e36'];   // 2026-12-24 사용자: 살짝 더 밝은 살색 등 5개 (뒤에만) · 2026-11-23 사용자: 아예 하얀색 · 어두운 회색 추가 (뒤에만 붙임)
export const BODIES = ['#e8553a', '#4f9d5a', '#3d7bd9', '#9a5ad6', '#e9a23b', '#2f3b4f', '#ef7fa6', '#2bb3a6'];
export const EYES = ['dot', 'happy', 'sleep', 'wow'];
// 헤어스타일 · 헤어 색 (겉모습만, 언제든 무료로 바꿈). none = 민머리(처음 모습)
// 헤어: 예전 코드 그림 6종 + 2026-11-18 사용자 그림 8종(h1~h8). 둘 다 고를 수 있음
export const HAIRS = [{ id: 'none', n: '민머리' }, { id: 'short', n: '짧은 머리' }, { id: 'side', n: '옆머리 대머리' }, { id: 'bowl', n: '바가지 머리' }, { id: 'spiky', n: '삐죽 머리' }, { id: 'long', n: '긴 머리' }, { id: 'pony', n: '묶은 머리' },
  { id: 'h1', n: '숏컷' }, { id: 'h2', n: '넘긴 앞머리' }, { id: 'h3', n: '가르마 머리' }, { id: 'h4', n: '뾰족 머리' },
  { id: 'h5', n: '웨이브 단발' }, { id: 'h6', n: '양갈래' }, { id: 'h7', n: '옆 웨이브' }, { id: 'h8', n: '긴 단발' },
  // 2026-12-24 사용자: 💇 스킨샵에서 파는 헤어 23종 (paid). 가진 것 = hats의 'hair:id', 값은 악세사리처럼 살수록 두 배 (2만 → 4만 …, 악세사리와는 따로 셈). 보유 효과 없음
  ...[['p1', '스파이키'], ['p2', '바가지 컷'], ['p3', '포니테일'], ['p4', '풍성한 양갈래'], ['p5', '아프로'], ['p6', '일자 단발'], ['p7', '똥머리'], ['p8', '리젠트'], ['p9', '긴 생머리'], ['p10', '모히칸'], ['p11', '가르마 펌'],
    ['p12', '뻗친 머리'], ['p13', '둥근 단발'], ['p14', '뽀글 머리'], ['p15', '레이어드 컷'], ['p16', '방울 양갈래'], ['p17', '헝클어진 머리'], ['p18', '어깨 생머리'], ['p19', '당고 머리'], ['p20', '옆 포니테일'], ['p21', '허리 생머리'], ['p22', '뱅 숏컷'], ['p23', '물결 머리']].map(([id, n]) => ({ id, n, paid: 1 }))];
export const HAIRS_FREE = HAIRS.filter(h => !h.paid), HAIR_SHOP = HAIRS.filter(h => h.paid);
export const hairOwned = hats => (Array.isArray(hats) ? hats : []).filter(k => typeof k === 'string' && k.startsWith('hair:')).length;
export const STYLE_MAX = 1e8;   // 2026-12-24 사용자: 안경 · 수염 · 헤어 값은 1억에서 멈춤
export const hairCost = hats => Math.min(STYLE_MAX, 20000 * 2 ** hairOwned(hats));   // 다음에 살 헤어 값
export const hairOk = (hats, id) => { const h = HAIRS.find(x => x.id === (id || 'none')); return !!h && (!h.paid || (Array.isArray(hats) && hats.includes('hair:' + h.id))); };
export const hairId = id => id || 'none';
// 이름표 배경색 (2026-11-20): '' = 기본 (나는 주황, 다른 사람은 남색). 저장 life.tagc
export const TAG_COLORS = ['', '#e8553a', '#d6336c', '#9c36b5', '#6c4fc2', '#3b5bdb', '#1c7ed6', '#0c8599', '#2b8a3e', '#5c940d', '#e67700', '#c2410c', '#8a5a32', '#495057', '#1f2a3a'];
const NPC_HAIR_COLORS = ['#3a2a20', '#7a4a2a', '#e8c15a', '#d0502f', '#c9ccd4', '#f2a0c2', '#5b86e0', '#5fae5a', '#141418', '#5b2b9c'];   // 2026-11-23 사용자: 완전 검은색 · 보라색 추가 (뒤에만 붙임). 보라는 다시 잡음: 밝은 보라 #8a4fd6 → 짙은 보라 #5b2b9c
export const HAIR_COLORS = [...NPC_HAIR_COLORS, '#ffffff', '#f3e2b8', '#8f2742', '#7ed3c0', '#2c3a6e', '#b8a4ea'];   // 2026-12-24 사용자: 백금발 · 와인 · 민트 · 남색 · 연보라 5개 (뒤에만)
export const MAX_LV = 100;
export const START_GOLD = 500;
export const POINTS_PER_LV = 4;

// ───────── 활 · 원거리 밸런스 (시험 계산으로 맞춘 값) ─────────
// 2026-11-20 밸런스(100레벨 시험): 필살기 확률 최대 30% · 배율 최대 6.5배 (마법사 후반이 두 배로 셌음), 활 공격 속도 최대 2 → 2.3배, 민첩 1당 체력 +2
export const SP_MAX = 30, SPMUL_MAX = 6.5, BOW_ASPD_MAX = 2.3;
export const MELEE_K = 2.6, STAFF_K = 1.7, STAFF_SP = 1, BOW_DEX = 2, BOW_GAP = 1.1, BOW_M = .9, FAR_LEAD = .6, FAR_WALK = .8;
// 원거리 거리 유지: 몬스터에게 맞은 뒤 kite 확률(민첩 1당 +0.08%p, 최대 kiteMax)로 뒤로 물러나서 back초 동안 안 맞음
export const FAR_KITE = .2, FAR_KITE_MAX = .4, FAR_BACK = .7;

// ───────── 닉네임 · 비밀번호 규칙 (기획서 7-1) ─────────
// 김치복님 본인 계정 이름은 정확히 이 이름만 가입 가능 (한 번 가입되면 다른 사람은 못 씀)
export const OWNER_NICK = '김치복';
export const NICK_BAN = ['김치복', '치복', '관리자', '운영자', '운영진', 'admin', 'gm'];
export const COMMON_PW = ['password1', 'qwer1234', 'abc12345', 'asdf1234', 'qwerty123', '1q2w3e4r', 'zxcv1234', 'iloveyou1', 'password123', 'a1234567', '1q2w3e4r5t', 'qwerty1234', 'asdf12345', 'abcd1234', 'aa123456', 'qwer12345'];
// 2026-11-24 규칙 밖이지만 하나씩 허용한 닉네임 (사용자 결정, 'ㅡ' 일반 허용은 안 함)
export const NICK_EXTRA = ['빈ㅡ이'];
export function nickChecks(n = '') {
  const len = [...n].length;
  return { len: len >= 2 && len <= 10, chars: NICK_EXTRA.includes(n) || /^[가-힣a-zA-Z0-9]+( [가-힣a-zA-Z0-9]+)*$/.test(n), name: n === OWNER_NICK || !NICK_BAN.some(b => n.replace(/ /g, '').toLowerCase().includes(b)) };   // 2026-11-20 띄어쓰기 허용 (가운데 한 칸씩, 띄어쓰기 포함 10글자)
}
export function pwChecks(p = '', n = '') {
  return { len: p.length >= 8 && p.length <= 64, mix: /[a-zA-Z]/.test(p) && /\d/.test(p), nick: !n || !p.toLowerCase().includes(n.toLowerCase()), common: !COMMON_PW.includes(p.toLowerCase()), repeat: !/^(.)\1*(.)\2*$/.test(p) };
}
export const allOk = o => Object.values(o).every(Boolean);

// ───────── 성장 (기획서 3장) ─────────
export const pick = a => a[Math.floor(Math.random() * a.length)];
// 2026-11-20 사용자 요청: 저레벨은 그대로, 15레벨부터 1레벨마다 필요 경험치 +1% (20 ×1.05 · 30 ×1.15 · 40 ×1.25 · 50 ×1.35 · 55부터 ×1.4 고정)
// 2026-11-21 고렙 조정 (사용자 요청): 70레벨부터 1레벨마다 필요 경험치 +8%씩 더 (70 ×1.08 · 75 ×1.48 · 80 ×1.88 · 85 ×2.28)
// 2026-11-21 90레벨부터 더 가파르게: ×(1 + .05d + .003d²), d = L − 89 (100 ×1.9 · 110 ×3.4 · 120 ×5.4 더)
const late = d => 1 + .05 * d + .003 * d * d;
// 초보자 버프: 레벨 NEWBIE.max 까지 경험치·골드 2배 (보너스 %에 곱해서 정말 2배가 되게: (100 + B) × 2 − 100)
export const NEWBIE = { max: 50, exp: 2, gold: 2 };
export const newbie = c => (c?.lv || 1) <= NEWBIE.max;
const nbB = (nb, k, B) => (nb ? Math.round(((100 + B) * k - 100) * 100) / 100 : B);
export const expCurve = L => (1 + Math.max(0, Math.min(L, 55) - 15) * .01) * (1 + Math.max(0, L - 69) * .08) * late(Math.max(0, L - 89));
export const needExp = L => Math.round(100 * Math.pow(L, 2) * expCurve(L));   // 2026-11-19: 50 → 100 (레벨업 경험치 2배, 사용자 요청)
// ───────── 장비 (뽑기로만 얻음, 기획서 3-2) ─────────
// 등급 7개. m: 수치 배율, p: 뽑기 확률(%), d: 분해할 때 골드 배율
// 단계(1~6)가 등급보다 훨씬 중요함: 한 단계 위의 '빈약'이 아래 단계 '신화'보다 셈
export const GRADES = {
  poor: { n: '빈약', c: '#8b8f98', m: .85, p: 30, d: .8 },
  normal: { n: '일반', c: '#5d6b7e', m: 1, p: 32, d: 1 },
  uncommon: { n: '고급', c: '#2f9e4f', m: 1.1, p: 20, d: 1.3 },
  rare: { n: '희귀', c: '#2f6fd0', m: 1.2, p: 11, d: 1.7 },
  epic: { n: '영웅', c: '#8a48cc', m: 1.32, p: 5, d: 2.3 },
  legend: { n: '전설', c: '#e0731c', m: 1.45, p: 1.7, d: 3.2 },
  myth: { n: '신화', c: '#e0304a', m: 1.6, p: .3, d: 5 },
};
export const STAGES = 9;   // 2026-11-22 무기·방어구 모두 9단계까지 (7·8·9단계 그림 w-<종류>-<단계>.webp, a-<부위>-<단계>.webp)
export const W_STAGES = 9;
export const maxSt = () => STAGES;
// 사냥터 이름 (예전 장비 단계 이름. 지금은 사냥터 설명에만 씀)
export const TIERS = [{ n: '들판', req: 1 }, { n: '숲', req: 10 }, { n: '협곡', req: 25 }, { n: '공장', req: 40 }];
// 클래스 = 지금 쓰는 무기. 무기 3개는 모두 끼고 있고, 클래스는 언제든 무료로 바꿈
export const CLASSES = { sword: { n: '검사', i: '🗡️', st: 'str' }, bow: { n: '궁수', i: '🏹', st: 'dex' }, staff: { n: '마법사', i: '🪄', st: 'int' } };
// 무기 종류. st: 공격력을 올려 주는 능력치, far: 원거리 (몬스터가 다가오는 동안 먼저 때림), m: 같은 단계 무기 공격력 배율
export const WTYPES = { sword: { n: '검', i: '🗡️', gap: 1.0, m: 1, st: 'str', k: MELEE_K },
  staff: { n: '지팡이', i: '🪄', gap: 1.1, m: .95, sp: STAFF_SP, st: 'int', far: true, k: STAFF_K }, bow: { n: '활', i: '🏹', gap: BOW_GAP, m: BOW_M, st: 'dex', far: true, k: BOW_DEX } };
// 원거리 무기: 몬스터가 다가오는 시간(초)만큼 먼저 공격, 걸어가는 시간도 줄어듦 (FAR.walk 배)
export const STAFF_WALK = .97;   // 2026-11-24 .8 → .97 (시뮬: 대신 마법 폭발 SPLASH로 처치 수를 맞춤)   // 2026-11-20 마법사는 멀리서 마법을 쏴서 몬스터 사이를 덜 걸음 (이동이 느려 뒤처지던 것 보완)
export const CHAIN = { r: 3, k: .7 };   // 2026-11-20 번개 사슬 연쇄: r칸 안 다른 몬스터로 튐. 서버는 튄 피해 × k를 다음 몬스터에 미리 넣음 (주변 몬스터가 늘 다 있진 않으니 조금 깎음)
// 2026-11-20 궁수 관통 화살: 기본 공격·화살 스킬이 맞은 몬스터 뒤(r칸 안) 몬스터 하나에 k만큼 더 (보스 빼고). 서버는 다음 몬스터에 미리 넣음
export const PIERCE = { k: .75, k2: .4, r: 3 };   // 2026-11-24 2단계: 뒤 두 번째 몬스터에게도 k2 (분신 6분: 팔라딘 495 · 와일드헌터 365 · 워록 342)   // 2026-11-24 .3 → .75 (시뮬로 검사와 맞춤)
// 2026-11-24 마법사 마법 폭발: 맞은 몬스터 옆(SPLASH.r칸 안) 몬스터 하나에 SPLASH.k만큼 (보스 빼고). 서버는 궁수 관통과 같은 D.pierce로 다음 몬스터에 미리 넣음
export const SPLASH = { k: .5, r: 2.2 };   // 2026-11-24 2단계: .35 · 1.8칸 → .5 · 2.2칸
export const CLEAVE = { hit: .35, sk: .6, r: 1.6 };   // 2026-11-20 검사 다수 타격: 기본 공격은 주변(r칸) 몬스터에 35% (100레벨 시험 뒤 25 → 35), 공격 스킬은 주변 모두에 60%
export const FAR = { lead: FAR_LEAD, walk: FAR_WALK, kite: FAR_KITE, kiteMax: FAR_KITE_MAX, back: FAR_BACK };
// 장비 칸 6개: 무기 3 + 방어구 3. k: 방어구 칸별 수치 배율
export const SLOTS = { sword: { n: '검', i: '🗡️' }, bow: { n: '활', i: '🏹' }, staff: { n: '지팡이', i: '🪄' }, hat: { n: '모자', i: '⛑️', k: .5 }, armor: { n: '갑옷', i: '🧥', k: 1 }, shoes: { n: '신발', i: '👢', k: .35 } };
export const WEAPON_SLOTS = ['sword', 'bow', 'staff'], ARMOR_SLOTS = ['hat', 'armor', 'shoes'];
// 2026-12-05 사용자: 🎒 가방 → 장비 탭 프리셋 (무기 · 방어구 · 장신구 각 5개, 무료). 저장 life.gp = { w: [5], a: [5], j: [5] } 칸마다 null 또는 { n: 이름, s: 저장한 것 }
//   w · a: s = { 칸: 장비 id } (그때 비어 있던 칸은 안 넣음) / j: s = { ring: [uuid…], neck, ear, brace } (life.jw 사본)
export const GP = { n: 5, nameMax: 8, kinds: { w: { n: '무기', slots: WEAPON_SLOTS }, a: { n: '방어구', slots: ARMOR_SLOTS }, j: { n: '장신구' } } };
export const gpOf = c => { const L = c.life || {}, G = L.gp && typeof L.gp === 'object' ? L.gp : {}; for (const k of Object.keys(GP.kinds)) G[k] = Array.from({ length: GP.n }, (_, i) => (Array.isArray(G[k]) ? G[k][i] : null) || null); return G; };
export function gpSnap(c, k) {   // 지금 낀 것
  if (k === 'j') { const J = c.life?.jw || {}, o = {}; for (const t of Object.keys(J)) { const L = (J[t] || []).filter(Boolean); if (L.length) o[t] = [...L]; } return o; }
  const o = {}; for (const s of GP.kinds[k].slots) if (c.equip?.[s]?.id) o[s] = c.equip[s].id; return o;
}
export const ITEM_NAMES = {
  sword: ['나무 검', '청동 검', '강철 기사검', '룬 블레이드', '용비늘 대검', '김치 성검', '고대 룬 대검', '천상의 성검', '핏빛 마검'],
  bow: ['나무 활', '사냥꾼 활', '강철 장궁', '바람의 활', '불사조 활', '별빛 활', '고대 룬 장궁', '천상의 날개 활', '핏빛 마궁'],
  staff: ['나뭇가지 지팡이', '수정 지팡이', '달빛 지팡이', '번개 지팡이', '용의 눈 지팡이', '우주 지팡이', '고대 룬 지팡이', '천상의 지팡이', '핏빛 마장'],
  hat: ['천 두건', '가죽 모자', '철 투구', '기사 투구', '용 투구', '황금 왕관 투구', '고대 룬 투구', '천상의 날개 투구', '핏빛 마왕 투구'],
  armor: ['천 옷', '가죽 갑옷', '사슬 갑옷', '판금 갑옷', '용비늘 갑옷', '황금 갑옷', '고대 룬 갑옷', '천상의 날개 갑옷', '핏빛 마왕 갑옷'],
  shoes: ['짚신', '가죽 신발', '철 장화', '기사 장화', '바람 장화', '황금 장화', '고대 룬 장화', '천상의 날개 장화', '핏빛 마왕 장화'],
};
// 단계별 기본 수치 (일반 등급 기준). 무기 공격력 · 방어구 방어 · 방어구 체력
export const W_ATK = [7, 15, 34, 72, 145, 280, 540, 1040, 2000], A_DEF = [3, 8, 17, 36, 72, 140, 270, 520, 1000], A_HP = [17, 38, 85, 180, 360, 700, 1350, 2600, 5000];
export const STATS = {   // 2026-11-24 설명은 보는 사람의 직업 기준 (statTip): 주 능력치면 전부, 아니면 받는 것만. 숫자는 MAIN에서 읽음
  str: { n: '힘', i: '💪', main: 'sword', get d() { return statTip('str', 'sword'); } },
  dex: { n: '민첩', i: '🏃', main: 'bow', get d() { return statTip('dex', 'bow'); } },
  int: { n: '지력', i: '🧠', main: 'staff', get d() { return statTip('int', 'staff'); } },
  luk: { n: '운', i: '🍀', get d() { return statTip('luk'); } } };
// 능력치 i 설명 (2026-11-24 다시: 보는 사람 직업 기준, 한 줄에 '이름 · 값 · 최대')
const ST_CN = { sword: '⚔️ 검사', bow: '🏹 궁수', staff: '🔮 마법사' };
const ST_ALL = { str: [['❤️ 체력', '+5'], ['🛡️ 물리 방어', '+0.5']], dex: [['❤️ 체력', '+2'], ['💨 회피', '+0.2%', '최대 45%']], int: [['🛡️ 마법 방어', '+0.5']] };
export function statTip(k, cls) {
  const pc = v => '+' + +(v * 100).toFixed(3) + '%', row = ([l, v, m]) => `<li><span>${l}</span><b>${v}</b>${m ? `<em>${m}</em>` : ''}</li>`;
  if (k === 'luk') return ['<div class="sd-h">🍀 생활 능력치 <small>(모든 직업 같아요)</small></div><div class="sd-s">1점 찍을 때마다</div><ul class="sd">',
    ...[['🐟 물고기·작물 값', '+' + LUK_VAL.k + '%', '최대 ' + LUK_VAL.max + '%'], ['🍀 대박', '+' + LUCKY.k + '%', '최대 ' + LUCKY.max + '%'], ['🔨 강화 성공', '+0.05%p', '최대 10%p (칭호 포함, 축제 +3%p는 따로)']].map(row),   /* 2026-11-24 제보: 최대치가 설명에 없었음 (derive enhB 상한 15) */
    '</ul><div class="sd-n">🍀 대박: 물고기 한 마리 더 · 나무·바위 두 배 · 작물 하나 더<br>사냥·레이드 전투와 뽑기 확률에는 영향 없어요</div>'].join('');
  const main = { str: 'sword', dex: 'bow', int: 'staff' }[k], me = cls || main, own = me === main;
  const atkN = main === 'staff' ? '🔮 마력' : '⚔️ 공격력', kk = main === 'sword' ? MELEE_K : main === 'bow' ? BOW_DEX : STAFF_K, [spK, spC] = MAIN.sp[main], [smK, smC] = MAIN.spm[main];
  const mine = [[atkN, '+' + kk], ['📈 전체 ' + atkN.slice(3), pc(MAIN.atk[main])], ['⚡ 공격 속도', pc(MAIN.aspd), '최대 ' + MAIN.aspdCap[main] + '배'],
    ['🎯 치명타 확률', '+' + MAIN.crit + '%', '최대 ' + CRIT_MAX + '%' + (main === 'bow' ? ' (매의 눈 100%)' : '')],
    ['💥 필살기 확률', '+' + spK + '%', '최대 ' + spC + '% · 장비로 더'] , ['💥 필살기 피해', pc(smK), '최대 ' + smC + '배'],
    ...(MAIN_BOSS[main] ? [['👑 보스 피해', '+' + MAIN_BOSS[main][0] + '%', '최대 ' + MAIN_BOSS[main][1] + '% · 다른 보스 피해와 따로 곱함']] : []),   /* 2026-11-29 */
    ...(main === 'staff' ? [['❤️ 체력', '+' + MAIN.staffHp]] : [])];
  if (own) return `<div class="sd-h">★ ${ST_CN[me]}의 주 능력치</div><div class="sd-s">1점 찍을 때마다</div><ul class="sd">${[...mine, ...ST_ALL[k]].map(row).join('')}</ul>`;
  return `<div class="sd-h">${ST_CN[me]}에게는 보조 능력치</div><div class="sd-s">1점 찍을 때마다</div><ul class="sd">${ST_ALL[k].map(row).join('')}</ul><div class="sd-n">공격력 · 공격 속도 · 치명타 · 필살기는 ${ST_CN[main]}가 찍을 때만 올라요</div>`;
}
// 강화: 장비가 아니라 장비 칸(슬롯)을 강화. 장비를 바꿔도 강화 단계는 그대로
// 2026-11-23 능력치 개편 (사용자): 주 능력치(검사 힘 · 궁수 민첩 · 마법사 지력) 하나가 공격력·공격 속도·치명타·필살기를 같이 올림
//   이동 속도는 능력치에서 뺌 (스킨으로) · 검사는 기본 이동 +15% (2026-11-24 #46) · 궁수는 몬스터 사이 걷는 시간 ×0.85 · 마법사는 지력 1당 체력 +3
//   운은 전투 능력치가 아님: 골드 · 물고기·작물 값 · 행운(가끔 두 배) · 강화 확률. 뽑기 확률과는 상관없음
// 2026-11-24 클래스 피해 배율 (레벨과 상관없이 공격력 · 마력에 곱함). 분신 6분 시험: 궁수는 전직 전·후 모두 검사의 75% → 올림, 마법사는 전직 전 90% → 조금
export const CLS_DMG = { sword: 1, bow: 1.62, staff: 1.33 };   // 2026-11-24 6단계 (2번 평균: 와헌 98.1% · 워록 100.3% · Lv.90 궁수 94.8% · 마법사 96.8%)   // 5단계 1.55   // 2026-11-24 5단계 (2번 평균: 와헌 99% · 워록 96% · Lv.90 궁수 92% · 마법사 94%)   // 4단계 1.42 · 1.24   // 2026-11-24 4단계 (15분: 와헌 88% · 워록 87% · Lv.90 궁수 82% · 마법사 87% → 98% 목표, 피해 1%당 처치 약 0.7%)
export const MAIN = { atk: { sword: .0004, bow: .0006, staff: .00015 }, aspd: .0025, aspdCap: { sword: 1.5, bow: 1.75, staff: 1.5 }, crit: .1, sp: { sword: [.03, 10], bow: [.03, 10], staff: [.1, 30] }, spm: { sword: [.01, 4], bow: [.01, 4], staff: [.02, 6.5] }, swordSpd: .15, bowWalk: .97, staffHp: 3 };
// 2026-11-29 사용자: 주 능력치로 보스 피해 (검사 = 힘 · 마법사 = 지력, 궁수는 없음). [1점당 %, 상한 %] — 약 Lv.120 (주 능력치 476점)에 상한
// 2026-11-29 사용자: 능력치 몫은 다른 보스 피해(장비 · 스킨 · 칭호)와 더하지 않고 따로 곱함 → 장비 보공 옵션이 세 직업 모두에게 같은 비율로 늘어남
//   (더하기였을 때 최대 280% · 112%와 같은 세기: 스킨 보스 피해 약 +170% 기준)
export const MAIN_BOSS = { sword: [.2185, 104], staff: [.0872, 41.5] };
export const mainBossP = (cls, mainSt) => MAIN_BOSS[cls] ? Math.min(MAIN_BOSS[cls][1], mainSt * MAIN_BOSS[cls][0]) : 0;
export const MSHIELD = { add: 10, cap: 40, sec: 8 };   // 마법사 마법 보호막: 켜진 8초 동안 필살기 확률 +10% (2026-11-25 상한 없앰, cap은 안 씀)
export const spNow = (D, on) => on && D.magic ? D.sp + MSHIELD.add : D.sp;   // 2026-11-25 마법 보호막 +10%도 상한 없이 (외부 몫)
export const spHit = (D, on) => Math.random() * 100 < spNow(D, on);   // 필살기 굴리기 (on = 마법 보호막이 켜져 있음)
export const LUCKY = { k: .005, max: 2 };   // 2026-11-24 사용자: 최대 5% → 2%, 운 400에서 끝. 운 1당 대박 0.005% (최대 2%): 물고기 두 마리 · 채집 두 배 · 작물 하나 더
// ═════ 2026-11-30 지시서 32 (P0) 골드 회계: 모든 골드 증감을 아래 키로 나눠 셈 (life.cnt). 생성 = 서버가 새로 만든 골드 · 소각 = 사라진 골드 · 이전 = 유저 ↔ 분수 · 마을 금고 · 다른 유저
//   요청마다 '보유 골드 변화 = 생성 − 소각 − 이전(나감) + 이전(들어옴)'을 확인하고, 안 맞는 차이는 goldUnk에 (원인 불명, 0이 정상)
export const GOLD_IN = ['huntG', 'raidG', 'gdgG', 'eventG', 'offG', 'npcG', 'dailyG', 'loginG', 'guideG', 'convG', 'fishG', 'cropG', 'cafeG', 'rentG', 'jpG', 'jpHsG', 'svOtherG', 'craftBackG', 'giveBackG', 'mkSellG', 'npcMkG', 'jpJkG', 'dropG', 'adminG', 'houseRefG', 'guildWorkG', 'guildRefundG'];   /* 2026-12-01 houseRefG = 집 단계 초기화로 돌려준 골드 */   // 2026-11-30 지시서 33: npcMkG = NPC가 경매장에서 산 대금(새 골드) · jpJkG = 잭팟 레이드 지급(꺼져 있음)
// 분류: 생성 = huntG · raidG · … · npcMkG · adminG / 유저 사이 이전 = mkSellG ↔ mkBuyG (차액은 수수료 소각 · 금고 1%) / 분수 → 유저 = jpG · jpHsG (분수에 모인 돈 = 유저가 이미 낸 wishG에서 온 돈) / 마을 금고 = 유저 돈이 아니라 따로 세는 숫자 (spend의 1%, 유저 잔액에서 두 번 빼지 않음)
export const GOLD_OUT = ['gachaG', 'enhG', 'skgG', 'wishG', 'potG', 'skinG', 'incG', 'giveG', 'hireG', 'jobG', 'skpG', 'houseG', 'farmShopG', 'fishShopG', 'presetG', 'statResetG', 'craftG', 'accSlotG', 'toolG', 'lostG', 'hsOutG', 'mkBuyG', 'otherOutG', 'guildPostG'];   // hsOutG = 정직 선택으로 분수에 되돌린 돈 (유저 → 분수 이전)
export const LIFE_PRICE_K = .4;   // 2026-11-30 사용자: 물고기 · 작물 값 효과를 모두 60% 줄임 (아래 맨 끝 lifePriceNerf가 표마다 곱함)
export const LUK_VAL = { k: .04, max: 12 };   // 운 1당 물고기·작물 값 +0.04% (최대 +12%) — 2026-11-30 예전 0.1% · 30%에서 줄임
export const luckyP = luk => Math.min(LUCKY.max, (luk || 0) * LUCKY.k);
export const LUK_GOLD_MAX = 100;   // 2026-11-20 운으로 오르는 골드는 최대 +100% (2배)
export const presetSkipCost = lv => Math.max(1, lv | 0) * 1000;   // 2026-11-22 기다리지 않고 바로 바꾸는 값 (100레벨 = 10만 골드)
export const PRESET_CD = 10 * 60e3;   // 2026-11-20 능력치 프리셋은 10분에 한 번 바꿀 수 있음
// 2026-11-28 사용자: +21부터 강화 시도에 캐릭터 레벨 제한 (목표 단계 → 필요한 캐릭터 레벨). +20까지는 제한 없음
export const ENH_LVREQ = { 21: 120, 22: 130, 23: 140, 24: 150, 25: 160, 26: 165, 27: 170, 28: 175, 29: 180, 30: 190 };
export const enhNeed = cur => ENH_LVREQ[cur + 1] || 0;   // 지금 +cur → 다음 단계에 필요한 캐릭터 레벨 (0 = 제한 없음)
export const ENH_MAX = 30, ENH_STEP = .06;   // 2026-11-20 최대 +10 → +20 · 2026-11-28 사용자: +30
export const ENH_RATE = [100, 95, 90, 80, 70, 60, 50, 40, 35, 30, 27, 24, 21, 18, 15, 12, 10, 8, 6, 5, 5, 4.7, 4.3, 4, 3.7, 3.3, 3, 2.7, 2.3, 2];   // 2026-11-28 +20 → +30: 5% → 2%
// 운이 높으면 강화 성공 확률 증가 (1포인트당 +0.05%p). 운 · 칭호 · 마을 축제를 합쳐 최대 +15%p (derive의 enhB)
export const enhRate = (enh, D) => Math.round(Math.min(100, (ENH_RATE[enh] ?? 2) + (D?.enhB || 0)) * 10) / 10;
export const ENH_COST = [700, 1400, 2400, 3600, 5600, 8400, 12000, 17000, 22000, 30000, 40000, 52000, 66000, 82000, 100000, 125000, 155000, 190000, 230000, 280000,
  19e6, 25e6, 32e6, 42e6, 54e6, 70e6, 90e6, 116e6, 150e6, 194e6];   // 2026-11-28 사용자: +20 → +30 (한 부위 기대 비용 약 50억: 보너스 10%p + 대장장이 축제 3%p일 때)
export const ENH_BONUS_MAX = 10;   // 2026-11-28 사용자: 강화 확률 보너스(운 · 칭호) 상한 15 → 10%p. 대장장이 축제 +3%p는 상한과 따로
// fx = 보유 효과 (가지고만 있어도 붙음. 쓰고 있지 않아도 됨)
// 스킨샵 값 (2026-11-18 평균화): 최소 10,000 · 10k ≈ 효과 3점, 15k ≈ 4점, 20k ≈ 5점, 30k ≈ 7점 (공격·경험치·골드·체력·방어 1% = 1점, 치명타 1%p = 1.5점, 생활 효과는 절반)
// clear = 투명 모자 (2026-11-19): 아무 효과 없음. 2026-11-20부터 스킨샵에서 무료로 받음 (가이드 단계, 예전에 받은 사람은 그대로). 쓰면 머리 장비가 안 보이고 헤어는 그대로
export const HATS = [{ id: 'none', n: '없음', price: 0 }, { id: 'clear', n: '✨ 투명 모자', price: 0 }, { id: 'ribbon', n: '🎀 리본', price: 10000, fx: { expP: 3 } }, { id: 'sprout', n: '🌱 새싹', price: 10000, fx: { farmP: 6 } }, { id: 'cat', n: '🐱 고양이 귀', price: 15000, fx: { crit: 2, expP: 1 } }, { id: 'straw', n: '👒 밀짚모자', price: 15000, fx: { fishP: 8 } }, { id: 'kimchi', n: '🥬 김치 머리띠', price: 20000, fx: { atkP: 2, goldP: 2 } },
  { id: 'rdragon', n: '🐉 용의 뿔', price: 0, raid: 'rdragon', fx: { atkP: 4, crit: 2 } },
  { id: 'ogre', n: '👹 오우거 투구', price: 0, raid: 'ogre', fx: { hpP: 5, defP: 4 } },
  { id: 'lich', n: '☠️ 서리 왕관', price: 0, raid: 'lich', fx: { atkP: 3, crit: 2 } },   // 2026-11-22 서리 해골 군주 레이드 (경험치 효과 없음 — 사용자 요청)
  { id: 'magic', n: '💗 마법소녀 왕관', price: 30000, fx: { expP: 4, crit: 2 } },
  { id: 'cyber', n: '⚡ 사이버 전사 헬멧', price: 50000, fx: { defP: 3, expP: 2 } },   // 2026-11-21 사이버 전사 세트 (스킨샵): 값은 높게, 효과는 마법소녀 정도로만
  { id: 'winter', n: '🧣 겨울 털모자', price: 1000000, fx: { lucky: 0.1 } },
  { id: 'office', n: '☕ 야근 머리', price: 100000000, fx: { critD: 0.5 } },   // 2026-11-29 스킨샵 (부위마다 1억 골드 · 치명타 피해 +0.5%, shop-skin2.py) 직장인 세트
  { id: 'carrot', n: '🥕 당근 모자', price: 100000000, fx: { critD: 0.5 } },   // 2026-11-29 스킨샵 (부위마다 1억 골드 · 치명타 피해 +0.5%, shop-skin2.py) 당근 잠옷 세트   // 2026-11-24 겨울 준비 세트 (스킨샵, 부위마다 100만 골드 · 생활 대박 확률 +0.1%, winter-skin.py)
  { id: 'mecha', n: '🤖 메카 헬멧', price: 600000, fx: { atkP: 2 } },   // 2026-11-24 메카 세트 (스킨샵, 부위마다 60만 골드 · 공격력 +2%, mecha-skin.py)
  { id: 'cheetah', n: '🐆 치타 헌터 고글 모자', price: 300000, fx: { spdP: 2 } },   // 2026-11-24 치타 헌터 세트 (스킨샵, 부위마다 30만 골드 · 이동 속도 +2%, cheetah-skin.py)
  { id: 'wind', n: '🌪️ 바람의 정령 투구', price: 200000, fx: { aspd: 2 } },   // 2026-11-24 바람의 정령 세트 (스킨샵, 부위마다 20만 골드 · 공격 속도 +2%, wind-skin.py)
  { id: 'fishking', n: '🎣 낚시왕 모자', price: 0, fk: 1, fx: { fishP: 8, fishZ: 2 } },
  { id: 'mineking', n: '⛏️ 채굴왕 헬멧', price: 0, fk: 1, fx: { gather: 1, hpP: 3 } },
  { id: 'santa', n: '🎅 산타 모자', price: 0, fk: 1, fx: { fishSpd: 1, growSpd: 1 } },   // 2026-12-24 사용자: 산타 세트 = 크리스마스 선물 상자에서만 (부위마다 전투 · 생활 효과 다르게)
  { id: 'lumberking', n: '🪓 벌목왕 모자', price: 0, fk: 1, fx: { gather: 1, atkP: 2 } },
  { id: 'enhking', n: '🔨 강화왕 고글 투구', price: 0, fk: 1, fx: { atkP: 2 } },   // 2026-11-24 강화왕 세트 (대장간 강화왕 탭, 6칸 강화 합으로 받음)   // 2026-11-23 벌목왕 세트 (벌목소 보상, 채굴왕과 같은 방식)
  { id: 'farmking', n: '🌾 농사왕 밀짚모자', price: 0, fk: 1, fx: { farmP: 8, goldP: 2 } },
  { id: 'huntking', n: '⚔️ 사냥왕 모자', price: 0, fk: 1, fx: { atkP: 2, expP: 2 } },
  { id: 'bingom', n: '🎱 빙고 마스터 모자', price: 0, fk: 1, bgc: 1, fx: { goldP: 2, expP: 1 } },
  { id: 'jking', n: '👑 왕의 익선관', price: 0, fk: 1, bgc: 1, fx: { critD: 1 } },
  { id: 'jqueen', n: '🎀 왕비의 대수머리', price: 0, fk: 1, bgc: 1, fx: { critD: 1 } },
  { id: 'jgeneral', n: '⚔️ 장군 투구', price: 0, fk: 1, bgc: 1, fx: { atkP: 1 } },
  { id: 'jscholar', n: '📖 선비 갓', price: 0, fk: 1, bgc: 1, fx: { atkP: 1 } },   // 2026-11-29 조선 세트 (이벤트 상점, 부위마다 이벤트 코인 30개, joseon-skin.py)
  { id: 'maid', n: '🎀 알바왕 머리띠', price: 0, fk: 1, fx: { goldP: 2, hpP: 1, cafeP: 10 } },
  { id: 'mirror', n: '🪞 거울 마녀 모자', price: 0, fk: 1, mws: 1 },   // 2026-12-04 거울 마녀 (거울 조각으로 삼, 효과는 옵션 life.mwk)
  { id: 'paladin', n: '🛡️ 팔라딘 투구', price: 0, fk: 1, fx: { jsk_paladin: 10 } },
  { id: 'warlock', n: '💀 워록 두건', price: 0, fk: 1, fx: { jsk_warlock: 10 } }, { id: 'wildhunter', n: '🐺 와일드헌터 늑대 두건', price: 0, fk: 1, fx: { jsk_wildhunter: 10 } }];   // 2026-11-23 와일드헌터 세트 (전직관 델빈 '스킨' 탭, 4부위: 두건·갑옷·눈·활)   // 2026-11-23 워록 세트 (전직관 멀린 '스킨' 탭)   // 2026-11-23 팔라딘 세트 (전직관 헤럴드 '스킨' 탭, 4부위: 투구·갑옷·눈·검). jobSk = 팔라딘 스킬 공격력   // 2026-11-22 알바왕(메이드복) 세트: 카페 '알바왕' 탭 보상. 경험치 효과는 넣지 않음 (사용자 요청)   // 2026-11-21 빙고 마스터 (이벤트 상점 이벤트 코인 상점, 효과는 임시)   // 2026-11-21 사냥왕 (사냥꾼 쉼터 보상)   // fk = 낚시점 '낚시왕' 보상 (2026-11-19, 상점에 안 팖)   // 2026-11-18 마법소녀 세트 (스킨샵)   // raid = 레이드에서만 얻음 (상점에 안 팖)
// 눈 모양 스킨 (가진 것은 hats 목록에 'eye:별' 처럼 저장). dot은 기본
// 2026-11-26 사용자: 🕶️ 악세사리 (안경 · 수염). 가진 것 = hats의 'acc:id', 낀 것 = life.acc {g 안경, b 수염} (안경 하나 + 수염 하나 같이 낄 수 있음)
// 보유 효과는 모두 공격력/마력 +0.5%. 값은 살수록 두 배: 처음 2만 → 4만 → 8만 … (가진 악세사리 수로 정함)
export const ACCS = [
  { id: 'g1', t: 'g', n: '🕶️ 웰링턴 안경' }, { id: 'g2', t: 'g', n: '🕶️ 동글 금테 안경' }, { id: 'g3', t: 'g', n: '🕶️ 네모 뿔테 안경' }, { id: 'g4', t: 'g', n: '🕶️ 보잉 선글라스' },
  { id: 'g5', t: 'g', n: '🕶️ 사이버 바이저' }, { id: 'g6', t: 'g', n: '🕶️ 픽셀 선글라스' }, { id: 'g7', t: 'g', n: '🕶️ 동그란 철테 안경' },
  { id: 'b1', t: 'b', n: '🧔 덥수룩 수염' }, { id: 'b2', t: 'b', n: '🧔 염소 수염' }, { id: 'b3', t: 'b', n: '🧔 산신령 수염' }, { id: 'b4', t: 'b', n: '🧔 땋은 바이킹 수염' },
  { id: 'b5', t: 'b', n: '🧔 마법사 수염' }, { id: 'b6', t: 'b', n: '🧔 신사 콧수염' }, { id: 'b7', t: 'b', n: '🧔 말린 콧수염' }, { id: 'b8', t: 'b', n: '🧔 뇌절 수염' }, { id: 'b9', t: 'b', n: '🎄 뇌절 트리 수염' },   // 2026-12-25 사용자 그림: 전구가 실제로 깜빡임 (game.html treeLights)
].map(a => ({ ...a, fx: { atkP: .5 } }));
export const ACC_PRICE = 20000;
export const accOwned = hats => (Array.isArray(hats) ? hats : []).filter(k => typeof k === 'string' && k.startsWith('acc:')).length;
export const accCost = hats => Math.min(STYLE_MAX, ACC_PRICE * 2 ** accOwned(hats));   // 다음에 살 악세사리 값
export const EYE_SKINS = [{ id: 'dot', n: '👀 기본 눈', price: 0 }, { id: 'line', n: '😑 실눈', price: 10000, fx: { defP: 3 } }, { id: 'star', n: '⭐ 별 눈', price: 10000, fx: { expP: 3 } }, { id: 'wink', n: '😉 윙크', price: 15000, fx: { crit: 2, atkP: 0.5 } }, { id: 'heart', n: '💗 하트 눈', price: 15000, fx: { hpP: 4 } }, { id: 'cat', n: '🐱 고양이 눈', price: 15000, fx: { fishC: 8 } }, { id: 'big', n: '✨ 반짝 큰 눈', price: 20000, fx: { goldP: 5 } },
  { id: 'rdragon', n: '🐉 용의 눈', price: 0, raid: 'rdragon', fx: { crit: 3, expP: 5 } },
  { id: 'ogre', n: '👹 오우거 눈', price: 0, raid: 'ogre', fx: { atkP: 2, hpP: 3 } },
  { id: 'lich', n: '☠️ 서리 눈', price: 0, raid: 'lich', fx: { crit: 3, defP: 2 } },
  { id: 'magic', n: '💗 반짝 마법 눈', price: 30000, fx: { crit: 2, goldP: 3 } },
  { id: 'cyber', n: '⚡ 사이버 눈', price: 45000, fx: { crit: 2, expP: 2 } },
  { id: 'winter', n: '🧣 겨울 눈', price: 1000000, fx: { lucky: 0.1 } },
  { id: 'office', n: '☕ 퀭한 눈', price: 100000000, fx: { critD: 0.5 } },
  { id: 'carrot', n: '🥕 당근 눈', price: 100000000, fx: { critD: 0.5 } },
  // 2026-12-24 사용자 그림 눈 4종 (효과 없음, 사용자)
  { id: 'scar', n: '⚔️ 흉터 오드아이', price: 100000000, fx: {} }, { id: 'lovely', n: '💗 러블리 하트 눈', price: 100000000, fx: {} }, { id: 'drake', n: '🐉 황금 드레이크 눈', price: 100000000, fx: {} }, { id: 'sunmoon', n: '🌙 해와 달의 눈', price: 100000000, fx: {} },
  // 2026-12-24 사용자 그림 눈 9종 (효과 없음, 사용자)
  { id: 'eybrown', n: '👁️ 초롱초롱 갈색 눈', price: 100000000, fx: {} }, { id: 'eyblue', n: '👁️ 푸른 호수 눈', price: 100000000, fx: {} }, { id: 'eygray', n: '👁️ 차분한 잿빛 눈', price: 100000000, fx: {} }, { id: 'eyviolet', n: '👁️ 나른한 보라 눈', price: 100000000, fx: {} }, { id: 'eyrose', n: '👁️ 새침한 장미 눈', price: 100000000, fx: {} }, { id: 'eyamber', n: '👁️ 그윽한 호박 눈', price: 100000000, fx: {} }, { id: 'eygreen', n: '👁️ 싱그러운 초록 눈', price: 100000000, fx: {} }, { id: 'eyteal', n: '👁️ 서늘한 청록 눈', price: 100000000, fx: {} }, { id: 'eycat', n: '👁️ 고양이 금빛 눈', price: 100000000, fx: {} },
  { id: 'mecha', n: '🤖 메카 눈', price: 600000, fx: { atkP: 2 } },
  { id: 'cheetah', n: '🐆 치타 헌터 눈', price: 300000, fx: { spdP: 2 } },
  { id: 'wind', n: '🌪️ 바람의 정령 눈', price: 200000, fx: { aspd: 2 } },
  { id: 'fishking', n: '🎣 낚시왕 눈', price: 0, fk: 1, fx: { crit: 2, fishZ: 2 } },
  { id: 'mineking', n: '⛏️ 채굴왕 눈', price: 0, fk: 1, fx: { crit: 2, defP: 2 } },
  { id: 'santa', n: '🎅 산타 눈', price: 0, fk: 1, fx: { critD: 1, lucky: .03 } },
  { id: 'lumberking', n: '🪓 벌목왕 눈', price: 0, fk: 1, fx: { crit: 2, atkP: 2 } },
  { id: 'enhking', n: '🔨 강화왕 눈', price: 0, fk: 1, fx: { atkP: 2 } },   // 2026-11-24 강화왕 세트 (대장간 강화왕 탭, 6칸 강화 합으로 받음)
  { id: 'farmking', n: '🌾 농사왕 눈', price: 0, fk: 1, fx: { crit: 2, farmP: 4 } },
  { id: 'huntking', n: '⚔️ 사냥왕 눈', price: 0, fk: 1, fx: { crit: 2, bossP: 3 } },
  { id: 'bingom', n: '🎱 빙고 마스터 눈', price: 0, fk: 1, bgc: 1, fx: { crit: 1, goldP: 2 } },
  { id: 'jking', n: '👑 왕의 눈', price: 0, fk: 1, bgc: 1, fx: { critD: 1 } },
  { id: 'jqueen', n: '🎀 왕비의 눈', price: 0, fk: 1, bgc: 1, fx: { critD: 1 } },
  { id: 'jgeneral', n: '⚔️ 장군의 눈', price: 0, fk: 1, bgc: 1, fx: { atkP: 1 } },
  { id: 'jscholar', n: '📖 선비의 눈', price: 0, fk: 1, bgc: 1, fx: { atkP: 1 } },
  { id: 'maid', n: '🎀 알바왕 눈', price: 0, fk: 1, fx: { crit: 1, goldP: 1, cafeP: 10 } },
  { id: 'mirror', n: '🪞 거울 마녀 눈', price: 0, fk: 1, mws: 1 },
  { id: 'paladin', n: '🛡️ 팔라딘 눈', price: 0, fk: 1, fx: { jsk_paladin: 10 } },
  { id: 'warlock', n: '💀 워록 눈', price: 0, fk: 1, fx: { jsk_warlock: 10 } }, { id: 'wildhunter', n: '🐺 와일드헌터 눈', price: 0, fk: 1, fx: { jsk_wildhunter: 10 } }];
// 의상 스킨 (몸 전체 겉모습, 입으면 갑옷 그림 대신 보임). 가진 것은 c.hats 에 'suit:id', 입은 것은 c.suit
export const SUITS = [
  { id: 'hoodie', n: '🧥 후드티', price: 10000, fx: { spdP: 3 } },
  { id: 'hanbok', n: '🌷 한복', price: 15000, fx: { goldP: 4 } },
  { id: 'apron', n: '☕ 카페 앞치마', price: 15000, fx: { farmP: 8 } },
  { id: 'tux', n: '⭐ 턱시도', price: 20000, fx: { crit: 3 } },
  { id: 'knight', n: '🛡️ 기사 망토', price: 20000, fx: { defP: 5 } },
  { id: 'cabbage', n: '🥬 배추 옷', price: 25000, fx: { hpP: 4, expP: 3 } },
  { id: 'rdragon', n: '🐉 레드 드래곤 갑옷', price: 0, raid: 'rdragon', fx: { hpP: 8, defP: 6 } },
  { id: 'ogre', n: '👹 오우거 가죽 갑옷', price: 0, raid: 'ogre', fx: { hpP: 6, atkP: 2 } },
  { id: 'lich', n: '☠️ 서리 갑옷', price: 0, raid: 'lich', fx: { hpP: 6, defP: 4 } },
  { id: 'magic', n: '💗 마법소녀 드레스', price: 30000, fx: { hpP: 5, expP: 3 } },
  { id: 'cyber', n: '⚡ 사이버 전사 아머', price: 60000, fx: { hpP: 4, defP: 3 } },
  { id: 'winter', n: '🧣 겨울 패딩', price: 1000000, fx: { lucky: 0.1 } },
  { id: 'office', n: '☕ 와이셔츠', price: 100000000, fx: { critD: 0.5 } },
  { id: 'carrot', n: '🥕 당근 잠옷', price: 100000000, fx: { critD: 0.5 } },
  { id: 'mecha', n: '🤖 메카 아머', price: 600000, fx: { atkP: 2 } },
  { id: 'cheetah', n: '🐆 치타 헌터 망토', price: 300000, fx: { spdP: 2 } },
  { id: 'wind', n: '🌪️ 바람의 정령 갑옷', price: 200000, fx: { aspd: 2 } },
  { id: 'fishking', n: '🎣 낚시왕 조끼', price: 0, fk: 1, fx: { hpP: 4, fishC: 10 } },
  { id: 'mineking', n: '⛏️ 채굴왕 작업복', price: 0, fk: 1, fx: { defP: 5, hpP: 3 } },
  { id: 'santa', n: '🎅 산타 옷', price: 0, fk: 1, fx: { goldP: 1, lootP: 1 } },
  { id: 'lumberking', n: '🪓 벌목왕 작업복', price: 0, fk: 1, fx: { hpP: 5, defP: 3 } },
  { id: 'enhking', n: '🔨 강화왕 대장장이 앞치마', price: 0, fk: 1, fx: { atkP: 2 } },   // 2026-11-24 강화왕 세트 (대장간 강화왕 탭, 6칸 강화 합으로 받음)
  { id: 'farmking', n: '🌾 농사왕 멜빵바지', price: 0, fk: 1, fx: { hpP: 4, farmP: 10 } },
  { id: 'huntking', n: '⚔️ 사냥왕 갑옷', price: 0, fk: 1, fx: { hpP: 4, defP: 3 } },
  { id: 'bingom', n: '🎱 빙고 마스터 코트', price: 0, fk: 1, bgc: 1, fx: { hpP: 1, goldP: 2 } },
  { id: 'jking', n: '👑 곤룡포', price: 0, fk: 1, bgc: 1, fx: { critD: 1 } },
  { id: 'jqueen', n: '🎀 왕비의 대례복', price: 0, fk: 1, bgc: 1, fx: { critD: 1 } },
  { id: 'jgeneral', n: '⚔️ 장군 갑옷', price: 0, fk: 1, bgc: 1, fx: { atkP: 1 } },
  { id: 'jscholar', n: '📖 선비 도포', price: 0, fk: 1, bgc: 1, fx: { atkP: 1 } },
  { id: 'maid', n: '🎀 알바왕 메이드복', price: 0, fk: 1, fx: { hpP: 2, defP: 1, goldP: 1, cafeP: 10 } },
  { id: 'mirror', n: '🪞 거울 마녀 드레스', price: 0, fk: 1, mws: 1 },
  { id: 'paladin', n: '🛡️ 팔라딘 갑옷', price: 0, fk: 1, fx: { jsk_paladin: 10 } },
  { id: 'warlock', n: '💀 워록 로브', price: 0, fk: 1, fx: { jsk_warlock: 10 } },
  { id: 'wildhunter', n: '🐺 와일드헌터 털 망토', price: 0, fk: 1, fx: { jsk_wildhunter: 10 } },
];
// 무기 스킨 (그 무기의 겉모습만). 가진 것은 'wsk:무기:id', 쓰는 것은 c.wsk = { sword, bow, staff }
export const WSKINS = [
  { t: 'sword', id: 'leek', n: '🌱 대파 검', price: 10000, fx: { farmP: 6 } },
  { t: 'sword', id: 'fish', n: '🐟 생선 검', price: 10000, fx: { fishP: 6 } },
  { t: 'sword', id: 'candy', n: '🍓 사탕 검', price: 15000, fx: { expP: 4 } },
  { t: 'sword', id: 'bamboo', n: '🌲 대나무 검', price: 15000, fx: { eva: 2 } },
  { t: 'sword', id: 'ladle', n: '⭐ 국자 검', price: 15000, fx: { goldP: 4 } },
  { t: 'sword', id: 'laser', n: '⚡ 광선검', price: 20000, fx: { atkP: 4 } },
  { t: 'bow', id: 'leaf', n: '🌱 나뭇잎 활', price: 10000, fx: { gather: 5 } },
  { t: 'bow', id: 'bone', n: '🎯 뼈 활', price: 15000, fx: { bossP: 6 } },
  { t: 'bow', id: 'candy', n: '🍓 사탕 활', price: 15000, fx: { expP: 4 } },
  { t: 'bow', id: 'ice', n: '❄️ 얼음 활', price: 15000, fx: { crit: 3 } },
  { t: 'bow', id: 'rainbow', n: '🌈 무지개 활', price: 15000, fx: { goldP: 4 } },
  { t: 'bow', id: 'star', n: '🌟 별빛 활', price: 20000, fx: { atkP: 4 } },
  { t: 'staff', id: 'candle', n: '🔥 촛불 지팡이', price: 10000, fx: { hpP: 3 } },
  { t: 'staff', id: 'mushroom', n: '🍀 버섯 지팡이', price: 10000, fx: { farmP: 6 } },
  { t: 'staff', id: 'heart', n: '💗 하트 지팡이', price: 15000, fx: { hpP: 4 } },
  { t: 'staff', id: 'moon', n: '🌙 달 지팡이', price: 15000, fx: { expP: 4 } },
  { t: 'staff', id: 'paw', n: '🐱 고양이 발 지팡이', price: 15000, fx: { fishC: 8 } },
  { t: 'staff', id: 'cabbage', n: '🥬 배추 지팡이', price: 20000, fx: { atkP: 4 } },
  { t: 'sword', id: 'rdragon', n: '🐉 레드 드래곤 검', price: 0, raid: 'rdragon', fx: { atkP: 4, bossP: 5 } },
  { t: 'bow', id: 'rdragon', n: '🐉 레드 드래곤 활', price: 0, raid: 'rdragon', fx: { atkP: 4, bossP: 5 } },
  { t: 'staff', id: 'rdragon', n: '🐉 레드 드래곤 지팡이', price: 0, raid: 'rdragon', fx: { atkP: 4, bossP: 5 } },
  { t: 'sword', id: 'magic', n: '💗 하트 날개 검', price: 30000, fx: { atkP: 4, expP: 2 } },
  { t: 'bow', id: 'magic', n: '💗 꽃 날개 활', price: 30000, fx: { atkP: 4, expP: 2 } },
  { t: 'staff', id: 'magic', n: '💗 달빛 요술봉', price: 30000, fx: { atkP: 4, expP: 2 } },
  { t: 'sword', id: 'cyber', n: '⚡ 사이버 광선 대검', price: 55000, fx: { atkP: 3, crit: 1 } },
  { t: 'bow', id: 'cyber', n: '⚡ 사이버 레이저 활', price: 55000, fx: { atkP: 3, crit: 1 } },
  { t: 'staff', id: 'cyber', n: '⚡ 사이버 코어 지팡이', price: 55000, fx: { atkP: 3, crit: 1 } },
  { t: 'sword', id: 'winter', n: '🧣 겨울 눈삽', price: 1000000, fx: { lucky: 0.1 } },
  { t: 'bow', id: 'winter', n: '🧣 눈사람 활', price: 1000000, fx: { lucky: 0.1 } },
  { t: 'staff', id: 'winter', n: '🧣 군고구마 지팡이', price: 1000000, fx: { lucky: 0.1 } },
  { t: 'sword', id: 'office', n: '☕ 장우산', price: 100000000, fx: { critD: 0.5 } },
  { t: 'bow', id: 'office', n: '☕ 자 활', price: 100000000, fx: { critD: 0.5 } },
  { t: 'staff', id: 'office', n: '☕ 커피 지팡이', price: 100000000, fx: { critD: 0.5 } },
  { t: 'sword', id: 'carrot', n: '🥕 당근 검', price: 100000000, fx: { critD: 0.5 } },
  { t: 'bow', id: 'carrot', n: '🥕 당근 활', price: 100000000, fx: { critD: 0.5 } },
  { t: 'staff', id: 'carrot', n: '🥕 당근 요술봉', price: 100000000, fx: { critD: 0.5 } },
  { t: 'sword', id: 'mecha', n: '🤖 메카 블레이드', price: 600000, fx: { atkP: 2 } },
  { t: 'bow', id: 'mecha', n: '🤖 메카 활', price: 600000, fx: { atkP: 2 } },
  { t: 'staff', id: 'mecha', n: '🤖 메카 지팡이', price: 600000, fx: { atkP: 2 } },
  { t: 'sword', id: 'cheetah', n: '🐆 치타 헌터 단검', price: 300000, fx: { spdP: 2 } },
  { t: 'bow', id: 'cheetah', n: '🐆 치타 헌터 활', price: 300000, fx: { spdP: 2 } },
  { t: 'staff', id: 'cheetah', n: '🐆 치타 헌터 지팡이', price: 300000, fx: { spdP: 2 } },
  { t: 'sword', id: 'wind', n: '🌪️ 바람의 정령 검', price: 200000, fx: { aspd: 2 } },
  { t: 'bow', id: 'wind', n: '🌪️ 바람의 정령 활', price: 200000, fx: { aspd: 2 } },
  { t: 'staff', id: 'wind', n: '🌪️ 바람의 정령 지팡이', price: 200000, fx: { aspd: 2 } },
  { t: 'sword', id: 'ogre', n: '👹 오우거 돌칼', price: 0, raid: 'ogre', fx: { atkP: 3, hpP: 3 } },
  { t: 'bow', id: 'ogre', n: '👹 오우거 뼈활', price: 0, raid: 'ogre', fx: { atkP: 3, hpP: 3 } },
  { t: 'staff', id: 'ogre', n: '👹 오우거 돌 지팡이', price: 0, raid: 'ogre', fx: { atkP: 3, hpP: 3 } },
  { t: 'sword', id: 'lich', n: '☠️ 서리 검', price: 0, raid: 'lich', fx: { atkP: 3, bossP: 4 } },
  { t: 'bow', id: 'lich', n: '☠️ 서리 활', price: 0, raid: 'lich', fx: { atkP: 3, bossP: 4 } },
  { t: 'staff', id: 'lich', n: '☠️ 서리 지팡이', price: 0, raid: 'lich', fx: { atkP: 3, bossP: 4 } },
  { t: 'sword', id: 'fishking', n: '🎣 낚시왕 검', price: 0, fk: 1, fx: { atkP: 3, fishP: 4 } },
  { t: 'bow', id: 'fishking', n: '🎣 낚시왕 활', price: 0, fk: 1, fx: { atkP: 3, fishP: 4 } },
  { t: 'staff', id: 'fishking', n: '🎣 낚시왕 지팡이', price: 0, fk: 1, fx: { atkP: 3, fishP: 4 } },
  { t: 'sword', id: 'mineking', n: '⛏️ 채굴왕 검', price: 0, fk: 1, fx: { atkP: 3, defP: 3 } },
  { t: 'bow', id: 'mineking', n: '⛏️ 채굴왕 활', price: 0, fk: 1, fx: { atkP: 3, defP: 3 } },
  { t: 'staff', id: 'mineking', n: '⛏️ 채굴왕 지팡이', price: 0, fk: 1, fx: { atkP: 3, defP: 3 } },
  { t: 'sword', id: 'santa', n: '🎅 사탕 검', price: 0, fk: 1, fx: { atkP: .5, mineSpd: 1 } },
  { t: 'bow', id: 'santa', n: '🎅 별빛 활', price: 0, fk: 1, fx: { atkP: .5, woodSpd: 1 } },
  { t: 'staff', id: 'santa', n: '🎅 별사탕 지팡이', price: 0, fk: 1, fx: { atkP: .5, furnSpd: 1, accSpd: 1, cookSpd: 1 } },
  { t: 'sword', id: 'lumberking', n: '🪓 벌목왕 도끼', price: 0, fk: 1, fx: { atkP: 3, hpP: 3 } },
  { t: 'bow', id: 'lumberking', n: '🪓 벌목왕 활', price: 0, fk: 1, fx: { atkP: 3, hpP: 3 } },
  { t: 'staff', id: 'lumberking', n: '🪓 벌목왕 지팡이', price: 0, fk: 1, fx: { atkP: 3, hpP: 3 } },
  { t: 'sword', id: 'enhking', n: '🔨 강화왕 달군 쇳덩이 검', price: 0, fk: 1, fx: { atkP: 2 } },   // 2026-11-24 강화왕 세트 (대장간 강화왕 탭, 6칸 강화 합으로 받음)
  { t: 'bow', id: 'enhking', n: '🔨 강화왕 강철 활', price: 0, fk: 1, fx: { atkP: 2 } },   // 2026-11-24 강화왕 세트 (대장간 강화왕 탭, 6칸 강화 합으로 받음)
  { t: 'staff', id: 'enhking', n: '🔨 강화왕 모루 망치', price: 0, fk: 1, fx: { atkP: 2 } },   // 2026-11-24 강화왕 세트 (대장간 강화왕 탭, 6칸 강화 합으로 받음)
  { t: 'sword', id: 'farmking', n: '🌾 농사왕 검', price: 0, fk: 1, fx: { atkP: 3, farmP: 4 } },
  { t: 'bow', id: 'farmking', n: '🌾 농사왕 활', price: 0, fk: 1, fx: { atkP: 3, farmP: 4 } },
  { t: 'staff', id: 'farmking', n: '🌾 농사왕 지팡이', price: 0, fk: 1, fx: { atkP: 3, farmP: 4 } },
  { t: 'sword', id: 'huntking', n: '⚔️ 사냥왕 검', price: 0, fk: 1, fx: { atkP: 3, bossP: 4 } },
  { t: 'bow', id: 'huntking', n: '⚔️ 사냥왕 활', price: 0, fk: 1, fx: { atkP: 3, bossP: 4 } },
  { t: 'staff', id: 'huntking', n: '⚔️ 사냥왕 지팡이', price: 0, fk: 1, fx: { atkP: 3, bossP: 4 } },
  { t: 'sword', id: 'bingom', n: '🎱 빙고 마스터 검', price: 0, fk: 1, bgc: 1, fx: { atkP: 1, goldP: 2 } },
  { t: 'bow', id: 'bingom', n: '🎱 빙고 마스터 활', price: 0, fk: 1, bgc: 1, fx: { atkP: 1, goldP: 2 } },
  { t: 'staff', id: 'bingom', n: '🎱 빙고 마스터 지팡이', price: 0, fk: 1, bgc: 1, fx: { atkP: 1, goldP: 2 } },
  { t: 'sword', id: 'jking', n: '👑 왕의 검', price: 0, fk: 1, bgc: 1, fx: { critD: 1 } },
  { t: 'bow', id: 'jking', n: '👑 왕의 활', price: 0, fk: 1, bgc: 1, fx: { critD: 1 } },
  { t: 'staff', id: 'jking', n: '👑 용 지팡이', price: 0, fk: 1, bgc: 1, fx: { critD: 1 } },
  { t: 'sword', id: 'jqueen', n: '🎀 왕비의 검', price: 0, fk: 1, bgc: 1, fx: { critD: 1 } },
  { t: 'bow', id: 'jqueen', n: '🎀 왕비의 활', price: 0, fk: 1, bgc: 1, fx: { critD: 1 } },
  { t: 'staff', id: 'jqueen', n: '🎀 연꽃 지팡이', price: 0, fk: 1, bgc: 1, fx: { critD: 1 } },
  { t: 'sword', id: 'jgeneral', n: '⚔️ 장군의 검', price: 0, fk: 1, bgc: 1, fx: { atkP: 1 } },
  { t: 'bow', id: 'jgeneral', n: '⚔️ 장군의 활', price: 0, fk: 1, bgc: 1, fx: { atkP: 1 } },
  { t: 'staff', id: 'jgeneral', n: '⚔️ 거북선 지팡이', price: 0, fk: 1, bgc: 1, fx: { atkP: 1 } },
  { t: 'sword', id: 'jscholar', n: '📖 선비의 검', price: 0, fk: 1, bgc: 1, fx: { atkP: 1 } },
  { t: 'bow', id: 'jscholar', n: '📖 선비의 활', price: 0, fk: 1, bgc: 1, fx: { atkP: 1 } },
  { t: 'staff', id: 'jscholar', n: '📖 합죽선', price: 0, fk: 1, bgc: 1, fx: { atkP: 1 } },
  { t: 'sword', id: 'maid', n: '🎀 알바왕 검', price: 0, fk: 1, fx: { atkP: 1, goldP: 2, cafeP: 10 } },
  { t: 'bow', id: 'maid', n: '🎀 알바왕 활', price: 0, fk: 1, fx: { atkP: 1, goldP: 2, cafeP: 10 } },
  { t: 'staff', id: 'maid', n: '🎀 알바왕 먼지떨이', price: 0, fk: 1, fx: { atkP: 1, goldP: 2, cafeP: 10 } },
  { t: 'sword', id: 'mirror', n: '🪞 거울 마녀 검', price: 0, fk: 1, mws: 1 }, { t: 'bow', id: 'mirror', n: '🪞 거울 마녀 활', price: 0, fk: 1, mws: 1 }, { t: 'staff', id: 'mirror', n: '🪞 거울 마녀 지팡이', price: 0, fk: 1, mws: 1 },
  { t: 'sword', id: 'paladin', n: '🛡️ 팔라딘 성검', price: 0, fk: 1, fx: { jsk_paladin: 10 } },
  { t: 'staff', id: 'warlock', n: '💀 워록 지팡이', price: 0, fk: 1, fx: { jsk_warlock: 10 } },
  { t: 'bow', id: 'wildhunter', n: '🐺 와일드헌터 늑대 활', price: 0, fk: 1, fx: { jsk_wildhunter: 10 } },
];
// 낚시왕 보상 (2026-11-19, 낚시점 '낚시왕' 탭): 물고기 50마리마다 한 부위씩, '받기'를 눌러야 받음. 순서 = 모자 · 의상 · 눈 · 검 · 활 · 지팡이
// '왕' 세트 (2026-11-19): 낚시왕(낚시점, 물고기 50마리마다) · 채굴왕(채석장, 손으로 캔 석재 100개마다). cnt = life.cnt 의 어느 값으로 셈
const kingKeys = id => [id, 'suit:' + id, 'eye:' + id, 'wsk:sword:' + id, 'wsk:bow:' + id, 'wsk:staff:' + id];
// 🎁 이벤트 상점 (2026-11-21): 이벤트 코인(life.bgc)으로 스킨 사기. 서버 /api/event/buy {k}
// 2026-11-21 쓰는 물건 3종 (사면 바로 효과): 골드 주머니 = 캐릭터 레벨별 골드 · 쿠폰 = min분 동안 ×1.5 (같은 쿠폰을 또 사면 시간이 이어 붙음)
export const EVENT_SHOP = { bingo: { coin: 'bgc', cost: 30, keys: ['bingom', 'jking', 'jqueen', 'jgeneral', 'jscholar'].flatMap(kingKeys), items: [   // 2026-11-29 조선 왕 · 왕비 · 장군 · 선비 세트 (모두 30개)
  { k: 'pouch', n: '골드 주머니', img: 'ev-pouch', cost: 10 },
  { k: 'cexp', n: '전체 경험치 +50% 쿠폰', img: 'ev-cexp', cost: 10, min: 30, cpn: 'exp' },
  { k: 'cgold', n: '골드 +50% 쿠폰', img: 'ev-cgold', cost: 10, min: 30, cpn: 'gold' },
  { k: 'rs1', n: '허름한 옵션 변경권', img: 'rs1', cost: 10, rs: 1 },
  { k: 'rs2', n: '평범한 옵션 변경권', img: 'rs2', cost: 40, rs: 2 },
  { k: 'lbox', n: '랜덤 전리품 상자 뽑기권', img: 'ev-lbox', cost: 10, lbox: 1 },
  { k: 'pbox', n: '랜덤 가공품 상자 뽑기권', img: 'ev-pbox', cost: 10, pbox: 1 },
  { k: 'lgfish', n: '랜덤 전설 물고기 뽑기권', img: 'ev-lgfish', cost: 100, lg: 'f' },
  { k: 'lgcrop', n: '랜덤 전설 작물 뽑기권', img: 'ev-lgcrop', cost: 100, lg: 'c' }] } };   // 2026-12-20 사용자: 이벤트 코인 100개로 전설 물고기 · 작물 하나 (확률 EV_LG)
// 2026-12-20 전설 뽑기 확률 (%, 합 100): 싼 전설(150만쯤)이 대부분, 비쌀수록 드묾. 크기 · 무게는 그 물고기 · 작물 범위에서 고르게, 값은 기본 값(효과 없음)
export const EV_LG = {
  f: [['f26', 13], ['f27', 13], ['f64', 13], ['f28', 11], ['f65', 11], ['f29', 10], ['f30', 9.5], ['f66', 7], ['f31', 4], ['f67', 2.5], ['f32', 2], ['f68', 2], ['f69', 2]],   // 2026-12-20 사용자: 최상급 전설(마을 알림 6종)은 2%씩
  c: [['c49', 18], ['c35', 16], ['c36', 16], ['c37', 15], ['c50', 12], ['c38', 9], ['c51', 5], ['c39', 3], ['c40', 2], ['c61', 2], ['c62', 2]] };
export const EV_LG_TOP = new Set(['f32', 'f68', 'f69', 'c40', 'c61', 'c62']);   // 최상급 전설 6종 (미로 상자에서는 바로 안 나옴)
export function evLgRoll(t, r1 = Math.random(), r2 = Math.random(), noTop = false) {
  const L = EV_LG[t === 'c' ? 'c' : 'f'].filter(x => !noTop || !EV_LG_TOP.has(x[0])), tot = L.reduce((a, x) => a + x[1], 0); let y = r1 * tot, id = L[0][0];
  for (const [k, w] of L) { if ((y -= w) < 0) { id = k; break; } }
  const D = (t === 'c' ? CROP_BY : FISH_BY)[id], v = Math.round(D.min + r2 * (D.max - D.min));
  return { t: t === 'c' ? 'c' : 'f', id, v, p: t === 'c' ? cropPrice(D, v) : fishPrice(D, v) };
}   // 2026-12-08 사용자: 공방 · 세공소 가공품 한 종류 (game-life PROC_BOX)   // 2026-12-02 사용자: 전리품 1종류 10개 (룰렛, 결과는 살 때 서버가 정함)   // 2026-11-24 사용자: 이벤트 코인 허름한 10 · 평범한 40
// 쿠폰 효과: 저장 life.cpn = { exp: 끝나는 시각, gold: 끝나는 시각 }. 분수 버프와 따로라 같이 받음
// 2026-12-24 사용자: 이벤트 상점 쿠폰 · 뽑기권은 사면 가방 소모품으로 → 가방에서 사용. [저장 칸, 이름]
export const EV_BAG = { cexp: ['twi', 'c1e'], cgold: ['twi', 'c1g'], lbox: ['mzt', 'lbox'], pbox: ['mzt', 'pbox'], lgfish: ['mzt', 'lgfish'], lgcrop: ['mzt', 'lgcrop'] };
export const COUPONS = { exp: { n: '전체 경험치 +50% 쿠폰', s: 'EXP +50%', img: 'ev-cexp', fx: { expP: 50 } }, gold: { n: '골드 +50% 쿠폰', s: 'GOLD +50%', img: 'ev-cgold', fx: { goldP: 50 } },
  exp2: { n: '전체 경험치 +100% 쿠폰', s: 'EXP +100%', img: 'ev-cexp2', fx: { expP: 100 } }, gold2: { n: '골드 +100% 쿠폰', s: 'GOLD +100%', img: 'ev-cgold2', fx: { goldP: 100 } } };   // 2026-12-20 +100% 쿠폰 = 무한의 탑 보상 (1.5배와 따로 겹침)
export const cpnLeft = (c, k, now = Date.now()) => Math.max(0, (c.life?.cpn?.[k] || 0) - now);
// 🔥 사냥꾼 쉼터 향로 (2026-11-21): 단계마다 사냥터 몬스터 +1마리 (최대 +5). 서버는 몬스터가 많을수록 다음 몬스터까지 덜 걷는 것으로 계산
// [골드, 필요한 누적 처치 수]
// 2026-11-23 사용자: 향로 10단계로 늘림 (최대 2억) + 레벨 제한. lv = [골드, 누적 처치, 필요 레벨]
export const INCENSE = { base: 8, max: 10, lv: [[60000, 1500, 20], [180000, 5000, 35], [500000, 12000, 50], [1200000, 25000, 70], [3000000, 50000, 85], [10000000, 80000, 100], [20000000, 120000, 115], [40000000, 170000, 130], [80000000, 230000, 150], [200000000, 300000, 175]] };
export const incLv = c => Math.max(0, Math.min(INCENSE.max, c?.life?.inc || 0));
export const incWalk = c => INCENSE.base / (INCENSE.base + incLv(c));
export const KINGS = {
  // 2026-11-20 낚시왕은 부위마다 다른 목표 (순서 상관없이, 이룬 것부터 받음). v(cnt) = 지금 값
  fish: { id: 'fishking', n: '낚시왕', i: '👑', cnt: 'fish', every: 50, what: '물고기', unit: '마리', keys: kingKeys('fishking'), goals: [
    { t: '물고기 50마리 낚기', u: '마리', need: 50, v: c => c.fish || 0 },
    { t: '낚시 300번 하기', u: '번', need: 300, v: c => fishCasts(c) },
    { t: '희귀 물고기 15마리 낚기', u: '마리', need: 15, v: c => fcSum(c, f => f.grade === 'rare') },
    { t: '도감 25종 채우기', u: '종', need: 25, v: c => FISH_LIST.filter(f => c['fc_' + f.id]).length },
    { t: '대어 30마리 낚기', u: '마리', need: 30, v: c => c.perfect || 0 },
    { t: '전설 물고기 낚기', u: '마리', need: 1, v: c => c.legendFish || 0 },
  ] },
  mine: { id: 'mineking', n: '채굴왕', i: '⛏️', cnt: 'stone', every: 100, what: '캔 석재', unit: '개', keys: kingKeys('mineking') },
  wood: { id: 'lumberking', n: '벌목왕', i: '🪓', cnt: 'wood', every: 100, what: '벤 목재', unit: '개', keys: kingKeys('lumberking') },   // 2026-11-23 벌목왕: 손으로 벤 목재 100개마다 (알바가 모은 건 안 셈)
  // 2026-11-24 강화왕 (대장간 '강화왕' 탭): 6칸 강화 단계 합(최대 120)이 20 · 40 · 60 · 80 · 100 · 120이 될 때마다 하나씩. cnt.enhSum = 지금 합 (서버·화면이 넣어 줌)
  enh: { id: 'enhking', n: '강화왕', i: '🔨', set: '세트 효과: 공격력 +2%', cnt: 'enhSum', every: 20, what: '강화 단계 합', unit: '', keys: kingKeys('enhking').reverse(), /* 2026-11-24 사용자: 지팡이(20) → 활 → 검 → 눈 → 의상 → 모자(120), 목록도 이 순서 */ goals: [20, 40, 60, 80, 100, 120].map(n => ({ t: `6칸 강화 단계 합 ${n} 달성`, u: '', need: n, v: c => c.enhSum || 0 })) },
  // 2026-11-20 농사왕 (텃밭 창고 '농사왕' 탭): 부위마다 다른 목표, 이룬 것부터 받음
  farm: { id: 'farmking', n: '농사왕', i: '🌾', cnt: 'crops', every: 100, what: '작물', unit: '개', keys: kingKeys('farmking'), goals: [
    { t: '작물 100개 수확하기', u: '개', need: 100, v: c => c.crops || 0 },
    { t: '씨앗 600번 심기', u: '번', need: 600, v: c => c.plant || 0 },
    { t: '희귀 작물 15개 수확하기', u: '개', need: 15, v: c => ccSum(c, x => x.grade === 'rare') },
    { t: '작물 도감 25종 채우기', u: '종', need: 25, v: c => CROP_LIST.filter(x => c['cc_' + x.id]).length },
    { t: '큰 작물 30개 수확하기', u: '개', need: 30, v: c => c.bigCrop || 0 },
    { t: '전설 작물 수확하기', u: '개', need: 1, v: c => c.legendCrop || 0 },
  ] },
  // 2026-11-21 사냥왕 (사냥꾼 쉼터 '사냥왕' 탭): 부위마다 다른 목표, 이룬 것부터 받음. 순서 = 모자 · 의상 · 눈 · 검 · 활 · 지팡이
  hunt: { id: 'huntking', n: '사냥왕', i: '⚔️', cnt: 'kills', every: 3000, what: '몬스터', unit: '마리', keys: kingKeys('huntking'), goals: [
    { t: '몬스터 3,000마리 잡기', u: '마리', need: 3000, v: c => c.kills || 0 },
    { t: '사냥터 보스 30번 잡기', u: '번', need: 30, v: c => c.boss || 0 },
    { t: '몬스터 10종을 100마리씩 잡기', u: '종', need: 10, mk: 100, v: c => Object.keys(c).filter(k => k.startsWith('mk_') && c[k] >= 100).length },
    { t: '레이드 10번 성공하기', u: '번', need: 10, v: c => c.raid || 0 },
    { t: '몬스터 20,000마리 잡기', u: '마리', need: 20000, v: c => c.kills || 0 },
    { t: '늪지 보스 거대 코브라 잡기', u: '번', need: 1, v: c => c.mk_cobra || 0 },
  ] },
  // 2026-11-22 알바왕 (카페 '알바왕' 탭, 메이드복 세트): 부위마다 다른 목표, 이룬 것부터 받음. 순서 = 모자 · 의상 · 눈 · 검 · 활 · 지팡이
  //   손님 · VIP 수는 2026-11-22부터 셈, 알바 레벨은 알바를 끝낼 때 cnt.cafeLv에 적음
  cafe: { id: 'maid', n: '알바왕', i: '🎀', cnt: 'job', every: 30, what: '알바', unit: '번', keys: kingKeys('maid'), goals: [
    { t: '카페 알바 30번 끝내기', u: '번', need: 30, v: c => c.job || 0 },
    { t: '알바 레벨 10 되기', u: '레벨', need: 10, v: c => c.cafeLv || 0 },
    { t: '손님 200명 맞이하기', u: '명', need: 200, v: c => c.guest || 0 },
    { t: 'VIP 손님 15명 맞이하기', u: '명', need: 15, v: c => c.vip || 0 },
    { t: '카페 알바 300번 끝내기', u: '번', need: 300, v: c => c.job || 0 },
    { t: '알바 레벨 20 되기', u: '레벨', need: 20, v: c => c.cafeLv || 0 },
  ] },
  // 2026-11-23 팔라딘 세트 (전직관 헤럴드 '스킨' 탭): 4부위만 (투구 · 갑옷 · 눈 · 성검). 팔라딘으로 전직한 뒤 팔라딘으로 잡은 몬스터(cnt.kj_paladin) 2만 · 4만 · 6만 · 8만
  //   부위마다 팔라딘 스킬 공격력 +10% (jobSk), 4부위 모두 = 세트 효과: 팔라딘으로 사냥할 때 골드 +5% (PAL_SET, skinFx)
  paladin: { id: 'paladin', n: '팔라딘', i: '🛡️', set: '세트 효과: 팔라딘으로 사냥할 때 골드 +5%', cnt: 'kj_paladin', every: 20000, what: '팔라딘으로 잡은 몬스터', unit: '마리', keys: ['paladin', 'suit:paladin', 'eye:paladin', 'wsk:sword:paladin'], goals: [
    { t: '팔라딘으로 몬스터 20,000마리 잡기', u: '마리', need: 20000, v: c => c.kj_paladin || 0 },
    { t: '팔라딘으로 몬스터 40,000마리 잡기', u: '마리', need: 40000, v: c => c.kj_paladin || 0 },
    { t: '팔라딘으로 몬스터 60,000마리 잡기', u: '마리', need: 60000, v: c => c.kj_paladin || 0 },
    { t: '팔라딘으로 몬스터 80,000마리 잡기', u: '마리', need: 80000, v: c => c.kj_paladin || 0 },
  ] },
  // 2026-11-23 워록 세트 (전직관 멀린 '스킨' 탭): 두건 · 로브 · 눈 · 지팡이. 워록으로 잡은 몬스터 2만 · 4만 · 6만 · 8만, 부위마다 워록 스킬 공격력 +10%
  warlock: { id: 'warlock', n: '워록', i: '💀', set: '세트 효과: 워록으로 사냥할 때 골드 +5%', cnt: 'kj_warlock', every: 20000, what: '워록으로 잡은 몬스터', unit: '마리', keys: ['warlock', 'suit:warlock', 'eye:warlock', 'wsk:staff:warlock'], goals: [
    { t: '워록으로 몬스터 20,000마리 잡기', u: '마리', need: 20000, v: c => c.kj_warlock || 0 },
    { t: '워록으로 몬스터 40,000마리 잡기', u: '마리', need: 40000, v: c => c.kj_warlock || 0 },
    { t: '워록으로 몬스터 60,000마리 잡기', u: '마리', need: 60000, v: c => c.kj_warlock || 0 },
    { t: '워록으로 몬스터 80,000마리 잡기', u: '마리', need: 80000, v: c => c.kj_warlock || 0 },
  ] },
  wildhunter: { id: 'wildhunter', n: '와일드헌터', i: '🐺', set: '세트 효과: 와일드헌터로 사냥할 때 골드 +5%', cnt: 'kj_wildhunter', every: 20000, what: '와일드헌터로 잡은 몬스터', unit: '마리', keys: ['wildhunter', 'suit:wildhunter', 'eye:wildhunter', 'wsk:bow:wildhunter'], goals: [   // 2026-11-23 와일드헌터 세트 (활만)
    { t: '와일드헌터로 몬스터 20,000마리 잡기', u: '마리', need: 20000, v: c => c.kj_wildhunter || 0 },
    { t: '와일드헌터로 몬스터 40,000마리 잡기', u: '마리', need: 40000, v: c => c.kj_wildhunter || 0 },
    { t: '와일드헌터로 몬스터 60,000마리 잡기', u: '마리', need: 60000, v: c => c.kj_wildhunter || 0 },
    { t: '와일드헌터로 몬스터 80,000마리 잡기', u: '마리', need: 80000, v: c => c.kj_wildhunter || 0 },
  ] },
};
export const enhSum = c => ['sword', 'bow', 'staff', 'hat', 'armor', 'shoes'].reduce((a, k) => a + (c?.enh?.[k] || 0), 0);   // 2026-11-24 강화왕: 6칸 강화 단계 합
export const PAL_SET = { gold: 5 };   // 직업 세트(팔라딘 · 워록) 4부위를 모두 가지고 그 직업(계열 클래스)으로 사냥할 때 골드 +5%
export const JOB_KING = { paladin: 'sword', warlock: 'staff', wildhunter: 'bow', yeomra: 'sword', rapid: 'bow', strength: 'staff' };   // 직업 스킨 세트가 있는 직업 → 계열 클래스
// 2026-12-28 공개 전 3직업의 전용 스킨 (dev = 관리자만, 2026-12-29 사용자 그림: scripts/img-export/newjob-skin.py). 구조 · 조건은 다른 직업 세트와 같음: 4부위, 부위마다 그 직업 스킬 +10%
for (const [id, cls, n, ic, P] of [['yeomra', 'sword', '염라', '👺', ['염라 투구', '염라 갑옷', '염라 눈', '염라 검']], ['rapid', 'bow', '래피드슈터', '🏹', ['래피드슈터 두건', '래피드슈터 망토', '래피드슈터 눈', '래피드슈터 활']], ['strength', 'staff', '스트랭스', '💪', ['스트랭스 두건', '스트랭스 로브', '스트랭스 눈', '스트랭스 지팡이']]]) {
  const X = k => ({ id, n: `${ic} ${P[k]}`, price: 0, fk: 1, dev: 1, fx: { ['jsk_' + id]: 10 } });
  HATS.push(X(0)); SUITS.push(X(1)); EYE_SKINS.push(X(2)); WSKINS.push({ t: cls, ...X(3) });
  KINGS[id] = { id, n, i: ic, dev: 1, set: `세트 효과: ${n}(으)로 사냥할 때 골드 +5%`, cnt: 'kj_' + id, every: 20000, what: `${n}(으)로 잡은 몬스터`, unit: '마리', keys: [id, 'suit:' + id, 'eye:' + id, `wsk:${cls}:${id}`],
    goals: [20000, 40000, 60000, 80000].map(q => ({ t: `${n}(으)로 몬스터 ${q.toLocaleString()}마리 잡기`, u: '마리', need: q, v: c => c['kj_' + id] || 0 })) };
}
// 남에게 보내는 겉모습에서 공개 전(dev) 스킨을 뺌 (서버 lookRow · lookOf). 스킨의 dev를 지우면 저절로 보임
const DEV_SK = new Set(HATS.filter(h => h.dev).map(h => h.id));
export const devHide = L => ({ ...L, hat: DEV_SK.has(L.hat) ? 'none' : L.hat, eyes: DEV_SK.has(L.eyes) ? 'dot' : L.eyes, suit: DEV_SK.has(L.suit) ? '' : L.suit, wsk: Object.fromEntries(Object.entries(L.wsk || {}).filter(([, v]) => !DEV_SK.has(v))), aura: AURA_DEV.has(L.aura) ? '' : L.aura });
export const palSetOn = c => { const j = jobOf(c); return !!(JOB_KING[j] && c.cls === JOB_KING[j] && Array.isArray(c?.hats) && KINGS[j].keys.every(k => c.hats.includes(k))); };
export const FISH_KING = KINGS.fish;
export const kingNext = (K, hats) => K.keys.find(k => !hats.includes(k));
export const kingNeed = (K, key) => (K.keys.indexOf(key) + 1) * K.every;
const fcSum = (c, f) => FISH_LIST.filter(f).reduce((a, x) => a + (c['fc_' + x.id] || 0), 0);
const ccSum = (c, f) => CROP_LIST.filter(f).reduce((a, x) => a + (c['cc_' + x.id] || 0), 0);
// 부위 하나의 목표: { t 설명, u 단위, need, now 지금 값, ok 이룸 }
export const kingGoal = (K, key, cnt = {}) => { const i = K.keys.indexOf(key), G = K.goals?.[i];
  if (G) { const now = G.v(cnt); return { t: G.t, u: G.u, need: G.need, now, ok: now >= G.need }; }
  const need = kingNeed(K, key), now = cnt[K.cnt] || 0; return { t: `${K.what} ${need}${K.unit}`, u: K.unit, need, now, ok: now >= need }; };
// 지금 받을 수 있는 부위 (목표형은 아무 순서, 예전 방식은 순서대로 다음 것만)
export const kingReady = (K, hats, cnt = {}) => K.goals ? K.keys.filter(k => !hats.includes(k) && kingGoal(K, k, cnt).ok) : (k => (k && kingGoal(K, k, cnt).ok ? [k] : []))(kingNext(K, hats));
export const fkItem = key => key.startsWith('suit:') ? SUITS.find(x => 'suit:' + x.id === key) : key.startsWith('eye:') ? EYE_SKINS.find(x => 'eye:' + x.id === key) : key.startsWith('wsk:') ? WSKINS.find(x => wskKey(x) === key) : HATS.find(x => x.id === key);
export const wskKey = w => `wsk:${w.t}:${w.id}`;
// 레이드 전용 스킨 한 벌 (가진 것 키 목록): 머리·눈·의상·검·활·지팡이
// 레이드 스킨 레벨: 같은 스킨을 또 얻으면 모임 (life.rsk = { 키: 모은 개수 })
// Lv1 = 1개, Lv2 = 2개(1개 더), Lv3 = 4개(2개 더), Lv4 = 8개(4개 더) … 다음 레벨까지 필요한 수가 2배씩
// 효과는 레벨마다 처음 효과의 +50%씩 (Lv10 = 5.5배)
export const RSK = { max: 10, step: .5 };
export const rskCount = (c, key) => (Array.isArray(c.hats) && c.hats.includes(key) ? Math.max(1, c.life?.rsk?.[key] || 1) : 0);
export const rskLv = n => (n <= 0 ? 0 : Math.min(RSK.max, Math.floor(Math.log2(n)) + 1));
export const rskNeed = lv => (lv >= RSK.max ? 0 : 2 ** lv);   // 다음 레벨이 되는 총 개수
export const rskMul = lv => 1 + RSK.step * Math.max(0, lv - 1);
export const rskFx = (fx, lv) => Object.fromEntries(Object.entries(fx || {}).map(([k, v]) => [k, Math.round(v * rskMul(lv) * 10) / 10]));
export const raidSet = set => [...HATS.filter(h => h.raid === set).map(h => h.id), ...EYE_SKINS.filter(e => e.raid === set).map(e => 'eye:' + e.id),
  ...SUITS.filter(s => s.raid === set).map(s => 'suit:' + s.id), ...WSKINS.filter(w => w.raid === set).map(wskKey)];

let seq = 1;
const newId = () => (globalThis.crypto?.randomUUID ? crypto.randomUUID().slice(0, 8) : `i${Date.now().toString(36)}${seq++}`);
// 장비 한 개: { id, slot, st(단계 1~6), g(등급) }. 수치는 저장하지 않고 itemStats로 계산 (밸런스를 바꾸기 쉽게)
export const makeItem = (slot, st = 1, g = 'normal', id, o) => ({ id: id || newId(), slot, st, g, o: o || [] });
export const isWeapon = it => WEAPON_SLOTS.includes(it.slot);
export function itemStats(it, enh = 0) {
  const m = GRADES[it.g].m * (1 + enh * ENH_STEP), i = it.st - 1;
  if (isWeapon(it)) return { atk: Math.round(W_ATK[i] * WTYPES[it.slot].m * m) };
  const k = SLOTS[it.slot].k;
  return { def: Math.round(A_DEF[i] * k * m), hp: Math.round(A_HP[i] * k * m) };
}
// 비교용 한 숫자: 무기는 공격력, 방어구는 방어×4 + 체력
// 랜덤 옵션도 조금 반영 (옵션 점수 1 = 1%)
export const itemPower = (it, enh = 0) => { if (!it) return 0; const x = itemStats(it, enh); return Math.round((x.atk ?? x.def * 4 + x.hp) * (1 + optScore(it) / 100)); };
export const itemIcon = it => SLOTS[it.slot].i;
export const itemName = it => it.nm || ITEM_NAMES[it.slot][it.st - 1];   // 2026-11-24 사용자: 장비 이름 바꾸기 (it.nm, 없으면 원래 이름)
export const itemBaseName = it => ITEM_NAMES[it.slot][it.st - 1];
export const ITEM_NM_MAX = 12;
export function itemDesc(it, enh = 0) {
  const x = itemStats(it, enh);
  return [`${it.st}단계 ${GRADES[it.g].n}`, ...(x.atk != null ? [`${it.slot === 'staff' ? '마력' : '공격력'} ${x.atk}`] : [`방어 ${x.def}`, `체력 +${x.hp}`]), ...(it.o || []).map(optText)].join(' · ');
}
// 분해하면 받는 골드
export const DISMANTLE = [20, 45, 100, 220, 450, 900, 1800, 3600, 7200];
export const dismantle = it => 0;   // 2026-11-24 사용자: 분해하면 골드 없이 파편만 (예전 값: DISMANTLE[단계] × GRADES.d)
// 2026-11-24 💠 장비 파편: 분해하면 골드와 같이 받음 (단계 기본값 × 등급 배율 GRADES.d). 저장 life.shard
// 뽑기 2천만 골드어치면 대략 Lv.3 15만 · Lv.8 31만 · Lv.15 47만 개 (시험 계산, 높은 뽑기 레벨일수록 골드당 더 많음)
export const SHARD_ST = [1, 3, 9, 27, 81, 243, 729, 2187, 6561];   // 2026-11-24 사용자: 단계가 오를 때마다 3배 (뽑기 레벨이 낮다고 골드당 파편이 더 나오지 않게)
export const shardOf = it => Math.max(1, Math.round(SHARD_ST[it.st - 1] * GRADES[it.g].d));
// 2026-11-24 사용자: 지금까지 뽑은 장비 뽑기 몫의 일부(SHARD_BACK 20%)를 파편으로 한 번 돌려줌 (뽑은 횟수 × 그때 뽑기 레벨의 평균 파편, 무작위 없이 계산). life.shardBack = 1이면 받음
export const SHARD_BACK = .2;
export const shardAvg = (box, lv) => { const od = gachaOddsOf(box, lv), gs = Object.entries(GRADES), gp = gs.reduce((a, [, g]) => a + g.p, 0), sp = od.reduce((a, b) => a + b, 0);
  let s = 0; od.forEach((p, i) => { if (p > 0) for (const [k, g] of gs) s += (p / sp) * (g.p / gp) * shardOf({ st: i + 1, g: k }); }); return s; };
export const shardBackOf = gacha => { let t = 0; for (const box of ['w', 'a']) { const n = gacha?.[box] || 0; let i = 0; while (i < n) { const lv = gachaInfo(i).lv; let j = i; while (j < n && gachaInfo(j).lv === lv) j++; t += (j - i) * shardAvg(box, lv); i = j; } } return Math.round(t); };
// 대장간 '파편' 탭 교환 (값 = 파편 수). 2026-11-24 사용자: 옵션 변경권 3종만
// 2026-11-26 사용자: 💰 분수 잭팟 개편 = 도둑 사건 (심리전). 숫자는 여기서만 바꾸면 됨
// 잭팟이 나오면 당첨자가 '돈 훔치기' / '정직하게 살기'(보유 골드 10% 기부) 고름 → 훔치면 30초 목격자 모집 → 5명 이상이면 체포(5분 감옥, 자동 채석)
// 감옥에서 언제든 목격자 매수(잭팟 30%를 목격자에게 나눔 · 바로 출소) 또는 공범 지목(목격자 1명이 50% · 그 사람도 5분 감옥)
export const HEIST = { on: true, honest: .1, choose: 60, recruit: 30, need: 5, jail: 300, bribe: .3, acc: .5, keepDone: 1800 };
// 2026-11-25 사용자: ⬆️ 등급 업 주문서 — 착용 장비 하나의 등급을 한 단계 올림 (최대 신화). 성공 20% · 실패 60%(그대로) · 파괴 20%(장비 사라짐)
export const GRADE_UP = { ok: 20, fail: 60, boom: 20 };
export const gradeNext = g => { const K = Object.keys(GRADES), i = K.indexOf(g); return i >= 0 && i < K.length - 1 ? K[i + 1] : null; };
export const SHARD_SHOP = [
  { k: 'rs1', n: '허름한 옵션 변경권', img: 'rs1', cost: 120000, rs: 1 },
  { k: 'rs2', n: '평범한 옵션 변경권', img: 'rs2', cost: 480000, rs: 2 },
  { k: 'rs3', n: '화려한 옵션 변경권', img: 'rs3', cost: 1200000, rs: 3 },
  { k: 'gus', n: '등급 업 주문서', img: 'gus', cost: 1000000, gus: 1 },   // 2026-11-25 사용자: 파편 100만 개   // 2026-11-24 사용자: 뽑기 최고 레벨에서 화려한 하나에 약 5천만 골드 (100회 1번에 파편 평균 약 4.84만 · 202.5만 골드). 비율은 사용자가 정한 1 : 4 : 10
];

// ───────── 가챠센터 (뽑기) ─────────
// 많이 뽑을수록 뽑기 레벨이 올라 높은 단계가 나옴. 상자마다 레벨 따로
export const GACHA = { w: { n: '무기 뽑기', i: '⚔️', slots: WEAPON_SLOTS }, a: { n: '방어구 뽑기', i: '🛡️', slots: ARMOR_SLOTS } };
export const GACHA_NEED = [10, 30, 60, 100, 160, 240, 330, 440, 560, 700, 860, 1040, 1240, 1460, 3000, 5000];   // 2026-11-24 Lv.17까지 (사용자: 15→16 3,000번 · 16→17 5,000번)   // 2026-11-22 뽑기 레벨 15까지        // 다음 뽑기 레벨까지 필요한 횟수 (Lv.1→2, 2→3 …)
export const GACHA_COST = [150, 300, 500, 800, 1300, 2000, 2900, 4000, 5400, 7200, 9400, 12000, 15000, 18500, 22500, 27000, 32000];   // 레벨별 1회 가격
export const GACHA_TEN = .9;   // 10회 뽑기는 10% 할인
// 2026-11-21 100회 뽑기: 뽑는 동안 뽑기 레벨이 올라 값이 바뀌므로 한 번씩 값을 더한 뒤 10% 할인 (10회는 예전처럼 시작 레벨 값 × 10)
export const PULL_NS = [1, 10, 100, 1000];   // 2026-11-24 사용자: 1000회 뽑기 추가 (값 = 100회처럼 한 번씩 그때 레벨 값을 더해 10% 할인)
export const gachaCostN = (cnt, n, cap) => n === 1 ? gachaInfo(cnt, cap).cost : n === 10 ? Math.round(gachaInfo(cnt, cap).cost * 10 * GACHA_TEN) : Math.round(Array.from({ length: n }, (_, k) => gachaInfo(cnt + k, cap).cost).reduce((a, b) => a + b, 0) * GACHA_TEN);
// 레벨별 단계 확률(%) [1단계 … 9단계]. 줄마다 합 100%. 무기·방어구 같음
// 2026-11-22 Lv.11~15 추가 (사용자 결정): Lv.1~10의 1~6단계는 원래 표 그대로(가장 큰 칸에서 아주 조금만 뺌)
// 새 단계는 계단처럼 아주 낮게 시작해 레벨마다 늘어남: 7단계 Lv.8부터(0.1%) · 8단계 Lv.9부터(0.03%) · 9단계 Lv.10부터(0.01%)
export const GACHA_ODDS = [
  [100, 0, 0, 0, 0, 0, 0, 0, 0], [70, 30, 0, 0, 0, 0, 0, 0, 0], [40, 50, 10, 0, 0, 0, 0, 0, 0], [15, 50, 32, 3, 0, 0, 0, 0, 0], [5, 30, 50, 15, 0, 0, 0, 0, 0],
  [0, 15, 50, 32, 3, 0, 0, 0, 0], [0, 5, 35, 45, 14, 1, 0, 0, 0],
  [0, 0, 20, 49.9, 26, 4, .1, 0, 0],   // Lv.8: 7단계 등장
  [0, 0, 10, 44.67, 37, 8, .3, .03, 0],   // Lv.9: 8단계 등장
  [0, 0, 5, 35, 44.09, 15, .8, .1, .01],   // Lv.10: 9단계 등장
  [0, 0, 2, 28, 46.55, 20, 3, .4, .05],
  [0, 0, 0, 20, 44.9, 27, 7, 1, .1],
  [0, 0, 0, 13, 42, 32, 10.5, 2.2, .3],
  [0, 0, 0, 8, 38, 36, 14, 3.3, .7],
  [0, 0, 0, 5, 33, 39, 18, 4, 1],
  [0, 0, 0, 3, 28, 40, 21.5, 6, 1.5],   // Lv.16 (2026-11-24 사용자: 17레벨까지)
  [0, 0, 0, 1, 23, 40, 25, 8, 3],   // Lv.17 (사용자: 9단계 3%)
];
// 상자별 확률 줄 (예전엔 방어구가 6단계까지라 따로 계산했음)
export const gachaOddsOf = (box, lv) => GACHA_ODDS[lv - 1];   // 2026-11-22 방어구도 9단계라 무기와 같은 줄
export const GACHA_MAX = GACHA_ODDS.length;
// 뽑은 횟수 → { lv, now(이번 레벨에서 뽑은 수), need(다음 레벨까지), cost }
// cap = 캐릭터 레벨로 쓸 수 있는 최고 뽑기 레벨 (gachaCap). lv · cost는 cap까지, raw = 뽑은 횟수로 오른 진짜 레벨 (횟수는 계속 쌓임)
export function gachaInfo(n = 0, cap = GACHA_MAX) {
  let lv = 1, base = 0;
  while (lv < GACHA_MAX && n >= base + GACHA_NEED[lv - 1]) { base += GACHA_NEED[lv - 1]; lv++; }
  const use = Math.min(lv, Math.max(1, cap));
  return { lv: use, raw: lv, capped: use < lv, now: n - base, need: lv < GACHA_MAX ? GACHA_NEED[lv - 1] : 0, cost: GACHA_COST[use - 1] };
}
// 2026-11-28 사용자: 뽑기 Lv.15부터 캐릭터 레벨 제한 (뽑기 레벨 → 필요한 캐릭터 레벨). Lv.14까지는 제한 없음
export const GACHA_LVREQ = { 15: 135, 16: 145, 17: 160 };
// 제한이 생기기 전에 이미 올린 뽑기 레벨(life.gk = {w, a})은 그대로 인정
export const gachaKeep = c => { const L = c.life ||= {}; if (!L.gk) L.gk = { w: gachaInfo(c.gacha?.w || 0).lv, a: gachaInfo(c.gacha?.a || 0).lv }; return L.gk; };
export const gachaLvCap = lv => { let g = GACHA_MAX; while (g > 1 && GACHA_LVREQ[g] && lv < GACHA_LVREQ[g]) g--; return g; };
export const gachaCap = (c, box) => Math.max(gachaLvCap(c.lv || 1), c.life?.gk?.[box] || 1);
const roll = (list, w) => { let r = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < list.length; i++) { r -= w[i]; if (r < 0) return list[i]; } return list[list.length - 1]; };
export function rollGacha(box, lv) {
  const od = gachaOddsOf(box, lv), st = roll(od.map((_, i) => i + 1), od), g = roll(Object.keys(GRADES), Object.values(GRADES).map(x => x.p));
  const slot = pick(GACHA[box].slots);
  return makeItem(slot, st, g, null, rollOpts(slot, st, g));
}

// ───────── 능력치 프리셋 (5개, 이름 붙이기) ─────────
export const PRESETS = 5;
export const defaultPresets = () => Array.from({ length: PRESETS }, (_, i) => ({ n: `프리셋 ${i + 1}`, s: [5, 5, 5, 5] }));
export const totalPoints = lv => (lv - 1) * POINTS_PER_LV;

// 능력치 → 전투 수치 (기획서 3-3 계산식). 공격은 지금 클래스의 무기로
// opt (2026-11-21 캐릭터창 '효과로 오른 값' · 세부 표): true = 능력치·레벨만 (장비·스킨·도감·칭호·버프·초보자 모두 뺌)
//   { gear: false, fx: {…}, nb: false } = 장비 수치 빼기 · 이 효과만 쓰기 · 초보자 버프 빼기
// 2026-11-22 치명타 확률 최대 100% (예전 70%). 100%를 넘는 몫은 치명타 피해로 바꿈: 1%p당 +0.2%, 상한 없음 (사용자 결정)
// 2026-11-23 사용자: 치명타 확률 상한 70%로 되돌림 (필살·치명 겹침을 뺀 뒤 주 능력치보다 치명타 의존이 커서)
//   상한 돌파 · 치명 피해 변환은 궁수 「매의 눈」이 켜져 있는 동안만: 상한이 100%로 풀리고, 100%를 넘는 몫은 1%p당 치명타 피해 +0.2%
export const CRIT_MAX = 70, CRIT_EYE = 100, CRIT_OVER = { k: .2, max: Infinity };
export const critOver = raw => Math.min(CRIT_OVER.max, Math.max(0, raw - CRIT_EYE) * CRIT_OVER.k);
// 치명타 굴리기: b = 매의 눈으로 잠깐 더한 확률 (b > 0이면 매의 눈이 켜진 것 → 상한 100% + 넘는 몫은 치명타 피해). 치명타면 피해 배율, 아니면 0
export const critCap = b => (b > 0 ? CRIT_EYE : CRIT_MAX);
export const critHit = (D, b = 0) => { const raw = (D.critRaw ?? D.crit) + (b || 0); return Math.random() * 100 < Math.min(critCap(b), raw) ? (D.critM || 1.5) + (b > 0 ? critOver(raw) / 100 : 0) : 0; };
// 치명타 평균 배율 (전 맵 광역 공격처럼 한 번에 계산할 때)
export const critExp = (D, b = 0) => { const raw = (D.critRaw ?? D.crit) + (b || 0); return 1 + Math.min(critCap(b), raw) / 100 * ((D.critM || 1.5) + (b > 0 ? critOver(raw) / 100 : 0) - 1); };
export function derive(c, opt) {
  const o = opt === true ? { gear: false, fx: {}, nb: false } : opt || {}, bare = o.gear === false;
  const b = { str: 0, dex: 0, int: 0, luk: 0, crit: 0, gold: 0 }, E = c.enh || {}, fx = o.fx || statFx(c); let def = 0, hp = 0;
  if (!bare) for (const s of ARMOR_SLOTS) { const it = c.equip?.[s]; if (!it) continue; const x = itemStats(it, E[s] || 0); def += x.def; hp += x.hp; }
  const cls = CLASSES[c.cls] ? c.cls : 'sword', w = bare ? null : c.equip?.[cls], wt = WTYPES[cls], staff = wt.st === 'int', bow = wt.st === 'dex';
  const str = c.str, dex = c.dex, int = c.int, luk = c.luk + Math.floor(fx.lukF || 0), wAtk = w ? itemStats(w, E[cls] || 0).atk : 3;
  // 공격력: 검은 힘, 활은 민첩. 마력: 지팡이는 지력. 기본 공격 피해 = hit
  // 능력치·레벨에서 오는 피해는 공격 간격만큼 곱함 → 느린 무기는 한 방이 세고, 빠른 무기는 약하게 여러 번 (초당 피해는 비슷)
  const god = !!c.life?.god, am = (1 + (fx.atkP || 0) / 100) * (god ? 10 : 1);   // god: 관리자 갓모드 (안 맞음 + 공격력 10배)
  const mainSt = bow ? dex : staff ? int : str, mm = (1 + mainSt * MAIN.atk[cls]) * (CLS_DMG[cls] || 1);   /* 2026-11-24 클래스 피해 배율 CLS_DMG */   // 2026-11-23 주 능력치 1점 = 공격력(또는 마력) 배율 +0.1% (궁수 0.115% · 마법사 0.06%)
  const noWpn = !c.equip?.[cls];   // 2026-11-25 사용자: 지금 직업 무기를 안 끼면 공격력·마력 0 (어디서도 공격 못 함)
  const atk = noWpn ? 0 : Math.round(((staff ? 3 : wAtk) + ((bow ? dex * wt.k : str * (staff ? 2 : wt.k)) + c.lv) * (staff ? 1 : wt.gap)) * am * (staff ? 1 : mm)), mag = noWpn ? 0 : Math.round(((staff ? wAtk : 0) + (int * (staff ? wt.k : 2) + c.lv) * (staff ? wt.gap : 1)) * am * (staff ? mm : 1));
  const critRaw = 5 + mainSt * MAIN.crit + (fx.crit || 0), [spK, spC] = MAIN.sp[cls], [smK, smC] = MAIN.spm[cls];
  const nb = o.nb === false ? 0 : newbie(c);   // 2026-11-21 초보자 버프 (1~50레벨): 경험치·골드 2배
  return { god, b, str, dex, int, luk, atk, nb, mag, noWpn, hit: staff ? mag : atk, magic: staff, far: !!wt.far, wt: cls, cls, fx, skills: limitSk([...mySkills(c, cls), ...jobSkills(c, cls)], Math.min(MAIN.aspdCap[cls], 1 + mainSt * MAIN.aspd) * (1 + (fx.aspd || 0) / 100) - 1),   /* 2026-12-03 래피드슈터 한계 돌파 */   /* 2026-11-23 전직 스킬도 같은 목록 */
    def: Math.round((def + str * .5) * (1 + (fx.defP || 0) / 100)), mdef: Math.round((def * .5 + int * .5) * (1 + ((fx.defP || 0) + (fx.mdefP || 0)) / 100)), maxHp: Math.round((100 + c.lv * 20 + str * 5 + dex * 2 + (staff ? int * MAIN.staffHp : 0) + hp) * (1 + (fx.hpP || 0) / 100)),
    gap: wt.gap / Math.min(MAIN.aspdCap[cls], 1 + mainSt * MAIN.aspd) / (1 + (fx.aspd || 0) / 100), spd: (1 + (cls === 'sword' ? MAIN.swordSpd : 0)) * (1 + (fx.spdP || 0) / 100),   /* 2026-11-25 사용자: 이동 속도 상한(1.8배) 없앰 */ get aspdP() { return WTYPES.sword.gap / this.gap * 100; },   /* 2026-11-25 사용자: 공격 속도 % (검사 기본 공격 속도 = 100%) */ crit: Math.min(CRIT_MAX, critRaw), critRaw, critOv: 0, critM: 1.5 + (fx.critD || 0) / 100,
    eva: Math.min(45, dex * .2 + (fx.eva || 0)), sp: Math.min(spC, 5 + mainSt * spK) + (fx.sp || 0),   /* 2026-11-25 사용자: 필살기 확률은 능력치 몫만 상한, 장비·스킨 등 외부 몫은 상한 없음 */ spMul: Math.min(smC, 2 + mainSt * smK), lucky: luckyP(luk) + (fx.lucky || 0),   /* 2026-11-24 겨울 준비 스킨: 생활 대박(행운) 확률 */ lukV: Math.min(LUK_VAL.max, luk * LUK_VAL.k), goldB: nbB(fx.xm ? 1 : 0, XMAS.gold, nbB(nb, NEWBIE.gold, (fx.goldP || 0) + (fx.goldH || 0)))   /* 2026-11-23 사용자: 운은 전투(사냥·레이드 골드)에 영향 없음 */, expB: nbB(fx.xm ? 1 : 0, XMAS.exp, nbB(nb, NEWBIE.exp, (fx.expP || 0) + (fx.expC || 0) + (fx.xpAll || 0))),   /* 🎄 xm = 크리스마스 이벤트 (마지막에 ×2) */   /* xpAll = 전체 경험치 (사냥 + 생활, 2026-12-11) */ enhB: (() => { const fest = eventNow(Date.now())?.k === 'smith' ? (EVENTS.find(e => e.k === 'smith')?.fx.enhB || 0) : 0; return Math.min(ENH_BONUS_MAX, luk * .05 + (fx.enhB || 0) - fest) + fest; })(),
    bossP: ((1 + (fx.bossP || 0) / 100) * (1 + mainBossP(cls, mainSt) / 100) - 1) * 100, steal: fx.steal || 0, walkM: (staff ? STAFF_WALK : bow ? MAIN.bowWalk : 1) * incWalk(c), cleave: cls === 'sword' ? CLEAVE.hit : 0, cleaveSk: cls === 'sword' ? CLEAVE.sk : 0, pierce: bow ? PIERCE.k + PIERCE.k2 : staff ? SPLASH.k : 0,   /* 서버(다음 몬스터에 미리)는 궁수 관통 두 마리 몫을 합쳐서 */ regen: HUNT.huntRegen + (fx.regen || 0) / 100, potP: fx.potP || 0 };
}

// 새 캐릭터 기본값: 무기 3개(1단계 일반) 모두 낌, 클래스는 검사
export function newCharacter() {
  const c = { face: FACES[0], body: BODIES[0], eyes: 'dot', hat: 'none', hair: 'none', hairC: HAIR_COLORS[0], intro: '', title: 'new', life: newLife(), x: START.x, y: START.y,
    lv: 1, exp: 0, gold: START_GOLD, str: 5, dex: 5, int: 5, luk: 5, points: 0, cls: 'sword',
    equip: { sword: makeItem('sword'), bow: makeItem('bow'), staff: makeItem('staff'), hat: null, armor: null, shoes: null }, enh: {}, bag: [],
    presets: defaultPresets(), preset: 0, gacha: { w: 0, a: 0 }, hats: ['none'], pots: { s: 5, l: 0, xl: 0 }, potAt: 40 };
  c.hp = derive(c).maxHp;
  return c;
}
// 능력치에 쓴 포인트 수 (전부 5에서 시작)
export const spentPoints = c => c.str + c.dex + c.int + c.luk - 20;

// ───────── 사냥터 (기획서 4장) ─────────
export const LV_CAP = 200;           // 최고 레벨 (2026-11-20 55 → 999, 2026-11-24 사용자: 200으로 제한)
export const HUNT = { offlineMax: 8 * 3600, offlineEff: .5, offlineExp: .1, offlineHunt: .5, onlineGap: 90, bossEvery: 300, deathLoss: .1, townRegen: .02, huntRegen: .015, goldMul: .6 };   // huntRegen 2026-11-17 .02 → .015 (몬스터 기믹과 함께: 물약이 필요하게)   // 2026-11-16 1.15 → .6 (사냥 골드가 낚시·알바보다 너무 많아서 절반쯤으로)   // goldMul: 사냥에서 장비가 안 떨어지는 대신 골드 +15%
// 2026-11-17: 모두 최대 체력 비율로 (작은 20% · 큰 50% · 특대 100%)
export const POTS = { s: { n: '작은 음료', i: '🥤', d: '최대 체력의 20%', price: 40, heal: max => Math.round(max * .2) }, l: { n: '큰 음료', i: '🧋', d: '최대 체력의 50%', price: 140, heal: max => Math.round(max * .5) }, xl: { n: '특대 음료', i: '🍹', d: '최대 체력의 100%', price: 400, heal: max => Math.round(max) } };
// 어떤 음료를 마실지 (화면·서버 같은 규칙): 많이 다쳤을수록 큰 것부터, 없으면 있는 것
export const potPick = (p, max, hp) => { const m = (max - hp) / max; return m >= .75 && p.xl ? 'xl' : m >= .4 && p.l ? 'l' : p.s ? 's' : p.l ? 'l' : p.xl ? 'xl' : null; };
// 몬스터: n 이름, lv, hp, atk, exp, gold, c 색, s 크기, f 생김새
// mg: 마법 공격 (마법 방어력으로 막음), 없으면 물리 공격 (물리 방어력으로 막음)
const M = (n, lv, hp, atk, exp, gold, c, s, f, mg = false, k = '') => ({ n, lv, hp, atk, exp, gold, c, s, f, mg, k });
export const MONS = {
  rat: M('풀쥐', 1, 30, 4, 6, 3, '#c2ad92', .75, 'ears', false, 'rat'), hen: M('성난 닭', 4, 70, 8, 14, 6, '#fff7ea', .85, 'beak', false, 'hen'), boar: M('아기 멧돼지', 8, 150, 14, 30, 12, '#a87452', 1, 'snout', false, 'boar'),
  wolf: M('숲 늑대', 12, 260, 22, 48, 18, '#8d97a6', 1, 'ears', false, 'wolf'), shroom: M('독버섯', 18, 420, 30, 75, 26, '#f3e6cf', .95, 'cap', true, 'shroom'), vine: M('덩굴 괴물', 23, 640, 42, 110, 35, '#5aa04f', 1.1, 'leaf', true, 'vine'),
  eagle: M('협곡 독수리', 27, 900, 55, 150, 45, '#9b6a3d', 1, 'wing', true, 'eagle'), turtle: M('돌 거북', 33, 1500, 60, 210, 60, '#a3b07a', 1.1, 'shell', false, 'turtle'), golem: M('바위 골렘', 38, 2200, 85, 280, 75, '#9a958c', 1.25, 'rock', false, 'golem'),
  drone: M('녹슨 드론', 42, 2800, 110, 360, 95, '#b58a5a', .9, 'bot', true, 'drone'), guard: M('경비 로봇', 48, 4000, 140, 470, 120, '#7f8fa3', 1.15, 'bot', false, 'guard'), fixbot: M('폭주 수리봇', 53, 5500, 170, 600, 150, '#e0a63a', 1.1, 'bot', true, 'fixbot'),
  // 2026-11-20 폐광 · 늪지 (최고 레벨 뒤의 사냥터: 더 세고 골드가 많음)
  bat: M('폐광 박쥐', 59, 9000, 225, 820, 205, '#6b5277', .9, 'wing', false, 'bat'), spider: M('폐광 거미', 63, 11000, 260, 960, 240, '#6e4a36', 1, 'ears', false, 'spider'), ogolem: M('광석 골렘', 67, 13500, 295, 1120, 275, '#8f8a92', 1.25, 'rock', true, 'ogolem'),
  snake: M('독 뱀', 74, 28000, 759, 1755, 416, '#6a3f7a', .95, 'ears', true, 'snake'), croc: M('늪지 악어', 78, 34400, 858, 2015, 475, '#5f7a3a', 1.15, 'ears', false, 'croc'), slime: M('독성 슬라임', 82, 41600, 946, 2275, 533, '#9bd13a', 1, 'cap', true, 'slime'),
  // 2026-11-22 화산 지대(85~105, 화상) · 설원 지대(105~125, 빙결). 예전보다 공격적: 더 멀리서 알아채고 빨리 쫓아옴 (화면 FIELD_AGGRO)
  // 2026-11-22 화산 몬스터 크기 키움 (사용자: 작아 보임) — 도마뱀·슬라임 1.3 · 전갈 1.4 · 용암 거인 2.8
  flizard: M('불꽃 도마뱀', 90, 48000, 1500, 3500, 770, '#e0582c', 1.3, 'ears', false, 'flizard'), lslime: M('용암 슬라임', 95, 58000, 1650, 4150, 910, '#ff7a2a', 1.3, 'cap', true, 'lslime'), vscorp: M('화산 전갈', 100, 70000, 1820, 4850, 1070, '#7a3a2a', 1.4, 'ears', false, 'vscorp'),
  // 2026-11-24 사용자: 너무 잘 잡혀서 체력 ×2 · 공격 ×1.4 (보스도) → 그 뒤 경험치 성채 ×1.25 · 마도서관 ×1.35 (위 사냥터에 갈 이유)
  // 2026-11-24 시계태엽 성채(125~145, 태엽 · 시간 지연) · 봉인된 마도서관(145~165, 마법 · 봉인). 고레벨답게 더 세고 공격적 (화면 FIELD_AGGRO · 기믹)
  cknight: M('태엽 기사', 130, 430000, 6160, 16250, 2450, '#c9a64a', 1.45, 'ears', false, 'cknight'), gdrone: M('톱니바퀴 드론', 135, 500000, 6720, 18125, 2800, '#e0b040', 1.35, 'bot', true, 'gdrone'), cdoll: M('태엽 인형', 140, 580000, 7350, 20000, 3150, '#e8c8a0', 1.35, 'ears', true, 'cdoll'),
  grimoire: M('마법서', 150, 860000, 10360, 27000, 3900, '#6a3fa0', 1.35, 'wing', true, 'grimoire'), inkm: M('잉크 괴물', 155, 1020000, 11340, 30375, 4400, '#3a2a5a', 1.45, 'cap', true, 'inkm'), pgolem: M('종이 골렘', 160, 1200000, 12320, 33750, 4900, '#e8dcc0', 1.5, 'rock', false, 'pgolem'),
  swolf: M('설원 늑대', 110, 100000, 2600, 7800, 1380, '#d8e4f0', 1.4, 'ears', false, 'swolf'), fspider: M('서리 거미', 115, 120000, 2850, 9200, 1620, '#8fc8e8', 1.35, 'ears', true, 'fspider'), ispirit: M('얼음 정령', 120, 142000, 3100, 10600, 1870, '#bfe8ff', 1.35, 'wing', true, 'ispirit'),
};
for (const X of [SKY, SEA]) if (X) Object.assign(MONS, X.mons);
export const FIELDS = [
  { id: 'plain', n: '엘로아 바람 들판', i: '🌄', min: 1, max: 10, tier: 0, mons: ['rat', 'hen', 'boar'], boss: M('왕 멧돼지', 12, 2000, 40, 400, 300, '#7d4f33', 2, 'snout', false, 'kingboar'), g: ['#9ad27f', '#91ca75'], deco: 'flower' },
  { id: 'forest', n: '벨로스 깊은 숲', i: '🎑', min: 10, max: 25, tier: 1, mons: ['wolf', 'shroom', 'vine'], boss: M('숲의 거대 곰', 27, 12000, 120, 2500, 1500, '#6b4a33', 2.2, 'ears', false, 'bear'), g: ['#5f9e58', '#589651'], deco: 'tree' },
  { id: 'canyon', n: '카르덴 바위 협곡', i: '🏜️', min: 25, max: 40, tier: 2, mons: ['eagle', 'turtle', 'golem'], boss: M('협곡의 주인', 42, 50000, 260, 9000, 4000, '#7a746b', 2.3, 'rock', true, 'lord'), g: ['#d2b48a', '#c9ab80'], deco: 'rock' },
  { id: 'factory', n: '볼테크 폐공장', i: '🏭', min: 40, max: 55, tier: 3, mons: ['drone', 'guard', 'fixbot'], boss: M('공장장 기계', 57, 160000, 520, 25000, 10000, '#5e6b7d', 2.4, 'bot', true, 'boss'), g: ['#a3abb5', '#9aa2ad'], deco: 'pipe' },
  { id: 'mine', n: '드워른 폐광', i: '🛤️', min: 55, max: 70, tier: 4, mons: ['bat', 'spider', 'ogolem'], boss: M('거대 두더지', 72, 320000, 790, 42000, 17000, '#7a5640', 2.3, 'snout', false, 'mole'), g: ['#6d6359', '#655b52'], deco: 'rock' },
  { id: 'swamp', n: '모르가 독안개 늪지', i: '🌫️', min: 70, max: 85, tier: 5, mons: ['snake', 'croc', 'slime'], boss: M('거대 코브라', 87, 832000, 2310, 80600, 32500, '#5c3a6e', 2.4, 'ears', true, 'cobra'), g: ['#5d7a4a', '#566f44'], deco: 'tree' },
  { id: 'volcano', n: '이그란 화산 지대', i: '🗻', min: 85, max: 105, tier: 6, mons: ['flizard', 'lslime', 'vscorp'], boss: M('용암 거인', 107, 1300000, 4000, 150000, 60000, '#5a2a1e', 2.8, 'rock', false, 'lgiant'), g: ['#5a3a30', '#523428'], deco: 'rock' },
  { id: 'snow', n: '노르벤 설원 지대', i: '🗾', min: 105, max: 125, tier: 7, mons: ['swolf', 'fspider', 'ispirit'], boss: M('설원 트롤', 127, 2300000, 6600, 275000, 92000, '#9fb6c8', 3, 'ears', false, 'troll'), g: ['#e6eef5', '#dde7f0'], deco: 'rock' },
  // 2026-11-24 벽이 있는 그림 (wall): 그림 전체를 더 크게 그리고, 몬스터가 다니는 바닥(그림 픽셀 x0~x1, y0~y1)만 놀이 자리 hw × hh칸 (보통 26 × 18과 넓이가 비슷)
  { id: 'clock', n: '크로노스 시계태엽 성채', i: '🕍', min: 125, max: 145, tier: 8, mons: ['cknight', 'gdrone', 'cdoll'], boss: M('기계장치의 군주', 147, 9400000, 15700, 590000, 150000, '#d4a640', 2.6, 'bot', false, 'clord'), g: ['#6a6068', '#625860'], deco: 'rock', wall: { x0: 150, y0: 215, x1: 1390, y1: 850, hw: 25, hh: 13 } },
  { id: 'library', n: '아르카나 봉인된 마도서관', i: '🔯', min: 145, max: 165, tier: 9, mons: ['grimoire', 'inkm', 'pgolem'], boss: M('금서의 관리자', 167, 19200000, 26600, 1080000, 260000, '#5a3a8a', 2.6, 'wing', true, 'keeper'), g: ['#5a4a6a', '#524262'], deco: 'rock', wall: { x0: 135, y0: 230, x1: 1400, y1: 850, hw: 25, hh: 13 } },
];
// 2026-11-21 사냥터 보스를 더 크게(그림 ×1.3) · 조금 더 세게(체력 ×1.25, 공격 ×1.15). 보상은 그대로
for (const X of [SKY, SEA]) if (X) FIELDS.push(X.field);
export const BOSS_BUFF = { s: 1.3, hp: 1.25, atk: 1.15 };
for (const f of FIELDS) { const b = f.boss; b.s = +(b.s * BOSS_BUFF.s).toFixed(2); b.hp = Math.round(b.hp * BOSS_BUFF.hp); b.atk = Math.round(b.atk * BOSS_BUFF.atk); }
// 내 레벨이 몬스터보다 10 이상 높으면 경험치 줄어듦
// 2026-11-21 사용자 결정: 낮은 사냥터 경험치 감소(몬스터보다 10레벨 이상 높으면 1레벨마다 −10%) 삭제 → 늘 100%. 부르는 곳은 그대로 둠
export const expPenalty = () => 1;
// 레벨업 (최고 레벨에서는 경험치가 더 쌓이지 않음). 올라간 레벨 수를 돌려줌
export function addExp(c, n) {
  if (c.lv >= LV_CAP) { c.exp = 0; return 0; }   // 2026-11-28 사용자: 최고 레벨이면 경험치가 아예 안 오르고 0
  let up = 0; c.exp += n;
  while (c.lv < LV_CAP && c.exp >= needExp(c.lv)) { c.exp -= needExp(c.lv); c.lv++; c.points += POINTS_PER_LV; up++; }
  if (c.lv >= LV_CAP) c.exp = 0;
  return up;
}
// ───────── 몬스터 기믹 (2026-11-17): 가끔 예고(warn초) 뒤 큰 공격 → 물약이 필요하게 ─────────
// cd 쿨타임(초, 보스는 bossCd배), m 피해 배율(보통 공격의 몇 배), hp 최대 체력의 몇 %를 더 깎음(방어로 못 줄임). 화면은 예고를 보여 주고, 서버 hunt.js도 같은 쿨타임·배율로 계산
export const GIMMICK = {
  dash: { n: '돌진', i: '💨', cd: 6, m: 2.2, hp: .07, warn: .75 },     // 빨간 줄로 예고 → 일직선으로 들이받음
  run: { n: '달려들기', i: '💢', cd: 5, m: 1.7, hp: .05, warn: .4 },    // 멀리서도 아주 빠르게 달려와 물기
  fly: { n: '급강하', i: '🪶', cd: 7, m: 2.5, hp: .08, warn: .8 },      // 하늘로 날아올랐다가 내리꽂기
  jump: { n: '내려찍기', i: '💥', cd: 8, m: 2.8, hp: .1, warn: .9 },   // 높이 뛰어 떨어질 자리에 빨간 원 → 쾅 (범위)
  // 2026-11-20 폐광·늪지 기믹 (예전 4개와 다른 방식). slow: 맞으면 내 공격이 그만큼(초) 늦어짐 (서버 계산), 화면은 느려짐·묶임·독으로 보여 줌
  sonic: { n: '초음파', i: '🔊', cd: 6, m: 1.8, hp: .06, warn: .6 },          // 몸에서 퍼지는 고리 → 3칸 안이면 맞음
  web: { n: '거미줄', i: '🕸️', cd: 7, m: 1.4, hp: .05, warn: .7, slow: .6 },   // 내 자리로 거미줄 뭉치 → 맞으면 1.5초 못 움직임
  shard: { n: '수정 가시', i: '💎', cd: 8, m: 2.6, hp: .09, warn: 1 },        // 내 둘레 바닥 3곳에서 수정이 솟음
  burrow: { n: '땅굴 올려치기', i: '🕳️', cd: 5, m: 3, hp: .1, warn: .6 },     // 땅속으로 들어가 순식간에 내 밑으로 → 솟아오르며 올려침
  venom: { n: '독니', i: '🐍', cd: 6, m: 1.6, hp: .06, warn: .45 },          // 빠르게 덤벼 물기 → 4초 동안 독 (피해 일부가 나중에 들어옴)
  sweep: { n: '꼬리 휘두르기', i: '🌀', cd: 7, m: 2.3, hp: .08, warn: .8 },   // 제자리에서 빙 돌며 꼬리로 둘레 전부
  goo: { n: '끈적 점액', i: '🟢', cd: 6, m: 1.5, hp: .05, warn: .8, slow: .8 }, // 점액을 던짐 → 맞으면 3초 동안 느려짐
  spit: { n: '독침 뱉기', i: '💚', cd: 5, m: 2.4, hp: .08, warn: .7 },        // 멀리서 독침 3발을 부채꼴로 → 맞으면 독
  // 2026-11-22 화산(burn: 맞으면 피해 절반이 3초 동안 화상으로) · 설원(chill: 빙결 중첩, 3번 쌓이면 얼어붙음). 쿨타임이 짧음 (더 공격적)
  flame: { n: '화염 숨결', i: '🔥', cd: 4.5, m: 2.1, hp: .06, warn: .7, burn: 1 },              // 앞쪽 부채꼴로 불길을 뿜음
  magma: { n: '용암 덩이', i: '🌋', cd: 5, m: 1.9, hp: .06, warn: .85, burn: 1 },               // 내 자리로 용암 3덩이 → 떨어진 자리에 불타는 웅덩이
  tail: { n: '불꼬리 찌르기', i: '🦂', cd: 4.5, m: 2.5, hp: .07, warn: .55, burn: 1 },           // 빠르게 다가와 불붙은 꼬리로 찌름
  erupt: { n: '대분화', i: '💥', cd: 6, m: 3, hp: .1, warn: 1.1, burn: 1 },                      // 땅을 내려쳐 둘레로 용암 기둥이 퍼져 나감
  frostbite: { n: '서리 이빨', i: '🐺', cd: 4, m: 1.9, hp: .06, warn: .45, chill: 1, slow: .3 },  // 아주 빠르게 덤벼 물기 → 빙결 1
  icetrap: { n: '빙결 거미줄', i: '🕸️', cd: 5.5, m: 1.6, hp: .06, warn: .75, chill: 2, slow: .6 }, // 얼음 거미줄 뭉치 → 빙결 2
  shards: { n: '고드름 비', i: '🧊', cd: 5.5, m: 2.2, hp: .07, warn: 1, chill: 1, slow: .4 },     // 내 둘레 하늘에서 고드름 5개가 떨어짐
  avalanche: { n: '눈사태', i: '🏔️', cd: 6, m: 3.2, hp: .1, warn: 1.1, chill: 2, slow: .8 },      // 내려찍어 둘레로 얼음 가시가 퍼져 나감
  // 2026-12-04 사용자: 시간 정지 6 → 16초 · 마법서 폭풍 4.5 → 11초 · 금서 해방 6 → 16초 (덜 쓰게, 사냥터 · 전리품 던전 같이)
  // 2026-11-24 성채(slow: 시간 지연) · 마도서관(sil: 봉인 = 그 초 동안 스킬을 못 씀, 화면만). 고레벨이라 화려하고 아픔
  gearslash: { n: '톱니 돌진 베기', i: '⚙️', cd: 4.5, m: 2.4, hp: .07, warn: .65 },               // 빨간 줄 예고 → 톱니바퀴를 두르고 일직선으로 돌진하며 벰
  sawbolt: { n: '회전 톱날', i: '🪚', cd: 5, m: 2, hp: .06, warn: .7 },                           // 톱날 3개를 부채꼴로 쏨 → 끝까지 갔다가 되돌아옴
  windup: { n: '태엽 폭발', i: '🎎', cd: 6, m: 2.6, hp: .08, warn: 1.1, slow: .5 },              // 태엽을 끝까지 감았다가 톱니 고리 두 겹이 퍼져 나감 → 맞으면 느려짐
  clockstop: { n: '시간 정지', i: '🕰️', cd: 16, m: 3.3, hp: .1, warn: 1.3, slow: .8 },             // 내 발밑에 거대한 시계판 → 바늘이 한 바퀴 돌면 시간이 멈춤 (맞으면 잠깐 못 움직임)
  pagestorm: { n: '마법서 폭풍', i: '📖', cd: 11, m: 1.9, hp: .06, warn: .6, sil: 2 },          // 빛나는 책장 5장을 부채꼴로 날림 (조금씩 따라옴) → 맞으면 봉인
  inkpool: { n: '잉크 늪', i: '🖋️', cd: 5.5, m: 1.8, hp: .06, warn: .8, slow: .5 },              // 잉크 덩이 3개를 던짐 → 떨어진 자리에 잉크 웅덩이 (밟으면 느려지고 앞이 어두워짐)
  papercut: { n: '종이 칼날 폭풍', i: '📜', cd: 6, m: 2.8, hp: .09, warn: .9 },                  // 땅을 내려쳐 종이 칼날이 8방향으로 퍼져 나감
  forbid: { n: '금서 해방', i: '🔮', cd: 16, m: 3.4, hp: .1, warn: 1.3, sil: 3 },                 // 내 발밑에 봉인 마법진 + 둘레를 도는 마법 구슬 8개가 한꺼번에 날아듦 → 맞으면 봉인
  bossCd: 1, bossHp: .4,   // 보스: 쿨타임 그대로, 체력 % 피해는 40%만 (보스는 원래 세서)
};
export const MON_GIM = { cknight: 'gearslash', gdrone: 'sawbolt', cdoll: 'windup', clord: 'clockstop', grimoire: 'pagestorm', inkm: 'inkpool', pgolem: 'papercut', keeper: 'forbid', rat: 'run', hen: 'fly', boar: 'dash', wolf: 'run', shroom: 'jump', vine: 'dash', eagle: 'fly', turtle: 'dash', golem: 'jump', drone: 'fly', guard: 'dash', fixbot: 'jump', kingboar: 'dash', bear: 'jump', lord: 'jump', boss: 'fly', bat: 'sonic', spider: 'web', ogolem: 'shard', mole: 'burrow', snake: 'venom', croc: 'sweep', slime: 'goo', cobra: 'spit', flizard: 'flame', lslime: 'magma', vscorp: 'tail', lgiant: 'erupt', swolf: 'frostbite', fspider: 'icetrap', ispirit: 'shards', troll: 'avalanche' };
for (const X of [SKY, SEA]) if (X) { Object.assign(GIMMICK, X.gims); Object.assign(MON_GIM, X.monGim); }
export const gimOf = (mon, boss) => { const k = MON_GIM[mon.k]; if (!k || GIMMICK.off) return null; const G = GIMMICK[k]; return { k, ...G, cd: G.cd * (boss ? GIMMICK.bossCd : 1), hp: G.hp * (boss ? GIMMICK.bossHp : 1) }; };
// 기믹 한 번의 피해 = 보통 공격 × m + 최대 체력 × hp
export const gimDmg = (mon, D, gm) => D.god ? 0 : Math.round(biteDmg(mon, D) * gm.m + D.maxHp * gm.hp);
// 몬스터 한 번 공격의 피해 (물리/마법 방어력, 무작위 ±15%)
export const biteDmg = (mon, D) => D.god ? 0 : Math.max(1, Math.round(mon.atk * 100 / (100 + (mon.mg ? D.mdef : D.def) * (1 - (mon.pen || 0))) * (.85 + Math.random() * .3)));

// ───────── 낚시 (2026-11-20 대개편: 텍스쳐 템플릿/내 디자인/물고기/낚시게임_최종규칙.txt · 최종밸런스표.xlsx) ─────────
// 물고기 69종 표는 game-fish.js (엑셀에서 자동으로 만듦). 민물 32종 · 바다 37종, 등급은 일반 · 희귀 · 전설
// 낚싯대(10단계): 낚을 확률 · 낚을 수 있는 가장 큰 크기 · 전설 물고기 최소 단계 / 미끼(10단계): 일반·희귀·전설 중 무엇을 만날지. 둘 다 골드로 한 번 사면 영구
// 낚은 물고기는 물고기 가방(최대 FISH_BAG마리)에 들어가고, 낚시점에서 팔아야 골드가 됨. 등급별 '낚자마자 팔기'도 있음
export const FISH_GRADES = {
  normal: { n: '일반', c: '#6f7a8a' }, rare: { n: '희귀', c: '#2f6fd0' }, legend: { n: '전설', c: '#e0731c' },
  uncommon: { n: '고급', c: '#2f8f45', old: 1 }, epic: { n: '영웅', c: '#8a48cc', old: 1 },   // 예전 기록(순위 등) 보여 주기용
};
export const FG_KEYS = ['normal', 'rare', 'legend'];
// ───────── 2026-11-25 생활 7단계: 특수 미끼 · 특수 비료 (카페에서 요리처럼 만드는 소모품, 재료 가방 life.mat의 스택 아이템 · 경매장 거래 가능) ─────────
// 영구 장비(낚시점 미끼 · 텃밭 창고 비료 단계)와 따로. 2026-11-30 사용자: 체크박스 방식 — life.lure = { bait: 켜 둔 id | '', fert: id | '', open: { id: 뜯은 묶음에 남은 횟수 } }
//   켜 두면 쓸 때마다 뜯은 묶음에서 1번, 다 쓰면 재료 가방(life.mat)에서 하나를 뜯음. 끄거나 바꿔도 뜯은 것은 그대로 남음 (/api/lure/use {id, on})
// - 특수 미끼 · 특수 비료: 남은 횟수 동안 내 영구 단계보다 2단계 위 확률표를 씀 (최대 10단계 = 0~9의 9)
// - 반짝 특수 미끼 · 반짝 특수 비료: 영구 단계 그대로 + 희귀 확률 ×1.25 (일반에서 뺌). 전설 확률 · 생활 대박(행운)은 안 바뀜 → 최고 단계도 쓸모 있게
// - 횟수: 미끼 = 낚시 횟수(던져서 당긴 것, 놓쳐도 1번. 30초 넘게 안 당겨 사라진 것은 안 셈) · 비료 = 심은 칸 수. 직접 · 자동 생활 · 화면 보호기 정산이 모두 씀 (자리 비움 · 고용 알바는 안 씀)
// - 효과가 없는 한 번(확률표가 그대로: 이미 최고 단계 · 물고기 그림자로 이미 최고 · 그 등급 후보가 없음)은 횟수를 안 씀
export const LURES = {
  lure_bait: { k: 'bait', n: '특수 미끼', i: '🪱', up: 2, uses: 1, pack: 30, d: '내 미끼보다 2단계 위 확률로 낚시 (최대 Lv10)' },
  lure_bait_gold: { k: 'bait', n: '반짝 특수 미끼', i: '✨', rare: 1.6, legend: 1.3, uses: 1, pack: 30, d: '희귀 물고기 확률 ×1.6 · 전설 확률 ×1.3' },   // 2026-12-01 사용자: 전설도 조금 (×1.3) · 재료 더 받음 (game-craft LURE_RECIPES) · 이름에 횟수   // 2026-11-30 지시서 33: ×1.25 → ×1.6 (늘어난 희귀 몫은 일반에서 뺌, lureRare)
  lure_fert: { k: 'fert', n: '특수 비료', i: '🧪', up: 2, uses: 1, pack: 20, d: '내 비료보다 2단계 위 확률로 심기 (최대 Lv10)' },
  lure_fert_gold: { k: 'fert', n: '반짝 특수 비료', i: '✨', rare: 1.6, legend: 1.3, uses: 1, pack: 20, d: '희귀 작물 확률 ×1.6 · 전설 확률 ×1.3' },
  // 2026-12-26 두르미295 건의: 그 종류 작물만 나오는 씨앗 (한 칸에 1개). 등급 확률은 그대로, 비료와 같이 쓸 수 있음. 씨앗끼리는 하나만 켜짐 (k 'seed')
  lure_seed_veg: { k: 'seed', n: '채소 씨앗', i: '🥕', kind: 'vegetable', uses: 1, pack: 20, d: '채소만 나와요' },
  lure_seed_fruit: { k: 'seed', n: '과일 씨앗', i: '🍎', kind: 'fruit', uses: 1, pack: 20, d: '과일만 나와요 (전설 과일은 호미 Lv.7부터)' },
  lure_seed_grain: { k: 'seed', n: '곡물 씨앗', i: '🌾', kind: 'grain', uses: 1, pack: 20, d: '곡물만 나와요' },
};   // 2026-12-03 사용자: 1개 = 1번 (uses 1), 제작 한 번에 pack개 (예전 묶음 1개 = pack번은 lureSt가 한 번 옮김). 경매장도 1개 단위
export const lureName = (id, left) => { const L = LURES[id]; if (!L) return ''; const b = L.n.replace(/ ×\d+$/, ''); return left == null ? b : `${b} ×${left}`; };   // 2026-12-03 사용자: 화면은 '반짝 특수 미끼 ×남은 횟수'
export const LURE_KINDS = { bait: '미끼', fert: '비료', seed: '씨앗' }, LURE_LEFT_MAX = 999;
// 등급 확률에 희귀 배율: 전설은 그대로, 희귀 × 배율 (전설을 뺀 몫까지), 남은 것이 일반. 희귀 후보가 없으면 그대로
export function lureRare(grades, mod) {   // 2026-12-01 반짝 미끼 · 비료는 희귀 · 전설 둘 다 (늘어난 몫은 일반에서 뺌)
  if (!mod || !('normal' in grades)) return grades;   // 일반 후보가 없으면 늘릴 곳이 없음
  const g = { ...grades };
  if (mod.legend && g.legend > 0) { const lg = Math.min(1, g.legend * mod.legend); g.normal = Math.max(0, g.normal - (lg - g.legend)); g.legend = lg; }
  if (mod.rare && g.rare > 0) { const take = Math.min(g.normal, g.rare * (mod.rare - 1)); g.rare += take; g.normal -= take; }
  return g;
}
export function lureSt(c) {   // 예전 { bait: { id, left } } → 새 형식으로 (뜯은 횟수는 open에)
  const L = c?.life; if (!L) return { open: {} }; const st = L.lure && typeof L.lure === 'object' && !Array.isArray(L.lure) ? L.lure : (L.lure = {}); if (!st.open || typeof st.open !== 'object') st.open = {};
  for (const k of Object.keys(LURE_KINDS)) { const v = st[k]; if (v && typeof v === 'object') { if (LURES[v.id] && v.left > 0) st.open[v.id] = (st.open[v.id] || 0) + Math.floor(v.left); st[k] = LURES[v.id]?.k === k ? v.id : ''; } else if (typeof v !== 'string') st[k] = ''; }
  if (st.v !== 2) { const M = L.mat && typeof L.mat === 'object' ? L.mat : (L.mat = {});   // 2026-12-03 예전 묶음(1개 = pack번) → 낱개, 뜯은 남은 횟수도 낱개로
    for (const id of Object.keys(LURES)) { const m = Math.max(0, Math.floor(M[id] || 0)), o = Math.max(0, Math.floor(st.open[id] || 0)); if (m || o) M[id] = m * LURES[id].pack + o; delete st.open[id]; }
    st.v = 2; }
  return st;
}
export const lureLeft = (c, id) => { const L = LURES[id]; if (!L) return 0; const st = lureSt(c); return Math.max(0, Math.floor(st.open[id] || 0)) + Math.max(0, Math.floor(c?.life?.mat?.[id] || 0)) * L.uses; };
export const lureOn = (c, k) => { if (!c?.life) return null; const id = lureSt(c)[k]; if (!id || LURES[id]?.k !== k) return null; const left = lureLeft(c, id); return left > 0 ? { id, left } : null; };
const lureTier = (c, k) => Math.max(0, Math.min(9, gearCap(c?.lv), Math.floor((k === 'bait' ? c?.life?.fish?.bait : c?.life?.farm?.fert) || 0)));   // 2026-11-30 본 서버 레벨 제한 반영
const gradesSame = (a, b) => FG_KEYS.every(g => Math.abs((a[g] || 0) - (b[g] || 0)) < 1e-12);
// 이번 한 번에 쓸 값: { t: 쓸 단계, mod, use: 효과가 있어서 횟수를 쓰는지 }. extra = 물고기 그림자 같은 덤 단계 (합쳐서 9까지)
const dexLg = (c, k) => { const ev = +c?.gfx?.[k] || 0; return (1 + (dexFx(c)[k] || 0) / 100) * (1 + ev / 100) * (1 + ((buffFx(c)[k] || 0) - ev) / 100) * (1 + (foodFx(c)[k] || 0) / 100) * (1 + (petFx(c)[k] || 0) / 100) * (c?.gfx?.xm ? XMAS.legend : 1); };   /* 2026-12-13 펫 능력 전설 물고기 · 작물 확률 */   /* 2026-12-09 사용자: 해산물 요리 = 전설 물고기 · 작물 확률 +10% (FOOD_LIST의 food_seafood fx legend) */   // 2026-12-01 도감 다 채우면 전설 확률 ×1.2 (미끼 · 비료 없이도) · 2026-12-08 사용자: 분수 버프 · 황금기 ×1.5 · 마을 사건(황금 물때 · 풍년 잔치) ×1.2를 곱함
const withLg = (mod, g) => (g > 1 ? { ...(mod || {}), legend: (mod?.legend || 1) * g } : mod);
export function lureFish(c, rod, sea, extra = 0) {
  const g = dexLg(c, 'fishLg'), b = lureTier(c, 'bait'), s = lureOn(c, 'bait'), L = s && LURES[s.id]; if (!L) return { t: b, mod: withLg(null, g), use: false };
  const t = L.up ? Math.min(9, b + L.up) : b, mod = L.rare || L.legend ? { ...(L.rare && { rare: L.rare }), ...(L.legend && { legend: L.legend }) } : null;
  const use = !gradesSame(fishPool(rod, Math.min(9, b + extra), sea).grades, fishPool(rod, Math.min(9, t + extra), sea, mod).grades);
  return use ? { t, mod: withLg(mod, g), use } : { t: b, mod: withLg(null, g), use: false };
}
export function lureCrop(c, hoe) {   // seed = 켜 둔 씨앗 id (mod.kind = 그 종류만, cropPool)
  const r = lureCrop0(c, hoe), s = lureOn(c, 'seed'); return s ? { ...r, mod: { ...(r.mod || {}), kind: LURES[s.id].kind }, seed: s.id } : r;
}
function lureCrop0(c, hoe) {
  const g = dexLg(c, 'farmLg'), f = lureTier(c, 'fert'), s = lureOn(c, 'fert'), L = s && LURES[s.id]; if (!L) return { t: f, mod: withLg(null, g), use: false };
  const t = L.up ? Math.min(9, f + L.up) : f, mod = L.rare || L.legend ? { ...(L.rare && { rare: L.rare }), ...(L.legend && { legend: L.legend }) } : null;
  const use = !gradesSame(cropPool(hoe, f).grades, cropPool(hoe, t, mod).grades);
  return use ? { t, mod: withLg(mod, g), use } : { t: f, mod: withLg(null, g), use: false };
}
// 횟수 쓰기: 쓴 수를 돌려줌, 다 써도 켜 둔 것은 그대로. cnt.lu_<id> = 쓴 횟수 기록
export function lureSpend(c, k, n = 1) {
  const s = lureOn(c, k); if (!s || !(n > 0)) return 0; const id = s.id, L = LURES[id], st = lureSt(c), M = c.life.mat ||= {}; let u = Math.min(Math.floor(n), s.left);
  const fromOpen = Math.min(u, Math.floor(st.open[id] || 0)); st.open[id] = Math.floor(st.open[id] || 0) - fromOpen; let rest = u - fromOpen;
  if (rest > 0) { const packs = Math.ceil(rest / L.uses); M[id] = Math.floor(M[id] || 0) - packs; st.open[id] += packs * L.uses - rest; }
  if (!(st.open[id] > 0)) delete st.open[id];
  // 2026-12-24 사용자: 다 써도 켜 둔 그대로 → 다시 채우면 바로 씀 (예전 12-03: 다 쓰면 저절로 꺼짐)
  c._lu = { ...(c._lu || {}), [k]: id };   // 응답에 쓴 것 알려 줄 때 (저장 안 함)
  const C = c.life.cnt || (c.life.cnt = {}); C['lu_' + id] = (C['lu_' + id] || 0) + u; return u;
}
// 켜기 확인 (2026-11-30 체크박스): 가진 것(뜯은 것 포함)이 있어야 · 효과가 아예 없는 기본형(이미 최고 단계)은 거절. 같은 종류의 다른 것은 저절로 꺼짐
export function lureUseCheck(c, id, on = true) {
  const L = LURES[id]; if (!L) return '없는 아이템이에요'; if (!on) return '';
  if (lureLeft(c, id) < 1) return `${L.n}이(가) 없어요`;
  if (L.up && lureTier(c, L.k) >= 9) return `${LURE_KINDS[L.k]}가 이미 최고 단계(Lv10)라 효과가 없어요. 반짝 특수 ${LURE_KINDS[L.k]}를 써 보세요`;
  return '';
}
export function lureActivate(c, id, on = true) { const L = LURES[id], st = lureSt(c); if (on) st[L.k] = id; else if (st[L.k] === id) st[L.k] = ''; return lureOn(c, L.k); }
// 물고기 하나 = { id, sea, grade, i(아이콘), n(이름), min, max(cm), p(등장 가중치), base(기본 판매가), rod(최소 낚싯대 Lv), ms(크기 재는 곳), img(그림 있음) }
export const FISH_LIST = FISH_TABLE.map(([id, w, grade, i, n, min, max, p, base, rod, ms, img]) => ({ id, sea: w === 'sea', grade, i, n, min, max, p, base, rod, ms, img: !!img }));
export const FISH_BY = Object.fromEntries(FISH_LIST.map(f => [f.id, f]));
const byWater = sea => Object.fromEntries(FG_KEYS.map(g => [g, FISH_LIST.filter(f => f.sea === sea && f.grade === g)]));
export const FISH_RIVER = byWater(false), FISH_SEA = byWater(true);
export const fishByName = (n, g) => FISH_LIST.find(f => f.n === n && (!g || f.grade === g));
export const FISH_PRICE_MAX = 5e7, FISH_LEGEND_MIN = 5e4, FISH_BAG = 300;   // 2026-11-29 사용자: 가장 비싼 물고기 5천만 (전설 기본가 ×10)
// ───── 2026-11-29 생활 수입 개편 (사용자: 두르미 · 뿔베리 기준 1시간 낚시 + 농사를 같이 하면 1시간 사냥 골드의 70% (하나만이면 약 35%), 알바 최고 레벨 1시간 약 3천만 (알바왕 세트 포함)) ─────
// 장비 단계(낚싯대·미끼 / 호미·비료 둘의 평균, 0~9)마다 일반·희귀 값 배율. 전설은 표의 기본가를 10배로 올림(배율 안 받음)
// 단계마다 목표 1시간 수입(낚시 · 농사 각각, 보너스 포함 어림): 0.75만 · 1.5만 · 3만 · 5만 · 10만 · 25만 · 65만 · 150만 · 450만 · 1,700만 (둘을 합치면 그 단계 레벨 제한의 사냥 골드 약 70%). 1보다 작으면 1
export const FISH_TV = [1.7, 1.9, 2.6, 2.7, 3.6, 4.8, 7.4, 14.5, 52, 166], CROP_TV = [2.7, 2.7, 3.7, 3.7, 4.8, 6.6, 9.8, 14.4, 50, 131.8];   /* 2026-11-30 지시서 32 (P2): 9단계 38.5 → 52 · 37.2 → 50 (9단계가 그 레벨 사냥 대비 8 · 10단계보다 낮던 구멍) */   // 2026-11-29 생활 수입 시험(최고 조건 · 30분) 뒤 사용자: 작물 + 낚시 같이 = 사냥의 80% (예전 47% → 모든 단계 수입 ×1.7)   // 단계가 올라도 배율이 줄지 않게 (전설이 비싸서 중간 단계는 전설 몫이 큼)
// 장비 단계별 캐릭터 레벨 제한 (낚싯대 · 미끼 · 호미 · 비료 모두 같음, 단계 1~10). 레벨보다 높은 장비를 가졌으면 그 레벨이 쓸 수 있는 단계까지만 효과
export const GEAR_LV = [1, 10, 20, 30, 50, 70, 90, 110, 140, 165];
export const gearCap = lv => { let t = 0; for (let i = 0; i < GEAR_LV.length; i++) if ((lv || 1) >= GEAR_LV[i]) t = i; return t; };
export const fishGear = c => { const F = c?.life?.fish || {}, m = gearCap(c?.lv); return { rod: Math.min(F.rod || 0, m), bait: Math.min(F.bait || 0, m), cap: m }; };
export const farmGear = c => { const F = c?.life?.farm || {}, m = gearCap(c?.lv); return { hoe: Math.min(F.hoe || 0, m), fert: Math.min(F.fert || 0, m), cap: m }; };
export const gTier = (a, b) => Math.floor((Math.max(0, Math.min(9, a | 0)) + Math.max(0, Math.min(9, b | 0))) / 2);   // 2026-11-28 사용자: 50 → 300
// 2026-11-29 사용자: 이미 가진 물고기 · 작물(가방 · 창고 · 심어 둔 밭)도 새 값으로 한 번 바꿔 줌 (life.pv = 1). 낚을 때 붙은 보너스 배율(예전 값 ÷ 예전 기본 값)은 그대로 두고, 배율은 지금 장비 단계(레벨 제한 반영)
const OLD_LEG = { f26: 5000, f27: 12500, f28: 37500, f29: 75000, f30: 175000, f31: 500000, f32: 2500000, f64: 10000, f65: 50000, f66: 250000, f67: 750000, f68: 2500000, f69: 5000000, c35: 5000, c36: 25000, c37: 75000, c38: 250000, c39: 1000000, c40: 5000000 };   // 2026-11-29 전에 쓰던 전설 기본가
const oldFishP = f => (len) => { const r = (len - f.min) / (f.max - f.min || 1), b = f.grade === 'legend' ? OLD_LEG[f.id] ?? f.base / 10 : f.base; return Math.min(5e6, Math.max(f.grade === 'legend' ? 5e3 : 1, Math.round(b * (.5 + r)))); };
const oldCropP = x => (g) => { const r = (g - x.min) / (x.max - x.min || 1), b = x.grade === 'legend' ? OLD_LEG[x.id] ?? x.base / 10 : x.base; return Math.min(5e6, Math.max(2, Math.round(b * (.5 + r)))); };
export function repriceLife(c) {
  const L = c?.life; if (!L || L.pv === 1) return 0; L.pv = 1;
  const fg = fishGear(c), cg = farmGear(c), ftv = FISH_TV[gTier(fg.rod, fg.bait)], ctv = CROP_TV[gTier(cg.hoe, cg.fert)]; let n = 0, plus = 0;
  const go = (arr, by, oldP, newP, size) => { if (!Array.isArray(arr)) return; for (const it of arr) { const d = it && by[it.id]; if (!d || !(it.p > 0)) continue;
    const o = oldP(d)(it[size]), k = o > 0 ? Math.max(.5, Math.min(6, it.p / o)) : 1, np = newP(d, it[size], k); if (np > it.p) { plus += np - it.p; it.p = np; n++; } } };
  const fP = (f, len, k) => Math.min(FISH_PRICE_MAX, Math.round(fishPrice(f, len, ftv) * k)), cP = (x, g, k) => Math.min(FARM.priceMax, Math.round(cropPrice(x, g, ctv) * k));
  go(L.fbag, FISH_BY, oldFishP, fP, 'len'); go(L.fstore, FISH_BY, oldFishP, fP, 'len');
  go(L.farm?.bag, CROP_BY, oldCropP, cP, 'g'); go(L.farm?.store, CROP_BY, oldCropP, cP, 'g'); go(L.farm?.plots, CROP_BY, oldCropP, cP, 'g');
  return n ? { n, plus } : 0;
}
// 2026-11-22 창고 (낚시점 · 텃밭 창고): 가방과 따로 보관. 창고에 넣은 것은 팔기·자동 판매에 안 나옴 (life.fstore, life.farm.store)
export const FISH_STORE = 100, CROP_STORE = 300;
// 낚싯대 10단계: [이름, 가장 큰 크기 cm, 낚을 확률, 그 단계로 올리는 값(골드), 필요한 낚시 횟수]
export const RODS = [['낡은 낚싯대', 30, .6, 0, 0], ['대나무 낚싯대', 60, .65, 300, 20], ['튼튼한 낚싯대', 120, .7, 1000, 70], ['강철 낚싯대', 250, .75, 4000, 180], ['강화 낚싯대', 500, .8, 15000, 400],
  ['합금 낚싯대', 1000, .85, 25000, 700], ['티타늄 낚싯대', 2000, .9, 70000, 1200], ['장인의 낚싯대', 5000, .93, 200000, 2000], ['전설의 낚싯대', 15000, .96, 900000, 3500], ['신화의 낚싯대', 30000, .99, 3000000, 6000]];
// 미끼 10단계: [이름, 일반, 희귀, 전설 확률(합 1), 그 단계로 올리는 값(골드), 필요한 낚시 횟수]
export const BAITS = [['평범한 미끼', 1, 0, 0, 0, 0], ['향기로운 미끼', .98, .02, 0, 200, 15], ['신선한 미끼', .96, .04, 0, 800, 50], ['특제 미끼', .94, .06, 0, 3000, 140], ['고급 미끼', .92, .08, 0, 12000, 300],
  ['황금 미끼', .9055 + .0005 * 2 / 3, .094, .0005 / 3, 20000, 550], ['마력 미끼', .8965 + .0015 * 2 / 3, .102, .0015 / 3, 50000, 950], ['신비한 미끼', .8905 + .0025 * 2 / 3, .107, .0025 / 3, 150000, 1600], ['전설의 미끼', .887 + .004 * 2 / 3, .109, .004 / 3, 600000, 2800], ['신화의 미끼', .885 + .005 * 2 / 3, .11, .005 / 3, 2000000, 5000]];   // 2026-11-20 전설 확률 절반 (최대 0.5%, 사용자 요청. 엑셀은 1%) → 2026-11-28 또 3분의 1 (최대 약 0.17%, 줄어든 만큼 일반)
// 2026-11-27 사용자: 낚싯대 · 미끼 · 호미 · 비료 값 다시 (단계마다 약 3.7배) + 생활 레벨 조건 (낚싯대 · 미끼 = 낚시 Lv, 호미 · 비료 = 농사 Lv). 낚시 · 수확 횟수 조건은 그대로
//   GEAR_LLV[단계] = 그 단계(화면 Lv = 단계+1)로 올릴 때 필요한 생활 레벨. 값은 표의 '값' 칸을 덮어씀
export const GEAR_LLV = [0, 5, 10, 20, 30, 40, 50, 60, 75, 90];
export const GEAR_GOLD = { rod: [0, 20000, 70000, 250000, 900000, 3500000, 13000000, 50000000, 180000000, 500000000], bait: [0, 12000, 40000, 150000, 550000, 2000000, 8000000, 30000000, 110000000, 300000000] };
GEAR_GOLD.hoe = GEAR_GOLD.rod; GEAR_GOLD.fert = GEAR_GOLD.bait;
RODS.forEach((r, i) => { r[3] = GEAR_GOLD.rod[i]; }); BAITS.forEach((r, i) => { r[4] = GEAR_GOLD.bait[i]; });
export const gearLvNeed = l => GEAR_LLV[l + 1] ?? 0;   // 지금 단계 l에서 다음으로 올릴 때 필요한 생활 레벨
// 낚시점 (저장: life.fish.rod / bait = 0~9, 화면에는 Lv 1~10). cost[l] = 지금(l)에서 다음 단계로 올리는 값
export const FISH_SHOP = {
  rod: { n: '낚싯대', i: '🎣', names: RODS.map(r => r[0]), cost: RODS.slice(1).map(r => r[3]), need: RODS.slice(1).map(r => r[4]), d: '낚을 확률 ↑ · 더 큰 물고기 · 전설 확률 ↑ (Lv.1 0.02% → Lv.10 0.2%)' },
  bait: { n: '미끼', i: '🪱', names: BAITS.map(b => b[0]), cost: BAITS.slice(1).map(b => b[4]), need: BAITS.slice(1).map(b => b[5]), d: '희귀 물고기를 만날 확률 ↑' },
};
export const FISHING = { cooldown: 3e3, waitMin: 4800, waitMax: 10800, dayFull: 400 };   // 2026-11-25 사용자: 기본(1레벨) 시간 +20% (나중에 줄일 때 티가 나게)   // 2026-11-20 입질 +1초 · 쿨타임 +1초
// 낚시 횟수 (던져서 당긴 횟수, 놓친 것도 셈) = cnt.cast. 예전 계정은 낚은 수(cnt.fish)부터 시작
export const fishCasts = cnt => cnt?.cast ?? cnt?.fish ?? 0;   // wait: 던지고 입질까지(ms), fishWait로 무작위. dayFull: 하루에 이만큼 넘게 낚으면 값 절반
// 낚을 확률: 낚싯대 단계 확률 + 칭호·스킨·마을 효과(fishZ, %p). 최대 99%
export const fishHit = (rod = 0, fx = {}) => Math.min(1, RODS[Math.max(0, Math.min(9, rod))][2] + (fx.fishZ || 0) / 100);
// 입질까지 기다리는 시간: 3~8초 사이 무작위. 가끔(15%) 금방 물거나 오래 걸려서 매번 다르게 느껴지게
export const fishWait = () => { const r = Math.random(), lo = FISHING.waitMin, hi = FISHING.waitMax;
  return Math.round(r < .08 ? lo * (.6 + Math.random() * .4) : r < .15 ? hi * (1 + Math.random() * .3) : lo + Math.random() * (hi - lo)); };
// 이 장비로 나올 수 있는 물고기 (규칙 7-3): 최소 크기 ≤ 낚싯대 최대 크기, 낚싯대 Lv ≥ 최소 Lv, 미끼의 그 등급 확률 > 0
// 등급 확률은 후보가 있는 등급끼리 다시 100%로, 등급 안에서는 엑셀 가중치로
// 2026-11-25 7단계: mod = 특수 미끼 효과 { rare: 희귀 배율 } (반짝 특수 미끼). 전설 확률은 그대로 두고 희귀만 늘리고 일반에서 뺌 (lureRare)
export const ROD_LEGEND = .0002, ROD_LEGEND_LV = 6;   // 2026-12-09 낚싯대 Lv마다 전설 0.02%p (Lv.10 = 0.2%)
export function fishPool(rod = 0, bait = 0, sea = false, mod = null) {
  const R = RODS[Math.max(0, Math.min(9, rod))], B = BAITS[Math.max(0, Math.min(9, bait))], lg = ROD_LEGEND * (Math.max(0, Math.min(9, rod)) + 1), gp = { normal: Math.max(0, B[1] + B[3] - lg), rare: B[2], legend: lg };   // 2026-12-09 사용자: 전설은 낚싯대 Lv.1부터 (Lv.10 = 0.2%, 미끼와 상관없이)
  const lists = {}, gw = {};
  for (const g of FG_KEYS) {
    const l = gp[g] > 0 ? (sea === 'both' ? [...FISH_RIVER[g], ...FISH_SEA[g]] : (sea ? FISH_SEA : FISH_RIVER)[g]).filter(   /* 2026-12-07 강과 바다가 만나는 곳: 강 · 바다 물고기 모두 */ f => g === 'legend' ? f.rod <= Math.max(rod + 1, ROD_LEGEND_LV) : f.min <= R[1] && rod + 1 >= f.rod) : [];   /* 전설: 낮은 낚싯대는 Lv.6 전설까지, 크기 제한 없음 */
    if (l.length) { lists[g] = l; gw[g] = gp[g]; }
  }
  const sum = Object.values(gw).reduce((a, b) => a + b, 0) || 1;
  return { lists, grades: lureRare(Object.fromEntries(Object.entries(gw).map(([g, p]) => [g, p / sum])), mod), maxLen: R[1] };
}
// 등급별 확률(%) — 화면 표시용
export const fishOdds = (rod = 0, bait = 0, sea = false) => Object.fromEntries(FG_KEYS.map(g => [g, (fishPool(rod, bait, sea).grades[g] || 0) * 100]));
// 물고기 한 마리 값: 기본가 × (0.5 + 크기 비율) (분모는 원래 크기 범위), 전설은 최소 1만, 모두 최대 1천만
export const fishPrice = (f, len, tm = 1) => { const r = (len - f.min) / (f.max - f.min || 1); return Math.min(FISH_PRICE_MAX, Math.max(f.grade === 'legend' ? FISH_LEGEND_MIN : 1, Math.round(f.base * (.5 + r) * (f.grade === 'legend' ? 1 : tm)))); };   // tm = 장비 단계 배율 (FISH_TV, 2026-11-29)
// 물고기 하나 정하기 (낚은 것으로 정해진 뒤): 등급 → 어종 → 크기(균등)
export function rollFish(rod = 0, bait = 0, sea = false, mod = null, tv) {   // mod: 특수 미끼 (생활) · tv: 값 배율 단계를 따로 줄 때 (그림자 낚시 · 특수 미끼는 내 장비 단계 배율)
  const P = fishPool(rod, bait, sea, mod);
  let r = Math.random(), grade = 'normal';
  for (const [g, p] of Object.entries(P.grades)) { grade = g; if (r < p) break; r -= p; }
  const l = P.lists[grade], tot = l.reduce((a, f) => a + f.p, 0); let q = Math.random() * tot, f = l[l.length - 1];
  for (const x of l) { if (q < x.p) { f = x; break; } q -= x.p; }
  const hi = Math.max(f.min, Math.min(f.max, P.maxLen)), len = Math.round((f.min + Math.random() * (hi - f.min)) * 10) / 10;
  return { id: f.id, i: f.i, n: f.n, grade, len, price: fishPrice(f, len, FISH_TV[tv ?? gTier(rod, bait)]), sea: sea === 'both' ? FISH_SEA[grade].includes(f) : sea };
}
// 대어: 그 물고기 원래 크기 범위의 위쪽 30%
export const isBigFish = f => { const d = FISH_BY[f.id] || fishByName(f.n); return !!d && f.len >= d.min + (d.max - d.min) * .7; };
// 예전 낚시 코인(🐚): 2026-11-20 낚시점이 골드로 바뀌어서 쓸 곳이 없음 → 서버가 1개 = 100골드로 바꿔 줌 (다른 곳에서 받는 코인도)
export const FISH_COIN_GOLD = 100;

// ───────── 카페 알바 ─────────
// 2026-11-20 카페 알바 레벨: 캐릭터 레벨이 아니라 알바 경험치로 오르는 '알바 레벨'(1~30)에 따라 알바비·팁이 늘어남. 저장 life.cafe = { lv, xp }
// 알바 한 번(1분) = 경험치 15 + 손님 1명당 3 (평균 약 30). 다음 레벨까지 30 + 레벨×20 → 30레벨까지 약 300번
export const CAFE = { max: 30, need: l => 30 + l * 20, xp: guests => 15 + guests * 3 };
// 2026-11-29 알바 레벨도 캐릭터 레벨 제한: 장비와 같은 표로 쓸 수 있는 알바 레벨 = 3 × (단계 + 1) (Lv.165부터 30). 높은 알바 레벨을 가졌어도 그만큼만
// 2026-11-30 지시서 33: 알바 레벨 28 · 29 · 30은 캐릭터 Lv.170 · 175 · 180부터 (예전엔 Lv.165에 27 → 30이 한꺼번에 열려 Lv.165~179 알바가 사냥보다 많이 벌었음). 27 이하는 그대로. 쌓인 알바 레벨 · 경험치(life.cafe)는 지우지 않음 — 캐릭터 레벨이 오르면 바로 그 레벨로
export const CAFE_HI = [[170, 28], [175, 29], [180, 30]];
export const cafeCap = lv => { let m = Math.min(CAFE.max, 3 * (gearCap(lv) + 1)); if (m > 27) { m = 27; for (const [L, v] of CAFE_HI) if ((lv || 1) >= L) m = v; } return m; };
export const cafeLv = c => Math.min(CAFE.max, cafeCap(c?.lv), Math.max(1, c?.life?.cafe?.lv || 1));
export const cafeLvRaw = c => Math.min(CAFE.max, Math.max(1, c?.life?.cafe?.lv || 1));
// 알바비 · 팁 배율 (알바 레벨 3 · 6 · … · 30에서 그 단계 목표 수입, 사이는 고르게. 지금보다 깎이지는 않음). 알바 레벨 30 = 1시간 약 1,875만 · 알바왕 세트 6부위(+60%)면 약 3천만
const CAFE_TV_K = [0.5, 0.7, 1.1, 1.5, 2.6, 5.7, 13.1, 27, 73.4, 223.8].map(v => v / 1.6);   // 알바왕 세트(+60%)까지 모으면 1시간 약 3천만
export const cafeTV = cl => { const x = Math.max(3, Math.min(30, cl)) / 3 - 1, i = Math.min(8, Math.floor(x)), a = CAFE_TV_K[i], b = CAFE_TV_K[i + 1]; return Math.max(1, a * Math.pow(b / a, x - i)); };
export function cafeGain(c, xp) {   // 경험치를 더하고 오른 레벨 수를 돌려줌
  const C = c.life.cafe ||= { lv: 1, xp: 0 }; C.lv = Math.max(1, C.lv || 1); C.xp = (C.xp || 0) + xp; let up = 0;
  while (C.lv < CAFE.max && C.xp >= CAFE.need(C.lv)) { C.xp -= CAFE.need(C.lv); C.lv++; up++; }
  if (C.lv >= CAFE.max) C.xp = 0;
  return up;
}
export const JOB = { sec: 60, pay: cl => Math.round((200 + cl * 32) * cafeTV(cl)) };   // 2026-11-29 × cafeTV   // 2026-11-22 2배 (사용자 요청): 1 = 232 · 10 = 520 · 30 = 1,160 (2026-11-21 100 + 16×레벨)
// (예전)    // 카페 알바 1분: 알바 레벨 1 = 94 · 10 = 220 · 30 = 500 (예전 60 + 캐릭터 레벨×7)
// 카페 손님 (2026-11-17): 알바 중 가끔 마을 주민이 와서 커피를 사 감 → 팁. 알바 시작 시각(jobAt)으로 정해져서 화면·서버 같은 계산
// 1분을 7토막(5초부터 7초씩)으로 나눠 토막마다 chance 확률로 손님 1명 (평균 약 5명). 팁 = tip(레벨) × 0.8~1.4, vip 확률로 VIP 손님(팁 ×5)
// 밸런스: 30레벨 1분에 알바비 270 + 팁 약 250 (사냥 방치 시간당 약 2.8만 ≈ 1분 470)
export const JOB_GUEST = { slots: [[5, 11], [12, 18], [19, 25], [26, 32], [33, 39], [40, 46], [47, 53]], chance: .75, tip: cl => (20 + cl * 5.2) * cafeTV(cl),   /* 2026-11-22 2배 (사용자 요청), 2026-11-21 10 + 2.6×레벨 */ vip: .06, vipMul: 5,
  menu: ['아메리카노', '카페라테', '바닐라 라테', '카푸치노', '핫초코', '딸기 스무디', '녹차 라테', '아이스티', '돌체 라테', '캐러멜 마키아토', '레몬에이드', '흑당 밀크티', '에스프레소', '김치 라테(?)', '고구마 라테', '자몽 허니 블랙티'] };
export function jobGuests(jobAt, lv) {
  const r = seeded('job' + jobAt), out = [];
  for (const [a, b] of JOB_GUEST.slots) {
    const hit = r() < JOB_GUEST.chance, t = (a + r() * (b - a)) * 1000, npc = Math.floor(r() * 5), menu = JOB_GUEST.menu[Math.floor(r() * JOB_GUEST.menu.length)], k = .8 + r() * .6, vip = r() < JOB_GUEST.vip;
    if (hit) out.push({ t: Math.round(t), slot: out.length, npc, menu, vip, tip: Math.round(JOB_GUEST.tip(lv) * k * (vip ? JOB_GUEST.vipMul : 1)) });
  }
  return out;
}
// upTo: 이 시각까지 온 손님 팁만 (알바를 그만둘 때). 생략하면 전부
export const cafeMul = fx => 1 + (fx?.cafeP || 0) / 100;   // 2026-11-22 카페 알바비·팁 효과 (알바왕 세트 부위마다 +10%)
export const jobTips = (jobAt, lv, upTo = Infinity) => jobGuests(jobAt, lv).filter(g => jobAt + g.t <= upTo).reduce((n, g) => n + g.tip, 0);

// ═════════════════════ 4단계: 생활 (텃밭 · 채집 · 알바 고용 · 집 · 칭호 · 분수) ═════════════════════
const HOUR = 3600e3, MIN = 60e3;
// 캐릭터의 생활 정보 (DB characters.life 한 칸에 JSON으로)
export const newLife = () => ({ coins: { fish: 0, farm: 0 }, res: { wood: 0, stone: 0 }, fish: { rod: 0, bait: 0, pack: 0 },
  farm: newFarm(), cnt: {}, titles: ['new'], badge: 'leaf', buff: null, wishAt: 0,   // 2026-11-20 처음부터 새내기 뱃지를 달고 시작 (뱃지를 직접 뺀 사람은 '' 그대로)
  sk: {}, skg: 0, nodes: {}, gatherAt: 0, lure: { bait: '', fert: '', open: {}, v: 2 }, work: { lumber: { n: 0, at: 0, acc: 0 }, quarry: { n: 0, at: 0, acc: 0 } } });
export function fixLife(l) {
  const d = newLife(); if (!l || typeof l !== 'object') return d;
  gmCritFix(l);   // 2026-12-14 치명타 확률 미식 스펙 · 전설 요리 옵션 → 치명타 피해
  lureSt({ life: l });   // 2026-12-03 특수 미끼 · 비료 낱개로 옮기기 (기본값을 채우기 전에: 새 기본값은 이미 v 2)
  for (const k of Object.keys(d)) if (l[k] === undefined || l[k] === null && k !== 'buff') l[k] = d[k];
  for (const k of ['coins', 'res', 'fish']) l[k] = { ...d[k], ...l[k] };
  if (l.ldb && typeof l.ldb === 'object' && !Array.isArray(l.ldb)) {   // 2026-11-30 전설 요리 v2: 예전 가진 전설 요리(이름 있는 13개, { id: 개수 })를 새 형식(옵션 있는 요리)으로 한 번 옮김 (옵션은 중간 점수로 굴림). 예전 레시피 기록 ldr도 조합 키로
    const by = Object.fromEntries(Object.entries(LD_NAMED).map(([k, v]) => [v.img, k])), A = Array.isArray(l.ldi) ? l.ldi : (l.ldi = []);
    for (const [id, n] of Object.entries(l.ldb)) if (by[id]) for (let i = 0; i < Math.min(50, Math.floor(n) || 0); i++) A.push({ k: l.ldk = (l.ldk || 0) + 1, d: by[id], o: ldRoll(.5), s: .5, at: Date.now() });
    const R = {}; for (const [id, v] of Object.entries(l.ldr || {})) R[by[id] || id] = v; l.ldr = R; delete l.ldb;
  }
  if (l.acc && typeof l.acc === 'object') for (const k of Object.keys(l.acc)) if (Array.isArray(l.acc[k])) { (l.jw ||= {})[k] = l.acc[k]; delete l.acc[k]; }   // 2026-11-27 생활 장신구 장착 칸은 life.jw (life.acc = 본 서버 안경 · 수염 악세사리). 예전 생활 테스트 데이터 옮김
  if (!l.farm || l.farm.v !== 2) l.farm = newFarm();   // 2026-11-20 예전 텃밭(물 주기·씨앗 품종)은 새 텃밭으로
  if (!Array.isArray(l.farm.plots) || l.farm.plots.length !== 9) l.farm.plots = Array.from({ length: 9 }, (_, i) => l.farm.plots?.[i] || null);
  if (!Array.isArray(l.farm.bag)) l.farm.bag = [];
  l.work = { lumber: { ...d.work.lumber, ...l.work?.lumber }, quarry: { ...d.work.quarry, ...l.work?.quarry } };
  if (!Array.isArray(l.titles)) l.titles = ['new']; if (!l.titles.includes('new')) l.titles.unshift('new');
  return l;
}
export const cntAdd = (c, k, n = 1) => { const t = c.life.cnt; t[k] = (t[k] || 0) + n; };

// ───────── 🌱 텃밭 (2026-11-20 전면 개편, 원본: 내 디자인/작물/텃밭게임_최종개발규칙.txt · 밸런스.xlsx) ─────────
// 수수께끼 씨앗 하나(무료·무한). 심는 순간 장비(호미·비료)로 작물·무게·값·자라는 시간을 정해 둠 → 다 자라면 수확해서 작물 가방으로 → 따로 팔기
// 작물 40종 (일반 24 · 희귀 10 · 전설 6). 표는 game-crop.js (crop-art.py가 엑셀에서 만듦)
export const CROP_LIST = CROP_TABLE.map(([id, grade, i, n, min, max, base, hoe, w, img]) => ({ id, grade, i, n, min, max, base, hoe, w, img: !!img }));
export const CROP_BY = Object.fromEntries(CROP_LIST.map(x => [x.id, x]));
// 호미 [이름, 최대 무게 g, 밭 칸 수, 자라는 시간 줄임, 값, 필요 누적 수확] · 비료 [이름, 일반 %, 희귀 %, 전설 %, 값, 필요 누적 수확] (둘 다 10단계, 저장은 0~9)
export const HOES = HOE_TABLE, FERTS = FERT_TABLE;
HOES.forEach((r, i) => { r[4] = GEAR_GOLD.hoe[i]; }); FERTS.forEach((r, i) => { r[4] = GEAR_GOLD.fert[i]; });   // 2026-11-27 값 다시 (위 GEAR_GOLD)
// 2026-12-16 사용자: 낚시처럼 전설 작물은 호미 Lv.1부터 (Lv마다 1/30 %p, Lv.10 = 0.333% = 예전 최고 비료와 같음). 비료는 희귀만 → 예전 비료 전설 몫은 일반으로
export const HOE_LEGEND = 1 / 30, HOE_LEGEND_LV = 6;   // % 단위 (FERTS와 같이). 낮은 호미는 호미 Lv.6 전설까지, 무게 제한 없음
export const hoeLegend = hoe => HOE_LEGEND * (lv9(hoe) + 1);
FERTS.forEach(r => { r[1] += r[3]; r[3] = 0; });
export const FARM = { growMin: 360, growMax: 360,   /* 2026-12-02 사용자: 낚시 대비 너무 빨라 2배 (180 → 360초) */ maxPlots: 9, priceMin: 2, priceMax: 5e7,   /* 2026-11-29 5천만 */ bag: 300, big: .7 };   // 2026-11-28 사용자: 작물 가방 200 → 300
const lv9 = v => Math.max(0, Math.min(9, v | 0));
export const farmPlots = hoe => HOES[lv9(hoe)][2];
export const newFarm = () => ({ v: 2, hoe: 0, fert: 0, plots: Array(9).fill(null), bag: [] });
// 이 장비로 나올 수 있는 작물 (규칙 6): 호미 Lv ≥ 작물 최소 Lv, 호미 최대 무게 ≥ 작물 최소 무게, 비료의 그 등급 확률 > 0
// 일반·희귀는 등급 안에서 같은 확률, 전설은 엑셀 가중치. 후보 없는 등급의 확률은 남은 등급에 나눠 줌
export function cropPool(hoe = 0, fert = 0, mod = null) {   // mod: 특수 비료 효과 (fishPool과 같음)
  const H = HOES[lv9(hoe)], F = FERTS[lv9(fert)], lg = hoeLegend(hoe), gp = { normal: Math.max(0, F[1] - lg), rare: F[2], legend: lg }, lists = {}, gw = {};   // 2026-12-16 전설 = 호미
  for (const g of FG_KEYS) {
    const l = gp[g] > 0 ? CROP_LIST.filter(x => x.grade === g && (!mod?.kind || CROP_ING[x.id] === mod.kind) && (g === 'legend' ? x.hoe <= Math.max(lv9(hoe) + 1, HOE_LEGEND_LV) : lv9(hoe) + 1 >= x.hoe && x.min <= H[1])) : [];
    if (l.length) { lists[g] = l; gw[g] = gp[g]; }
  }
  const sum = Object.values(gw).reduce((a, b) => a + b, 0) || 1;
  return { lists, grades: lureRare(Object.fromEntries(Object.entries(gw).map(([g, q]) => [g, q / sum])), mod), maxG: H[1] };
}
export const cropOdds = (hoe = 0, fert = 0) => Object.fromEntries(FG_KEYS.map(g => [g, (cropPool(hoe, fert).grades[g] || 0) * 100]));
// 값 = 기본가 × (0.5 + 크기 비율) (분모는 작물 원래 무게 범위), 2 ~ 1천만
export const cropPrice = (x, g, tm = 1) => { const r = (g - x.min) / (x.max - x.min || 1); return Math.min(FARM.priceMax, Math.max(FARM.priceMin, Math.round(x.base * (.5 + r) * (x.grade === 'legend' ? 1 : tm)))); };   // tm = 장비 단계 배율 (CROP_TV, 2026-11-29)
// 무게: [최소, min(최대, 호미 최대)] 안에서 가운데가 가장 잘 나오는 삼각분포, g 정수
const triG = (lo, hi) => { if (hi <= lo) return lo; const u = Math.random(), c = (lo + hi) / 2; return Math.round(u < .5 ? lo + Math.sqrt(u * (hi - lo) * (c - lo)) : hi - Math.sqrt((1 - u) * (hi - lo) * (hi - c))); };
// 심을 때 한 번 정함: { id, g 무게, p 값, sec 자라는 시간(초) }. 후보가 하나도 없으면 null
export function rollCrop(hoe = 0, fert = 0, mod = null, tv) {   // tv: 값 배율 단계를 따로 (특수 비료는 내 장비 단계 배율)
  const P = cropPool(hoe, fert, mod); if (!Object.keys(P.lists).length) return null;
  let r = Math.random(), grade = Object.keys(P.grades)[0];
  for (const [g, q] of Object.entries(P.grades)) { grade = g; if (r < q) break; r -= q; }
  const l = P.lists[grade], wt = x => (grade === 'legend' ? x.w || 1 : 1), tot = l.reduce((a, x) => a + wt(x), 0); let q = Math.random() * tot, x = l[l.length - 1];
  for (const y of l) { if (q < wt(y)) { x = y; break; } q -= wt(y); }
  const g = triG(x.min, Math.min(x.max, P.maxG)), base = FARM.growMin + Math.floor(Math.random() * (FARM.growMax - FARM.growMin + 1));
  return { id: x.id, g, p: cropPrice(x, g, CROP_TV[tv ?? gTier(hoe, fert)]), sec: Math.max(1, Math.ceil(base * (1 - HOES[lv9(hoe)][3]))) };
}
// 큰 작물: 그 작물 원래 무게 범위의 위쪽 30%
export const isBigCrop = (id, g) => { const x = CROP_BY[id]; return !!x && g >= x.min + (x.max - x.min) * FARM.big; };
// 무게 글자: 1kg 넘으면 kg
export const cropW = g => (g >= 1000 ? `${(g / 1000).toLocaleString('ko-KR', { maximumFractionDigits: g >= 1e5 ? 0 : 2 })}kg` : `${g}g`);
// 칸 상태: null 빈칸 · { at 심은 시각, r 다 자라는 시각, id, g, p } (작물·값은 수확 전까지 화면에 안 보여 줌)
export const plotStage = (p, now) => !p ? 'empty' : now >= p.r ? 'ready' : (now - p.at) / Math.max(1, p.r - p.at) < .4 ? 'sprout' : 'grow';
// 예전 텃밭 코인(🌻): 2026-11-20 텃밭이 골드로 바뀌어서 쓸 곳이 없음 → 서버가 1개 = 100골드로 바꿔 줌
export const FARM_COIN_GOLD = 100;

// ───────── 채집 (마을의 나무 · 바위) · 알바 고용 ─────────
export const GATHER = { tree: { n: '나무', res: 'wood', amt: [2, 4], regrow: [1.5 * MIN, 3 * MIN], sec: 1.92 }, rock: { n: '바위', res: 'stone', amt: [1, 3], regrow: [2 * MIN, 4 * MIN], sec: 2.4 }, gap: 1200 };   // 2026-11-24 사용자: 다시 자라는 시간 절반 (나무 3~6분 → 1.5~3분, 바위 4~8분 → 2~4분)
export const RES = { wood: { n: '목재', i: '🪵' }, stone: { n: '석재', i: '🪨' } };
// rate: 알바 1명이 1시간에 모으는 양 · cap: 쌓이는 최대 시간 · hire(k): k번째 알바 비용
// 알바 고용 값 (2026-11-19 사용자 요청: 처음은 싸게, 뒤로 갈수록 크게): 골드 1,500 → 3,600 → 8,600 → 20,700 → 49,800 (2.4배씩), 목재·석재는 고용 번호의 제곱
// 2026-11-21 알바 5명 더 (최대 10명): 6번째부터는 '숙련 알바' — 골드 1.5배로 비싸지만 1명이 4배를 모아 옴 (WORK_PRO)
// 값 (골드): 1,500 · 3,600 · 8,600 · 20,700 · 49,800 → 숙련 179,200 · 430,000 · 1,032,000 · 2,476,700 · 5,944,100. 10명이면 1시간에 목재 75 · 석재 50 (5명일 때 15 · 10) — 2026-11-30 하향 뒤
export const WORK_PRO = { from: 6, mul: 4, gold: 1.5 };
const hireGold = k => Math.round(1500 * 2.4 ** (k - 1) * (k >= WORK_PRO.from ? WORK_PRO.gold : 1) / 100) * 100;
export const workOne = (kind, k) => WORK[kind].rate * (k >= WORK_PRO.from ? WORK_PRO.mul : 1);   // k번째 알바가 1시간에 모으는 양
export const workRate = (kind, n) => { let s = 0; for (let k = 1; k <= n; k++) s += workOne(kind, k); return s; };   // 알바 n명이 1시간에 모으는 양
export const WORK = {
  // 2026-12-03 사용자: 알바는 캐 오지 않고 내 목재 · 석재를 가공 (공방과 같은 비율 3 → 1: 벌목소 = 일반 판자, 채석장 = 벽돌), 속도 2배 (3 → 6, 2 → 4)
  lumber: { n: '벌목소', res: 'wood', out: 'plank', per: 3, rate: 6, cap: 10, max: 10, hire: k => ({ gold: hireGold(k), wood: 20 * k * k }) },
  quarry: { n: '채석장', res: 'stone', out: 'brick', per: 3, rate: 4, cap: 10, max: 10, hire: k => ({ gold: hireGold(k), stone: 15 * k * k }) },
};
// res = life.res (내 목재 · 석재). 가공해 둔 것(acc)은 지금 가진 재료로 만들 수 있는 만큼까지만 쌓임 (재료가 없으면 알바가 쉼) · 재료는 받을 때 빠짐
export function workSettle(w, kind, now, res) {
  const W = WORK[kind], r = workRate(kind, w.n), cap = r * W.cap, can = res ? Math.floor(Math.max(0, res[W.res] || 0) / W.per) : Infinity;
  if (w.n && w.at) w.acc = Math.min(cap, can, w.acc + r * xmWork(w.at, now) / HOUR); else w.acc = Math.min(w.acc || 0, can);
  w.at = now; return { have: Math.floor(w.acc), cap, can };
}

// ───────── 집 ─────────
export const HOUSE = { cost: { gold: 10000, wood: 60, stone: 40 }, move: { gold: 500, wood: 10, stone: 10 },
  roofs: ['#4f9d5a', '#2bb3a6', '#3d7bd9', '#9a5ad6', '#e8553a', '#e9a23b', '#ef7fa6', '#5d6b7e'] };
export const costText = o => Object.entries(o).map(([k, v]) => `${k === 'gold' ? '🪙' : RES[k].i} ${v.toLocaleString()}`).join(' · ');

// ───────── 소원 분수: 5분에 한 번, 100골드 (2026-11-21 개편) ─────────
// 던진 골드는 분수에 모이고(서버 fountain.pool), 아주 드물게 💰 잭팟 = 모인 돈의 2배(2026-11-27, 예전 3배)를 한 번에 받음 → 0부터 다시 모임
// 2026-11-21 잭팟 1.5 → 3배 · 💎 큰 소원(big): 1000골드, 잭팟 0.3 → 0.6% (꽝에서 0.3%p 가져옴). 쿨타임은 보통 소원과 같이 씀
export const WISH = { cost: 100, big: 1000, cd: 5 * MIN, jpMul: 2 };   // 2026-11-27 사용자: 잭팟 = 분수 적립금 × 2 (예전 × 3)
// 2026-11-23 값 = 내 레벨 × cost (큰 소원 × big). 예: Lv.30 = 3,000 · 큰 소원 30,000
export const wishCost = (lv, big) => (big ? WISH.big : WISH.cost) * Math.max(1, lv | 0);   // 2026-11-18 쿨타임 10분 → 5분 · 2026-11-21 10 → 100골드
export const HUNT_RATE = { min: 60, keep: 1800 };
export const HUNT_REWARD_KILLS_PER_MIN = 100;
export function huntRewardTarget(lv) {
  const field = FIELDS[ldgRef(lv)];
  const monster = field.mons.map(key => MONS[key]).reduce((best, next) => next.lv > best.lv ? next : best);
  return { field, monster };
}
export function huntRewardExp(c, kills) {
  if (capped(c)) return 0;
  const { field, monster } = huntRewardTarget(c.lv);
  // Each level above the field unlock adds 0.5% to the reward.
  const levelSteps = Math.max(0, c.lv - field.min);
  return Math.round(monster.exp * Math.max(0, kills) * (200 + levelSteps) / 200);
}
export function huntRewardGold(c, kills) {
  const base = Math.max(1, Math.round(huntRewardTarget(c.lv).monster.gold * HUNT.goldMul));
  return Math.round(base * Math.max(0, kills));
}
const XP_DAILY = [[150, 5], [160, 4.5], [170, 4], [180, 3.5], [190, 2.6], [199, 2]];
const XP_ENDPOINTS = { npc: [4, 2], week: [15, 5], raid: [15, 4], sauna: [.5, .2] };
const GOLD_LEVEL_POINTS = [[1, 350], [20, 7000], [60, 33000], [100, 500000], [167, 3600000]];
const GOLD_REWARD_MULT = { npc: .8, day: 1, week: 3, pouch: 2 };
function rewardCurve(level, points, extend = false) {
  if (level <= points[0][0]) return points[0][1];
  const right = points.findIndex(([lv]) => level <= lv);
  if (right < 0 && !extend) return points.at(-1)[1];
  const i = right < 0 ? points.length - 1 : right;
  const [from, low] = points[i - 1], [to, high] = points[i];
  return low + (high - low) * (level - from) / (to - from);
}
export function progressRewardXp(c, kind, share = 1) {
  if (capped(c)) return 0;
  const endpoints = XP_ENDPOINTS[kind];
  const span = Math.min(1, Math.max(0, (c.lv - 150) / 49));
  const pct = endpoints ? endpoints[0] * (endpoints[1] / endpoints[0]) ** span : rewardCurve(c.lv, XP_DAILY);
  return Math.round(needExp(c.lv) * pct * share / 100);
}
export function progressRewardGold(c, kind) {
  const lv = Math.min(c.lv, LV_CAP);
  let daily = rewardCurve(lv, GOLD_LEVEL_POINTS, true);
  if (lv === LV_CAP) {
    const prev = rewardCurve(LV_CAP - 1, GOLD_LEVEL_POINTS, true);
    daily = prev * (prev / rewardCurve(LV_CAP - 2, GOLD_LEVEL_POINTS, true));
  }
  return Math.round(Math.round(daily) * GOLD_REWARD_MULT[kind]);
}
export const raidDerive = c => { const D = derive(c, { fx: pureFx(c), nb: false }); if (D.skills.some(k => k.s.rm)) D.skills = D.skills.map(k => (k.s.rm ? { ...k, p: { ...k.p, m: k.p.m * k.s.rm } } : k)); return D; };   // 2026-12-28 rm = 레이드에서만 피해 배율 (래피드슈터 리미트 브레이크: 사냥에 맞춘 값이 보스 하나에겐 너무 셈)
export const raidExpPure = c => progressRewardXp(c, 'raid');
export const npcRew = c => ({
  gold: progressRewardGold(c, 'npc'),
  exp: progressRewardXp(c, 'npc'),
});
export const BUFFS = { gold: { n: '반짝이는 물보라', i: '💰', d: '골드 +30%', fx: { goldP: 30 } }, exp: { n: '맑은 물결', i: '📘', d: '전체 경험치 +30%', fx: { expP: 30 } },
  atk: { n: '용기의 물방울', i: '⚔️', d: '공격력 +20%', fx: { atkP: 20 } }, fish: { n: '물고기의 노래', i: '🎣', d: '물고기 값 +12% · 낚을 확률 +10%p', fx: { fishP: 30, fishZ: 10 } },
  luck: { n: '무지개 축복', i: '🌈', d: '골드 +30% · 전체 경험치 +30% · 치명타 확률 +5%p', fx: { goldP: 30, expP: 30, crit: 5 } },
  golden: { n: '황금기', i: '👑', d: '공격력 +20% · 골드 +50% · 전체 경험치 +50% · 전설 물고기 · 작물 · 고급 채집물 1.5배', fx: { atkP: 20, goldP: 50, fishP: 50, farmP: 50, expP: 50, fishLg: 50, farmLg: 50, nodeRare: 50 } },
  lgfish: { n: '전설의 물결', i: '🐟', d: '전설 물고기 등장 확률 1.5배', fx: { fishLg: 50 } }, lgcrop: { n: '풍요의 이슬', i: '🌾', d: '전설 작물 등장 확률 1.5배', fx: { farmLg: 50 } },
  rnode: { n: '빛나는 광맥', i: '💎', d: '고급 나무 · 광맥 등장 확률 1.5배', fx: { nodeRare: 50 } } };   // 2026-12-08 사용자: 분수 효과 3개 추가 + 황금기에도 같은 효과   // 2026-11-25 사용자: 황금기 필살기 확률 뺌
// [무게(%), 결과] — 꽝 50% (2026-11-21 30 → 50, 나머지는 같은 비율로 줄임)
// 2026-11-21 골드·경험치가 내 실제 사냥 5분어치가 돼서 확률을 줄임 (골드 12 → 3, 경험치 9.3 → 2.3). 줄인 몫은 음료(4.3 → 17.3)와 이벤트 코인 1개(3)로
export const WISH_TABLE = [[50, { k: 'none' }], [3, { k: 'gold', m: 5 }], [2.3, { k: 'exp', m: 5 }], [7, { k: 'buff', b: 'exp', min: 60 }], [7, { k: 'buff', b: 'gold', min: 60 }],
  [4.3, { k: 'buff', b: 'atk', min: 60 }], [4.3, { k: 'buff', b: 'fish', min: 60 }], [17.3, { k: 'pots', n: 5 }], [3, { k: 'bgc', n: 1 }], [1.5, { k: 'rainbow', m: 30, b: 'luck', min: 90 }], [.3, { k: 'jackpot' }]];
export const WISH_TABLE_BIG = WISH_TABLE.map(([w, o]) => [o.k === 'none' ? w - .3 : o.k === 'jackpot' ? w + .3 : w, o]);   // 💎 큰 소원: 꽝 49.7% · 잭팟 0.6%
export const wishTable = big => (big ? WISH_TABLE_BIG : WISH_TABLE);   // (예전 표, 2026-11-23부터 안 씀)
// ───── 2026-11-23 분수 개편 (사용자 결정) ─────
// 빌 때마다 무조건 📘 분수의 축복(경험치 +20%, 3분, 버프 칸과 따로) + 아래 중 하나. 꽝 없음
// 확률·세기는 Lv.1 값 → Lv.100 값 사이를 레벨에 따라 고르게 바꿈 (100레벨부터는 100 값). 낮은 레벨은 음료·잭팟, 높을수록 버프 중심
// 골드 버프는 사냥 골드 + 물고기 값 + 작물 값 (황금 던전 골드는 원래 골드 효과를 안 받음)
export const WISH_BLESS = { min: 3, fx: { expP: 20 } }, WISH_BUFF_MIN = 30;
// 2026-11-28 사용자: ♨️ 사우나 — 머무는 동안 10분에 사냥 1분어치 경험치 · 30분 머물면 '사우나 효과'(경험치 +30% 30분, 나갈 때 시작, 겹치지 않음)
// tick: 화면이 1분마다 알림 → 한 번에 최대 tickMax초만 셈 (레이드 등으로 튕겨 있던 시간은 안 셈, 머문 시간은 이어짐) · gap 넘게 소식이 없으면 새로 시작
export const SAUNA = { open: true, expDiv: 10, buffSec: 1800, buffMin: 30, fx: { expP: 30 }, tickMax: 90, gap: 1800 };
// 2026-11-28 사용자: 광장을 돌아다니는 민대21 NPC (첫 Lv.200). 말 걸면 공격력/마력 +5% 20분 · 쿨타임 20분. 민대21 본인이 말 걸면 '현재 모습으로 바꿀까요?'
export const MINDAE = { nick: '민대21', fx: { atkP: 5 }, min: 20, cd: 20 };
// 2026-11-30 사용자: 스드1 NPC도 민대21처럼 (응원은 둘 중 한 명에게만 · 쿨타임도 같이). 효과 fx · 화면 글자 t: 민대21 공격력/마력 +5% · 스드1 공격 속도 +5%. key = settings에 저장하는 NPC 모습
export const STAR_NPC = { md: { nick: '민대21', key: 'npc_mindae', fx: { atkP: 5 }, t: '공격력/마력 +5%', s: '공/마 +5%' }, sd: { nick: '스드1', key: 'npc_sd1', fx: { aspd: 5 }, t: '공격 속도 +5%', s: '공속 +5%' },
  ml: { nick: '민들래', key: 'npc_ml', fx: { lucky: .01 }, t: '대박 확률 +0.01%', s: '대박 +0.01%' } };   // 2026-11-30 사용자: 민들래 (200레벨) 대박 확률 +0.01%p
export const starOf = c => STAR_NPC[c?.life?.mdW] || STAR_NPC.md;
export const saunaBuffLeft = c => Math.max(0, (c.life?.sauB || 0) - Date.now());
export const WISH_N = { pots: [10, 100], bgc: [1, 20], tix: [1, 3] };   // 2026-11-29 사용자: 이벤트 코인 1~20개 (예전 10~30)
//              [id, 아이콘, 이름, Lv.1 확률, Lv.100 확률]
export const WISH_K = [['pots', '🍹', '음료', 38, 18], ['atk', '⚔️', '공격력 버프', 10, 18], ['gold', '💰', '골드 버프', 10, 18], ['exp', '📘', '전체 경험치 버프', 10, 18],
  ['bgc', '🟡', '이벤트 코인', 5, 5], ['tix', '🎫', '던전 티켓', 3, 5] /* 2026-12-02 사용자: 황금 던전 · 전리품 던전 중 무작위 */,
  ['lgfish', '🐟', '전설 물고기 버프', 4, 4], ['lgcrop', '🌾', '전설 작물 버프', 4, 4], ['rnode', '💎', '고급 채집물 버프', 4, 4] /* 2026-12-08 사용자: 새 효과 3개, 확률은 음료에서 (음료 50 → 38 · 30 → 18) */, ['golden', '👑', '황금기', 2, 5.7], ['jackpot', '💰', '잭팟', 10, .3]];   // 2026-11-23 사용자: Lv.100 잭팟 1 → 0.3%, 줄어든 0.7%p는 황금기로 (5 → 5.7%)
export const WISH_PICK = WISH_K.map(x => x[0]).filter(k => k !== 'pots' && k !== 'jackpot');   // 💎 큰 소원(10배 값)으로 노릴 수 있는 것: 그 확률 2배, 늘어난 만큼 음료에서 뺌. 음료·잭팟은 못 고름 (사용자 결정)
// 2026-11-26 사용자: 잭팟은 Lv.1 10% → 랭킹 1위 레벨에서 0.5%(최저). 1위 레벨은 서버 tops()의 lvN을 setWishTop으로 넣음 (화면 · 서버 같이). 다른 결과는 Lv.100 그대로
export const WISH_JP = { min: .5, top: 150, noLv: 50 };   // noLv: 이 레벨까지 잭팟 0%
export const setWishTop = lv => { if ((lv | 0) > 1) WISH_JP.top = lv | 0; };
const wLt = lv => Math.max(0, Math.min(1, ((lv | 0) - 1) / 99)), wLerp = (a, b, lv) => a + (b - a) * wLt(lv);
export function wishOdds(lv, pick) {
  const o = Object.fromEntries(WISH_K.map(([k, , , a, b]) => [k, wLerp(a, b, lv)]));
  { const j = WISH_K.find(x => x[0] === 'jackpot'), L = lv | 0, N = WISH_JP.noLv;   /* 2026-11-26 사용자: Lv.50까지 0% · Lv.51 10% → 랭킹 1위 레벨 0.5%(최저) */
    const jp = L <= N ? 0 : j[3] + (WISH_JP.min - j[3]) * Math.max(0, Math.min(1, (L - N - 1) / Math.max(1, WISH_JP.top - N - 1))), d = jp - o.jackpot;
    o.jackpot = jp; o.pots -= d; }   /* 2026-11-26 사용자: 원래 표보다 줄어든 잭팟 몫은 모두 음료로 (늘어난 몫은 음료에서 뺌) */
  if (pick && WISH_PICK.includes(pick)) { o.pots -= o[pick]; o[pick] *= 2; }
  return o;
}
// 버프 세기: 공격력 +20% · 골드/경험치 +50%(Lv.1) → +30%(Lv.100) · 황금기 공격력 +20 → +30%, 골드·경험치 +50% (2026-11-25 필살기 확률 뺌)
export function wishBuff(k, lv) {
  const v = Math.round(wLerp(50, 30, lv));
  if (k === 'atk') return { fx: { atkP: 20 }, d: '공격력 +20%' };
  if (k === 'gold') { const w = Math.round(v * LIFE_PRICE_K); return { fx: { goldP: v, fishP: w, farmP: w }, d: `골드 +${v}% · 물고기 · 작물 값 +${w}%` }; }
  if (k === 'exp') return { fx: { expP: v }, d: `전체 경험치 +${v}%` };
  if (k === 'golden') { const a = Math.round(wLerp(20, 30, lv)); return { fx: { atkP: a, goldP: 50, fishP: 50 * LIFE_PRICE_K, farmP: 50 * LIFE_PRICE_K, expP: 50, fishLg: 50, farmLg: 50, nodeRare: 50 }, d: `공격력 +${a}% · 골드 +50% · 전체 경험치 +50% · 물고기 · 작물 값 +${50 * LIFE_PRICE_K}% · 전설 물고기 · 전설 작물 · 고급 채집물 1.5배` }; }
  if (k === 'lgfish' || k === 'lgcrop' || k === 'rnode') return { fx: { ...BUFFS[k].fx }, d: BUFFS[k].d };   // 2026-12-08 사용자
  return null;
}
const wRand = ([a, b]) => a + Math.floor(Math.random() * (b - a + 1));
// 결과 하나: { k, n(개수), t(음료 종류) } — 서버가 다시 시도해도 같게 b._o에 기억
export function rollWish(lv, pick) {
  const o = wishOdds(lv, pick); let r = Math.random() * 100, k = 'pots';
  for (const [id] of WISH_K) { if ((r -= o[id]) < 0) { k = id; break; } }
  return { k, n: WISH_N[k] ? wRand(WISH_N[k]) : 0, t: ['s', 'l', 'xl'][Math.floor(Math.random() * 3)] };
}

// ───────── 장비 랜덤 옵션 (뽑을 때 붙음) ─────────
// w: 1단계 일반 기준 범위 · s: 비교 점수 배율 · u: 단위
export const OPTS = {
  atkP: { n: '공격력/마력', u: '%', w: [2, 5], s: 1 }, crit: { n: '치명타 확률', u: '%p', w: [1, 3], s: 1 }, critD: { n: '치명타 피해', u: '%', w: [5, 12], s: .4 }, aspd: { n: '공격 속도', u: '%', w: [2, 5], s: 1 },
  sp: { n: '필살기 확률', u: '%p', w: [1, 2.5], s: 1 }, bossP: { n: '보스 피해', u: '%', w: [4, 10], s: .3 }, steal: { n: '흡혈', u: '%', w: [.5, 1.5], s: 2 },
  goldP: { n: '사냥 골드', u: '%', w: [3, 6.24], s: .3 }, expP: { n: '사냥 경험치', u: '%', w: [2, 5], s: .3 }, hpP: { n: '최대 체력', u: '%', w: [2, 6], s: .7 }, defP: { n: '물리 방어', u: '%', w: [3, 7], s: .7 },
  mdefP: { n: '마법 방어', u: '%', w: [3, 7], s: .5 }, eva: { n: '회피', u: '%p', w: [.5, 2], s: 1.2 }, regen: { n: '사냥 중 회복', u: '%p/초', w: [.2, .5], s: 3 }, potP: { n: '물약 회복', u: '%', w: [5, 15], s: .2 }, spdP: { n: '이동 속도', u: '%', w: [2, 5], s: .3 },
};
export const W_OPTS = ['atkP', 'crit', 'critD', 'aspd', 'sp', 'bossP', 'steal', 'goldP', 'expP'], A_OPTS = ['hpP', 'defP', 'mdefP', 'eva', 'regen', 'potP', 'goldP', 'expP', 'spdP'];
export const OPT_N = { poor: 0, normal: 1, uncommon: 1, rare: 2, epic: 2, legend: 3, myth: 3 };
export const OPT_G = { poor: .8, normal: 1, uncommon: 1.1, rare: 1.25, epic: 1.4, legend: 1.6, myth: 1.85 };
// 옵션 수치 범위 [최소, 최대] (rollOpts와 같은 계산, 안내판 확률 탭에 보여 줌): 1단계 일반 범위 × (1 + 0.2 × (단계−1)) × 등급 세기
// 2026-11-24 사용자: 옵션 최대치 (단계·등급이 높아도 이 값을 넘지 않음). 뽑기 · 옵션 변경 모두. 이미 가진 장비 값은 그대로
export const OPT_MAX = { crit: 10, critD: 40, sp: 5, goldP: 30, expP: 20, spdP: 20 };   // 2026-12-28 사용자: 사냥 골드 20 → 30 (무기 · 방어구, 9단계 신화 14.4 ~ 30, 낮은 단계 · 등급은 그만큼 낮게 — 위 OPTS.goldP.w [2, 6] → [3, 6.24])
// 2026-11-27 사용자: 최대치를 넘는 범위를 최대치로 자르던 것(9단계 신화 필살기 98% 최대치) → 범위 전체를 최대치 안으로 줄임
//   최대치를 넘는 단계 · 등급이면 [원래 최소(최대치의 80%까지), 최대치] 안에 고르게 나옴 (높은 단계일수록 최소가 높음). 최대치를 안 넘으면 예전과 같음
export const optVal = (key, raw, st, g) => {
  const m = (1 + .2 * (st - 1)) * OPT_G[g], cap = OPT_MAX[key], [a, b] = OPTS[key].w, r1 = v => Math.round(v * 10) / 10;
  if (cap === undefined || b * m <= cap) return Math.min(cap ?? Infinity, r1(raw * m));
  const lo = Math.min(a * m, cap * .8), u = Math.max(0, Math.min(1, (raw - a) / (b - a)));
  return Math.min(cap, r1(lo + u * (cap - lo)));
};
export const optRange = (key, st, g) => OPTS[key].w.map(x => optVal(key, x, st, g));
export function rollOpts(slot, st, g) {
  const pool = [...(WEAPON_SLOTS.includes(slot) ? W_OPTS : A_OPTS)], out = [];
  for (let k = 0; k < OPT_N[g] && pool.length; k++) {
    const key = pool.splice(Math.floor(Math.random() * pool.length), 1)[0], [a, b] = OPTS[key].w;
    out.push([key, optVal(key, a + Math.random() * (b - a), st, g)]);
  }
  return out;
}
// ───────── 장비 옵션 변경권 · 장비 가방 (2026-11-24 사용자) ─────────
// 허름한(1): 옵션을 모두 새로 굴림 · 평범한(2): 고른 옵션만 새로 굴림 · 화려한(3): 고른 옵션만, 높은 수치가 잘 나오고(두 번 굴려 큰 쪽) 예전·새 옵션 중 골라서 정함
// 한 장비에 같은 옵션은 두 번 안 나옴 (새로 굴린 옵션은 다른 줄의 예전·새 옵션 이름을 피함)
export const RSCROLL = {
  1: { n: '허름한 옵션 변경권', s: '허름한 옵션 변경권', d: '모든 옵션을 새로 굴려요' },
  2: { n: '평범한 옵션 변경권', s: '평범한 옵션 변경권', d: '고른 옵션 1개만 새로 굴려요' },   // 2026-11-24 사용자: 평범한·화려한은 1개만
  3: { n: '화려한 옵션 변경권', s: '화려한 옵션 변경권', d: '고른 옵션 1개만 새로 굴려요 · 높은 수치가 잘 나오고, 예전 옵션과 새 옵션 중 골라요' },
};
// 2026-12-05 사용자: 무기 가방 30칸 · 방어구 가방 30칸 따로 (life.inv 하나에 같이 두고 종류별로 셈). 예전에 넘게 넣은 것은 그대로, 더 넣기만 막음
export const INV_CAP = { w: 30, a: 30 };
export const invKind = slot => (WEAPON_SLOTS.includes(slot) ? 'w' : 'a');
export const invN = (inv, k) => (inv || []).filter(it => invKind(it.slot) === k).length;
export const invRoom = (inv, k) => INV_CAP[k] - invN(inv, k);
export const INV_NM = { w: '무기 가방', a: '방어구 가방' };
export const INV_MAX = INV_CAP.w + INV_CAP.a;   // 두 가방 합 (예전 이름)
export const optPool = slot => (WEAPON_SLOTS.includes(slot) ? W_OPTS : A_OPTS);
export function rollOneOpt(slot, st, g, avoid = [], hi = false) {
  const pool = optPool(slot).filter(k => !avoid.includes(k)), key = pool[Math.floor(Math.random() * pool.length)], [a, b] = OPTS[key].w;
  const r = hi ? Math.max(Math.random(), Math.random()) : Math.random();   // 화려한: 두 번 굴려 큰 쪽 → 높은 수치가 잘 나옴
  return [key, optVal(key, a + r * (b - a), st, g)];
}
// 고른 줄(lines)만 새로 굴림. 피할 이름 = 다른 줄의 예전 이름 + 앞에서 새로 나온 이름
export function rerollOpts(it, lines, hi) {
  const old = it.o || [], now = old.map(o => [...o]), got = [];
  for (const i of lines) { const avoid = [...old.filter((o, j) => j !== i).map(o => o[0]), ...got]; const o = rollOneOpt(it.slot, it.st, it.g, avoid, hi); now[i] = o; got.push(o[0]); }
  return now;
}
export const optText = ([k, v]) => `${OPTS[k]?.n || k} +${v}${OPTS[k]?.u || ''}`;
export function optScore(it) { return (it?.o || []).reduce((a, [k, v]) => a + v * (OPTS[k]?.s || 0), 0); }

// ───────── 칭호 (도전 과제를 깨면 생김. 갖고만 있어도 효과) ─────────
// k: 세는 것 (lv·str·dex·int·luk = 캐릭터 값, 나머지 = life.cnt) · v: 목표 · fx: 보유 효과
export const FX_N = { atkP: ['공격력', '%'], critD: ['치명타 피해', '%'], defP: ['방어', '%'], hpP: ['최대 체력', '%'], crit: ['치명타 확률', '%p'], eva: ['회피', '%p'], goldP: ['사냥 골드', '%'], expP: ['사냥 경험치', '%'], xpAll: ['전체 경험치', '%'], spdP: ['이동 속도', '%'], lucky: ['생활 대박 확률', '%'],
  fishC: ['물고기 값', '%'], frz: ['빙결 확률', '%'], cafeP: ['카페 알바비·팁', '%'], fishZ: ['낚을 확률', '%p'], lxAll: ['생활 경험치', '%'], lxFish: ['낚시 경험치', '%'], lxFarm: ['농사 경험치', '%'], fishLg: ['전설 물고기 확률', '%'], farmLg: ['전설 작물 확률', '%'], nodeRare: ['고급 채집물 확률', '%'], fishSpd: ['낚시 속도', '%'], woodSpd: ['벌목 속도', '%'], mineSpd: ['채광 속도', '%'], growSpd: ['작물 성장 속도', '%'], furnSpd: ['가구 제작 속도', '%'], accSpd: ['장신구 제작 속도', '%'], cookSpd: ['요리 제작 속도', '%'], lootP: ['전리품 확률', '%'], farmP: ['작물 값', '%'], farmC: ['작물 값', '%'], gather: ['채집량', '개'], fishP: ['물고기 값', '%'], enhB: ['강화 확률', '%p'], bossP: ['보스 피해', '%'], regen: ['사냥 중 회복', '%p/초'], jsk_paladin: ['팔라딘 스킬 공격력', '%'], jsk_warlock: ['워록 스킬 공격력', '%'], jsk_wildhunter: ['와일드헌터 스킬 공격력', '%'], jsk_yeomra: ['염라 스킬 공격력', '%'], jsk_rapid: ['래피드슈터 스킬 공격력', '%'], jsk_strength: ['스트랭스 스킬 공격력', '%'] };
const tt = (id, n, g, k, v, fx, d) => ({ id, n, g, k, v, fx, d });
// 2026-12-01 사용자: 전설 요리 칭호 대거 추가 (묶음 '전설 요리'). 요리마다 작은 생활 효과를 하나씩 부여
function LD_TITLES() {
  const G = '전설 요리';
  const tastingFx = [{ cookSpd: .2 }, { lxAll: .15 }, { fishP: .25 }, { farmP: .25 }, { lucky: .01 },
    { fishSpd: .2 }, { woodSpd: .2 }, { mineSpd: .2 }, { growSpd: .2 }, { furnSpd: .2 }, { accSpd: .2 }];
  const ldgN = c => Object.keys(c.life?.ldr || {}).filter(k => ldHidden(k) && ldGrainKey(k)).length;
  const ldrN = c => Object.keys(c.life?.ldr || {}).filter(ldHidden).length, ldmN = c => Object.keys(c.life?.ldm || {}).length, gmN = c => Object.values(c.life?.gm || {}).filter(v => v > 0).length;
  return [
    // 숨겨진 레시피마다: 그 요리를 한 번 먹어 보기
    ...[...LDISH_T.filter(d => !ldGrainKey(d.id) && !/_c6[12]$/.test(d.id)), ...LDISH_T.filter(d => ldGrainKey(d.id) && !/_c6[12]$/.test(d.id)), ...LDISH_T.filter(d => /_c6[12]$/.test(d.id))].map((d, i) =>   /* 2026-12-15 새 최상급 6개는 맨 뒤 (예전 칭호 효과가 안 바뀌게) */ tt('ldx_' + d.id, `${d.n} 맛을 본`, G, 'ld_' + d.id, 1, { ...tastingFx[i % tastingFx.length] }, `숨겨진 전설 요리 「${d.n}」 먹기`)),
    // 만들기
    tt('ldc5', '전설 요리에 눈뜬', G, 'ldCook', 5, { lxAll: .5 }, '전설 요리 5번 만들기'), tt('ldc10', '불 조절을 아는', G, 'ldCook', 10, { cookSpd: .5 }, '전설 요리 10번 만들기'),
    tt('ldc50', '전설의 냄비를 쥔', G, 'ldCook', 50, { cookSpd: .75 }, '전설 요리 50번 만들기'), tt('ldc100', '백 번의 전설을 끓인', G, 'ldCook', 100, { lxAll: 1, cookSpd: 1 }, '전설 요리 100번 만들기'),
    tt('ldc300', '주방의 전설이 된', G, 'ldCook', 300, { cookSpd: 1.5, lxAll: 1 }, '전설 요리 300번 만들기'), tt('ldc1000', '천 개의 전설을 차린', G, 'ldCook', 1000, { cookSpd: 2, lxAll: 2, lucky: .03 }, '전설 요리 1,000번 만들기'),
    // 먹기
    tt('lde1', '처음 전설을 삼킨', G, 'ldEat', 1, { lxAll: .3 }, '전설 요리 1번 먹기'), tt('lde30', '입맛이 까다로운', G, 'ldEat', 30, { lxAll: .5 }, '전설 요리 30번 먹기'),
    tt('lde50', '전설을 즐기는', G, 'ldEat', 50, { cookSpd: .5, lxAll: .5 }, '전설 요리 50번 먹기'), tt('lde300', '전설로 몸을 만든', G, 'ldEat', 300, { fishSpd: 1, growSpd: 1 }, '전설 요리 300번 먹기'),
    tt('lde500', '위장이 전설인', G, 'ldEat', 500, { cookSpd: 1, lxAll: 1 }, '전설 요리 500번 먹기'), tt('lde1000', '먹는 것이 곧 수련인', G, 'ldEat', 1000, { cookSpd: 2, lxAll: 2, lucky: .03 }, '전설 요리 1,000번 먹기'),
    // 레시피 찾기
    { ...tt('ldr1', '첫 비밀을 맛본', G, 'ldr', 1, { lxAll: .3 }, '숨겨진 레시피 1개 찾기'), f: ldrN }, { ...tt('ldr5', '레시피를 모으는', G, 'ldr', 5, { lucky: .01 }, '숨겨진 레시피 5개 찾기'), f: ldrN },
    { ...tt('ldr20', '비밀 수첩을 채우는', G, 'ldr', 20, { lxAll: 1, lucky: .02 }, '숨겨진 레시피 20개 찾기'), f: ldrN },
    // 그저 그런 요리 (실패작도 기록)
    { ...tt('ldm10', '실패도 맛있는', G, 'ldm', 10, { cookSpd: .5 }, '그저 그런 전설 요리 조합 10가지 만들기'), f: ldmN }, { ...tt('ldm48', '실패를 거듭한', G, 'ldm', 48, { cookSpd: 1, lxAll: 1 }, '그저 그런 전설 요리 조합 48가지 만들기'), f: ldmN },
    { ...tt('ldm72', '모든 실패를 겪은', G, 'ldm', 72, { cookSpd: 1.5, lxAll: 1.5 }, '그저 그런 전설 요리 조합 72가지 모두 만들기'), f: ldmN },   // 2026-12-04 곡물 조합이 더해져 48 → 72
    { ...tt('ldall', '78가지 맛을 본', G, 'ldall', 78, { cookSpd: 2, lxAll: 2, lucky: .05 }, '전설 요리 조합 78가지 만들기'), f: c => ldrN(c) + ldmN(c) },
    { ...tt('ldall117', '117가지 맛을 모두 본', G, 'ldall', 117, { cookSpd: 3, lxAll: 3, lucky: .07 }, '전설 요리 조합 117가지 모두 만들기 (숨겨진 레시피 45 + 그저 그런 72)'), f: c => ldrN(c) + ldmN(c) },
    // 2026-12-04 사용자: 곡물이 들어가는 숨겨진 레시피 (15개)
    { ...tt('ldg1', '이삭 속 비밀을 찾은', G, 'ldg', 1, { farmP: .3 }, '곡물이 들어간 숨겨진 레시피 1개 찾기'), f: ldgN }, { ...tt('ldg5', '곡식 창고를 연', G, 'ldg', 5, { growSpd: .5, lxAll: .5 }, '곡물이 들어간 숨겨진 레시피 5개 찾기'), f: ldgN },
    { ...tt('ldg15', '황금 들판의 미식가', G, 'ldg', 15, { growSpd: 1, cookSpd: 1, lucky: .03 }, '곡물이 들어간 숨겨진 레시피 15개 모두 찾기'), f: ldgN },
    // 최상 등급 · 미식 스펙
    tt('ldtop1', '최상의 한 접시를 맛본', G, 'ldTop', 1, { lucky: .01 }, '최상 등급 전설 요리 먹기'), tt('ldtop10', '최상만 고르는', G, 'ldTop', 10, { cookSpd: .75, lucky: .02 }, '최상 등급 전설 요리 10번 먹기'),
    { ...tt('gm5', '미식에 눈뜬', G, 'gmN', 5, { lxAll: .5 }, '미식 스펙 5가지 쌓기'), f: gmN }, { ...tt('gm10', '미식을 아는', G, 'gmN', 10, { cookSpd: .5, lxAll: .5 }, '미식 스펙 10가지 쌓기'), f: gmN },
    { ...tt('gm19', '모든 맛을 품은', G, 'gmN', 19, { cookSpd: 1, lxAll: 1, lucky: .02 }, '미식 스펙 19가지 모두 쌓기'), f: gmN },
  ];
}
// 전설 물고기 칭호 이름: '강의 용을 낚은', '은하 고래를 낚은' (받침에 따라 을/를)
const josa = w => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 ? '을' : '를'; };
const legendTitle = n => `${n}${josa(n)} 낚은`;
export const UQ_ON = true;   // 2026-12-28 유일 칭호 2개 (최초의 패왕 · 전설의 명장): 서버가 주인에게 저절로 줌
export const TITLE_GROUPS = ['유일', '마을', '미션', '성장', '사냥', '낚시', '전설 물고기', '텃밭', '채집', '장비', '빙고 레이스', '넘버 러시', '감옥', '전설 요리', '생활', '제작 · 요리', '모험가 길드', '펫', '이벤트', '무한의 탑'];   /* 2026-12-20 무한의 탑 */   /* 2026-12-13 펫 */   // 2026-11-30 생활 · 제작 · 요리   // 2026-11-27 전설 요리   // 2026-11-26 감옥 탭
export const TITLES = [
  tt('new', '새로 온', '마을', 'lv', 1, {}, '치복 온라인에 처음 왔어요'),
  tt('guide', '마을을 한 바퀴 돈', '마을', 'guideDone', 1, { expP: 2, goldP: 2 }, '📘 가이드 퀘스트를 모두 끝내기'),
  tt('lv5', '첫발을 뗀', '성장', 'lv', 5, { hpP: 1 }, '5레벨 달성'), tt('lv10', '10레벨을 달성한', '성장', 'lv', 10, { atkP: 1 }, '10레벨 달성'),
  tt('lv20', '20레벨을 달성한', '성장', 'lv', 20, { hpP: 2 }, '20레벨 달성'), tt('lv30', '30레벨을 달성한', '성장', 'lv', 30, { atkP: 2 }, '30레벨 달성'),
  tt('lv40', '40레벨을 달성한', '성장', 'lv', 40, { defP: 2 }, '40레벨 달성'), tt('lv50', '50레벨을 달성한', '성장', 'lv', 50, { atkP: 3 }, '50레벨 달성'),
  tt('lv55', '마을에서 제일 센', '성장', 'lv', 55, { crit: 2, hpP: 2 }, '55레벨 달성'), tt('lv200', '200레벨을 달성한', '성장', 'lv', 200, { expP: 3 }, '최고 레벨 200 달성'),   // 2026-11-28 사용자
  tt('str100', '힘이 넘치는', '성장', 'str', 100, { hpP: 2 }, '힘 100'), tt('dex100', '날렵한', '성장', 'dex', 100, { eva: 1 }, '민첩 100'),
  tt('int100', '똑똑한', '성장', 'int', 100, { defP: 2 }, '지력 100'), tt('luk100', '운이 좋은', '성장', 'luk', 100, { goldP: 2 }, '운 100'),
  tt('k100', '사냥을 시작한', '사냥', 'kills', 100, { goldP: 1 }, '몬스터 100마리'), tt('k1000', '몬스터를 잡는', '사냥', 'kills', 1000, { atkP: 1 }, '몬스터 1,000마리'),
  tt('k10000', '전투에 익숙한', '사냥', 'kills', 10000, { atkP: 2 }, '몬스터 10,000마리'), tt('k50000', '몬스터가 무서워하는', '사냥', 'kills', 50000, { atkP: 3, crit: 1 }, '몬스터 50,000마리'),
  tt('b1', '첫 보스를 쓰러뜨린', '사냥', 'boss', 1, { bossP: 3 }, '보스 처치 1번'), tt('b10', '보스를 사냥하는', '사냥', 'boss', 10, { bossP: 5 }, '보스 처치 10번'),
  tt('b50', '보스도 겁내는', '사냥', 'boss', 50, { bossP: 8, atkP: 1 }, '보스 처치 50번'),
  tt('d1', '한 번 쓰러져 본', '사냥', 'died', 1, { hpP: 1 }, '사냥터에서 쓰러지기 1번'), tt('d10', '포기를 모르는', '사냥', 'died', 10, { hpP: 2, regen: .1 }, '사냥터에서 쓰러지기 10번'),
  tt('f1', '첫 물고기를 낚은', '낚시', 'fish', 1, { fishZ: 2 }, '물고기 1마리'), tt('f50', '낚시를 좋아하는', '낚시', 'fish', 50, { fishC: 5 }, '물고기 50마리'),
  tt('f300', '강가의 단골인', '낚시', 'fish', 300, { fishC: 10, fishZ: 3 }, '물고기 300마리'), tt('f1000', '물고기와 친한', '낚시', 'fish', 1000, { fishC: 15, goldP: 1 }, '물고기 1,000마리'),
  tt('fp30', '손맛을 아는', '낚시', 'perfect', 30, { fishZ: 4 }, '대어(큰 물고기) 30마리'), tt('fl1', '전설을 낚은', '낚시', 'legendFish', 1, { fishC: 10 }, '전설 물고기 1마리'),
  tt('boot', '낡은 장화를 건진', '낚시', 'boot', 1, { spdP: 1 }, '낡은 장화 낚기 (?)'),
  tt('fs1000', '수산 시장의 큰손인', '낚시', 'fishSold', 1000, { fishP: 3 }, '낚시점에 물고기 1,000마리 팔기'),
  // 2026-11-20 전설 물고기 전용 칭호: 전설 물고기마다 하나 (그 물고기를 한 번 낚으면). 드물수록 효과가 큼
  ...FISH_LIST.filter(f => f.grade === 'legend').sort((a, b) => a.base - b.base).map((f, i) => tt('lf_' + f.id, legendTitle(f.n), '전설 물고기', 'lf_' + f.id, 1,
    i < 4 ? { fishP: 3, fishZ: 1 } : i < 8 ? { fishP: 5, fishZ: 1, goldP: 1 } : i < 11 ? { fishP: 8, fishZ: 2, goldP: 2 } : { fishP: 12, fishZ: 3, goldP: 3, expP: 2 },
    `${f.sea ? '바다' : '민물'} 전설 ${f.n} 낚기 (낚싯대 Lv${f.rod} 이상)`)),
  tt('c1', '첫 수확을 한', '텃밭', 'crops', 1, { farmP: 2 }, '작물 수확 1번'), tt('c100', '텃밭을 가꾸는', '텃밭', 'crops', 100, { farmP: 5, goldP: 1 }, '작물 수확 100번'),
  tt('c500', '농사의 달인인', '텃밭', 'crops', 500, { farmP: 10, goldP: 2 }, '작물 수확 500번'), tt('w100', '씨앗을 아끼지 않는', '텃밭', 'plant', 300, { farmP: 5 }, '씨앗 300번 심기'),
  // 2026-11-28 사용자: '황금 배추를 키운'(gold1) 삭제 — 텃밭 개편 때 황금 배추가 없어져 얻을 수 없었음. 예전에 받은 기록은 남아도 효과 · 표시 없음
  tt('wd100', '나무를 베는', '채집', 'wood', 100, { gather: 1 }, '목재 100개'), tt('wd1000', '숲을 아는', '채집', 'wood', 1000, { gather: 1, hpP: 1 }, '목재 1,000개'),
  tt('st100', '돌을 캐는', '채집', 'stone', 100, { gather: 1 }, '석재 100개'), tt('st1000', '바위를 부수는', '채집', 'stone', 1000, { gather: 1, defP: 1 }, '석재 1,000개'),
  tt('hire1', '알바를 고용한', '채집', 'hire', 1, { goldP: 1 }, '알바 1명 고용'), tt('hire10', '사장님 소리를 듣는', '채집', 'hire', 10, { goldP: 3 }, '알바 10명 고용 (벌목소+채석장)'),
  tt('home', '내 집을 마련한', '마을', 'house', 1, { hpP: 2 }, '집 짓기'),
  tt('g100', '뽑기를 좋아하는', '장비', 'gacha', 100, { goldP: 1 }, '뽑기 100번'), tt('g1000', '뽑기에 진심인', '장비', 'gacha', 1000, { goldP: 2, crit: 1 }, '뽑기 1,000번'),
  tt('gl', '전설을 뽑은', '장비', 'gotLegend', 1, { crit: 1 }, '전설 등급 장비 뽑기'), tt('gm', '신화를 손에 넣은', '장비', 'gotMyth', 1, { atkP: 2 }, '신화 등급 장비 뽑기'),
  tt('e10', '망치질을 배운', '장비', 'enhOk', 10, { enhB: .5 }, '강화 성공 10번'), tt('e10max', '+10을 해낸', '장비', 'enhMax', 10, { atkP: 2, enhB: .5 }, '아무 칸이나 +10 강화'),
  // 2026-11-21 빙고 칭호 (cnt.bingo 빙고 성공 · bingo1 1위 · bingoTop3 3위 안 · bingoPlay 참여)
  // 2026-11-26 사용자: 감옥 · 도둑 사건 칭호 (각각 골드 +0.5%, 기록은 heist.js가 life.cnt.hs*에 셈)
  tt('hj1', '감옥 밥을 먹어 본', '감옥', 'hsJail', 1, { goldP: .5 }, '감옥에 1번 들어가기'),
  tt('hj5', '돌 캐기 장인인', '감옥', 'hsJail', 5, { goldP: .5 }, '감옥에 5번 들어가기'),
  tt('hj10', '전과 10범인', '감옥', 'hsJail', 10, { goldP: .5 }, '감옥에 10번 들어가기'),
  tt('he1', '바람처럼 사라진', '감옥', 'hsEscape', 1, { goldP: .5 }, '도주 성공 1번'),
  tt('he5', '잡히지 않는', '감옥', 'hsEscape', 5, { goldP: .5 }, '도주 성공 5번'),
  tt('hb1', '입막음에 능한', '감옥', 'hsBribe', 1, { goldP: .5 }, '목격자 매수 1번'),
  tt('hf1', '끝까지 버틴', '감옥', 'hsFull', 1, { goldP: .5 }, '매수 · 공범 없이 형기를 다 채우기'),
  tt('hh1', '양심을 지킨', '감옥', 'hsHonest', 1, { goldP: .5 }, '정직하게 살기 1번'),
  tt('hh5', '유혹을 이겨 낸', '감옥', 'hsHonest', 5, { goldP: .5 }, '정직하게 살기 5번'),
  tt('hw1', '눈이 밝은', '감옥', 'hsWit', 1, { goldP: .5 }, '목격 1번'),
  tt('hw10', '마을의 감시자인', '감옥', 'hsWit', 10, { goldP: .5 }, '목격 10번'),
  tt('hc5', '범인을 잡은', '감옥', 'hsCatch', 5, { goldP: .5 }, '내가 목격한 사건에서 범인이 체포되기 5번'),
  tt('hp1', '입막음 값을 받은', '감옥', 'hsPaid', 1, { goldP: .5 }, '매수로 골드 받기 1번'),
  tt('ha1', '억울한', '감옥', 'hsAcc', 1, { goldP: .5 }, '공범으로 지목되기 1번'),
  tt('ha3', '같이 돌을 캔', '감옥', 'hsAcc', 3, { goldP: .5 }, '공범으로 지목되기 3번'),
  tt('bg1', '첫 빙고를 외친', '빙고 레이스', 'bingo', 1, { expP: 1 }, '빙고 1번 성공'), tt('bg10', '빙고에 익숙한', '빙고 레이스', 'bingo', 10, { expP: 2 }, '빙고 10번 성공'),
  tt('bg50', '숫자를 놓치지 않는', '빙고 레이스', 'bingo', 50, { expP: 3, goldP: 1 }, '빙고 50번 성공'),
  tt('bgt3', '손이 빠른', '빙고 레이스', 'bingoTop3', 3, { expP: 2 }, '빙고 레이스 3위 안에 3번'), tt('bgw1', '빙고왕인', '빙고 레이스', 'bingo1', 1, { expP: 2, goldP: 1 }, '빙고 레이스 1위'),
  tt('jp1', '하늘에 닿은', '점프 레이스', 'jumpClear', 1, { spdP: 2 }, '점프 레이스 완주'), tt('jp10', '발이 가벼운', '점프 레이스', 'jumpClear', 10, { spdP: 3, expP: 1 }, '점프 레이스 10번 완주'), tt('jpw1', '점프왕인', '점프 레이스', 'jump1', 1, { expP: 2 }, '점프 레이스 1위'),   // 2026-11-24 점프 레이스 칭호
  // 2026-12-11 넘버 러시 칭호 (claim이 세는 cnt: nrPlay 참여 · nrWin 1위 · nrTop3 3위 안 · nrX10 ×10 · nrX0 ×0 · nrBest 최고 최종 점수)
  tt('nr1', '숫자를 고른', '넘버 러시', 'nrPlay', 1, { xpAll: 1 }, '넘버 러시 참여'), tt('nr20', '카드를 즐기는', '넘버 러시', 'nrPlay', 20, { goldP: 2 }, '넘버 러시 20번 참여'),
  tt('nrt3', '감이 좋은', '넘버 러시', 'nrTop3', 3, { critD: 1 }, '넘버 러시 3위 안에 3번'), tt('nrw1', '숫자의 왕인', '넘버 러시', 'nrWin', 1, { atkP: 1, xpAll: 1 }, '넘버 러시 1위'),
  tt('nrw10', '전설의 승부사인', '넘버 러시', 'nrWin', 10, { atkP: 2, critD: 2, xpAll: 2 }, '넘버 러시 1위 10번'),
  tt('nrx10', '운명을 거머쥔', '넘버 러시', 'nrX10', 1, { critD: 2 }, '넘버 러시에서 ×10 뽑기'), tt('nrx0', '모든 걸 잃어 본', '넘버 러시', 'nrX0', 1, { goldP: 1 }, '넘버 러시에서 ×0 뽑기'),
  tt('nrb1', '만 점을 넘긴', '넘버 러시', 'nrBest', 10000, { atkP: 1 }, '넘버 러시 최종 1만 점 넘기'), tt('nrb10', '십만 점을 넘긴', '넘버 러시', 'nrBest', 100000, { atkP: 2, xpAll: 2 }, '넘버 러시 최종 10만 점 넘기'),
  tt('bgw10', '전설의 빙고왕인', '빙고 레이스', 'bingo1', 10, { expP: 3, goldP: 2 }, '빙고 레이스 1위 10번'), tt('bgp20', '빙고판을 사랑하는', '빙고 레이스', 'bingoPlay', 20, { goldP: 2 }, '빙고 레이스 20번 참여'),
  // 2026-12-13 사용자: 🐾 펫 칭호 (pet: 1 = PET.dev 동안은 관리자 화면에만 보임). 진행은 life.pet (외형 · 친밀도 · 이름) + 펫 용품 쓴 수 cnt.petUse_<종류>
  ...[['pt1', '첫 펫을 맞이한', c => petHas(c).length, 1, { hpP: 1 }, '펫 외형 1개 갖기'], ['ptl3', '펫 친구가 늘어난', c => petHas(c).length, 3, { goldP: 1 }, '펫 외형 3개 모으기'],
    ['ptl6', '펫 수집가인', c => petHas(c).length, 6, { expP: 1, goldP: 1 }, '펫 외형 6개 모으기'], ['ptlall', '모든 펫을 모은', c => petHas(c).length, 19, { atkP: 2, goldP: 2, expP: 2 }, '펫 외형 모두 모으기'],
    ['ptdog', '강아지 박사인', c => PET_DOGS.filter(id => petHas(c).includes(id)).length, 7, { bossP: 2 }, '강아지 외형 7종 모두 모으기'], ['ptcat', '고양이 집사인', c => PET_CATS.filter(id => petHas(c).includes(id)).length, 5, { critD: 2 }, '고양이 외형 5종 모두 모으기'],
    ['ptwild', '야생의 친구인', c => PET_WILD.filter(id => petHas(c).includes(id)).length, 7, { atkP: 2 }, '야생 동물 외형 7종 모두 모으기'],
    ['ptnm', '이름을 지어 준', c => (c.life?.pet?.nm ? 1 : 0), 1, { expP: 1 }, '펫에게 이름 지어 주기'],
    ['ptb10', '마음이 통한', c => (c.life?.pet ? petLv(c.life.pet) : 0), 10, { hpP: 1 }, '펫 친밀도 Lv.10'], ['ptb30', '서로를 믿는', c => (c.life?.pet ? petLv(c.life.pet) : 0), 30, { atkP: 1 }, '펫 친밀도 Lv.30'],
    ['ptb60', '단짝이 된', c => (c.life?.pet ? petLv(c.life.pet) : 0), 60, { atkP: 1, critD: 1 }, '펫 친밀도 Lv.60'], ['ptb100', '영혼의 단짝인', c => (c.life?.pet ? petLv(c.life.pet) : 0), 100, { atkP: 2, critD: 2, xpAll: 1 }, '펫 친밀도 Lv.100'],
    ['pts10', '간식을 챙기는', c => c.life?.cnt?.petUse_snack || 0, 10, { goldP: 1 }, '펫 간식 10번 주기'], ['pts100', '펫 요리사인', c => c.life?.cnt?.petUse_snack || 0, 100, { goldP: 2, expP: 1 }, '펫 간식 100번 주기'],
    ['ptt20', '공놀이를 좋아하는', c => c.life?.cnt?.petUse_toy || 0, 20, { spdP: 2 }, '펫 장난감 20번 쓰기'], ['ptc10', '털이 반짝이는', c => c.life?.cnt?.petUse_care || 0, 10, { defP: 2 }, '펫 샴푸 10번 쓰기'],
    ['ptd10', '방울 소리가 들리는', c => c.life?.cnt?.petUse_deco || 0, 10, { goldP: 1, hpP: 1 }, '펫 목걸이 10번 쓰기']]
    .map(([id, n, f, v, fx, d]) => ({ ...tt(id, n, '펫', id, v, fx, d), f, pet: 1 })),
  tt('wi10', '소원을 비는', '마을', 'wish', 10, { goldP: 1 }, '소원 10번'), tt('wi100', '분수의 단골인', '마을', 'wish', 100, { goldP: 2, expP: 1 }, '소원 100번'),
  tt('jack', '대박이 난', '마을', 'jackpot', 1, { goldP: 3 }, '분수에서 대박 (아주 드묾)'),
  tt('dq10', '미션을 해결하는', '미션', 'daily', 10, { goldP: 1 }, '일일 미션 10개'), tt('dq100', '마을의 해결사인', '미션', 'daily', 100, { goldP: 2, expP: 2 }, '일일 미션 100개'),
  ...[[1, '주간 미션을 처음 끝낸', 1], [2, '두 주를 성실히 보낸', 1], [4, '한 달을 꾸준히 보낸', 2], [8, '두 달을 성실하게 보낸', 4], [12, '석 달을 함께한', 4], [16, '넉 달을 함께한', 4],
    [20, '다섯 달을 함께한', 4], [24, '반년을 함께한', 4], [28, '일곱 달을 함께한', 4], [32, '여덟 달을 함께한', 4], [36, '아홉 달을 함께한', 4], [40, '마을의 터줏대감인', 4]]
    .map(([n, nm, a]) => tt('wb' + n, nm, '미션', 'weekBox', n, { atkP: a }, `주간 미션 ${n}회 클리어`)),   // 2026-11-27 사용자: 주간 미션 클리어 칭호 (공격력, 합 +44%)
  tt('give1', '마을을 함께 짓는', '마을', 'give', 1, { hpP: 1 }, '공동 건설에 기부'), tt('give50', '마을의 기둥인', '마을', 'give', 50, { goldP: 2, hpP: 2 }, '공동 건설 기부 50번'),
  tt('live1', '방송을 함께 본', '마을', 'live', 1, { expP: 1 }, '방송 중에 마을에 들름'), tt('live10', '방송의 단골인', '마을', 'live', 10, { expP: 2, goldP: 2 }, '방송 중에 10일 들름'),
  tt('day7', '일주일을 함께한', '마을', 'days', 7, { expP: 1 }, '7일 접속'), tt('day30', '한 달을 함께한', '마을', 'days', 30, { expP: 3 }, '30일 접속'),
  tt('job10', '카페에서 일하는', '마을', 'job', 10, { goldP: 1 }, '카페 알바 10번'), tt('job100', '바리스타가 된', '마을', 'job', 100, { goldP: 2, spdP: 2 }, '카페 알바 100번'),
  tt('chief', '마을을 지키는', '마을', 'adm', 1, { hpP: 3 }, '치복 온라인 관리자'),
  // ── 2026-11-30 사용자: 생활 칭호 많이 (효과는 미미하게)
  tt('tr500', '나무꾼의 손을 가진', '생활', 'trees', 500, { lucky: .02 }, '나무 500그루 베기'), tt('tr3000', '숲의 주인인', '생활', 'trees', 3000, { lucky: .03, woodSpd: .5 }, '나무 3,000그루 베기'),
  tt('rk500', '돌을 다루는', '생활', 'rocks', 500, { lucky: .02 }, '바위 500번 캐기'), tt('rk3000', '산을 깎는', '생활', 'rocks', 3000, { lucky: .03, mineSpd: .5 }, '바위 3,000번 캐기'),
  tt('cs1000', '찌를 오래 바라본', '생활', 'cast', 1000, { fishZ: .5 }, '낚시 1,000번 던지기'), tt('cs5000', '물때를 읽는', '생활', 'cast', 5000, { fishZ: 1 }, '낚시 5,000번 던지기'),
  tt('pl1000', '씨앗을 사랑하는', '생활', 'plant', 1000, { lucky: .02 }, '씨앗 1,000번 심기'), tt('cr2000', '들판을 일구는', '생활', 'crops', 2000, { lucky: .03 }, '작물 2,000번 수확'),
  tt('jb500', '카페의 기둥인', '생활', 'job', 500, { cafeP: 1 }, '카페 알바 500번'), tt('jb2000', '카페의 전설인', '생활', 'job', 2000, { cafeP: 2 }, '카페 알바 2,000번'),
  tt('gs1000', '손님을 반기는', '생활', 'guest', 1000, { cafeP: 1 }, '카페 손님 1,000명'),
  tt('lk100', '운이 좋은', '생활', 'lucky', 100, { lucky: .02 }, '생활 대박 100번'), tt('lk1000', '대박이 익숙한', '생활', 'lucky', 1000, { lucky: .05 }, '생활 대박 1,000번'),
  tt('lu10', '미끼를 아는', '생활', 'lureUse', 10, { fishZ: .5 }, '특수 미끼 · 비료 10번 켜기'),
  tt('crp100', '손재주가 좋은', '제작 · 요리', 'crP', 100, { lxAll: .5 }, '가공품 100개 만들기'), tt('crp1000', '공방의 장인인', '제작 · 요리', 'crP', 1000, { lxAll: 1 }, '가공품 1,000개 만들기'),
  tt('crf10', '가구를 짜는', '제작 · 요리', 'crF', 10, { furnSpd: .5 }, '가구 10개 만들기'), tt('crf100', '집을 꾸미는', '제작 · 요리', 'crF', 100, { furnSpd: 1 }, '가구 100개 만들기'),
  tt('cra10', '보석을 깎는', '제작 · 요리', 'crA', 10, { accSpd: .5 }, '장신구 10개 만들기'), tt('cra100', '세공의 달인인', '제작 · 요리', 'crA', 100, { accSpd: 1 }, '장신구 100개 만들기'),
  tt('crd50', '아낌없이 분해하는', '제작 · 요리', 'crD', 50, { lucky: .01 }, '장신구 50개 분해'),
  tt('prf100', '칼질이 능숙한', '제작 · 요리', 'prepF', 100, { lucky: .01 }, '생선 100번 손질'), tt('prc100', '채소를 다듬는', '제작 · 요리', 'prepC', 100, { lucky: .01 }, '작물 100번 손질'),
  tt('fu10', '배부른', '제작 · 요리', 'foodUse', 10, { cookSpd: .5 }, '요리 10번 먹기'), tt('fu100', '미식가인', '제작 · 요리', 'foodUse', 100, { cookSpd: 1 }, '요리 100번 먹기'),
  tt('ldc1', '전설을 요리한', '제작 · 요리', 'ldCook', 1, { cookSpd: .3 }, '전설 요리 1번 만들기'), tt('ldc30', '전설의 주방장인', '제작 · 요리', 'ldCook', 30, { cookSpd: 1 }, '전설 요리 30번 만들기'),
  tt('lde10', '전설을 맛본', '제작 · 요리', 'ldEat', 10, { lxAll: .5 }, '전설 요리 10번 먹기'), tt('lde100', '전설로 배를 채운', '제작 · 요리', 'ldEat', 100, { lxAll: 1 }, '전설 요리 100번 먹기'),
  { ...tt('ldr10', '비밀 레시피를 찾는', '제작 · 요리', 'ldr', 10, { lucky: .02 }, '숨겨진 레시피 10개 찾기'), f: c => Object.keys(c.life?.ldr || {}).filter(ldHidden).length },
  { ...tt('ldr30', '서른 가지 비밀을 아는', '제작 · 요리', 'ldr', 30, { lucky: .05, cookSpd: 1 }, '숨겨진 레시피 30개 찾기'), f: c => Object.keys(c.life?.ldr || {}).filter(ldHidden).length },
  { ...tt('ldr45', '모든 비밀을 아는', '제작 · 요리', 'ldr', 45, { lucky: .07, cookSpd: 1.5 }, '숨겨진 레시피 45개 모두 찾기'), f: c => Object.keys(c.life?.ldr || {}).filter(ldHidden).length },   // 2026-12-04 곡물 레시피 15개가 더해짐
  ...LD_TITLES(),
  tt('guildWork1', '첫 납품을 마친', '모험가 길드', 'guildWork', 1, { lootP: .2 }, '플레이어 의뢰 물품 1회 제출'),
  tt('guildWork10', '의뢰를 해결하는', '모험가 길드', 'guildWork', 10, { lootP: .3 }, '플레이어 의뢰 물품 10회 제출'),
  tt('guildWork50', '길드가 믿고 맡기는', '모험가 길드', 'guildWork', 50, { lootP: .5 }, '플레이어 의뢰 물품 50회 제출'),
  tt('guildWork100', '백 건의 약속을 지킨', '모험가 길드', 'guildWork', 100, { lootP: .7 }, '플레이어 의뢰 물품 100회 제출'),
  tt('guildClaim1', '첫 의뢰품을 받은', '모험가 길드', 'guildClaim', 1, { lootP: .2 }, '내가 건 의뢰의 물품 1회 수령'),
  tt('guildClaim10', '모험가에게 일을 맡기는', '모험가 길드', 'guildClaim', 10, { lootP: .3 }, '내가 건 의뢰의 물품 10회 수령'),
  tt('guildClaim50', '길드의 큰손인', '모험가 길드', 'guildClaim', 50, { lootP: .8 }, '내가 건 의뢰의 물품 50회 수령'),
  // 2026-12-20 🗼 무한의 탑: 처음 오른 층(cnt.twBest, 주가 바뀌어도 남음) · 한 주에 30F 깬 횟수(cnt.tw30w) (칭호 선택권은 전체 칭호에서 고름)
  tt('tw10', '탑에 첫발을 들인', '무한의 탑', 'twBest', 10, { hpP: 2 }, '무한의 탑 10층 처음 깨기'),
  tt('tw20', '탑 중턱에 오른', '무한의 탑', 'twBest', 20, { atkP: 2 }, '무한의 탑 20층 처음 깨기'),
  tt('tw30', '구름 위를 걷는', '무한의 탑', 'twBest', 30, { atkP: 2, bossP: 3 }, '무한의 탑 30층 처음 깨기'),
  tt('tw40', '탑 꼭대기에 선', '무한의 탑', 'twBest', 40, { atkP: 3, bossP: 4, critD: 4 }, '무한의 탑 40층 처음 깨기'),
  // 👑 2026-12-28 사용자: 한 사람만 갖는 유일 칭호 (own = 주인, 그림 game-titleart.js uq, 주는 곳 index.js UQ_OWN, lim = 칭호 선택권에서 뺌)
  ...(!UQ_ON ? [] : [
  { ...tt('first200', '최초의 패왕', '유일', 'uq200', 1, { atkP: 1 }, '사냥 200레벨을 가장 먼저 달성'), lim: 1, sp: 'uq', uq: 'sword', own: '민대21' },
  { ...tt('first700', '전설의 명장', '유일', 'uq700', 1, { lucky: .01 }, '생활 레벨 700을 가장 먼저 달성'), lim: 1, sp: 'uq', uq: 'master', own: '민들래' },
  ]),
  // 🎄 2026-12-24 사용자: 크리스마스 한정 칭호 (선물 상자는 이벤트 때만 나옴 → 그 뒤엔 못 얻음, lim = 칭호 선택권에서도 뺌)
  { ...tt('xmday', '2026 크리스마스를 함께한', '유일', 'xmDay', 1, { xpAll: 2 }, '2026년 12월 25일에 접속하기 (특별 칭호)'), lim: 1, sp: 'xmas' },   // 이름표가 빨간 바탕 + 크리스마스 장식 (화면 XMT)
  { ...tt('xm10', '선물을 기다린', '이벤트', 'xmBox', 10, { goldP: 1, lootP: 1 }, '크리스마스 선물 상자 10개 열기'), lim: 1 },
  { ...tt('xm20', '얼음낚시를 즐기는', '이벤트', 'xmBox', 20, { fishSpd: 2, growSpd: 2 }, '크리스마스 선물 상자 20개 열기'), lim: 1 },
  { ...tt('xm30', '트리를 구해 온', '이벤트', 'xmBox', 30, { woodSpd: 2, mineSpd: 2 }, '크리스마스 선물 상자 30개 열기'), lim: 1 },
  { ...tt('xm40', '장난감 공방의', '이벤트', 'xmBox', 40, { furnSpd: 2, accSpd: 2, cookSpd: 2 }, '크리스마스 선물 상자 40개 열기'), lim: 1 },
  { ...tt('xm50', '산타의 단골인', '이벤트', 'xmBox', 50, { atkP: 1, lootP: 2, lucky: .05 }, '크리스마스 선물 상자 50개 열기'), lim: 1 },
  tt('tw30w10', '매주 탑을 오르는', '무한의 탑', 'tw30w', 10, { atkP: 1, bossP: 2 }, '한 주에 무한의 탑 30층 깨기 10번'),
];
export const titleOf = id => TITLES.find(x => x.id === id);
export const titleName = id => titleOf(id)?.n || '';
export const titleProg = (c, x) => (x.f ? x.f(c) : ['lv', 'str', 'dex', 'int', 'luk'].includes(x.k) ? c[x.k] : x.k === 'adm' ? (c._adm ? 1 : 0) : c.life?.cnt?.[x.k] || 0);
// 새로 깬 칭호를 life.titles 에 넣고, 새로 생긴 것 목록을 돌려줌
export function checkTitles(c) {
  const got = []; for (const x of TITLES) if (!c.life.titles.includes(x.id) && titleProg(c, x) >= x.v) { c.life.titles.push(x.id); got.push(x.id); }
  return got;
}
const addFx = (fx, o) => { for (const [k, v] of Object.entries(o)) fx[k] = Math.round(((fx[k] || 0) + v) * 100) / 100; };
// 스킨 보유 효과 합계 (c.hats 에 가진 머리 장식 id 와 'eye:눈id')
export function skinFx(c) {
  const fx = {}, own = Array.isArray(c.hats) ? c.hats : [];
  const add = (it, key) => { if (it.fx && own.includes(key)) addFx(fx, it.raid ? rskFx(it.fx, rskLv(rskCount(c, key))) : it.fx); };   // 레이드 스킨은 레벨만큼 세짐
  for (const h of HATS) add(h, h.id);
  for (const e of EYE_SKINS) add(e, 'eye:' + e.id);
  for (const s of SUITS) add(s, 'suit:' + s.id);
  for (const w of WSKINS) add(w, wskKey(w));
  for (const a of ACCS) add(a, 'acc:' + a.id);   // 2026-11-26 악세사리
  if (palSetOn(c)) addFx(fx, { goldP: PAL_SET.gold });   // 2026-11-23 팔라딘 세트 효과
  addFx(fx, mwFx(c));   // 2026-12-04 거울 마녀 스킨 옵션
  return fx;
}

// ═════ 2026-12-04 사용자: 🪞 거울 마녀 스킨 — 레이드 보상 '거울 조각'(life.mws)으로 6부위를 사고, 조각 1개로 옵션 바꾸기 · 강화(Lv.7까지) ═════
//   저장 life.mwk = { 부위: { lv, o: [[옵션, 굴림 0~1, 세기 단계]…], p: 바꿀 후보(고르기 전) } }. 효과는 그 부위를 가지고만 있으면 붙음 (다른 스킨과 같음)
//   옵션 값 = (최소 + (최대 − 최소) × 굴림) × 세기 단계 ÷ 4. Lv.7(세기 4)의 최대 = 다른 레이드 스킨 만렙(Lv.10)의 같은 효과 한 줄 값
export const MW_PARTS = [['hat', '모자', 'mirror'], ['eyes', '눈', 'eye:mirror'], ['suit', '옷', 'suit:mirror'], ['sword', '검', 'wsk:sword:mirror'], ['bow', '활', 'wsk:bow:mirror'], ['staff', '지팡이', 'wsk:staff:mirror']];
export const MW_KEY = Object.fromEntries(MW_PARTS.map(([p, , k]) => [p, k]));
export const MW_SKIN = {
  cost: 1,                                       // 사기 · 옵션 바꾸기 · 강화 모두 거울 조각 1개
  max: 7,
  rate: [0, .7, .5, .35, .25, .15, .08],         // 강화 성공 확률: rate[지금 레벨] (Lv.1→2 70% … Lv.6→7 8%). 실패해도 레벨은 그대로 (조각만 사라짐)
  lines: [0, 1, 2, 2, 3, 3, 4, 4],               // 레벨별 옵션 줄 수 (Lv.2 · 4 · 6에 한 줄씩)
  tier: [0, 1, 1, 2, 2, 3, 3, 4],                // 레벨별 옵션 세기 단계 (Lv.3 · 5 · 7에 세짐)
  fix: .5,                                       // 세기가 오를 때 이미 있던 줄도 반 단계 올려 줌 (조금 보정)
  drop2: .3,                                     // 레이드 보상: 거울 조각 1개 + 30% 확률로 1개 더
};
const MO = (n, u, lo, hi, g) => ({ n, u, lo, hi, g });
export const MW_OPT = {   // [이름, 단위, Lv.7 한 줄 최소, 최대, 묶음]. 2026-12-04 사용자: 풀세트 풀강화 평균이 다른 레이드 세트 만렙(드래곤 · 오우거 · 서리 평균)과 비슷하게 → 예전 값 × 0.55 · 2026-12-04 사용자: 가장 큰 숫자(최대 체력 24.2%)를 4%로 두고 모두 같은 비율(× 4/24.2)로 줄임 → 그 2배로 올리고 숫자를 깔끔하게 (표는 소수 한 자리)
  atkP: MO('공격력', '%', 2, 4, '전투'), hpP: MO('최대 체력', '%', 4, 8, '전투'), defP: MO('방어', '%', 3, 6, '전투'), crit: MO('치명타 확률', '%p', 1, 2, '전투'),
  critD: MO('치명타 피해', '%', 0.5, 1, '전투'), aspd: MO('공격 속도', '%', 1, 2, '전투'), sp: MO('필살기 확률', '%p', 0.3, 0.6, '전투'), bossP: MO('보스 피해', '%', 2.5, 5, '전투'),
  eva: MO('회피', '%p', 0.5, 1, '전투'), spdP: MO('이동 속도', '%', 1, 2, '전투'), expP: MO('사냥 경험치', '%', 2.5, 5, '사냥'), goldP: MO('사냥 골드', '%', 2.5, 5, '사냥'),
  fishP: MO('물고기 값', '%', 1, 2, '생활'), farmP: MO('작물 값', '%', 1, 2, '생활'), lucky: MO('생활 대박 확률', '%', 0.1, 0.2, '생활'), lxAll: MO('생활 경험치', '%', 2.5, 5, '생활'),
  fishSpd: MO('낚시 속도', '%', 2, 4, '생활'), woodSpd: MO('벌목 속도', '%', 2, 4, '생활'), mineSpd: MO('채광 속도', '%', 2, 4, '생활'), growSpd: MO('작물 성장 속도', '%', 2, 4, '생활'),
  furnSpd: MO('가구 제작 속도', '%', 2, 4, '생활'), accSpd: MO('장신구 제작 속도', '%', 2, 4, '생활'), cookSpd: MO('요리 제작 속도', '%', 2, 4, '생활'), lootP: MO('전리품 확률', '%', 1, 2, '생활'),
  cafeP: MO('카페 알바비 · 팁', '%', 2.5, 5, '생활'),
};
export const MW_OPT_KEYS = Object.keys(MW_OPT);
export const mwLines = lv => MW_SKIN.lines[Math.max(0, Math.min(MW_SKIN.max, lv | 0))];
export const mwTier = lv => MW_SKIN.tier[Math.max(0, Math.min(MW_SKIN.max, lv | 0))];
export const mwVal = (k, r, t) => { const O = MW_OPT[k]; if (!O) return 0; return Math.round((O.lo + (O.hi - O.lo) * Math.max(0, Math.min(1, r))) * Math.min(4, t) / 4 * 100) / 100; };
export const mwRange = (k, t) => [mwVal(k, 0, t), mwVal(k, 1, t)];
export function mwRoll(n, t, rnd = Math.random, not = []) {   // 서로 다른 옵션 n줄 (같은 부위 안에서 겹치지 않음)
  const pool = MW_OPT_KEYS.filter(k => !not.includes(k)), out = [];
  for (let i = 0; i < n && pool.length; i++) { const k = pool.splice(Math.floor(rnd() * pool.length), 1)[0]; out.push([k, Math.round(rnd() * 1000) / 1000, t]); }
  return out;
}
export function mwFx(c) {
  const fx = {}, W = c?.life?.mwk, own = Array.isArray(c?.hats) ? c.hats : []; if (!W) return fx;
  for (const [p, , key] of MW_PARTS) { const it = W[p]; if (!it || !own.includes(key)) continue;
    for (const [k, r, t] of it.o || []) if (MW_OPT[k]) fx[k] = Math.round(((fx[k] || 0) + mwVal(k, r, t)) * 100) / 100; }
  return fx;
}
// ───────── 📚 도감 센터 (2026-11-20): 물고기 · 스킨 도감은 모은 수 5개마다 효과, 뱃지(이름 왼쪽, 효과 없음) ─────────
export const DEX_STEP = 5;
export const DEX_DONE = { fish: { fishLg: 20 }, crop: { farmLg: 20 } };   // 2026-12-01 사용자: 물고기 · 작물 도감을 다 채우면 전설 확률 ×1.2 (lureFish · lureCrop가 mod.legend로)
// 단계마다 더해지는 효과 (5개 → 첫 번째, 10개 → 두 번째까지 …). 각 13단계 (물고기 69종 · 스킨 65개)
const SKIN_DEX_CYCLE = [{ hpP: 1 }, { atkP: 1 }, { goldP: 1 }, { defP: 1 }, { crit: 1 }, { hpP: 2 }, { atkP: 2 }, { goldP: 2 }, { defP: 2 }];   // 2026-11-21 사용자 요청: 스킨 도감·테마 효과에 경험치는 넣지 않음
export const DEX_FX = {
  // 2026-12-01 사용자: 사냥 효과(골드 · 경험치) 빼고 낚시 · 농사 효과만 (물고기 · 작물 값은 맨 끝 lifePriceNerf가 × LIFE_PRICE_K). 다 채우면 DEX_DONE (전설 확률)
  fish: [{ fishP: 5 }, { fishSpd: 2 }, { lxFish: 2 }, { fishP: 5 }, { fishSpd: 2 }, { lxFish: 3 }, { fishP: 8 }, { fishSpd: 3 }, { lxFish: 3 }, { fishP: 8 }, { fishSpd: 3 }, { lxFish: 4 }, { fishP: 10, fishSpd: 3 }],
  crop: [{ farmP: 5 }, { growSpd: 2 }, { lxFarm: 2 }, { farmP: 8 }, { growSpd: 3 }, { lxFarm: 3 }, { farmP: 10 }, { farmP: 10, growSpd: 3 }],   // 2026-11-20 작물 40종 → 8단계
  // 2026-11-21 스킨샵 스킨 수에 맞춰 단계가 저절로 늘어남 (스킨 수 ÷ 5단계, 효과는 아래 순서를 되풀이). 지금 47개 → 9단계
  get skin() { const n = Math.floor(DEX_SKINS().length / DEX_STEP); return Array.from({ length: n }, (_, i) => SKIN_DEX_CYCLE[i % SKIN_DEX_CYCLE.length]); },
};
// 🎨 테마 스킨 (2026-11-21 개편): 6부위(모자·눈·의상·검·활·지팡이) 세트는 개수로 세지 않고, 한 테마를 다 모으면 그 테마 효과 (효과는 임시)
export const SKIN_THEMES = [
  { id: 'rdragon', n: '레드 드래곤', g: '레이드', fx: { atkP: 3, bossP: 5 } },
  { id: 'ogre', n: '오우거', g: '레이드', fx: { hpP: 4, defP: 3 } },
  { id: 'lich', n: '서리 해골 군주', g: '레이드', fx: { frz: 6, atkP: 2 } },   // 2026-11-22 세트 효과 = 빙결 (공격 6%로 적을 잠깐 얼림, 레이드에서는 그 공격 +30%). 경험치 없음
  { id: 'fishking', n: '낚시왕', g: '낚시점', fx: { fishP: 5, fishZ: 2 } },
  { id: 'mineking', n: '채굴왕', g: '채석장', fx: { defP: 3, goldP: 3 } },
  { id: 'santa', n: '산타', g: '크리스마스 2026', fx: { atkP: 1, lootP: 1 } },
  { id: 'lumberking', n: '벌목왕', g: '벌목소', fx: { atkP: 3, goldP: 3 } },
  { id: 'enhking', n: '강화왕', g: '대장간', fx: { atkP: 2 } },   // 2026-11-24 사용자: 강화왕 세트 효과 공격력 +2%
  { id: 'farmking', n: '농사왕', g: '텃밭 창고', fx: { farmP: 5, goldP: 2 } },
  { id: 'huntking', n: '사냥왕', g: '사냥꾼 쉼터', fx: { atkP: 2, bossP: 3, crit: 1 } },
  { id: 'bingom', n: '빙고 마스터', g: '이벤트 상점', fx: { goldP: 3, hpP: 2 } },
  { id: 'maid', n: '알바왕', g: '카페', fx: { goldP: 2, hpP: 1, crit: 1 } },   // 2026-11-22 경험치 없음
];
export const themeKeys = id => kingKeys(id);
// 2026-11-22 세트 이펙트(등 뒤 문양)는 입은 스킨이 아니라 '모은' 스킨으로: 그 세트 6부위 중 AURA_NEED개를 가지면 열리고, 캐릭터창 → 스킨에서 따로 고름 (life.aura, '' = 없음)
// 2026-11-25 사용자: 레이드에 마을 주민 3~5명이 도와주러 옴 (스킨 세트·전직 무작위, 세기 = 참가자 평균 초당 피해, 순위·인원 보너스에는 안 들어감). on: false면 안 옴
export const RAID_HELP = { on: true, min: 3, max: 3, pow: [.9, 1.1], spd: 4, melee: 11.2, far: [14.5, 17.5], move: [5e3, 9e3], js: [22e3, 38e3], jsFirst: [8e3, 20e3] };
export const AURA_SETS = { santa: '산타', mirror: '거울 마녀', wind: '바람의 정령', cheetah: '치타 헌터', mecha: '메카', winter: '겨울 준비', rdragon: '레드 드래곤', ogre: '오우거', lich: '서리 해골 군주', fishking: '낚시왕', farmking: '농사왕', huntking: '사냥왕', magic: '마법소녀', cyber: '사이버 전사', bingom: '빙고 마스터', maid: '알바왕', lumberking: '벌목왕', paladin: '팔라딘', warlock: '워록', wildhunter: '와일드헌터', yeomra: '염라', rapid: '래피드슈터', strength: '스트랭스' }, AURA_DEV = new Set(['yeomra', 'rapid', 'strength']), AURA_NEED = 3;   // AURA_DEV = 공개 전 (관리자만)
export const auraGot = (hats, id) => { const own = Array.isArray(hats) ? hats : []; return kingKeys(id).filter(k => own.includes(k)).length; };
export const auraOk = (hats, id) => Object.hasOwn(AURA_SETS, id) && auraGot(hats, id) >= AURA_NEED;
export const themeGot = (c, id) => { const own = Array.isArray(c.hats) ? c.hats : []; return themeKeys(id).filter(k => own.includes(k)).length; };
export const themeDone = (c, id) => themeGot(c, id) >= themeKeys(id).length;
const THEME_IDS = new Set(SKIN_THEMES.map(t => t.id));
// 숫자로 세는 스킨 도감 = 스킨샵에서 파는 낱개 스킨만 (테마 · 레이드 · 보상 · 무료 스킨은 빼고)
// 2026-12-24 사용자: 모자 · 눈 · 의상 · 무기 스킨도 악세사리 · 헤어처럼 살수록 두 배 (탭마다 따로, 2만 → 최대 1억). 파는 스킨만 셈 (레이드 · 보상 스킨은 안 셈). 표의 price는 이제 '파는 것인지'와 목록 순서로만 씀 (0 = 무료)
export const SKIN_TABS = { hat: () => HATS.map(x => [x.id, x]), eye: () => EYE_SKINS.map(x => ['eye:' + x.id, x]), suit: () => SUITS.map(x => ['suit:' + x.id, x]), wsk: () => WSKINS.map(x => [wskKey(x), x]) };
export const skinTabOf = key => (key.startsWith('eye:') ? 'eye' : key.startsWith('suit:') ? 'suit' : key.startsWith('wsk:') ? 'wsk' : 'hat');
const shopSkin = x => (x.price || 0) > 0 && !x.raid && !x.fk;
export const skinOwned = (hats, tab) => { const own = new Set(Array.isArray(hats) ? hats : []); return SKIN_TABS[tab]().filter(([k, x]) => shopSkin(x) && own.has(k)).length; };
export const skinCost = (hats, tab) => Math.min(STYLE_MAX, 20000 * 2 ** skinOwned(hats, tab));   // 그 탭에서 다음에 살 값
const saleSkin = s => (s.price || 0) > 0 && Object.keys(s.fx || {}).length > 0 && !s.raid && !s.fk && !THEME_IDS.has(s.id);   // 효과 없는 스킨(2026-12-24 눈 13종)은 도감에서도 안 셈
export const DEX_SKINS = () => [...HATS.filter(saleSkin).map(h => h.id), ...EYE_SKINS.filter(saleSkin).map(e => 'eye:' + e.id), ...SUITS.filter(saleSkin).map(x => 'suit:' + x.id), ...WSKINS.filter(saleSkin).map(wskKey)];
export const dexFishGot = c => FISH_LIST.filter(f => c.life?.cnt?.['fc_' + f.id] || c.life?.cnt?.['lf_' + f.id]);
export const dexSkinGot = c => { const own = Array.isArray(c.hats) ? c.hats : []; return DEX_SKINS().filter(k => own.includes(k)); };
export const dexCropGot = c => CROP_LIST.filter(x => c.life?.cnt?.['cc_' + x.id]);
export const dexN = (c, k) => (k === 'fish' ? dexFishGot(c) : k === 'crop' ? dexCropGot(c) : dexSkinGot(c)).length;
export function dexFx(c) {
  const fx = {};
  for (const k of ['fish', 'crop', 'skin']) { const st = Math.floor(dexN(c, k) / DEX_STEP); DEX_FX[k].slice(0, st).forEach(o => addFx(fx, o)); }
  for (const t of SKIN_THEMES) if (themeDone(c, t.id)) addFx(fx, t.fx);   // 🎨 테마 다 모으면
  for (const [k, n, o] of [['fish', FISH_LIST.length, DEX_DONE.fish], ['crop', CROP_LIST.length, DEX_DONE.crop]]) if (dexN(c, k) >= n) addFx(fx, o);   // 2026-12-01 도감 다 채우면 전설 확률
  return fx;
}
// 뱃지: 이름 왼쪽에 다는 작은 그림 (효과 없음). life.badge = 단 뱃지 id
export const MON_BADGE = { mon: 100, boss: 10 };
export const BADGES = [
  { id: 'leaf', n: '새내기 뱃지', g: '기본', d: '치복 온라인 주민이라면 누구나' },
  { id: 'rdragon', n: '레드 드래곤 뱃지', g: '레이드', d: '레드 드래곤 레이드 스킨 6개를 모두 모으기', raid: 'rdragon' },
  { id: 'ogre', n: '오우거 뱃지', g: '레이드', d: '오우거 레이드 스킨 6개를 모두 모으기', raid: 'ogre' },
  { id: 'lich', n: '서리 해골 군주 뱃지', g: '레이드', d: '서리 해골 군주 레이드 스킨 6개를 모두 모으기', raid: 'lich' },
  { id: 'bingo', n: '빙고 뱃지', g: '미니 게임', d: '빙고 10번 성공', bingo: 10 },
  { id: 'jump', n: '점프 뱃지', g: '미니 게임', d: '점프 레이스 완주', jump: 1 },   // 2026-11-24   // 2026-11-21
  ...FISH_LIST.map(f => ({ id: 'f_' + f.id, n: `${f.n} 뱃지`, g: f.sea ? '바다 물고기' : '민물 물고기', d: `${f.n} 낚기`, fish: f.id })),
  ...CROP_LIST.map(x => ({ id: 'c_' + x.id, n: `${x.n} 뱃지`, g: '작물', d: `${x.n} 수확하기`, crop: x.id })),   // 2026-11-20
  // 2026-11-21 몬스터 뱃지: 일반 몬스터는 100마리, 보스는 10마리 잡으면 (서버 hunt.js가 cnt.mk_종류로 셈)
  ...Object.values(MONS).map(m => ({ id: 'm_' + m.k, n: `${m.n} 뱃지`, g: '몬스터', d: `${m.n} ${MON_BADGE.mon}마리 잡기`, mon: m.k, need: MON_BADGE.mon })),
  ...FIELDS.map(f => ({ id: 'm_' + f.boss.k, n: `${f.boss.n} 뱃지`, g: '보스', d: `${f.boss.n} ${MON_BADGE.boss}번 잡기`, mon: f.boss.k, need: MON_BADGE.boss })),
  // 2026-12-03 사용자: 요리 뱃지 — 일반 요리는 먹어 보면 (대용량도 침), 숨겨진 전설 요리는 레시피를 찾으면 (찾기 전엔 도감에도 안 보임 hide)
  ...LD_ACC.food.filter(F => !F.big).map(F => ({ id: 'fd_' + F.id, n: `${F.n} 뱃지`, g: '요리', d: `${F.n} 먹어 보기`, food: F.id })),
  ...LDISH_T.map(d => ({ id: 'ld_' + d.id, n: `${d.n} 뱃지`, g: '전설 요리', d: `숨겨진 레시피 「${d.n}」 찾기`, ldish: d.id, hide: 1 })),
];
export const BADGE_GROUPS = ['기본', '레이드', '미니 게임', '몬스터', '보스', '민물 물고기', '바다 물고기', '작물', '요리', '전설 요리'];
export const badgeOf = id => BADGES.find(b => b.id === id);
export const hasBadge = (c, id) => { const b = badgeOf(id); if (!b) return false;
  if (b.raid) return raidSet(b.raid).every(k => (c.hats || []).includes(k));
  if (b.fish) return !!(c.life?.cnt?.['fc_' + b.fish] || c.life?.cnt?.['lf_' + b.fish]);
  if (b.crop) return !!c.life?.cnt?.['cc_' + b.crop];
  if (b.mon) return (c.life?.cnt?.['mk_' + b.mon] || 0) >= b.need;
  if (b.bingo) return (c.life?.cnt?.bingo || 0) >= b.bingo;
  if (b.jump) return (c.life?.cnt?.jumpClear || 0) >= b.jump;
  if (b.food) return !!(c.life?.cnt?.['fu_' + b.food] || c.life?.cnt?.['fu_' + b.food + '_big']);   // 2026-12-03
  if (b.ldish) return !!c.life?.ldr?.[b.ldish];
  return true; };
export const ldStack = (c, x) => (x?.stack ? Math.max(1, Math.floor(c?.life?.cnt?.[x.k] || 0)) : 1);   // 2026-11-27 전설 요리 칭호 = 먹은 횟수만큼
export const titleFxOf = (c, x) => { const n = ldStack(c, x); if (n === 1) return x?.fx || {}; const o = {}; for (const [k, v] of Object.entries(x.fx || {})) o[k] = Math.round(v * n * 100) / 100; return o; };
export function titleFx(c) { const fx = {}; for (const id of c.life?.titles || []) { const x = titleOf(id); if (x) addFx(fx, titleFxOf(c, x)); } return fx; }
// 효과 합계: 가진 칭호 전부 + 지금 버프 + 장비 옵션(방어구 3칸 + 지금 클래스 무기)
export function statFx(c) {
  const fx = titleFx(c); addFx(fx, gmFx(c)); addFx(fx, petOwnFx(c));   // 2026-12-13 펫 외형 보유 효과   // 2026-11-30 🍽️ 미식 스펙 (전설 요리를 먹어 쌓인 영구 효과)
  addFx(fx, skinFx(c));   // 스킨 보유 효과
  addFx(fx, dexFx(c));    // 도감 효과 (물고기 · 스킨 5개마다)
  addFx(fx, buffFx(c));   // 버프 · 쿠폰 · 마을 전체 효과
  addFx(fx, gearFx(c));   // 장비 옵션
  addFx(fx, furnFxC(c));  // 2026-11-25 설치한 가구 (pureFx에는 없음 → 레이드 · 황금 던전 빠짐)
  addFx(fx, foodFx(c));   // 2026-11-25 요리 버프 (pureFx에는 없음)
  addFx(fx, petFx(c));    // 2026-12-04 🐾 펫 능력 (켜져 있을 때만, pureFx에는 없음)
  if (fx.xm) for (const [k, m] of [['fishSpd', XMAS.spd], ['growSpd', XMAS.spd], ['lootP', XMAS.loot]]) fx[k] = Math.round(((100 + (fx[k] || 0)) * m - 100) * 100) / 100;   // 🎄 크리스마스: 낚시 · 작물 성장 속도 ×1.5 · 전리품 확률 ×2 (다른 효과를 다 더한 뒤 곱함)
  return fx;
}
export function buffFx(c) {
  const fx = {}, b = c.life?.buff;
  if (c.gfx) addFx(fx, c.gfx);   // 마을 전체 효과 (사건 · 방송 · 공동 건설)
  if (b && b.until > Date.now() && BUFFS[b.k]) addFx(fx, b.fx || BUFFS[b.k].fx);   // 2026-11-23 분수 버프는 받을 때 세기(fx)를 같이 저장
  if (c.life?.wbl > Date.now()) addFx(fx, WISH_BLESS.fx);   // 📘 분수의 축복 (빌 때마다 3분)
  if (c.life?.sauB > Date.now()) addFx(fx, SAUNA.fx);   // ♨️ 사우나 효과 (2026-11-28)
  if (c.life?.mdB > Date.now()) addFx(fx, starOf(c).fx);   // 🌟 민대21의 응원 (2026-11-28)
  for (const k in COUPONS) if (cpnLeft(c, k) > 0) addFx(fx, COUPONS[k].fx);   // 🎟️ 이벤트 상점 쿠폰
  return fx;
}
// 2026-11-23 사용자: 황금 던전은 기간제 버프를 하나도 안 씀 → 능력치·장비(옵션)·스킨·칭호·도감처럼 영구로 오른 것만
// 빠지는 것: 분수 버프·황금기·축복 · 이벤트 쿠폰 · 마을 전체 효과(사건·방송·공동 건설) · 초보자 버프 · 전투 중 버프 스킬(전투 함성·매의 눈 등)
export function pureFx(c) { const fx = titleFx(c); addFx(fx, gmFx(c)); addFx(fx, petOwnFx(c)); addFx(fx, skinFx(c)); addFx(fx, dexFx(c)); addFx(fx, gearFx(c)); return fx; }
export function towerPureFx(c) { const fx = titleFx(c); addFx(fx, petOwnFx(c)); addFx(fx, skinFx(c)); addFx(fx, dexFx(c)); addFx(fx, gearFx(c)); return fx; }   // 2026-12-20 무한의 탑: pureFx에서 미식 스펙(음식으로 오른 능력)도 뺌
export function gdgDerive(c) { const D = derive(c, { fx: pureFx(c), nb: false }); D.skills = D.skills.filter(k => k.s.k !== 'buff' && k.s.k !== 'awake'); return D; }
export function gearFx(c) { const fx = {}; for (const s of [...ARMOR_SLOTS, CLASSES[c.cls] ? c.cls : 'sword']) addFx(fx, Object.fromEntries(c.equip?.[s]?.o || [])); addFx(fx, accFx(c)); return fx; }   // 2026-11-25 장신구도 장비처럼 (사냥 · 레이드 · 황금 던전)
// ── 2026-11-25 장신구 (생활 4단계): 장착한 장신구 옵션 합 → 옵션마다 장신구 상한(09 cap) → 기존 효과 키. 기존 최종 상한(치명 70% · 회피 45% 등)은 derive가 그대로
//    실물 데이터는 서버가 mk_items에서 읽어 c._acc = [{uuid, tpl, data}]로 붙여 줌 (캐릭터 저장에는 uuid만, life.acc)
// 2026-11-25 밸런스 (plan/sim-acc.mjs, 서버 사냥 계산): V1.1 상한 그대로면 17칸 전설 최적 조합이 DPS +46% · 처치 +56% (목표 +25%) → 기존 전투 수치는 안 건드리고
//   피해 · 생존 옵션의 '장신구 상한'만 약 0.45배로 (GPT 지시: 신규 옵션 범위 · 가중치 · 합산 상한으로 조정). 옵션 하나의 수치 범위(min~max)는 V1.1 그대로. GPT 확인 대기
export const ACC_CAP = { attack: 6.5, hp: 9, pdef: 9, mdef: 9, atk_speed: 2.7, crit: 1.8, crit_dmg: 6.5, ultimate: .7, boss_dmg: 6.5 };
export const furnFxC = c => (Array.isArray(c?._furn) && c._furn.length ? furnFx(c._furn) : {});   // 서버가 c._furn = 설치된 가구 실물 (mk_items placed)
for (const o of LD_ACC.options) if (o.id === 'life_xp') o.n = '생활 XP'; else if (o.id === 'combat_xp') o.n = '사냥 XP';   // 2026-12-01 사용자: '전체 생활 XP' → '생활 XP' (분야로 안 나뉜 것은 그냥 생활 경험치). 자동 데이터는 그대로 두고 이름만
export const ACC_OPT_OLD = Object.fromEntries(LD_ACC.options.map(o => [o.id, { ...o, cap: ACC_CAP[o.id] ?? o.cap, cap0: o.cap }]));   // 2026-12-01 예전 옵션 (이미 가진 장신구를 읽을 때만)
// 2026-12-01 사용자: 장신구 옵션도 미식 스펙과 같은 19가지 (id = 효과 키 그대로). [이름, 단위, 한 줄 최소, 최대, 합계 상한, 성향, 잘 나오는 부위]. 전투 상한은 예전처럼 연 칸 수에 따라 (accCap)
// 2026-12-16 사용자: 장신구 칸을 반지 2 · 목걸이 1 · 팔찌 2 · 귀걸이 1 (6칸)으로 줄이고 옵션 수치 ×2.5 (진짜 서버 17칸 착용자 19명: 좋은 6개만 남기면 최고 효과가 지금과 같아지는 배율).
//   위 표는 예전(17칸) 값 그대로 두고 ACC_OPT가 곱함. 새로 만든 장신구는 data.v2 = 1 (이미 ×2.5로 굴림), 예전 장신구는 accOptsOf가 읽을 때 ×2.5 → 같은 가치
export const ACC_V2 = 2.5;
const AO = (n, unit, min, max, cap, group, fav) => ({ n, unit, min, max, cap, group, fav });
export const ACC_OPT = Object.fromEntries(Object.entries({
  atkP: AO('공격력', '%', .3, 1.5, 6.5, 'combat', 'ring'), hpP: AO('최대 체력', '%', .5, 2, 9, 'combat', 'ring'), defP: AO('방어', '%', .5, 2, 9, 'combat', 'brace'), critD: AO('치명타 피해', '%', .4, 2, 7.2, 'combat', 'ring'),   /* 2026-12-14 민들래 건의: 치명타 확률 → 치명타 피해 (값 ×4, 예전 장신구는 accOptN이 옮겨 읽음) */
  bossP: AO('보스 피해', '%', .5, 2, 6.5, 'combat', 'neck'), expP: AO('사냥 경험치', '%', .5, 2, 15, 'combat', 'neck'), goldP: AO('사냥 골드', '%', .5, 1.5, 10, 'combat', 'neck'), spdP: AO('이동 속도', '%', .3, 1, 8, 'common', 'ear'),
  fishP: AO('물고기 값', '%', .2, .8, 4, 'life', 'neck'), farmP: AO('작물 값', '%', .2, .8, 4, 'life', 'ear'), lucky: AO('생활 대박 확률', '%', .03, .1, .6, 'life', 'brace'), lxAll: AO('생활 경험치', '%', .5, 2, 15, 'life', 'neck'),
  fishSpd: AO('낚시 속도', '%', .5, 2, 10, 'life', 'neck'), woodSpd: AO('벌목 속도', '%', .5, 2, 10, 'life', 'ring'), mineSpd: AO('채광 속도', '%', .5, 2, 10, 'life', 'brace'), growSpd: AO('작물 성장 속도', '%', .5, 2, 10, 'life', 'ear'),
  furnSpd: AO('가구 제작 속도', '%', .5, 2, 10, 'life', 'ring'), accSpd: AO('장신구 제작 속도', '%', .5, 2, 10, 'life', 'brace'), cookSpd: AO('요리 제작 속도', '%', .5, 2, 10, 'life', 'ear'), lootP: AO('전리품 확률', '%', .5, 2, 10, 'life', 'brace'),   /* 2026-12-02 사용자 */
}).map(([id, o]) => [id, { id, ...o, min: Math.round(o.min * ACC_V2 * 1000) / 1000, max: Math.round(o.max * ACC_V2 * 1000) / 1000, cap: o.cap * ACC_V2, cap0: o.cap * ACC_V2 }]));
export const ACC_OPTS = Object.values(ACC_OPT);
// 예전 옵션 → 새 효과: 한 줄 값은 '예전 최대 대비 비율' 그대로 새 최대에 맞춤 (굴림 z 그대로)
const ACC_OLD = { attack: 'atkP', hp: 'hpP', pdef: 'defP', mdef: 'defP', atk_speed: 'atkP', crit: 'critD', crit_dmg: 'bossP', ultimate: 'critD', boss_dmg: 'bossP', combat_xp: 'expP', hunt_gold: 'goldP',
  fish_xp: 'fishSpd', wood_xp: 'woodSpd', mine_xp: 'mineSpd', farm_xp: 'growSpd', life_xp: 'lxAll', life_lucky_pp: 'lucky', gather_speed: 'woodSpd', rare_weight: 'lucky', move: 'spdP' };
export const accOptN = o => { if (!o || ACC_OPT[o.k]) return o; const k = ACC_OLD[o.k], O0 = ACC_OPT_OLD[o.k]; if (!k || !O0) return null; return { k, v: Math.round((+o.v || 0) * ACC_OPT[k].max / O0.max * 100) / 100, z: o.z, old: o.k }; };
export const accOptsOf = d => (d?.o || []).map(o => (o && ACC_OPT[o.k] && !d.v2 ? { ...o, v: Math.round((+o.v || 0) * ACC_V2 * 100) / 100 } : accOptN(o))).filter(Boolean);   /* 2026-12-16 예전 장신구(v2 없음)는 ×2.5. 예전 옵션 이름(accOptN)은 새 최대에 맞춰 옮겨서 이미 ×2.5 */
export const ACC_SLOTS = { ring: [2, 2], neck: [1, 1], ear: [1, 1], brace: [2, 2] };   // [기본, 최대] 2026-12-16 사용자: 6칸으로 (예전 반지 10 · 목걸이 2 · 팔찌 4 = 17칸, 칸 사기 없앰 → 산 칸 값은 돌려줌 accLoad)
export const ACC_FX = Object.fromEntries(Object.keys(ACC_OPT).map(k => [k, k]));   // 2026-12-01 옵션 id = 효과 키
// ═════ 2026-11-26 사용자: 장신구 사용 기간 2주 · 음식 섭취 기한 5일 (낡아서 없어지면 새로 사고 만드는 회전)
// 장신구는 '산 직후'부터 (그 전부터 도는 건 야박함), 직접 만든 장신구는 처음 낄 때부터. 음식은 만들 때(받을 때)부터 5일 (2026-11-26 사용자). 한 번 시작하면 되팔아도 이어서 돎
export const WEAR = { accDays: 14, foodDays: 5 }, WEAR_DAY = 864e5;
export const accWorn = (d, now = Date.now()) => !!d?.ex && d.ex <= now;   // d = mk_items data, ex = 끝나는 시각
export const wearLeft = (ex, now = Date.now()) => (ex ? Math.max(0, ex - now) : null);   // null = 아직 시작 안 함
export const wearTxt = (ex, now = Date.now()) => { if (!ex) return ''; const t = ex - now; if (t <= 0) return '기간 끝'; const d = Math.floor(t / WEAR_DAY), h = Math.floor(t % WEAR_DAY / 36e5); return d ? `${d}일 ${h}시간 남음` : h ? `${h}시간 남음` : `${Math.max(1, Math.ceil(t / 6e4))}분 남음`; };
export const isFood = id => !!FOOD_BY[id];
// 음식 묶음: life.fexp = { id: [[끝나는 시각, 수], …] } (끝나는 순). 묶음에 없는 새 음식(막 받은 요리 · 예전부터 가진 것)은 그때부터 5일 묶음이 됨
export function foodLots(c, now = Date.now()) {   // 맞추기 + 기한 지난 것 없애기 → { id: 없어진 수 } 또는 null
  const L = c?.life; if (!L) return null; let gone = null; const ids = new Set([...Object.keys(L.fexp || {}), ...FOOD_LIST.map(F => F.id).filter(id => (L.mat?.[id] || 0) > 0)]); if (!ids.size) return null; L.fexp ||= {};
  for (const id of ids) {
    let lots = (L.fexp[id] || []).filter(x => x && x[1] > 0).sort((a, b) => a[0] - b[0]);
    for (const x of lots) if (x[0] <= now) { const q = Math.min(x[1], Math.floor(L.mat?.[id] || 0)); if (q > 0) { L.mat[id] -= q; (gone ||= {})[id] = (gone[id] || 0) + q; } x[1] = 0; }
    lots = lots.filter(x => x[1] > 0); let over = lots.reduce((a, x) => a + x[1], 0) - Math.floor(L.mat?.[id] || 0);
    for (const x of lots) { if (over <= 0) break; const k = Math.min(over, x[1]); x[1] -= k; over -= k; }   // 다른 곳에서 쓴 만큼 묶음도 줄임 (오래된 것부터)
    lots = lots.filter(x => x[1] > 0); const under = Math.floor(L.mat?.[id] || 0) - lots.reduce((a, x) => a + x[1], 0); if (under > 0) { lots.push([now + WEAR.foodDays * WEAR_DAY, under]); lots.sort((a, b) => a[0] - b[0]); }   // 2026-11-26 새로 생긴 음식 = 지금부터 5일
    if (lots.length) L.fexp[id] = lots; else delete L.fexp[id];
  }
  if (!Object.keys(L.fexp).length) delete L.fexp; return gone;
}
export function foodTake(c, id, n, moved) {   // 가진 수를 줄이기 전에 부름: 산 것(기한 가까운 것)부터 n개 → 그중 가장 빠른 끝 시각 (산 것이 없으면 0)
  const lots = c?.life?.fexp?.[id]; if (!lots?.length) return 0; let ex = 0;
  for (const x of lots) { if (n <= 0) break; const k = Math.min(n, x[1]); if (k > 0) { if (!ex || x[0] < ex) ex = x[0]; moved?.push([x[0], k]); } x[1] -= k; n -= k; }
  c.life.fexp[id] = lots.filter(x => x[1] > 0); if (!c.life.fexp[id].length) delete c.life.fexp[id]; return ex;
}
export function foodGive(c, id, n, ex) { if (!ex || n <= 0) return; const F = c.life.fexp ||= {}, lots = F[id] ||= []; const same = lots.find(x => x[0] === ex); if (same) same[1] += n; else lots.push([ex, n]); lots.sort((a, b) => a[0] - b[0]); }
export const foodSoon = (c, id) => c?.life?.fexp?.[id]?.[0]?.[0] || 0;   // 2026-11-27 고침: 예전엔 묶음 [시각, 개수]를 통째로 돌려줘서 'NaN분 남음'   // 가장 빨리 끝나는 묶음 시각 (화면 표시)
export function accSum(c) {   // 옵션 id → 합 (상한 전, 화면 표시용)
  const on = new Set(Object.values(c?.life?.jw || {}).flat().filter(Boolean)), sum = {};
  for (const it of Array.isArray(c?._acc) ? c._acc : []) if (on.has(it.uuid) && !accWorn(it.data)) for (const o of accOptsOf(it.data)) if (ACC_OPT[o.k]) sum[o.k] = Math.round(((sum[o.k] || 0) + (+o.v || 0)) * 100) / 100;
  return sum;
}
// 2026-11-25 6단계 (GPT 3번): 전투 옵션 상한은 연 칸 수 N에 따라 = 최종 상한 × (0.6 + 0.4 × (N − 6) / 11). 기본 6칸 60% → 17칸 100%. 생활 옵션은 그대로
export const ACC_CAP_GROW = { on: true, base: 6, max: 17, lo: .6 };
export const accSlotsOpen = c => Object.entries(ACC_SLOTS).reduce((a, [t, [b0, mx]]) => a + Math.min(mx, b0 + Math.max(0, Math.floor(c?.life?.accBuy?.[t] || 0))), 0);
export const accCapMul = n => (ACC_CAP_GROW.on ? Math.min(1, ACC_CAP_GROW.lo + (1 - ACC_CAP_GROW.lo) * Math.max(0, n - ACC_CAP_GROW.base) / (ACC_CAP_GROW.max - ACC_CAP_GROW.base)) : 1);
export const ACC_NOCAP = true;   // 2026-12-02 사용자: 장신구 착용 효과 상한 없앰 (같은 옵션은 모두 더한 그대로)
export const accCap = (c, k, n = accSlotsOpen(c)) => { const O = ACC_OPT[k]; if (!O) return 0; if (ACC_NOCAP) return Infinity; return O.group === 'combat' ? Math.round(O.cap * accCapMul(n) * 100) / 100 : O.cap; };
export function accFx(c) { const fx = {}, n = accSlotsOpen(c); for (const [k, v] of Object.entries(accSum(c))) { const key = ACC_FX[k]; if (key) fx[key] = Math.round(((fx[key] || 0) + Math.min(accCap(c, k, n), v)) * 100) / 100; } return fx; }
// 2026-11-25 6단계 요리 (14_food): 한 번에 1종, 30분, 로그아웃 중에도 시간이 흐름 (끝나는 시각 저장). 전투 효과는 일반 사냥만 (pureFx에 없음)
export const FOOD_LIST = LD_ACC.food.map(f => f.id === 'food_seafood' ? { ...f, fx: 'legend', val: 10 } : f), FOOD_BY = Object.fromEntries(FOOD_LIST.map(f => [f.id, f])), FOOD_MIN = 30;   // 2026-12-01 복사본 (대용량 음식을 뒤에 붙임, 자동 데이터는 그대로)
// 2026-11-25 7단계 (GPT 14번): 전문 생활 경험치 요리는 +20% (전체 +10%인 생선 스테이크와 차이), 과일차는 대박 대신 제작 시간 −20% (주문할 때 서버가 정함)
for (const [id, v] of Object.entries({ food_herb_salad: 20, food_wood_meal: 20, food_miner_meal: 20, food_fish_soup: 20 })) if (FOOD_BY[id]) FOOD_BY[id].val = v;
if (FOOD_BY.food_fruit_tea) Object.assign(FOOD_BY.food_fruit_tea, { fx: 'craft_speed', val: 20 });
// 2026-12-01 사용자: 특선 정식 공격력 3 → 10% · 과일 파이 이동 속도 3 → 10% · 생선 스튜 사냥 경험치 5 → 20% · 과일차 제작 시간 −20 → −10% (대용량도 아래에서 이 값을 복사)
for (const [id, v] of Object.entries({ food_deluxe: 10, food_fruit_pie: 10, food_fish_stew: 20, food_fruit_tea: 30 })) if (FOOD_BY[id]) FOOD_BY[id].val = v;   // 2026-12-08 사용자: 과일차 −10 → −30% (가공 · 제작 시간)
// 🍱 2026-12-01 사용자: 대용량 음식 = 같은 음식 10개를 합침 → 효과 그대로 · 지속 2시간. id = 원래 id + '_big' (F.big = 원래 id). 레스토랑 제작법 · 경매장 거래는 game-craft.js (MAT_BY에도 넣음)
export const FOOD_BIG = { n: 10, min: 120 };
for (const F of FOOD_LIST.slice()) if (!F.legend && !F.big) { const B = { ...F, id: F.id + '_big', n: '대용량 ' + F.n, min: FOOD_BIG.min, big: F.id }; FOOD_LIST.push(B); FOOD_BY[B.id] = B; }
export const foodBase = id => FOOD_BY[id]?.big || id;   // 대용량 → 원래 음식 (같은 음식으로 침: 칸 하나, 그림)
export const foodCraftMul = (c, now) => foodsOn(c, now).reduce((m, f) => (FOOD_BY[f.id].fx === 'craft_speed' ? m * (1 - FOOD_BY[f.id].val / 100) : m), 1);
const FOOD_KEY = { legend: ['fishLg', 'farmLg'], life_xp: ['lxAll'], life_lucky_pp: ['lucky'], combat_xp: ['expC'], farm_xp: ['lxFarm'], life_gold: ['fishP', 'farmP'], wood_xp: ['lxWood'], mine_xp: ['lxMine'], fish_xp: ['lxFish'], move: ['spdP'], attack: ['atkP'] };
// 2026-11-26 사용자: 요리는 한 사람이 동시에 최대 3종 (FOOD_SLOTS). life.food = [{ id, until, at }] (예전 한 개짜리 { id, until }도 읽음)
//   같은 요리를 또 먹으면 그 요리 시간만 다시 시작 (쌓이지 않음), 다른 요리는 빈 칸에, 3칸이 다 차면 하나를 골라 뺌 (서버 drop)
export const FOOD_SLOTS = 3;
export const foodMin = F => F?.min || FOOD_MIN;   // 전설 요리 60분 · 다른 요리 30분
export const foodsOn = (c, now = Date.now()) => { const f = c?.life?.food, L = Array.isArray(f) ? f : f ? [f] : []; return L.filter(x => x && x.until > now && FOOD_BY[x.id]).slice(0, FOOD_SLOTS); };
export const foodOn = (c, now = Date.now()) => foodsOn(c, now)[0] || null;   // 예전 코드용 (첫 번째)
// 2026-11-30 사용자: 같은 요리 자동으로 다시 먹기 (life.fauto, 기본 꺼짐). 효과가 끝난 칸의 요리를 가방에 가지고 있으면 그때부터 다시 (게임에 들어와 있을 때만 = 요청 때 서버가 부름)
export function foodAuto(c, now = Date.now()) {
  const Lf = c?.life; if (!Lf?.fauto) return null; const raw = Array.isArray(Lf.food) ? Lf.food : Lf.food ? [Lf.food] : [], ate = [];
  for (const x of raw) { const F = x && FOOD_BY[x.id]; if (!F || x.until > now || Math.floor(Lf.mat?.[x.id] || 0) < 1) continue;
    foodTake(c, x.id, 1); Lf.mat[x.id] -= 1; x.until = now + foodMin(F) * 60e3; x.at = now; ate.push(x.id); const C = Lf.cnt ||= {}; C.foodUse = (C.foodUse || 0) + 1; C['fu_' + x.id] = (C['fu_' + x.id] || 0) + 1; }
  if (ate.length) Lf.food = raw.filter(x => x && x.until > now && FOOD_BY[x.id]).slice(0, FOOD_SLOTS);
  return ate.length ? ate : null;
}
export const foodFx = (c, now) => { const o = {}; for (const f of foodsOn(c, now)) { const F = FOOD_BY[f.id]; for (const [fx, v] of [[F.fx, F.val], [F.fx2, F.val2]]) if (fx) for (const k of FOOD_KEY[fx] || []) o[k] = Math.round(((o[k] || 0) + v * (PRICE_KEYS.has(k) ? LIFE_PRICE_K : 1)) * 100) / 100; } return o; };   /* 2026-11-30 물고기 · 작물 값 × LIFE_PRICE_K */   // 2026-11-26 먹은 요리 효과를 모두 더함 (전설 요리는 효과 둘)
// 세부 표 (2026-11-21): 능력치·레벨만 → 장비 → 스킨 → 도감 → 칭호 → 버프·마을 → 초보자 순서로 하나씩 더해 각 단계에서 오른 만큼. 다 더하면 지금 값과 같음
export function deriveSteps(c) {
  const add = (a, f) => { const x = { ...a }; addFx(x, f); return x; };
  const out = [{ k: 'base', n: '능력치·레벨', D: derive(c, true) }]; let fx = gearFx(c);
  out.push({ k: 'gear', n: '장비', D: derive(c, { fx, nb: false }) });
  fx = add(fx, skinFx(c)); out.push({ k: 'skin', n: '스킨', D: derive(c, { fx, nb: false }) });
  fx = add(fx, dexFx(c)); out.push({ k: 'dex', n: '도감', D: derive(c, { fx, nb: false }) });
  fx = add(fx, titleFx(c)); out.push({ k: 'title', n: '칭호', D: derive(c, { fx, nb: false }) });
  fx = add(fx, gmFx(c)); out.push({ k: 'gm', n: '미식', D: derive(c, { fx, nb: false }) });   // 2026-11-30 미식 스펙
  fx = add(fx, buffFx(c)); out.push({ k: 'buff', n: '버프·마을', D: derive(c, { fx, nb: false }) });
  out.push({ k: 'nb', n: '초보자', D: derive(c, { fx }) });
  return out;
}
export const fxText = fx => Object.entries(fx).map(([k, v]) => k === 'replant' ? '수확하면 바로 다시 심기' : `${FX_N[k]?.[0] || OPTS[k]?.n || k} +${v}${FX_N[k]?.[1] ?? OPTS[k]?.u ?? ''}`).join(' · ');

// ───────── 할 이유 (기획서 4-8): 매일 의뢰 · 주간 도장 · 마을 사건 · 공동 건설 · 방송 보너스 ─────────
export const dayKey = t => new Date(t + 9 * 3600e3).toISOString().slice(0, 10);   // 한국 날짜
export const weekKey = t => { const d = new Date(t + 9 * 3600e3); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10); };   // 그 주 월요일
const hash = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const seeded = s => { let x = hash(s) || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; };

// 2026-11-27 사용자: 오늘 의뢰 → 일일 미션 (날마다 같은 9개). 6개 하면 주간 미션 1개, 주간 미션 5개면 주간 보상. k = 세는 기록(cnt), v = 목표
export const DAILY_MISSIONS = [
  { k: 'kills', n: '몬스터 잡기', v: 100, i: '⚔️' }, { k: 'raid', n: '레이드 참여', v: 1, i: '🐉' }, { k: 'wish', n: '분수 소원', v: 3, i: '⛲' },
  { k: 'cast', n: '낚시하기', v: 10, i: '🎣' }, { k: 'crops', n: '작물 수확', v: 10, i: '🌾' }, { k: 'job', n: '카페 알바', v: 5, i: '☕' },
  { k: 'trees', n: '나무 베기', v: 10, i: '🪵' }, { k: 'rocks', n: '바위 캐기', v: 10, i: '🪨' }, { k: 'cafeClick', n: '팬카페 글 보기', v: 1, i: '📋' },
];
export const DAILY_POOL = DAILY_MISSIONS;
export const DAILY_N = DAILY_MISSIONS.length, DAILY_NEED = 6, STAMP_GOAL = 5;   // 6개 = 주간 미션 1개, 주간 미션 5개 = 주간 보상
export const missionRew = (c, period) => ({
  gold: progressRewardGold(c, period),
  exp: progressRewardXp(c, period),
});
// 주간 미션 클리어 칭호 (cnt.weekBox = 주간 보상을 받은 횟수). 화면 표시용
export const WEEK_TITLE_AT = [1, 2, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40];
export const dailyTasks = () => DAILY_MISSIONS;
export const dailyNoEnh = () => false;
const cntOf = (c, k) => c.life.cnt[k] || 0;
export function dailyState(c, t) {
  const L = c.life, day = dayKey(t);
  if (!L.daily || L.daily.day !== day || L.daily.v !== 2) {   // v2 = 일일 미션 (예전 오늘 의뢰를 받던 날이면 그날 도장은 이미 받은 것으로)
    const was = L.daily && L.daily.day === day ? L.daily.stamped : false;
    L.daily = { v: 2, day, base: Object.fromEntries(DAILY_MISSIONS.map(q => [q.k, cntOf(c, q.k)])), done: [], stamped: !!was };
  }
  if (!L.stamp || L.stamp.week !== weekKey(t)) L.stamp = { week: weekKey(t), n: 0, box: false };
  return L.daily;
}
export const dailyProg = (c, q) => Math.max(0, cntOf(c, q.k) - (c.life.daily?.base?.[q.k] ?? cntOf(c, q.k)));
// 다 한 미션은 바로 보상(받는 그때의 해금 사냥터 기준, 받은 값은 daily.paid에 기록). 6개 하면 주간 미션 1개(그날 한 번), 주간 미션 5개면 주간 보상(그 주 한 번)
export function checkDaily(c, t) {
  const d = dailyState(c, t), got = [];
  DAILY_MISSIONS.forEach((q, i) => {
    if (d.done.includes(i) || dailyProg(c, q) < q.v) return;
    d.done.push(i); const r = missionRew(c, 'day'); c.gold += r.gold; addExp(c, r.exp); cntAdd(c, 'daily'); (d.paid ||= {})[i] = [r.gold, r.exp]; got.push({ n: q.n, i: q.i, gold: r.gold, exp: r.exp });
  });
  if (d.done.length >= DAILY_NEED && !d.stamped) {
    d.stamped = true; const s = c.life.stamp; s.n++; got.push({ stamp: s.n });
    if (s.n >= STAMP_GOAL && !s.box) { s.box = true; const b = missionRew(c, 'week'); c.gold += b.gold; addExp(c, b.exp); s.paid = [b.gold, b.exp]; cntAdd(c, 'weekBox'); got.push({ box: b }); }
  }
  return got;
}

// ───────── 마을 주민 NPC 임무 (2026-11-17) ─────────
// 한국 시간 0시와 12시에 주민과 임무가 바뀐다.
// 저장: life.npc = { blk, q: { 주민 번호: { b: 받을 때의 cnt 값, s: 0 하는 중 / 1 끝, t: 안부 전함 } } }
export const NPC_BLOCK = 12 * 3600e3, NPC_N = 5, NPC_MAX = 5;   // 2026-11-26 사용자: 다섯 명 임무를 다 받을 수 있게 (예전 3개)
export const NPC_NAMES = ['떡집 할머니', '우체부 민수', '꼬마 하늘이', '어부 박씨', '꽃집 수아', '나무꾼 철이', '여행자 루루', '고양이 집사 은비', '농부 덕배', '화가 모네', '제빵사 호두', '기자 나래',
  '탐정 콩이', '음유시인 솔', '약초꾼 다래', '견습 대장장이 쇠돌', '산책하는 할아버지', '수다쟁이 봄이', '모험가 지호', '낚시광 도리'];
// k = 세는 기록(cnt) · v = [최소, 최대] · ask = 부탁하는 말 · thx = 끝났을 때 말 ({v} = 개수, {to} = 안부 받을 주민)
export const NPC_TASKS = [
  { k: 'fish', n: '물고기 {v}마리 낚기', v: [2, 4], i: '🎣', ask: ['오늘 저녁은 생선구이가 먹고 싶어… 물고기 {v}마리만 낚아 줄래?', '강가에서 물고기 {v}마리만 잡아다 줘요!'], thx: '와, 싱싱하다! 고마워요!' },
  { k: 'wood', n: '목재 {v}개 모으기', v: [8, 16], i: '🪵', ask: ['울타리가 부서졌어요. 목재 {v}개만 모아 줄래요?', '장작이 다 떨어졌네… 나무 좀 베어 줄 수 있어? 목재 {v}개!'], thx: '덕분에 따뜻하게 지내겠어요!' },
  { k: 'stone', n: '석재 {v}개 모으기', v: [6, 12], i: '🪨', ask: ['돌담을 쌓고 싶은데 석재 {v}개만 캐다 줄래요?', '채굴 언덕에서 석재 {v}개만 부탁해요!'], thx: '튼튼한 돌담이 되겠어요!' },
  { k: 'crops', n: '작물 {v}개 수확하기', v: [4, 8], i: '🌾', ask: ['잔치 음식을 만들 거예요. 텃밭 작물 {v}개만 거둬 줄래요?', '신선한 채소가 필요해! 작물 {v}개만 수확해 줘'], thx: '이걸로 맛있는 걸 만들게요!' },
  { k: 'plant', n: '텃밭에 씨앗 {v}번 심기', v: [4, 8], i: '🌱', ask: ['텃밭이 비어 있으면 쓸쓸하잖아요. 씨앗 {v}번만 심어 줄래요?', '수수께끼 씨앗에서 뭐가 나올지 궁금해! 씨앗 {v}번만 심어 봐 줘'], thx: '무엇이 자랄지 기대돼요!' },
  { k: 'wish', n: '분수에 소원 빌기', v: [1, 1], i: '⛲', ask: ['광장 분수에 소원을 빌면 이루어진대요. 저 대신 한 번 빌어 줄래요?'], thx: '제 소원도 이루어지겠죠? 헤헤' },
  { k: 'job', n: '카페 알바 하기', v: [1, 1], i: '☕', ask: ['카페 사장님이 일손이 모자라대요. 알바 한 번만 도와줄래요?'], thx: '사장님이 엄청 고마워하셨어요!' },
  { k: 'gacha', n: '장비 뽑기 {v}번', v: [1, 3], i: '🎰', ask: ['가챠센터 새 상자가 궁금해! 대신 {v}번만 뽑아 봐 줄래?'], thx: '오, 뭐 나왔어? 다음엔 나도 해 봐야지!' },
  // 2026-11-26 사용자: 몬스터 처치 (10 · 30마리) · 왕 주민에게 배달
  { k: 'kills', n: '몬스터 {v}마리 잡기', v: [10, 10], i: '⚔️', ask: ['마을 밖 몬스터 때문에 무서워서 못 나가겠어요… {v}마리만 혼내 줄래요?', '사냥터 몬스터가 늘었대요. {v}마리만 잡아 줘요!'], thx: '덕분에 마음 놓고 다닐 수 있겠어요!' },
  { k: 'kills', n: '몬스터 {v}마리 잡기', v: [30, 30], i: '⚔️', ask: ['몬스터가 너무 많아졌어요! {v}마리만 싹 정리해 줄래요?', '용감한 이웃님, 몬스터 {v}마리만 부탁해요!'], thx: '역시 든든해요! 마을이 조용해졌어요' },
  { k: 'deliv', n: '{to}에게 배달하기', v: [1, 1], i: '📦', ask: ['이 꾸러미를 {to}에게 배달해 줄래요? 꼭 직접 전해 주세요!', '{to}가 주문한 물건이 왔어요. 대신 갖다줄래요?'], thx: '배달 고마워요! 받았다고 연락 왔어요' },
  { k: 'talk', n: '{to}에게 안부 전하기', v: [1, 1], i: '💌', ask: ['{to}에게 안부 좀 전해 줄래요? 요즘 통 못 봤거든요', '이 편지를 {to}에게 전해 주세요!'], thx: '안부 잘 전해 줬군요! 고마워요' },
];
const NPC_KST = 9 * 3600e3, NPC_BLOCK_ID_OFFSET = 100000;
export const npcBlk = t => NPC_BLOCK_ID_OFFSET + Math.floor((t + NPC_KST) / NPC_BLOCK);
export const npcLeft = t => NPC_BLOCK - ((t + NPC_KST) % NPC_BLOCK);
// 그 시간대 주민 목록: { i, name, face, body, eyes, hair, hairC, sp(자리 번호 씨앗), task: { k, n, v, i, ask, thx, to } }
// 배달 받는 사람: 건물 앞 왕 주민 (화면 KC · SM · BS · ES)
export const NPC_DELIV = [['kc', '낚시왕 김참치'], ['sm', '농사왕 심어라'], ['bs', '사냥왕 야채만'], ['es', '강화왕 손미끌']];
export const NPC_V2 = 83136;   // 2026-11-27 09:00(한국)부터 새 규칙: 다섯 주민의 임무 종류가 겹치지 않음 + 새 임무 (그 전 주민은 예전 그대로라 받은 임무가 안 바뀜)
export function npcList(blk) {
  const r = seeded('npc' + blk), names = [...NPC_NAMES], pick = a => a[Math.floor(r() * a.length)], out = [];
  for (let i = 0; i < NPC_N; i++) {
    const name = names.splice(Math.floor(r() * names.length), 1)[0];
    out.push({ i, name, face: pick(FACES.slice(0, 8)),   /* 2026-11-26 사용자: 9번 · 10번 피부색(흰색 · 회색)은 주민에게 안 나옴 */ body: pick(BODIES), eyes: pick(['dot', 'dot', 'happy']), hair: pick(HAIRS_FREE.filter(h => h.id !== 'none')).id, hairC: pick(NPC_HAIR_COLORS), sp: Math.floor(r() * 1e6), tk: Math.floor(r() * 9) /* 예전 임무 9종 그대로 (난수 순서 유지) */, vr: r(), ar: r() });
  }
  for (const p of out) if (/할아버지|할머니/.test(p.name)) { p.hairC = '#eeeeee'; p.eyes = 'line'; }   // 2026-11-26 사용자: 할아버지 · 할머니는 흰머리 · 실눈
  const OLD = NPC_TASKS.filter(x => x.k !== 'kills' && x.k !== 'deliv'), used = new Set();
  for (const p of out) {
    let T0;
    if (blk < NPC_V2) T0 = OLD[p.tk];   /* 예전 규칙 (그 시간대 주민은 그대로) */
    else { const free = NPC_TASKS.filter(x => !used.has(x.k)); T0 = free[Math.floor(p.ar * 7919) % free.length]; used.add(T0.k); }   /* 2026-11-26 사용자: 이미 뜬 임무 종류는 안 나옴 */
    const v = T0.v[0] + Math.floor(p.vr * (T0.v[1] - T0.v[0] + 1));
    const to = T0.k === 'talk' ? out[(p.i + 1 + Math.floor(p.ar * (NPC_N - 1))) % NPC_N] : null, dv = T0.k === 'deliv' ? Math.floor(p.vr * 977) % NPC_DELIV.length : -1;
    const fill = s => s.replace('{v}', v).replace('{to}', to?.name || (dv >= 0 ? NPC_DELIV[dv][1] : ''));
    p.task = { k: T0.k, v, i: T0.i, n: fill(T0.n), ask: fill(T0.ask[Math.floor(p.ar * T0.ask.length)]), thx: T0.thx, to: to ? to.i : -1, dv };
  }
  return out;
}
export function npcState(c, t) {
  const L = c.life, blk = npcBlk(t);
  if (!L.npc || typeof L.npc !== 'object' || L.npc.blk !== blk || !L.npc.q || typeof L.npc.q !== 'object') L.npc = { blk, q: {} };
  return L.npc;
}
export const npcProg = (c, q, task) => task.k === 'talk' || task.k === 'deliv' ? (q.t ? 1 : 0) : Math.max(0, (c.life.cnt[task.k] || 0) - q.b);
export const npcActive = st => Object.values(st.q).filter(q => q.s === 0).length;
// 보상: 골드 (사냥 약 2분어치) + 경험치 (사냥 방치 약 3분어치) + 코인 1~2
export const npcGold = lv => 400 + lv * 80;

// ───────── 📘 가이드 퀘스트 (2026-11-20): 마을의 모든 놀거리를 한 번씩 해 보는 차례 퀘스트 ─────────
// [id, 아이콘, 이름, 설명, 셀 기록(cnt 키) 또는 '@badge'(상태 확인), 목표, 가는 곳(바로가기 이름), 도착하면 창 열기, 보상]
// 진행 = 지금 cnt − 그 단계를 시작할 때의 cnt (life.gq = { i: 단계, b: 시작 값 }). 보상은 다음 단계에 필요한 것을 넉넉히 (뽑기·고용·집)
// 2026-11-20 v2: 사용자가 정한 순서. 'g'로 시작하는 기록(gMove 등)은 화면에서만 알 수 있는 행동 → /api/guide/mark 로 셈 (GUIDE_MARKS)
export const GUIDE_Q = [
  ['move', '🚶', '마을 걸어 보기', '바닥을 누르면 그곳으로 걸어가요. PC는 방향키·WASD, 휴대폰은 화면을 끌어도 돼요.', 'gMove', 1, '', 0, { gold: 200 }],
  ['bld', '🏠', '건물 하나 눌러 보기', '카페·대장간 같은 건물을 누르면 그 건물 창이 열려요. 아무 건물이나 눌러 보세요.', 'gBld', 1, '광장', 0, { gold: 200 }],
  ['look', '💇', '내 모습 꾸미기', '왼쪽 캐릭터창을 펼치고 → 스킨 탭에서 헤어스타일·헤어 색·얼굴 색·옷 색을 바꿔 보세요. 언제든 무료예요.', 'gLook', 1, '', 0, { gold: 200 }],   // 2026-11-20 사용자 요청
  ['hatBuy', '🎩', '투명 모자 받기', '스킨샵 → 🎩 모자 탭에서 ✨ 투명 모자를 눌러 받아요. 공짜예요! 쓰면 머리 장비가 가려지고 헤어가 보여요.', '@clear', 1, '스킨', 1, { gold: 300 }],   // 2026-11-20 사용자 요청
  ['wear', '👕', '스킨 착용하기', '가진 스킨은 가방 → 🎨 스킨 탭에서 눌러 쓰고 벗어요. 받은 투명 모자를 써 보세요. (스킨샵에서 눌러도 돼요)', 'gWear', 1, '', 0, { gold: 200 }],
  ['npcTake', '❗', '주민 임무 받기', '머리 위에 ❗가 뜬 주민을 눌러 임무를 받아요. 받은 임무는 왼쪽 위 임무창에서 볼 수 있어요.', 'npcTake', 1, '광장', 0, { gold: 300 }],
  ['wish', '⛲', '분수에 동전 던지기', '광장 가운데 분수를 누르고 동전을 던지면 좋은 버프가 생겨요.', 'wish', 1, '광장', 1, { gold: 300 }],
  ['warp', '🏘️', '바로가기 써 보기', '오른쪽 퀵 버튼을 누르고 시설을 골라 창을 열어 보세요.', 'gWarp', 1, '', 0, { gold: 200 }],
  ['cls', '🎭', '직업 골라 보기', '왼쪽 캐릭터창 맨 위에서 검사(힘) · 궁수(민첩) · 마법사(지력)를 골라요. 언제든 무료로 바꿀 수 있고, 고른 직업의 무기로 싸워요.', 'gCls', 1, '', 0, { gold: 200 }],   // 2026-11-20 사용자 요청
  ['huntGo', '🌀', '사냥터 들어가기', '사냥터 포탈을 누르고 사냥터를 고르면 들어가요. 들어가면 알아서 싸워요.', 'huntGo', 1, '사냥', 1, { gold: 300 }],
  ['kills', '⚔️', '몬스터 10마리 잡기', '사냥터에 있으면 자동으로 싸워요. 현황판에서 수동 전투를 켜면 직접 조작도 돼요.', 'kills', 10, '사냥', 1, { gold: 600 }],
  ['statUp', '💪', '능력치 올리기', '레벨이 오르면 포인트가 생겨요. 왼쪽 캐릭터창 → 능력치에서 ＋를 눌러요. 검사는 힘 · 궁수는 민첩 · 마법사는 지력.', 'statUp', 1, '', 0, { gold: 300 }],
  ['gacha', '🎰', '장비 뽑기', '가챠센터에서 무기·방어구를 뽑아요. 더 센 장비는 바로 껴요. 스킬 탭에서는 스킬도 뽑을 수 있어요.', 'gacha', 1, '가챠', 1, { gold: 1500 }],
  ['enhTry', '🔨', '대장간에서 강화하기', '대장간에서 장비 칸을 강화하면 공격·방어가 올라요.', 'enhTry', 1, '강화', 1, { gold: 1500 }],
  ['wood', '🪓', '나무 베기 (목재 5개)', '벌목 숲의 나무를 누르면 도끼로 베어요. 벌목소에서 알바를 고용하면 목재가 저절로 쌓여요.', 'wood', 5, '벌목', 0, { gold: 300 }],
  ['stone', '⛏️', '바위 캐기 (석재 5개)', '채석장 근처 바위를 누르면 곡괭이로 캐요. 채석장에서도 알바를 고용할 수 있어요.', 'stone', 5, '채석', 0, { gold: 300 }],
  ['fish', '🎣', '물고기 3마리 낚기', '강이나 바다를 누르면 물가로 가서 낚싯대를 던져요. 물고기 그림자 근처가 좋아요.', 'fish', 3, '강', 0, { gold: 500 }],
  ['fishSold', '🪝', '물고기 팔기', '낚은 물고기는 가방에 모여요. 낚시점 → 팔기 탭에서 골드로 바꿔요.', 'fishSold', 1, '낚시', 1, { gold: 300 }],
  ['plant', '🌱', '씨앗 심기', '텃밭 두둑을 누르면 수수께끼 씨앗을 심어요. 무엇이 자랄지는 수확해 봐야 알아요.', 'plant', 1, '텃밭', 0, { gold: 300 }],
  ['crops', '🧺', '작물 수확하기', '3분 36초면 다 자라요. 다 자란 두둑을 누르면 수확해요.', 'crops', 1, '텃밭', 0, { gold: 300 }],
  ['cropSold', '💰', '작물 팔기', '텃밭 창고 → 팔기 탭에서 작물을 골드로 바꿔요.', 'cropSold', 1, '텃밭', 1, { gold: 300 }],
  ['job', '☕', '카페 알바 하기', '카페에서 1분 알바를 하면 알바비와 손님 팁을 받아요. 할수록 알바 레벨이 올라요.', 'job', 1, '카페', 1, { gold: 500 }],
  ['auto', '🧺', '자동 생활 켜 보기', '오른쪽 🧺 자동 버튼을 누르면 캐릭터가 알아서 텃밭·나무·바위·낚시를 돌아다니며 해요. 게임 화면을 켜 둔 동안만 해요.', 'gAuto', 1, '', 0, { gold: 300 }],   // 2026-11-20 사용자 요청
  ['hall', '🏛️', '마을회관 둘러보기', '마을회관에서 내 집을 짓고, 마을 소식과 공동 건설을 볼 수 있어요.', 'gHall', 1, '회관', 1, { gold: 300 }],
  ['give', '🏗️', '공동 건설에 기부하기', '마을회관 → 마을 탭. 다 같이 모아 지으면 모두에게 효과가 생겨요.', 'give', 1, '회관', 1, { gold: 10000, wood: 60, stone: 40 }],
  ['dong', '🏡', '치복동 들어가기', '타운 남쪽의 🏡 치복동 포탈을 지나면 집들이 모인 동네가 나와요.', 'gDong', 1, '치복동', 0, { gold: 300 }],
  ['dex', '📖', '뱃지 · 칭호 살펴보기', '도감 센터의 칭호·뱃지 탭에서 이름표에 달 칭호와 뱃지를 골라요.', 'gDex', 1, '도감', 1, { gold: 500 }],
  ['house', '🏡', '치복동에 내 집 짓기', '마을회관 → 내 집에서 치복동 자리를 골라 지어요. 기부 보상으로 받은 재료로 지을 수 있어요.', 'house', 1, '회관', 1, { gold: 2000 }],
  ['raid', '🐉', '레이드 참여하기', '30분마다 레이드가 열려요 (세 보스 중 하나가 무작위로). 모집 창이 뜨면 참가하세요.', 'raid', 1, '', 0, { gold: 5000 }],
];
export const GUIDE_MARKS = ['gMove', 'gBld', 'gWarp', 'gHall', 'gDong', 'gSkin', 'gDex', 'gAuto', 'gLook', 'gWear', 'gCls'];
// v2 순서 (2026-11-20 투명 모자·착용·직업 단계를 넣기 전) → v3로 옮길 때 그 단계(없으면 다음 단계)로
const GUIDE_V2 = ['move', 'bld', 'look', 'npcTake', 'wish', 'warp', 'huntGo', 'kills', 'statUp', 'gacha', 'enhTry', 'wood', 'stone', 'fish', 'fishSold', 'plant', 'crops', 'cropSold', 'job', 'auto', 'hall', 'give', 'dong', 'skin', 'dex', 'house', 'raid'];
// 예전(v1) 순서 → 같은 id가 있으면 그 단계로 옮겨 줌
const GUIDE_V1 = ['wish', 'wood', 'stone', 'hire', 'fish', 'fishSold', 'plant', 'crops', 'cropSold', 'job', 'npc', 'kills', 'gacha', 'enhTry', 'skillPull', 'boss', 'badge', 'give', 'house', 'raid'];
export const guideQ = c => { const g = c.life?.gq; return g && g.i < GUIDE_Q.length ? GUIDE_Q[g.i] : null; };
export const guideCnt = (c, q) => (q[4] === '@badge' ? (c.life?.badge ? 1 : 0) : q[4] === '@clear' ? (c.hats?.includes('clear') ? 1 : 0) : c.life?.cnt?.[q[4]] || 0);
// 2026-11-20 사용자 요청: 예전에 이미 해 본 것(기록이 있음)은 바로 성공. 새로 만든 기록(npcTake 등)은 예전부터 있던 흔적도 봄
export function guideHave(c, q) {
  const L = c.life || {}, C = L.cnt || {}, n = guideCnt(c, q);
  switch (q[4]) {
    case 'npcTake': return Math.max(n, C.npc || 0, Object.keys(L.npc?.q || {}).length);
    case 'huntGo': return Math.max(n, C.kills ? 1 : 0);
    case 'statUp': return Math.max(n, spentPoints(c) > 0 || (c.presets || []).some(p => p?.s?.some(v => v > 5)) ? 1 : 0);
    case 'raid': return Math.max(n, L.raidGot ? 1 : 0);
    case 'gCls': return Math.max(n, c.cls && c.cls !== 'sword' ? 1 : 0);
    case 'gWear': return Math.max(n, (c.hat && c.hat !== 'none') || c.suit || (c.eyes && c.eyes !== 'dot') || Object.values(c.wsk || {}).some(Boolean) ? 1 : 0);
    case 'house': case 'gDong': return Math.max(n, L.house?.d ? 1 : 0);
  }
  return n;
}
export function guideProg(c) {   // { q, n: 지금까지, v: 목표, ok }  — 지금까지 한 전체 기록으로 셈
  const q = guideQ(c); if (!q) return null;
  const n = guideHave(c, q);
  return { q, n: Math.min(n, q[5]), v: q[5], ok: n >= q[5] };
}
// 서버: 처음이면 시작 / 다음 단계로 넘길 때 그 단계 시작 값 기록
export function guideInit(c) {
  const L = c.life; if (!L.gq || typeof L.gq !== 'object') { L.gq = { i: 0, b: 0, v: 3 }; L.gq.b = guideCnt(c, GUIDE_Q[0]); }
  if (L.gq.v === 2) {   // 2026-11-20 v2 → v3: 하던 단계로 (빠진 단계면 그다음). 새로 넣은 앞 단계는 건너뜀
    let k = GUIDE_Q.length;
    if (!L.cnt?.guideDone) for (let j = L.gq.i; j < GUIDE_V2.length; j++) { const x = GUIDE_Q.findIndex(q => q[0] === GUIDE_V2[j]); if (x >= 0) { k = x; break; } }
    L.gq = { i: k, b: GUIDE_Q[k] ? guideCnt(c, GUIDE_Q[k]) : 0, v: 3 };
  }
  if (L.gq.v !== 3) {   // 예전 순서로 하던 사람: 같은 단계가 있으면 거기서, 없으면 처음부터 (다 끝낸 사람은 그대로 끝)
    const old = GUIDE_V1[L.gq.i], k = L.cnt?.guideDone ? GUIDE_Q.length : Math.max(0, GUIDE_Q.findIndex(q => q[0] === old));
    L.gq = { i: k, b: GUIDE_Q[k] ? guideCnt(c, GUIDE_Q[k]) : 0, v: 3 };
  }
  return L.gq;
}
export function guideNext(c) { const g = c.life.gq; g.i++; const q = GUIDE_Q[g.i]; g.b = q ? guideCnt(c, q) : 0; return q; }
export const npcExp = lv => Math.round(huntIdleExp(lv) / 20);

// 마을 사건: 2시간마다 한 번, 40분 동안. 시간으로 정해져서 화면·서버가 똑같이 계산 (저장할 것 없음)
export const EVENT_BLOCK = 2 * 3600e3, EVENT_LEN = 40 * 60e3;
export const EVENTS = [
  { k: 'fish', n: '황금 물때', i: '🐟', d: '물고기 값 +32% · 전설 물고기 1.2배', fx: { fishP: 50, fishC: 30, fishLg: 20 } },   /* 2026-12-08 사용자: 전설 물고기 ×1.2 */   /* 효과는 lifePriceNerf로 × LIFE_PRICE_K */
  { k: 'farm', n: '풍년 잔치', i: '🌾', d: '작물 값 +20% · 전설 작물 1.2배', fx: { farmP: 50, farmLg: 20 } },   /* 2026-12-08 사용자: 전설 작물 ×1.2 */
  { k: 'wind', n: '바람 부는 날', i: '🌳', d: '고급 자원 등장 확률 1.5배', fx: {} },
  { k: 'mons', n: '몬스터 대이동', i: '⚔️', d: '사냥 경험치 +25%', fx: { expP: 25 } },
  { k: 'market', n: '반짝 장날', i: '💰', d: '골드 +20%', fx: { goldP: 20 } },
  { k: 'smith', n: '대장장이 축제', i: '🔨', d: '강화 확률 +3%p', fx: { enhB: 3 } },
  { k: 'wish', n: '별이 빛나는 분수', i: '⛲', d: '소원 대기 시간 절반', fx: {} },
];
// 2026-11-30 사용자: 순서는 매일 무작위지만 하루(한국 시간)에 모든 축제가 한 번씩은 꼭 나옴.
//   2시간 칸이 하루 12개 (한국 시간 01 · 03 · … · 23시 시작) → 앞 7칸 = 7개 축제를 섞은 순서, 뒤 5칸 = 다시 섞어 5개 (바로 앞과 같은 축제는 안 이어지게)
const EV_DAY = new Map();
function evDayOrder(day) {
  if (EV_DAY.has(day)) return EV_DAY.get(day);
  const r = seeded('evd' + day), mix = () => { const a = EVENTS.map((_, i) => i); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const a = mix(), b = mix(); if (b[0] === a[a.length - 1]) [b[0], b[1]] = [b[1], b[0]];
  const o = [...a, ...b].slice(0, Math.round(864e5 / EVENT_BLOCK)); if (EV_DAY.size > 20) EV_DAY.clear(); EV_DAY.set(day, o); return o;
}
export function eventAt(t) {
  const b = Math.floor(t / EVENT_BLOCK), r = seeded('ev' + b), start = b * EVENT_BLOCK + Math.floor(r() * (EVENT_BLOCK - EVENT_LEN) / 60e3) * 60e3;
  const k = b * EVENT_BLOCK + 9 * 3600e3, day = Math.floor(k / 864e5), slot = Math.floor((k % 864e5) / EVENT_BLOCK);   // 한국 시간 날짜 · 그날 몇 번째 칸
  return { ...EVENTS[evDayOrder(day)[slot]], start, end: start + EVENT_LEN };
}
export const eventNow = t => { const e = eventAt(t); return t >= e.start && t < e.end ? e : null; };
export const wishCd = t => WISH.cd * (eventNow(t)?.k === 'wish' ? .5 : 1);   // 2026-11-23 분수 쿨타임 (마을 사건 '별이 빛나는 분수'면 절반) — 화면·서버 같이
// 2026-11-28 사용자: 다시 빌 수 있는 시각. 쿨타임이 '별이 빛나는 분수' 동안 2배 빠르게 흐르고 평소엔 보통으로 흐름 (예전엔 사건이 끝나는 순간
//   남은 2초가 2분 남짓으로 튀었음 → 이제 남은 2초는 사건이 끝나면 4초). 화면 · 서버 같이
export function wishReadyAt(w) {
  let t = w || 0, need = WISH.cd;
  for (let k = 0; k < 20 && need > 0; k++) {
    const e = eventAt(t), inEv = t >= e.start && t < e.end, sp = inEv && e.k === 'wish' ? 2 : 1;
    const nb = inEv ? e.end : t < e.start ? e.start : (Math.floor(t / EVENT_BLOCK) + 1) * EVENT_BLOCK, dt = Math.min(nb - t, need / sp);
    t += dt; need -= dt * sp;
  }
  return t;
}
export function nextEvent(t) { const e = eventAt(t); return t < e.start ? e : eventAt((Math.floor(t / EVENT_BLOCK) + 1) * EVENT_BLOCK); }

// 방송 보너스: 김치복님이 방송 중이면 마을 모두
export const LIVE_FX = { expP: 100, goldP: 100, lxAll: 100 };   // 방송 중: 경험치·골드 2배 (2026-12-04 사용자: 전체 경험치 = 사냥 + 생활 경험치)
// 2026-11-25 사용자: 매일 밤 9~11시(한국 시간)는 '방송하는 척' — 경험치·골드 1.5배 + 마을 걷기 1.2배. 진짜 방송이 켜지면 이건 꺼지고 방송 보너스로
export const FAKE_LIVE = { h0: 21, h1: 23, fx: { expP: 50, goldP: 50, lxAll: 50 }, town: 1.2 };
export const fakeLive = t => { const h = new Date(t + 9 * 3600e3).getUTCHours(); return h >= FAKE_LIVE.h0 && h < FAKE_LIVE.h1; };
export const liveGift = () => 0;   // 방송 출석 선물은 없음 (출석은 칭호용으로만 셈)

// 마을 공동 건설: 모두가 목재·석재·골드를 모아 하나씩 지음. 다 지으면 마을 모두에게 영원히 효과
export const VILLAGE = [
  { id: 'flower', n: '광장 꽃밭', i: '🌷', need: { wood: 1500, stone: 800, gold: 300000 }, fx: { expP: 3 } },
  { id: 'light', n: '강가 등대', i: '🏛️', need: { wood: 3500, stone: 3500, gold: 1000000 }, fx: { fishC: 10, fishZ: 5 } },
  { id: 'stage', n: '축제 무대', i: '🎉', need: { wood: 6000, stone: 4000, gold: 2500000 }, fx: { goldP: 5 } },
  { id: 'spa', n: '마을 온천', i: '💧', need: { wood: 6000, stone: 10000, gold: 5000000 }, fx: { hpP: 5, regen: .5 } },
  { id: 'bridge', n: '무지개 다리', i: '🌈', need: { wood: 14000, stone: 14000, gold: 10000000 }, fx: { atkP: 5 } },
  { id: 'tower', n: '김치복 기념탑', i: '👑', need: { wood: 25000, stone: 25000, gold: 25000000 }, fx: { expP: 5, goldP: 5 } },
  // 2026-11-25 사용자: 6개가 다 지어져서 가이드 '기부하기'가 막힘 → 아주 빡센 4개 추가 (골드 특히 많이, 목재 · 석재도 많이)
  { id: 'gate', n: '황금 성문', i: '🚪', need: { wood: 100000, stone: 100000, gold: 500000000 }, fx: { goldP: 2 } },   /* 사용자: 효과는 작게 */
  { id: 'wheel', n: '마을 대관람차', i: '🎆', need: { wood: 150000, stone: 150000, gold: 1250000000 }, fx: { expP: 2 } },
  { id: 'wtree', n: '세계수', i: '🌳', need: { wood: 250000, stone: 250000, gold: 2500000000 }, fx: { atkP: 2, hpP: 2 } },
  { id: 'star', n: '별빛 천문대', i: '🌟', need: { wood: 400000, stone: 400000, gold: 5000000000 }, fx: { goldP: 2, expP: 2, fishC: 5 } },
  // 2026-12-09 사용자: 10개가 다 지어짐 → 더 힘든 6개 추가 (골드 · 목재 · 석재 모두 크게, 효과는 작게) + 전설 물고기 · 작물 · 고급 채집물 확률 (fishLg · farmLg = dexLg가 c.gfx로 곱함, nodeRare = nodeBuf)
  { id: 'harbor', n: '대항구', i: '⚓', need: { wood: 650000, stone: 650000, gold: 8000000000 }, fx: { fishLg: 10, fishC: 5 } },
  { id: 'castle', n: '치복 성', i: '🏰', need: { wood: 1000000, stone: 1000000, gold: 13000000000 }, fx: { atkP: 2, hpP: 2, nodeRare: 10 } },
  { id: 'farm2', n: '마을 텃밭 증축', i: '🌾', need: { wood: 1200000, stone: 1200000, gold: 16000000000 }, fx: { growSpd: 5, replant: 1 } },   /* 2026-12-16 스드1 건의 #85 (사용자: 성장 속도 15는 많음 → 5): 치복 성 다음 목표 = 텃밭 증축 (작물 성장 속도 + 수확하면 그 자리에 바로 다시 심기, 서버 /api/farm/harvest가 c.gfx.replant를 봄) */
  { id: 'arena', n: '대투기장', i: '🏟️', need: { wood: 1500000, stone: 1500000, gold: 20000000000 }, fx: { atkP: 3 } },
  { id: 'library', n: '대도서관', i: '📚', need: { wood: 2200000, stone: 2200000, gold: 32000000000 }, fx: { expP: 3, farmLg: 10 } },
  { id: 'mint', n: '황금 조폐국', i: '🪙', need: { wood: 3200000, stone: 3200000, gold: 50000000000 }, fx: { goldP: 3, nodeRare: 10 } },
  { id: 'sky', n: '하늘 정원', i: '🌈', need: { wood: 5000000, stone: 5000000, gold: 80000000000 }, fx: { goldP: 2, expP: 2, atkP: 2, fishLg: 10, farmLg: 10, nodeRare: 15 } },
];
// 2026-11-27 공동 건설 기여 점수 계수 (관리자가 여기만 바꾸면 됨 · 점수는 읽을 때 계산). 근거: 후반 공사 필요량이 목재 : 석재 : 골드 = 1 : 1 : 5,000
// → 공사 하나를 같은 비중으로 채우게 골드 5,000 = 1점. 석재는 캐는 곳 · 고용 효율(시간당 8 vs 목재 11)이 낮아 1.2점. 예전(골드 500 = 1점)은 골드 많은 사람만 압도적이었음
export const VILLAGE_SCORE = { wood: 1, stone: 1.2, gold: 1 / 2500, goldOld: 1 / 5000 };   // 2026-12-26 사용자: 골드 기부가 더 좋아야 함 → 2,500골드 = 1점 (2배), 앞으로 하는 기부(gold2)부터 · 지난 기부는 5,000 = 1점 그대로
export const giveScore = g => (g.wood || 0) * VILLAGE_SCORE.wood + (g.stone || 0) * VILLAGE_SCORE.stone + ((g.gold || 0) - (g.gold2 || 0)) * VILLAGE_SCORE.goldOld + (g.gold2 || 0) * VILLAGE_SCORE.gold;
// 마을 전체 효과 합계 (사건 + 방송 + 다 지은 건물)
export function worldFx(w, t) {
  const fx = {}; const add = o => { for (const [k, v] of Object.entries(o)) fx[k] = Math.round(((fx[k] || 0) + v) * 100) / 100; };
  const e = eventNow(t); if (e) add(e.fx);
  if (w?.live) add(LIVE_FX); else if (fakeLive(t)) add(FAKE_LIVE.fx);
  for (let i = 0; i < Math.min(w?.lv || 0, VILLAGE.length); i++) add(VILLAGE[i].fx);
  if (xmasOn(t)) fx.xm = 1;   // 🎄 2026-12-24 크리스마스 이벤트 표시 (숫자는 XMAS)
  return fx;
}

// ───── 스킬 (직업마다 6종, 사냥터에서 쿨타임마다 자동 시전, 마나 없음) ─────
// k: hit(피해: m 배 × x 번, stun 초 동안 몬스터 멈춤, dot 독 피해 배율) · heal(최대 체력 v%) · shield(다음 공격 x번 막음) · buff(dur 초 동안 atk% · crit%p)
// r: 희귀도 1 보통 · 2 희귀 · 3 전설 (뽑기 확률이 다름)
const SK = (id, cls, n, i, r, cd, k, o, d) => ({ id, cls, n, i, r, cd, k, ...o, d });
// 2026-11-22 요정 소환 숫자 (밸런스 시험으로 맞춤): dur 요정이 있는 초 · fr 공격 간격(초) · m 한 번 피해 배율 (스킬 레벨마다 +10%)
export const FAIRY = { dur: 10, fr: .5, m: .5 };
export const SKILLS = [
  SK('s_bash', 'sword', '돌진 베기', '🏃', 1, 2.3, 'hit', { m: 1.7, stun: .3, dash: 1 },   // 2026-11-22 쿨타임 2.5 → 2.3초 (검사 쿨타임 약 10% 줄임). 2026-11-21 쿨타임 6 → 2.5초 (사용자 요청), 대신 피해·기절 조금 줄임
  '달려들어 베기 · 기절'),
  SK('s_whirl', 'sword', '회오리 베기', '⚔️', 1, 9, 'hit', { m: .75, x: 3 }, '주변 3연속 베기'),
  SK('s_guard', 'sword', '철벽 방패', '🛡️', 2, 13.5, 'shield', { x: 2 }, '공격 막기'),
  SK('s_roar', 'sword', '전투 함성', '📣', 2, 18, 'buff', { atk: 30, dur: 6 }, '공격력 증가'),
  SK('s_quake', 'sword', '대지 가르기', '⛰️', 3, 16, 'hit', { m: 4.6, stun: 1.5 }, '주변 강타 · 기절'),
  // 2026-11-21 불굴의 의지(회복) → 검기 날리기: 초승달 검기를 멀리 날려 지나가는 길의 몬스터 모두 벰. id는 그대로 (모은 장 수 유지)
  // 2026-11-24 사용자: 스킬 설명은 짧게 (자세한 숫자는 skText 줄)
  SK('s_will', 'sword', '검기 날리기', '🌙', 3, 12.5, 'hit', { m: 4.2, wave: 1 }, '관통 검기'),
  SK('b_multi', 'bow', '연속 사격', '🏹', 1, 3.66, 'hit', { m: .8, x: 3 }, '3연발'),
  SK('b_poison', 'bow', '독화살', '🧪', 1, 9, 'hit', { m: 1, dot: 1.6 }, '독 피해'),
  SK('b_roll', 'bow', '뒤로 구르기', '💨', 2, 13, 'shield', { x: 2 }, '공격 회피'),
  SK('b_eye', 'bow', '매의 눈', '👀', 2, 20, 'buff', { crit: 35, dur: 7 }, '치명타 강화'),
  SK('b_pierce', 'bow', '관통 화살', '🎯', 3, 15, 'hit', { m: 5 }, '강한 한 발'),
  SK('b_rain', 'bow', '화살비', '🌧️', 3, 22, 'hit', { m: 1.25, x: 5 }, '5연속 화살비'),
  SK('m_fire', 'staff', '불덩이', '🔥', 1, 3, 'hit', { m: 2.1 }, '불덩이 발사'),   // 2026-11-24 연속 사격·불덩이 쿨타임 6 → 3.66 (최대 Lv.10에서 3초, skPow cd × .82)
  SK('m_ice', 'staff', '얼음 창', '❄️', 1, 8, 'hit', { m: 1.6, stun: 2 }, '빙결 · 멈춤'),   // 10 → 8   // 2026-11-24 마법사 쿨타임 조정 (5분 시험: 검사 243 · 궁수 190 · 마법사 162마리)
  SK('m_shield', 'staff', '마법 보호막', '🔮', 2, 13.5, 'shield', { x: 3 }, '공격 막기 · 필살기 확률 증가'),   // 2026-11-24 막기 스킬은 캐릭터창에서 설명 대신 지금 막는 횟수만 (skText)
  SK('m_bolt', 'staff', '번개 사슬', '⚡', 2, 9, 'hit', { m: .85, x: 4, chain: 1 }, '최대 4마리 연쇄'),
  // 2026-11-22 치유의 빛(회복, 거의 쓸모없었음) → 요정 소환: 작은 요정이 dur초 동안 내 둘레를 날며 fr초마다 목표를 공격 (피해 m배). id는 그대로 (모은 장 수 유지)
  //   cd = 요정이 있는 10초 + 그 뒤 쿨타임 10초 (쓴 때부터 20초)
  SK('m_heal', 'staff', '요정 소환', '🧚', 3, 17, 'summon', { m: FAIRY.m, dur: FAIRY.dur, fr: FAIRY.fr }, '요정이 함께 공격'),
  SK('m_meteor', 'staff', '메테오', '☄️', 3, 18, 'hit', { m: 6, stun: 1 }, '운석 강타 · 기절'),   // 30초 · 850% → 18초 · 600% (불덩이 3.66 → 3 · 보호막 16 → 13.5 · 번개 12 → 9 · 요정 쉬는 시간 10 → 7)   // 2026-11-24 마법사 쿨타임 조정 (5분 시험: 검사 243 · 궁수 190 · 마법사 162마리)
];
export const skillOf = id => SKILLS.find(s => s.id === id);
export const SK_RARE = { 1: { n: '보통', c: '#5d6b7e' }, 2: { n: '희귀', c: '#2f6fd0' }, 3: { n: '전설', c: '#e0731c' } };
// 같은 스킬을 모은 장 수 → 레벨 (최대 10). 1장이면 Lv.1, 2장 Lv.2, 4장 Lv.3 …
export const SK_NEED = [1, 2, 4, 7, 11, 16, 22, 29, 37, 46];
export const SK_MAX = SK_NEED.length;
// 2026-11-21 모든 스킬이 최고 레벨이면 스킬 뽑기를 못 함
export const skAllMax = c => { const sk = c.life?.sk || {}; return SKILLS.every(s => (sk[s.id] || 0) >= SK_NEED[SK_MAX - 1]); };
export const skLv = n => SK_NEED.filter(x => n >= x).length;
// 레벨에 따른 세기: 피해 +10%/레벨, 회복·버프 +7%/레벨, 막기는 3레벨마다 +1번, 쿨타임 −2%/레벨
export function skPow(s, lv) {
  const L = Math.max(0, lv - 1);
  return { m: (s.m || 0) * (1 + .1 * L), n: s.x || 1, stun: s.stun || 0, dot: (s.dot || 0) * (1 + .1 * L), v: (s.v || 0) * (1 + .07 * L),
    sh: (s.k === 'shield' ? s.x : 0) + Math.floor(L / 3), atk: (s.atk || 0) * (1 + .07 * L), crit: (s.crit || 0) * (1 + .07 * L), dur: s.dur || 0, dash: s.dash || 0, spin: s.spin || 0, spread: s.spread || 0, boom: s.boom || 0, bk: s.bk || 1, fall: s.fall || 0, up: s.up || '', sv: s.sv || '', limit: s.limit || 0, chain: s.chain || 0, wave: s.wave || 0, fr: s.fr || 0, cd: s.cd * (1 - .02 * L) };
}
export function skText(s, lv) {
  const p = skPow(s, lv), pc = x => Math.round(x * 100) + '%';
  const eff = s.k === 'hit' && p.spin ? `${p.dash ? '돌진 뒤 ' : ''}둘레 ${p.spin}마리 · 각 ${pc(p.m)} · 기절 ${p.stun}초` : s.k === 'hit' && p.spread ? `${p.n}발 · 각 ${pc(p.m)} · 서로 다른 적 먼저` : s.k === 'hit' && p.boom ? `${pc(p.m)} + 둘레 ${p.boom}마리 폭발 ${pc(p.m * p.bk)}` : s.k === 'hit' && p.limit ? `${p.n}발 · 각 ${pc(p.m)} · 목표가 죽으면 다음 적에게 ${pc(p.m * (p.fall || 1))}${s.rm ? ` · 레이드 각 ${pc(p.m * s.rm)}` : ''}` : s.k === 'hit' ? `피해 ${pc(p.m)}${p.n > 1 ? ` × ${p.n}번` : ''}${p.stun ? ` · ${p.stun}초 멈춤` : ''}${p.dot ? ` · 독 ${pc(p.dot)}` : ''}`
    : s.k === 'summon' ? `${p.dur}초 · ${p.fr}초마다 피해 ${pc(p.m)}`
    : s.k === 'heal' ? `체력 ${Math.round(p.v)}% 회복` : s.k === 'shield' ? `공격 ${p.sh}번 ${s.id === 'b_roll' ? '피하기' : '막기'}${s.id === 'm_shield' ? ` · ${MSHIELD.sec}초 동안 필살기 확률 +${MSHIELD.add}%` : ''}` : `${p.dur}초 동안 ${p.atk ? `공격력 +${Math.round(p.atk)}%` : `치명타 확률 +${Math.round(p.crit)}%p · 상한 100% · 넘는 1%p당 치명 피해 +${CRIT_OVER.k}%`}`;
  return `${eff} · 쿨타임 ${(s.k === 'summon' ? p.cd - p.dur : p.cd).toFixed(1)}초${p.limit ? ' (공격 속도만큼 쿨타임과 한 발 피해가 같이 줄어듦)' : ''}${p.sv ? ' · ' + svTxt(s) : ''}`;   // 요정: 요정이 사라진 뒤부터 센 쿨타임
}
// 가진 스킬: c.life.sk = { 스킬id: 모은 장 수 }. 지금 클래스 스킬만 사냥에서 씀
export const limitSk = (L, s) => L.map(k => { if (!k.p.limit) return k; const cd = Math.max(LIMIT.minCd, k.p.cd / (1 + Math.max(0, s))), f = cd / k.p.cd; return { ...k, p: { ...k.p, cd, m: k.p.m * f } }; });
export const YM_SK = { s_bash: { n: '귀신참', i: '🏃', d: '검은 연기를 남기며 돌진해 검붉게 벰 · 기절' }, s_whirl: { n: '윤회참', i: '⚔️', d: '망자의 영혼과 함께 주변 3연속 원형 베기' }, s_guard: { n: '명계의 가호', i: '🛡️', d: '검은 영혼이 방벽이 되어 공격 막기' },
  s_roar: { n: '염라의 위엄', i: '📣', d: '검붉은 기운을 둘러 공격력 증가' }, s_quake: { n: '지옥개방', i: '⛰️', d: '검을 꽂아 지옥의 균열을 열고 기절' }, s_will: { n: '혼백참', i: '🌙', d: '영혼이 뒤엉킨 초승달 검기' } };   // 2026-12-14 염라: 검사 기본 스킬은 이름 · 설명만 (수치 그대로, ym = 화면 연출 표시)
export const STR_SK = { m_fire: { n: '충격파 스윙', i: '🌀', d: '지팡이를 휘둘러 풍압을 날림' }, m_ice: { n: '돌 던지기', i: '🥌', d: '바위를 뜯어 던져 기절' }, m_shield: { n: '근성 방어', i: '🏉', d: '근육에 힘을 줘 공격 막기 · 필살기 확률 증가' },
  m_bolt: { n: '풍압 펀치', i: '🏐', d: '주먹 바람이 최대 4마리를 연달아 때림' }, m_heal: { n: '순간 투척', i: '🏓', d: '돌을 쉴 새 없이 집어 던짐' }, m_meteor: { n: '스매쉬', i: '🎾', d: '뛰어올라 지팡이로 내려찍고 기절' } };
export function mySkills(c, cls = c.cls) {
  const o = c.life?.sk || {}, j = skUpJob(c, cls);   // 2026-11-24 전직 Lv.120: 첫 스킬이 강화판으로
  const st = cls === 'staff' && JOB_OPEN && jobOfCls(c, cls) === 'strength', ym = cls === 'sword' && JOB_OPEN && jobOfCls(c, cls) === 'yeomra';   // 2026-12-14 스트랭스: 마법사 기본 스킬은 이름 · 설명 · 아이콘만 바뀜 (st = 화면 연출 표시, 수치는 그대로)
  return SKILLS.filter(s => s.cls === cls && o[s.id] > 0).map(s => { const s0 = st && STR_SK[s.id] ? { ...s, ...STR_SK[s.id], st: 1 } : ym && YM_SK[s.id] ? { ...s, ...YM_SK[s.id], ym: 1 } : s, S = j && SK_UP[cls]?.id === s.id ? { ...skUpDef(s0, j), ...(st ? { st: 1 } : {}), ...(ym ? { ym: 1 } : {}) } : s0, lv = Math.min(SK_MAX, skLv(o[s.id])); return { s: S, lv, p: skPow(S, lv) }; });
}
// ───────── 🎖️ 전직 (2026-11-23, 원본: 사용자 지시문 「치복RPG_전직시스템」) ─────────
// 기본 클래스(검사·궁수·마법사)는 예전처럼 언제든 무료로 바꿈. 전직은 그 위에 하나만 가짐: life.jc = { job, sk: { 직업id: 해금한 스킬 수 0~3 }, n: 전직·변경 횟수, at }
// 전직 직업은 그 계열(cls) 클래스를 들고 있을 때만 켜짐 (다른 클래스로 바꾸면 전직 스킬은 쉬고, 돌아오면 다시 켜짐)
// 조건: 레벨 100 + 그 계열 무기로 잡은 몬스터 20,000 (life.cnt.kw_<cls>, 사냥터 서버 계산 reward가 셈). 처음은 무료, 다른 전직 직업으로 바꾸면 레벨 × 200,000 골드
// 2026-11-23 사용자: 먼저 다른 업데이트를 올리려고 전직은 잠시 숨김 → JOB_OPEN = false 동안 전직 스킬·전직·해금 모두 꺼짐 (전직관은 '준비 중' 창). 열 때 true로
// 2026-11-23 스킨 프리셋 (사용자): 겉모습(얼굴·옷·헤어·헤어 색·모자·눈·의상·무기 스킨·세트 이펙트)을 5칸에 저장해 두고 한 번에 바꿈. 처음엔 모두 잠김, 차례로 골드로 열기
export const SKIN_PRESET = { max: 5, free: true, cost: [0, 0, 0, 0, 0], keys: ['face', 'body', 'eyes', 'hat', 'hair', 'hairC', 'hatHair', 'suit', 'wsk', 'aura', 'acc', 'lsk'] };   // 2026-12-06 사용자: 5칸 · 무료 (가방 → 스킨 탭), lsk = 생활 도구 스킨 {부위: 세트}   // 2026-11-26 acc = 악세사리 {g 안경, b 수염, c 수염 색}
export const SK_UP_ON = true;   // 2026-11-24 사용자: Lv.120 첫 스킬 강화는 숨김 (다음 업데이트에서 빼고 나중에 다시 맞춤). false면 전직 스킬 목록 · 해금 · 강화 모두 없음, true로 되돌리면 다시 켜짐
export const JOB_OPEN = true;   // 2026-11-23 #42에서 진짜 서버에도 공개 (끄면 전직 스킬·전직·해금·전직의 숲 입구 모두 숨김)
export const JOB_REQ = { lv: 100, kills: 20000, cost: 200000 };
export const jobCost = lv => Math.floor(lv) * JOB_REQ.cost;   // 레벨에 정비례 (제곱·반올림·가산 없음)
// 2026-11-23 사용자: 직업마다 처음 한 번은 무료 → 한 번도 가져 본 적 없는 직업으로 바꾸면 0, 가져 본 직업으로 돌아가면 레벨 × 20만
//   가져 본 직업 = life.jc.had (+ 예전 기록: 지금 직업 · 스킬을 해금한 직업)
export const jobHad = c => { const J = c?.life?.jc || {}; return [...new Set([...(J.had || []), ...(J.job ? [J.job] : []), ...Object.keys(J.sk || {})])].filter(k => JOBS[k]); };
// 2026-11-24 전직 할인 이벤트: 관리자가 켜면 끌 때까지 전직 비용 JOB_SALE.pct% 할인 (서버 settings 'job_sale' → 서버는 play()가, 화면은 응답의 jsale로 setJobSale)
export const JOB_SALE = { pct: 90 };
let JSALE = 0;
export const setJobSale = v => { JSALE = v ? 1 : 0; };
export const jobSaleOn = () => !!JSALE;
export const jobPickCost = (c, job) => (jobHad(c).includes(job) ? Math.round(jobCost(c.lv) * (JSALE ? 1 - JOB_SALE.pct / 100 : 1)) : 0);
// c 대표색 · hits 전 맵 광역 공격 타수 · sk 스킬 이름 [어그로, 광역, 각성] · d 설명 (색은 지시문 팔레트)
export const JOBS = {
  // 2026-12-14 사용자: 버서커 삭제 → 염라 (명계의 군주). 수치 · 공격 방식은 팔라딘 그대로, 이름 · 연출만 다름 (기본 검사 스킬은 YM_SK, 연출은 game-yeomfx.js). 아이콘은 우선 팔라딘 것
  yeomra: { cls: 'sword', n: '염라', i: '👺', c: '#8E1B24', dev: 1, hits: 3, sk: ['황천개문', '생사판결', '아비규환'], d: '망자의 영혼을 거느리고 생사를 판결하는 명계의 군주',
    sko: [{ i: '⚜️', dur: 30, cd: 60, wait: 0, gate: 1, e: '30초 동안 명계의 문으로 몬스터를 끌어당김 · 쿨타임 60초' },
      { i: '🔆', dur: 15, cd: 30, wait: 0, m: 12, hits: 3, verdict: 1, e: '5초마다 400% 데미지로 3번 공격 · 쿨타임 30초' }] },
  // 2026-11-23 사용자: 팔라딘 먼저 개편 — 스킬 수치를 직업마다 바꿀 수 있게 sko (JOB_SK 위에 덮어씀, jobSkDef), lite = 빛노란 이펙트 (전직의 특징)
  paladin: { cls: 'sword', n: '팔라딘', i: '🛡️', c: '#C99A2E',   /* 2026-11-23 사용자: 아이콘이 잘 안 보여서 화면용 색은 더 어두운 노랑 (이펙트 빛 색은 game-jobfx.js JOB_COL) */ lite: 1, hits: 3, sk: ['성역 전개', '심판의 빛', '회전 베기'], d: '빛의 맹세를 지키는 성기사. 빛의 대검으로 성역을 펼치고 적을 심판해요',
    // 2026-11-23 사용자 글·수치: 심판의 빛 = 5초마다 500%로 3번 (dur 15 = 5초 × 3, m 15 = 총합), 쿨타임 30초
    sko: [{ i: '⚜️', dur: 30, cd: 60, wait: 0, sanct: 1, e: '30초 동안 중앙으로 몬스터 유인 · 쿨타임 60초' },
      { i: '🔆', dur: 15, cd: 30, wait: 0, m: 13, hits: 3, judge: 1, e: '5초마다 433% 데미지로 3번 공격 · 쿨타임 30초' }] },
  // 2026-12-03 사용자: 레인저 자리에 🏹 래피드슈터 (기획서 Downloads/래피드슈터_전직_기획서.md). dev = 개발자(관리자)만 보고 고를 수 있음 (테스트 · 진짜 서버 모두)
  //   Lv.100 특성 '초고속 사격' = 기본 공격 · 스킬 화살을 화면에서만 여러 발로 나눠 보여 줌 (피해 · 판정은 그대로). 질풍 유인 = 몰이(서버 aggro와 같음), 무한 탄막 = 늑대 질풍과 같은 50번 판정
  rapid: { cls: 'bow', n: '래피드슈터', i: '🏹', c: '#3E9FD6', tint: 'sky', dev: 1, hits: 50, sk: ['윈드 가디스', '애로우 템페스트', '리미트 브레이크'],
    sko: [{ i: '💨', dur: 30, cd: 60, wait: 0, lure: 1, e: '30초 동안 중앙으로 몬스터 유인 · 쿨타임 60초' },
      { i: '🌠', dur: 15, cd: 30, wait: 0, m: 14, hits: 50, barr: 1, e: '0.3초마다 28% 데미지로 50번 공격 · 이동 1.6배 · 쿨타임 30초' }],   /* 2026-12-28 1 ~ 3위 캐릭터 시험: 1,200 → 1,400% */
    d: '한 발의 위력 대신 압도적인 사격 속도로 전장을 지배하는 궁수. 잔상을 남기며 쉴 새 없이 쏘아요' },
  // soon = 2026-11-23 사용자: 추후 업데이트 (진짜 서버에서는 못 고름, 이 컴퓨터 테스트 서버에서만 고를 수 있음)
  wildhunter: { cls: 'bow', n: '와일드헌터', i: '🐺', c: '#667F59', tint: 'green', hits: 50,   /* tint: 와일드헌터일 때 모든 스킬 이펙트 초록 (2026-11-23 사용자) */ sk: ['늑대 몰이', '늑대 질풍', '연속 사격 강화'],   /* 2026-11-23 사용자: 와일드헌터 구현 — 늑대 5마리 (내 디자인/와일드 헌터 늑대들.png → wh-wolf1~5). 수치는 팔라딘·워록과 같은 총량 (끌기 30초·쿨 60초 / 총 1,500%·쿨 30초) */
    sko: [{ i: '🪃', dur: 30, cd: 60, wait: 0, herd: 1, e: '30초 동안 중앙으로 몬스터 유인 · 쿨타임 60초' },
      { i: '🦊', dur: 15, cd: 30, wait: 0, m: 12, hits: 50, gust: 1, e: '0.3초마다 24% 데미지로 50번 공격 · 쿨타임 30초' }   /* 2026-11-24 6단계 1,250 → 1,200% */   /* 2026-11-24 1,500% → 1,250% (활 피해 배율을 올린 만큼 와일드헌터가 넘치지 않게) */], d: '숲의 짐승들과 함께 사냥하는 사냥꾼. 야수 무리가 적에게 돌진해요' },
  // 2026-12-14 사용자: 서머너 삭제 → 💪 스트랭스 (마법사 계열이지만 마법으로 몸을 강화해 싸우는 전사 컨셉). 아이콘은 우선 워록 것 그대로, 수치도 워록과 같은 총량
  //   Lv.100 대지 진동 = 끌기(서버는 다른 몰이와 같은 aggro) · 주기적으로 땅을 쳐 멀리 있는 몬스터를 나에게 날림 / Lv.110 낙하 강타 = 높이 뛰어 거꾸로 떨어져 충격파 + 빅 스윙 5번
  //   Lv.120 지팡이 투척 (SK_UP_JOB) · 기본 마법사 스킬은 이름 · 설명 · 아이콘 · 연출만 바뀜 (STR_SK, 수치는 그대로) · 지팡이 2배 (화면)
  strength: { cls: 'staff', n: '스트랭스', i: '💪', c: '#B4602E', dev: 1, hits: 10, sk: ['대지 진동', '낙하 강타', '지팡이 투척'],
    sko: [{ i: '🌍', dur: 30, cd: 60, wait: 0, quake: 1, red: 60, e: '30초 동안 땅을 내리쳐 멀리 있는 몬스터를 나에게 날림 · 그동안 받는 피해 −60% · 쿨타임 60초' },   /* 2026-12-28 red: 날려 온 몬스터에게 혼자 많이 맞던 것 (워록의 1.3배) */
      { i: '🏏', dur: 15, cd: 30, wait: 0, m: 12.5, hits: 10, smash: 1, e: '1.5초마다 점프 땅찍기 · 125% 데미지로 10번 공격 · 쿨타임 30초' }],   /* 2026-12-28 1,400 → 1,250% (대신 지팡이 투척이 자주) */   /* 2026-12-14 사용자: 다른 직업 광역기처럼 15초 동안 · 점프 땅찍기 10번 */
    d: '마법으로 근육을 끌어올려 지팡이를 둔기처럼 휘두르는 괴력의 마법사. 땅을 부수고 적을 날려 버려요' },
  // 2026-11-23 사용자: 워록 개편 — 죽음의 손아귀(가운데 검은 구체에서 사슬 손아귀가 몬스터를 끌고 옴) · 죽음의 저주(1초마다 100% × 15번)
  warlock: { cls: 'staff', n: '워록', i: '💀', c: '#795A9A', tint: 'purple', hits: 15, sk: ['죽음의 손아귀', '죽음의 저주', '폭발하는 불덩이'],   /* tint = 워록일 때 모든 스킬 이펙트 보라 (2026-11-23 사용자) */
    sko: [{ i: '🖐️', dur: 30, cd: 60, wait: 0, grasp: 1, e: '30초 동안 중앙으로 몬스터 유인 · 쿨타임 60초' },
      { i: '⛓️', dur: 15, cd: 30, wait: 0, m: 14, hits: 30, curse: 1, e: '0.5초마다 47% 데미지로 30번 공격 · 쿨타임 30초' }]   /* 2026-11-24 총 1,000% → 1,400% (워록이 팔라딘의 72%) */,   /* 2026-11-23 사용자: 쿨타임 30초 · 0.5초마다 50% × 30번 (dur 15 = 0.5초 × 30, m 15 = 총합) */ d: '금지된 저주를 다루는 흑마법사. 적의 발밑부터 서서히 무너뜨려요' },
};
// 전직 스킬 3단계 (직업이 달라도 효과·수치는 모두 같음. 이름·연출만 다름). 기존 스킬 목록(D.skills)에 끼워서 자동 사냥·쿨타임·현황판 아이콘을 그대로 씀
//   aggro: dur초 동안 사냥터 일반 몬스터가 모두 나에게 몰려옴 → 서버 계산은 몬스터 사이를 걷는 시간 × walk
//   storm: dur초 동안 사냥터 모든 몬스터에게 공격력 m배(총합). 타수(hits)만 직업마다 다르고 총피해는 같음 (치명타는 기대값으로 한 번에 계산 → 타수가 달라도 같음)
//   awake: dur초 동안 공격력 +atk% · 공격 속도 +aspd% · 치명타 확률 +crit%p (기존 스킬 버프와 따로 켜짐)
// 2026-11-23 사용자: 어그로 30초 끌어오기 + 30초 대기 · 광역 5초 때리기 + 10초 대기 → cd는 쓴 때부터 (지속 + 대기), wait = 끝난 뒤 대기 (화면 표시용)
export const JOB_SK = [
  { id: 'j_aggro', lv: 100, k: 'aggro', i: '📢', dur: 30, cd: 60, wait: 30, walk: .5, d: '사냥터의 모든 일반 몬스터가 30초 동안 나에게 몰려와요' },
  { id: 'j_storm', lv: 110, k: 'storm', i: '🌪️', dur: 5, cd: 15, wait: 10, m: 10, d: '5초 동안 사냥터의 모든 몬스터에게 공격력 1,000%만큼 피해를 나눠 줘요' },
  ...(SK_UP_ON ? [{ id: 'j_up', lv: 120, k: 'up', i: '⭐', d: '기본 직업 첫 스킬 강화' }] : []),   // 2026-11-24 새 칸이 아니라 첫 스킬을 강화 (SK_UP). jobSkills에는 안 들어감. SK_UP_ON이 꺼져 있으면 목록에서 빠짐 (화면 · 서버 해금 모두)
];
// 2026-11-23 사용자: Lv.120 스킬은 모든 직업에서 일단 없앰 → 각성 값은 남겨 두기만 (예전 각성 코드가 읽어도 안전하게, 목록에는 없음)
export const JOB_AW = { id: 'j_awake', lv: 120, k: 'awake', i: '✨', dur: 15, cd: 60, atk: 30, aspd: 20, crit: 5 };
// 직업마다 바뀐 스킬 값 (JOBS[job].sko[i]가 있으면 덮어씀)
export const jobSkDef = (job, i) => ({ ...JOB_SK[i], ...(JOB_SK[i].k === 'up' && JOBS[job] ? { i: upDefOf(job, JOBS[job].cls).i } : {}), ...(JOBS[job]?.sko?.[i] || {}) });
// ── 2026-11-24 전직 Lv.120 = 기본 직업 첫 스킬 강화 (새 스킬 칸 없음, 사용자 지시서) ──
//   해금하면 그 계열 첫 스킬(돌진 베기 · 연속 사격 · 불덩이)이 강화판으로 바뀜. 그 스킬을 가지고 있고 전직 계열 클래스를 들고 있을 때만
//   스킬 레벨 구조는 그대로 → 지시서 숫자가 Lv.10(최고)에서 나오게: 피해 m × 1.9 (Lv.10) · 쿨타임 cd × .82 (Lv.10)
//   sv = 붙은 몬스터가 SK_UP_R.near마리 이상이면 저절로 나오는 생존 효과 (화면 전투만, 공격 쿨타임과 따로 svCd초)
//     guard: svSec초 동안 받는 피해 −svRed% · dash: 빈 곳으로 대시 (그동안 무적) · blink: 빈 곳으로 순간이동 + svImm초 무적
export const SK_UP = {
  sword: { id: 's_bash', n: '회전 베기', i: '🔱',   /* 2026-11-24 아이콘 = 사용자 그림 sk-upsword (game-icons 'upsword') */ d: '달려들어 둘레를 한 바퀴 베고 기절', cd: 2.3 / .82, m: 4.3 / 1.9,   /* 2026-11-25 사용자: % 말고 세 직업 처치 수를 같게 → 세기 시험에서 목표 처치(1,591)가 되는 자리: 430% · 3.2칸 · 9마리 · 2.3초 */   /* 2026-11-25 사용자: 실제로 +25%(581 → 726)라 너무 셈 → Lv.120 배우면 +12% 목표로 중간값(480% · 3.3칸 · 9마리 · 2.2초), 🔬 Lv.120 세기 시험으로 확정 */   /* 2026-11-25 태엽·마도서관(몬스터 체력 2배)에서 87% → 피해만 400 → 550%(94.5%) → 680% (목표 100%) (마리 수·쿨타임 그대로라 약한 맵엔 거의 영향 없음) */ x: 1, stun: .5, dash: 1, spin: 9,   /* 2026-11-25 8 → 10 → 12 → 10마리 */   /* 2026-11-25 사용자: 돌진 + 회전 베기 · 배웠는데 티가 안 남 → 2초 · 400% */   /* 2026-11-24 2차: 쿨타임·피해를 올려도 +7%뿐 → 한 번에 베는 수 5 → 8마리 · 범위 2.4 → 3칸 */   /* 2026-11-24 Lv.120 시험: 5초 · 300%면 돌진 베기보다 약해짐 → 2.5초 · 320% (셋 다 +12% 목표) */ sv: 'guard', svCd: 12, svSec: 3, svRed: 30 },
  bow: { id: 'b_multi', n: '연속 사격', i: '🎇', d: '여러 적에게 연사', cd: 3.4 / .82, m: 3.3 / 1.9, x: 3, spread: 3,   /* 2026-11-25 확정 (세기 시험 3번 평균 목표의 99.4%): 3발 · 330% · 3.4초 */   /* 2026-11-25 +12% 목표 중간값: 4발 · 350% · 3.2초 */   /* 2026-11-25 태엽·마도서관에서 와일드헌터가 가장 적어(팔라딘의 92%) 4 → 5발 · 5마리 */ sv: 'dash', svCd: 8 },   // 2026-11-25 더 세게: 4발 · 각 400% · 3초
  staff: { id: 'm_fire', n: '폭발하는 불덩이', i: '🎆', d: '맞은 자리에서 폭발', cd: 4.25 / .82, m: 6.3 / 1.9,   /* 2026-11-25 확정 (세기 시험 3번: 600% 97.6% · 660% 102.2% 사이): 630% · 2.45칸 · 7마리 · 4.25초 */   /* 2026-11-25 +12% 목표 중간값: 900% · 2.7칸 · 8마리 · 4초 */   /* 2026-11-25 피해만 올려서는 태엽이 93%에서 안 움직임 → 폭발 범위 · 마리로 맞추고(아래 boom · SK_UP_R.boom) 피해는 1,700 → 1,400% (마도서관이 넘치지 않게) */ x: 1, boom: 7,   /* 2026-11-25 더 세게: 560% · 폭발 8마리 · 3.5초 */   /* 2026-11-24 2차: 피해 460%로 올려도 처치 그대로(이미 한 방에 죽음) → 쿨타임 6 → 4.5초 · 폭발 4 → 6마리 */   /* 2026-11-24 400% → 460% */ sv: 'blink', svCd: 10, svImm: .5 },
};
// 칸 단위: spin 회전 베기 반지름 · boom 폭발 반지름 (그림 크기도 같음) · near 생존 효과가 나오는 붙은 몬스터 수 · dist 대시·순간이동 거리 (근접 사거리 약 1.5칸 × 3)
export const SK_UP_R = { spin: 3.2,   /* 2026-11-25 +12% 목표 중간값 */   /* 2026-11-25 3 → 3.6 → 4.2칸(태엽 108%로 넘침) → 3.6칸 */ boom: 2.45,   /* 2026-11-25 확정 2.45칸 · 그 전: +12% 목표 중간값 2.7칸 · 예전: 값 비교 시험: 2.2칸 · 8마리 태엽 90% → 3.2칸 · 10마리 97% */ near: 3, dist: 4.5 };   // 2026-11-24 2차: 회전 베기 2.4 → 3칸 · 폭발 1.9 → 2.2칸
// 2026-12-03 래피드슈터 Lv.120 「한계 돌파」: 직업마다 다른 강화 (없으면 SK_UP[클래스]). Lv.10에서 30발 × 33% = 990% · 3.4초
//   limit = 추가 공격 속도 s만큼 쿨타임 ÷ (1 + s), 한 번 피해도 같은 비율로 줄임 → 이론상 초당 피해는 같음 (derive의 limitSk, 최소 쿨타임 LIMIT.minCd)
export const SK_UP_JOB = { yeomra: { ...SK_UP.sword, n: '아비규환', d: '적진으로 돌진해 명계의 기운을 터뜨리며 주변을 벰 · 기절', cd: 2.5 / .82, m: 3.9 / 1.9 },   /* 2026-12-28 회전 베기(430% · 2.3초)와 따로: 390% · 2.5초 */
  strength: { ...SK_UP.staff, n: '지팡이 투척', i: '🎳', d: '지팡이를 힘껏 던지고 달려가 낚아챔', cd: 2.5 / .82, m: 5 / 1.9, bk: .62, boom: 14, br: 3.2, throw: 1, sv: 'dash', svCd: 10 },   /* 2026-12-28 랭킹 1 ~ 3위 캐릭터로 맞춤 (기존 3직업 평균): 가볍게 자주 던짐 · 맞은 적 500% + 둘레 14마리(br 3.2칸) 310%(bk) · 2.5초. 한 방을 세게 하면 중간 레벨에서만 넘침. 생존은 대시 */
  rapid: { id: 'b_multi', n: '리미트 브레이크', i: '⚡', d: '공격 속도만큼 더 자주 쏘는 30발 연사', cd: 3.4 / .82, m: .45 / 1.9, x: 30, limit: 1, fall: .15, rm: .75,   /* 2026-12-28 33 → 45%, fall = 첫 목표가 죽어 옮겨 간 화살은 15%만 (예전엔 그대로 옮겨 가 약한 사냥터에서만 +8 ~ 20% 넘쳤음) */ sv: 'ghost', svCd: 8 } };
export const LIMIT = { minCd: 1 };
export const upDefOf = (job, cls) => SK_UP_JOB[job] || SK_UP[cls];
export const SV_TXT = { ghost: '👥 3마리 이상 붙으면 잔상을 남기며 후방 이동 · 무적 (8초)', guard: '🛡️ 3마리 이상 붙으면 3초간 받는 피해 −30% (12초)', dash: '💨 3마리 이상 붙으면 대시 · 무적 (8초)', blink: '✨ 3마리 이상 붙으면 순간이동 · 0.5초 무적 (10초)' };   // 2026-11-24 축약
export const svTxt = U => (SV_TXT[U.sv] || '').replace(/\(\d+초\)$/, `(${U.svCd}초)`);   // 2026-12-28 재사용 시간은 그 스킬 값 그대로 (스트랭스 대시 10초인데 8초로 나왔음)
export const skUpJob = (c, cls = c?.cls) => { const j = jobOf(c); return SK_UP_ON && JOB_OPEN && j && JOBS[j].cls === cls && jobSkHas(c, j, 2) && c.lv >= JOB_SK[2].lv ? j : ''; };
export const skUpDef = (s, job) => ({ ...s, ...upDefOf(job, s.cls), id: s.id, cls: s.cls, r: s.r, up: job });
export const jobSoon = job => !!JOBS[job]?.soon;
// 2026-11-23 사용자: 스킬 설명은 효과만이 아니라 스킬답게 → 직업마다 3개씩 (기존 스킬 d처럼 '~함' 말투). 수치는 jobSkEff 한 줄로 따로
// 2026-12-28 신규 3직업(염라 · 래피드슈터 · 스트랭스) 값은 기존 3직업 평균에 맞춤: 전용 스킨(+40%)을 낀 경우끼리, 안 낀 경우끼리 둘 다 (1 ~ 3위 캐릭터 · 마도서관 · 200 사냥터). 진짜 스킨도 임시 스킨처럼 부위마다 +10%면 그대로 두면 됨
export const JOB_SKD = {
  yeomra: ['전장 한가운데에 이승과 저승을 잇는 명계의 문을 열어, 문 너머의 영혼과 검은 사슬이 몬스터를 끌어당깁니다.', '생사부를 펼쳐 모든 적에게 죽음을 선고하고, 검붉은 영체 대검을 떨어뜨려 육체와 영혼을 함께 꿰뚫습니다.', '귀신참이 적진 한가운데로 돌진해 명계의 기운을 터뜨리며 주변을 베는 아비규환으로 바뀝니다.'],
  paladin: ['거대한 빛의 검으로 성역을 전개합니다.', '모든 몬스터에게 빛의 심판을 내립니다.', '돌진 베기가 더 강한 회전 베기로 바뀝니다.'],
  rapid: ['하늘로 화살을 쏘아 바람의 여신을 부릅니다. 여신이 바람으로 몬스터를 가운데로 끌어모읍니다.', '화살의 폭풍 한가운데로 떠올라 사방의 몬스터에게 빛의 화살을 쏟아붓습니다.', '연속 사격이 공격 속도만큼 더 빨라지는 30발 연사로 바뀝니다.'],
  wildhunter: ['늑대 무리를 풀어 사냥터 가장자리의 몬스터들을 가운데로 몰아옵니다.', '늑대들이 돌풍처럼 몬스터 사이를 휘젓고 다니며 물어뜯습니다.', '연속 사격이 여러 적을 노리고 더 강해집니다.'],
  strength: ['지팡이로 땅을 쿵 · 쿵 · 쿵 내리쳐 멀리 있는 몬스터들을 내 쪽으로 날려 버립니다.', '하늘 높이 뛰어올라 거꾸로 떨어지며 땅을 내리찍기를 열 번 되풀이합니다. 찍을 때마다 사냥터 전체에 충격파가 퍼집니다.', '충격파 스윙이 지팡이를 힘껏 던지고 고속으로 달려가 낚아채는 지팡이 투척으로 바뀝니다.'],
  warlock: ['어두운 차원을 열어 죽음의 손아귀를 불러 냅니다.', '모든 몬스터에게 죽음의 저주를 겁니다.', '불덩이가 더 강한 폭발하는 불덩이로 바뀝니다.'],
};
// 수치 한 줄 (기존 skText처럼). job이 없으면 타수 없이. 직업이 따로 정한 글(sko의 e)이 있으면 그것
export function jobSkEff(i, job) {
  const s = jobSkDef(job, i), h = s.hits || JOBS[job]?.hits;
  if (s.e) return s.e;
  if (s.k === 'up') { const cls = JOBS[job]?.cls; if (!cls) return '첫 스킬 강화'; const U = upDefOf(job, cls), b = (job === 'strength' ? STR_SK : job === 'yeomra' ? YM_SK : {})[U.id || SK_UP[cls].id]?.n || SKILLS.find(x => x.id === U.id).n, u = U.n; return `${b === u ? `「${u}」 강화` : `「${b}」 → 「${u}」 강화`} · ${svTxt(U)}`; }
  return [`${s.dur}초 동안 사냥터 일반 몬스터를 모두 끌어옴`, `${s.dur}초 동안 사냥터 모든 몬스터에게 피해 ${(s.m * 100).toLocaleString()}%${h ? ` (${h}번 나눠서)` : ''}`][i] + (s.wait ? ` · 끝나고 ${s.wait}초 뒤 다시` : ` · 쿨타임 ${s.cd}초`);
}
// ── 전직 스킬 해금 (2026-11-23 사용자: 스킬마다 따로 버튼 · 조건) ──
// Lv.100 스킬: 그 직업 계열(클래스) 스킬 6개 모두 최고 레벨 / Lv.110: 전직한 뒤 그 직업으로 잡은 몬스터 20,000 / Lv.120: 50,000 (레벨도 그 이상)
// 전직 뒤 직업별 처치 = life.cnt.kj_<직업> (hunt.js reward가 그 직업이 켜져 있을 때만 셈)
export const JOB_SK_KILLS = [0, 10000, 30000];   // 2026-11-24 사용자: Lv.110 2만 → 1만 · Lv.120 5만 → 3만 (경험치 효과를 많이 받으면 레벨이 처치보다 훨씬 빨라서)
export const jobJobKills = (c, job) => c?.life?.cnt?.['kj_' + job] || 0;
export function jobSkReq(c, job, i) {
  const s = JOB_SK[i], J = JOBS[job], out = [{ t: `캐릭터 Lv.${s.lv}`, v: c.lv, need: s.lv }];
  if (i === 0) out.push({ t: `${J.n}(으)로 전직하면 바로 배움`, v: jobOf(c) === job ? 1 : 0, need: 1 });   // 2026-11-23 사용자: Lv.100 스킬은 전직하면 해금된 채로 (예전 조건: 계열 스킬 6개 MAX) }
  else out.push({ t: `${J.n}(으)로 잡은 몬스터`, v: jobJobKills(c, job), need: JOB_SK_KILLS[i] });
  if (s.k === 'up' && J) { const b = SKILLS.find(x => x.id === SK_UP[J.cls].id), n = c?.life?.sk?.[b.id] || 0; out.push({ t: `「${b.n}」 스킬 Lv.MAX`, v: n ? Math.min(SK_MAX, skLv(n)) : 0, need: SK_MAX }); }   // 2026-11-24 사용자: Lv.120 강화는 강화될 스킬이 최고 레벨이어야
  return out.map(r => ({ ...r, ok: r.v >= r.need }));
}
// 해금 기록: life.jc.sk[직업] = 비트 (1 = Lv.100, 2 = Lv.110, 4 = Lv.120). 직업마다 영구 저장
export const jobSkHas = (c, job, i) => !!(((c?.life?.jc?.sk?.[job]) | 0) & (1 << i));
export const jobSkN = (c, job) => JOB_SK.filter((s, i) => jobSkHas(c, job, i)).length;
export const jobSkOk = (c, job, i) => !jobSkHas(c, job, i) && jobSkReq(c, job, i).every(r => r.ok);
// 2026-11-23 와일드헌터 동행 늑대: 마을에서 졸졸 따라다님 (나중의 펫과는 다른 것). life.wolf = 1~5, 기본 1 (검은 대장)
export const WOLF_PET = { n: 5, names: ['검은 늑대', '붉은 늑대', '노란 늑대', '푸른 늑대', '회색 늑대'] };
export const wolfPick = c => { const v = c?.life?.wolf | 0; return v >= 1 && v <= WOLF_PET.n ? v : 1; };
export const wolfPetOf = c => (JOB_OPEN && jobOf(c) === 'wildhunter' ? wolfPick(c) : 0);
// 2026-12-07 사용자: 전직은 계열(전사 · 궁수 · 마법사)마다 하나씩 동시에 가짐 → life.jc.by = { sword, bow, staff }. 계열을 바꾸면 그 계열의 전직이 따라옴
//   jobOfCls = 그 계열에 가진 전직, jobOf = 지금 든 계열의 전직. 예전 저장(jc.job 하나)은 jobFix가 by로 옮김 (예전에 가져 봤던 직업도 비어 있는 계열에 넣음)
export const jobOfCls = (c, cls) => { const J = c?.life?.jc, k = J?.by?.[cls] || (JOBS[J?.job]?.cls === cls ? J.job : ''); return JOBS[k] && JOBS[k].cls === cls ? k : ''; };
export const jobOf = c => jobOfCls(c, c?.cls || 'sword');
export const jobKills = (c, cls) => c?.life?.cnt?.['kw_' + cls] || 0;
// 그 직업으로 전직할 수 있나 (레벨 · 그 계열 무기 처치 수)
export const jobReady = (c, job) => !!JOBS[job] && c.lv >= JOB_REQ.lv && jobKills(c, JOBS[job].cls) >= JOB_REQ.kills;
// 지금 쓸 수 있는 전직 스킬 (전직 계열 클래스를 들고 있고 · 해금했고 · 레벨이 되는 것). 모양은 mySkills와 같음 {s, lv, p}
export function jobSkills(c, cls = c.cls) {
  const j = jobOf(c); if (!JOB_OPEN || !j || JOBS[j].cls !== cls) return [];
  return JOB_SK.map((x, i) => [jobSkDef(j, i), i]).filter(([s, i]) => s.k !== 'up' && jobSkHas(c, j, i) && c.lv >= s.lv).map(([s, i]) => ({ s: { ...s, cls, job: j, n: JOBS[j].sk[i], r: 3 }, lv: 1,
    p: { cd: s.cd, dur: s.dur, m: s.m || 0, n: s.hits || JOBS[j].hits, walk: s.walk || 1, atk: s.atk || 0, crit: s.crit || 0, aspd: s.aspd || 0, any: 1, job: j, sanct: s.sanct || 0, judge: s.judge || 0, grasp: s.grasp || 0, curse: s.curse || 0, herd: s.herd || 0, gust: s.gust || 0, lure: s.lure || 0, barr: s.barr || 0, quake: s.quake || 0, smash: s.smash || 0, gate: s.gate || 0, verdict: s.verdict || 0, lite: JOBS[j].lite || 0 } }));
}
// 기존 데이터: 무기별 처치 수가 없던 때의 처치 (2026-11-23 사용자: 세 무기에 같은 값을 주는 건 아님 → 처음 접속할 때 한 번 물어봄)
//   ① 한 무기로 몰기: 고른 무기 = 지금까지 잡은 전체(cnt.kills), 나머지 0   ② 고르게 나누기: 세 무기에 1/3씩
//   다 고르면 life.kwb = KW_VER → 다시 안 물어봄. 처치가 0이면 물어볼 것 없이 끝. 예전 방식(kwb 1 · 2)으로 옮겨진 사람도 다시 물어봄 (전체 처치 수로 새로 나눔)
//   고르기 전까지는 전직 못 함 (서버 /api/job/pick)
export const KW_VER = 3;
export const kwNeedAsk = c => (c?.life?.kwb || 0) < KW_VER && (c?.life?.cnt?.kills || 0) > 0;
export function jobFix(c) {
  const L = c.life, J = L?.jc;
  if (J && JOBS[J.job] && !((J.sk?.[J.job] | 0) & 1)) J.sk = { ...(J.sk || {}), [J.job]: (J.sk?.[J.job] | 0) | 1 };
  if (J && !J.by) {   // 2026-12-07 계열마다 전직 하나: 지금 직업 먼저, 비어 있는 계열은 예전에 가져 봤던 직업 (마지막 것)
    const by = {}; if (JOBS[J.job]) by[JOBS[J.job].cls] = J.job;
    for (const k of [...(J.had || [])].reverse()) { const cl = JOBS[k]?.cls; if (cl && !by[cl] && !JOBS[k].dev) by[cl] = k; }
    J.by = by; for (const k of Object.values(by)) J.sk = { ...(J.sk || {}), [k]: (J.sk?.[k] | 0) | 1 };
  }   // 2026-11-23 사용자: 이미 전직한 사람도 Lv.100 스킬 해금
  if (!L || (L.kwb || 0) >= KW_VER) return;
  if (!((L.cnt?.kills || 0) > 0)) { L.kwb = KW_VER; return; }
  // 2026-12-12 사용자: '예전에 잡은 몬스터 나누기' 창을 더는 띄우지 않음 → 아직 안 고른 사람은 지금 쓰는 무기로 몰아줌 (그 무기로 따로 센 수가 더 많으면 그대로)
  const cnt = L.cnt, k = 'kw_' + (CLASSES[c.cls] ? c.cls : 'sword'); cnt[k] = Math.max(cnt[k] || 0, cnt.kills || 0); L.kwb = KW_VER;
}
export function kwSplit(c, how) {   // how: 'sword' | 'bow' | 'staff' | 'even'
  const L = c.life, cnt = L.cnt || (L.cnt = {}), k = cnt.kills || 0, cl = Object.keys(CLASSES);
  if (how === 'even') { const b = Math.floor(k / cl.length), r = k - b * cl.length; cl.forEach((s, i) => { cnt['kw_' + s] = b + (i < r ? 1 : 0); }); }
  else cl.forEach(s => { cnt['kw_' + s] = s === how ? k : 0; });
  L.kwb = KW_VER;
}
// 스킬 뽑기: 직업 상관없이 18종 중에서 나옴. 많이 뽑을수록 뽑기 레벨이 올라 → 값이 오르고 전설 확률도 조금 오름
export const SKILL_GACHA = {
  need: [20, 40, 70, 110, 160, 230, 320],                              // 다음 레벨까지 필요한 횟수 (Lv.1→2 …)
  cost: [1500, 2500, 4000, 6000, 9000, 13000, 18000, 25000],          // 레벨별 1회 값
  odds: [[60, 30, 10], [57, 31, 12], [54, 32, 14], [50, 33, 17], [46, 34, 20], [42, 35, 23], [38, 36, 26], [34, 36, 30]],   // [보통, 희귀, 전설] %
  ten: .9, back: .3,
};
export const skCostN = (cnt, n) => n === 1 ? skGachaInfo(cnt).cost : n === 10 ? Math.round(skGachaInfo(cnt).cost * 10 * SKILL_GACHA.ten) : Math.round(Array.from({ length: n }, (_, k) => skGachaInfo(cnt + k).cost).reduce((a, b) => a + b, 0) * SKILL_GACHA.ten);
export function skGachaInfo(n = 0) {
  const G = SKILL_GACHA; let lv = 1, base = 0;
  while (lv <= G.need.length && n >= base + G.need[lv - 1]) { base += G.need[lv - 1]; lv++; }
  return { lv, max: G.cost.length, now: n - base, need: lv <= G.need.length ? G.need[lv - 1] : 0, cost: G.cost[lv - 1], odds: G.odds[lv - 1] };
}
// 2026-11-22: sk(모은 장 수)를 주면 최고 레벨 스킬은 안 나옴. 남은 후보가 있는 등급끼리 확률을 다시 100%로 (전부 최고면 null)
export function rollSkill(lv = 1, sk = null) {
  const o = SKILL_GACHA.odds[Math.min(lv, SKILL_GACHA.odds.length) - 1], top = SK_NEED[SK_MAX - 1];
  const pool = SKILLS.filter(s => !sk || (sk[s.id] || 0) < top); if (!pool.length) return null;
  const w = [1, 2, 3].map(k => pool.some(s => s.r === k) ? o[k - 1] : 0), sum = w[0] + w[1] + w[2];
  let r = Math.random() * sum, rare = 3; for (const k of [1, 2]) { r -= w[k - 1]; if (r < 0 && w[k - 1]) { rare = k; break; } }
  return pick(pool.filter(s => s.r === rare));
}

// ───────── 레이드 (기획서 4-9): 매시 정각 = 레드 드래곤, 매시 30분 = 오우거 (2026-11-18) ─────────
// 정각에 30초 모집 → 신청한 사람만 레이드 맵으로. 보스는 무조건 잡힘(시간이 지나면 저절로 체력이 깎임), 1~2분.
// 끝날 때까지 나갈 수 없음. 쓰러져도 끝까지 기다리면 보상(조금 적게)
export const RAID = {
  every: 1800e3, recruit: 120e3,     // 30분마다 (정각 드래곤 · 30분 오우거), 2분 모집 → 2분에 시작
  max: 300e3,                        // 2026-11-22 제한 시간 5분: 그 안에 못 잡으면 실패 (보상 없음)
  drain: 120,                        // 아무도 안 때려도 120초면 보스 체력이 0 (무조건 잡힘)
  hpSec: 100,                        // 보스 체력 = 참가자 초당 피해 합 × 100초 → 다 같이 열심히 치면 약 55초
  cap: 60,                           // 한 번에 최대 인원
  drop2: .3,                         // 전용 스킨: 무조건 1개 + 30% 확률로 1개 더 (2026-11-18, 쓰러져도 같음)
  deadMul: .5,                       // 쓰러진 사람 보상 배율 (2026-11-25 사용자: .7 → .5, 골드에도)
  W: 28, H: 21,                      // 레이드 맵 크기 (칸) — 배경 그림 비율(4:3)에 맞춤
  rage: { hp: .3, atk: 1.4, def: .7 },  // 2026-11-21 광폭화: 보스 체력 30% 아래 → 보스 공격 ×1.4, 받는 피해 ×0.7 (방어력)
  solo: .85,                         // 2026-11-21 혼자 잡으면 골드·경험치 ×0.85
  aimLead: 1.5,                      // 2026-11-21 보스 공격 조준: 빨간 표시가 뜨기 이 초 전에 서버가 사람 많은 곳을 골라 모두에게 알려 줌
};
export const RAID_BOSS = { rdragon: { n: '레드 드래곤', obj: '레드 드래곤을', i: '🐉', set: 'rdragon', at: '정각' }, ogre: { n: '오우거', obj: '오우거를', i: '👹', set: 'ogre', at: '30분' }, lich: { n: '서리 해골 군주', obj: '서리 해골 군주를', i: '☠️', set: 'lich', at: '' }, mirror: { n: '거울 마녀', obj: '거울 마녀를', i: '🪞', set: 'mirror', at: '' } };   // 2026-11-28 거울 마녀: 정규 레이드(RAID_BOSSES)에는 아직 없음 — 개발자만 부름
export const RAID_BOSSES = ['rdragon', 'ogre', 'lich'];
// 이 시각에 시작하는 정기 레이드의 보스 (예전: 정각 칸 = 레드 드래곤, 30분 칸 = 오우거)
// 2026-11-22 정각·30분마다 세 보스 중 무작위 (레이드 칸 번호로 정해짐 → 화면·서버가 같은 보스). 바로 앞 레이드와 같은 보스는 안 나옴
const raidHash = n => { let h = (n * 2654435761) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; h ^= h >>> 13; return h >>> 0; };
// 2026-12-04 사용자: 거울 마녀는 2026-12-04 21:30(한국 시간) 레이드부터 정규 순서에 들어감 · 그 21:30 레이드는 거울 마녀 확정
export const MIRROR_FROM = Date.UTC(2026, 11, 4, 12, 30);   // 21:30 KST
const MW_N0 = Math.round(MIRROR_FROM / RAID.every), RAID_BOSSES4 = [...RAID_BOSSES, 'mirror'];
const raidBossN = n => {
  const P = n >= MW_N0 ? RAID_BOSSES4 : RAID_BOSSES; let s = n - n % 48, b;
  if (n >= MW_N0 && s <= MW_N0) { s = MW_N0; b = 'mirror'; } else b = P[raidHash(s) % P.length];   // 21:30 칸부터 이어서 계산 (그 칸 = 거울 마녀)
  for (let i = s + 1; i <= n; i++) { const pool = P.filter(x => x !== b); b = pool[raidHash(i) % pool.length]; }
  return b;
};   // 하루(48칸)마다 처음부터 이어 계산 (최대 48번, 가벼움)
export const raidBossOf = start => raidBossN(Math.round((start - RAID.recruit) / RAID.every));
export const raidSlotStart = t => Math.floor(t / RAID.every) * RAID.every + RAID.recruit;   // 이번 시간 레이드 시작 시각
export const isHourlyRaid = start => (start - RAID.recruit) % RAID.every === 0;
// 2026-12-02 사용자: 21시(한국 시간) 정각 레이드 없앰 → 그 시간엔 빙고 레이스 (21:00 · 21:10 · 21:20 자동)
export const RAID_SKIP = [];   // 2026-12-12 사용자: 21시 레이드 다시 돎 (자동 빙고 없앰)
export const raidSkip = start => { const d = new Date(start - RAID.recruit + 9 * 3600e3); return RAID_SKIP.some(([h, m]) => d.getUTCHours() === h && d.getUTCMinutes() === m); };
export const BINGO_AUTO = [];   // 2026-12-12 사용자: 21:00 · 21:10 · 21:20 자동 빙고 없앰 → 미니 게임 센터에서 누구나 엶 (MINI_PUB)   // 한국 시간 [시, 분] — 이 시각에 빙고 레이스 모집 시작
export const bingoAutoAt = t => { const d = new Date(t + 9 * 3600e3); return BINGO_AUTO.some(([h, m]) => d.getUTCHours() === h && d.getUTCMinutes() === m); };
// 보상: 사냥 약 25분어치 골드 + 지금 레벨의 30% 경험치
// 2026-11-24 레이드 골드 개편 (사용자, 모든 레이드): 레벨 × 66,000 × 피해 순위 배율 (1위 2 · 2위 1.8 · 3위 1.6 · 4위 1.4 · 5위 1.2 · 그 밖 1)
export const RAID_GOLD = { per: 66000, rank: [2, 1.8, 1.6, 1.4, 1.2] };
export const raidRankMul = rank => RAID_GOLD.rank[(rank || 0) - 1] || 1;
export const raidGold = (lv, rank) => Math.round(lv * RAID_GOLD.per * raidRankMul(rank));
export const raidReward = lv => ({ gold: Math.round((1500 * lv + 8000) * .4), exp: Math.round(needExp(lv) * .15) });   // needExp가 2배가 돼서 .3 → .15 (레이드 경험치 양은 그대로)
// 인원 보너스 (2026-11-18): 많이 모일수록 보스 체력이 커지니 골드·경험치를 더 줌. 1명 0% · 사람마다 +3% · 최대 +60% (21명)
export const raidCrowd = n => 1 + Math.min(.6, Math.max(0, (n || 1) - 1) * .03);
// 초당 피해 (서버가 화면이 보낸 피해를 이 값으로 막음)
// 스킬도 자동으로 쓰니까 스킬 평균 피해(공격 스킬 · 독 · 공격 버프)까지 더함
export const raidDps = D => {
  const cr = 1 + Math.min(CRIT_MAX, D.crit) / 100 * ((D.critM || 1.5) - 1), cm = cr * (1 + (D.bossP || 0) / 100), sp = Math.min(1, (D.sp || 0) / 100);   /* 2026-11-25 외부 필살기 확률 상한을 풀어서 100% 넘으면 계산이 깨지지 않게 */   // 2026-11-23 필살기가 터지면 치명타 없음 → 기본 공격 = (1−필살) × 치명 기대 + 필살 × 필살 배율
  let sk = 0, bm = 1;
  for (const { s, p } of D.skills || []) { if (s.k === 'hit') sk += D.hit * (p.m * p.n + p.dot) / p.cd; else if (s.k === 'summon') sk += D.hit * p.m * (p.dur / p.fr) / p.cd; else if (s.k === 'storm') sk += D.hit * p.m / p.cd * (1 + (D.fx?.['jsk_' + p.job] || 0) / 100); else if (s.k === 'buff' || s.k === 'awake') bm += p.atk / 100 * Math.min(1, p.dur / p.cd); }   // 2026-11-23 전직 각성 · 광역 공격도 (레이드에서 보스에게 씀, 어그로는 연출만)
  return Math.max(1, Math.round((D.hit / D.gap * ((1 - sp) + sp * (D.spMul || 2) / cr) * bm * (1 + (D.fx?.frz || 0) / 100 * FREEZE.raid) + sk) * cm));
};
// 보스 공격 순서 (시작 시각으로 정해짐 → 모두의 화면이 같음). at = 시작 뒤 초, k = 종류, x·y = 칸 좌표, warn = 미리 보여 주는 초
export function raidPattern(start, boss) {
  if (boss === 'mirror') return [];   // 2026-11-28 거울 마녀는 패턴을 서버(raid.js)가 그때그때 정함
  let sd = (start / 1000) % 2147483647 | 0; const rnd = () => ((sd = (sd * 16807) % 2147483647) - 1) / 2147483646;
  const out = []; let t = 4;
  // 2026-11-22 서리 해골 군주: 해골 병사 소환(6초 · 약 48초 · 약 92초, 5~7마리) + 서리 가시(조준 원 여러 개) · 영혼 광선(지팡이에서 곧은 줄) · 서리 폭발(서리 해골 군주 둘레 큰 원)
  //   해골 병사는 서버(레이드 방)가 움직이고 체력을 셈 (모두가 같은 해골을 봄). 해골이 살아 있는 동안 서리 해골 군주는 회복
  if (boss === 'lich') {
    for (const at of [6, 47 + rnd() * 3, 90 + rnd() * 4]) {
      const n = LICH.skMax, sk = []; let giant = 0;   // 늘 최대로 만들고 인원에 맞게 고름 (lichSkPick)
      for (let i = 0; i < n; i++) { let k = rnd() < .6 ? 1 : 2; if (at > 10 && !giant && rnd() < .5) { k = 3; giant = 1; } sk.push([k, +(3 + rnd() * (RAID.W - 6)).toFixed(2), +(11.5 + rnd() * (RAID.H - 14)).toFixed(2)]); }
      out.push({ at, k: 'summon', sk, warn: 1.9 });
    }
    while (t < RAID.max / 1000) {
      const k = ['frost', 'beam', 'frost', 'beam', 'frost', 'lrush'][Math.floor(rnd() * 6)];   // 2026-12-03 사용자: 해골 돌격 lrush 추가 · 서리 폭발(nova, 군주 몸 둘레)은 뺌
      // 2026-12-03 사용자: 서리 가시 = 큰 원(반지름 3칸)이 줄줄이 순서대로 나타나 터짐 (뱀처럼 맵을 가로지르는 사슬, 가끔 두 줄). 잘 보고 피해야 함
      if (k === 'frost') { const chains = rnd() < .35 ? 2 : 1, n = 6 + Math.floor(rnd() * 3); let last = t;
        for (let c = 0; c < chains; c++) { let x = rnd() < .5 ? 3 : RAID.W - 3, y = 11 + rnd() * (RAID.H - 14), dir = x < RAID.W / 2 ? 1 : -1, t0 = t + c * .55;
          for (let i = 0; i < n; i++) { out.push({ at: t0 + i * .32, k, x: +x.toFixed(2), y: +y.toFixed(2), r: 3, warn: 1.05, ch: 1 }); last = Math.max(last, t0 + i * .32);
            x += dir * (2.6 + rnd() * 1.4); y = Math.max(11, Math.min(RAID.H - 2.5, y + (rnd() - .5) * 5)); if (x < 2.5 || x > RAID.W - 2.5) { dir = -dir; x = Math.max(2.5, Math.min(RAID.W - 2.5, x)); } } }
        t = last; }
      if (k === 'beam') out.push({ at: t, k, a: (rnd() - .5) * 1.5, w: 1.25, warn: .85 });   /* 2026-12-03 사용자: 더 빠르게 (예고 1.3 → 0.85초) */   // a = 방향 (아래쪽 기준), w = 반쪽 폭(칸)
      if (k === 'nova') out.push({ at: t, k, r: 5.4, warn: 1.5 });
      if (k === 'lrush') { out.push({ at: t, k, x: +(4.5 + rnd() * (RAID.W - 9)).toFixed(2), w: 4.5, warn: 1.25 }); t += .5; }   /* 2026-12-03 사용자: 더 넓게 (폭 6 → 9칸) */   // 해골 돌격: 군주 앞으로 폭 6칸 띠, 해골 병사 떼가 촤라락 달려 나가 밀어냄 (최대 체력 %)                           // 서리 해골 군주 발 둘레 큰 원 (멀리 떨어지면 안전)
      t += 2.6 + rnd() * 1.6;   // 2026-11-22 더 공격적으로 (예전 3.4 + 2, 예고도 약 18% 짧게)
    }
    for (let b = 22 + rnd() * 4; b < RAID.max / 1000; b += 36 + rnd() * 6) out.push({ at: b, k: 'bliz', warn: 2.2, dur: LICH_BLIZ.dur });   // 2026-12-03 사용자: 블리자드 (맵 전체, 이동 속도 크게 ↓ + 최대 체력 % 지속 피해)
    return out.sort((a, b) => a.at - b.at);
  }
  // 오우거 (2026-11-20 드래곤과 다르게 개편): 몽둥이 내려찍기(원) · 바위 던지기 · 지진 고리(도넛 2번: 가운데 → 바깥, 사이 틈이 안전)
  //   · 돌진(세로 줄: 그 줄로 달려 내려옴) · 몽둥이 대회전(맵 전체, 초록 안전 원만 안전)
  // 2026-11-25 오우거 개편 (사용자: 더 공격적으로): 공격 사이 1.9~3.2초 (예전 3~5), 예고 조금 짧게, 여러 번 몰아치기
  //   · 죽음의 회오리 doom: 맵 전체, 초록 안전 구역(2~3개) 밖이면 최대 체력 50% (보호막·회피 무시) — 약 26초에 처음, 그 뒤 36~46초마다
  //   · 난동 돌진 ramp: 맵 전체를 5곳 이리저리 들이받고 제자리로 (지나가는 길에 닿으면 맞음) — 약 46초에 처음, 그 뒤 38~50초마다
  //   · 가만히 서 있으면 오우거가 그 자리에 바위를 내리꽂음 (화면에서 계산, 계속 서 있으면 점점 아픔 — game.html ogStill)
  if (boss === 'ogre') {
    const end = RAID.max / 1000 - 8, big = [];
    for (let a = 26 + rnd() * 4; a < end; a += 36 + rnd() * 10) {
      const n = rnd() < .3 ? 3 : 2, s = [];
      for (let g = 0; s.length < n && g < 60; g++) { const x = 4 + rnd() * (RAID.W - 8), y = 12 + rnd() * (RAID.H - 15); if (s.every(([u, v]) => Math.hypot(u - x, v - y) > 6.5)) s.push([+x.toFixed(2), +y.toFixed(2)]); }
      out.push({ at: a, k: 'doom', s, r: 2.15, warn: 3.4 }); big.push([a - 3.4 - .6, a + 1.6]);
    }
    for (let a = 46 + rnd() * 5; a < end; a += 38 + rnd() * 12) {
      if (big.some(([x, y]) => a + 4.5 > x && a - 2.4 < y)) { a += 9; if (a >= end) break; }
      const pts = []; let side = rnd() < .5 ? -1 : 1;
      for (let i = 0; i < 5; i++) { pts.push([+(RAID.W / 2 + side * (4 + rnd() * (RAID.W / 2 - 6))).toFixed(2), +(11 + rnd() * (RAID.H - 13)).toFixed(2)]); side = -side; }
      const seg = .62; out.push({ at: a, k: 'ramp', pts, seg, w: 1.7, warn: 1.9 });
      pts.forEach(([x, y], i) => out.push({ at: a + (i + 1) * seg, k: 'rstep', x, y, warn: 0 }));
      big.push([a - 1.9 - .6, a + (pts.length + 1) * seg + 1]);
    }
    const busy = x => big.find(([a, b]) => x + 2.6 > a && x - .3 < b);
    while (t < end + 6) {
      const bz = busy(t); if (bz) { t = bz[1] + .4 + rnd() * .5; continue; }
      const k = ['slam', 'rock', 'quake', 'charge', 'spin', 'slam', 'charge', 'rock', 'swing', 'slam'][Math.floor(rnd() * 10)];
      if (k === 'quake') { out.push({ at: t, k, r0: 0, r1: 4.4, warn: 1.35 }); out.push({ at: t + 1.25, k, r0: 6.4, r1: 12.5, warn: 1.3 }); t += 1.25; }
      if (k === 'charge') { const n = 2 + Math.floor(rnd() * 2); for (let i = 0; i < n; i++) out.push({ at: t + i * 1.05, k, x: 3 + rnd() * (RAID.W - 6), w: 1.7, warn: 1.35 }); t += (n - 1) * 1.05; }
      if (k === 'spin') { const n = 2 + Math.floor(rnd() * 2), s = []; for (let i = 0; i < n; i++) s.push([3 + rnd() * (RAID.W - 6), 11 + rnd() * (RAID.H - 13)]); out.push({ at: t, k, s, r: 1.9, warn: 2.1 }); t += .6; }
      if (k === 'slam') { const n = 2 + Math.floor(rnd() * 2); for (let i = 0; i < n; i++) out.push({ at: t + i * .7, k, x: 3 + rnd() * (RAID.W - 6), y: 11 + rnd() * (RAID.H - 14), r: 2.6, warn: 1.25 }); t += (n - 1) * .7; }
      if (k === 'rock') { const n = 4 + Math.floor(rnd() * 4); for (let i = 0; i < n; i++) out.push({ at: t + i * .28, k, x: 2 + rnd() * (RAID.W - 4), y: 10 + rnd() * (RAID.H - 12), r: 1.5, warn: 1.15 }); t += (n - 1) * .28; }
      if (k === 'swing') out.push({ at: t, k, a: (rnd() - .5) * 1.2, warn: 1.3 });   // a = 방향 (아래쪽 기준)
      t += 1.9 + rnd() * 1.3;
    }
    return out.sort((a, b) => a.at - b.at);
  }
  // 레드 드래곤 (2026-11-23 개편: 더 공격적으로). 공격 사이 2.2~3.6초 (예전 3.2~5.2), 예고도 조금 짧게, 연속기 추가
  //   🌋 급강하(dive): 하늘로 날아올라 맵 가운데로 떨어지며 충격파 → 모두 최대 체력 50% (피할 수 없음) → 다시 날아서 제자리로. 약 22~28초에 처음, 그 뒤 38~48초마다
  const dives = []; for (let d = 22 + rnd() * 6; d < RAID.max / 1000 - 8; d += 38 + rnd() * 10) dives.push(d);
  for (const at of dives) { const ds = [], n = RDIVE.dn[0] + Math.floor(rnd() * (RDIVE.dn[1] - RDIVE.dn[0] + 1));
    for (let i = 0, g = 0; i < n && g < 80; g++) { const x = 2 + rnd() * (RAID.W - 4), y = 9 + rnd() * (RAID.H - 11); if (ds.some(([a, b]) => Math.hypot(a - x, b - y) < 5)) continue; ds.push([+x.toFixed(2), +y.toFixed(2)]); i++; }   // 서로 떨어진 작은 즉사 구역
    out.push({ at, k: 'dive', x: RAID.W / 2, y: RDIVE.y, warn: RDIVE.warn, ds, dr: RDIVE.dr }); }
  const busy = t0 => dives.find(d => t0 + 3.4 > d - RDIVE.warn - .3 && t0 - 1.5 < d + RDIVE.back + .4);   // 급강하 앞뒤로는 다른 공격 없음 (연속기는 시작 뒤 최대 약 3.4초 · 예고는 최대 1.4초 앞)
  while (t < RAID.max / 1000) {
    const dv = busy(t); if (dv) { t = dv + RDIVE.back + 1.9 + rnd() * .6; continue; }
    const k = ['breath', 'meteor', 'tail', 'sweep2', 'meteor', 'tail2', 'breath', 'roarRain'][Math.floor(rnd() * 8)];
    if (k === 'breath') out.push({ at: t, k, a: (rnd() - .5) * 1.6, warn: 1.4 });                     // 입에서 부채꼴 불길 (a = 방향)
    if (k === 'sweep2') { const a = .35 + rnd() * .45, s = rnd() < .5 ? 1 : -1; out.push({ at: t, k: 'breath', a: a * s, warn: 1.4 }); out.push({ at: t + 1.25, k: 'breath', a: -a * s, warn: 1.05 }); t += 1.25; }   // 불길 좌우 연속
    if (k === 'meteor') { const n = 6 + Math.floor(rnd() * 5); for (let i = 0; i < n; i++) out.push({ at: t + i * .22, k, x: 2 + rnd() * (RAID.W - 4), y: 8 + rnd() * (RAID.H - 10), r: 1.6, warn: 1.3 }); t += n * .1; }
    if (k === 'tail') out.push({ at: t, k, y: 8 + rnd() * (RAID.H - 12), warn: 1.3 });                  // 가로로 한 줄 꼬리 휩쓸기
    if (k === 'tail2') { const y1 = 8 + rnd() * (RAID.H - 12); let y2 = 8 + rnd() * (RAID.H - 12); if (Math.abs(y2 - y1) < 3.5) y2 = y1 > RAID.H / 2 ? y1 - 5 : y1 + 5; out.push({ at: t, k: 'tail', y: y1, warn: 1.3 }); out.push({ at: t + 1.2, k: 'tail', y: y2, warn: 1.1 }); t += 1.2; }   // 꼬리 두 번
    if (k === 'roarRain') { out.push({ at: t, k: 'roar', warn: 1.1 }); const n = 5 + Math.floor(rnd() * 3); for (let i = 0; i < n; i++) out.push({ at: t + .9 + i * .2, k: 'meteor', x: 2 + rnd() * (RAID.W - 4), y: 8 + rnd() * (RAID.H - 10), r: 1.6, warn: 1.2 }); t += 1.6; }   // 포효 → 바로 운석
    t += 2.2 + rnd() * 1.4;
  }
  return out.sort((a, b) => a.at - b.at);
}
// 사람 많은 곳 노리기 (2026-11-21): 레이드 방(서버)이 빨간 표시가 뜨기 직전에 살아 있는 사람 위치(칸)를 보고 공격 자리를 정해 모두에게 알려 줌
// 주변(3.5칸)에 사람이 많을수록 뽑힐 확률이 큼(제곱). 운석·바위는 일부만 조준(나머지는 원래 자리), 지진·대회전·포효는 그대로
// pts = [[x, y], …] (칸, 발 위치). 돌려주는 값 = 패턴에 덮어쓸 값 (없으면 null)
// 2026-11-21 한 자리에 공격이 몰리던 것 고침 (사용자 의견): 가중치 제곱 → 그대로(n), 비슷한 때(앞뒤 1.6초)에 이미 노린 자리(used) 근처 사람은 덜 뽑힘,
//   운석·바위는 이미 노린 자리 근처면 조준을 포기하고 원래(무작위) 자리로. 돌려주는 값의 t = 노린 사람 자리 (서버만 씀, 화면에는 안 보냄)
export const RAID_AIM = { near: 3.5, gap: 1.6, avoid: 2.6, pen: 3 };
// 2026-12-29 민대21 건의: 꼬리치기 · 불길이 연달아 나올 때 둘 다 같은 사람을 노려 거의 같은 자리에 겹치던 것 → 바로 앞 공격(prev)과 겹치면 옆으로 옮김
export const RAID_APART_SEC = 4;   // 이 초 안에 또 나오는 같은 공격(꼬리 · 불길)은 서로 겹치지 않게
export const RAID_APART = { tail: ['y', 4.2, 8, -2], breath: ['a', .85, -.8, .8] };   // 종류: [값, 최소 간격, 가장 작은 값, 가장 큰 값(-면 맵 높이에서)]
export function raidApart(k, v, prev) {
  const R = RAID_APART[k]; if (!R || !Number.isFinite(prev)) return v; const lo = R[2], hi = k === 'tail' ? RAID.H + R[3] : R[3]; if (Math.abs(v - prev) >= R[1]) return v;
  const up = prev + R[1], dn = prev - R[1], a = v >= prev ? [up, dn] : [dn, up]; for (const x of a) if (x >= lo && x <= hi) return +x.toFixed(3);
  return +(hi - prev > prev - lo ? hi : lo).toFixed(3);
}
export function raidAim(p, pts, rnd = Math.random, used = []) {
  if (!pts?.length) return null;
  const W = RAID.W, H = RAID.H, cl = (v, a, b) => Math.max(a, Math.min(b, v)), j = r => (rnd() - .5) * 2 * r, A = RAID_AIM;
  const hitBy = (x, y) => used.filter(([u, v]) => Math.hypot(u - x, v - y) < A.avoid).length;
  const w = pts.map(([x, y]) => pts.filter(([u, v]) => Math.hypot(u - x, v - y) < A.near).length / (1 + A.pen * hitBy(x, y)));
  const pick = () => { let r = rnd() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < pts.length; i++) if ((r -= w[i]) <= 0) return pts[i]; return pts[pts.length - 1]; };
  const ang = (ox, oy, lim) => { const [x, y] = pick(); return +cl(Math.atan2(y - .3 - oy, x - ox) - Math.PI / 2 + j(.1), -lim, lim).toFixed(3); };
  const k = p.k;
  if (k === 'meteor' || k === 'rock' || k === 'frost') { if (p.ch || rnd() > .5) return null;   /* 2026-12-03 서리 가시 사슬은 조준 안 함 (모양 유지) */ const [x, y] = pick(); if (hitBy(x, y)) return null; return { x: +cl(x + j(1.5), 2, W - 2).toFixed(2), y: +cl(y + j(1.5), 8, H - 1.5).toFixed(2), t: [x, y] }; }
  if (k === 'slam') { const [x, y] = pick(); return { x: +cl(x + j(1), 3, W - 3).toFixed(2), y: +cl(y + j(1), 11, H - 2).toFixed(2), t: [x, y] }; }
  if (k === 'charge' || k === 'lrush') { const q = pick(); return { x: +cl(q[0] + j(.8), 3, W - 3).toFixed(2), t: q }; }
  if (k === 'tail') { const q = pick(); return { y: +cl(q[1] - .3 + j(.5), 8, H - 2).toFixed(2), t: q }; }
  if (k === 'breath' || k === 'swing' || k === 'beam') { const q = pick(), oy = k === 'breath' ? 9 - 4.6 : k === 'beam' ? 9 - LICH.beamY : 9 - .5, lim = k === 'breath' ? .8 : k === 'beam' ? .9 : .6; return { a: +cl(Math.atan2(q[1] - .3 - oy, q[0] - W / 2) - Math.PI / 2 + j(.1), -lim, lim).toFixed(3), t: q }; }
  return null;
}
// 보스 공격 피해 (최대 체력 비율): 3번 맞으면 쓰러짐
// 2026-11-23 레드 드래곤 급강하: 예고(warn) 동안 웅크림 → 날아오름 → 가운데로 떨어짐, 떨어진 뒤 back초 동안 그 자리 → 다시 날아서 제자리
//   충격파 = 최대 체력 × hit (피할 수 없음 · 보호막·광폭화 상관없이 똑같이, 체력 1은 남김)
export const RDIVE = { warn: 3.6, back: 2.8, y: 12.5, hit: .35,   /* 2026-12-04 유저 의견: 충격파 50 → 35% */ dn: [4, 6], dr: 2.1 };   /* 2026-11-27 사용자: 즉사 원 더 크게 (1.35 → 2.1칸) */   // 2026-11-26 사용자: 충격파 50% + 맵 여기저기 작은 즉사 구역 dn개(반지름 dr칸)
// 2026-11-25 사용자: 강한 공격만 최대 체력 % (보호막·회피 무시). 나머지는 '참가자 평균 체력 × 비율'을 내 방어력으로 줄이고 보호막·회피로 막을 수 있음
export const RAID_STRONG = new Set(['lrush', 'lfloor', 'dive', 'doom', 'ramp', 'trk', 'charge', 'beam', 'tail', 'slam', 'mrefl', 'mray', 'mleap', 'mshot', 'mshat', 'msplit']), RAID_MAG = new Set(['breath', 'meteor', 'frost', 'nova', 'mbeam', 'mray', 'mshot', 'mshat']);
export const raidHitDmg = (k, frac, D, av, rage) => { if (D.god) return 0; const r = rage ? RAID.rage.atk : 1; if (RAID_STRONG.has(k)) return Math.round(D.maxHp * frac * r);
  const [ah, ad, am] = av || [], mg = RAID_MAG.has(k), my = mg ? D.mdef : D.def, avg = (mg ? am : ad) ?? my; return Math.max(1, Math.round((ah || D.maxHp) * frac * r * (100 + (avg || 0)) / (100 + (my || 0)) * (.9 + Math.random() * .2))); };
// 2026-12-03 사용자 레이드 개편: 일부 공격은 짧게 5번 나눠 때림 (총 피해 같음 · 막기/회피는 한 번에 하나씩 써서 금방 바닥남)
export const RAID_MULTI = new Set(['breath', 'swing', 'quake', 'nova', 'meteor']), RAID_MULTI_N = 5, RAID_MULTI_GAP = .09;
// 6초 동안 가만히 있으면 발밑 공격 (최대 체력 50%, 막기 · 회피 무시) → 다시 6초 셈. 모든 보스 레이드 (예전 오우거 '노림' · 서리 해골 군주 '얼음 발판' 대신)
export const RAID_STILL = { sec: 6, warn: 1.5, hit: .5, r: 1.6 };
// 레드 드래곤 '불바다': 맵 전체가 달아올라 지속 피해 (피할 수 없음). 예고 2초 · 6초 동안 0.5초마다 최대 체력 1% (= 12%)
//   2026-12-04 유저 의견(급강하 뒤 바로 불바다 · 못 피하는 공격 연속): 급강하와 급강하 사이 한가운데에만, 앞뒤로 gap초 넘게 떨어질 때만. 화상은 안 붙임
export const RD_HEAT = { warn: 2, dur: 6, tick: .5, hit: .01, gap: 10 };
export const RAID_HIT = { lrush: .38, lfloor: .2, mbeam: .36, mshat: .07,   /* 2026-12-05 사용자: 산산조각(원형 파형 3번) 피해 절반 */ mrefl: .6, mleap: .22, msplit: .5, mray: .07, mshot: .3, mspray: .05,  doom: .5, rstep: .3, ramp: .38, dive: RDIVE.hit, breath: .36, meteor: .3, tail: .4, roar: .12, slam: .4, rock: .28, swing: .36, quake: .34, charge: .45, spin: .32, frost: .3, beam: .42, nova: .36 };
// 2026-11-22 서리 해골 군주 · 해골 병사. 해골 체력 = 참가자 평균 초당 피해 × hpSec(5초) × 종류 배율
//   마릿수는 인원에 맞춤 (사용자: 혼자도 깰 수 있게): 혼자 3 · 2명 4 · 3명 5 · 4명 6 · 5명부터 7. 거인은 5마리 이상일 때만
//   해골이 하나라도 살아 있으면 서리 해골 군주가 1초에 최대 체력의 heal만큼 회복. 해골 공격 피해 = 내 최대 체력 × dmg
// ───────── 🪞 거울 마녀 (2026-11-28 사용자 지시서) ─────────
// 패턴 · 지목 · 분신 정답 · 체력은 서버(raid.js mirror)가 정하고, 화면은 연출과 피하기 판정을 함 (다른 보스와 같은 방식). 숫자는 모두 여기서
// 맵: RAID.W × RAID.H 칸, 보스 처음 자리 (14, 9). 패턴이 쓰는 싸움터 ar (칸)
export const MIRROR = {
  ar: { x0: 1.5, x1: 26.5, y0: 10.6, y1: 20.2 }, home: [14, 9], edge: { x0: .8, x1: 27.2, y0: 6.6, y1: 20.6 },   // edge = 맵 끝 (도약 · 반사광)
  spray: { first: 10, gap: [3.5, 6], warn: .9, n: [14, 20], v: 9.5, r: .45, life: 4.5 },   // 2026-12-04 사용자: 자잘한 괴롭힘 — 구석 거울이 깨져 맵 전체로 파편이 방사형으로 (작은 피해 · 막기 가능)
  hpMul: .672, drainMul: 2.2,   /* 2026-12-05 사용자: 지금 수준에서 60% 줄임 (1.68 × .4) */                      // 보스 체력 = 보통 레이드 × 2.4 · 저절로 깎이는 속도 ÷ 2.2 (페이즈 · 기믹을 다 겪게 약 2분, 5분 안에)
  ph: [.7, .3],                                   // 2페이즈 70% · 3페이즈 30% (한 번 들어가면 안 돌아감)
  cd: { 1: [1.6, 2.4], 2: [1.3, 2], 3: [1, 1.6] },   // 일반 패턴 사이 (초, 패턴이 끝난 뒤부터) 2026-12-04 사용자: 너무 김 → 줄임 (예전 4.4~5.8 · 3.8~5.2 · 3~4.2)
  sp: { 2: [20, 26], 3: [14, 19] }, spFirst: 4,   // 특수 기믹 간격 (2페이즈 들어가고 spFirst초 뒤 첫 기믹)
  beam: { n: [3, 4], warn: 1.1, w: .95, gap: 2.8, show: .5, waves: 3, wgap: 1.6 },   /* 2026-12-04 사용자: 3번 연속 · 예고 1.5 → 1.1초 (다음 예고는 앞 광선이 사라진 뒤) */   /* 2026-11-28 사용자: 두 패턴이 겹쳐 보여 위험 → 두 번째 줄은 첫 광선이 다 사라진 뒤 예고 */   // 거울 광선 (2026-11-28 더 공격적으로): 2번 연달아 · 줄 5~7개 · 줄 반폭 w칸 · 같은 방향 줄 사이 최소 gap칸
  shat: { warn: 1.3, v: 12, th: 1.9, r: 20, n: 3, gap: .32, stun: .8 },   // 산산조각: 고리 n개가 gap초 간격 · 고리마다 최대 체력 % (회피 · 방어 무시) + stun초 기절
  refl: { n: 6, warn: 2.5, r: 2.4, safeN: [2, 2], safeR: 2 },       // 저주받은 반영 (전맵기, 2026-11-28 더 위협적으로): 거울상 최대 6명 → 맵 전체 폭발 60%, 안전 구역 2곳(반지름 2칸)
  leap: { warn: 1.4, w: 1, n: [5, 6], hop: .32, min: 9 },   /* 2026-12-04 사용자: 거울은 맵 바깥 테두리에만 · 5~6개 */          // 거울 속 도약 (2026-11-28): 거울 n개를 띄우고 hop초마다 다음 거울로 (한 번 지날 때마다 피해)
  split: { warn: 2.6, show: .6 },                                    // 2026-11-28 거울 분할: 맵을 세로로 갈라 한쪽 절반에 피해 · 그동안 모두 좌우 반전
  self: { dur: 15, hpSec: 6, heal: 1, grog: 5, fail: .5, intro: 1.2, help: 5, helpK: .4,   // help초 뒤부터 도우미 주민이 진짜 분신을 때림 (주민 초당 피해 × helpK)
    pos: [[3.6, 7.2], [24.2, 7.2], [4.2, 17.6], [24.4, 17.6]] },   // 2026-11-28 사용자: 분신 4개를 네 귀퉁이에 (발 자리, 칸)   // 일그러진 자아: 정답 분신 체력 = 평균 초당 피해 × hpSec × 인원 보정 · 오답 회복 배율 heal (100%)
  ray: { n: [10, 13], warn: 3, dur: 3,   /* 2026-12-05 사용자: '초록 구역 안에 있으세요' 더 짧게 (5 → 3초) */ w: .65, tick: .5, safeN: [2, 2], safeR: 2.9 },   // 무한 반사 (전맵기, 2026-11-28 맵 벽에서 벽으로 크게 튕김) · 0.5초마다 최대 체력 %
  jail: { dur: 10, hpSec: 3.5, fail: .5 },                          // 거울 감옥: 감옥 체력 = 평균 초당 피해 × hpSec × 인원 보정
  ult: { helpK: .5, at: .1, dur: 20, n: 6, hpSec: 2.4, every: 1.5, warn: 1.2, w: .7, fail: .8, grog: 10, intro: 2 },   // 마지막 거울
  crowd: n => Math.max(1, Math.pow(Math.max(1, n), .7)),            // 참여 인원 보정
};
export const LICH_BLIZ = { dur: 6, slow: .65, tick: .5, hit: .02 };   // 2026-12-03 블리자드: 6초 동안 이동 -65% · 0.5초마다 최대 체력 2% (총 24%, 막기 · 회피 무시)
export const LICH = { heal: .008, hpSec: 5, skMin: 3, skMax: 7, beamY: 2.4, beamLen: 20, novaY: 0,
  sk: { 1: { n: '해골 병사', hp: 1, dmg: .04, gap: 1.6, range: 1.15, spd: 2.1 }, 2: { n: '해골 궁수', hp: .8, dmg: .035, gap: 2.6, range: 6.5, spd: 1.6 }, 3: { n: '해골 거인', hp: 2.2, dmg: .08, gap: 2.8, range: 1.6, spd: 1.3 } } };   // 2026-11-22 혼자 시험해 보니 너무 아파서 줄임
export const lichSkHp = (avgDps, k) => Math.round(avgDps * LICH.hpSec * (LICH.sk[k]?.hp || 1));
export const lichSkN = n => Math.max(LICH.skMin, Math.min(LICH.skMax, LICH.skMin - 1 + n));
// 소환 목록(늘 최대 7마리)에서 인원에 맞는 만큼만: 병사·궁수 먼저, 5마리 이상이면 마지막 하나는 거인 (화면 예고와 서버가 같이 씀)
export const lichSkPick = (sk, n) => { const N = lichSkN(n), g = sk.find(s => s[0] === 3), L = sk.filter(s => s[0] !== 3).slice(0, N); if (g && N >= 5) L.splice(N - 1, 1, g); return L.slice(0, N); };
// 빙결 (서리 해골 군주 세트 효과 fx.frz %): 사냥터는 맞은 몬스터가 잠깐 얼어 공격이 늦어짐, 레이드는 그 공격 +30%
export const FREEZE = { sec: .9, raid: .3 };
export const OGRE_SWING = { r: 9, half: .7 };   // 몽둥이 휘두르기: 반지름(칸) · 반쪽 각도

// ───────── 생활 경험치 (2026-11-16): 생활 놀거리로도 레벨이 오름 ─────────
// 사냥터 방치(화면 닫고 70%) 1시간 경험치 어림값 (사냥 봇 시험으로 맞춤: Lv10 ≈ 6만, Lv30 ≈ 17만, Lv50 ≈ 29만)
export const huntIdleExp = lv => 5500 * lv + 10000;
// 화면을 닫은 동안 경험치만 효율 offlineExp(10%), 골드·자원은 offlineEff(50%) 그대로 (2026-11-19 사용자 결정: 자고 일어나 24업은 너무 많음). 최대 시간 8 → 4시간
export const OFF_XP = () => HUNT.offlineExp / HUNT.offlineEff;
// 자동 생활 1시간 경험치 = 사냥 방치의 50% (사용자 결정)
export const LIFE_EXP_RATE = .5;
export const lifeExpHour = lv => Math.round(huntIdleExp(lv) * LIFE_EXP_RATE);
// 직접 하는 생활 한 번에 주는 경험치 = 자동 생활 1시간 경험치 ÷ 아래 숫자 (직접 하면 자동과 비슷하거나 조금 많게)
//   낚시 성공 1마리(10초마다) · 채집 1번 · 카페 알바 1번(1분) · 작물 1포기 수확
// 2026-11-25 생활 대개편 (life 브랜치): 생활 활동(낚시·벌목·채광·수확)은 전투 경험치 대신 생활 레벨 경험치 → assets/js/game-life.js
//   LIFE_ON = false면 예전처럼 전투 경험치. 카페 알바 · 주민 임무 · 가이드는 예전처럼 전투 경험치 (개발 지시서)
export const LIFE_ON = true, LIFE_XP_EACH = { fish: 1, farm: .8, wood: 1, mine: 1 }   /* 2026-12-10 사용자: 낚시 · 농사 올림 (.5 · .55 → 1 · .8) /  2026-12-02 사용자: 벌목 · 채광 1.5배 (장신구 제작보다 너무 느림) → 같은 날 둘 다 1로 */, LIFE_OFF_XP = .1;   // 2026-11-30 사용자: 채집 레벨이 너무 잘 오름 → 1/10, 그다음 네 분야를 맞춤 — 보통 손으로 1시간에 낚시 약 230마리 · 수확 약 220칸 · 벌목 약 300번 · 채광 약 260번 × 한 번 경험치 ≈ 시간당 상한 120 (LIFE_BUCKET)
export const LIFE_EXP_DIV = { fish: 1000, gather: 300, job: 120, crop: 600 };   // 2026-11-20 텃밭 개편: 수확이 훨씬 잦아져서 crop 150 → 600   // 2026-11-17 너무 많이 올라서 줄임 (예전 250 · 60 · 55 · 40)
export const lifeExp = (c, k, n = 1) => c.lv >= LV_CAP ? 0 : Math.max(1, Math.round(lifeExpHour(c.lv) / LIFE_EXP_DIV[k] * n * (1 + (derive(c).expB || 0) / 100)));

// ───────── 자동 생활 (마을에서 벌목·채광·알바·낚시·농사를 알아서 돌아가며 함) ─────────
// 직접 하는 것보다 효율이 낮음. 창을 닫아도 최대 8시간까지 계속. life.auto = { on, at, acc(소수점 남은 양) }
export const AUTO_LIFE = { max: 8 * 3600,
  perHour: lv => ({ wood: 36, stone: 24, fish: 0, farm: 0, gold: 6 * (200 + 32 * lv) + 30 * lv + 1400 }) };   /* 예전 자동 생활 (안 씀) */   // 1시간에 모이는 양
// 마지막 정산 뒤 흐른 시간만큼 쌓아 줌. 받은 양(정수)을 돌려줌 (없으면 null)
export function autoSettle(c, now) {
  const A = c.life.auto; if (!A?.on) return null;
  const sec = Math.max(0, Math.min(AUTO_LIFE.max, (now - (A.at || now)) / 1000)); A.at = now; if (!sec) return null;
  const D = derive(c), P = AUTO_LIFE.perHour(c.lv), acc = A.acc || (A.acc = {}), got = {};
  const add = (k, v) => { acc[k] = (acc[k] || 0) + v * sec / 3600; const n = Math.floor(acc[k]); if (n > 0) { acc[k] -= n; got[k] = n; } };
  add('wood', P.wood); add('stone', P.stone); add('fish', P.fish); add('farm', P.farm); add('gold', P.gold * (1 + D.goldB / 100)); add('exp', lifeExpHour(c.lv) * (1 + (D.expB || 0) / 100));
  const L = c.life;
  if (got.wood) L.res.wood += got.wood; if (got.stone) L.res.stone += got.stone;
  if (got.fish) L.coins.fish += got.fish; if (got.farm) L.coins.farm += got.farm; if (got.gold) c.gold += got.gold; if (got.exp) got.up = addExp(c, got.exp);
  return Object.keys(got).length ? { ...got, sec: Math.round(sec) } : null;
}

// ───────── 화면을 닫은 동안 (2026-11-17): 효율 50% 중 절반은 사냥(settle), 절반은 마을 일 ─────────
// 1시간어치(효율 적용 뒤) 마을 일로 받는 것: 경험치·골드는 사냥 1시간과 비슷, 그리고 자원·코인
// ───────── 화면 보호기 (2026-11-20): 5분 동안 아무 조작이 없으면 화면이 '자동 사냥 중… / 자동 생활 중…'으로 바뀌고 요청을 멈춤 ─────────
// 화면은 4분마다 신호(/api/saver)만 보냄. 신호가 오는 동안은 효율 100% (사용자 결정): 사냥은 settle의 100% 구간을 gap초까지, 자동 생활은 서버가 시간으로 계산
// 신호가 끊기면(화면을 닫으면) 원래 자리 비움 규칙. life: 자동 생활 1시간에 하는 양 (나무·바위 캐기 횟수, 낚시 던지기, 텃밭 칸마다 수확)
export const SAVER = { idle: 600e3 /* 2026-12-02 사용자: 5 → 10분 */, beat: 60e3, gap: 330, woodOnly: { trees: 160, rocks: 0, casts: 0, harvest: 0 }, mineOnly: { trees: 0, rocks: 160, casts: 0, harvest: 0 }, life: { trees: 80, rocks: 80, casts: 130, harvest: 6 /* 2026-12-02 작물 시간 2배 → 절반 */ },   /* 2026-11-28 생활 브랜치에서 가져옴: 벌목만 · 채광만 */
  fishOnly: { trees: 0, rocks: 0, casts: 200, harvest: 0 } };   // 2026-11-23 '낚시만' 자동: 낚시만 함 (던지기 1번 ≈ 입질 6.5초 + 쉬기 3초 + 더 쉬기 5초 + 자리 옮기기). 예전엔 모드와 상관없이 나무·바위·텃밭까지 다 줬음
// 2026-11-23 제보 '자동 낚시 숫자가 안 올라감': 화면 보호기(5분 가만히) 중 자동 생활은 이 계산으로 넘어가는데, 예전엔 평균 값으로 골드·자원만 주고
//   기록(cnt)을 하나도 안 셌음 → 낚은 수·낚시 횟수·도감·캔 나무/바위·수확 수가 멈춰서 왕 세트·랭킹·주민 임무·가이드·칭호가 안 올라갔음
//   → 던지기·캐기·수확을 한 번씩 굴려서 손으로 한 것과 같은 기록을 셈 (받는 양의 평균은 예전과 같음). 2026-11-27부터 낚은 물고기·작물은 낚시점 · 텃밭 창고 자동 판매 설정대로 (안 파는 등급은 가방, 꽉 차면 멈춤)
//   돌려줌의 fishBest·cropBest·fishN·cropN = 서버가 낚시·농사 랭킹판 기록에 씀 (sv.got에 쌓이지 않게 _로 시작)
// 2026-11-28 (생활 브랜치에서 가져옴) 자동 생활 체크(pick = ['farm','tree','rock','fish','sea'])대로만 정산. 걸어 다니는 일(벌목 · 채광 · 낚시)은 시간을 나눠 씀:
//   각 일 = 그 일만 할 때(벌목 160 · 채광 160 · 낚시 200번/시간) × min(1, 1.5 / 고른 일 수). 강 · 바다를 둘 다 고르면 번갈아, 하나만이면 그 물만. 텃밭은 고를 때만. 체크가 없으면 예전 종류(kind)로
export const SAVER_PICK = { tree: 160, rock: 160, fish: 200, harvest: 6 /* 2026-12-02 작물 시간 2배 */, share: 1.5 };
export function saverRates(pick) {
  const P = new Set(pick), walk = ['tree', 'rock', P.has('fish') || P.has('sea') ? 'fishing' : ''].filter(k => k && (k === 'fishing' || P.has(k))), k = walk.length ? Math.min(1, SAVER_PICK.share / walk.length) : 0;
  return { trees: P.has('tree') ? SAVER_PICK.tree * k : 0, rocks: P.has('rock') ? SAVER_PICK.rock * k : 0, casts: P.has('fish') || P.has('sea') ? SAVER_PICK.fish * k : 0, harvest: P.has('farm') ? SAVER_PICK.harvest : 0, river: P.has('fish'), sea: P.has('sea') };
}
// 2026-12-02 사용자: 화면 보호기 중에도 직접 할 때와 수확량이 같아야 함 → 속도 효과(도구 · 장신구 · 칭호 · 가구 · 미식 · 도감 · 호미 · 요리)를 똑같이 씀
//   기본 횟수(SAVER · SAVER_PICK)는 '효과 없을 때' 기준. 한 번 = 걷기 · 쉬기 몫(그대로) + 채집 · 입질 · 성장 몫(효과로 줄어듦)
let GSEC = null; export function setSaverGatherSec(f) { GSEC = f; }   // game-life.js가 gatherSec을 넣어 줌 (서로 불러오기 꼬임 막기)
const FISH_WAIT_AVG = .08 * FISHING.waitMin * .8 + .07 * FISHING.waitMax * 1.15 + .85 * (FISHING.waitMin + FISHING.waitMax) / 2;   // fishWait 평균(ms)
export function saverSpeed(c, fx) {
  const per = (n, base, now) => { if (!(n > 0)) return n; const cyc = 3600 / n, rest = Math.max(0, cyc - base); return 3600 / (rest + now); };
  const gs = k => GSEC ? GSEC(c, k, GATHER[k].sec) : GATHER[k].sec, w = FISH_WAIT_AVG / 1000;
  const { hoe } = farmGear(c), grow = Math.max(1, Math.ceil(FARM.growMin * (1 - (HOES[hoe]?.[3] || 0)))) / (1 + (fx.growSpd || 0) / 100);
  return { tree: n => per(n, GATHER.tree.sec, gs('tree')), rock: n => per(n, GATHER.rock.sec, gs('rock')), fish: n => per(n, w, w / (1 + (fx.fishSpd || 0) / 100)), farm: n => n * FARM.growMin / grow };
}
// 2026-12-04 사용자: 화면 보호기 낚시도 물고기 그림자 덤을 평균만큼 — 던지기 중 이 몫은 그림자에 던진 것으로 (미끼 +3단계 · 두 번 굴려 비싼 쪽 · 낚을 확률 +12%p, 직접 할 때와 같은 계산)
export const SAVER_SHADOW = .3;
export function saverLife(c, sec, kind, pick) {
  if (!(sec >= 1)) return null;
  const D = derive(c), fx = D.fx || {}, h = sec / 3600, L = c.life, S = Array.isArray(pick) && pick.length ? saverRates(pick) : kind === 'fish' ? SAVER.fishOnly : kind === 'woodonly' ? SAVER.woodOnly : kind === 'mineonly' ? SAVER.mineOnly : SAVER.life, R = n => Math.floor(n) + (Math.random() < n % 1 ? 1 : 0);
  const cn = L.cnt || (L.cnt = {}), { rod, bait } = fishGear(c), { hoe, fert } = farmGear(c),   /* 2026-11-29 레벨 제한 */ ri = a => a[0] + Math.floor(Math.random() * (a[1] - a[0] + 1));
  const got = { wood: 0, stone: 0, fish: 0, crop: 0, gold: 0 }, out = {}, SP = saverSpeed(c, fx), luck = () => Math.random() * 100 < (D.lucky || 0);   /* 2026-12-02 속도 · 대박도 직접 할 때와 같게 */
  // 나무·바위 (캔 횟수 trees/rocks, 얻은 개수 wood/stone)
  const nt = R(SP.tree(S.trees) * h), nr = R(SP.rock(S.rocks) * h), ga = fx.gather || 0;
  for (let i = 0; i < nt; i++) got.wood += (ri(GATHER.tree.amt) + ga) * (luck() ? 2 : 1);   /* 직접: (기본 + 채집량) × 대박 2배 */
  for (let i = 0; i < nr; i++) got.stone += (ri(GATHER.rock.amt) + ga) * (luck() ? 2 : 1);
  if (nt) { cntAdd(c, 'trees', nt); cntAdd(c, 'wood', got.wood); } if (nr) { cntAdd(c, 'rocks', nr); cntAdd(c, 'stone', got.stone); }
  // 낚시: 던질 때마다 낚을 확률 → 물고기 (강·바다 번갈아). 낚자마자 팔림
  // 2026-11-27 사용자: 낚시점 '낚자마자 팔기'(life.fsell) 설정대로 — 체크 안 한 등급은 물고기 가방에 넣음. 가방이 꽉 차면 그때 낚시를 멈춤 (손 낚시와 같음)
  const casts = R(SP.fish(S.casts) * h), hit = fishHit(rod, fx), fm = 1 + ((fx.fishP || 0) + (fx.fishC || 0) + (D.lukV || 0)) / 100,   /* 2026-12-02 운 값도 직접처럼 */ fbag = Array.isArray(L.fbag) ? L.fbag : (L.fbag = []), now = Date.now();
  let done = 0; const cast0 = fishCasts(cn);
  for (let i = 0; i < casts; i++) {
    done++;
    const sea = S.river === undefined ? i % 2 === 1 : S.river && S.sea ? i % 2 === 1 : !!S.sea,   /* 체크: 강만 · 바다만 · 둘 다 번갈아 */ shd = Math.random() < SAVER_SHADOW, lu = lureFish(c, rod, sea, shd ? FSHADOW.bait : 0);   // 2026-11-25 생활 7단계 특수 미끼: 던질 때마다 (놓쳐도) 1번, 효과 없으면 안 씀
    if (lu.use) { lureSpend(c, 'bait'); got.lureB = (got.lureB || 0) + 1; }
    if (Math.random() >= Math.min(.99, hit + (shd ? FSHADOW.hit : 0))) continue;
    let f0 = rollFish(rod, lu.t, sea, lu.mod, gTier(rod, bait)); if (shd) { const b2 = Math.min(9, lu.t + FSHADOW.bait), f2 = rollFish(rod, b2, sea, lu.mod, gTier(rod, bait)), f3 = rollFish(rod, b2, sea, lu.mod, gTier(rod, bait)); f0 = f2.price >= f3.price ? f2 : f3; }
    const f = f0, sell = Math.min(FISH_PRICE_MAX, Math.round(f.price * fm)), big = isBigFish(f), keep = !L.fsell?.[f.grade];
    if (keep && fbag.length >= FISH_BAG) { got.fishFull = 1; done--; break; }
    got.fish++; cntAdd(c, 'fish'); cntAdd(c, 'fc_' + f.id);
    if (keep) { fbag.push({ k: L.fbk = (L.fbk || 0) + 1, id: f.id, len: f.len, p: sell, at: now }); got.fishKeep = (got.fishKeep || 0) + 1; }
    else { got.gold += sell; cntAdd(c, 'fishSold'); cntAdd(c, 'fishG', sell); cntAdd(c, 'svFishG', sell); }   /* 경제 기록 보완: 화면 보호기 몫을 따로 (직접 낚시 = fishG − svFishG) */
    if (luck() && (!keep || fbag.length < FISH_BAG)) { got.fish++; cntAdd(c, 'fish'); cntAdd(c, 'lucky'); if (keep) { fbag.push({ k: L.fbk = (L.fbk || 0) + 1, id: f.id, len: f.len, p: sell, at: now }); got.fishKeep = (got.fishKeep || 0) + 1; } else { got.gold += sell; cntAdd(c, 'fishSold'); cntAdd(c, 'fishG', sell); cntAdd(c, 'svFishG', sell); } }   /* 2026-12-02 🍀 대박: 한 마리 더 (직접과 같음) */
    if (f.grade === 'legend') { cntAdd(c, 'lf_' + f.id); cntAdd(c, 'legendFish'); }
    if (big) cntAdd(c, 'perfect'); if (f.n === '낡은 장화') cntAdd(c, 'boot');
    const it = { id: f.id, i: f.i, n: f.n, grade: f.grade, len: f.len, price: sell };
    if (!out.fp || sell > out.fp.price) out.fp = it; if (!out.fl || f.len > out.fl.len) out.fl = it;
    if (f.grade === 'legend' && (!out.lf || sell > out.lf.price)) out.lf = it;   // 전설은 마을 소식·광장 전광판에도
  }
  if (done) cn.cast = cast0 + done;
  // 텃밭: 칸마다 수확 (심기도 같이 셈). 다 자란 작물은 바로 팔림
  const crops = R(SP.farm(S.harvest) * farmPlots(hoe) * h), cm = 1 + ((fx.farmP || 0) + (D.lukV || 0)) / 100,   /* 2026-12-02 성장 속도 · 호미 · 운 값도 직접처럼 */ best = L.cbest || (L.cbest = {});
  const F = L.farm || {}, cbag = Array.isArray(F.bag) ? F.bag : null;   // 2026-11-27 사용자: 텃밭 창고 '수확하자마자 팔기'(farm.sell) 설정대로 — 체크 안 한 등급은 작물 가방에. 가방이 꽉 차면 멈춤
  for (let i = 0; i < crops; i++) {
    const lu = lureCrop(c, hoe), r = rollCrop(hoe, lu.t, lu.mod, gTier(hoe, fert)); if (!r) break;
    if (lu.seed) lureSpend(c, 'seed');
    if (lu.use) { lureSpend(c, 'fert'); got.lureF = (got.lureF || 0) + 1; }   // 2026-11-25 생활 7단계 특수 비료: 심을 때마다 1번 (보호기 수확 = 심기 한 번)
    const x = CROP_BY[r.id]; if (!x) continue;
    const p = Math.min(FARM.priceMax, Math.round(r.p * cm)), keep = !!cbag && !F.sell?.[x.grade];
    if (keep && cbag.length >= FARM.bag) { got.cropFull = 1; break; }
    got.crop++; cntAdd(c, 'cc_' + x.id);
    if (keep) { cbag.push({ k: (F.seq = (F.seq || 0) + 1), id: x.id, g: r.g, p, at: Date.now() }); got.cropKeep = (got.cropKeep || 0) + 1; }
    else { got.gold += p; cntAdd(c, 'cropSold'); cntAdd(c, 'cropG', p); cntAdd(c, 'svCropG', p); } /* 직접 농사 = cropG − svCropG */
    if (luck() && (!keep || cbag.length < FARM.bag)) { cntAdd(c, 'lucky'); if (keep) { cbag.push({ k: (F.seq = (F.seq || 0) + 1), id: x.id, g: r.g, p, at: Date.now() }); got.cropKeep = (got.cropKeep || 0) + 1; } else { got.gold += p; cntAdd(c, 'cropSold'); cntAdd(c, 'cropG', p); cntAdd(c, 'svCropG', p); } }   /* 2026-12-02 🍀 대박: 하나 더 (직접과 같음, 생활 경험치 · 수확 수는 직접처럼 안 셈) */ if (!best[x.id] || r.g > best[x.id]) best[x.id] = r.g;
    if (x.grade === 'rare') cntAdd(c, 'rareCrop'); if (x.grade === 'legend') cntAdd(c, 'legendCrop'); if (isBigCrop(x.id, r.g)) cntAdd(c, 'bigCrop');
    const it = { id: x.id, g: r.g, p }; if (!out.cp || p > out.cp.p) out.cp = it; if (!out.cw || r.g > out.cw.g) out.cw = it;
    if (x.grade === 'legend' && (!out.lc || p > out.lc.p)) out.lc = it;
  }
  if (got.crop) { cntAdd(c, 'crops', got.crop); cntAdd(c, 'plant', got.crop); }
  got.trees = nt; got.rocks = nr;   // 2026-11-25 캔 횟수 (부르는 곳이 신규 재료를 행동마다 굴림)
  if (LIFE_ON) { got.exp = 0; got.lx = { wood: nt * LIFE_XP_EACH.wood, mine: nr * LIFE_XP_EACH.mine, fish: got.fish * LIFE_XP_EACH.fish, farm: got.crop * LIFE_XP_EACH.farm }; }   // 2026-11-25 생활 경험치 (부르는 곳이 lifeGain으로 줌)
  else got.exp = Math.round(lifeExpHour(c.lv) * ((nt + nr) / LIFE_EXP_DIV.gather + got.fish / LIFE_EXP_DIV.fish + got.crop / LIFE_EXP_DIV.crop) * (1 + (D.expB || 0) / 100));
  L.res.wood += got.wood; L.res.stone += got.stone; c.gold += got.gold; got.up = got.exp ? addExp(c, got.exp) : 0;
  if (out.fp) got._fish = { n: got.fish, fp: out.fp, fl: out.fl }; if (out.cp) got._crop = { n: got.crop, cp: out.cp, cw: out.cw };
  if (out.lf) got._lf = out.lf; if (out.lc) got._lc = out.lc;
  return got;
}
export const OFFLINE_LIFE = lv => ({ exp: huntIdleExp(lv) / .7, gold: (1500 * lv + 8000) * .3 + 1100, wood: 40, stone: 28, fish: 0, farm: 0 });   // 2026-11-20 텃밭 코인 5 → 골드 500   // 2026-11-20 낚시 코인 6 → 골드 600
export function offlineLife(c, sec) {
  if (sec < 1) return null;
  const D = derive(c), P = OFFLINE_LIFE(c.lv), h = sec / 3600, L = c.life, got = {};
  for (const k of ['wood', 'stone', 'fish', 'farm']) got[k] = Math.floor(P[k] * h);
  got.gold = Math.round(P.gold * h * (1 + (D.goldB || 0) / 100)); got.exp = LIFE_ON ? 0 : Math.round(P.exp * h * OFF_XP() * (1 + (D.expB || 0) / 100));
  if (L) { L.res.wood += got.wood; L.res.stone += got.stone; L.coins.fish += got.fish; L.coins.farm += got.farm; }
  // 2026-11-25 생활 경험치: 마을 일에 배정된 시간(= sec ÷ 효율, 효율을 경험치에 또 곱하지 않음) × 화면 보호기 '전체' 기대 경험치 × 10%. 부르는 곳이 lifeGain으로 줌
  if (LIFE_ON) { const lh = h / HUNT.offlineEff, S = SAVER.life, k = lh * LIFE_OFF_XP, hit = fishHit(L?.fish?.rod || 0, D.fx); got.lx = { wood: S.trees * LIFE_XP_EACH.wood * k, mine: S.rocks * LIFE_XP_EACH.mine * k, fish: S.casts * hit * LIFE_XP_EACH.fish * k, farm: S.harvest * farmPlots(L?.farm?.hoe || 0) * LIFE_XP_EACH.farm * k }; }
  c.gold += got.gold; got.up = got.exp ? addExp(c, got.exp) : 0;
  return got;
}
// 마을에서 자리 비운 동안의 사냥 몫 (2026-11-18): 사냥터에 없으니 사냥 1시간 어림값(경험치·골드)만 받음
// kill: 2026-11-19 경험치에서 거꾸로 셈 (그 레벨 사냥터 몬스터 평균 경험치로 나눔). 예전 60 + 레벨×2는 경험치에 비해 17배쯤 적어서 '4마리에 경험치 2만'처럼 보였음
const fieldMonExp = lv => { const f = [...FIELDS].reverse().find(f => lv >= f.min) || FIELDS[0]; return f.mons.reduce((a, k) => a + MONS[k].exp * expPenalty(lv, MONS[k].lv), 0) / f.mons.length; };
export const OFFLINE_HUNT = lv => { const exp = huntIdleExp(lv) / .7; return { exp, gold: (1500 * lv + 8000) * .55, kill: exp / fieldMonExp(lv) }; };
// 접속 종료 보상은 최대 8시간까지 해금 사냥터의 기본 골드와 경험치로 계산한다.
export function awayFx(c) { const fx = pureFx(c); for (let i = 0; i < Math.min(c._w?.lv || 0, VILLAGE.length); i++) addFx(fx, VILLAGE[i].fx); return fx; }   // 버프 뺀 효과 (칭호·스킨·도감·장비 + 다 지은 공동 건설)
// 2026-11-28 사용자: 최고 레벨이면 경험치 보상은 그냥 안 줌 (골드로 바꾸지 않음)
export const capped = c => c.lv >= LV_CAP;
export function giveExp(c, n) { if (!(n > 0) || capped(c)) { if (capped(c)) c.exp = 0; return { up: 0, gold: 0 }; } return { up: addExp(c, n), gold: 0 }; }
export function offlineAway(c, sec) {
  const s = Math.min(HUNT.offlineMax, Math.max(0, sec)); if (s < 60) return null;
  const m = s / 60 * HUNT.offlineEff, kills = m * HUNT_REWARD_KILLS_PER_MIN;
  const got = { sec: Math.round(s), min: Math.round(m), gold: huntRewardGold(c, kills), exp: huntRewardExp(c, kills) };
  c.gold += got.gold; got.up = addExp(c, got.exp); if (c.life?.cnt) cntAdd(c, 'offG', got.gold);
  return got;
}
export function offlineHuntAway(c, sec) {
  if (sec < 1) return null;
  const D = derive(c), P = OFFLINE_HUNT(c.lv), h = sec / 3600;
  const got = { kill: Math.floor(P.kill * h), gold: Math.round(P.gold * h * (1 + (D.goldB || 0) / 100)), exp: Math.round(P.exp * h * OFF_XP() * (1 + (D.expB || 0) / 100)) };
  c.gold += got.gold; got.up = addExp(c, got.exp);
  return got;
}

// ───────── 집 업그레이드 (마을회관, 2026-11-18 8단계): 일반 집 → 다락방 집 → 2층 집 → 저택 → 빌라 → 3층 빌라 → 4층 빌라 → 궁전 ─────────
// inc = 1시간 임대 수입(골드, 호화로운 집부터). 수입은 최대 HOUSE_INC_CAP 시간까지만 쌓임 → 마을회관에서 받기
// 2026-11-21 이름 바꿈 (사용자 요청: '저택'이 빌라보다 좋아 보여 헷갈림) → 빈약한·평범한·좋은·호화로운 집 → 같은 순서의 빌라. 그림·값은 그대로
export const HOUSE_TIERS = [
  { n: '빈약한 집' },
  // 2026-11-26 사용자: 집 안 크기(가구 칸)가 효과와 이어져서 다음 단계를 더 비싸게 + 생활 가공품(공방 제작) 필요. mats = { 재료 id: 개수 } (game-life MAT_BY)
  //   골드는 예전의 약 3~10배 (위 단계일수록 더), 가공품은 단계마다 한 단계 위 재료 (판자 → 주괴 → 고급 → 직물 · 가죽 → 특수 · 세공석)
  // 2026-11-27 사용자: 집 단계마다 🧱 벽돌 (일반 돌을 많이 쓰게: 벽돌 1 = 석재 3)
  { n: '평범한 집', cost: { gold: 100000, wood: 300, stone: 200 }, mats: { plank: 20 , brick: 30} },
  { n: '좋은 집', cost: { gold: 400000, wood: 700, stone: 500 }, mats: { plank: 40, ingot: 15 , brick: 80} },
  { n: '호화로운 집', cost: { gold: 1500000, wood: 1500, stone: 1100 }, mats: { fine_plank: 15, ingot: 40 , brick: 150}, inc: 5000 },
  { n: '빈약한 빌라', cost: { gold: 4000000, wood: 2800, stone: 2100 }, mats: { fine_plank: 30, fine_ingot: 15 , brick: 250}, inc: 9000 },
  { n: '평범한 빌라', cost: { gold: 10000000, wood: 4500, stone: 3500 }, mats: { fine_plank: 50, fine_ingot: 30, cloth: 10 , brick: 400}, inc: 15000 },
  { n: '좋은 빌라', cost: { gold: 25000000, wood: 7000, stone: 5500 }, mats: { special_plank: 15, fine_ingot: 50, leather: 15 , brick: 600}, inc: 25000 },
  { n: '호화로운 빌라', cost: { gold: 60000000, wood: 10000, stone: 8000 }, mats: { special_plank: 30, special_ingot: 15, cut_quartz: 10 , brick: 900}, inc: 45000 },
];
export const HOUSE_INC_CAP = 12;
// 임대 수입 정산 (h = life.house). 돌려줌: { have(받을 수 있는 골드), cap, rate }
// 2026-12-01 사용자: 생활 업데이트를 본 서버에 올릴 때 모든 집 단계를 1단계(빈약한 집)로. 올리는 데 쓴 재화는 본 서버 값(HOUSE_TIERS_OLD)으로 모두 돌려줌 · 쌓인 임대 수입도 줌 · 집 자리는 그대로
//   한 번만 (life.house.rs = HOUSE_RESET.v). 끄려면 on: false. 새 단계 값(HOUSE_TIERS)은 가공품까지 필요해서 예전에 싸게 올린 단계를 그대로 두면 불공평
export const HOUSE_RESET = { on: true, v: 1 };
export const HOUSE_TIERS_OLD = [null, { gold: 30000, wood: 300, stone: 200 }, { gold: 100000, wood: 700, stone: 500 }, { gold: 300000, wood: 1500, stone: 1100 }, { gold: 700000, wood: 2800, stone: 2100 },
  { gold: 1500000, wood: 4500, stone: 3500 }, { gold: 3000000, wood: 7000, stone: 5500 }, { gold: 6000000, wood: 10000, stone: 8000 }];   // 본 서버 game-rules.js HOUSE_TIERS (2026-11-21 값) 그대로
const HOUSE_INC_OLD = [0, 0, 0, 5000, 9000, 15000, 25000, 45000];
export function houseReset(c, now) {   // → null 또는 { lv, gold, wood, stone, rent }
  const h = c?.life?.house; if (!HOUSE_RESET.on || !h || h.rs >= HOUSE_RESET.v) return null; h.rs = HOUSE_RESET.v;
  const lv = Math.max(0, Math.min(HOUSE_TIERS_OLD.length - 1, Math.floor(h.lv || 0))); if (!lv) return null;
  const r = { lv, gold: 0, wood: 0, stone: 0, rent: 0 }; for (let i = 1; i <= lv; i++) for (const k of ['gold', 'wood', 'stone']) r[k] += HOUSE_TIERS_OLD[i][k];
  const rate = HOUSE_INC_OLD[lv] || 0; if (rate) r.rent = Math.floor(Math.min(rate * HOUSE_INC_CAP, (h.acc || 0) + (h.at ? rate * Math.max(0, now - h.at) / 3600e3 : 0)));
  c.gold += r.gold + r.rent; c.life.res ||= {}; c.life.res.wood = (c.life.res.wood || 0) + r.wood; c.life.res.stone = (c.life.res.stone || 0) + r.stone;
  const C = c.life.cnt ||= {}; C.houseRefG = (C.houseRefG || 0) + r.gold; if (r.rent) C.rentG = (C.rentG || 0) + r.rent;
  h.lv = 0; h.acc = 0; delete h.at; h.rsr = r; return r;   // rsr = 돌려준 것 (업데이트 보상 창)
}
// 2026-12-01 업데이트 보상 창: 이미 처리된 계정도 다시 보여 주기 (집: 기록 h.rsr, 없으면 돌려준 골드 cnt.houseRefG로 단계를 되짚음)
export function houseResetView(c) {
  const h = c?.life?.house; if (!h?.rs) return null; if (h.rsr) return h.rsr;
  const g = +c.life.cnt?.houseRefG || 0; if (!g) return null; const r = { lv: 0, gold: 0, wood: 0, stone: 0, rent: 0 };
  for (let i = 1; i < HOUSE_TIERS_OLD.length && r.gold < g; i++) { r.lv = i; for (const k of ['gold', 'wood', 'stone']) r[k] += HOUSE_TIERS_OLD[i][k]; }
  return r.gold === g ? r : { ...r, gold: g };
}
export function houseSettle(h, now) {
  const rate = HOUSE_TIERS[h?.lv || 0]?.inc || 0, cap = rate * HOUSE_INC_CAP;
  if (!h || !rate) return { have: 0, cap: 0, rate: 0 };
  if (h.at) h.acc = Math.min(cap, (h.acc || 0) + rate * Math.max(0, now - h.at) / 3600e3);
  h.at = now; return { have: Math.floor(h.acc || 0), cap, rate };
}

// ───── 빙고 (2026-11-21, OX 퀴즈 대신): 관리자가 엶 → 2분 모집 → 빙고 레이스 맵에서 한 판
// - 참가자마다 1~50 중 25개로 만든 5×5 숫자판 (서버가 만들어 줌)
// - 시작 뒤 intro초가 지나면 every초마다 숫자 하나씩 (서버만 순서를 앎). 내 판에 있는 숫자는 직접 눌러 지움
// - 지운 칸으로 가로·세로·대각선 한 줄이 되면 '빙고!' 버튼. 누른 순서대로 순위. 줄이 안 됐는데 누르면 penalty초 동안 못 누름
// - 끝: 숫자를 maxCalls개 다 부르거나 모두 빙고하면 outro초 뒤
// 2026-11-23 💰 잭팟 레이드: 분수 잭팟이 터지면 2분 모집 → 1분 동안 모두가 당첨자를 때려 코인을 주움 (수동 전투 · 기본 공격만 · 모두 같은 공격 속도)
// 걸린 돈 = 당첨금 × share (나머지는 당첨자가 바로 받음). 남은 코인·줍지 못한 코인은 당첨자에게 돌아감. 당첨자는 느리게 도망 (접속 중이면 직접, 아니면 서버가 움직임)
// tick = 서버가 위치를 알리는 간격(초) · send = 화면이 내 위치를 보내는 간격 · per = 한 대에 나오는 돈 = 걸린 돈 ÷ max(minHits, 참가자 × hitsPer)
export const TYCOON_ON = false;   // 2026-12-28 사용자: 카페 타이쿤 잠시 뺌 (코드 · 그림은 그대로). true = 카페 창에 타이쿤 탭 + 서버 /api/tycoon 다시 열림
export const JACK_ON = false;   // 2026-11-25 사용자: 잭팟 레이드 잠시 끔 (끄면 분수 잭팟 당첨금은 모두 당첨자에게 · 관리자 강제 열기도 막힘). 다시 켜려면 true
export const JACK = { recruit: 60e3, fight: 30e3, outro: 6e3, share: .1, cap: 150, W: 40, H: 28, aspd: .22, range: 64, far: 150, minN: 4, spd: 165, winSpd: 180, coinN: 5, coinR: 26, land: .55, minHits: 80, hitsPer: 50, mag: 140, magSp: 520, tick: .1, send: .1 };   // 2026-11-24 사용자: 모집 2분 → 1분 · 싸움 1분 → 30초 · 한 대에 코인 더 많이 (minHits 200 → 80, hitsPer 120 → 50, coinN 3 → 5) · 자석(mag칸 px 안의 가장 가까운 사람에게 magSp px/초로 끌려감)
export const jackPer = (pool, n) => Math.max(1, Math.floor(pool / Math.max(JACK.minHits, n * JACK.hitsPer)));
// ───────── 🦘 점프 레이스 (2026-11-24 사용자: 빙고처럼 관리자가 열면 모집 → 다 같이 2D 옆모습 맵을 위로 올라가는 경주. 좌우 이동 + 점프만) ─────────
// 맵은 판마다 무작위(seed, 서버가 정함) → 화면 · 서버가 jumpMap(seed)로 같은 발판 · 방해물을 만듦. 좌표는 픽셀, y는 아래로 갈수록 큼 (발 높이)
// 목표는 맨 위 👑 왕관 발판 하나. 2026-11-26 사용자: 세이브 라인 다시 (9발판마다 넓은 발판 + 가로 선. 그 높이까지 올라가면(선을 건드리면) 저장 → 그보다 fall만큼 떨어지면 그 발판으로)
// 방해물: 발판 위를 굴러다니는 가시 공 · 가로로 날아다니는 새 → 닿으면 밀려남 (시작 뒤 흐른 시간으로 자리가 정해져서 모두 같은 자리에 보임)
// 보상: 칭호 · 뱃지 + 2026-11-26 이벤트 코인 (JUMP_COIN). cnt.jumpPlay 참여 · jumpClear 완주 · jump1 1위
// 2026-11-24 사용자: 점프 덜 과하게 (vj 800 → 620, 2단 점프 .7), 발판 간격도 그에 맞춤
export const JUMPMAP = { recruit: 120e3, cd: 5, time: 300, cap: 150, outro: 6, W: 640, H: 5000, g: 1900, vj: 620, v2: .7, sp: 220, fall: 360, minClear: 30, cpGap: 3, after: 30, knock: [330, 260], stun: .45 };   // 2026-12-21 사용자: cd = 입장 뒤 5초 (마지막 3 · 2 · 1) 지나 다 같이 출발   // after: 1등이 도착하면 그때부터 30초 뒤 끝 (사용자)
// 2단 점프(꼭대기에서 한 번 더)까지 써서 dy만큼 높은 곳에 내릴 때 갈 수 있는 가장 먼 가로 거리 (화면 jpJump와 같은 숫자)
export const RACE_RANK_COIN = [50, 40, 30, 20, 15, 10, 9, 8, 7, 6];
export const JUMP_COIN = rank => RACE_RANK_COIN[rank - 1] ?? 5;
export const JUMP_M = 40;   // 화면의 '꼭대기까지 N m': 40픽셀 = 1m
export const jumpReach = dy => { const M = JUMPMAP; let x = 0, y = 0, vy = M.vj, d2 = false, best = 0; for (let i = 0; i < 600; i++) { const dt = .005; vy -= M.g * dt; if (!d2 && vy <= 0) { vy = M.vj * M.v2; d2 = true; } y += vy * dt; x += M.sp * dt; if (d2 && vy < 0 && y <= dy) break; if (d2 && y >= dy) best = x; } return best; };
const JM_MEM = new Map();
export function jumpMap(seed = 1) {
  if (JM_MEM.has(seed)) return JM_MEM.get(seed);
  const M = JUMPMAP; let s = seed >>> 0; const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let z = s; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
  const P = [{ x: 0, y: M.H - 40, w: M.W, ground: 1 }], Z = []; let y = M.H - 40, x = M.W / 2 - 60, n = 0, cp = 0; const isCpN = n => n % 9 === 0;   /* 2026-11-26 사용자: 세이브 라인 다시 (9발판마다) */
  let hardAt = 3 + Math.floor(rnd() * 5);   // 2026-11-27 사용자: 세이브 구획마다 어려운 구간 하나 (2단 점프 한계 가까이 멀고 좁은 발판, p.hard)
  while (y > 330) {
    const hard = 1 - y / M.H;   // 위로 갈수록 어려움 (0 → 1)
    const dy = 66 + rnd() * (10 + hard * 10); y -= dy; n++;   // 2026-11-26 완화 (예전 72 + 14~28)
    const reach = jumpReach(dy), hs = n === hardAt, far = hs || (!isCpN(n) && hard > .2 && rnd() < .1 + hard * .12), lim = hs ? reach * .88 : far ? reach * (.72 + hard * .06) : reach * (.38 + rnd() * .1);   /* 2026-11-26 완화: 먼 점프 덜 · 덜 멀리 */   // 위로 갈수록 가끔 2단 점프 한계까지 멀리
    const isCp = isCpN(n), w = isCp ? 200 : hs ? Math.round(64 + rnd() * 12) : Math.round(160 - hard * 50 - rnd() * 20);   // 2026-11-26 완화: 발판 넓게
    const pw = P[P.length - 1].ground ? 120 : P[P.length - 1].w;
    let dir = rnd() < .5 ? -1 : 1; { const room = d => d > 0 ? M.W - 16 - (x + pw) - w : x - 16 - w; if (room(dir) < (far ? lim : 40)) dir = -dir; }
    let nx = far ? (dir > 0 ? x + pw + lim : x - lim - w) : x + dir * (40 + rnd() * (lim + 10)); nx = Math.max(16, Math.min(M.W - w - 16, nx));
    const gap = nx > x ? nx - (x + pw) : x - (nx + w); if (gap > lim) nx += (nx > x ? -1 : 1) * (gap - lim);   // 너무 멀면 당김
    const p = { x: Math.round(nx), y: Math.round(y), w, ...(isCp ? { cp: ++cp } : {}), ...(hs ? { hard: 1 } : {}) }; P.push(p); x = nx;
    if (isCp) hardAt = n + 3 + Math.floor(rnd() * 5);   // 다음 구획의 어려운 구간
    if (!isCp && !far && !hs && hard > .12 && w >= 70 && rnd() < .1 + hard * .12) Z.push({ k: 'ball', pi: P.length - 1, ph: rnd() * 6.28, v: .7 + rnd() * .8 + hard * .6 });   // 가시 공: 발판 위를 오감
    if (hard > .25 && n % 8 === 4 && rnd() < .65) Z.push({ k: 'bird', y: Math.round(y - 50 - rnd() * 20), ph: rnd() * 2000, v: 110 + rnd() * 70 + hard * 60, d: rnd() < .5 ? 1 : -1 });   // 새: 가로로 날아감
  }
  P.push({ x: Math.round(M.W / 2 - 110), y: Math.round(y - 95), w: 220, goal: 1 });
  const out = { seed, plats: P, cps: [P[0], ...P.filter(q => q.cp)], goal: P[P.length - 1], haz: Z };
  JM_MEM.set(seed, out); return out;
}
// 방해물 자리 (시작 뒤 흐른 초 tt): 가시 공 {x, y, r} · 새 {x, y, r}
export function jumpHaz(map, tt) {
  const M = JUMPMAP;
  return map.haz.map(h => {
    if (h.k === 'ball') { const p = map.plats[h.pi], u = .5 + .5 * Math.sin(tt * h.v * 2.2 / Math.max(1, p.w / 100) + h.ph); return { k: 'ball', x: p.x + 14 + (p.w - 28) * u, y: p.y - 13, r: 13 }; }
    const span = M.W + 240, u = ((tt * h.v + h.ph) % span + span) % span; return { k: 'bird', x: h.d > 0 ? u - 120 : M.W + 120 - u, y: h.y + Math.sin(tt * 3 + h.ph) * 10, r: 16, d: h.d };
  });
}
export const BINGO = { recruit: 120e3, cap: 150, max: 50, size: 5, intro: 6, every: 3.5, maxCalls: 45, outro: 6, penalty: 3, markPen: 1, W: 24, H: 16 };   // markPen: 안 나온 숫자를 누르면 그만큼(초) 칸을 못 누름 (2026-11-21)
// 빙고 종류 (2026-11-21): need = 이기려면 필요한 줄 수. 1 = 보통 빙고, 3 = 3빙고 (3줄을 채우고 '3빙고!'를 외쳐야 함)
export const bingoNeed = n => (n === 3 ? 3 : 1);
export const bingoName = n => (bingoNeed(n) === 3 ? '3빙고' : '빙고');
export const bingoCallAt = (start, i) => start + (BINGO.intro + i * BINGO.every) * 1000;   // i번째(0부터) 숫자가 나오는 시각 (ms)
export const bingoLastAt = start => bingoCallAt(start, BINGO.maxCalls - 1) + BINGO.every * 1000;   // 마지막 숫자 뒤 한 칸 쉬고 끝 (outro 전)
// 줄 12개 (칸 번호 0~24): 가로 5 · 세로 5 · 대각선 2
export const BINGO_LINES = [
  ...[0, 1, 2, 3, 4].map(r => [0, 1, 2, 3, 4].map(c => r * 5 + c)),
  ...[0, 1, 2, 3, 4].map(c => [0, 1, 2, 3, 4].map(r => r * 5 + c)),
  [0, 6, 12, 18, 24], [4, 8, 12, 16, 20],
];
// 지운 칸(비트 묶음 m: 칸 i가 지워졌으면 m의 i번째 비트) → 완성된 줄 수
export const bingoLines = m => BINGO_LINES.filter(L => L.every(i => (m >>> i) & 1)).length;
// 맵(그림 1536×1024) 바닥의 큰 5×5 칸: 네 모서리 (그림 픽셀). 바닥에 내 숫자판을 그대로 비춰 그림
export const BINGO_FLOOR = { tl: [468, 243], tr: [1068, 243], bl: [452, 780], br: [1088, 780] };
export const BINGO_WALK = { x0: .05, x1: .95, y0: .2, y1: .95 };   // 걸을 수 있는 곳 (맵 비율)
export const BINGO_HOST = { x: .5, y: .16 };                       // 김치복(숫자를 불러 주는 사람) 자리
// 보상 = 이벤트 코인 (life.bgc, 이벤트 상점 → 이벤트 코인 상점에서 씀). 2026-11-21 사용자 결정: 1위 = 참가자 수, 2위부터 하나씩 적게 (13명 → 13·12·11…, 4명 → 4·3·2·1)
// 빙고를 못 한 사람은 참가 보상 0개.
export const BINGO_JOIN_COIN = 0;
// 2026-11-21 사용자 결정: 1위 최소 30개 · 2위 최소 20개 · 3위 최소 10개 보장 (사람이 많으면 참가자 수 기준이 더 큼)
export const bingoCoins = rank => rank > 0 ? (RACE_RANK_COIN[rank - 1] ?? 5) : BINGO_JOIN_COIN;

// ───────── 🔢 넘버 러시 (2026-12-11 사용자 기획서 Downloads/넘버러시_게임기획서_v1.0.md, 지금은 개발자만 열 수 있음) ─────────
// 10라운드 카드 고르기 → 점수. 1~9 = 안정 · 모험 · 운명(3라운드부터) 중 하나, 10 = 점수 확정 / 운명에 맡기기. 결과는 서버가 공개 전에 정함
// 보상 = 빙고 · 점프 레이스와 같은 이벤트 코인 (순위 RACE_RANK_COIN, 같은 점수는 같은 순위). 직접 고른 라운드가 6번 넘어야 받음 (기획서 13)
export const NR = { recruit: 120e3, cap: 30, rounds: 10, start: 100, pick: 10, intro: 4, show: [1, 1.2, .8, 1.5], fin: { group: 2.2, solo: 2.6, tail: 3 }, outro: 4, direct: 6, rise: 100 };
export const NR_NAMES = ['시작', '축적', '도약', '경쟁', '추격', '증폭', '대격변', '재기', '결전', '최후의 선택'];
export const NR_KINDS = { safe: { n: '안정의 카드', e: 'SAFE', c: '#2fbf8f' }, risk: { n: '모험의 카드', e: 'RISK', c: '#9b5cff' }, fate: { n: '운명의 카드', e: 'FATE', c: '#e0a83a' } };
export const nrBase = r => (r <= 3 ? 50 : r <= 6 ? 100 : r === 7 ? 150 : 200);
const nrA = (r, s) => Math.max(nrBase(r), Math.floor(s * .18)), nrC = (r, s) => Math.max(nrBase(r), Math.floor(s * .1));   // 2026-12-14 사용자: 안정이 너무 셈 (점수의 30% → 18%). 시뮬 2만 판: 안정만 고른 사람 우승 41% → 16% (5가지 고르는 법 중 공정 몫 20%), 가장 꾸준한 점수는 그대로
// 표: [연산, 수, 확률%, 이름]. 덧셈 · 뺄셈의 수 = 'A' 또는 'C'의 배수 (예: '2A')
const T_SAFE = [['+', 'A', 55], ['+', '2A', 35], ['+', '3A', 10]];
const T_RISK = [
  [['+', '2C', 35], ['+', '3C', 15], ['×', 2, 15], ['−', 'C', 15], ['÷', 2, 20]],
  [['+', '2C', 30], ['+', '4C', 10], ['×', 2, 20], ['×', 3, 3], ['−', '2C', 17], ['÷', 2, 20]],
  [['+', '2C', 25], ['+', '4C', 10], ['×', 2, 22], ['×', 3, 4], ['−', '2C', 10], ['÷', 2, 29]]];
const T_FATE = [['÷', 5, 10], ['÷', 2, 25], ['+', '4C', 20], ['×', 1, 15], ['×', 2, 20], ['×', 3, 8], ['×', 5, 2]];
const T_FATE_L = [['÷', 5, 10], ['÷', 2, 25], ['+', '5C', 20], ['×', 1, 15], ['×', 2, 20], ['×', 3, 7], ['×', 5, 3]];
const T_FATE7 = [['×', 0, 18, '파멸'], ['÷', 5, 15, '붕괴'], ['÷', 2, 20, '몰락'], ['×', 1, 20, '생존'], ['×', 2, 15, '도약'], ['×', 3, 7, '각성'], ['×', 5, 4, '기적'], ['×', 10, 1, '초월']];
const T_FINAL = [['×', 0, 20, '파멸'], ['÷', 2, 32, '몰락'], ['×', 1, 25, '생존'], ['×', 2, 16, '도약'], ['×', 3, 5, '대역전'], ['×', 5, 1.5, '기적'], ['×', 10, .5, '초월']];
export const nrCanFate = r => r >= 3 && r <= 9;
export function nrTable(r, k) {
  if (r >= NR.rounds) return k === 'go' ? T_FINAL : [];
  if (k === 'safe') return T_SAFE;
  if (k === 'risk') return T_RISK[r <= 3 ? 0 : r <= 6 ? 1 : 2];
  if (k === 'fate') return !nrCanFate(r) ? [] : r === 7 ? T_FATE7 : r >= 8 ? T_FATE_L : T_FATE;
  return [];
}
// 한 줄을 지금 점수 s에 맞춘 실제 숫자로: { o, v, p, nm, to }
export function nrRow(row, r, s) {
  const [o, x, p, nm] = row; let v = x, to = s;
  if (typeof x === 'string') { const m = parseInt(x) || 1, u = x.endsWith('A') ? nrA(r, s) : nrC(r, s); v = m * u; }
  if (o === '+') to = s + v; else if (o === '−') to = s - v; else if (o === '×') to = s * v; else if (o === '÷') to = Math.floor(s / v);
  return { o, v, p, nm: nm || '', to: Math.max(0, Math.floor(to)) };
}
export const nrRows = (r, k, s) => nrTable(r, k).map(x => nrRow(x, r, s));
export function nrDraw(r, k, s, rnd = Math.random()) {   // rnd 0~1 → 고른 한 줄
  const T = nrRows(r, k, s); if (!T.length) return { o: '=', v: 0, p: 100, nm: '확정', to: s };
  let u = rnd * T.reduce((a, x) => a + x.p, 0); for (const x of T) { if ((u -= x.p) < 0) return x; } return T[T.length - 1];
}
export const nrRevive = (r, s) => (r >= 8 && s <= 0 ? NR.start : s);   // 8 · 9 · 10라운드 시작 때 0점이면 100점
export function nrRanks(list) {   // [{id, s}] → {id: 순위} (같은 점수 = 같은 순위, 다음은 건너뜀)
  const a = [...list].sort((x, y) => y.s - x.s), out = {}; a.forEach((x, i) => { out[x.id] = i && a[i - 1].s === x.s ? out[a[i - 1].id] : i + 1; }); return out;
}
// 최종 공개 순서: 기존 4위 아래를 최대 세 묶음(하위부터) → 3위 · 2위 · 1위 하나씩. 3명 이하면 모두 하나씩 (같은 점수는 참가 순번)
export function nrFinalOrder(list) {   // list = [{id, s, o 참가 순번}] (10라운드 전 점수)
  const a = [...list].sort((x, y) => y.s - x.s || x.o - y.o);
  if (a.length <= 3) return a.reverse().map(x => [x.id]);
  const top = a.slice(0, 3), low = a.slice(3).reverse(), g = Math.min(3, low.length), out = [];
  for (let i = 0; i < g; i++) out.push(low.slice(Math.floor(i * low.length / g), Math.floor((i + 1) * low.length / g)).map(x => x.id));
  return [...out, ...top.reverse().map(x => [x.id])];
}
export const nrShowSec = () => NR.show.reduce((a, b) => a + b, 0);
export const nrFinalSec = groups => groups.reduce((a, g) => a + (g.length > 1 ? NR.fin.group : NR.fin.solo), 0) + NR.fin.tail;
// 2026-12-12 사용자: 미니 게임 센터에서 누구나 여는 빙고 레이스 · 넘버 러시 (개발자가 여는 것은 예전 규칙 그대로)
// 신청 min명 이상이면 시작, 모자라면 취소. 모집이 끝나거나(취소 포함) 게임이 끝나고 cd 뒤부터 다시 열 수 있음
// 보상 = 이벤트 코인 1위 = 참가자 수 × 2, 한 등수마다 2개씩 적게, 꼴찌 2개 (빙고를 못 한 사람도 2개) — 2026-12-12 사용자: 5명 10~2개 · 13명 26~2개
export const MINI_PUB = { min: 5, cd: 60e3 };
export const MINI_ADM_REC = 30e3;   // 2026-12-19 사용자: 관리자(개발자)가 여는 미니 게임은 모집 30초 (누구나 여는 것은 2분 그대로)
export const pubCoin = (rank, n) => 2 * (rank > 0 ? Math.max(1, (n | 0) - rank + 1) : 1);
// ───── ✊ 역전! 가위바위보 (2026-12-19 사용자 기획서 Downloads/reversal_rock_paper_scissors.md) ─────
// 1대1 토너먼트. 처음 가위바위보 승자 역전 확률 90% · 패자 70% → 지고 있는 사람이 자기 확률로 역전 시도 → 성공하면 상대를 이기는 패로 바뀌고 자기 확률만 −10%p → 실패하면 끝 (상대 승리)
// 화면 · 서버가 같은 시간표(rpsDur)를 씀. 결과(steps)는 서버가 정해서 보냄
// 2026-12-21 민대21 · 꼬마리븐 건의: 누구나 연 판은 '나를 이긴 사람이 우승' 보너스가 인원과 상관없이 10개라 1등상(7명 14개)보다 셀 때가 있었음
//   → 누구나 연 판: 이긴 경기마다 +winC · 응원 보너스 = 참가자 수의 절반 (최소 2). 관리자가 연 판은 예전 그대로 10
export const rpsKo = (n, pub) => (pub ? Math.max(2, Math.round((n | 0) / 2)) : RPS.koBonus);
export const RPS = { recruit: 120e3, cap: 64, pick: 10, redo: 5, reveal: 1.5, charge: 2, hit: 1.3, endPause: 3, between: 5.5, redoGap: 1.8, drawMax: 10, bigIntro: 2.6, p0: [90, 70], step: 10, koBonus: 10, winC: 3 };   /* 2026-12-19 사용자: 판 사이 5초 대진표(between) · 비기면 1.8초 크게 알림(redoGap) /  2026-12-19 사용자: 나를 이긴 사람이 우승하면 이벤트 코인 +koBonus (직접 골랐을 때만) */
export const RPS_HANDS = ['s', 'r', 'p'];   // 가위 · 바위 · 보
export const RPS_NM = { s: '가위', r: '바위', p: '보' }, RPS_IC = { s: '✌️', r: '✊', p: '✋' };
export const RPS_BEAT = { s: 'r', r: 'p', p: 's' };   // 이 패를 이기는 패 (가위 → 바위, 바위 → 보, 보 → 가위)
export const rpsWins = (a, b) => RPS_BEAT[b] === a;
// 역전 사슬: ka · kb = 처음 패(서로 다름). 돌려줌 { w0: 처음 이긴 쪽 0|1, steps: [[누가, 성공?, 바뀐 패, 시도 확률]…], w: 최종 승자 0|1 }
export function rpsChain(ka, kb, rnd = Math.random) {
  const w0 = rpsWins(ka, kb) ? 0 : 1, pr = [0, 0], hand = [ka, kb]; pr[w0] = RPS.p0[0]; pr[1 - w0] = RPS.p0[1];
  let lead = w0; const steps = [];
  for (let n = 0; n < 40; n++) {
    const who = 1 - lead, p = Math.max(0, pr[who]), ok = p > 0 && rnd() * 100 < p;
    if (!ok) { steps.push([who, 0, hand[who], p]); break; }
    hand[who] = RPS_BEAT[hand[lead]]; pr[who] -= RPS.step; steps.push([who, 1, hand[who], p]); lead = who;
  }
  return { w0, steps, w: lead };
}
export const rpsDur = steps => (RPS.reveal + steps.length * (RPS.charge + RPS.hit) + RPS.endPause) * 1000;   // 공개부터 끝까지 (ms)
export const rpsStageName = left => (left <= 2 ? '결승' : left <= 4 ? '준결승' : `${left}강`);
export const rpsBig = left => left <= 4;   // 준결승 · 결승은 모두가 봄
// 순위: 우승 1 · 준우승 2 · 준결승 탈락 3 · 8강 탈락 5 · 16강 탈락 9 …  (탈락한 판의 남은 인원 / 2 + 1)
export const rpsPlace = left => Math.floor(left / 2) + 1;
export const nrCoins = rank => (rank > 0 ? RACE_RANK_COIN[rank - 1] ?? 5 : 0);   // 빙고 · 점프와 같음

// ───────── 황금 던전 (2026-11-22) ─────────
// 던전 입구 → 티켓 1장으로 30초. 스테이지마다 황금 몬스터 20마리가 아주 빠르게 하나씩 나오고, 다 나오면 바로 다음 스테이지 (잡든 못 잡든)
// 한 마리 골드 = 10 × 2^(스테이지−1) (1스테이지 10 · 2스테이지 20 · 3스테이지 40 …). 스테이지마다 몬스터 체력·몸통박치기가 세짐
// 결과는 화면이 실제로 싸운 처치 수를 보내고, 서버는 gdgCap으로 내 초당 피해로 낼 수 있는 만큼까지만 인정
// 티켓은 한국 날짜마다 3장. 소탕 = 티켓 1장으로 지금까지 다 물리친 가장 높은 스테이지까지의 골드를 바로 받음
// 2026-11-22 v2 (사용자 요청): 진짜로 싸움 — 몬스터는 맵 가장자리 아무 데서나 무작위로 나오고, 캐릭터는 직접 돌아다님(공격은 자동).
//   게임 속도는 사냥터와 같음(몬스터 걷는 속도 spd). 몬스터만 빠르게 나오고 20마리가 다 나오면 바로 다음 스테이지 → 진행이 빠름
//   결과는 화면이 보냄 → 서버는 내 초당 피해로 낼 수 있는 만큼(gdgCap)까지만 인정
// 2026-11-23 마을 금고: 골드를 쓰는 모든 곳(공동 건설 기부·쓰러져 잃은 골드 빼고)의 rate만큼 마을회관에 모임 (모두 볼 수 있음, 쓸 곳은 나중에)
export const HALL_FUND = { rate: .01 };
export const GDG_LOCK = false;   // 2026-11-24 사용자: 황금 던전 다시 엶 (2026-11-23부터 능력치 개편 동안 잠갔었음. true면 입장·소탕 모두 막음, 티켓 충전은 그대로)
export const GOLD_DG = { tickets: 3, tixMax: 10, dur: 30, n: 20, stageSec: 1.5, gold: 10, hp0: .22, hpMul: 2.25, atkK: .09, pen: .6, hard: 14, hardMul: 2, cleaveK: .15, clsAtk: { sword: .85, staff: 1.2 }, clsHp: { staff: 1.3 },   // pen = 몬스터 공격이 방어력을 무시하는 비율, cleaveK = 검사 주변 피해(광역)를 던전에서는 이만큼만 (몬스터가 빽빽해서 너무 셌음)
  hitGap: 1,
  spawnGap: .075,           // 0.075초마다 하나씩 → 한 스테이지 20마리가 1.5초에 다 나오고 바로 다음 스테이지
  spd: 85,                  // 몬스터 걷는 속도 (사냥터와 같음)
  touch: .75,               // 이만큼(칸) 붙으면 몸통박치기
  carry: 2.5,               // 쓰러뜨리고 남은 피해가 이 거리(칸) 안의 다음 몬스터로 넘어감 (화면 gdCarry)
  walk: { x0: .07, x1: .93, y0: .24, y1: .94 },   // 걸을 수 있는 바닥 (그림 비율). 몬스터는 이 가장자리에서 나옴
  capK: 6,                  // 서버 확인: 잡은 몬스터 체력 합 ≤ 초당 피해 × capK × 싸운 시간 (2026-11-22 사냥터와 같은 전투라 검사 광역·관통·연쇄·스킬 여유)
  W: 30, H: 20, kinds: ['ggoblin', 'gspider', 'ggolem', 'mimic'] };
export const gdgGold = s => GOLD_DG.gold * 2 ** (s - 1);
export const gdgHpF = s => GOLD_DG.hp0 * GOLD_DG.hpMul ** (s - 1) * GOLD_DG.hardMul ** Math.max(0, s - GOLD_DG.hard);   // 2026-11-22 14단계부터는 단계마다 체력 ×2 더 (한 단계에 ×4.5)   // 2026-11-22 체력 ×2.25씩 (골드 ×2보다 빨리 세짐 → 보상이 기하급수로 커지지 않게, 예전 ×2)
export const gdgHp = s => Math.round(gdgHpF(s) * 10) / 10;
export const gdgAtk = s => { const d = gdgHpF(s) * GOLD_DG.n / GOLD_DG.stageSec; return Math.max(1, Math.round(d * (1 + .005 * d) * GOLD_DG.atkK)); };   // d = 그 스테이지를 1.5초에 잡는 초당 피해 (기준값). 방어력이 높은 고렙도 아프게 (방어 공식 100/(100+방어))
// 2026-11-22 티켓: 가진 수 n (최대 tixMax), 한국 날짜가 바뀔 때마다 tickets장씩 충전 (나중에 사는 티켓을 생각해서 쌓임). g.day = 마지막 충전 날
// 예전 저장(g.used = 그날 쓴 수)은 처음 읽을 때 남은 수로 바꿈
export const gdgTix = (g, at) => {
  const d = Math.floor((at + 9 * 3600e3) / 864e5), T = GOLD_DG.tickets;
  if (g.n == null) return { n: g.day === d ? Math.max(0, T - (g.used || 0)) : T, day: d };
  const k = Math.max(0, d - (g.day ?? d));
  return { n: k ? Math.max(g.n, Math.min(GOLD_DG.tixMax, g.n + T * k)) : g.n, day: d };
};
// 2026-11-22 사냥터 드랍: 화면을 켜 둔 사냥 sec초에 1장꼴 (5시간). 받아서 쌓을 수 있는 최대 max장 (하루 충전 tixMax와 따로)
export const HUNT_TIX = { sec: 5 * 3600, max: 99 };
// ═════ 2026-12-02 사용자: 🎁 전리품 던전 — 사냥터 하나(무작위) · 그 사냥터 몬스터가 내 레벨로 (체력 · 공격은 쉽게) · 전리품 3배(시간당 상한 없음) · 10분
//   5분 · 10분에 보스 3마리씩. 10분이 지나면 일반 몬스터는 안 나오고 남은 보스를 다 잡아야 끝. 경험치 · 골드는 사냥터와 같음 (그 레벨 사냥터 몬스터 기준)
//   티켓 life.ldg = {n, day}: 황금 던전 티켓과 같은 규칙 (하루 충전 · 사냥 중 드랍 · 분수 '던전 티켓')
// 2026-12-04 사용자: 10분 → 1분. 받는 보상은 예전 10분과 같은 수준 — 일반 몬스터 한 마리당 전리품 확률 · 경험치 · 골드 10배 (mul 10 → 100, exp · gold .5 → 5) + 더 약하게 (체력 .455 → .25 · 공격 1 → .7)
//   보스는 예전처럼 한 판에 6마리 (30초 · 60초에 3마리씩) · 보스 보상은 예전 그대로 (bexp · bgold .5, 전리품 확률은 원래 100%), 보스 체력 .3 · 공격 .7
export const LOOTDG = { sec: 60, waves: [30, 60], bossN: 3, mul: 100, hp: .25, atk: .7, bhp: .075, batk: .175,   /* 2026-12-04 사용자: 보스 75% 약하게 (.3 · .7 → .075 · .175) */ bexp: .5, bgold: .5, exp: 1, gold: 1, grace: 1800 };   /* 2026-12-04 사용자: 일반 몬스터 경험치 · 골드는 100%만 (500% → 100%) */
export const LDG_SWEEP = 2 / 3;   // 2026-12-14 민들래 건의 · 사용자: ⚡ 전리품 던전 소탕 = 티켓 1장 · 최근 판 보상(경험치 · 골드 · 전리품)의 3분의 2
export const LOOTDG_OLD = { sec: 600, waves: [300, 600], bossN: 3, mul: 10, hp: .455, atk: 1,   /* 2026-12-02 사용자: 체력 0.7배 (.65 → .455) · 공격은 기준의 100% */ exp: .5, gold: .5, grace: 1800 };   /* exp · gold: 2026-12-02 사용자 경험치 · 골드 50% */   /* 2026-12-02 사용자: 조금 더 약하게 (체력 .8 → .65 · 공격 .7 → .6) */   // 2026-12-02 사용자: 일반 몬스터 전리품은 기본 3% · 10분 뒤엔 남은 보스를 다 잡아야 끝 (자동 종료 없음)
export const ldgRef = lv => { let r = 0; FIELDS.forEach((f, i) => { if (lv >= f.min) r = i; }); return r; };   // 내 레벨에 맞는 사냥터 (몬스터 세기 · 보상 기준)
const ldAvg = (L, k) => L.reduce((a, m) => a + (m[k] || 0), 0) / Math.max(1, L.length);
// 던전 입장 레벨로 해금된 사냥터의 일반 몬스터와 보스를 고른다.
export function ldgPool(lv) {
  const fields = FIELDS.filter(f => lv >= f.min);
  return { mons: fields.flatMap(f => f.mons), bosses: fields.map(f => f.boss).filter(Boolean) };
}
export const ldgFieldOf = (d, boss) => FIELDS.findIndex(f => boss ? f.boss?.k === d?.k : f.mons.includes(d?.k));   // 그 몬스터가 원래 나오는 사냥터 (전리품 종류 · 세기 기준)
// 사냥터 20레벨마다 몬스터가 커지는 비율 (설원 → 시계태엽 → 마도서관 평균): 체력 ×2 · 공격 ×1.7 · 경험치 ×1.7 · 골드 ×1.6
export const LDG_GROW = { hp: 2, atk: 1.7, exp: 1.7, gold: 1.6 };
export function ldgMon(fi, lv, d, boss) {   // d = 원래 몬스터 (그림 · 기믹은 그대로, 숫자만 기준 사냥터에 맞춤)
  const own = ldgFieldOf(d, boss), F = FIELDS[own >= 0 ? own : fi], R = FIELDS[ldgRef(lv)]; if (!F || !R || !d) return d;
  const A = boss ? [F.boss] : F.mons.map(k => MONS[k]), B = boss ? [R.boss] : R.mons.map(k => MONS[k]), r = k => ldAvg(B, k) / Math.max(1e-9, ldAvg(A, k)) * LDG_GROW[k] ** (Math.max(0, lv - R.max) / 20);   /* 2026-12-02 사용자: 가장 높은 사냥터보다 높은 레벨은 사냥터끼리 커지던 만큼 계속 세짐 */
  return { ...d, lv: Math.max(1, Math.floor(+lv || 1)),   /* 2026-12-02 사용자: 몬스터 레벨 = 내 레벨 그대로 (예전: 기준 사냥터 최고 + 10까지만) */ hp: Math.max(1, Math.round(d.hp * r('hp') * (boss ? LOOTDG.bhp : LOOTDG.hp))), atk: Math.max(1, Math.round(d.atk * r('atk') * (boss ? LOOTDG.batk : LOOTDG.atk))), exp: Math.max(1, Math.round(d.exp * r('exp') * (boss ? LOOTDG.bexp : LOOTDG.exp))), gold: Math.max(1, Math.round(d.gold * r('gold') * (boss ? LOOTDG.bgold : LOOTDG.gold))) };
}
export const ldgTix = (g, at) => gdgTix(g, at);   // 충전 규칙은 황금 던전 티켓과 같음

export const GDG_SWEEP_K = .8;   // 2026-12-15 사용자: 황금 던전 소탕 = 한 판 최고 수익(life.gdg.top)의 80%
export const gdgSweep = (best, top) => top > 0 ? Math.round(top * GDG_SWEEP_K) : best > 0 ? Math.round(GOLD_DG.n * GOLD_DG.gold * (2 ** best - 1) * GDG_SWEEP_K) : 0;   // 최고 수익 기록이 없으면 다 잡은 단계 골드의 80%   // 1~best 스테이지를 다 잡은 골드
export const gdgKind = i => GOLD_DG.kinds[(Math.floor(i / GOLD_DG.n) * 3 + i * 7) % 4];
// 서버 확인: 화면이 보낸 스테이지별 처치 수를 정리 (앞 스테이지를 다 잡아야 다음이 있음, 초당 피해로 낼 수 있는 만큼까지만)
export function gdgCap(kills, dps, sec) {
  const G = GOLD_DG; let budget = Math.max(0, dps * G.capK * Math.min(G.dur, Math.max(0, sec))); const out = [];
  // 2026-11-22 스테이지는 못 잡아도 넘어가므로 앞 단계를 다 못 잡아도 뒤 단계 처치를 인정 (그 단계가 나올 시간이 지났을 때만)
  const last = Math.min(60, Array.isArray(kills) ? kills.length : 0);
  for (let s = 1; s <= last; s++) {
    if ((s - 1) * G.stageSec > sec + 1) break;
    const want = Math.max(0, Math.min(G.n, Math.floor(Number(kills[s - 1]) || 0)));
    const can = Math.min(want, Math.floor(budget / gdgHpF(s))); out.push(can); budget -= can * gdgHpF(s);
  }
  while (out.length && !out[out.length - 1]) out.pop();
  let best = 0; while (out[best] === G.n) best++;
  return { kills: out, best, gold: out.reduce((a, k, i) => a + k * gdgGold(i + 1), 0) };
}

// ─────────────── ⚔️ 한 몸 두뇌: 채팅 배틀 (사우나 미니게임, 2026-11-29 사용자 지시서 v1.0) ───────────────
// 홍팀 · 청팀이 캐릭터 하나씩을 같이 조종. 1초마다 팀별 채팅 명령을 모아 가장 많이 나온 행동을 양 팀 동시에 실행 (확률 없음)
// 서버(game-worker/src/battle.js)가 판정, 화면은 명령만 보냄. 김치복(관리자)이 사우나에서 켰을 때만 열림
export const BATTLE = {
  W: 9, H: 7, hp: 100, sec: 120, tick: 1000, recruit: 20e3, min: 2, max: 20, count: 3e3, grace: 10e3, after: 60e3,
  atk: 10, skill: 25, cd: 3, def: .3,
  obs: [[1, 1], [7, 1], [1, 5], [7, 5]],          // 장애물 칸 [x, y]
  start: { r: [1, 3], b: [7, 3] },                // 시작 자리 (상대 시작 칸으로는 못 감)
  team: { r: { n: '홍팀', c: '#c85a4f' }, b: { n: '청팀', c: '#4f7fbf' } },
};
// 명령 (공백을 다 지운 글자가 정확히 같을 때만)
export const BATTLE_CMDS = [['up', '위', ['위', '상']], ['down', '아래', ['아래', '하']], ['left', '왼쪽', ['왼쪽', '좌']], ['right', '오른쪽', ['오른쪽', '우']], ['atk', '공격', ['공격']], ['def', '방어', ['방어']], ['skill', '스킬', ['스킬']]];
const BT_WORD = Object.fromEntries(BATTLE_CMDS.flatMap(([k, , w]) => w.map(x => [x, k])));
export const battleCmd = s => BT_WORD[String(s || '').replace(/\s+/g, '')] || null;
export const BATTLE_DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
// 투표 → 실행할 명령: 가장 많이 나온 것 하나. 아무도 안 냈거나 1등이 둘 이상이면 대기(null)
export function battleTally(votes) {
  const n = {}; for (const k of Object.values(votes || {})) if (k) n[k] = (n[k] || 0) + 1;
  let best = null, top = 0, tie = false;
  for (const [k, v] of Object.entries(n)) { if (v > top) { best = k; top = v; tie = false; } else if (v === top) tie = true; }
  return { counts: n, act: tie ? null : best };
}
// 한 턴 판정 (서버 · 시험이 같이 씀). S = { pos: {r:[x,y], b:[x,y]}, hp: {r, b}, cd: {r, b} }, A = { r: 명령|null, b: 명령|null }
// 순서: 명령 확정 → 이동 · 충돌 → 방어 → 공격 · 스킬 → 피해 동시 적용 → 쿨타임 · 승패
export function battleTurn(S, A) {
  const B = BATTLE, T = ['r', 'b'], o = t => (t === 'r' ? 'b' : 'r'), ev = [];
  const act = { r: A.r, b: A.b };
  for (const t of T) if (act[t] === 'skill' && S.cd[t] > 0) act[t] = null;   // 쿨타임 중 스킬은 대기 (입력에서 이미 막지만 한 번 더)
  // 2) 이동
  const blocked = (x, y, t) => x < 0 || y < 0 || x >= B.W || y >= B.H || B.obs.some(([a, b]) => a === x && b === y) || (B.start[o(t)][0] === x && B.start[o(t)][1] === y);
  const want = {}; for (const t of T) { const d = BATTLE_DIR[act[t]]; if (!d) { want[t] = S.pos[t]; continue; } const nx = S.pos[t][0] + d[0], ny = S.pos[t][1] + d[1]; want[t] = blocked(nx, ny, t) ? (ev.push({ k: 'wall', t }), S.pos[t]) : [nx, ny]; }
  const eq = (p, q) => p[0] === q[0] && p[1] === q[1];
  let to = { r: want.r, b: want.b };
  if (eq(to.r, to.b)) { to = { r: S.pos.r, b: S.pos.b }; ev.push({ k: 'bump' }); }   // 같은 칸 → 둘 다 제자리
  else if (eq(to.r, S.pos.b) && eq(to.b, S.pos.r)) { to = { r: S.pos.r, b: S.pos.b }; ev.push({ k: 'bump' }); }   // 자리 바꾸기 금지
  else for (const t of T) if (eq(to[t], to[o(t)])) to[t] = S.pos[t];   // (안전) 겹치면 제자리
  for (const t of T) if (eq(to[t], S.pos[o(t)]) && eq(to[o(t)], S.pos[o(t)])) { to[t] = S.pos[t]; ev.push({ k: 'bump' }); }   // 가만히 있는 상대 칸으로는 못 감
  // 3) 방어 · 4) 공격 · 스킬 (이동 뒤 자리 기준)
  const def = { r: act.r === 'def', b: act.b === 'def' }, raw = { r: 0, b: 0 }, hit = { r: false, b: false };
  const dx = Math.abs(to.r[0] - to.b[0]), dy = Math.abs(to.r[1] - to.b[1]);
  for (const t of T) {
    if (act[t] === 'atk') { hit[t] = dx + dy === 1; if (hit[t]) raw[o(t)] += B.atk; }
    if (act[t] === 'skill') { hit[t] = Math.max(dx, dy) === 1; if (hit[t]) raw[o(t)] += B.skill; }
  }
  // 5) 피해 동시 적용 (방어면 70% 감소, 정수 반올림)
  const dmg = { r: 0, b: 0 }, hp = { ...S.hp };
  for (const t of T) { dmg[t] = def[t] ? Math.round(raw[t] * B.def) : raw[t]; hp[t] = Math.max(0, hp[t] - dmg[t]); }
  // 6) 쿨타임: 한 턴 지날 때마다 1 줄고, 이번 턴에 스킬을 썼으면(빗나가도) 다음 3턴 못 씀
  const cd = {}; for (const t of T) cd[t] = act[t] === 'skill' ? B.cd : Math.max(0, S.cd[t] - 1);
  const dead = { r: hp.r <= 0, b: hp.b <= 0 };
  const win = dead.r && dead.b ? 'draw' : dead.r ? 'b' : dead.b ? 'r' : null;
  return { pos: to, hp, cd, act, def, raw, dmg, hit, ev, win };
}
export const battleTimeWin = hp => (hp.r > hp.b ? 'r' : hp.b > hp.r ? 'b' : 'draw');
// 팀 나누기: 섞어서 번갈아 (인원 차이 최대 1명)
export function battleTeams(ids, rnd = Math.random) {
  const a = [...ids]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  const first = rnd() < .5 ? 'r' : 'b', second = first === 'r' ? 'b' : 'r';
  return Object.fromEntries(a.map((id, i) => [id, i % 2 ? second : first]));
}

// ═════ 2026-11-30 사용자: 물고기 · 작물 값 효과를 모두 60% 줄임 (LIFE_PRICE_K). 숫자를 표마다 고치지 않고 불러올 때 한 번 곱함 → 화면 설명(fx를 읽는 곳)도 같이 바뀜
//   대상: 스킨 · 칭호 · 도감 · 테마 · 마을 사건 · 공동 건설 · 분수 버프 표 / 분수 골드 버프 · 황금기(wishBuff) · 운(LUK_VAL) · 요리(foodFx) · 가구(game-house) · 미식 스펙(game-legend)은 따로
const PRICE_KEYS = new Set(['fishP', 'fishC', 'farmP', 'farmC']);
(function lifePriceNerf() {
  const one = fx => { if (!fx || typeof fx !== 'object') return; for (const k of PRICE_KEYS) if (typeof fx[k] === 'number') fx[k] = Math.round(fx[k] * LIFE_PRICE_K * 10) / 10; };
  for (const T of [HATS, EYE_SKINS, SUITS, WSKINS, TITLES, SKIN_THEMES, EVENTS, VILLAGE, Object.values(BUFFS), DEX_FX.fish, DEX_FX.crop, SKIN_DEX_CYCLE]) for (const x of T || []) one(x?.fx ? x.fx : x);
})();

// ═════ 2026-12-04 사용자: 🐾 펫샵 (지금은 관리자만 — PET.dev). Lv.150 또는 생활 레벨 합 300 이상 ═════
//   저장 life.pet = { has: [외형 id…], cur: 데리고 다니는 외형, gt: 외형 뽑기권, st: 외형 선택권, aff: 친밀도(올린 순간 값), affAt: 마지막으로 올린 때,
//                     sn: { 간식 id: 개수 }, room: 방 배경 id, acc: 액세서리 id, ab: 고른 능력, lv: { 능력: 강화 단계 }, abAt: 능력 주기 기준 시각 }
//   능력 = 켜짐(dur) → 쉼(cd)을 되풀이하는 버프. 친밀도가 100에 가까울수록 켜짐이 길고 쉼이 짧음. 친밀도는 올린 뒤 하루가 지나면 1시간에 decay씩 떨어짐 (최소값 = 방 배경 + 액세서리)
export const PET = {
  dev: false,   /* 2026-12-13 사용자: 펫 모두에게 공개 (#127). true = 관리자만 (화면 · 서버 둘 다) */
  lv: 150, life: 200,                          // 이용 조건: 캐릭터 Lv.150 또는 생활 레벨 합 200 (2026-12-13 사용자, 예전 300)
  looks: [   // 2026-12-11 사용자: 예전 코드 그림 펫 10종 모두 뺌 → 블랙탄 치와와 하나 (사용자 그림 6자세, art = assets/img/town/<art>-<자세>.webp)
    { id: 'chi', n: '블랙탄 치와와', i: '🐕', c: '#2b2224', c2: '#e2a46a', art: 'pet-chi', ofx: { atkP: .2 } },   /* ofx = 2026-12-13 사용자: 외형 보유 효과 (가지고만 있으면, petOwnFx) */
    // 2026-12-12 사용자 그림 6종 (텍스쳐 템플릿/내 디자인3 → scripts/img-export/pet-chi.py <원본> pet-<키>)
    { id: 'golden', n: '골든 리트리버', i: '🦮', c: '#e0a24e', c2: '#f6d9a0', art: 'pet-golden', ofx: { goldP: .2 } },
    { id: 'maltese', n: '말티즈', i: '🐶', c: '#f7f2e6', c2: '#e9dcc4', art: 'pet-maltese', ofx: { expP: .2 } },
    { id: 'border', n: '보더콜리', i: '🐶', c: '#262426', c2: '#f4efe6', art: 'pet-border', ofx: { crit: .1 } },
    { id: 'shiba', n: '시바견', i: '🐶', c: '#e39a4c', c2: '#fbe6c4', art: 'pet-shiba', ofx: { bossP: .2 } },
    { id: 'jindo', n: '진돗개', i: '🐶', c: '#f8f4ea', c2: '#eadfcc', art: 'pet-jindo', ofx: { critD: .2 } },
    { id: 'poodle', n: '토이푸들', i: '🐩', c: '#c9773e', c2: '#e3a06a', art: 'pet-poodle', ofx: { lootP: .2 } },
    // 2026-12-13 사용자 그림 고양이 5종 (같은 6자세 판, pet-chi.py)
    { id: 'ragdoll', n: '랙돌', i: '🐱', c: '#f3e6d4', c2: '#a8836a', art: 'pet-ragdoll', sc: .9, ofx: { hpP: .2 } },
    { id: 'russian', n: '러시안 블루', i: '🐱', c: '#8d93a4', c2: '#b7bccb', art: 'pet-russian', sc: .9, ofx: { defP: .2 } },
    { id: 'scottish', n: '스코티시 폴드', i: '🐱', c: '#a9b0bb', c2: '#f4f2ee', art: 'pet-scottish', sc: .9, ofx: { lxAll: .2 } },
    { id: 'kshort', n: '코리안 쇼트헤어', i: '🐱', c: '#eaa458', c2: '#f9dcb2', art: 'pet-kshort', sc: .9, ofx: { fishC: .2 } },
    { id: 'persian', n: '페르시안', i: '🐱', c: '#f7f1ea', c2: '#ecdcd2', art: 'pet-persian', sc: .9, ofx: { xpAll: .1 } },
    // 2026-12-14 사용자 그림 야생 동물 7종 (같은 6자세 판, 제미나이 표시 지운 뒤 pet-chi.py)
    { id: 'hedgehog', n: '고슴도치', i: '🦔', c: '#8a6448', c2: '#f3dcc0', art: 'pet-hedgehog', ofx: { farmC: .2 } },
    { id: 'wolf', n: '늑대', i: '🐺', c: '#8d97a8', c2: '#f4f4f2', art: 'pet-wolf', ofx: { crit: .1 } },
    { id: 'lion', n: '사자', i: '🦁', c: '#e7a73c', c2: '#c86f2a', art: 'pet-lion', ofx: { atkP: .2 } },
    { id: 'fox', n: '여우', i: '🦊', c: '#ec6a2a', c2: '#fbeee0', art: 'pet-fox', ofx: { spdP: .2 } },
    { id: 'elephant', n: '코끼리', i: '🐘', c: '#9aa3b0', c2: '#f2b8c0', art: 'pet-elephant', ofx: { hpP: .2 } },
    { id: 'panda', n: '판다', i: '🐼', c: '#2a2a30', c2: '#f7f4ec', art: 'pet-panda', ofx: { lxAll: .2 } },
    { id: 'tiger', n: '호랑이', i: '🐯', c: '#f08a2a', c2: '#2a2226', art: 'pet-tiger', ofx: { critD: .2 } },
  ],
  // 2026-12-11 사용자: 포만감 · 친밀도 다시 설계 (골드 강화 없앰)
  //   🍖 포만감 0 ~ 100: 펫을 데리고 게임을 켜 둔 동안 1시간에 10씩 줄어듦 (끈 동안은 안 줆). 0이면 펫 능력(스킬)을 안 씀 → 간식으로 채움
  //   💗 친밀도 Lv.1 → 100: 소모품을 쓰면 친밀도 경험치. 하루에 올릴 수 있는 양 상한(day) → 매일 꽉 채우면 약 6개월(178일)에 Lv.100
  //      능력 수치 = 기본값 × (1 + Lv/100) → Lv.100 = 기본의 2배 (버프 효과 +100%)
  cycle: { dur: 90, cd: 60, cdMin: 5 },        // 능력 켜짐 90초 → 쉼 60초 되풀이 (장난감으로 늘이고 줄임). 2026-12-12 사용자: 쉼은 친밀도 Lv.1 60초 → Lv.100 5초
  abGap: 0, abFull: 50,                        // 2026-12-14 스드1 건의 · 사용자: 기다림 없이 바꿀 때마다 포만감 50 (처음 고를 땐 무료). 예전 abGap 24시간
  abGap0: 86400e3,                              // 2026-12-12 사용자: 능력은 24시간에 한 번만 바꿈 (처음 고를 땐 바로)
  full: { max: 100, rate: 10, gap: 600e3 },    // rate = 1시간에 줄어드는 양 · gap = 요청 사이가 이보다 길면 그 뒤는 게임을 끈 것으로 봄
  bond: { max: 100, day: 100 },                // 친밀도 최고 Lv · 하루 경험치 상한 (한국 날짜)
  base: 5,                                     // (예전 값, 안 씀)
  abLv: [10, 50],                              // 2026-12-13 사용자: 능력은 모두 친밀도 Lv.1 10% → Lv.100 50% (petAbVal)
  // 소모품 (1회용, 레스토랑 · 공방 · 세공소에서 만듦 → 재료 가방). full = 포만감 + · bx = 친밀도 경험치 + · bf = [효과, 초]
  //   bf: dur 능력 켜짐 +20% · cd 쉬는 시간 −20% · slow 포만감이 절반만 줆 · up 능력 수치 +20% · always 쉬지 않고 늘 켜짐
  items: [
    // 2026-12-12 사용자: 이름에 재료 이름(송진 · 진주 · 벽돌 · 생선 …)을 그대로 쓰지 않음 · 놀이 · 손질은 모두 12시간
    // 2026-12-13 사용자: 간식마다 성격을 다르게 — 쿠키 = 친밀도 간식 · 육포 = 배 채우기 · 정식 = 둘 다 크게 (비쌈) / 놀이 · 손질도 친밀도
    { id: 'pet_cookie', n: '펫 바삭 쿠키', i: '🍪', k: 'snack', full: 5, bx: 10 },
    { id: 'pet_jerky', n: '펫 쫀득 육포', i: '🥓', k: 'snack', full: 40, bx: 2 },
    { id: 'pet_feast', n: '펫 든든 정식', i: '🍱', k: 'snack', full: 70, bx: 20 },
    { id: 'pet_ball', n: '통통 장난감 공', i: '⚽', k: 'toy', bx: 15, bf: ['dur', 12 * 3600] },
    { id: 'pet_squeak', n: '말랑 삑삑이', i: '🐤', k: 'toy', bx: 15, bf: ['cd', 12 * 3600] },
    { id: 'pet_shampoo', n: '반짝 거품 샴푸', i: '🧴', k: 'care', bx: 25, bf: ['slow', 12 * 3600] },
    { id: 'pet_neck', n: '딸랑 방울 목걸이', i: '📿', k: 'deco', bx: 10, bf: ['up', 12 * 3600] },   /* 2026-12-12 사용자: 목걸이도 12시간 */
    // 2026-12-12 사용자: 사냥 훈련 꾸러미(pet_kit, 30분 동안 능력이 쉬지 않음)는 뺌
  ],
  bfMul: { dur: 1.2, cd: .8, slow: .5, up: 1.2 },
  rooms: [{ id: 'room_basic', n: '기본 방', i: '🏠', v: 0 }],           // 방 배경 — 준비 중
  accs: [{ id: 'acc_none', n: '없음', i: '➖', v: 0 }],                 // 액세서리 — 준비 중
  abs: [                                       // 능력: 기본값 = v × base, 친밀도 Lv로 커짐
    { id: 'atk', n: '공격력', i: '⚔️', u: '%', v: 2, fx: ['atkP'] },   /* 2026-12-13 사용자: Lv.1 10% → Lv.100 50% (예전 최대 20%는 없앰) */
    { id: 'exp', n: '사냥 경험치', i: '✨', u: '%', v: 2, fx: ['expP'] },
    { id: 'gold', n: '사냥 골드', i: '🪙', u: '%', v: 2, fx: ['goldP'] },
    { id: 'lexp', n: '생활 경험치', i: '🌱', u: '%', v: 2, fx: ['lxAll'] },
    { id: 'lspd', n: '생활 작업 속도', i: '⏱️', u: '%', v: 2, fx: ['woodSpd', 'mineSpd', 'fishSpd', 'growSpd'], d: '벌목 · 채광 · 낚시 · 작물 성장 속도' },
    { id: 'loot', n: '전리품 확률', i: '🎁', u: '%', v: 2, fx: ['lootP'] },
    // 2026-12-13 사용자: 전설 물고기 · 전설 작물 · 고급 채집물 확률 (지금 확률에 곱함: 50% 증가 = ×1.5)
    { id: 'lgfish', n: '전설 물고기 확률', i: '🐠', u: '%', v: 2, fx: ['fishLg'], d: '전설 물고기가 나올 확률 (지금 확률에 곱해요)' },
    { id: 'lgcrop', n: '전설 작물 확률', i: '🌽', u: '%', v: 2, fx: ['farmLg'], d: '전설 작물이 나올 확률 (지금 확률에 곱해요)' },
    { id: 'rnode', n: '고급 채집물 확률', i: '🪨', u: '%', v: 2, fx: ['nodeRare'], d: '나무 · 바위에서 고급 채집물이 나올 확률 (지금 확률에 곱해요)' },
  ],
};
export const PET_BY = Object.fromEntries(PET.looks.map(x => [x.id, x]));
export const PET_AB = Object.fromEntries(PET.abs.map(x => [x.id, x]));
export const PET_ITEM = Object.fromEntries(PET.items.map(x => [x.id, x]));
export const PET_SNACK = PET_ITEM;   // 예전 이름
export const petLifeSum = c => c.life?.lx?.s || 0;
export const petReq = c => (c.lv || 1) >= PET.lv || petLifeSum(c) >= PET.life;
export const PET_NAME_MAX = 8;   // 2026-12-11 펫 이름 글자 수
// 다른 사람에게 보일 펫 = { k: 외형, n: 이름 } (데리고 다니는 펫이 있을 때만, 없으면 0)
export const petLookOf = c => { const p = c?.life?.pet; return p?.cur && PET_BY[p.cur] ? { k: p.cur, n: typeof p.nm === 'string' ? p.nm.slice(0, PET_NAME_MAX) : '', h: petFull(p, Date.now()) <= 0 ? 1 : 0 } : 0; };   /* h = 배고픔 (다른 사람 화면에서 시무룩) */
export const petOk = (c, adm) => (PET.dev ? !!adm : petReq(c));   // 2026-12-11 공개 전(dev)엔 관리자면 레벨 상관없이 시험 가능
export const petOf = c => c.life?.pet || null;
export const petFloor = () => 0;
// 친밀도: Lv L → L+1 경험치 = 60 + 2.4 × L (Lv.1 → 100 합 17,820 = 하루 100씩 178일)
export const petNeed = L => Math.round(60 + 2.4 * L);
export const PET_TOTAL = Array.from({ length: PET.bond.max - 1 }, (_, i) => petNeed(i + 1)).reduce((a, b) => a + b, 0);
export const petLv = p => Math.max(1, Math.min(PET.bond.max, p?.blv | 0 || 1));
export const petDayLeft = (p, at = Date.now()) => p?.bd?.d === dayKey(at) ? Math.max(0, PET.bond.day - (p.bd.n || 0)) : PET.bond.day;
export function petBond(p, n, at = Date.now()) {   // 친밀도 경험치 n 더하기 (하루 상한까지) → 실제로 오른 양
  const d = dayKey(at); if (p.bd?.d !== d) p.bd = { d, n: 0 };
  let g = Math.max(0, Math.min(n, PET.bond.day - p.bd.n)); if (petLv(p) >= PET.bond.max) g = 0; p.bd.n += g;
  let lv = petLv(p), x = (p.bx || 0) + g; while (lv < PET.bond.max && x >= petNeed(lv)) { x -= petNeed(lv); lv++; } p.blv = lv; p.bx = lv >= PET.bond.max ? 0 : x; return g;
}
export const petBuf = (p, k, at = Date.now()) => (p?.bf?.[k] || 0) > at;
// 포만감: 서버는 요청마다 petTick으로 줄이고 (끈 동안은 안 줆), 화면은 마지막 값에서 어림
function fullDrop(p, from, to) {   // from ~ to (ms) 동안 줄어드는 양 (샴푸가 켜진 동안은 절반)
  if (to <= from) return 0; const r = PET.full.rate / 3600e3, s = Math.min(Math.max(p.bf?.slow || 0, from), to);
  return (s - from) * r * PET.bfMul.slow + (to - s) * r;
}
export function petFull(p, at = Date.now()) {
  if (!p) return 0; const v = Math.max(0, Math.min(PET.full.max, p.fu || 0)); if (!p.cur || !p.fuAt) return v;
  const to = Math.min(at, p.fuAt + PET.full.gap); return Math.max(0, v - fullDrop(p, p.fuAt, to));
}
export function petTick(p, at = Date.now()) { if (!p) return; p.fu = petFull(p, at); p.fuAt = at; }
export const petCdBase = p => PET.cycle.cd - (PET.cycle.cd - PET.cycle.cdMin) * (petLv(p) - 1) / (PET.bond.max - 1);   // 친밀도 Lv.1 60초 → Lv.100 5초
export const petCycle = (p, at = Date.now()) => ({ dur: PET.cycle.dur * (petBuf(p, 'dur', at) ? PET.bfMul.dur : 1), cd: Math.max(1, Math.round(petCdBase(p) * (petBuf(p, 'cd', at) ? PET.bfMul.cd : 1))) });   /* 초 단위 정수 */
export const petAbLeft = (p, at = Date.now()) => (p?.ab && p.abCh ? Math.max(0, p.abCh + PET.abGap - at) : 0);   // 능력을 다시 바꿀 수 있을 때까지 ms
export const petMax = p => petLv(p) >= PET.bond.max;
export function petPhase(p, at = Date.now()) {   // { on: 켜짐?, left: 지금 상태가 끝나기까지 초, hungry: 포만감 0 }
  if (!p?.cur || !p.ab) return { on: false, left: 0 };
  if (petFull(p, at) <= 0) return { on: false, left: 0, hungry: true };
  if (petMax(p)) return { on: true, left: 0, max: true };   /* 2026-12-20 민들래 건의 · 사용자: 친밀도 Lv.100이면 쉬지 않고 늘 켜짐 */
  if (petBuf(p, 'always', at)) return { on: true, left: (p.bf.always - at) / 1000, always: true };
  const { dur, cd } = petCycle(p, at), T = dur + cd, e = (((at - (p.abAt || 0)) / 1000) % T + T) % T;
  return e < dur ? { on: true, left: dur - e } : { on: false, left: T - e };
}
export const petAff = p => petLv(p);   // 예전 이름
// 2026-12-12 사용자: 친밀도 Lv.1 = 딱 1% → Lv.100 = v × base × 2 (지금 모두 20%), 0.1% 단위로 고르게 (5.05% 같은 숫자 안 나오게). 목걸이 ×1.2, max가 있으면(공격력 · 전리품) 그 위로 안 감
export const petAbVal = (id, lv, up) => { const A = PET_AB[id]; if (!A) return 0; const [lo, hi] = PET.abLv, L = Math.max(1, Math.min(PET.bond.max, lv | 0)), v = (lo + (hi - lo) * (L - 1) / (PET.bond.max - 1)) * (up ? PET.bfMul.up : 1), r = Math.round(v * 10) / 10; return A.max ? Math.min(A.max, r) : r; };
// 2026-12-13 사용자: 펫 외형마다 보유 효과 (가진 외형 모두 더함, 데리고 다니지 않아도)
export function petOwnFx(c) { const fx = {}; for (const id of c?.life?.pet?.has || []) if (PET_BY[id]?.ofx) addFx(fx, PET_BY[id].ofx); return fx; }
export function petFx(c, at = Date.now()) {
  const p = petOf(c), fx = {}; if (!p?.cur || !p.ab || !PET_AB[p.ab] || !petPhase(p, at).on) return fx;
  const v = petAbVal(p.ab, petLv(p), petBuf(p, 'up', at)); for (const k of PET_AB[p.ab].fx) fx[k] = v; return fx;
}
// 2026-12-11 없어진 외형(예전 펫 10종)은 빼고, 가진 외형이 하나도 없으면 치와와를 줌 (관리자 시험 자료)
export function petLooksFix(p) {
  if (!p) return p; p.has = (Array.isArray(p.has) ? p.has : []).filter(id => PET_BY[id]);
  if (!p.has.length) { p.has = [PET.looks[0].id]; p.cur = p.has[0]; } if (p.cur && !PET_BY[p.cur]) p.cur = p.has[0]; return p;   /* cur '' = 혼자 다니기는 그대로 */
}
export function petFix(p) {   // 2026-12-11 예전 펫(친밀도 0~100 · 골드 강화 단계 · 간식 칸)을 새 규칙으로 (관리자만 쓰던 시험 자료라 따로 돌려주지 않음)
  if (p) petLooksFix(p); if (!p || p.v2) return p; delete p.aff; delete p.affAt; delete p.sn; delete p.lv;
  Object.assign(p, { v2: 1, blv: p.blv || 1, bx: p.bx || 0, bd: p.bd || null, fu: p.fu ?? PET.full.max, fuAt: p.fuAt || 0, bf: p.bf || {} }); return p;
}
export const petGiftMerge = c => { const G = c.life?.petG, p = c.life?.pet; if (G && p) { p.st = (p.st | 0) + (G.st | 0); p.gt = (p.gt | 0) + (G.gt | 0); delete c.life.petG; } };   // 🎄 펫샵이 열리기 전에 받은 선택권 · 뽑기권 (life.petG)
export const petNew = () => ({ has: [], cur: '', gt: 0, st: 1, blv: 1, bx: 0, bd: null, fu: PET.full.max, fuAt: 0, bf: {}, room: 'room_basic', acc: 'acc_none', ab: '', abAt: 0, v2: 1 });   // 처음 한 번 외형 선택권 1장 · 포만감 가득
// 2026-12-13 펫 칭호용: 가진 외형 · 강아지/고양이 목록
export const PET_CATS = ['ragdoll', 'russian', 'scottish', 'kshort', 'persian'];
export const PET_DOGS = ['chi', 'golden', 'maltese', 'border', 'shiba', 'jindo', 'poodle'];
export const PET_WILD = ['hedgehog', 'wolf', 'lion', 'fox', 'elephant', 'panda', 'tiger'];   // 2026-12-14
function petHas(c) { const h = c?.life?.pet?.has; return Array.isArray(h) ? h : []; }
