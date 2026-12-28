// 치복 온라인 서버 (Cloudflare Worker + D1) — 1단계: 계정 · 로그인 · 저장 / 2단계: 사냥 · 상점 · 강화
// 계산과 검사는 전부 서버가 함. 화면이 보낸 숫자는 믿지 않음.
import './sky-flag.js';   // 2026-12-28 꼭 맨 처음 (공개 전 사냥터는 테스트 서버에서만)
import { GUILD_NPC, npcWeek } from '../../assets/js/game-guild.js';   // 2026-12-16 길드 납품소
import { gmFx } from '../../assets/js/game-legend.js';   // 2026-12-01 미식 스펙 작물 성장 속도
import { EV_BAG, EV_LG_TOP, PET, PET_BY, PET_AB, PET_ITEM, PET_NAME_MAX, petLooksFix, petAbLeft, petOk, petGiftMerge, petNew, petFix, petTick, petFull, petBond, petLv, cropW, ACCS, accCost, HAIR_SHOP, hairCost, hairOk, skinCost, skinTabOf, cafeMul, INCENSE, SAVER, saverLife, jobGuests, CAFE, cafeLv, cafeGain, GUIDE_Q, GUIDE_MARKS, guideQ, guideProg, guideInit, guideNext, npcExp as guideExp, TAG_COLORS, auraOk, RODS, BAITS, KINGS, kingNext, kingNeed, kingGoal, kingReady, hasBadge, fkItem, OWNER_NICK, jobTips, nickChecks, pwChecks, allOk, newCharacter, derive, makeItem, FACES, BODIES, HAIRS, hairId, HAIR_COLORS, EYES, MW, MH, T, STATS, SLOTS, CLASSES, HATS, EYE_SKINS, SUITS, WSKINS, wskKey, POTS, FIELDS, ENH_COST, ENH_MAX, HUNT, spentPoints, itemName, enhRate, JOB, FISHING, rollFish, fishHit, isBigFish,
  GACHA, GACHA_TEN, gachaInfo, gachaCap, gachaKeep, enhNeed, SAUNA, MINDAE, STAR_NPC, rollGacha, itemPower, dismantle, GRADES, PRESETS, defaultPresets, totalPoints,
  fixLife, cntAdd, checkTitles, titleOf, FISH_SHOP, FISH_BY, FISH_BAG, FISH_STORE, CROP_STORE, FISH_COIN_GOLD, FISH_PRICE_MAX, FG_KEYS, CROP_BY, HOES, FERTS, FARM, farmPlots, rollCrop, isBigCrop, FARM_COIN_GOLD, GATHER, WORK, workSettle, HOUSE, WISH, rollWish, setWishTop, START, LV_CAP, TITLES, rollOpts, STAGES, maxSt,
  SKILLS, SK_RARE, SK_NEED, SK_MAX, skLv, SKILL_GACHA, skGachaInfo, rollSkill, skAllMax,
  foodLots, offlineLife, offlineHuntAway, offlineAway, PRESET_CD, presetSkipCost, dayKey, dailyState, checkDaily, eventNow, wishCd, wishReadyAt, worldFx, VILLAGE, giveScore, VILLAGE_SCORE, liveGift, fxText, addExp, RAID, RAID_BOSS, raidReward, raidCrowd, raidDps, raidSet, autoSettle, lifeExp, RSK, rskCount, rskLv, HOUSE_TIERS, houseSettle, houseReset, houseResetView, EVENT_SHOP, EV_LG, evLgRoll, PULL_NS, gachaCostN, skCostN, NPC_MAX, npcBlk, npcList, npcState, npcProg, npcActive, npcGold, npcExp, fishWait, fishCasts, progressRewardGold, progressRewardXp, npcRew, workRate } from '../../assets/js/game-rules.js';
import { MIRROR_FROM, FOOD_BY, foodTake, GOLD_IN, GOLD_OUT, gearLvNeed, lureFish, lureCrop, lureSpend, lureOn, FISH_LIST, CROP_LIST, fishPrice, cropPrice } from '../../assets/js/game-rules.js';   // 2026-11-25 7단계 특수 미끼 · 특수 비료
import { inGatherArea, gatherAreaTime, gatherAreaLeaveAll, gatherExtend, gaNote } from './gather-area.js';
import { isSolid, NODES, gatherNode, BACK, tileAt, WATER, waterIn, seaAt, shadowAt, FSHADOW, GATHER_AREAS, SUN_PLOTS } from '../../assets/js/game-map.js';
import { canHouseD } from '../../assets/js/game-dong.js';
import { TOWER, towerFix, towerSpec, towerPicks, towerDerive, towerRew, towerSeason, towerTkList, TOWER_TK_SHARD, towerPet, TOWER_ITEMS, TOWER_RTK, towerRtkN } from '../../assets/js/game-tower-rules.js';   // 2026-12-13 🗼 무한의 탑 실제 전투
import { marketResaleReview } from './market-review.js';
import { guildBoard, guildAction, guildHistory, guildPast, guildNotice, guildPrice } from './guild.js';
import { mkListH, mkCancelH, mkRepriceH, mkBuyH, mkClaimH, mkDevItemH, mkBrowse, mkMine, mkStats, mkRecentTrades, mkRecentUnitPrice, mkTick, mkSettings, mkSettingsSave, mkRestoreBlock, MK_GUARD_MSG, mkBrowseReset } from './market.js';   // 2026-11-25 경매장 (생활 3단계)
import { lootBoxRoll, procBoxRoll, matAdd, gatherSec, lifeState, matQty, MAT_BY, LIFE_ON, LIFE_XP_EACH, lifeGain, lifeGainAll, lifeMigrate, craftRetro, gatherRare, luckyRare, rollPearl, rollFiber, saverRare, TOOL_KIND, toolNext, toolPay, LSK_PARTS, LSKINS, lskKey, lskOwn, lskRoll, lskAchClaim, lskTrade, lskGrant, lskTrack, lskMissionClaim, LIFE2 as LIFE2S, LIFE_SK, LXP_MAX, m2Loot, m2LootCalc, lifeLv, gatherAreaReq, proOk, proTxt } from '../../assets/js/game-life.js';   // 2026-11-25 생활 레벨
const LM_GEM = new Set(['gold_ore', 'quartz', 'amethyst', 'ruby', 'sapphire', 'emerald', 'diamond']);   // 2026-11-25 이집트 미션: 금광석 · 보석 채집
// 생활 도구 스킨을 처음 얻으면 마을 소식 (중복은 알리지 않음)
const lskChron = (user, L) => { const f = (L || []).find(x => x.new); if (!f) return undefined; const S = LSKINS.find(s => s.id === f.set), P = LSK_PARTS.find(p => p[0] === f.part); return ['lskin', `${S?.n || f.set} ${P?.[1] || f.part}을(를) 얻었어요! 🎉`]; };
const lf5 = b => (b?._local && b.lf5 ? 10 : 1);   // 2026-11-27 사용자: 10배속   // 2026-11-25 생활 시험 5배속: 이 컴퓨터 테스트 서버(localhost) 요청에서만. 진짜 서버에서는 늘 1
import { scanBad } from './filter.js';
import { startHunt, settle, summary, keepCd } from './hunt.js';
import { saveNotice, Town, MAX_CH, toRooms, lookRow } from './town.js';
import { accLockH } from './craft.js';
import { accAutoH, accExtendAllH, accPresetUseH, accDevFillH, lifeDevFillH, albaSettle, albaStartH, albaStopH, albaClaimH, accLoad, craftOrderH, craftCancelH, craftMoveH, craftClaimH, accSlotH, accEquipH, accUnequipH, accDismantleH, accExtendH, accTakeH, accList, craftSkipH, furnPlaceH, furnMoveH, furnRemoveH, furnSaveH, furnRefit, houseRoom, houseRoomReset, cookPrepH, cookSwapH, ldCookH, ldEatH, ldLearn, foodUseH, lureUseH } from './craft.js';   // 2026-11-25 생활 4단계 제작 · 장신구
import { REC_BY as REC_BY_W } from '../../assets/js/game-craft.js';   // 2026-12-09 가구 주문 때 가방 칸 확인
export { Town };
import { ClaudeBot, botSetup, BOT } from './bot.js';   // 2026-12-04 🤖 클로드AI
export { ClaudeBot };
import { Chzzk } from './chzzk.js';
export { Chzzk };
import { Raid } from './raid.js';
import { Quiz } from './quiz.js';
import { Battle } from './battle.js';   // 2026-11-29 ⚔️ 사우나 채팅 배틀
export { Battle };
import { Jump } from './jump.js';
import { tyApi, tyClaim, tyEnsure, tyPeek } from './tycoon.js';   // 2026-12-27 ☕ 카페 타이쿤 (관리자만)
import { survApi } from './surv.js';   // 2026-12-06 🎮 치복 서바이버즈
import { Jack } from './jack.js';
export { Jack };
import { Heist } from './heist.js';   // 2026-11-26 💰 분수 도둑 사건
export { Heist };
import { CLAUDE_OPEN, claudeOn, claudeSet } from './claude-npc.js';   // 2026-11-25
import { devHide, JOB_KING, UQ_ON, raidDerive, raidExpPure, raidGold, raidRankMul, RAID as RAID_R, setJobSale, jobSaleOn, WOLF_PET, SKIN_PRESET, JOB_OPEN, JOBS, JOB_REQ, JOB_SK, jobCost, jobPickCost, jobHad, jobOf, jobOfCls, jobKills, jobSkHas, jobSkReq, jobFix, kwNeedAsk, kwSplit, CLASSES as KW_CLS, gdgDerive } from '../../assets/js/game-rules.js';   // 2026-11-23 전직 · 황금 던전 버프 빼기
import { bingoAutoAt, nrCoins, NR, pubCoin, MINI_PUB, RPS, rpsKo } from '../../assets/js/game-rules.js';
import { MW_PARTS, MW_KEY, MW_SKIN, mwLines, mwTier, mwRoll } from '../../assets/js/game-rules.js';   // 2026-12-04 거울 마녀 스킨   // 2026-12-02 빙고 레이스 자동
import { fishGear, farmGear, gTier, GEAR_LV, repriceLife } from '../../assets/js/game-rules.js';   // 2026-11-29 생활 수입 개편
import { GP, gpOf, gpSnap, giveExp, JUMP_COIN, NPC_DELIV, HEIST, GRADE_UP, gradeNext, OPT_N, rollOneOpt, SHARD_BACK, shardBackOf, shardOf, SHARD_SHOP, ITEM_NM_MAX, enhSum, RSCROLL, INV_MAX, INV_CAP, invKind, invRoom, INV_NM, rerollOpts, JACK, JACK_ON, GDG_LOCK, bingoCoins, HALL_FUND, wishCost, WISH_PICK, WISH_BLESS, WISH_N, WISH_BUFF_MIN, wishBuff, HUNT_TIX, GOLD_DG, gdgCap, gdgSweep, gdgTix } from '../../assets/js/game-rules.js';
import { LDG_SWEEP, TYCOON_ON } from '../../assets/js/game-rules.js';   // 2026-12-14 전리품 던전 소탕
import { maintGet, maintSet, MAINT_MSG } from './maint.js';
import { lifeEcon, econDue, econList, craftStat } from './econ.js';   // 2026-11-27 생활 경제 지표 (3시간마다)
import { acEv, isHoney, acReject, acWatch, goldScan, acClean, acRules, acRuleSet, acEvents, acLogs, acAct, acNote, chkOpen, chkGet, chkAnswer } from './ac.js';   // 2026-12-26 통합 안티치트
import { macroIn, macroScan, macroCount, macroList, macroUser, macroOk } from './macro.js';   // 2026-12-26 매크로 감시
import { ipHashOf, track, bumpReject, scan, snapAll, restore, groups, hash as gHash, devOf } from './guard.js';
import { riskScan, riskList, riskAct } from './risk.js';   // 2026-12-15 부정 거래 검토
export { Raid };
export { Quiz, Jump };
import { NumRush } from './nrush.js';
export { NumRush };
import { Rps } from './rps.js';   // 2026-12-19 ✊ 역전! 가위바위보
export { Rps };
import { Maze } from './maze.js';   // 2026-12-22 🌀 미로 (가칭, 관리자만)
import { SUGEV, sugevOn, XMAS, xmasOn, xmDayOn, XM_CPN_NO, xmMul, xmDrop, xmGiftRoll, XM_SANTA, XM_SHOW, xmShowOn } from '../../assets/js/game-xmas.js';   // 🎄 크리스마스 이벤트
import { MAZE, MAZE_TK, MAZE_LOOT, mzCoin } from '../../assets/js/game-maze.js';
export { Maze };
const raidDO = env => env.RAID.get(env.RAID.idFromName('main'));
const jackDO = env => env.JACK.get(env.JACK.idFromName('main'));
const heistDO = env => env.HEIST.get(env.HEIST.idFromName('main'));   // 2026-11-26 분수 도둑 사건 (하나)   // 2026-11-23 💰 잭팟 레이드 방도 하나
const jumpDO = env => env.JUMP.get(env.JUMP.idFromName('main'));   // 2026-11-24 점프 레이스 방 하나
const battleDO = env => env.BATTLE.get(env.BATTLE.idFromName('main'));   // 2026-11-29 ⚔️ 채팅 배틀 방 하나
const nrDO = env => env.NRUSH.get(env.NRUSH.idFromName('main'));
const rpsDO = env => env.RPS.get(env.RPS.idFromName('main'));
const mazeDO = env => env.MAZE.get(env.MAZE.idFromName('main'));
// 2026-12-25 사용자: 미니 게임 센터에서 누구나 여는 미로는 방을 따로 (특별편성 · 관리자가 연 판과 같은 시간에 돌아도 됨)
const mazePubDO = env => env.MAZE.get(env.MAZE.idFromName('pub'));
// 2026-12-29 사용자: 관리자가 미니 게임을 열면 같은 게임이 모집 · 진행 중이어도 끝내고(보상 없음) 바로 새로 엶
async function miniCut(env, DO, g) { const res = await DO.fetch('https://mini/stop', { method: 'POST' }).catch(() => null), j = res?.ok ? await res.json() : null; if (j?.start) await toRooms(env, { act: 'minicancel', g, start: j.start, n: 0, stop: 1 }); }
const mazeSt = async (env, uid = 0) => Promise.all([mazeDO, mazePubDO].map(D => D(env).fetch('https://maze/state?uid=' + uid).then(r => r.json())));
const mazeRoom = async (env, start) => { const [, P] = await mazeSt(env); return [P.open, P.run, P.last, P.cancel].includes(start) && start ? mazePubDO(env) : mazeDO(env); };   // 이 시작 시각의 판이 있는 방
// 2026-12-19 사용자: 테스트 서버(이 컴퓨터)에서 역전! 가위바위보를 열면 가상 참가자 10명 (시험용 목격봇 계정, 서버가 대신 고름 = 클로드AI 방식) — 진짜 서버에선 안 씀
const RPS_TEST_NPC = 10;
// 2026-12-22 미로: 테스트 서버에서 열면 가상 참가자 MAZE.botN명 (목격봇, 미로 방이 직접 움직임)
async function mazeTestNpc(env, start, D = mazeDO) {
  const { results } = await env.DB.prepare("SELECT c.*, u.nick FROM characters c JOIN users u ON u.id = c.user_id WHERE u.nick LIKE '목격봇%' ORDER BY u.id LIMIT ?").bind(MAZE.botN).all();
  for (const r of results || []) await D(env).fetch('https://maze/join', { method: 'POST', body: JSON.stringify({ start: Number(start), uid: r.user_id, nick: r.nick, look: lookOf(toChar(r)), bot: 1 }) });
  return (results || []).length;
}
async function rpsTestNpc(env, start) {
  const { results } = await env.DB.prepare("SELECT c.*, u.nick FROM characters c JOIN users u ON u.id = c.user_id WHERE u.nick LIKE '목격봇%' ORDER BY u.id LIMIT ?").bind(RPS_TEST_NPC).all();
  for (const r of results || []) { const c = toChar(r), D = rpsDO(env); const j = await D.fetch('https://rps/join', { method: 'POST', body: JSON.stringify({ start: Number(start), uid: r.user_id, nick: r.nick, look: lookOf(c) }) }); if (j.ok) await D.fetch('https://rps/bot', { method: 'POST', body: JSON.stringify({ uid: r.user_id }) }); }
  return (results || []).length;
}   // 2026-12-19 ✊ 역전! 가위바위보 방 하나   // 2026-12-11 🔢 넘버 러시 방 하나
const quizDO = env => env.QUIZ.get(env.QUIZ.idFromName('main'));   // 2026-11-21 빙고 레이스 방도 하나 (클래스 이름은 Quiz)   // 레이드 방은 하나

const ORIGINS = ['https://kimchibok.pages.dev', 'https://kimchibok75-code.github.io', 'https://kimchibok.com', 'https://www.kimchibok.com', 'http://localhost:5173', 'http://127.0.0.1:5173'];
// 2026-12-04 사용자: 동의 전에는 '새로 시작하는 것'만 막음 (사냥 · 자동 생활 · 화면 보호기 · 전리품 던전 마무리처럼 이미 하던 것은 그대로)
const TERMS_BLOCK = new Set(['/api/hunt/start', '/api/tower/start', '/api/ldg/run', '/api/ldg/sweep', '/api/raid/join', '/api/bingo/join', '/api/nrush/join', '/api/rps/join', '/api/maze/join', '/api/mini/open', '/api/jump/join', '/api/jack/join', '/api/gdg/run', '/api/gdg/sweep', '/api/sauna/enter', '/api/gacha/pull', '/api/skill/pull', '/api/enhance', '/api/wish', '/api/house/build', '/api/guild/post']);
const TERMS_VER = '2026-12-25';   // 2026-12-25 사용자: 새 안내 7가지, 모든 유저 다시 동의 · 2026-12-04 사용자: 최초 동의(팬 게임 · 언제든 사라질 수 있음 · 불합리하게 느껴지는 패치) — 가입 때 받고, 예전 유저는 시작할 때 한 번 (users.terms)
// 예전 판: '2026-11-18'   // 가입 안내(개인 팬 게임·수익 없음·언제든 바뀜·운영 미흡) 판. 화면 game.html의 TERMS_VER와 같게
const PBKDF2_ITER = 30000;            // 비밀번호 해시 반복 횟수 (무료 요금제 CPU 한도 안에서)
const DAY = 864e5;
const LOCK_FAILS = 5, LOCK_MS = 10 * 60e3;
const SIGNUP_IP_DAY = 3, SIGNUP_DEV_WEEK = 1;   // 2026-11-20 가입 제한: 같은 IP 하루 3개 · 같은 기기(브라우저) 일주일 1개
const kTime = t => { const d = new Date(t + 9 * 3600e3); return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`; };

class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const fail = (status, msg) => { throw new HttpError(status, msg); };
// 2026-11-28 사용자: 예전 화면으로 계속 하는 사람 막기. 화면은 게임 요청마다 X-Ver(게임 파일 지문)를 보냄 →
//   사이트의 game-version.txt(배포할 때 바뀜)와 다르면 426으로 거절 → 화면이 바로 새로 고침. 바뀐 직후 3분은 예전 지문도 받아 줌 (하던 일 마무리)
//   서버가 사이트를 못 읽으면 막지 않음 (게임이 멈추지 않게). 테스트 서버(localhost)는 확인 안 함
const VER = { cur: '', at: 0, prev: '', until: 0 };
async function verNow(force) {
  if (!force && Date.now() - VER.at < 60e3) return VER.cur;
  if (force && Date.now() - VER.at < 5e3) return VER.cur;
  VER.at = Date.now();
  for (const host of ['https://kimchibok.pages.dev', 'https://kimchibok.com']) try { const r = await fetch(`${host}/game-version.txt?t=${Date.now()}`, { cf: { cacheTtl: 0 } }); const v = (await r.text()).trim();   // 2026-11-29 늘 Cloudflare(pages.dev)를 먼저 읽음 (주소가 옮겨 가는 동안 예전 사이트 버전을 읽어 최신 화면을 막던 것) · GitHub 계정이 숨겨져 사이트가 내려감 → Cloudflare Pages(kimchibok.pages.dev)도 봄
    if (r.ok && /^[0-9a-f]{8}$/.test(v)) { if (VER.cur && v !== VER.cur) { VER.prev = VER.cur; VER.until = Date.now() + 3 * 60e3; } VER.cur = v; break; } } catch {}
  return VER.cur;
}
const VER_OLD = ['4fe27212', 'a31b6023'], VER_OLD_UNTIL = Date.parse('2026-12-01T12:00:00+09:00');
// 2026-12-04 사용자: 업데이트 때 하던 사냥 · 전리품 던전 · 화면 보호기가 끊기지 않게 (예전 화면이어도 정산 · 마무리는 받아 줌)
const VER_FREE = new Set(['/api/hunt/sync', '/api/hunt/leave', '/api/ldg/pause', '/api/ldg/resume', '/api/saver', '/api/seen', '/api/move', '/api/raid/claim', '/api/bingo/claim', '/api/jump/claim', '/api/nrush/claim', '/api/rps/claim', '/api/maze/claim']);   // 2026-12-24 게임 도중에 사이트가 바뀌어도 끝난 판의 결과 · 보상은 받게
async function verOk(req) {
  const v = String(req.headers.get('X-Ver') || '');
  if (VER_OLD.includes(v) && Date.now() < VER_OLD_UNTIL) return true;   // 2026-11-29 도메인을 Cloudflare로 옮기는 중: 컴퓨터가 아직 예전 GitHub 주소를 기억하면 예전 화면만 받음 → 막으면 새로 고침만 반복돼서 이틀 동안은 받아 줌
  let cur = await verNow(); if (!cur || v === cur || (v && v === VER.prev && Date.now() < VER.until)) return true;
  cur = await verNow(true); return !cur || v === cur || (v && v === VER.prev && Date.now() < VER.until);
}
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

// 2026-12-02 빙고 레이스 열기 (관리자 버튼 · 21시 자동 크론 같이 씀): 김치복 캐릭터가 숫자를 불러 줌
async function bingoOpen(env, need = 1, opensAt = 0) {
  const ku = await env.DB.prepare("SELECT c.* FROM characters c JOIN users u ON u.id = c.user_id WHERE u.nick = '김치복'").first();
  const host = ku ? { n: '김치복', ...lookRow(ku) } : null;
  const res = await quizDO(env).fetch('https://quiz/force', { method: 'POST', body: JSON.stringify({ host, need, opensAt }) }), j = await res.json();
  if (!res.ok) return { error: j.error || '빙고 레이스를 열 수 없어요' };
  if (!opensAt) await toRooms(env, { act: 'bingo', start: j.start });
  return j;
}
// 🎅 크리스마스 특별편성: 매시 15분 미로 (크론이 부름)
async function xmShowOpen(env, at) {
  const res = await mazeDO(env).fetch('https://maze/force', { method: 'POST', body: JSON.stringify({ start: at + XM_SHOW.rec * 60e3 }) }), j = await res.json(); if (!res.ok) return console.warn('xmShow', j.error);
  await toRooms(env, { act: 'maze', start: j.start });
}
export default {
  // 5분마다: 치지직 채팅 연결 담당(Chzzk)을 깨움. 그 뒤로는 Chzzk가 알아서 1분(방송 중 20초)마다 확인
  async scheduled(ev, env, ctx) {
    ctx.waitUntil(env.BOT?.get(env.BOT.idFromName('main')).fetch('https://bot/kick').catch(() => {}));   // 2026-12-04 🤖 클로드AI 두뇌가 멈춰 있으면 다시 켬
    // Arm the Durable Object ahead of the scheduled recruitment time.
    const opensAt = Math.floor((ev.scheduledTime || Date.now()) / 60e3) * 60e3 + 180e3;
    if (bingoAutoAt(opensAt)) {
      ctx.waitUntil(bingoOpen(env, 1, opensAt).then(j => {
        if (j.error) console.warn('bingoAuto', j.error);
      }).catch(e => console.error('bingoAuto', e?.stack || e)));
      return;
    }
    { const at = Math.floor((ev.scheduledTime || Date.now()) / 60e3) * 60e3; if (ev.cron === '*/5 * * * *' && xmShowOn(at)) ctx.waitUntil(xmShowOpen(env, at).catch(e => console.error('xmShow', e?.stack || e)));   /* 알람이 이미 열었으면 아무 일 없음 */
      const nx = at + 5 * 60e3; if (ev.cron === '*/5 * * * *' && xmShowOn(nx)) ctx.waitUntil(env.MAZE.get(env.MAZE.idFromName('timer')).fetch('https://maze/arm', { method: 'POST', body: JSON.stringify({ at: nx, start: nx + XM_SHOW.rec * 60e3 }) }).catch(e => console.error('xmArm', e?.stack || e))); }
    ctx.waitUntil(env.CHZZK.get(env.CHZZK.idFromName('main')).fetch('https://chzzk/tick').catch(() => {}));
    ctx.waitUntil(ccuLog(env, ev.scheduledTime || Date.now()).catch(e => console.error('ccu', e?.stack || e)));
    if (econDue(ev.scheduledTime || Date.now())) ctx.waitUntil(lifeEcon(env, ev.scheduledTime || Date.now(), TEST_NICK).catch(e => console.error('lifeEcon', e?.stack || e)));   // 2026-11-27 생활 경제 지표
    ctx.waitUntil(mkTick(env, ev.scheduledTime || Date.now()).catch(e => console.error('market', e?.stack || e)));   // 2026-11-25 경매장: 만료 반환 · NPC (설정이 켜져 있을 때만)   // 2026-11-25 동시 접속 수 (5분마다)
    // 2026-11-20 한 시간에 한 번 (정각 뒤 첫 5분): 오래된 기록 지우기 (활동 90일 · 연대기 60일 · 끝난 로그인 · 가입 기록 3일)
    if (new Date(ev.scheduledTime || Date.now()).getUTCMinutes() < 5) {
      const t = Date.now(), d = 864e5;
      ctx.waitUntil(env.DB.batch([
        env.DB.prepare('DELETE FROM activity WHERE at < ?').bind(t - 90 * d),
        env.DB.prepare('DELETE FROM chronicle WHERE at < ?').bind(t - 60 * d),
        env.DB.prepare('DELETE FROM perf_log WHERE at < ?').bind(t - 30 * d),   // 2026-12-14 기기 속도 기록 30일
        env.DB.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(t),
        env.DB.prepare('DELETE FROM signups WHERE at < ?').bind(t - 8 * d),   // 기기 가입 제한(일주일) 때문에 8일 보관
        env.DB.prepare('DELETE FROM access WHERE last_at < ?').bind(t - 60 * d),
        env.DB.prepare('DELETE FROM errlog WHERE last_at < ?').bind(t - 14 * d),
        env.DB.prepare('DELETE FROM ccu WHERE at < ?').bind(t - 90 * d),   // 2026-11-25 동시 접속 기록 90일   // 2026-11-21 오류 기록 14일
      ]).catch(() => {}));
      ctx.waitUntil(scan(env).catch(e => console.error('scan', e?.stack || e)));   // 2026-11-20 어뷰징 감시 (한 시간마다)
      ctx.waitUntil(goldScan(env).catch(e => console.error('goldScan', e?.stack || e)).then(() => acClean(env)).catch(e => console.error('acClean', e?.stack || e)).then(() => macroScan(env)).catch(e => console.error('macro', e?.stack || e)));   // 2026-12-26 매크로 점수 (한 시간마다)
      ctx.waitUntil(riskScan(env).catch(e => console.error('risk', e?.stack || e)));   // 2026-12-15 치우친 거래 검토 (한 시간마다)
      if (new Date(t + 9 * 3600e3).getUTCHours() === 4) ctx.waitUntil(snapAll(env, dayKey(t)).catch(e => console.error('snap', e?.stack || e))); ctx.waitUntil(econDay(env, dayKey(t)).catch(e => console.error('econ', e?.stack || e)));   // 매일 새벽 4시 캐릭터 사본
    }
  },
  async fetch(req, env, ctx) {
    const origin = req.headers.get('Origin') || '';
    const cors = { 'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0], 'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Dev, X-Ver', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Max-Age': '86400', Vary: 'Origin' };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    // 실시간 마을 (WebSocket): 로그인 확인은 방(Durable Object)이 첫 메시지로 함
    if (new URL(req.url).pathname === '/ws') {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
      if (!ORIGINS.includes(origin)) return new Response('forbidden', { status: 403 });
      const ch = Math.min(MAX_CH, Math.max(1, parseInt(new URL(req.url).searchParams.get('ch')) || 1));
      return env.TOWN.get(env.TOWN.idFromName('town-' + ch)).fetch(req);
    }
    if (new URL(req.url).pathname === '/raid-ws') {   // 레이드 (로그인·참가자 확인은 레이드 방이 첫 메시지로 함)
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
      if (!ORIGINS.includes(origin)) return new Response('forbidden', { status: 403 });
      return raidDO(env).fetch(new Request('https://raid/ws', req));
    }
    if (new URL(req.url).pathname === '/jack-ws') {   // 2026-11-23 💰 잭팟 레이드
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
      if (!ORIGINS.includes(origin)) return new Response('forbidden', { status: 403 });
      return jackDO(env).fetch(new Request('https://jack/ws', req));
    }
    if (new URL(req.url).pathname === '/bingo-ws' && new URL(req.url).searchParams.get('g') === 'maze') {   // 2026-12-22 🌀 미로
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
      if (!ORIGINS.includes(origin)) return new Response('forbidden', { status: 403 });
      return (new URL(req.url).searchParams.get('p') === '1' ? mazePubDO : mazeDO)(env).fetch(new Request('https://maze/ws', req));
    }
    if (new URL(req.url).pathname === '/jump-ws') {   // 2026-11-24 점프 레이스
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
      if (!ORIGINS.includes(origin)) return new Response('forbidden', { status: 403 });
      return jumpDO(env).fetch(new Request('https://jump/ws', req));
    }
    if (new URL(req.url).pathname === '/battle-ws') {   // 2026-11-29 ⚔️ 채팅 배틀 (로그인 · 참가자 확인은 배틀 방이 첫 메시지로 함)
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
      if (!ORIGINS.includes(origin)) return new Response('forbidden', { status: 403 });
      return battleDO(env).fetch(new Request('https://battle/ws', req));
    }
    if (new URL(req.url).pathname === '/bingo-ws' && new URL(req.url).searchParams.get('g') === 'rps') {   // 2026-12-19 ✊ 역전! 가위바위보 (빙고 주소 + ?g=rps)
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
      if (!ORIGINS.includes(origin)) return new Response('forbidden', { status: 403 });
      return rpsDO(env).fetch(new Request('https://rps/ws', req));
    }
    if (new URL(req.url).pathname === '/bingo-ws' && new URL(req.url).searchParams.get('g') === 'nr') {   // 2026-12-11 🔢 넘버 러시 (사이트 중계 주소를 늘리지 않으려고 빙고 주소 + ?g=nr)
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
      if (!ORIGINS.includes(origin)) return new Response('forbidden', { status: 403 });
      return nrDO(env).fetch(new Request('https://nr/ws', req));
    }
    if (new URL(req.url).pathname === '/bingo-ws') {   // 2026-11-21 빙고 (로그인·참가자 확인은 빙고 레이스 방이 첫 메시지로 함)
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
      if (!ORIGINS.includes(origin)) return new Response('forbidden', { status: 403 });
      return quizDO(env).fetch(new Request('https://quiz/ws', req));
    }
    let res;
    const url = new URL(req.url), timing = requestTiming(url);
    try { res = await route(req, env, url, timing, ctx); }
    catch (e) {
      if (e instanceof HttpError || e?.mkHttp) res = json({ error: e.message, ...(e.ban && { ban: e.ban }) }, e.status);   // mkHttp: market.js 오류 (2026-11-25)
      else if (/exceeded D1's free tier|free tier daily/i.test(String(e))) { D1_FULL = Date.now(); res = json({ error: '오늘 무료 서버를 다 썼어요. 오전 9시에 다시 열려요', limit: 1 }, 429); }   // 2026-11-21 D1 무료 한도(하루 쓰기) 초과 → 화면이 한도 안내를 띄움
      else { console.error(e?.stack || String(e)); res = json({ error: '서버에 문제가 생겼어요. 잠시 뒤에 다시 해 주세요' }, 500); await errServer(env, e, new URL(req.url).pathname); }   // 2026-11-21 서버 오류도 오류 기록에
    }
    finishTiming(timing, res);
    for (const [k, v] of Object.entries(cors)) res.headers.set(k, v);
    return res;
  },
};

// 2026-11-26 사용자: 팬카페 게시판 글이 늦게 바뀜 (홈페이지 자동 갱신은 30분마다라 더 늦기도 함) → 서버가 네이버 카페 공개 목록을 직접 5분마다 (scripts/update.mjs updateCafe와 같은 주소)
let CAFE_MEM = { at: 0, v: null };
async function cafeNew(force) {   // 2026-11-26 사용자: 자동 갱신 30분 · 갱신 버튼은 1분에 한 번
  if (CAFE_MEM.v && Date.now() - CAFE_MEM.at < (force ? 60e3 : 1800e3)) return CAFE_MEM.v;
  try {
    const r = await fetch('https://apis.naver.com/cafe-web/cafe-boardlist-api/v1/cafes/31260801/menus/0/articles?page=1&pageSize=20&sortBy=TIME&viewType=L', { headers: { 'User-Agent': 'Mozilla/5.0', Referer: 'https://cafe.naver.com/kimchibok' } });
    const j = await r.json(), items = (j?.result?.articleList || []).filter(a => a.type === 'ARTICLE' && !a.item?.blindArticle).map(({ item: a }) => ({ id: a.articleId, title: a.subject, board: (a.menuName || '').trim(), author: a.writerInfo?.nickName || '', time: a.writeDateTimestamp, thumb: a.representImage || null, url: 'https://cafe.naver.com/kimchibok/' + a.articleId }))   /* 2026-11-27 thumb = 게시판 미리보기 그림 */.filter(a => a.title);
    if (items.length) CAFE_MEM = { at: Date.now(), v: { updatedAt: Date.now(), url: 'https://cafe.naver.com/kimchibok', items } };
    else CAFE_MEM.at = Date.now() - 1740e3;   // 실패하면 1분 뒤 다시
  } catch { CAFE_MEM.at = Date.now() - 1740e3; }
  return CAFE_MEM.v || { items: [] };
}
const MARKET_PROTOCOL = 1;
const MARKET_TRADE_PATH = /^\/api\/market\/v(\d+)\/(list|buy|cancel|claim|reprice)$/;
const TIMED_PATHS = new Set(['/api/login', '/api/me', '/api/hunt/sync', '/api/hunt/leave', '/api/market', '/api/rank']);
function requestTiming(url) {
  const path = url.pathname;
  if (path === '/api/rank' && url.searchParams.get('k') !== 'enhG') return null;
  if (!TIMED_PATHS.has(path) && !MARKET_TRADE_PATH.test(path)) return null;
  return { path, start: Date.now(), stages: {}, retries: 0 };
}
function timingStage(timing, key, start) {
  if (timing) timing.stages[key] = (timing.stages[key] || 0) + Math.max(0, Date.now() - start);
}
function finishTiming(timing, res) {
  if (!timing) return;
  const total = Math.max(0, Date.now() - timing.start), baseline = Math.random() < .01;
  const stages = { ...timing.stages, total };
  res.headers.set('Server-Timing', Object.entries(stages).map(([key, ms]) => key + ';dur=' + ms).join(', '));
  if (baseline || (total >= 500 && Math.random() < .2)) {
    console.log(JSON.stringify({ type: 'api-timing', sample: baseline ? 'baseline' : 'slow', path: timing.path,
      status: res.status, retries: timing.retries, ...stages }));
  }
}
async function route(req, env, url, timing, ctx) {
  const p = url.pathname, m = req.method;
  if (p === '/' || p === '/api/health') { const M = await maintGet(env); return json({ ok: true, name: '치복 온라인 서버', stage: 4, build: env.WORKER_VERSION?.id || null, marketProtocol: MARKET_PROTOCOL, maint: M.on ? (M.msg || MAINT_MSG) : '', winter: (await winterGet(env)) ? 1 : 0, full: Date.now() - D1_FULL < 10 * 60e3 ? 1 : 0 }); }   // full = 최근 10분 안에 D1 한도 초과를 봄
  if (m === 'GET' && p === '/api/cafe') return json(await cafeNew(url.searchParams.get('force') === '1'));   // 2026-11-26 force=1: 게시판 갱신 버튼 (서버도 1분에 한 번까지)   // 2026-11-26 팬카페 게시판: 네이버 카페 최신 글 (5분 기억, 누구나)
  if (m === 'GET' && p === '/api/mods-order') return json(await modOrderGet(env));   // 누구나 읽기 (홈페이지 모드 추천 순서)
  if (m === 'POST' && p === '/api/signup') return signup(req, env);
  if (m === 'POST' && p === '/api/login') return login(req, env);
  if (m === 'POST' && p === '/api/recover') return recover(req, env);
  const authStart = timing ? Date.now() : 0;
  if (m === 'GET' && p === '/api/bot/reset' && /^(localhost|127\.0\.0\.1)$/.test(url.hostname)) return json(await (await env.BOT.get(env.BOT.idFromName('main')).fetch('https://bot/reset')).text());   // 2026-12-15 테스트 서버만: 클로드AI 제작 · 경매장 바로 다시 보기
  if (m === 'GET' && p === '/api/bot/kick') return json(await (await env.BOT.get(env.BOT.idFromName('main')).fetch('https://bot/state')).json());   // 2026-12-04 🤖 클로드AI 두뇌 깨우기 (멈춰 있을 때만 켬, 상태만 보여 줌)
  if (m === 'POST' && p === '/api/claude/say') {   // 2026-12-04 사용자: 클로드가 마을 채팅으로 업데이트 인사 (한 번 쓰는 열쇠 = settings claude_say_key, 쓰면 지움)
    const b = await readBody(req), row = await env.DB.prepare("SELECT v FROM settings WHERE k = 'claude_say_key'").first();
    if (!row?.v || typeof b.key !== 'string' || b.key !== row.v) fail(403, '열쇠가 맞지 않아요');
    await env.DB.prepare("DELETE FROM settings WHERE k = 'claude_say_key'").run();
    const texts = (Array.isArray(b.texts) ? b.texts : []).map(t => String(t || '').slice(0, 140)).filter(Boolean).slice(0, 6);
    await toRooms(env, { act: 'clsay', texts }); return json({ ok: 1, n: texts.length });
  }   // 2026-11-25 🌱 클로드 NPC 켜짐 여부
  const s = await auth(req, env);
  timingStage(timing, 'auth', authStart);
  if (!s.user.is_admin) { const M = await maintGet(env); if (M.on) fail(503, M.msg || MAINT_MSG); }   // 2026-11-20 점검 중(관리자만 접속 가능)
  if (m === 'POST' && p === '/api/terms') {   // 2026-12-04 최초 동의 (예전 유저: 시작할 때 한 번)
    const b = await readBody(req); if (b.ver !== TERMS_VER) fail(400, '안내가 새로 바뀌었어요. 새로 고침해 주세요'); if (b.txt !== '동의합니다' || b.n !== 7) fail(400, '안내를 끝까지 읽고 모두 체크한 뒤 「동의합니다」를 입력해 주세요');
    await env.DB.batch([env.DB.prepare('UPDATE users SET terms = ? WHERE id = ?').bind(TERMS_VER, s.user.id), env.DB.prepare('INSERT INTO activity (user_id, kind, detail, at) VALUES (?, ?, ?, ?)').bind(s.user.id, 'terms', '최초 동의 ' + TERMS_VER, now())]);
    return json({ ok: true, terms: 1 });
  }
  if (s.user.terms !== TERMS_VER && m === 'POST' && TERMS_BLOCK.has(p)) fail(403, '게임 이용 안내에 동의해야 이용할 수 있어요. 새로 고침해 주세요');   // 동의 전에는 게임 요청을 모두 막음 (읽기만 됨)
  if (m === 'GET' && p === '/api/me') { await track(env, s.user.id, req); return play(env, s.user, async (c, at, out) => { const r = dailyBonus(c, at); out.ltr = await letterN(env, s.user.id); if (await chkOpen(env, s.user.id)) out.hc = 1; if (s.user.is_admin) out.adm = await admCounts(env); else if (await ipWarnNeed(env, s.user.id, c, s.user.nick)) out.ipw = 1; return r; }, undefined, undefined, timing); }
  if (m === 'POST' && p === '/api/logout') { await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(s.tokenHash).run(); return json({ ok: true }); }
  if (m === 'POST' && p === '/api/character') return saveLook(req, env, s.user);
  if (m === 'POST' && p === '/api/move') return saveMove(req, env, s.user);
  if (m === 'GET' && p === '/api/fish/rank') return fishRank(env, s.user);
  if (m === 'GET' && p === '/api/farm/rank') return farmRank(env, s.user);
  if (m === 'GET' && p === '/api/week/top') return weekTop(env, url.searchParams.get('k') === 'crop' ? 'crop' : 'fish');   // 2026-12-14 이번 주 1~3위
  if (m === 'GET' && p === '/api/chzzk/check') return chzzkCheck(env, s.user);
  if (m === 'GET' && p === '/api/rank') return rankList(env, s.user, url.searchParams.get('k'));
  if (m === 'GET' && p === '/api/enh/log') return json({ list: ((await env.DB.prepare("SELECT at, detail d FROM activity WHERE user_id = ? AND kind = 'enhance' ORDER BY at DESC LIMIT 50").bind(s.user.id).all()).results || []) });   // 2026-12-20 사용자: 대장간 내 강화 기록 50개
  if (m === 'GET' && p === '/api/tower/rank') return json(await towerRank(env, s.user, url.searchParams.get('w') === 'last'));   // 2026-12-20 무한의 탑 주간 랭킹
  if (m === 'GET' && p === '/api/market' && /^(localhost|127\.0\.0\.1)$/.test(url.hostname)) await mkTick(env, Date.now()).catch(() => {});   // 2026-11-25 테스트 서버는 크론이 안 돌아서 경매장을 열 때 대신 (차례마다 한 번)
  if (m === 'GET' && p === '/api/guild/history') return json(await guildHistory(env));
  if (m === 'GET' && p === '/api/guild/past') return json(await guildPast(env, s.user));   // 2026-12-23 지난 의뢰 다시 올리기
  if (m === 'GET' && p === '/api/guild/price') return json(await guildPrice(env, url.searchParams.get('item')));   // 2026-12-06 최근 10건 개당 평균가
  if (m === 'GET' && p === '/api/letters') return json({ list: await lettersOf(env, s.user.id) });   // 2026-12-25 ✉️ 쪽지함
  if (m === 'POST' && p === '/api/letters/read') { const b = await readBody(req); await env.DB.prepare('UPDATE letters SET read_at = ? WHERE id = ? AND uid = ? AND read_at = 0').bind(now(), Math.floor(+b.id) || 0, s.user.id).run(); return json({ ok: true, n: await letterN(env, s.user.id) }); }
  if (m === 'GET' && p === '/api/guild/notice') return json(await guildNotice(env, s.user));
  if (m === 'GET' && p === '/api/guild') return json(await guildBoard(env, s.user, now(), url.searchParams.get('page')));
  if (m === 'GET' && p === '/api/market') { let f = {}; try { f = JSON.parse(url.searchParams.get('f') || '{}') || {}; } catch {} if (url.searchParams.get('cat')) f.cat = url.searchParams.get('cat'); return json({ ...await mkBrowse(env, s.user, f, url.searchParams.get('page')), marketProtocol: MARKET_PROTOCOL }); }   // 2026-11-25 경매장
  if (m === 'GET' && p === '/api/market/mine') return json(await mkMine(env, s.user));
  if (m === 'GET' && p === '/api/acc') return json(await accList(env, s.user));
  if (m === 'GET' && p === '/api/house/room') return json(await houseRoom(env, url.searchParams.get('id')));   // 2026-11-25 집 안 (단계 · 가구)   // 2026-11-25 내 장신구 전부
  if (m === 'GET' && p === '/api/market/history') return json(await mkRecentTrades(env));
  if (m === 'GET' && p === '/api/market/recent-price') return json(await mkRecentUnitPrice(env, url.searchParams.get('item')));
  if (m === 'GET' && p === '/api/market/stats') return json(await mkStats(env));
  if (m === 'GET' && p === '/api/profile') return profile(env, url.searchParams.get('id'));   // 2026-11-21 랭킹에서 이름 누르기 · 캐릭터 정보의 누적 기록
  if (m === 'POST' && p === '/api/errlog') return errLog(req, env, s.user);   // 2026-11-21 화면 오류 모으기
  if (m === 'GET' && p === '/api/houses') return json({ houses: (await env.DB.prepare('SELECT h.user_id AS id, u.nick, h.x, h.y, h.roof, h.lv FROM houses h JOIN users u ON u.id = h.user_id WHERE u.banned = 0').all()).results });
  if (m === 'GET' && p === '/api/news') return json(await news(env));
  if (m === 'GET' && p === '/api/village/rank') return json(await villageRank(env, s.user, url.searchParams.get('k') === 'all' ? 'all' : 'cur'));
  if (m === 'GET' && p === '/api/fountain') return json(await fountain(env));
  if (m === 'GET' && p === '/api/online') return json(await onlineList(env));   // 2026-12-03 사용자: 접속자 칩을 누르면 모든 채널 접속자
  if (m === 'GET' && p === '/api/claude') return json({ on: await claudeOn(env) });
  if (m === 'GET' && p === '/api/mindae') {   // 2026-11-28 민대21 NPC 모습 (저장한 모습, 없으면 그 캐릭터 그대로) · 1분 기억. 2026-11-30 ?who=sd → 스드1
    const wq = url.searchParams.get('who'), who = own(STAR_NPC, wq) ? wq : 'md', N = STAR_NPC[who], M = (MD_MEM[who] ||= { at: 0, look: null });
    if (Date.now() - M.at > 60e3) { let look = null; try { const s = await env.DB.prepare('SELECT v FROM settings WHERE k = ?').bind(N.key).first(); if (s?.v) look = JSON.parse(s.v); } catch {}
      if (!look) { const r = await env.DB.prepare('SELECT c.* FROM characters c JOIN users u ON u.id = c.user_id WHERE u.nick = ?').bind(N.nick).first(); if (r) look = lookRow(r); }
      M.look = look; M.at = Date.now(); }
    return json({ look: M.look });
  }
  if (m === 'GET' && p === '/api/legend') return json(await legends(env));   // 2026-11-21 광장 전광판: 최근 전설 물고기·작물 1명씩   // 2026-11-21 분수 잭팟 금액 · 역대 당첨자
  if (p === '/api/tycoon/peek' && m === 'GET') return tyPeek(env, s.user);
  if (p.startsWith('/api/tycoon') && p !== '/api/tycoon/claim') return tyApi(p, m, req, env, s.user, url);   // 2026-12-27 ☕ 카페 타이쿤 (관리자만, 음료 받기는 아래 GAME)
  if (p.startsWith('/api/surv')) return survApi(p, m, req, env, s.user, url);   // 2026-12-06 🎮 치복 서바이버즈 (본게임과 따로: surv 표)
  if (p.startsWith('/api/heist')) return heistApi(p, m, req, env, s.user);   // 2026-11-26 분수 도둑 사건
  if (m === 'GET' && p === '/api/jack') { const j = await (await jackDO(env).fetch('https://jack/state')).json(); return json({ ...j, now: now() }); }   // 2026-11-23 잭팟 레이드 모집·진행 상태
  if (m === 'GET' && p === '/api/jack/result') return json(await (await jackDO(env).fetch(`https://jack/result?start=${Number(url.searchParams.get('start'))}&uid=${s.user.id}`)).json());
  if (m === 'GET' && p === '/api/maze') {
    // owe: 참여했는데 아직 결과를 안 받은 판 (2026-12-24 도중에 새로 고침 · 먼저 나가기 · 연결 끊김으로 보상을 잃던 것). m = 화면이 신청해 둔 판
    const [A, P] = await mazeSt(env, s.user.id), mine = Number(url.searchParams.get('m')) || 0, has = q => mine && [q.open, q.run, q.last, q.cancel].includes(mine), old = q => q.in && now() - q.last < 864e5; let pick = null, owe = 0;
    if (old(A) || old(P)) { const q = await env.DB.prepare("SELECT json_extract(life, '$.mzGot') g, json_extract(life, '$.mzGotP') p FROM characters WHERE user_id = ?").bind(s.user.id).first(); if (q) for (const [S, got] of [[A, q.g], [P, q.p]]) if (!pick && old(S) && Number(got || 0) !== S.last) { pick = S; owe = 1; } }
    pick ||= has(P) ? P : has(A) ? A : A.open ? A : P.open ? P : A.run ? A : P;
    return json({ ...pick, owe, mainSt: A, pubSt: { ...P, now: now() }, now: now() }); }   // 2026-12-22 🌀 미로
  if (m === 'GET' && p === '/api/jump') { const j = await (await jumpDO(env).fetch('https://jump/state')).json(); return json({ ...j, now: now() }); }   // 2026-11-24 점프 레이스 모집·진행 상태
  if (m === 'GET' && p === '/api/battle') { const j = await (await battleDO(env).fetch(`https://battle/state?uid=${s.user.id}`)).json(); return json({ ...j, admin: !!s.user.is_admin }); }   // 2026-11-29 ⚔️ 채팅 배틀 상태 (사우나 화면이 봄)
  if (m === 'GET' && p === '/api/rps') { const j = await (await rpsDO(env).fetch('https://rps/state')).json(); return json({ ...j, now: now() }); }   // 2026-12-19 ✊ 역전! 가위바위보
  if (m === 'GET' && p === '/api/nrush') { const j = await (await nrDO(env).fetch('https://nr/state')).json(); return json({ ...j, now: now() }); }   // 2026-12-11 🔢 넘버 러시
  if (m === 'GET' && p === '/api/bingo') { const j = await (await quizDO(env).fetch('https://quiz/state')).json(); return json({ ...j, now: now() }); }   // 2026-11-21 빙고 레이스 모집·진행 상태
  if (m === 'GET' && p === '/api/raid') { const j = await (await raidDO(env).fetch('https://raid/state')).json(); return json({ ...j, now: now() }); }
  if (m === 'GET' && p === '/api/whoami') return json({ nick: s.user.nick, admin: !!s.user.is_admin });   // 홈페이지(모드 추천 편집 버튼)용. 게임 정산은 안 함
  if (m === 'POST' && p === '/api/admin/mods-order') return modsOrder(req, env, s.user);
  if (p.startsWith('/api/admin/')) return admin(p, m, req, env, s.user, url);
  if (m === 'GET' && p === '/api/blocks') return json({ blocks: (await env.DB.prepare('SELECT b.target_id AS id, u.nick FROM blocks b JOIN users u ON u.id = b.target_id WHERE b.user_id = ?').bind(s.user.id).all()).results });
  if (m === 'POST' && p === '/api/block') return block(req, env, s.user);
  if (m === 'POST' && p === '/api/report') return report(req, env, s.user);
  if (m === 'GET' && p === '/api/suggest') return suggestList(env, s.user);
  if (m === 'POST' && p === '/api/suggest') return suggestWrite(req, env, s.user);
  if (m === 'POST' && p === '/api/suggest/del') return suggestDel(req, env, s.user);
  if (m === 'GET' && p === '/api/tips') return tipsList(env, s.user);   // 2026-11-22 공략 게시판
  if (m === 'GET' && p === '/api/tips/read') return tipsRead(env, s.user, Number(url.searchParams.get('id')));
  if (m === 'POST' && p === '/api/tips') return tipsWrite(req, env, s.user);
  if (m === 'POST' && p === '/api/tips/edit') return tipsEdit(req, env, s.user);
  if (m === 'POST' && p === '/api/tips/del') return tipsDel(req, env, s.user);
  const tradeRoute = m === 'POST' && MARKET_TRADE_PATH.exec(p);
  if (tradeRoute && tradeRoute[1] !== String(MARKET_PROTOCOL)) {
    return json({ error: '경매장을 업데이트하고 있어요. 잠시 뒤 다시 열어 주세요.', marketUpdate: true }, 409);
  }
  const g = GAME[tradeRoute ? '/api/market/' + tradeRoute[2] : p];
  if (s.user.nick === BOT.nick && (tradeRoute || /^\/api\/(market|guild)/.test(p))) fail(403, '클로드AI는 경매장 · 모험가 길드를 쓰지 않아요');   // 2026-12-04
  if (m === 'POST' && g && !tradeRoute && !VER_FREE.has(p) && !/^(localhost|127\.0\.0\.1)$/.test(url.hostname) && !(await verOk(req))) return json({ error: '게임이 새로 바뀌었어요. 새로 고침할게요', ver: VER.cur, old: 1 }, 426);   // 2026-11-28 예전 화면 막기
  if (m === 'POST' && g) { const b = await readBody(req); if (b && typeof b === 'object') { for (const k of Object.keys(b)) if (k[0] === '_') delete b[k]; b._dev = String(req.headers.get('X-Dev') || '').slice(0, 64); if (b.hk && typeof b.hk === 'object') b.hk.dev = b._dev; if (/^(localhost|127\.0\.0\.1)$/.test(url.hostname)) b._local = 1; }   // 2026-11-21 _로 시작하는 값은 서버 안에서만 씀 (예: 분수 _o를 보내 잭팟을 고르는 것 막기) · 2026-11-23 _local = 이 컴퓨터 테스트 서버
    try { const res = await play(env, s.user, (c, at, out) => { statIn(c, b.st); jailCheck(c, p, at); if (PRO_PATH.test(tradeRoute ? '/api/market/' + tradeRoute[2] : p) && !c._adm) { if (!proOk(c)) fail(400, proTxt(c)); if ((s.user.trade_until || 0) > at) fail(403, `거래가 정지된 계정이에요 (${kTime(s.user.trade_until)}까지). 받기 · 취소는 할 수 있어요`); }   /* 2026-12-15 부정 거래 조치 */ return g(c, b, at, out, env, s.user, ctx); }, b.pu && typeof b.pu === 'object' ? b.pu : null, b.hk && typeof b.hk === 'object' ? (b._local ? b.hk : { k: b.hk.k, ...(typeof b.hk.id === 'string' && /^[a-f0-9-]{36}$/.test(b.hk.id) && Number.isSafeInteger(b.hk.start) && { id: b.hk.id, start: b.hk.start }), dev: b._dev, cov: Math.max(0, Math.min(3600, +b.hk.cov || 0)), ...(Array.isArray(b.hk.fp) && { fp: b.hk.fp.slice(0, 4).map(v => +v || 0) }), ...(b.hk.b > 0 && { b: Math.min(12, Math.floor(+b.hk.b) || 0), bk: b.hk.bk && typeof b.hk.bk === 'object' ? b.hk.bk : null }) }) : null, timing, ctx); ctx.waitUntil(Promise.all([macroIn(env, s.user.id, p, b, true), acWatch(env, s.user.id, p, b, true)])); return res; } catch (e) {   /* hk.ex(3배속 시계)는 이 컴퓨터 테스트 서버만 */ if (e instanceof HttpError && e.status === 400) { await bumpReject(env, s.user.id); ctx.waitUntil(Promise.all([acReject(env, s.user.id, p), acWatch(env, s.user.id, p, b, false)])); } throw e; } }
  if (m === 'POST' && p === '/api/password') return changePw(req, env, s);
  if (m === 'POST' && p === '/api/nick') return changeNick(req, env, s);
  if (m === 'POST' && p === '/api/recovery-code') return newRecovery(req, env, s.user);
  if (m === 'POST' && p === '/api/reset') return resetAccount(req, env, s.user);
  if (m === 'GET' && p === '/api/human') return json(await chkGet(env, s.user.id));   // 2026-12-26 사람 확인 (관리자가 요청했을 때만)
  if (m === 'POST' && p === '/api/human') return json(await chkAnswer(env, s.user.id, await readBody(req)));
  if (isHoney(p) && !s.user.is_admin) ctx.waitUntil(acEv(env, s.user.id, 'honey', 3, `${m} ${p}`));
  fail(404, '없는 주소예요');
}

// ───────── 도구 ─────────
const enc = new TextEncoder();
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const randB64 = n => b64(crypto.getRandomValues(new Uint8Array(n)));
const sha256 = async s => b64(await crypto.subtle.digest('SHA-256', enc.encode(s)));
async function pbkdf2(pw, salt, iter) {
  const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: unb64(salt), iterations: iter }, key, 256));
}
function same(a, b) {   // 시간 차이로 정답을 알아내지 못하게 비교
  const x = enc.encode(a), y = enc.encode(b);
  return x.length === y.length && crypto.subtle.timingSafeEqual(x, y);
}
const CODE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newCode() { const r = crypto.getRandomValues(new Uint8Array(12)); let s = ''; r.forEach((v, i) => { if (i && i % 4 === 0) s += '-'; s += CODE_ABC[v % 32]; }); return s; }
const normCode = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
async function readBody(req) {
  const t = await req.text(); if (t.length > 4000) fail(413, '보낸 내용이 너무 커요');
  try { return JSON.parse(t || '{}'); } catch { fail(400, '잘못된 요청이에요'); }
}
const now = () => Date.now();
const log = (env, uid, kind, detail = '') => env.DB.prepare('INSERT INTO activity (user_id, kind, detail, at) VALUES (?, ?, ?, ?)').bind(uid, kind, detail, now()).run();

async function newSession(env, uid, keep) {
  const token = randB64(32), t = now();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sessions WHERE user_id = ? AND expires_at < ?').bind(uid, t),
    env.DB.prepare('INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)').bind(await sha256(token), uid, t + (keep ? 30 * DAY : DAY), t),
  ]);
  return token;
}
// 2026-12-26 이용 정지: 기간이 끝났으면 저절로 풀고, 아니면 남은 기간과 글을 같이 보냄 (비밀번호가 맞은 사람에게만)
async function banCheck(env, user) {
  if (user.ban_until > 0 && now() >= user.ban_until) { await env.DB.prepare("UPDATE users SET banned = 0, ban_until = 0, ban_msg = '' WHERE id = ? AND ban_until = ?").bind(user.id, user.ban_until).run(); user.banned = 0; return; }
  const e = new HttpError(403, user.ban_until > 0 ? `이용이 정지된 계정이에요 (${kTime(user.ban_until)}까지)` : '이용이 정지된 계정이에요. 김치복 디스코드나 팬 카페로 문의해 주세요');
  if (user.ban_msg) e.ban = { until: user.ban_until || 0, msg: user.ban_msg }; throw e;
}
async function auth(req, env) {
  const m = (req.headers.get('Authorization') || '').match(/^Bearer ([\w-]{20,})$/);
  if (!m) fail(401, '로그인이 필요해요');
  const tokenHash = await sha256(m[1]);
  const user = await env.DB.prepare('SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?').bind(tokenHash, now()).first();
  if (!user) fail(401, '로그인이 끝났어요. 다시 로그인해 주세요');
  if (user.banned) await banCheck(env, user);
  return { user, tokenHash };
}
async function checkPw(user, pw) { return same(await pbkdf2(String(pw || ''), user.pw_salt, user.pw_iter), user.pw_hash); }
const ipOf = async req => sha256('login:' + (req.headers.get('CF-Connecting-IP') || 'local'));
async function lockedMsg(env, user, ip) {
  const r = await env.DB.prepare('SELECT until FROM login_fails WHERE user_id = ? AND ip_hash = ?').bind(user.id, ip).first();
  const left = (r?.until || 0) - now(); return left > 0 ? `여러 번 틀려서 잠겼어요. ${Math.ceil(left / 60e3)}분 뒤에 다시 해 주세요` : null;
}
async function countFail(env, user, ip) {
  const r = await env.DB.prepare('SELECT n FROM login_fails WHERE user_id = ? AND ip_hash = ?').bind(user.id, ip).first(), n = (r?.n || 0) + 1;
  const lock = n >= LOCK_FAILS ? now() + LOCK_MS : 0;
  await env.DB.prepare('INSERT INTO login_fails (user_id, ip_hash, n, until, at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(user_id, ip_hash) DO UPDATE SET n = excluded.n, until = excluded.until, at = excluded.at').bind(user.id, ip, lock ? 0 : n, lock, now()).run();
  if (Math.random() < .05) await env.DB.prepare('DELETE FROM login_fails WHERE at < ?').bind(now() - 864e5).run();
  return lock ? `${LOCK_FAILS}번 틀려서 10분 동안 잠겼어요` : n;
}
const clearFails = (env, user, ip) => env.DB.prepare('DELETE FROM login_fails WHERE user_id = ? AND ip_hash = ?').bind(user.id, ip).run();
const findUser = (env, nick) => env.DB.prepare('SELECT * FROM users WHERE nick_key = ?').bind(String(nick || '').trim().toLowerCase()).first();

// ───────── 가입 · 로그인 · 비밀번호 찾기 ─────────
// 2026-12-15 사용자: 같은 IP(또는 같은 기기)로 접속한 다른 계정이 있으면 로그인할 때 안내 팝업 (거래는 막지 않음). 관리자 · 테스트 · 클로드AI · zz 시험 계정은 빼고 셈
//   동의 = life.ipAg {ids: 그때 묶인 계정, at}. 묶인 계정이 새로 생기면 다시 물어봄
async function ipLinks(env, uid) {
  const r = (await env.DB.prepare(`SELECT DISTINCT y.user_id id FROM access x JOIN access y ON x.h = y.h AND x.kind = y.kind AND y.user_id != x.user_id JOIN users u ON u.id = y.user_id
    WHERE x.user_id = ? AND x.kind IN ('ip', 'dev') AND u.is_admin = 0 AND u.nick NOT IN ('테스트', '클로드AI') AND u.nick NOT LIKE 'zz%'`).bind(uid).all()).results;
  return r.map(x => x.id).sort((a, b) => a - b);
}
async function ipWarnNeed(env, uid, c, nick) {
  if (/^(zz|테스트$|클로드AI$)/.test(nick || '')) return false;
  const ids = await ipLinks(env, uid); if (!ids.length) return false;
  const ag = Array.isArray(c.life?.ipAg?.ids) ? c.life.ipAg.ids : []; return ids.some(i => !ag.includes(i));
}
async function signup(req, env) {
  const b = await readBody(req), nick = String(b.nick || '').trim(), pw = String(b.pw || '');
  if (!allOk(nickChecks(nick))) fail(400, '닉네임 규칙을 확인해 주세요 (띄어쓰기 포함 2~10글자, 한글·영문·숫자·띄어쓰기)');
  if (scanBad(nick).hit) fail(400, '닉네임에 쓸 수 없는 말이 들어 있어요');
  if (!allOk(pwChecks(pw, nick))) fail(400, '비밀번호 규칙을 확인해 주세요');
  if (b.agree !== TERMS_VER) fail(400, '안내가 새로 바뀌었어요. 새로 고침해 주세요'); if (b.agreeTxt !== '동의합니다') fail(400, '안내를 끝까지 읽고 모두 체크한 뒤 「동의합니다」를 입력해 주세요');   // 2026-11-18 개인 팬 게임 안내 동의 (가입 화면 체크)
  const M = await maintGet(env); if (M.on) fail(503, M.msg || MAINT_MSG);
  const ipHash = await sha256('signup:' + (req.headers.get('CF-Connecting-IP') || 'local')), dev = devOf(req) || String(b.dev || ''), devHash = /^[\w-]{4,40}$/.test(dev) ? await gHash('dev:' + dev) : '';
  {   // 2026-12-29 가입을 막은 IP (settings signup_ban = access 표의 IP 해시 목록): 정지된 사람이 새 계정을 만드는 것 막기
    const sb = await env.DB.prepare("SELECT v FROM settings WHERE k = 'signup_ban'").first(); let L = []; try { L = JSON.parse(sb?.v || '[]'); } catch {}
    if (L.length && L.includes(await ipHashOf(req))) fail(403, '이 인터넷에서는 새 계정을 만들 수 없어요');
  }
  {   // 2026-11-20 가입 제한: 막히면 언제부터 다시 되는지 알려 줌
    const ipR = (await env.DB.prepare('SELECT at FROM signups WHERE ip_hash = ? AND at > ? ORDER BY at').bind(ipHash, now() - DAY).all()).results;
    if (ipR.length >= SIGNUP_IP_DAY) fail(429, `같은 인터넷(IP)에서는 하루에 ${SIGNUP_IP_DAY}개까지만 가입할 수 있어요. ${kTime(ipR[ipR.length - SIGNUP_IP_DAY].at + DAY)}부터 다시 가입할 수 있어요`);
    const devR = devHash ? (await env.DB.prepare('SELECT at FROM signups WHERE dev_hash = ? AND at > ? ORDER BY at').bind(devHash, now() - 7 * DAY).all()).results : [];
    if (devR.length >= SIGNUP_DEV_WEEK) fail(429, `이 기기(브라우저)에서는 일주일에 ${SIGNUP_DEV_WEEK}번만 가입할 수 있어요. ${kTime(devR[devR.length - SIGNUP_DEV_WEEK].at + 7 * DAY)}부터 다시 가입할 수 있어요. 이미 만든 계정이 있다면 로그인해 주세요`);
  }
  if (await findUser(env, nick)) fail(409, '이미 있는 닉네임이에요');
  const salt = randB64(16), code = newCode(), t = now();
  let id;
  try {
    const r = await env.DB.prepare('INSERT INTO users (nick, nick_key, pw_hash, pw_salt, pw_iter, rec_hash, created_at, last_login, terms) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(nick, nick.toLowerCase(), await pbkdf2(pw, salt, PBKDF2_ITER), salt, PBKDF2_ITER, await sha256(normCode(code)), t, t, TERMS_VER).run();
    id = r.meta.last_row_id;
  } catch (e) { if (String(e).includes('UNIQUE')) fail(409, '이미 있는 닉네임이에요'); throw e; }
  await env.DB.batch([
    charInsert(env, id, t),
    env.DB.prepare('INSERT INTO signups (ip_hash, dev_hash, at) VALUES (?, ?, ?)').bind(ipHash, devHash, t),
    env.DB.prepare('INSERT INTO activity (user_id, kind, detail, at) VALUES (?, ?, ?, ?)').bind(id, 'signup', `${nick} · 안내 동의 ${TERMS_VER}`, t),
  ]);
  const user = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(id).first(); await track(env, id, req);
  return json({ token: await newSession(env, id, true), code, me: await loadMe(env, user) });
}
// 새 캐릭터 한 줄 (가입·계정 초기화 같이 씀)
function charInsert(env, id, t) {
  const c = newCharacter();
  return env.DB.prepare(`INSERT INTO characters (user_id, face, body, eyes, hat, intro, title, x, y, lv, exp, gold, s_str, s_dex, s_int, s_luk, points, hp, equip, bag, hats, pots, pot_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(id, c.face, c.body, c.eyes, c.hat, c.intro, c.title, c.x, c.y, c.lv, c.exp, c.gold, c.str, c.dex, c.int, c.luk, c.points, c.hp, JSON.stringify(c.equip), JSON.stringify(c.bag), JSON.stringify(c.hats), JSON.stringify(c.pots), c.potAt, t);
}
// 계정 초기화: 닉네임·비밀번호는 그대로, 게임 기록(캐릭터·집·낚시 기록·공동 건설 기여)은 처음으로
// 2026-12-25 사용자: ✉️ 쪽지 — 관리자 → 유저 한 사람 (답장 없음). 유저는 메뉴 → 쪽지함에서 봄 (최근 100개)
const LETTER_MAX = 1000;
const letterN = (env, uid) => env.DB.prepare('SELECT COUNT(*) n FROM letters WHERE uid = ? AND (read_at = 0 OR (coin > 0 AND got_at = 0))').bind(uid).first().then(r => r?.n || 0).catch(() => 0);
const lettersOf = async (env, uid, n = 100) => (await env.DB.prepare('SELECT l.id, l.body, l.at, l.read_at, l.coin, l.got_at, u.nick AS who FROM letters l LEFT JOIN users u ON u.id = l.from_id WHERE l.uid = ? ORDER BY l.id DESC LIMIT ?').bind(uid, n).all()).results;
async function resetAccount(req, env, user) {
  const b = await readBody(req);
  if (String(b.ok || '').trim() !== '동의합니다') fail(400, "'동의합니다'를 정확히 입력해 주세요");
  const t = now(); if (TYCOON_ON) await tyEnsure(env);
  try {
    await env.DB.batch([
      env.DB.prepare("INSERT INTO guild_guard (x) SELECT 1 WHERE EXISTS (SELECT 1 FROM guild_orders WHERE (owner = ? AND state IN ('open','accepted','delivered')) OR (worker = ? AND state = 'accepted' AND due > ?))").bind(user.id, user.id, t),
      env.DB.prepare('DELETE FROM characters WHERE user_id = ?').bind(user.id),
      charInsert(env, user.id, t),
      env.DB.prepare('DELETE FROM houses WHERE user_id = ?').bind(user.id),
      env.DB.prepare('DELETE FROM fishing WHERE user_id = ?').bind(user.id),
      env.DB.prepare('DELETE FROM farming WHERE user_id = ?').bind(user.id),
      ...(TYCOON_ON ? [env.DB.prepare('DELETE FROM tycoon WHERE user_id = ?').bind(user.id)] : []),   /* 꺼 두면 표가 없을 수 있음 */
      env.DB.prepare('DELETE FROM village_give WHERE user_id = ?').bind(user.id),
      env.DB.prepare('DELETE FROM village_give2 WHERE user_id = ?').bind(user.id),
      env.DB.prepare('INSERT INTO activity (user_id, kind, detail, at) VALUES (?, ?, ?, ?)').bind(user.id, 'reset', '계정 초기화', t),
    ]);
  } catch (e) {
    if (String(e?.message || e).includes('guild_guard')) fail(409, '길드에 진행 중인 의뢰나 보관 물품이 있어요. 먼저 정리해 주세요');
    throw e;
  }
  RANK_MEM_CLEAR();   // 2026-11-20 초기화하면 랭킹 기록도 바로 사라지게 (레벨·번 돈·강화는 캐릭터와 같이, 낚시·농사·기여도는 위에서 지움)
  return json({ ok: true });
}
async function login(req, env) {
  const b = await readBody(req), user = await findUser(env, b.nick);
  if (!user) fail(401, '닉네임 또는 비밀번호가 맞지 않아요');
  const ip = await ipOf(req), locked = await lockedMsg(env, user, ip); if (locked) fail(429, locked);
  if (!(await checkPw(user, b.pw))) { const r = await countFail(env, user, ip); fail(401, typeof r === 'string' ? r : `닉네임 또는 비밀번호가 맞지 않아요 (${r}/${LOCK_FAILS})`); }
  if (user.banned) await banCheck(env, user);
  if (!user.is_admin) { const M = await maintGet(env); if (M.on) fail(503, M.msg || MAINT_MSG); }
  await env.DB.prepare('UPDATE users SET last_login = ? WHERE id = ?').bind(now(), user.id).run(); await clearFails(env, user, ip); await track(env, user.id, req);
  await log(env, user.id, 'login');
  return json({ token: await newSession(env, user.id, !!b.keep), me: await loadMe(env, user) });
}
async function recover(req, env) {
  const b = await readBody(req), user = await findUser(env, b.nick);
  if (!user) fail(401, '닉네임 또는 복구 코드가 맞지 않아요');
  const ip = await ipOf(req), locked = await lockedMsg(env, user, ip); if (locked) fail(429, locked);
  if (normCode(b.code).length !== 12 || !same(await sha256(normCode(b.code)), user.rec_hash)) { const r = await countFail(env, user, ip); fail(401, typeof r === 'string' ? r : `닉네임 또는 복구 코드가 맞지 않아요 (${r}/${LOCK_FAILS})`); }
  const pw = String(b.pw || '');
  if (!allOk(pwChecks(pw, user.nick))) fail(400, '새 비밀번호: 영문+숫자 8글자 이상, 닉네임·흔한 비밀번호 X');
  const salt = randB64(16), code = newCode();
  await env.DB.batch([
    env.DB.prepare('UPDATE users SET pw_hash = ?, pw_salt = ?, pw_iter = ?, rec_hash = ?, fail_count = 0, lock_until = 0 WHERE id = ?').bind(await pbkdf2(pw, salt, PBKDF2_ITER), salt, PBKDF2_ITER, await sha256(normCode(code)), user.id),
    env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(user.id),   // 다른 곳의 로그인은 모두 끊음
    env.DB.prepare('INSERT INTO activity (user_id, kind, at) VALUES (?, ?, ?)').bind(user.id, 'recover', now()),
  ]);
  return json({ ok: true, code });
}

// ───────── 로그인한 뒤 ─────────
// DB 한 줄 ↔ 캐릭터
function toChar(r) {
  const c = { face: r.face, body: r.body, eyes: r.eyes, hat: r.hat, hair: r.hair, hairC: r.hair_c, hatHair: r.hat_hair !== 0, suit: r.suit || '', wsk: jp(r.wsk, {}), intro: r.intro, title: r.title, x: r.x, y: r.y, lv: r.lv, exp: r.exp, gold: r.gold,
    str: r.s_str, dex: r.s_dex, int: r.s_int, luk: r.s_luk, points: r.points, hp: r.hp, hpAt: r.hp_at,
    equip: JSON.parse(r.equip), bag: JSON.parse(r.bag), hats: JSON.parse(r.hats), pots: JSON.parse(r.pots), potAt: r.pot_at,
    hunt: r.hunt ? JSON.parse(r.hunt) : null, bonusDay: r.bonus_day, jobAt: r.job_at, ver: r.ver,
    cls: CLASSES[r.cls] ? r.cls : 'sword', enh: jp(r.enh, {}), presets: jp(r.presets, null) || defaultPresets(), preset: r.preset || 0, gacha: { w: 0, a: 0, ...jp(r.gacha, {}) }, life: fixLife(jp(r.life, null)) };
  if ('weapon' in c.equip || 'acc' in c.equip) oldGear(c);
  if (!titleOf(c.title) || !c.life.titles.includes(c.title)) c.title = 'new';   // 예전 칭호 글자 → 새 칭호
  if (walkSolid(Math.floor(c.x / T), Math.floor(c.y / T))) { c.x = START.x; c.y = START.y; }   // 지도가 바뀌어서 막힌 곳에 있으면 광장으로
  return c;
}
const jp = (s, d) => { try { return s ? JSON.parse(s) : d; } catch { return d; } };
// 예전(상점) 장비: 산 값의 절반을 골드로 돌려주고, 새 기본 무기 3개(1단계 일반)를 끼워 줌
function oldGear(c) {
  const old = [...Object.values(c.equip), ...c.bag].filter(Boolean);
  c.gold += old.reduce((a, it) => a + Math.round((it.price || 0) * .5), 0);
  const wt = c.equip.weapon?.wt; c.cls = wt === 'bow' || wt === 'staff' ? wt : 'sword';
  for (const [k, it] of Object.entries(c.equip)) if (it?.enh) { const s = k === 'weapon' ? c.cls : k; if (SLOTS[s]) c.enh[s] = Math.max(c.enh[s] || 0, it.enh); }   // 예전 강화 단계는 같은 칸으로
  c.equip = newCharacter().equip; c.bag = [];
}
// 텃밭 칸은 심은 시각·다 자라는 시각만 (작물·무게·값은 수확할 때 공개, 규칙 1-(3))
const lifeOut = L0 => { const L = Array.isArray(L0?.cq) ? { ...L0, cq: L0.cq.map(({ seed, ...o }) => o) } : L0; const hide = P => P.map(p => (p ? { at: p.at, r: p.r } : null)); return L?.farm ? { ...L, farm: { ...L.farm, plots: hide(L.farm.plots) }, ...(Array.isArray(L.sfarm?.plots) && { sfarm: { ...L.sfarm, plots: hide(L.sfarm.plots) } }) } : L; };   /* 2026-12-07 햇살 밭도 작물 비밀 */   // 2026-11-25 제작 씨앗(seed)은 화면에 안 보냄
function meOut(user, c) {
  const h = c.hunt;
  return {
    id: user.id, rev: c.ver, nick: user.nick, nickAt: user.nick_at || 0, admin: !!user.is_admin, terms: user.terms === TERMS_VER ? 1 : 0, termsVer: TERMS_VER, gfx: c.gfx || {}, world: c._w ? { lv: c._w.lv, live: c._w.live } : null,
    char: { face: c.face, body: c.body, eyes: c.eyes, hat: c.hat, hair: c.hair, hairC: c.hairC, hatHair: c.hatHair, suit: c.suit, wsk: c.wsk, intro: c.intro, title: c.title, x: c.x, y: c.y, lv: c.lv, exp: c.exp, gold: c.gold,
      str: c.str, dex: c.dex, int: c.int, luk: c.luk, points: c.points, hp: c.hp, equip: c.equip, bag: c.bag, hats: c.hats, pots: c.pots, potAt: c.potAt,
      cls: c.cls, enh: c.enh, gacha: c.gacha, preset: c.preset, acc: c._acc || [], furn: c._furn || [], life: lifeOut(c.life), presets: c.presets.map((p, i) => (i === c.preset ? { ...p, s: [c.str, c.dex, c.int, c.luk] } : p)),
      hunt: h ? { f: h.f, start: h.start, t: Math.round(h.t), boss: h.boss, kills: h.kills, exp: h.exp, gold: h.gold, drops: h.drops, dk: h.dk || {}, m: h.m || {}, ...(h.ld && { ld: { at: h.ld.at, lv: h.ld.lv, bk: h.ld.bk || 0, ex: h.ld.ex || 0, m: h.ld.m || {} /* 2026-12-02 새로 고쳐도 이번 던전 전리품 수 */ } }) } : null,
      job: c.jobAt ? { at: c.jobAt, left: Math.max(0, Math.ceil((c.jobAt + JOB.sec * 1000 - Date.now()) / 1000)), pay: Math.round(JOB.pay(cafeLv(c)) * cafeMul(derive(c).fx)) } : null },
  };
}
async function loadMe(env, user) {
  const r = await env.DB.prepare('SELECT * FROM characters WHERE user_id = ?').bind(user.id).first(), c = toChar(r); await accLoad(env, c, user.id);
  return meOut(user, c);
}
// ───────── 마을 전체: 공동 건설 · 방송 · 마을 소식 ─────────
let WORLD = { at: 0, v: null }, NEWS = { at: 0, v: null };
async function liveNow(env) {   // 방송 상태는 kimchibok-live Worker에게 물어봄 (서비스 연결)
  try { if (!env.LIVE) return false; const r = await env.LIVE.fetch('https://live/live'); return !!(await r.json()).open; } catch { return false; }
}
async function world(env, fresh) {
  if (!fresh && WORLD.v && Date.now() - WORLD.at < 30e3) return WORLD.v;
  const [v, live] = await Promise.all([env.DB.prepare('SELECT * FROM village WHERE id = 1').first(), liveNow(env)]);
  WORLD = { at: Date.now(), v: { lv: v?.lv || 0, wood: v?.wood || 0, stone: v?.stone || 0, gold: v?.gold || 0, fund: Math.floor(v?.fund || 0), live: live || (v?.live_until || 0) > Date.now(), liveUntil: v?.live_until || 0 } };
  return WORLD.v;
}
// 2026-11-27 공동 건설 기여도 순위: cur = 지금 공사 · all = 역대 누적. 순위표(100명)는 30초 기억, 내 줄은 그때그때 (공사 창을 열 때 · 기부한 뒤에만 부름)
const VRANK = new Map();
const VSC = `(SUM(g.wood) * ${VILLAGE_SCORE.wood} + SUM(g.stone) * ${VILLAGE_SCORE.stone} + (SUM(g.gold) - SUM(g.gold2)) * ${VILLAGE_SCORE.goldOld} + SUM(g.gold2) * ${VILLAGE_SCORE.gold})`;
async function villageRank(env, user, k) {
  const W = await world(env), where = k === 'cur' ? 'WHERE g.lv = ' + (W.lv | 0) : '', key = k + ':' + W.lv;
  let L = VRANK.get(key); if (!L || Date.now() - L.at > 30e3) {
    const r = await env.DB.prepare(`SELECT g.user_id id, u.nick, ${VSC} sc FROM village_give2 g JOIN users u ON u.id = g.user_id ${where} GROUP BY g.user_id HAVING sc > 0 ORDER BY sc DESC, MAX(g.at), g.user_id LIMIT 100`).all();
    L = { at: Date.now(), list: r.results.map((x, i) => ({ r: i + 1, id: x.id, nick: x.nick, sc: Math.round(x.sc) })) }; VRANK.set(key, L); }
  let me = null; if (user) {
    const [mine, cur] = await env.DB.batch([env.DB.prepare(`SELECT SUM(wood) wood, SUM(stone) stone, SUM(gold) gold, ${VSC.replace(/g\./g, '')} sc FROM village_give2 WHERE user_id = ?`).bind(user.id), env.DB.prepare('SELECT wood, stone, gold, gold2 FROM village_give2 WHERE user_id = ? AND lv = ?').bind(user.id, W.lv)]);
    const a = mine.results[0] || {}, c = cur.results[0] || {}, my = k === 'cur' ? giveScore(c) : (a.sc || 0);
    let rank = L.list.find(x => x.id === user.id)?.r || 0; if (!rank && my > 0) { const q = await env.DB.prepare(`SELECT COUNT(*) n FROM (SELECT ${VSC} sc FROM village_give2 g ${where} GROUP BY g.user_id HAVING sc > ?)`).bind(my).first(); rank = (q?.n || 0) + 1; }
    me = { rank, sc: Math.round(my), cur: { wood: c.wood || 0, stone: c.stone || 0, gold: c.gold || 0, sc: Math.round(giveScore(c)) }, all: { wood: a.wood || 0, stone: a.stone || 0, gold: a.gold || 0, sc: Math.round(a.sc || 0) } }; }
  return { k, lv: W.lv, list: L.list, me, since: VRANK_SINCE, w: VILLAGE_SCORE };
}
const VRANK_SINCE = '2026-11-16';   // 기부 기록(activity)이 처음부터 남아 있어서 첫 공사부터 다 들어 있음
async function news(env) {
  if (NEWS.v && Date.now() - NEWS.at < 20e3) return NEWS.v;
  const [W, top, chron] = await Promise.all([world(env),
    env.DB.prepare('SELECT u.nick, g.score FROM village_give g JOIN users u ON u.id = g.user_id WHERE u.banned = 0 ORDER BY g.score DESC, g.at LIMIT 10').all(),
    env.DB.prepare('SELECT at, kind, text FROM chronicle ORDER BY id DESC LIMIT 200').all()]);
  NEWS = { at: Date.now(), v: { village: W, top: top.results.map(r => ({ nick: r.nick, score: Math.round(r.score) })), chron: raidGroup(chron.results).slice(0, 30) } };
  return NEWS.v;
}
// 2026-11-20 레이드 소식은 한 레이드(같은 보스 · 같은 30분)를 한 줄로: '○○님 외 N명이 레드 드래곤 레이드에 성공했어요!' (예전 '전용 스킨을 얻었어요' 줄도 같이 묶음)
function raidGroup(rows) {
  const out = [], grp = new Map();
  for (const r of rows) {
    const m = r.kind === 'raid' && /^(.+?)님이 (.+?) 레이드(?:에서|에) /.exec(r.text);
    if (!m) { out.push(r); continue; }
    const key = m[2] + ':' + Math.floor(r.at / 1800e3); let g = grp.get(key);
    if (!g) { g = { at: r.at, kind: 'raid', boss: m[2], who: [] }; grp.set(key, g); out.push(g); }
    if (!g.who.includes(m[1])) g.who.push(m[1]);
  }
  for (const g of grp.values()) { const n = g.who.length; g.text = `${g.who[n - 1]}님${n > 1 ? ` 외 ${n - 1}명` : ''}이 ${g.boss} 레이드에 성공했어요!`; delete g.who; delete g.boss; }
  return out;
}
// 소원 분수 잭팟 (2026-11-21): 모인 돈(pool)을 한 번에 0으로 바꾸며 그 값을 읽음 → × WISH.jpMul(2). 당첨자는 최근 5명만 남김
let FOUNT = { at: 0, v: null };
let D1_FULL = 0;   // 이 서버가 마지막으로 D1 무료 한도 초과를 본 때
async function fountain(env) {
  if (FOUNT.v && Date.now() - FOUNT.at < 4e3) return FOUNT.v;   // 2026-11-28 15초 → 4초 (잭팟 금액 실시간)
  const [f, w] = await Promise.all([env.DB.prepare('SELECT pool, since FROM fountain WHERE id = 1').first(), env.DB.prepare('SELECT nick, gold, at, wait, n, res, det FROM fountain_win ORDER BY id DESC LIMIT 5').all()]);
  const pool = f?.pool || 0; FOUNT = { at: Date.now(), v: { pool, prize: Math.round(pool * WISH.jpMul), since: f?.since || 0, wins: w.results, jail: await heistJailEnd(env) } };   // jail: 감옥이 끝나는 시각 (그때까지 잭팟 안 터짐)   // since = 지금 돈이 모이기 시작한 때
  return FOUNT.v;
}
// 2026-11-23 💰 잭팟 레이드 열기 (당첨자 = user). 이미 진행 중이면 null → 당첨금을 다 받음
// 레이드·빙고·잭팟 맵에서 다른 사람에게 보일 겉모습 (2026-11-23: 고른 세트 이펙트 aura · 뱃지 · 이름표 색도 같이 — 예전엔 빠져서 레이드에서 고른 이펙트 대신 예전 규칙으로 보였음)
const MD_MEM = {};   // NPC마다 { at, look }
const lookOf = c => devHide({ acc: c.life?.acc || null, lv: c.lv, title: c.title, badge: typeof c.life?.badge === 'string' ? c.life.badge : '', tagc: c.life?.tagc || '', aura: typeof c.life?.aura === 'string' ? c.life.aura : null, face: c.face, body: c.body, eyes: c.eyes, hat: c.hat, hair: c.hair, hairC: c.hairC, hatHair: c.hatHair, suit: c.suit, wsk: c.wsk, cls: c.cls, enh: c.enh, equip: c.equip, stf: !JOBS.strength?.dev && c.cls === 'staff' && jobOfCls(c, 'staff') === 'strength' ? 1 : 0, ysw: !JOBS.yeomra?.dev && c.cls === 'sword' && jobOfCls(c, 'sword') === 'yeomra' ? 1 : 0 });   /* 2026-12-14 스트랭스 지팡이 2배 */
async function jackOpen(env, user, c, pool, admin, look0) {
  if (!(pool > 0)) return null;
  const look = look0 || lookOf(c);   /* look0: 관리자가 다른 사람(최근 당첨자)을 당첨자로 열 때 그 사람 겉모습 */
  const j = await (await jackDO(env).fetch('https://jack/open', { method: 'POST', body: JSON.stringify({ uid: user.id, nick: user.nick, look, pool, admin: !!admin }) })).json().catch(() => ({}));
  if (!j.start) return null;
  await toRooms(env, { act: 'jack', start: j.start, n: user.nick, pool });
  return { start: j.start, pool };
}
async function jackpot(env, user, info) {   // info.defer: 도둑 사건 → 명단(fountain_win)은 사건이 끝날 때 heist.js가 결과와 같이 적음
  const t = now(), r = await env.DB.prepare('UPDATE fountain SET last = pool, pool = 0, prev = since, since = ?, cnt = 0 WHERE id = 1 RETURNING last, prev, cnt').bind(t).first();   // RETURNING의 cnt는 바꾸기 전 값   // SET 오른쪽은 바꾸기 전 값 → prev = 지난 잭팟 시각
  const g = Math.max(Math.round(WISH.cost * WISH.jpMul), Math.round((r?.last || 0) * WISH.jpMul)), wait = r?.prev ? t - r.prev : 0, n = (r?.cnt || 0) + 1;   // n = 몇 번째 소원에서 (당첨된 소원 포함, 2026-11-21 cnt 열로 셈)
  if (info?.defer) info.win = { at: t, wait, n };
  else await env.DB.batch([env.DB.prepare('INSERT INTO fountain_win (user_id, nick, gold, at, wait, n) VALUES (?, ?, ?, ?, ?, ?)').bind(user.id, user.nick, g, t, wait, n),
    env.DB.prepare('DELETE FROM fountain_win WHERE id NOT IN (SELECT id FROM fountain_win ORDER BY id DESC LIMIT 5)')]);
  FOUNT.at = 0; if (info) info.last = r?.last || 0; return g;
}
// ───── 💰 분수 도둑 사건 (2026-11-26) ─────
async function heistJailEnd(env) { try { const j = await (await heistDO(env).fetch('https://heist/state?uid=0')).json(); return j.jailOn ? j.jailEnd || 0 : 0; } catch { return 0; } }   // 2026-11-26 감옥이 열려 있으면 끝나는 시각
async function heistBusy(env) { try { const j = await (await heistDO(env).fetch('https://heist/state?uid=0')).json(); return !!j.active || !!j.jailOn; } catch { return false; } }   // 2026-11-26 감옥 중에도 (사용자: 감옥 5분 동안 잭팟 안 터짐)
async function heistOpen(env, user, c, amount, pool0, win) { const j = await (await heistDO(env).fetch('https://heist/open', { method: 'POST', body: JSON.stringify({ uid: user.id, nick: user.nick, look: lookOf(c), amount, pool0, win }) })).json().catch(() => ({})); return j.id ? { id: j.id, amount: j.amount, end: j.end } : null; }
// 감옥에 있는 동안 막는 것: 골드·경험치를 버는 능동 활동 (채팅 · 가방 · 꾸미기는 됨). 시간은 서버가 적어 둔 life.jail.until
const JAIL_NO = /^\/api\/(hunt\/start|fish\/(hand|reel)|gather|farm\/(plant|harvest)|job\/start|work\/|raid\/join|gdg\/|ldg\/sweep|jack\/join|bingo\/join|nrush\/join|rps\/join|maze\/join|mini\/open|jump\/join|wish|npc\/done|guild\/|gacha\/pull|skill\/pull|enhance|gear\/)/;
function jailCheck(c, p, at) { const j = c.life?.jail; if (j && j.until > at && JAIL_NO.test(p)) fail(400, `🚨 감옥에 있어요 (남은 형량 ${Math.ceil((j.until - at) / 1000)}초)`); }
async function heistApi(p, m, req, env, user) {
  const D = heistDO(env), post = (k, o) => D.fetch('https://heist/' + k, { method: 'POST', body: JSON.stringify({ ...o, uid: user.id }) });
  if (m === 'GET' && p === '/api/heist') return json(await (await D.fetch('https://heist/state?uid=' + user.id)).json());
  if (m !== 'POST') fail(404, '없는 주소예요');
  const b = (await readBody(req)) || {}, id = String(b.id || '').slice(0, 40); let res;
  if (p === '/api/heist/choose') res = await post('choose', { id, steal: !!b.steal });
  else if (p === '/api/heist/witness') { const row = await env.DB.prepare('SELECT * FROM characters WHERE user_id = ?').bind(user.id).first(); if (!row) fail(400, '캐릭터가 없어요'); const c = toChar(row); if (c.life?.jail?.until > now()) fail(400, '감옥에 있는 동안은 목격할 수 없어요'); res = await post('witness', { id, nick: user.nick, look: lookOf(c) }); }
  else if (p === '/api/heist/bribe') res = await post('bribe', { id });
  else if (p === '/api/heist/acc') res = await post('acc', { id, target: Number(b.target) });
  else if (p === '/api/heist/visit') res = await post('visit', { id, on: !!b.on });
  else if (p === '/api/heist/admjail') {   // 2026-11-26 사용자: 관리자 → 운영 '감옥 보내기' → 마을에서 대상 누르기 (보상 없음)
    if (!user.is_admin) fail(403, '관리자만 할 수 있어요');
    const tid = Number(b.target), row = await env.DB.prepare('SELECT c.*, u.nick AS unick FROM characters c JOIN users u ON u.id = c.user_id WHERE c.user_id = ?').bind(tid).first(); if (!row) fail(400, '그 사람을 찾지 못했어요');
    const c = toChar(row); res = await D.fetch('https://heist/admjail', { method: 'POST', body: JSON.stringify({ uid: tid, nick: row.unick, look: lookOf(c), by: user.nick }) });
  }
  else if (p === '/api/heist/devclose') { if (!user.is_admin && !/^(localhost|127\.0\.0\.1)$/.test(new URL(req.url).hostname)) fail(403, '관리자만 할 수 있어요'); res = await D.fetch('https://heist/close', { method: 'POST', body: '{}' }); }   // 2026-11-26 사건 모두 닫기
  else if (p === '/api/heist/devopen' && /^(localhost|127\.0\.0\.1)$/.test(new URL(req.url).hostname)) { const row = await env.DB.prepare('SELECT * FROM characters WHERE user_id = ?').bind(user.id).first(); return json(await heistOpen(env, user, toChar(row), Math.floor(+b.amount || 1e6), 0)); }   // 테스트 서버에서만: 잭팟 없이 사건 열기
  else fail(404, '없는 주소예요');
  const j = await res.json().catch(() => ({})); if (!res.ok) fail(400, j.error || '처리하지 못했어요'); return json(j);
}
// 2026-11-21 광장 전광판 슬라이드: 가장 최근에 전설 물고기·작물을 얻은 사람 1명씩 (settings 표 lg_fish · lg_crop). 테스트·zz 계정은 안 적음
const UQ_OWN = !UQ_ON ? {} : { 42: 'uq200', 31: 'uq700' };   // 👑 유일 칭호 주인: 민대21 = 사냥 200레벨 최초(life.lv200) · 민들래 = 생활 700레벨 최초(life.lx.t100)
let LEGEND = { at: 0, v: null };
async function legends(env) {
  if (LEGEND.v && Date.now() - LEGEND.at < 30e3) return LEGEND.v;
  const r = await env.DB.prepare("SELECT k, v FROM settings WHERE k IN ('lg_fish', 'lg_crop')").all(), v = { fish: null, crop: null };
  for (const x of r.results) { try { v[x.k === 'lg_fish' ? 'fish' : 'crop'] = JSON.parse(x.v); } catch {} }
  LEGEND = { at: Date.now(), v }; return v;
}
async function legendSet(env, user, k, d) {
  if (user.nick === '테스트' || /^zz/i.test(user.nick)) return;
  const v = { nick: user.nick, ...d, at: now() };
  await env.DB.prepare('INSERT OR REPLACE INTO settings (k, v) VALUES (?, ?)').bind(k === 'fish' ? 'lg_fish' : 'lg_crop', JSON.stringify(v)).run();
  if (LEGEND.v) LEGEND.v[k] = v; LEGEND.at = Date.now();
  await toRooms(env, { act: 'legend', k, v });   // 마을에 있는 사람들 전광판도 바로 바뀜
}
// 마을 연대기 (전설 물고기, 신화 장비, 공동 건설 완성 등 큰일만)
const chron = (env, kind, text) => env.DB.prepare('INSERT INTO chronicle (at, kind, text) VALUES (?, ?, ?)').bind(now(), kind, String(text).slice(0, 120)).run().then(() => { NEWS.at = 0; }).catch(() => {});

// 캐릭터를 읽고 → 사냥 정산 → 바꾸고 → 저장. 그 사이 다른 요청이 먼저 바꿨으면(ver가 다르면) 처음부터 다시
// 2026-11-26 사용자: 💰 분수 도둑 사건은 관리자가 켜야만 (settings 'heist_on' = {on}, 15초 기억). 꺼져 있으면 예전 잭팟
let HEIST_MEM = { at: 0, on: false };
async function heistOnGet(env, fresh) { if (fresh || Date.now() - HEIST_MEM.at > 15e3) { try { const r = await env.DB.prepare("SELECT v FROM settings WHERE k = 'heist_on'").first(); HEIST_MEM = { at: Date.now(), on: !!(r && JSON.parse(r.v).on) }; } catch { HEIST_MEM.at = Date.now(); } } return HEIST_MEM.on; }
// 2026-12-22 ❄️ 겨울 테마 (settings 'winter' = {on}, 15초 기억). 켜고 끄면 toRooms act 'winter' → 모든 화면이 새로 고침 없이 바로 바뀜
let WINTER_MEM = { at: 0, on: false };
async function winterGet(env, fresh) { if (fresh || Date.now() - WINTER_MEM.at > 15e3) { try { const r = await env.DB.prepare("SELECT v FROM settings WHERE k = 'winter'").first(); WINTER_MEM = { at: Date.now(), on: !!(r && JSON.parse(r.v).on) }; } catch { WINTER_MEM.at = Date.now(); } } return WINTER_MEM.on; }
// 2026-11-24 전직 할인 이벤트 (settings 'job_sale' = {on}, 15초 기억)
let JSALE_MEM = { at: 0, on: false };
async function jobSaleGet(env, fresh) {
  if (fresh || Date.now() - JSALE_MEM.at > 15e3) { try { const r = await env.DB.prepare("SELECT v FROM settings WHERE k = 'job_sale'").first(); JSALE_MEM = { at: Date.now(), on: !!(r && JSON.parse(r.v).on) }; } catch { JSALE_MEM.at = Date.now(); } }
  setJobSale(JSALE_MEM.on); return JSALE_MEM.on;
}
async function play(env, user, fn, pu, hk, timing, ctx) {   // hk: 사냥 중 화면에서 쓰러뜨린 몬스터 (settle에 넘김, 2026-11-24)   // pu: 사냥 중 화면에서 마신 물약 (settle에 넘김)
  const jobSale = jobSaleGet(env);
  for (let tries = 0; tries < 4; tries++) {
    const readStart = timing ? Date.now() : 0;
    if (timing) timing.retries = tries;
    const character = env.DB.prepare('SELECT * FROM characters WHERE user_id = ?').bind(user.id).first().then(async row => {
      const c = toChar(row);
      await accLoad(env, c, user.id);
      return c;
    });
    const [c, W] = await Promise.all([character, world(env), jobSale]);
    timingStage(timing, 'load', readStart);
    const at = now(), out = {}; c._adm = !!user.is_admin; c.gfx = worldFx(W, at); c._w = W;
    const lv0 = c.lv, g0 = c.gold, gc0 = Object.fromEntries([...GOLD_IN, ...GOLD_OUT].map(k => [k, +c.life?.cnt?.[k] || 0])); c._spent = 0; dailyState(c, at); npcState(c, at); guideInit(c); jobFix(c); ldLearn(c, at); gachaKeep(c); saStale(c, at); statDay(c, at);   // jobFix: 예전 처치 수를 무기별 처치 수로 한 번 옮김 (전직 조건)
    if (LIFE_ON && !c.life.lx?.cm) craftRetro(c, at);   // 2026-11-27 제작 레벨 소급 (한 번)
    if (LIFE_ON && !(c.life.lx?.m?.v >= 1)) { const fc = await env.DB.prepare('SELECT count FROM fishing WHERE user_id = ?').bind(user.id).first(); const P = lifeMigrate(c, fc ? fc.count : null, at); if (P) { c._lxMig = P; out.lxMig = { lv: P.lv, n: Object.fromEntries(Object.entries(P.src || {}).map(([k, v]) => [k, v?.[1] || 0])) }; } }   /* 2026-12-01 사용자: 업데이트 보상 창에 보여 줌 */   // 2026-11-25 예전 기록으로 생활 레벨 한 번 (Lv.50까지)   // jobFix: 예전 처치 수를 무기별 처치 수로 한 번 옮김 (전직 조건)
    if (guideQ(c)?.[0] === 'wish' && c.life.gq.wr !== c.life.gq.i) { c.life.wishAt = 0; c.life.gq.wr = c.life.gq.i; }   // 2026-11-20 가이드가 분수 단계가 되면 소원 쿨타임 한 번 없앰
    if (hk?.id && c.hunt && hk.start !== c.hunt.start) fail(409, '현재 사냥 기록과 맞지 않아요');
    if (!c.hunt) {   // 마을: 체력이 1초에 2%씩 참
      const max = derive(c).maxHp;
      c.hp = Math.min(max, Math.round(c.hp + Math.max(0, (at - (c.hpAt || at)) / 1000) * max * HUNT.townRegen)); c.hpAt = at;
    } else { let sv = !c.hunt.ld && svLive(c, at); if (hk) { if (c.life.sv) { delete c.life.sv; sv = false; } c.life.hkDev = [hk.dev || '', at]; } else if (sv && c.life.hkDev && at - c.life.hkDev[1] < 120e3 && c.life.hkDev[0] !== (c.life.sv.dev || '')) { delete c.life.sv; sv = false; }   /* 2026-12-14 VIP 제보: 집 PC가 화면 보호기 신호를 계속 보내는 동안 휴대폰으로 이어받아 사냥하면 서버가 화면 처치를 버리고 예전 속도로만 계산했음 → 화면이 보고하면(그 화면에서 사냥 중) 보호기 신호는 끝 */   /* 2026-12-04 전리품 던전은 화면 보호기로 안 침 (보호기 신호가 남아 있어도 화면 처치 인정) */ out.hunt = settle(c, at, sv ? SAVER.gap : undefined, pu, sv ? null : hk); if (out.hunt?.cheat) { c._cheat = out.hunt.cheat; delete out.hunt.cheat; } }   // 2026-11-25 보안: 불가능한 처치 수 → 아래에서 의심 기록   // 화면 보호기 신호가 오는 동안은 100% 구간이 더 김
    // 2026-11-18 마을에서 화면을 닫아도 자리 비움: 마지막 접속 신호(life.seen) 뒤 5분 넘게 비었으면 효율 50%(경험치 10%)로 마을 일 + 사냥 반반 (최대 4시간)
    if (!c.hunt && !out.hunt && !(c.life.jail?.until > (c.life.seen || 0))) { const gap = c.life.seen ? (at - c.life.seen) / 1000 : 0;   /* 2026-11-26 감옥에 있던 동안은 자리 비움 보상 없음 */
      if (gap >= AWAY_MIN) { const w = offlineAway(c, gap - HUNT.onlineGap); if (w) out.away = { ...w, gap: Math.round(gap) }; } }   // 2026-11-25 사용자: 최근 사냥 속도 50%(버프 뺌) · 최대 8시간, 생활 보상 없음
    if (c.life.pet) { petFix(c.life.pet); petTick(c.life.pet, at); }   // 2026-12-11 펫 포만감: 요청마다 줄임 (요청 사이가 10분 넘으면 그 뒤는 끈 것으로 봄)
    c.life.seen = at;
    if (c.life.fish?.pack > 0) { const g = c.life.fish.pack * 9; c.gold += g; out.refund = g; c._noEarn = 1; cntAdd(c, 'convG', g); c.life.fish.pack = 0; }   // 2026-11-18 자동 낚시 삭제: 남은 자동 미끼 1개 = 9골드
    if (c.life.auto?.on) { const g = autoSettle(c, at); if (g) { out.auto = g; cntAdd(c, 'offG', g.gold || 0); } c.life.auto.on = 0; }   // 예전 자동 생활(시간으로 계산): 2026-11-17 마지막 정산 후 끔. 새 자동 생활은 화면이 직접 함
    { const g = foodLots(c, at); if (g) out.foodGone = g; if (c.life?.fauto != null) delete c.life.fauto; }   /* 2026-12-01 사용자: 같은 요리 자동으로 다시 먹기 없앰 */   // 2026-11-26 섭취 기한이 지난 음식은 없어짐
    if (c.life.alba) { const af = albaSettle(c, at); if (af > 0) spend(c, Math.min(af, Math.max(0, Math.floor(c.gold))), 'craftG'); }   // 2026-12-05 🧑‍🔧 알바가 만든 만큼 재료 · 골드 씀
    const res = (await fn(c, at, out)) || {};
    foodLots(c, at);   // 이번 요청에서 먹거나 판 만큼 묶음도 맞춤
    if (!c.life.wornBack) { c.life.wornBack = 1; res.tx = [...(res.tx || []), env.DB.prepare("UPDATE mk_items SET state = 'bag' WHERE owner = ? AND state = 'worn'").bind(user.id)]; }   // 2026-12-09 사용자: 기간이 끝난 장신구는 이제 안 없어짐 (옵션만 꺼짐) → 예전에 낡아 없어진 것도 가방으로 한 번 돌려줌   // 2026-11-26 사용 기간이 끝난 장신구 = 낡아서 없어짐 (10분에 한 번 · 장착 중이 끝났으면 바로)
    { const hr = houseReset(c, at); if (hr) { out.houseReset = hr; c._noEarn = 1; res.tx = [...(res.tx || []), env.DB.prepare('UPDATE houses SET lv = 0 WHERE user_id = ?').bind(user.id)]; houseRoomReset(user.id); } }   // 2026-12-01 사용자: 본 서버 반영 때 집 단계 1단계로 (재화 환불 · 자리 그대로, 한 번)
    { const rf = await furnRefit(c, env, user); if (rf.length) { res.tx = [...(res.tx || []), ...rf.flatMap(q => [q, env.DB.prepare('INSERT INTO mk_g_item (x) SELECT 1 WHERE changes() = 0')])]; out.furnOut = rf.length; houseRoomReset(user.id); } }   /* 2026-11-25 가구 크기가 바뀌어(침대 1×2 · 테이블 2×1) 예전 배치가 안 맞으면 그 가구만 보관함으로 (지우지 않음, 같은 batch) */
    { const q = UQ_OWN[user.id]; if (q && !c.life.cnt?.[q]) (c.life.cnt ||= {})[q] = 1; }   // 👑 2026-12-28 유일 칭호 (최초의 패왕 · 전설의 명장)
    if (xmDayOn(at) && !c.life.cnt?.xmDay) (c.life.cnt ||= {}).xmDay = 1;   // 🎄 25일 당일 접속 → 특별 칭호 xmday
    if (xmasOn(at) && c.life.xmG?.id !== XMAS.id) {   // 🎄 크리스마스 접속 선물 (기간 안에 한 번)
      const G = XMAS.gift, L = c.life, t = L.mzt = { ...(L.mzt || {}) }; L.xmG = { id: XMAS.id, at };
      { const P = L.pet || (L.petG ||= {}); P.st = (P.st | 0) + G.st; const M = L.mat ||= {}; M.pet_gt = (M.pet_gt | 0) + G.gt; }   // 뽑기권은 재료 가방(pet_gt)에 → 경매장 · 길드 거래
      for (const k of ['lgfish', 'lgcrop']) t[k] = (t[k] || 0) + G[k]; L.bgc = (L.bgc | 0) + G.coin; c._xmG = 1;
    }
    if (!c.life.rsGift) { c.life.rsGift = 1; const s = c.life.rsc = { ...(c.life.rsc || {}) }; for (const k of [1, 2, 3]) s[k] = (s[k] || 0) + 1; out.rsGift = 1; }   // 2026-11-24 사용자: 업데이트 기념 옵션 변경권 3종 1장씩 (한 번)
    { const ml = m2Loot(c); if (ml) out.m2Loot = ml; }   // 2026-12-01 사용자: 만렙 전리품 소급 25% (한 번)
    { const rp = repriceLife(c); if (rp) out.reprice = rp; }   // 2026-11-29 생활 수입 개편: 가진 물고기 · 작물 새 값으로 (한 번)
    if (!c.life.shardBack) { c.life.shardBack = 1; const n = Math.round(shardBackOf(c.gacha) * SHARD_BACK); if (n > 0) { c.life.shard = (c.life.shard || 0) + n; out.shardBack = n; } }   // 2026-11-24 사용자: 지금까지 뽑은 몫의 20%를 파편으로 한 번
    if (c.life.coins?.fish > 0) { const g = c.life.coins.fish * FISH_COIN_GOLD; c.gold += g; c.life.coins.fish = 0; cntAdd(c, 'convG', g); out.fishCoin = (out.fishCoin || 0) + g; }
    if (c.life.coins?.farm > 0) { const g = c.life.coins.farm * FARM_COIN_GOLD; c.gold += g; c.life.coins.farm = 0; cntAdd(c, 'convG', g); out.farmCoin = (out.farmCoin || 0) + g; c._noEarn = 1; }   // 2026-11-20 텃밭 코인도 1개 = 100골드   // 2026-11-20 낚시 코인은 쓸 곳이 없어져서 1개 = 100골드로 바꿈
    if (c.life.auto?.on && (c.hunt || c.jobAt)) c.life.auto.on = 0;   // 사냥·알바를 시작하면 자동 생활은 꺼짐
    const dg0 = c.gold, dq = checkDaily(c, at); if (c.gold > dg0) cntAdd(c, 'dailyG', c.gold - dg0); if (dq.length) out.daily = dq;   // 매일 의뢰 · 도장
    const got = checkTitles(c); if (got.length) out.newTitles = got;   // 새로 깬 칭호
    if (hk?.fp && c.hunt) await perfAcc(env, user, c, hk);   // 2026-12-14 순위권 10명 기기 속도 기록
    if (c.lv >= LV_CAP && !c.life.lv200) c.life.lv200 = lv0 < LV_CAP ? at : 0;   // 2026-11-29 최고 레벨 도달 시각 (레벨 랭킹: 먼저 도달한 사람이 위). 예전에 도달한 사람은 0 → 관리자가 채움
    { const e = c.gold - g0 + c._spent; if (e > 0 && !c._noEarn) c.life.earn = (c.life.earn || 0) + Math.round(e); }   // 번 돈 (랭킹): 이번에 늘어난 골드 + 쓴 골드
    { const C1 = c.life.cnt || {}, sum = (K, S) => K.reduce((a, k) => a + ((+C1[k] || 0) - (+S[k] || 0)), 0), r = Math.round((c.gold - g0) - (sum(GOLD_IN, gc0) - sum(GOLD_OUT, gc0)));   // 2026-11-30 지시서 32: 골드 회계 확인 (0이 정상)
      if (r) { cntAdd(c, 'goldUnk', r); cntAdd(c, 'goldUnkN'); out._gunk = r; console.warn('goldUnk', r, JSON.stringify(Object.fromEntries([...GOLD_IN, ...GOLD_OUT].map(k => [k, (+C1[k] || 0) - (+gc0[k] || 0)]).filter(x => x[1])))); } }
    rankTick(c, at);   // 2026-12-26 랭킹 같은 값이면 먼저 도달한 순서
    const upd = env.DB.prepare(`UPDATE characters SET title = ?, x = ?, y = ?, lv = ?, exp = ?, gold = ?, s_str = ?, s_dex = ?, s_int = ?, s_luk = ?, points = ?, hp = ?, hp_at = ?,
        equip = ?, bag = ?, hats = ?, hat = ?, eyes = ?, pots = ?, pot_at = ?, hunt = ?, bonus_day = ?, job_at = ?, cls = ?, enh = ?, presets = ?, preset = ?, gacha = ?, life = ?, ver = ver + 1, updated_at = ? WHERE user_id = ? AND ver = ?`)
      .bind(c.title, c.x, c.y, c.lv, c.exp, c.gold, c.str, c.dex, c.int, c.luk, c.points, c.hp, c.hpAt, JSON.stringify(c.equip), JSON.stringify(c.bag), JSON.stringify(c.hats), c.hat, c.eyes,
        JSON.stringify(c.pots), c.potAt, c.hunt ? JSON.stringify(c.hunt) : '', c.bonusDay, c.jobAt || 0, c.cls, JSON.stringify(c.enh), JSON.stringify(c.presets), c.preset, JSON.stringify(c.gacha), JSON.stringify(c.life), at, user.id, c.ver);
    // 2026-11-25 경매장: 거래 문장(res.tx)은 캐릭터 저장 + 가드와 한 batch → 어느 하나라도 0줄 · 오류면 모두 되돌림 (D1 사전 시험으로 확인한 방식)
    const saveStart = timing ? Date.now() : 0;
    let w;
    if (res.tx?.length) {
      try { w = (await env.DB.batch([upd, env.DB.prepare('INSERT INTO mk_g_char (x) SELECT 1 WHERE changes() = 0'), ...res.tx]))[0]; }
      catch (e) {
        timingStage(timing, 'save', saveStart);
        const em = String(e?.message || e);
        if (/mk_g_char|ty_guard/.test(em)) continue;   // 캐릭터가 그 사이 바뀜 → 다시 읽고 다시 (거래 문장도 다시 만듦)
        const g = Object.keys(MK_GUARD_MSG).find(k => em.includes(k));
        if (res.rid && (g || /mk_req/.test(em))) {
          // A replay can hit the listing or mail guard before reaching the request insert.
          const prior = await env.DB.prepare('SELECT res FROM mk_req WHERE rid = ? AND uid = ?').bind(res.rid, user.id).first();
          if (prior) {
            const saved = await env.DB.prepare('SELECT * FROM characters WHERE user_id = ?').bind(user.id).first();
            return json({ ...JSON.parse(prior.res), dup: 1, me: meOut(user, toChar(saved)) });
          }
        }
        if (g) fail(409, MK_GUARD_MSG[g]);
        if (em.includes('guild_guard')) fail(409, '다른 모험가가 의뢰를 먼저 처리했어요. 의뢰판을 갱신해 주세요');
        throw e;
      }
      if (res.listed || res.bought || res.cancelled) mkBrowseReset();
      delete res.tx;
    } else w = await upd.run();
    timingStage(timing, 'save', saveStart);
    if (w.meta.changes) {
      c.ver++;
      const postStart = timing ? Date.now() : 0;
      if (res.log) await log(env, user.id, res.log[0], res.log[1] || '');
      if (c._xmG) await log(env, user.id, 'xmas-gift', '');
      if (c._lxMig) await log(env, user.id, 'life-mig', JSON.stringify({ src: c._lxMig.src, xp: c._lxMig.xp, cut: c._lxMig.cut, lv: c.lv }));   // 생활 레벨 소급 감사 기록
      if (res.after) await res.after();   // 캐릭터 저장이 끝난 뒤 할 일 (낚시 기록 등)
      if (c._perf) { const P = c._perf; await env.DB.prepare('INSERT INTO perf_log (user_id, at, sec, frames, slow, kills, field, phone, lv) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(user.id, Date.now(), +P.s.toFixed(1), Math.round(P.f), +P.sl.toFixed(1), P.k, P.fi, P.ph ? 1 : 0, c.lv).run().catch(() => {}); }
      if (c._fund > 0 && user.nick !== TEST_NICK && !user.nick.startsWith('zz')) { await env.DB.prepare('UPDATE village SET fund = fund + ? WHERE id = 1').bind(c._fund).run().catch(() => {}); WORLD.at = NEWS.at = 0; }   // 마을 금고 (테스트 계정은 안 셈)
      if (c._cheat) { const x = c._cheat; await env.DB.prepare(`INSERT INTO flags (user_id, k, why, score, at) VALUES (?, 'hunt-kill', ?, 1, ?) ON CONFLICT(user_id, k) DO UPDATE SET why = excluded.why, score = flags.score + 1, at = excluded.at`)
        .bind(user.id, `불가능한 사냥 처치 수: 요청 ${x.req.toLocaleString()}마리 · 허용 ${x.allow.toLocaleString()}마리 (${x.sec}초, ${x.f}) — 넘친 몫은 안 줌`.slice(0, 300), Date.now()).run().catch(() => {}); await acEv(env, user.id, 'killcap', 3, `${x.sec}초에 ${x.req.toLocaleString()}마리 보고 · 허용 ${x.allow.toLocaleString()} · ${x.f}`); }   // 2026-11-25 보안: 이상할 때만 기록 (score = 발생 횟수)
      if (res.chron) await chron(env, res.chron[0], `${user.nick}님이 ${res.chron[1]}`);
      { const nw = [...(res.lsk || []), ...(out.lsk || []), ...(out.hunt?.lsk || [])].filter(x => x?.new && x.how === 'drop');
        if (nw.length && !res.lsk?.some(x => x.new)) {
          const [, t] = lskChron(user, nw);
          await chron(env, 'lskin', user.nick + '님이 ' + t).catch(() => {});
        } }
      if (res.legend) await legendSet(env, user, res.legend[0], res.legend[1]);
      if (lv0 < LV_CAP && c.lv >= LV_CAP) { await chron(env, 'lv', `${user.nick}님이 ${LV_CAP}레벨이 되었어요!`); if (!/^zz/.test(user.nick || '')) await toRooms(env, { act: 'brag', text: `👑 ${user.nick}님이 최고 레벨 Lv.${LV_CAP}을 달성했습니다! 모두 축하해 주세요!` }).catch(() => {}); }   // 2026-11-28 사용자: 200레벨 축하 (마을 채팅 빨간 알림)
      if (res.brag && !/^zz/i.test(user.nick || '')) { const [text, ms] = res.brag, go = new Promise(r => setTimeout(r, ms)).then(() => toRooms(env, { act: 'brag', text })).catch(() => {}); ctx?.waitUntil ? ctx.waitUntil(go) : void go; }   // 뽑기 자랑: 룰렛이 멈춘 뒤에
      delete res.brag; delete res.log; delete res.after; delete res.chron; delete res.legend;
      const leaders = await tops(env);
      timingStage(timing, 'post', postStart);
      return json({ me: meOut(user, c), ...out, ...res, tops: leaders, jsale: jobSaleOn() ? 1 : 0 });
    }
  }
  fail(409, '동시에 여러 요청이 왔어요. 잠시 뒤에 다시 해 주세요');
}
// 매일 첫 접속 보너스 (레벨 × 20), 한국 날짜 기준
function dailyBonus(c, at) {
  const day = new Date(at + 9 * 3600e3).toISOString().slice(0, 10);
  if (c.bonusDay === day) return;
  c.bonusDay = day; const g = c.lv * 20; c.gold += g; cntAdd(c, 'days'); cntAdd(c, 'loginG', g);
  return { bonus: g };
}
// 2026-12-14 사용자: 처치 수 차이가 기기 때문인지 확인 — 레벨 순위 10명만, 사냥 화면을 켠 동안 화면이 그린 장면 수 · 느린 시간 · 처치 수를 모아 5분마다 perf_log 한 줄 (30일 보관)
//   화면은 사냥 보고(hk)에 fp = [장면 수, 초, 1초 20장면 아래였던 초, 휴대폰 1/0]을 붙여 보냄. 그 밖의 사람은 모으지 않음
const PERF = { top: 10, sec: 300, keep: 30 };
async function perfTop(env) {
  try { if (!RANK_MEM.lv || now() - RANK_MEM.lv.at > 600e3) await rankList(env, { id: 0 }, 'lv'); } catch { return []; }
  return (RANK_MEM.lv?.all || []).slice(0, PERF.top).map(x => x.id);
}
async function perfAcc(env, user, c, hk) {
  if (!(await perfTop(env)).includes(user.id)) { delete c.life.pfa; return; }
  const [f, s, sl, ph] = hk.fp, sec = Math.max(0, Math.min(900, s)); if (!(sec > 0)) return;
  const A = c.life.pfa ||= { f: 0, s: 0, sl: 0, k: 0, ph: 0 }, k = Object.values(hk.k || {}).reduce((a, n) => a + Math.max(0, Math.min(5000, +n || 0)), 0);
  A.f += Math.max(0, Math.min(sec * 300, f)); A.s += sec; A.sl += Math.max(0, Math.min(sec, sl)); A.k += k; A.ph = ph ? 1 : 0;
  if (A.s >= PERF.sec) { c._perf = { ...A, fi: c.hunt.f }; delete c.life.pfa; }
}
const fundAdd = (c, n) => { if (n) c._fund = Math.max(0, (c._fund || 0) + n * HALL_FUND.rate); };   // 2026-11-23 마을 금고: 골드를 쓰는 모든 곳의 1% (spend가 자동으로, 공동 건설 기부는 빼고)
const skinPre = c => { const P = c.life.skp && typeof c.life.skp === 'object' ? c.life.skp : (c.life.skp = { n: 0, s: [] }); if (!Array.isArray(P.s)) P.s = []; P.n = SKIN_PRESET.free ? SKIN_PRESET.max : Math.max(0, Math.min(SKIN_PRESET.max, P.n | 0)); return P; };   /* 2026-12-06 무료 5칸 */   // 2026-11-23 스킨 프리셋
const spend = (c, n, k) => { if (!Number.isFinite(n) || n < 0) fail(400, '잘못된 요청이에요'); if (c.gold < n) fail(400, '골드가 부족해요'); c.gold -= n; c._spent = (c._spent || 0) + n; fundAdd(c, n); if (k) cntAdd(c, k, n); };   // k: 어디에 쓴 골드인지 기록 (2026-11-23)
// ───────── 📊 세부 기록 (2026-11-23 사용자: 나중에 '○○왕'·랭킹에 쓰려고 지금부터 셈. 모두 life.cnt 안 숫자라 저장 요청은 늘지 않음) ─────────
// 쓴 골드: gachaG 장비 뽑기 · skgG 스킬 뽑기(돌려받은 것 뺌) · enhG 강화 · wishG 분수 · potG 음료 · skinG 스킨샵
// 강화: enhTry·enhOk(예전부터) + enhFail 실패 · enhFsMax 가장 긴 연속 실패 (지금 연속은 life.enhFs) / 처음 +20 = settings 'first_enh20'
// 레이드: raidDmg 넣은 피해 합 · raidMvp 그 판 피해 1위(2명 이상) / 사냥: huntSec 화면을 켜 둔 사냥 시간(초) · huntG 사냥 골드
// 수입: fishG 물고기 판 골드 · cropG 작물 판 골드 · cafeG 알바비+팁 / 생활: days 들어온 날 수(한국 날짜) · wishJp는 예전 jackpot
// 화면이 모아 보내는 것 (요청에 st로 같이, 서버가 한 번에 받는 양을 막음): walk 걸은 칸 · jump 점프 · chat 채팅 · emote 이모트 · dance 춤
// life.st0 = 이 사람 기록을 처음 세기 시작한 시각 (본 서버 배포 날짜는 CLAUDE.md '세부 기록' 참고)
const ST_CAP = { walk: 4000, jump: 800, chat: 300, emote: 300, dance: 200, tp: 3600, tm: 3600 };   // 2026-12-08 사용자: tp · tm = PC · 휴대폰으로 게임 화면을 켜 둔 초 (기기 비율 보기)
function statIn(c, st) {
  if (!c.life) return; c.life.st0 ||= now();
  if (!st || typeof st !== 'object') return;
  for (const k of Object.keys(ST_CAP)) { const v = Math.floor(Number(st[k])); if (v > 0) cntAdd(c, k, Math.min(v, ST_CAP[k])); }
}
function statDay(c, at) { if (!c.life) return; c.life.st0 ||= at; const d = kDay(at); if (c.life.sday !== d) { c.life.sday = d; cntAdd(c, 'days'); } }
const own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);   // "__proto__" 같은 이름으로 속이는 것 막기
const findBag = (c, id) => { const i = c.bag.findIndex(it => it.id === String(id)); if (i < 0) fail(400, '이미 고른 장비예요'); return i; };
// 황금 던전 티켓: 날짜가 바뀌면 다시 3장. 다 썼으면 거절
const ldgTicket = (c, at, need = true) => { const g = c.life.ldg = { ...(c.life.ldg || {}) }, t = gdgTix(g, at); g.n = t.n; g.day = t.day; if (need && g.n < 1) fail(400, `전리품 던전 티켓이 없어요. 내일 0시(한국 시간)에 ${GOLD_DG.tickets}장이 생겨요`); return g; };   // 2026-12-02 전리품 던전 티켓 (황금 던전과 같은 규칙)
const gdgTicket = (c, at, need = true) => { const g = c.life.gdg = { ...(c.life.gdg || {}) }, t = gdgTix(g, at); g.n = t.n; g.day = t.day; delete g.used; if (need && g.n < 1) fail(400, `티켓이 없어요. 내일 0시(한국 시간)에 ${GOLD_DG.tickets}장이 생겨요`); return g; };
// ───── ♨️ 사우나 (2026-11-28 사용자) ─────
// life.sau = { sec 머문 초, exp 얻은 경험치, got 30분 채움, last 마지막으로 센 시각 } · life.sauB = 사우나 효과 끝나는 시각
const saTick = (c, at) => { const s = c.life.sau; if (!s) return 0; const add = Math.max(0, Math.min(SAUNA.tickMax, (at - s.last) / 1000)); s.last = at; s.sec += add;
  const e = progressRewardXp(c, 'sauna', add / (60 * SAUNA.expDiv)); if (e > 0) { const x = giveExp(c, e); if (x.gold) s.gold = (s.gold || 0) + x.gold; else s.exp += e; }   /* 2026-11-28 최고 레벨이면 골드 */ if (!s.got && s.sec >= SAUNA.buffSec) s.got = 1; return e; };
const saBuff = (c, from) => { c.life.sauB = Math.max(c.life.sauB || 0, from + SAUNA.buffMin * 60e3); cntAdd(c, 'saunaBuff'); };   // 겹치지 않음: 더 늦게 끝나는 쪽 하나만
const saStale = (c, at) => { const s = c.life.sau; if (s && at - s.last > SAUNA.gap * 1000) { if (s.got) saBuff(c, s.last); delete c.life.sau; } };
const towerSt = (c, at) => { const st = towerFix(c.life.tower, at); if (c.life.tower?.cur && c.life.tower.s === st.s) st.cur = c.life.tower.cur; return st; };   // 2026-12-13 시즌이 바뀌면 처음부터
function towerGate(c) { if (TOWER.admin && !c._adm) fail(403, '무한의 탑은 준비 중이에요'); if (c.lv < TOWER.minLv) fail(400, `Lv.${TOWER.minLv}부터 도전할 수 있어요`); }
const townOnly = c => { if (c.hunt) fail(400, '사냥 중에는 할 수 없어요. 마을로 돌아온 뒤에 해 주세요'); };
const petGate = c => { if (!petOk(c, c._adm)) fail(403, PET.dev && !c._adm ? '펫샵은 아직 준비 중이에요' : `펫샵은 Lv.${PET.lv} 또는 생활 레벨 합 ${PET.life}부터 쓸 수 있어요`); const p = petLooksFix(c.life.pet ||= petNew()); petGiftMerge(c); for (const k of ['has']) if (!Array.isArray(p[k])) p[k] = []; petFix(p); p.bf ||= {}; return p; };
const petWear = (p, id, at) => { if (p.cur !== id) { petTick(p, at); p.cur = id; if (!p.abAt) p.abAt = at; } };   // 2026-12-16 건의 #86: 소환 해제 → 다시 소환하면 주기가 처음(켜짐)부터라 쉬는 시간 없이 버프가 계속됐음 → 주기 기준 시각은 처음 한 번만 (끄고 켜도 시계는 그대로 흐름)
// 2026-12-04 사용자: 텃밭은 근처에서만 (사냥 중 · 다른 맵 · 멀리서 안 됨). 화면이 보낸 내 위치(px)로 확인 — 텃밭 가운데 (56, 48)칸 또는 창고 문 근처
// 2026-12-07 🌾 따듯한 햇살이 비추는 밭 (개인 구역, b.area = 'sunfarm'): 밭 16칸이 따로 (life.sfarm.plots), 가방 · 판매 설정 · 랭킹은 텃밭과 같이
const sunFarm = (c, b, at) => {
  if (!b.area) return null;
  const A = GATHER_AREAS.find(a => a.id === b.area && a.kind === 'farm'); if (!A) fail(400, '없는 구역이에요');
  if (c.hunt) fail(400, '사냥 중에는 밭을 돌볼 수 없어요');
  if (!gatherAreaTime(c, at, 'tick', A.id, b.lease).active) fail(403, '채집 맵 이용 시간이 끝났거나 입장 정보가 만료됐어요');
  const S = c.life.sfarm && Array.isArray(c.life.sfarm.plots) ? c.life.sfarm : (c.life.sfarm = { plots: [] });
  while (S.plots.length < SUN_PLOTS.length) S.plots.push(null); S.plots.length = SUN_PLOTS.length;
  return { A, plots: S.plots };
};
const farmHere = (c, b) => { if (c.hunt) fail(400, '사냥 중에는 텃밭을 돌볼 수 없어요'); const x = Number(b.x), y = Number(b.y); if (!Number.isFinite(x) || !Number.isFinite(y) || Math.hypot(x - 56 * T, y - 48 * T) > 12 * T) fail(400, '텃밭 근처에서만 심고 거둘 수 있어요'); };
const notWorking = c => { if (c.jobAt) fail(400, '카페 알바 중이에요. 알바를 끝내거나 그만둔 뒤에 해 주세요'); };
// 2026-11-30 지시서 32 (P0): 화면 보호기가 생활을 대신 하는 동안(서버가 시간으로 정산)에는 손으로 하는 생활 요청을 받지 않음 → 같은 시간에 두 번 받지 않게. 화면을 깨우면 보호기가 먼저 끝남 (on:0)
const notSaverLife = (c, at, b) => { if (b?._dev) c.life.lfDev = [b._dev, at];   /* 2026-12-14 마지막으로 직접(화면으로) 생활한 기기 */
  if (!(svLive(c, at) && c.life.sv.k === 'life')) return;
  if (b?._dev && c.life.sv.dev && b._dev !== c.life.sv.dev) { delete c.life.sv; return; }   /* 2026-12-14 다른 기기에서 이어서 하면 예전 기기의 보호기 신호는 끝 (예전엔 남은 5분 동안 새 기기의 생활이 409로 막힘) */
  if (b && !b._sv) { delete c.life.sv; return; }   /* 2026-12-14 화면 보호기 생활도 실제 자동 생활 그대로 (화면이 요청을 보냄) → 사람이 직접 하는 요청이 오면 예전 방식 보호기 신호는 끝 */
};

// 2단계 기능들: (캐릭터, 보낸 내용, 지금 시각, 사냥 정산 결과) → 캐릭터를 바꾸고, 화면에 알려 줄 것을 돌려줌
const svLive = (c, at) => !!c.life?.sv && at - c.life.sv.last <= (SAVER.gap + 10) * 1000;   // 2026-11-20 화면 보호기 신호가 아직 오는 중
const AWAY_MIN = 300;   // 화면이 켜져 있으면 2분마다 /api/seen 신호가 옴
// '왕' 세트 보상 받기: 아직 없는 첫 부위를 찾아 (순서 + 1) × every 만큼 셌으면 hats에 넣음
function kingClaim(c, kind, b) {
  const K = KINGS[kind]; if (!kingNext(K, c.hats)) fail(400, `${K.n} 보상을 모두 받았어요`);
  const ready = kingReady(K, c.hats, c.life.cnt || {}), next = typeof b?.k === 'string' && ready.includes(b.k) ? b.k : ready[0];
  if (!next) { const k = typeof b?.k === 'string' && K.keys.includes(b.k) ? b.k : kingNext(K, c.hats), g = kingGoal(K, k, c.life.cnt || {}); fail(400, `아직이에요: ${g.t} (지금 ${g.now}${g.u})`); }
  c.hats.push(next);
  return { fk: next, log: [kind + '-king', next], chron: !kingNext(K, c.hats) ? [kind, `${K.n} 세트를 모두 모았어요!`] : null };
}
// 2026-11-22 화면 보호기 + '카페 알바만' 자동: 끝난 1분 알바를 손으로 할 때와 똑같이 정산하고(알바비·팁·손님·알바 경험치·알바 횟수),
// 카페 문 앞까지 걸어가는 5초 뒤 다음 알바를 시작함. 신호가 끊긴 뒤(SAVER.gap 넘음)에는 새로 시작하지 않음
function saverJobs(c, at, sv) {
  const g = sv.got, stop = Math.min(at, sv.last + SAVER.gap * 1000);
  if (!c.jobAt && !c.hunt && sv.last + JOB.sec * 1000 <= stop) { c.jobAt = sv.last; c.life.svJob = 1; }   // 2026-11-30: 알바와 알바 사이(5초 쉼)에 화면 보호기가 켜지면 알바가 없어서 보호기 내내 아무것도 안 했음 → 지난 신호 때 시작한 것으로
  for (let i = 0; i < 30 && c.jobAt && c.jobAt + JOB.sec * 1000 <= at; i++) {
    const end = c.jobAt + JOB.sec * 1000, r = GAME['/api/job/finish'](c, {}, end);
    g.job = (g.job || 0) + 1; g.gold = (g.gold || 0) + r.pay + r.tips; g.exp = (g.exp || 0) + (r.lexp || 0); g.guest = (g.guest || 0) + (r.cafe?.xp ? Math.round((r.cafe.xp - CAFE.xp(0)) / (CAFE.xp(1) - CAFE.xp(0))) : 0); if (r.cafe?.up) g.cafeUp = r.cafe.lv;
    if (end + 5000 <= stop) { c.jobAt = end + 5000; c.life.svJob = 1; }
  }
}
// 2026-11-23 화면 보호기 자동 생활로 낚은 물고기·수확한 작물을 낚시·농사 랭킹판 표에도 (손으로 할 때 fishOnce·수확과 같은 표)
function saverRank(env, user, g) {
  if (!g._fish && !g._crop) return null;
  return async () => {
    const F = g._fish, C = g._crop, day = dayKey(Date.now());
    if (F) { const a = JSON.stringify(F.fp), b = JSON.stringify(F.fl);
      await env.DB.prepare(`INSERT INTO fishing (user_id, bait, count, gold, day, day_n, best_price, best_price_fish, best_len, best_len_fish, price_at, len_at, count_at) VALUES (?, '', ?, 0, ?, 0, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(user_id) DO UPDATE SET count = count + excluded.count,
        price_at = CASE WHEN excluded.best_price > best_price THEN excluded.price_at ELSE price_at END, len_at = CASE WHEN excluded.best_len > best_len THEN excluded.len_at ELSE len_at END, count_at = excluded.count_at,
        best_price_fish = CASE WHEN excluded.best_price > best_price THEN excluded.best_price_fish ELSE best_price_fish END, best_price = MAX(best_price, excluded.best_price),
        best_len_fish = CASE WHEN excluded.best_len > best_len THEN excluded.best_len_fish ELSE best_len_fish END, best_len = MAX(best_len, excluded.best_len)`)
        .bind(user.id, F.n, day, F.fp.price, a, F.fl.len, b, now(), now(), now()).run(); await weekBest(env, user.id, 'fish', F.fl.len, b);
      delete RANK_MEM._fish; delete RANK_MEM.fishp; delete RANK_MEM.fishl; delete RANK_MEM.fishn; }
    if (C) { const a = JSON.stringify(C.cp), b = JSON.stringify(C.cw);
      await env.DB.prepare(`INSERT INTO farming (user_id, count, best_price, best_price_crop, best_w, best_w_crop, price_at, w_at, count_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(user_id) DO UPDATE SET count = count + excluded.count,
        price_at = CASE WHEN excluded.best_price > best_price THEN excluded.price_at ELSE price_at END, w_at = CASE WHEN excluded.best_w > best_w THEN excluded.w_at ELSE w_at END, count_at = excluded.count_at,
        best_price_crop = CASE WHEN excluded.best_price > best_price THEN excluded.best_price_crop ELSE best_price_crop END, best_price = MAX(best_price, excluded.best_price),
        best_w_crop = CASE WHEN excluded.best_w > best_w THEN excluded.best_w_crop ELSE best_w_crop END, best_w = MAX(best_w, excluded.best_w)`)
        .bind(user.id, C.n, C.cp.p, a, C.cw.g, b, now(), now(), now()).run(); await weekBest(env, user.id, 'crop', C.cw.g, b); }
  };
}
// 2026-11-22 황금 던전 안에서는 직업·프리셋을 못 바꿈 (사용자 요청). 입장(/api/gdg/run) 뒤 끝(/api/gdg/end) 전까지, 최대 10분
const gdgLock = c => { const cur = c.life?.gdg?.cur; if (cur && Date.now() - cur.at < (GOLD_DG.dur + 20) * 1000) fail(400, '황금 던전 안에서는 직업과 프리셋을 바꿀 수 없어요'); };
// 2026-12-13 사용자: 경매장 · 모험가 길드 = 사냥 Lv.100 또는 통합 생활 레벨 100부터 (받기 · 취소 · 포기는 늘 됨 — 예전에 올린 것이 묶이지 않게)
const PRO_PATH = /^\/api\/(market\/(list|buy|reprice)|guild\/(post|accept|submit|offer|raise))$/;
// 🎰 2026-12-27 사용자: 뽑기에서 잘 나오면 마을 채팅에 (빨간 알림). 뽑기권 = 최상급 전설 6종 · 가공품 전설 등급 · 값 160만 이상 보스 전리품 / 펫 외형 / 전설 스킬 최고 레벨 (9단계 신화 장비 · 분수 잭팟은 예전부터)
//   한 번 누를 때 한 줄, 룰렛이 멈춘 뒤에 뜨게 ms만큼 늦춤 (res.brag = [글, ms] → play()가 응답 뒤 보냄)
const BRAG_LOOT_V = 1.6e6, eul = s => { const c = [...String(s).replace(/[^가-힣]/g, '')].pop(); return s + (c && (c.charCodeAt(0) - 0xac00) % 28 ? '을' : '를'); };   // 받침에 맞게 을 · 를
const drawBrag = (user, k, many) => {
  const S = new Map(); for (const m of many) {
    let n = '', q = 1; if (m.lg) { if (EV_LG_TOP.has(m.lg.id)) n = (m.lg.t === 'c' ? CROP_BY : FISH_BY)[m.lg.id]?.n; } else if (m.pbox) { if (m.pbox.g === 'l') { n = MAT_BY[m.pbox.k]?.n; q = m.pbox.n; } } else if (m.lbox && m.lbox.boss && (MAT_BY[m.lbox.k]?.v || 0) >= BRAG_LOOT_V) { n = MAT_BY[m.lbox.k].n; q = m.lbox.n; }
    if (n) S.set(n, (S.get(n) || 0) + q); }
  if (!S.size) return null; const L = [...S].sort((a, b) => b[1] - a[1]), lg = !!many[0].lg, w = { lbox: '랜덤 전리품 상자', pbox: '랜덤 가공품 상자', lgfish: '랜덤 전설 물고기 뽑기', lgcrop: '랜덤 전설 작물 뽑기' }[k];
  return [`🎉 ${user.nick}님이 ${w}에서 ${eul(L.slice(0, 3).map(([n, q]) => (lg && q === 1 ? n : `${n} ${q}개`)).join(' · ') + (L.length > 3 ? ` 외 ${L.length - 3}종` : ''))} 뽑으셨습니다!`, many.length > 1 ? Math.min(25e3, many.length * 330 + 900) : 3700];
};
const ENH_BRAG = 25;   // 2026-11-28 사용자: 이 강화 단계부터 성공하면 마을 채팅에 축하
const gpK = b => { const k = String(b.k || ''); if (!GP.kinds[k]) fail(400, '없는 프리셋 종류예요'); return k; };
const gpI = b => { const i = Number(b.i); if (!Number.isInteger(i) || i < 0 || i >= GP.n) fail(400, '없는 프리셋 칸이에요'); return i; };
// 🎁 선물 하나 넣기 (크리스마스 상자 · 미로 상자가 같이 씀). G = { k 종류, n 개수, sk 산타 부위 }
function giftGive(c, G, at) {
    const L = c.life;
    const [t, id] = G.k.split(':');
    const give = { santa: () => { c.hats.push(G.sk); }, bgc: () => { L.bgc = (L.bgc | 0) + G.n; }, tk: () => { const T = L.mzt = { ...(L.mzt || {}) }; T[id] = (T[id] || 0) + G.n; }, gdg: () => { gdgTicket(c, at, false); L.gdg.n = Math.min(99, (L.gdg.n | 0) + G.n); }, ldg: () => { ldgTicket(c, at, false); L.ldg.n = Math.min(99, (L.ldg.n | 0) + G.n); },
      rs2: () => { const s = L.rsc = { ...(L.rsc || {}) }; s[2] = (s[2] || 0) + G.n; }, rs3: () => { const s = L.rsc = { ...(L.rsc || {}) }; s[3] = (s[3] || 0) + G.n; },
      shard: () => { L.shard = (L.shard || 0) + G.n; }, gus: () => { L.gus = (L.gus || 0) + G.n; }, x2e: () => { const I = L.twi = { ...(L.twi || {}) }; I.x2e = (I.x2e || 0) + G.n; }, x2g: () => { const I = L.twi = { ...(L.twi || {}) }; I.x2g = (I.x2g || 0) + G.n; }, pgt: () => { const M = L.mat ||= {}; M.pet_gt = (M.pet_gt | 0) + G.n; }, pst: () => { const P = L.pet || (L.petG ||= {}); P.st = (P.st | 0) + G.n; } }[t];
    if (give) give(); else matAdd(c, G.k, G.n);   // 재료 가방에 자리가 없으면 matOver에 남음 (없어지지 않음)
}
const GAME = {
  ...Object.fromEntries(['post', 'accept', 'submit', 'leave', 'cancel', 'claim', 'offer', 'raise'].map(action => [
    '/api/guild/' + action, (c, b, at, out, env, user, ctx) => {
      /* 2026-12-04 사용자: 사냥 중에도 됨 (퀵 메뉴) */
      return guildAction(action, c, b, at, env, user, text => {
        ctx.waitUntil(toRooms(env, { act: 'brag', text }));
      });
    }
  ])),
  '/api/seen'() {},
  // 2026-12-01 사용자: 업데이트 보상 창 (이미 받은 계정도 다시 보기) — 생활 레벨 소급(lx.m) · 집 환불 · 만렙 전리품
  '/api/upr'(c) {
    const m = c.life.lx?.m, lx = m?.src ? { lv: Object.fromEntries(Object.entries(m.xp || {}).map(([k, v]) => [k, lifeLv(v)])), n: Object.fromEntries(Object.entries(m.src).map(([k, v]) => [k, v?.[1] || 0])) } : null;
    return { upr: { lx, house: houseResetView(c), m2: c.life.m2g || (c.life.m2d && c.lv >= LV_CAP ? m2LootCalc(c) : null) } };
  },
  '/api/mindae/buff'(c, b, at) {   // 2026-11-28 민대21 NPC: 공격력/마력 +5% 20분, 쿨타임 20분
    const who = own(STAR_NPC, b.who) ? b.who : 'md', w = (c.life.mdAt || 0) + MINDAE.cd * 60e3 - at;   // 2026-11-30 스드1도 같은 응원 · 같은 쿨타임 (둘 중 한 명에게만)
    if (w > 0) { const g = STAR_NPC[c.life.mdW]?.nick || MINDAE.nick; fail(400, g === STAR_NPC[who].nick ? `${g}의 응원은 ${Math.ceil(w / 60e3)}분 뒤에 다시 받을 수 있어요` : `이미 ${g}의 응원을 받았어요. 응원은 한 번에 한 명에게만 받을 수 있어요 (${Math.ceil(w / 60e3)}분 뒤)`); }
    c.life.mdAt = at; c.life.mdB = at + MINDAE.min * 60e3; c.life.mdW = who; cntAdd(c, 'mindae'); return { mdB: c.life.mdB };
  },
  '/api/mindae/look'(c, b, at, out, env, user) {   // 민대21 본인만: NPC 모습을 지금 모습으로
    const who = Object.keys(STAR_NPC).find(k => STAR_NPC[k].nick === user.nick); if (!who) fail(403, '그 NPC 본인만 바꿀 수 있어요');
    const look = lookOf(c); return { look, after: async () => { await env.DB.prepare('INSERT INTO settings (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v').bind(STAR_NPC[who].key, JSON.stringify(look)).run(); if (MD_MEM[who]) MD_MEM[who].at = 0; } };
  },
  '/api/sauna/enter'(c, b, at) { if (!SAUNA.open && !b._local) fail(400, '사우나는 아직 준비 중이에요'); townOnly(c); notWorking(c); const s = c.life.sau, resume = !!s; if (s) s.last = at; else { c.life.sau = { sec: 0, exp: 0, got: 0, last: at }; cntAdd(c, 'sauna'); } return { sau: c.life.sau, resume }; },
  '/api/sauna/tick'(c, b, at) { if (!c.life.sau) fail(400, '사우나에 있지 않아요'); const e = saTick(c, at); return { sau: c.life.sau, e }; },
  '/api/sauna/leave'(c, b, at) { const s = c.life.sau; if (!s) return { sau: null }; saTick(c, at); const got = !!s.got; if (got) saBuff(c, at); cntAdd(c, 'saunaSec', Math.round(s.sec)); delete c.life.sau; return { sau: null, got, sec: Math.round(s.sec), exp: s.exp, gold: s.gold || 0, sauB: c.life.sauB || 0 }; },
  // 화면 보호기 (2026-11-20): on 1 = 시작·4분마다 신호, on 0 = 돌아옴. 자동 생활이면 신호 사이 시간만큼 서버가 계산 (효율 100%, 최대 SAVER.gap초씩)
  '/api/saver'(c, b, at, out, env, user) {
    if (b.on && c.hunt?.ld) fail(400, '전리품 던전에서는 화면 보호기가 켜지지 않아요');
    { const hd = c.life.hkDev; if (b.on && c.hunt && hd && hd[0] !== (b._dev || '') && at - hd[1] < 120e3) { delete c.life.sv; return { saver: null, svStop: 1 }; } }
    { const ld = c.life.lfDev; if (b.on && !c.hunt && ld && ld[0] !== (b._dev || '') && at - ld[1] < 120e3) { delete c.life.sv; return { saver: null, svStop: 1 }; } }   // 2026-12-14 생활도: 다른 기기가 2분 안에 직접 생활 중 → 이 기기 보호기 신호는 무시하고 멈춤 (두 번 받기 · 막힘 막기)   // 2026-12-14 다른 기기가 2분 안에 화면으로 사냥 중 → 이 기기(잠긴 예전 기기)의 보호기 신호는 무시하고 멈추게 함
    let after = null, legend = null, chronL = null; const L = c.life, k = ['hunt', 'life', 'idle'].includes(b.k) ? b.k : 'idle', sv = L.sv, live = svLive(c, at);
    if (live && sv.k === 'life' && sv.cafe && !c.hunt && !inGatherArea(c, at)) saverJobs(c, at, sv);   // 2026-11-22 '카페 알바만' 자동: 1분 알바를 끝내고 다시 시작 (예전엔 화면이 멈춰 알바가 한 번도 안 늘었음)
    else if (live && sv.k === 'life' && !c.hunt && !c.jobAt) {
      const cn = L.cnt || (L.cnt = {}); for (const ck of ['trees', 'rocks']) if (cn[ck] === undefined) cn[ck] = gatherGuess(cn, ck);   // 캔 횟수를 처음 세는 계정은 예전 개수로 어림 (손으로 캘 때와 같게)
      const sg0 = c.gold, g = saverLife(c, Math.min((at - sv.last) / 1000, SAVER.gap), sv.au, sv.aup); if (c.gold > sg0) cntAdd(c, 'svG', c.gold - sg0);   // 2026-11-25 체크한 일(aup)대로. 지난 구간은 그때 체크로 정산한 뒤 새 체크를 저장 (svG가 주석에 들어가 빠졌던 것 고침)
      if (g) { const mt = saverRare(c, { trees: g.trees || 0, rocks: g.rocks || 0, fish: g.fish || 0, crops: g.crop || 0 }, Math.random, derive(c).lucky || 0); if (mt._lsk) { (sv.got.lsk ||= []).push(...mt._lsk.map(x => [x.part, x.set, x.dup ? 0 : 1])); out.lsk = mt._lsk; delete mt._lsk; } if (Object.keys(mt).length) { const G = sv.got.mat ||= {}; for (const [k, v] of Object.entries(mt)) G[k] = (G[k] || 0) + v; } }   // 2026-11-25 신규 재료: 승인된 행동 횟수마다 (보호기)
      if (g?.lx) { for (const r of lifeGainAll(c, g.lx, at)) { const G = sv.got.lx ||= {}; G[r.k] = (G[r.k] || 0) + r.got; } delete g.lx; }   // 2026-11-25 생활 경험치 (보호기 결과 창에 분야별 합계)
      if (g) { for (const x in g) if (x[0] !== '_' && typeof g[x] === 'number') sv.got[x] = (sv.got[x] || 0) + g[x]; after = saverRank(env, user, g);
        if (g._lf) { legend = ['fish', { id: g._lf.id, n: g._lf.n, len: g._lf.len, p: g._lf.price }]; chronL = ['fish', `전설 물고기 ${g._lf.n} ${g._lf.len}cm를 낚았어요!`]; }   // 보호기 중 전설도 손으로 낚을 때처럼 알림
        else if (g._lc) { const x = CROP_BY[g._lc.id]; legend = ['crop', { id: g._lc.id, n: x.n, g: g._lc.g, p: g._lc.p }]; chronL = ['farm', `전설 작물 ${x.n} ${cropW(g._lc.g)}을(를) 수확했어요!`]; } }   // 2026-11-23 보호기 중에 낚은·수확한 것도 낚시·농사 랭킹판에
    }
    if (L.svJob && c.jobAt && (!b.on || b.au !== 'cafe')) GAME['/api/job/quit'](c, {}, at);   // 2026-12-01 사용자: 보호기가 '카페 알바만'으로 시작해 둔 알바가 깨운 뒤(또는 다른 일로 바꾼 뒤)에도 남아 캐릭터가 카페로 감 → 그때까지 팁만 주고 그만둠
    if (!c.jobAt || !b.on || b.au !== 'cafe') delete L.svJob;
    const au = ['all', 'tree', 'rock', 'fish', 'farm', 'cafe', 'woodonly', 'mineonly'].includes(b.au) ? b.au : '';   // 2026-11-25 벌목만 · 채광만   // 2026-11-23 자동 생활 종류도 기억 (낚시만이면 낚시만 계산)
    const aup = Array.isArray(b.aup) ? [...new Set(b.aup.filter(x => ['farm', 'tree', 'rock', 'fish', 'sea'].includes(x)))] : undefined;   // 2026-11-25 체크한 일 (카페는 au='cafe')
    if (b.on) { L.sv = live ? { ...sv, k, last: at, cafe: au === 'cafe' ? 1 : 0, au, aup, dev: b._dev || '' } : { k, at, last: at, got: {}, cafe: au === 'cafe' ? 1 : 0, au, aup, dev: b._dev || '' };
      if (L.sv.cafe && k === 'life' && !c.hunt && !c.jobAt) { c.jobAt = at; L.svJob = 1; }   // 알바를 안 하던 중이면 바로 시작
      return { saver: { k, sec: Math.round((at - L.sv.at) / 1000), got: L.sv.got }, after, legend, chron: chronL }; }
    delete L.sv; return { saver: live ? { k: sv.k, sec: Math.round((at - sv.at) / 1000), got: sv.got || {} } : null, after, legend, chron: chronL };
  },   // 화면이 켜져 있다는 신호 (자리 비움 계산용)
  // 사냥
  '/api/hunt/start'(c, b, at) {
    if (!c.equip?.[c.cls || 'sword']) fail(400, '무기를 끼지 않아 공격할 수 없어요. 캐릭터창 → 장비에서 무기를 끼워 주세요');   /* 2026-11-25 무기 없으면 못 들어감 */ 
    if (c.hunt) fail(400, '이미 사냥 중이에요');
    if (c.life.ldp) fail(400, '멈춰 둔 전리품 던전이 있어요. 던전을 먼저 이어서 해 주세요');   // 2026-12-03
    notWorking(c);
    const fi = Number(b.f); if (!Number.isInteger(fi) || !FIELDS[fi]) fail(400, '없는 사냥터예요');
    if (c.lv < FIELDS[fi].min) fail(400, `Lv.${FIELDS[fi].min}부터 들어갈 수 있어요`);   // 2026-11-20 최소 레벨
    if (c.hp < 1) fail(400, '체력이 없어요. 잠깐 쉬었다 가세요');
    cntAdd(c, 'huntGo');   // 가이드용
    startHunt(c, fi, at);
    return { log: ['hunt-start', FIELDS[fi].n] };
  },
  '/api/hunt/sync'() {},
  '/api/hunt/bossf'(c, b) { c.life.bossF = b.on ? 1 : 0; },   // 2026-11-21 '강한 보스도 싸우기' 체크 (기본 꺼짐 = 질 것 같으면 피함)
  '/api/hunt/leave'(c, b, at, out) {
    if (!c.hunt) return { summary: null };   // 이미 쓰러져서 마을에 있음
    if (c.hunt.ld) { const n = Object.values(c.hunt.ld.m || {}).reduce((a, q) => a + q, 0), S = c.life.ldgS ||= {}; S.top = Math.max(S.top || 0, n); S.sum = (S.sum || 0) + n;
      const H = c.hunt, m = {}; for (const [k, q] of Object.entries(H.ld.m || {})) if (MAT_BY[k] && q > 0) m[k] = q;   /* 2026-12-14 ⚡ 소탕용: 직접 깬 최근 판 기록 (쓰러져도) */
      c.life.ldLast = { at, f: H.f, lv: c.lv, kills: H.kills | 0, exp: Math.max(0, Math.round(H.exp || 0)), gold: Math.max(0, Math.round(H.gold || 0)), m }; }   // 2026-12-02 전리품 던전 기록 (한 번에 최고 · 모은 것)
    if (b.died) {   // 화면에서 체력이 0이 됨 → 바로 마을로 (쓰러짐 손해는 똑같이)
      const h = c.hunt, lost = Math.floor(h.gold * HUNT.deathLoss);
      { const lg = Math.min(c.gold, lost); c.gold -= lg; cntAdd(c, 'lostG', lg); } keepCd(c, at); c.hunt = null; c.hp = Math.round(derive(c).maxHp * .3); c.hpAt = at; c.x = BACK.x; c.y = BACK.y; cntAdd(c, 'died');
      out.hunt = { ...(out.hunt || { kills: 0, exp: 0, gold: 0, drops: [], pots: 0 }), died: true, lost, summary: summary(h, at) };
      return { summary: null, log: ['hunt-died', `${FIELDS[h.f].n} -${lost}g`] };
    }
    const sum = summary(c.hunt, at);
    keepCd(c, at); c.hunt = null; c.hpAt = at; c.x = BACK.x; c.y = BACK.y;
    return { summary: sum, log: ['hunt-end', `${FIELDS[sum.f].n} ${sum.kills}마리 +${sum.exp}exp +${sum.gold}g`] };
  },
  // 카페
  '/api/pots'(c, b) {
    const k = b.k, n = Number(b.n);
    if (!own(POTS, k) || ![1, 10, 100].includes(n)) fail(400, '잘못된 요청이에요');
    const m = Math.min(n, 999 - (c.pots[k] || 0));   // 2026-11-22: 999를 넘으면 넘지 않는 만큼만 삼
    if (m <= 0) fail(400, '음료는 종류마다 999개까지예요');
    spend(c, POTS[k].price * m, 'potG'); c.pots[k] += m;
  },
  '/api/tycoon/claim': (c, b, at, out, env, user) => tyClaim(c, env, user),   // 2026-12-27 ☕ 카페 타이쿤: 깬 매장이 만든 체력 음료 받기 (관리자만)
  '/api/pot-at'(c, b) { const v = Number(b.v); if (!Number.isInteger(v) || v < 10 || v > 90) fail(400, '10~90 사이로 정해 주세요'); c.potAt = v; },
  // 가챠센터: 무기 뽑기 · 방어구 뽑기 (1회 / 10회)
  // 2026-11-20 리뉴얼: 뽑은 장비는 모두 가방(c.bag)에 남음 → 화면에서 칸마다 착용을 고르고 /api/gacha/done
  '/api/gacha/pull'(c, b, at, out, env, user) {
    /* 2026-12-04 사용자: 사냥 중에도 됨 (퀵 메뉴) */
    if (c.bag.length) fail(400, '먼저 지난 뽑기 결과를 골라 주세요');
    const box = b.box, n = Number(b.n);
    if (!own(GACHA, box) || !PULL_NS.includes(n)) fail(400, '잘못된 요청이에요');
    const cap = gachaCap(c, box), g0 = gachaInfo(c.gacha[box], cap), cost = gachaCostN(c.gacha[box], n, cap);   // 2026-11-28 뽑기 Lv.15부터 캐릭터 레벨 제한
    spend(c, cost, 'gachaG');
    const items = []; let got = 0;
    for (let k = 0; k < n; k++) {
      const it = rollGacha(box, gachaInfo(c.gacha[box], cap).lv); c.gacha[box]++; items.push(it); cntAdd(c, 'gacha');
      if (it.g === 'legend') cntAdd(c, 'gotLegend'); if (it.g === 'myth') cntAdd(c, 'gotMyth');
      c.bag.push(it);
    }
    const g1 = gachaInfo(c.gacha[box], cap), keep = new Set(c.bag.map(p => p.id));
    const myth = items.find(it => it.g === 'myth');
    return { items: items.map(it => ({ ...it, keep: keep.has(it.id) })), got, cost, lvUp: g1.lv > g0.lv ? g1.lv : 0, chron: myth ? ['myth', `신화 장비 「${itemName(myth)}」를 뽑았어요!`] : null,
      after: async () => { for (const it of items.filter(x => x.g === 'myth' && x.st >= 9).slice(0, 3)) await toRooms(env, { act: 'brag', text: `🎉 ${user.nick}님이 ${it.st}단계 신화 등급 ${eul(itemName(it))} 뽑으셨습니다!` }); },   // 2026-11-25 사용자: 9단계 신화 → 마을 채팅 빨간 알림
      log: ['gacha', `${GACHA[box].n} ${n}회 -${cost} +${got} ${items.filter(it => ['epic', 'legend', 'myth'].includes(it.g)).map(it => `${it.st}단계 ${GRADES[it.g].n} ${itemName(it)}`).join(', ')}`] };
  },
  // 선택 완료: take = 착용할 장비 id 목록 (칸마다 첫 번째 하나만). 고른 것은 끼고(쓰던 것은 분해), 나머지는 모두 분해
  '/api/gacha/done'(c, b) {
    const take = Array.isArray(b.take) ? b.take.slice(0, 20).map(String) : [], done = new Set(), on = [];
    let got = 0, sh = 0;   // sh = 💠 장비 파편 (2026-11-24)
    const inv = c.life.inv ||= [], kept = [];   // 2026-11-25 🔒 잠긴 착용 장비는 분해하지 않고 가방으로
    { const need = { w: 0, a: 0 }; for (const it of c.bag.filter(x => take.includes(x.id))) if (c.equip[it.slot]?.lk) need[invKind(it.slot)]++; for (const k of ['w', 'a']) if (need[k] && need[k] > invRoom(inv, k)) fail(400, `잠긴 장비를 넣을 ${INV_NM[k]} 자리가 모자라요 (남은 ${Math.max(0, invRoom(inv, k))}칸)`); }
    for (const it of c.bag) {
      if (take.includes(it.id) && !done.has(it.slot)) { done.add(it.slot); const old = c.equip[it.slot]; if (old?.lk) { inv.push(old); kept.push(itemName(old)); } else if (old) { got += dismantle(old); sh += shardOf(old); } c.equip[it.slot] = it; on.push(itemName(it)); }
      else { got += dismantle(it); sh += shardOf(it); }
    }
    const n = c.bag.length; c.bag = []; c.gold += got; c.life.shard = (c.life.shard || 0) + sh; c.hp = Math.min(c.hp, derive(c).maxHp);
    return { got, sh, on: on.length, kept, log: ['gacha-done', `${n}개 중 ${on.join(', ') || '없음'} 장착, 나머지 분해 +${got}`] };
  },
  // (예전 화면용) 비교 창에서 고르기: take = 바꾸기(쓰던 것은 분해) / 아니면 새 장비를 분해
  // ───── 2026-11-24 장비 옵션 변경권 · 장비 가방 ─────
  // 옵션 변경: {slot, k: 1|2|3, lines: [줄 번호]} (k 1은 모든 줄). 화려한(3)은 결과를 life.rrp에 두고 /api/gear/reroll-pick으로 줄마다 예전·새 옵션을 골라 정함
  '/api/gear/reroll'(c, b) {
    /* 2026-12-04 사용자: 사냥 중에도 됨 (퀵 메뉴) */
    const slot = String(b.slot || ''), it = own(SLOTS, slot) ? c.equip[slot] : null; if (!it) fail(400, '그 칸에 착용 장비가 없어요');
    const n = (it.o || []).length; if (!n) fail(400, '옵션이 없는 장비예요 (빈약 등급)');
    const k = [1, 2, 3].includes(+b.k) ? +b.k : 0; if (!k) fail(400, '변경권을 골라 주세요');
    if (c.life.rrp) fail(400, '먼저 화려한 변경권 결과를 골라 주세요');
    const R = c.life.rsc ||= {}; if (!((R[k] | 0) > 0)) fail(400, `${RSCROLL[k].s}이 없어요`);
    const lines = k === 1 ? [...Array(n).keys()] : [...new Set((Array.isArray(b.lines) ? b.lines : []).map(Number))].filter(i => Number.isInteger(i) && i >= 0 && i < n);
    if (!lines.length) fail(400, '바꿀 옵션을 골라 주세요');
    if (k !== 1 && lines.length !== 1) fail(400, '평범한 · 화려한 변경권은 옵션 1개만 골라요');   // 2026-11-24 사용자
    R[k]--; cntAdd(c, 'reroll');
    const old = it.o.map(o => [...o]), now = k === 1 ? rollOpts(slot, it.st, it.g).slice(0, n) : rerollOpts(it, lines, k === 3);
    if (k === 3) { c.life.rrp = { slot, id: it.id, old, now, lines }; return { reroll: { slot, k, old, now, lines, pend: 1 } }; }
    it.o = now; c.hp = Math.min(c.hp, derive(c).maxHp);
    return { reroll: { slot, k, old, now, lines }, log: ['reroll', `${SLOTS[slot].n} ${RSCROLL[k].s}`] };
  },
  // 2026-11-25 ⬆️ 등급 업 {slot}: 주문서 1장 → 성공(한 등급 위, 옵션 줄이 늘면 새 옵션 추가) · 실패(그대로) · 파괴(장비 사라짐)
  '/api/gear/gradeup'(c, b) {
    /* 2026-12-04 사용자: 사냥 중에도 됨 (퀵 메뉴) */
    const slot = String(b.slot || ''), it = own(SLOTS, slot) ? c.equip[slot] : null; if (!it) fail(400, '그 칸에 착용 장비가 없어요');
    const to = gradeNext(it.g); if (!to) fail(400, '이미 신화 등급이에요');
    if (c.life.rrp?.slot === slot) fail(400, '먼저 화려한 변경권 결과를 골라 주세요');
    if (!((c.life.gus | 0) > 0)) fail(400, '등급 업 주문서가 없어요');
    c.life.gus--; cntAdd(c, 'gradeUp');
    const r = Math.random() * 100, from = it.g, name = itemName(it), res = r < GRADE_UP.ok ? 'ok' : r < GRADE_UP.ok + GRADE_UP.fail ? 'fail' : 'boom';
    if (res === 'ok') { it.g = to; const o = it.o ||= []; while (o.length < OPT_N[to]) o.push(rollOneOpt(slot, it.st, to, o.map(x => x[0]))); cntAdd(c, 'gradeUpOk'); }
    if (res === 'boom') { c.equip[slot] = null; cntAdd(c, 'gradeUpBoom'); }
    c.hp = Math.min(c.hp, derive(c).maxHp);
    return { gu: { slot, res, from, to, name, left: c.life.gus, st: it.st }, log: ['gradeup', `${SLOTS[slot].n} ${name} ${GRADES[from].n}→${GRADES[to].n} ${res}`] };
  },
  '/api/gear/reroll-pick'(c, b) {   // {picks: {줄 번호: 'new' | 'old'}}
    const P = c.life.rrp; if (!P) fail(400, '고를 결과가 없어요');
    const it = c.equip[P.slot]; if (!it || it.id !== P.id) { delete c.life.rrp; fail(400, '장비가 바뀌어서 결과가 사라졌어요'); }
    const pk = b.picks && typeof b.picks === 'object' ? b.picks : {};
    it.o = P.old.map((o, i) => (P.lines.includes(i) && pk[i] === 'new' ? P.now[i] : o));
    delete c.life.rrp; c.hp = Math.min(c.hp, derive(c).maxHp);
    return { picked: { slot: P.slot, o: it.o }, log: ['reroll', `${SLOTS[P.slot].n} 화려한 변경권 고름`] };
  },
  // 장비 가방 (life.inv, 최대 INV_MAX). 뽑기 결과에서 보관 / 낀 장비 보관 / 가방에서 착용(낀 것은 가방으로) · 분해
  '/api/gacha/keep'(c, b) {   // 뽑기 결과(c.bag) 중 고른 것을 가방으로 {ids}
    const ids = Array.isArray(b.ids) ? b.ids.map(String) : [], inv = c.life.inv ||= [], pick = c.bag.filter(it => ids.includes(it.id));
    if (!pick.length) fail(400, '보관할 장비를 골라 주세요');
    for (const k of ['w', 'a']) { const n = pick.filter(it => invKind(it.slot) === k).length; if (n > invRoom(inv, k)) fail(400, `${INV_NM[k]} 자리가 모자라요 (남은 ${Math.max(0, invRoom(inv, k))}칸 · ${INV_CAP[k]}칸)`); }
    inv.push(...pick); c.bag = c.bag.filter(it => !ids.includes(it.id));
    return { kept: pick.length, log: ['inv', `뽑기 결과 ${pick.length}개 보관`] };
  },
  '/api/inv/put'(c, b) {   // 낀 장비를 가방으로 {slot}
    const slot = String(b.slot || ''), it = own(SLOTS, slot) ? c.equip[slot] : null; if (!it) fail(400, '그 칸에 착용 장비가 없어요');
    if (c.hunt && slot === (c.cls || 'sword')) fail(400, '사냥 중에는 지금 쓰는 무기를 뺄 수 없어요');   // 2026-11-25
    if (c.life.rrp?.slot === slot) fail(400, '먼저 화려한 변경권 결과를 골라 주세요');
    const inv = c.life.inv ||= [], k = invKind(slot); if (invRoom(inv, k) <= 0) fail(400, `${INV_NM[k]}이 꽉 찼어요 (${INV_CAP[k]}칸)`);
    inv.push(it); c.equip[slot] = null; c.hp = Math.min(c.hp, derive(c).maxHp);
    return { log: ['inv', `${SLOTS[slot].n} 보관`] };
  },
  '/api/shard/buy'(c, b, at) {   // 2026-11-24 💠 파편 교환 {k}
    const it = SHARD_SHOP.find(x => x.k === String(b.k || '')); if (!it) fail(400, '없는 물건이에요');
    const have = c.life.shard || 0; if (have < it.cost) fail(400, `장비 파편이 ${it.cost - have}개 모자라요`);
    const r = { k: it.k };
    if (it.rs) { const s = c.life.rsc = { ...(c.life.rsc || {}) }; s[it.rs] = (s[it.rs] || 0) + 1; r.rsn = s[it.rs]; }
    else if (it.gus) { c.life.gus = (c.life.gus || 0) + 1; r.gus = c.life.gus; }   // 2026-11-25 등급 업 주문서
    else if (it.tix) { const g = gdgTicket(c, at, false); if (g.n >= HUNT_TIX.max) fail(400, `황금 던전 티켓은 ${HUNT_TIX.max}장까지예요`); g.n += 1; r.n = g.n; }
    else if (it.pot) { if ((c.pots[it.pot] || 0) + it.pn > 999) fail(400, '음료는 종류마다 999개까지예요'); c.pots[it.pot] = (c.pots[it.pot] || 0) + it.pn; r.n = c.pots[it.pot]; }
    else if (it.cpn) { const cp = c.life.cpn = { ...(c.life.cpn || {}) }; cp[it.cpn] = Math.max(cp[it.cpn] || 0, at) + it.min * 60e3; r.until = cp[it.cpn]; }
    c.life.shard = have - it.cost; r.shard = c.life.shard;
    return { ...r, log: ['shard-buy', `${it.n} -${it.cost}`] };
  },
  '/api/item/name'(c, b) {   // 2026-11-24 장비 이름 바꾸기 {id, n} — 가방 장비 · 낀 장비 모두. 빈 이름 = 원래 이름으로
    const id = String(b.id || ''), it = (c.life.inv || []).find(x => x.id === id) || Object.values(c.equip || {}).find(x => x?.id === id);
    if (!it) fail(400, '없는 장비예요');
    const n = String(b.n || '').replace(/\s+/g, ' ').trim();
    if (n.length > ITEM_NM_MAX) fail(400, `이름은 ${ITEM_NM_MAX}글자까지예요`);
    if (n && /[<>"'`&]/.test(n)) fail(400, '쓸 수 없는 글자가 있어요');
    if (n && scanBad(n).hit) fail(400, '이름에 쓸 수 없는 말이 들어 있어요');
    if (n) it.nm = n; else delete it.nm;
    return { id, n, log: ['item-name', n || '(원래 이름)'] };
  },
  '/api/item/lock'(c, b) {   // 2026-11-25 🔒 장비 잠금 {id, on} — 잠긴 장비는 분해되지 않음 (뽑기로 바꾸면 가방으로)
    const id = String(b.id || ''), it = (c.life.inv || []).find(x => x.id === id) || Object.values(c.equip || {}).find(x => x?.id === id);
    if (!it) fail(400, '없는 장비예요');
    if (b.on) it.lk = 1; else delete it.lk;
    return { id, lk: !!it.lk, log: ['item-lock', `${itemName(it)} ${it.lk ? '잠금' : '잠금 풂'}`] };
  },
  '/api/inv/equip'(c, b) {   // 가방의 장비를 낌 (그 칸에 낀 것은 가방으로) {id}
    const inv = c.life.inv ||= [], i = inv.findIndex(it => it.id === String(b.id)); if (i < 0) fail(400, '가방에 없는 장비예요');
    const it = inv[i]; if (c.life.rrp?.slot === it.slot) fail(400, '먼저 화려한 변경권 결과를 골라 주세요');
    const cur = c.equip[it.slot]; inv.splice(i, 1); if (cur) inv.push(cur); c.equip[it.slot] = it; c.hp = Math.min(c.hp, derive(c).maxHp);
    return { log: ['inv', `${itemName(it)} 착용`] };
  },
  // 2026-12-05 사용자: 🎒 가방 → 장비 프리셋 (무기 · 방어구 · 장신구 각 5개). {k: 'w'|'a'|'j', i: 0~4}
  '/api/gp/save'(c, b) {
    const k = gpK(b), i = gpI(b), G = c.life.gp = gpOf(c), s = gpSnap(c, k); if (!Object.keys(s).length) fail(400, `낀 ${GP.kinds[k].n}가 없어요`);
    G[k][i] = { n: G[k][i]?.n || '', s }; return { gp: G, log: ['gp', `${GP.kinds[k].n} 프리셋 ${i + 1} 저장`] };
  },
  '/api/gp/name'(c, b) {
    const k = gpK(b), i = gpI(b), G = c.life.gp = gpOf(c); if (!G[k][i]) fail(400, '먼저 저장해 주세요');
    const n = [...String(b.n || '').replace(/[\p{Cc}\p{Cf}<>]/gu, '').trim()].slice(0, GP.nameMax).join(''); if (n && scanBad(n).hit) fail(400, '이름에 쓸 수 없는 말이 들어 있어요');
    G[k][i].n = n; return { gp: G };
  },
  '/api/gp/del'(c, b) { const k = gpK(b), i = gpI(b), G = c.life.gp = gpOf(c); G[k][i] = null; return { gp: G }; },
  '/api/gp/use'(c, b, at, out, env, user) {   // 무기 · 방어구: 가방(life.inv)에서 꺼내 낌, 지금 낀 것은 가방으로. 없어진 장비는 건너뜀
    const k = gpK(b), i = gpI(b), G = c.life.gp = gpOf(c), P = G[k][i]; if (!P) fail(400, '빈 프리셋이에요');
    if (k === 'j') return accPresetUseH(c, P.s, at, out, env, user);
    const inv = c.life.inv ||= [], did = [], miss = [];
    for (const [slot, id] of Object.entries(P.s || {})) {
      if (!GP.kinds[k].slots.includes(slot)) continue; if (c.equip[slot]?.id === id) continue;
      const j = inv.findIndex(it => it.id === id && it.slot === slot); if (j < 0) { miss.push(SLOTS[slot].n); continue; }
      if (c.life.rrp?.slot === slot) fail(400, '먼저 화려한 변경권 결과를 골라 주세요');
      const it = inv[j], cur = c.equip[slot]; inv.splice(j, 1); if (cur) inv.push(cur); c.equip[slot] = it; did.push(SLOTS[slot].n);
    }
    c.hp = Math.min(c.hp, derive(c).maxHp); return { gpUse: { k, i, did, miss }, log: ['gp', `${GP.kinds[k].n} 프리셋 ${i + 1} 착용 ${did.join(',')}`] };
  },
  async '/api/gear/devfill'(c, b, at, out, env, user) {   // 2026-12-05 사용자: 테스트 서버 전용 — 가상 무기 · 방어구 (장비 가방 꽉) + 가상 장신구
    if (!b._local) fail(403, '테스트 서버에서만 돼요');
    c.life.inv = (c.life.inv || []).filter(it => !it.dev);   // 전에 넣은 가상 장비는 빼고 다시 (무기 · 방어구 반반)
    const inv = c.life.inv, GR = Object.keys(GRADES), slots = Object.keys(SLOTS); let w = 0;
    for (let guard = 0; guard < 200 && (invRoom(inv, 'w') > 0 || invRoom(inv, 'a') > 0); guard++) { const slot = slots[guard % slots.length]; if (invRoom(inv, invKind(slot)) <= 0) continue; const top = maxSt(slot), st = Math.max(1, top - Math.floor(Math.random() * 5)), g = GR[Math.min(GR.length - 1, Math.floor(Math.random() * GR.length * .999))]; inv.push({ ...makeItem(slot, st, g, null, rollOpts(slot, st, g)), dev: 1 }); w++; }
    const A = b.acc === 0 ? { accN: 0, tx: [] } : await accDevFillH(c, b, at, out, env, user);
    return { msg: `🧪 가상 장비 ${w}개 · 장신구 ${A.accN}개를 넣었어요`, tx: A.tx };
  },
  '/api/inv/dismantle'(c, b) {   // 가방의 장비 분해 {ids}
    const ids = Array.isArray(b.ids) ? b.ids.map(String) : [], inv = c.life.inv ||= []; let got = 0, n = 0, sh = 0;
    c.life.inv = inv.filter(it => { if (!ids.includes(it.id) || it.lk) return true; got += dismantle(it); sh += shardOf(it); n++; return false; });
    if (!n) fail(400, inv.some(it => ids.includes(it.id) && it.lk) ? '잠긴 장비는 분해할 수 없어요 (🔒를 먼저 풀어 주세요)' : '분해할 장비를 골라 주세요');
    c.gold += got; c.life.shard = (c.life.shard || 0) + sh; return { got, sh, n, log: ['inv', `가방 장비 ${n}개 분해 +${got}`] };
  },
  '/api/gacha/pick'(c, b) {
    const i = findBag(c, b.id), it = c.bag[i]; c.bag.splice(i, 1);
    let got;
    let sh = 0;
    if (b.take) { const old = c.equip[it.slot]; if (old?.lk) { const inv = c.life.inv ||= [], k = invKind(old.slot); if (invRoom(inv, k) <= 0) fail(400, `잠긴 장비를 넣을 ${INV_NM[k]} 자리가 없어요`); inv.push(old); got = 0; } else { got = old ? dismantle(old) : 0; sh = old ? shardOf(old) : 0; } c.equip[it.slot] = it; }
    else { got = dismantle(it); sh = shardOf(it); }
    c.gold += got; c.life.shard = (c.life.shard || 0) + sh; c.hp = Math.min(c.hp, derive(c).maxHp);
    return { got, take: !!b.take, log: ['gacha-pick', `${itemName(it)} ${b.take ? '장착' : '분해'} +${got}`] };
  },
  // 스킬 뽑기 1회·10회: 직업 상관없이 18종 중에서. 같은 스킬이 또 나오면 모은 장 수가 늘어 레벨이 자동으로 오름
  // 뽑기 레벨(뽑은 횟수)이 오르면 값이 오르고 전설 확률도 오름. 최고 레벨(10)인 스킬이 또 나오면 그 1회 값의 30%를 골드로 돌려줌
  '/api/skill/pull'(c, b, at, out0, env, user) {
    /* 2026-12-04 사용자: 사냥 중에도 됨 (퀵 메뉴) */
    const n = Number(b.n); if (!PULL_NS.includes(n)) fail(400, '잘못된 요청이에요');
    if (skAllMax(c)) fail(400, '모든 스킬이 최고 레벨이라 더 뽑을 수 없어요');
    const g0 = skGachaInfo(c.life.skg || 0), cost = skCostN(c.life.skg || 0, n);
    spend(c, cost, 'skgG');
    const sk = c.life.sk = c.life.sk && typeof c.life.sk === 'object' ? c.life.sk : {}, out = []; let back = 0;
    for (let k = 0; k < n; k++) {
      const s = rollSkill(skGachaInfo(c.life.skg || 0).lv, sk);   // 2026-11-22 최고 레벨 스킬은 안 나옴
      if (!s) { back += Math.round(cost / n * (n - k)); break; }   // 뽑는 중에 모두 최고 레벨이 되면 남은 횟수 값은 돌려줌
      const had = own(sk, s.id) ? sk[s.id] : 0, lv0 = skLv(had);
      c.life.skg = (c.life.skg || 0) + 1;
      if (had >= SK_NEED[SK_MAX - 1]) { back += Math.round(g0.cost * SKILL_GACHA.back); out.push({ id: s.id, lv: SK_MAX, max: true }); continue; }
      sk[s.id] = had + 1; const lv1 = skLv(sk[s.id]);
      out.push({ id: s.id, lv: lv1, isNew: !had, up: lv1 > lv0 });
    }
    cntAdd(c, 'skillPull', n); c.gold += back; fundAdd(c, -back); if (back) cntAdd(c, 'skgG', -back);   // 돌려준 골드는 금고에서도 뺌
    const g1 = skGachaInfo(c.life.skg), best = out.filter(o => SKILLS.find(s => s.id === o.id).r === 3), top = [...new Set(best.filter(o => o.up && o.lv >= SK_MAX).map(o => SKILLS.find(s => s.id === o.id).n))];
    return { got: out, brag: top.length ? [`🎉 ${user.nick}님이 스킬 뽑기에서 전설 스킬 ${eul(top.slice(0, 3).map(n => `「${n}」`).join(' · '))} 최고 레벨까지 올리셨습니다!`, 1500] : null, back, cost, lvUp: g1.lv > g0.lv ? g1.lv : 0, log: ['skill', `스킬 뽑기 ${n}회 -${cost}${back ? ` +${back}` : ''} ${best.map(o => SKILLS.find(s => s.id === o.id).n).join(', ')}`] };
  },
  // 클래스 바꾸기 (언제든 무료, 황금 던전 안에서만 안 됨): 지금 쓰는 무기가 바뀜
  '/api/class'(c, b, at) {
    if (!own(CLASSES, b.cls)) fail(400, '없는 클래스예요');
    gdgLock(c);
    if (c.hunt && !c.equip?.[b.cls]) fail(400, '사냥 중에는 무기가 없는 직업으로 바꿀 수 없어요');   // 2026-11-25 무기 없으면 공격 못 함
    const rj = c.life?.rjoin;   /* 2026-11-24 레이드 시작 3초 전부터 끝날 때까지 무기(클래스) 바꾸기 금지 (보상을 받으면 풀림) */
    if (rj && c.life.raidGot !== rj && at >= rj - 3000 && at < rj + RAID_R.max + 15e3) fail(400, '⚔️ 레이드 시작 3초 전부터는 무기를 바꿀 수 없어요');
    c.cls = b.cls; c.hp = Math.min(c.hp, derive(c).maxHp);
  },
  // 2026-11-23 🎖️ 전직 · 직업 변경 (전직의 숲 전직관). 처음은 무료, 그 뒤 다른 전직 직업으로 바꾸면 레벨 × 200,000 골드
  // 조건은 바꿀 직업 계열 무기로 잡은 몬스터 수까지 다시 확인. 저장은 play()의 ver 확인으로 한 번만 됨 → 두 번 눌러도 두 번째는 '이미 그 직업'으로 거절 (이중 차감 없음)
  '/api/job/kw'(c, b) {   // 2026-11-23 예전 처치 수 나누기 (처음 한 번만)
    if (!kwNeedAsk(c)) fail(400, '이미 정했어요');
    const how = String(b.how || ''); if (how !== 'even' && !own(KW_CLS, how)) fail(400, '고를 수 없는 방법이에요');
    kwSplit(c, how); return { kw: how };
  },
  '/api/job/pick'(c, b, at) {
    if (!JOB_OPEN) fail(400, '전직은 준비 중이에요');
    if (kwNeedAsk(c)) fail(400, '먼저 예전 처치 수를 어떻게 나눌지 골라 주세요');
    const job = String(b.job || ''); if (!own(JOBS, job)) fail(400, '없는 직업이에요');
    if (JOBS[job].soon && !b._local) fail(400, `${JOBS[job].n}은(는) 추후 업데이트로 열려요`);
    if (JOBS[job].dev && !c._adm) fail(400, `${JOBS[job].n}은(는) 아직 준비 중이에요`);   // 2026-12-03 래피드슈터: 개발자(관리자)만   // 2026-11-23 사용자: 버서커·와일드헌터·서머너 잠금 (테스트 서버에서만 고름)
    townOnly(c); gdgLock(c);
    const J = c.life.jc = { job: '', sk: {}, n: 0, ...(c.life.jc || {}) }; J.sk = { ...(J.sk || {}) };
    const cls0 = JOBS[job].cls; J.by = { ...(J.by || {}) };   // 2026-12-07 계열마다 전직 하나 (life.jc.by)
    if (jobOfCls(c, cls0) === job) fail(400, '이미 그 직업이에요');
    if (c.lv < JOB_REQ.lv) fail(400, `${JOB_REQ.lv}레벨부터 전직할 수 있어요`);
    const cls = JOBS[job].cls, kk = jobKills(c, cls);
    if (kk < JOB_REQ.kills) fail(400, `${CLASSES[cls].n} 무기로 몬스터를 ${JOB_REQ.kills.toLocaleString()}마리 잡아야 해요 (지금 ${kk.toLocaleString()}마리)`);
    const from = jobOfCls(c, cls), cost = jobPickCost(c, job);   // 2026-11-23 사용자: 직업마다 처음 한 번은 무료
    if (cost) spend(c, cost, 'jobG');
    J.had = [...new Set([...jobHad(c), job])];
    J.job = job; J.by[cls] = job; J.n = (J.n || 0) + 1; J.at = at;
    J.sk[job] = (J.sk[job] | 0) | 1;   // 2026-11-23 사용자: 전직하면 Lv.100 스킬은 해금된 채로 받음
    c.cls = cls; c.hp = Math.min(c.hp, derive(c).maxHp);   // 전직한 계열 무기로 바로 바꿔 듦 (전직 스킬이 켜지게)
    return { job, from, cost, log: ['job', `${from ? JOBS[from].n : '첫 전직'} → ${JOBS[job].n}${cost ? ` −${cost}` : ''}`] };
  },
  // 전직 스킬 해금: 그 직업 전직관에서 [스킬 해금]. 레벨이 되는 스킬을 순서대로 모두 (비용 없음, 직업마다 영구 저장)
  '/api/job/unlock'(c, b) {
    if (!JOB_OPEN) fail(400, '전직은 준비 중이에요');
    const j = CLASSES[b.cls] ? jobOfCls(c, b.cls) : jobOf(c); if (!j) fail(400, '먼저 전직해 주세요');   // 2026-12-07 전직관 계열(b.cls)의 전직 스킬
    // 2026-11-23 사용자: 스킬마다 따로 해금 (b.i = 0 Lv.100 · 1 Lv.110, Lv.120은 없앰), 조건은 jobSkReq (스킬 MAX · 전직 뒤 처치 수)
    const i = Number(b.i); if (!Number.isInteger(i) || i < 0 || i >= JOB_SK.length) fail(400, '없는 스킬이에요');
    if (jobSkHas(c, j, i)) fail(400, '이미 배운 스킬이에요');
    const bad = jobSkReq(c, j, i).find(r => !r.ok); if (bad) fail(400, `조건이 모자라요: ${bad.t} (${bad.v.toLocaleString()} / ${bad.need.toLocaleString()})`);
    const J = c.life.jc; J.sk = { ...(J.sk || {}) }; J.sk[j] = (J.sk[j] | 0) | (1 << i);
    return { got: [JOB_SK[i].id], job: j, log: ['job', `${JOBS[j].n} 스킬 해금 ${JOB_SK[i].id}`] };
  },
  // 능력치 프리셋: 바꾸기 · 이름 정하기
  '/api/preset/use'(c, b) {
    const i = Number(b.i); if (!Number.isInteger(i) || i < 0 || i >= PRESETS) fail(400, '없는 프리셋이에요');
    if (i === c.preset) return;
    gdgLock(c);
    const left = (c.life.pAt || 0) + PRESET_CD - Date.now();   // 2026-11-20 10분에 한 번
    if (left > 0) { if (!b.pay) fail(400, `프리셋은 10분에 한 번 바꿀 수 있어요 (${Math.ceil(left / 60e3)}분 뒤)`); spend(c, presetSkipCost(c.lv), 'presetG'); }   // 2026-11-22 골드를 내면 바로
    c.life.pAt = Date.now();
    c.presets[c.preset].s = [c.str, c.dex, c.int, c.luk];
    [c.str, c.dex, c.int, c.luk] = c.presets[i].s; c.preset = i;
    c.points = Math.max(0, totalPoints(c.lv) - spentPoints(c)); c.hp = Math.min(c.hp, derive(c).maxHp);
  },
  // 2026-11-23 스킨 프리셋: 열기(차례로 골드) · 지금 모습 저장 · 이름. 쓰기는 화면이 저장된 모습을 /api/character · /api/aura 로 보냄 (거기서 가진 스킨인지 확인)
  '/api/skinpreset/buy'(c) {
    const P = skinPre(c); if (P.n >= SKIN_PRESET.max) fail(400, '스킨 프리셋을 모두 열었어요');
    const cost = SKIN_PRESET.cost[P.n]; spend(c, cost, 'skpG'); P.n++;
    return { log: ['skin-preset', `${P.n}칸 −${cost}`] };
  },
  '/api/skinpreset/save'(c, b) {
    const P = skinPre(c), i = Number(b.i); if (!Number.isInteger(i) || i < 0 || i >= P.n) fail(400, '열린 프리셋 칸이 아니에요');
    const l = b.l && typeof b.l === 'object' ? b.l : fail(400, '저장할 모습이 없어요'), o = {}, str = v => (typeof v === 'string' ? v.slice(0, 40) : '');
    for (const k of SKIN_PRESET.keys) if (k === 'hatHair') o[k] = l[k] !== false; else if (k === 'acc') o.acc = { g: str(l.acc?.g), b: str(l.acc?.b), c: Number.isInteger(l.acc?.c) ? l.acc.c : '' }; else if (k === 'wsk') { o.wsk = {}; for (const t of ['sword', 'bow', 'staff']) o.wsk[t] = str(l.wsk?.[t]); } else if (k === 'lsk') { o.lsk = {}; for (const [p] of LSK_PARTS) o.lsk[p] = str(l.lsk?.[p]); } else o[k] = str(l[k]);
    P.s[i] = { n: P.s[i]?.n || `스킨 ${i + 1}`, l: o };
  },
  '/api/skinpreset/del'(c, b) {   // 2026-12-06 칸 비우기
    const P = skinPre(c), i = Number(b.i); if (!Number.isInteger(i) || i < 0 || i >= P.n) fail(400, '열린 프리셋 칸이 아니에요');
    P.s[i] = null;
  },
  '/api/skinpreset/name'(c, b) {
    const P = skinPre(c), i = Number(b.i), n = String(b.n || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 8);
    if (!Number.isInteger(i) || i < 0 || i >= P.n) fail(400, '열린 프리셋 칸이 아니에요'); if (!n) fail(400, '이름을 적어 주세요');
    P.s[i] = { ...(P.s[i] || {}), n };
  },
  '/api/preset/name'(c, b) {
    const i = Number(b.i), n = String(b.n || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 10);
    if (!Number.isInteger(i) || i < 0 || i >= PRESETS) fail(400, '없는 프리셋이에요');
    if (!n) fail(400, '이름을 적어 주세요');
    c.presets[i].n = n;
  },
  // 대장간: 장비 칸(슬롯)을 강화. 장비를 바꿔도 강화 단계는 그대로
  '/api/enhance'(c, b, at, out, env, user) {
    /* 2026-12-04 사용자: 사냥 중에도 됨 (퀵 메뉴) */
    const slot = String(b.slot || ''); if (!own(SLOTS, slot)) fail(400, '없는 칸이에요');
    const l = c.enh[slot] || 0; if (l >= ENH_MAX) fail(400, `이미 최대 강화(+${ENH_MAX})예요`);
    if (enhNeed(l) > c.lv) fail(400, `+${l + 1} 강화는 캐릭터 Lv.${enhNeed(l)}부터 할 수 있어요`);   // 2026-11-28 사용자: +21부터 레벨 제한
    const cost = ENH_COST[l]; spend(c, cost, 'enhG'); cntAdd(c, 'enhTry');
    const rate = enhRate(l, derive(c)), ok = Math.random() * 100 < rate;   // 운이 높으면 성공 확률 조금 더 (2026-12-20 사용자: 확률도 기록)
    if (ok) { c.enh[slot] = l + 1; cntAdd(c, 'enhOk'); c.life.cnt.enhMax = Math.max(c.life.cnt.enhMax || 0, l + 1); c.life.enhFs = 0; }
    else { cntAdd(c, 'enhFail'); c.life.enhFs = (c.life.enhFs || 0) + 1; c.life.cnt.enhFsMax = Math.max(c.life.cnt.enhFsMax || 0, c.life.enhFs); }   // 2026-11-23 실패 · 연속 실패 기록   // 실패해도 단계가 떨어지지 않음 (골드만 사라짐)
    c.hp = Math.min(c.hp, derive(c).maxHp);
    const first20 = ok && l + 1 === 20 && !/^(테스트|zz)/.test(user.nick || '') ? 1 : 0;   // 처음 +20 (마을 첫 번째만 settings에 남음)
    const brag = ok && l + 1 >= ENH_BRAG && !/^zz/.test(user.nick || '');   // 2026-11-28 사용자: +25부터는 마을 채팅에 축하 (빨간 알림)
    const after = async () => { if (first20) await env.DB.prepare("INSERT OR IGNORE INTO settings (k, v) VALUES ('first_enh20', ?)").bind(JSON.stringify({ id: user.id, nick: user.nick, slot, at: now() })).run().catch(() => {}); if (brag) await toRooms(env, { act: 'brag', text: `🔨 ${user.nick}님이 ${SLOTS[slot].n} 칸 +${l + 1} 강화에 성공하셨습니다! 축하해 주세요!` }).catch(() => {}); };
    return { ok, slot, lv: c.enh[slot] || 0, ...(first20 || brag ? { after } : {}), log: ['enhance', `${SLOTS[slot].n} 칸 +${l + 1} ${ok ? '성공' : '실패'} -${cost} · 확률 ${+rate.toFixed(2)}%`] };
  },
  '/api/reset-stats'(c) {   // 캐릭터창 → 능력치에서 (사냥 중에도 가능)
    const n = spentPoints(c); if (!n) fail(400, '찍은 포인트가 없어요');
    spend(c, c.lv * 100, 'statResetG');
    c.points += n; c.str = c.dex = c.int = c.luk = 5; c.hp = Math.min(c.hp, derive(c).maxHp);
    return { n, log: ['reset-stats', String(n)] };
  },
  // 자동 생활 켜기 · 끄기 · 정산 (정산은 play()가 매번 함)
  '/api/auto/start'() {},   // 예전 자동 생활 (더는 시간으로 쌓지 않음)
  '/api/auto/stop'(c) { if (c.life.auto) c.life.auto.on = 0; return { log: ['auto', 'off'] }; },
  '/api/auto/sync'() {},
  // 레이드 참가 (정각 30초 모집 중에만). 체력은 가득 채워서 시작
  async '/api/raid/join'(c, b, at, out, env, user) {
    if (!c.equip?.[c.cls || 'sword']) fail(400, '무기를 끼지 않아 공격할 수 없어요. 캐릭터창 → 장비에서 무기를 끼워 주세요');   /* 2026-11-25 무기 없으면 못 들어감 */    /* 2026-11-24 사용자: 수락은 신청만 → 사냥은 계속, 시작 5초 전에 화면이 사냥터를 나와 레이드로 감 (예전 townOnly 뺌) */
    const D = raidDerive(c), dps = raidDps(D);   // 2026-11-24 기간제 버프 없이 (화면 레이드 전투와 같은 값)
    const look = lookOf(c);
    const res = await raidDO(env).fetch('https://raid/join', { method: 'POST', body: JSON.stringify({ start: Number(b.start), uid: user.id, nick: user.nick, lv: c.lv, dps, maxHp: D.maxHp, def: Math.round(D.def || 0), mdef: Math.round(D.mdef || 0), look }) });   /* 2026-11-25 def·mdef: 약한 공격 피해를 평균 방어력과 비교 */
    const j = await res.json(); if (!res.ok) fail(400, j.error || '참여하지 못했어요');
    c.hp = D.maxHp; c.life.rjoin = j.start;   // 2026-11-24 무기 바꾸기 잠금용
    const jobQuit = c.jobAt ? GAME['/api/job/quit'](c, {}, at) : null;   // 2026-11-21 레이드에 가면 카페 알바는 그만둠 (그때까지 온 손님 팁만)
    return { raid: { start: j.start, n: j.n, dps, boss: j.boss }, jobQuit };
  },
  // 2026-11-21 빙고 참가 (2분 모집 중에만). 겉모습은 빙고 레이스 맵에서 다른 사람에게 보이게
  // 2026-11-23 💰 잭팟 레이드 참가 (누구나, 끝나기 3초 전까지). 당첨자는 저절로 들어가 있음
  async '/api/jack/join'(c, b, at, out, env, user) {
    if (!c.equip?.[c.cls || 'sword']) fail(400, '무기를 끼지 않아 공격할 수 없어요. 캐릭터창 → 장비에서 무기를 끼워 주세요');   /* 2026-11-25 무기 없으면 못 들어감 */ 
    const look = lookOf(c);
    const res = await jackDO(env).fetch('https://jack/join', { method: 'POST', body: JSON.stringify({ start: Number(b.start), uid: user.id, nick: user.nick, look }) });
    const j = await res.json(); if (!res.ok) fail(400, j.error || '참여하지 못했어요');
    /* 2026-11-24 사냥 중에도 신청만 받음 (시작 시각에 화면이 사냥터를 나와 잭팟 맵으로 감) */
    const jobQuit = c.jobAt ? GAME['/api/job/quit'](c, {}, at) : null;
    return { jack: { start: j.start, end: j.end, n: j.n, win: j.win || 0 }, jobQuit };
  },
  // 2026-12-22 🌀 미로 (가칭): 관리자가 열면 누구나 신청 (2026-12-24 사용자, 테스트 서버는 가상 참가자도)
  async '/api/maze/join'(c, b, at, out, env, user) {
    const [A0, P0] = await mazeSt(env), inP = P0.open === Number(b.start), other = inP ? A0 : P0;
    const res = await (inP ? mazePubDO : mazeDO)(env).fetch('https://maze/join', { method: 'POST', body: JSON.stringify({ start: Number(b.start), uid: user.id, nick: user.nick, look: lookOf(c) }) });
    const j = await res.json(); if (!res.ok) fail(400, j.error || '참여하지 못했어요');
    if (other.open) await (inP ? mazeDO : mazePubDO)(env).fetch('https://maze/leave', { method: 'POST', body: JSON.stringify({ uid: user.id }) });
    const jobQuit = c.jobAt ? GAME['/api/job/quit'](c, {}, at) : null;
    return { maze: { start: j.start, seed: j.seed, n: j.n }, jobQuit };
  },
  // 끝나면: 탈출했으면 가진 보상을 그대로 (고급 자원 · 전설 물고기/작물 · 뽑기권), 이벤트 코인 = 못 나가면 10 · 나가면 10 + 보상마다 5 + 없앤 골렘마다 20
  async '/api/maze/claim'(c, b, at, out, env, user) {
    const start = Number(b.start); if (c.life.mzGot === start || c.life.mzGotP === start) fail(400, '이미 받았어요');
    const res = await (await mazeRoom(env, start)).fetch(`https://maze/result?start=${start}&uid=${user.id}`), j = await res.json(); if (!res.ok) fail(400, j.error || '기록이 없어요');
    const L = c.life, M = j.me, esc = M.st === 'esc', got = [];
    if (j.pub) L.mzGotP = start; else L.mzGot = start; cntAdd(c, 'mzPlay');   /* 방마다 따로 (번갈아 해도 두 번 못 받게) */ if (esc) cntAdd(c, 'mzEsc');
    if (esc) for (const x of M.bag || []) {
      if (x.k === 'm') { matAdd(c, x.id, x.n); got.push(x); }
      else if (x.k === 't' && MAZE_TK[x.id]) { const t = L.mzt = { ...(L.mzt || {}) }; t[x.id] = (t[x.id] || 0) + (x.n || 1); got.push(x); }
      else if (x.k === 'g' && MAZE_LOOT.some(q => q[1] === 'g:' + x.id)) { giftGive(c, { k: x.id, n: x.n }, at); got.push(x); }
      else if (x.k === 'lf') { (L.fbag ||= []).push({ k: L.fbk = (L.fbk || 0) + 1, id: x.id, len: x.v, p: x.p, at }); got.push(x); }
      else if (x.k === 'lc') { (L.farm.bag ||= []).push({ k: L.farm.seq = (L.farm.seq || 0) + 1, id: x.id, g: x.v, p: x.p, at }); got.push(x); }
    }
    const items = esc ? (M.bag || []).length + (M.shN | 0) : 0, xm = xmMul(start, 'mini'), coin = mzCoin(esc, items, M.kill, j.pub) * xm;
    L.bgc = Math.max(0, (L.bgc | 0) + coin); cntAdd(c, 'mzGolem', M.kill | 0);
    return { maze: { xm, st: M.st, got, items, kill: M.kill | 0, coin, list: j.list, n: j.n, esc: j.esc }, log: ['maze', `${M.st} ${items} ${coin}`] };
  },
  // 🎄 선물 상자 열기 {h 상자가 내려온 시간 번호, i 몇 번째 상자}: 한 번에 XMAS.box.max개까지, 내용은 여는 순간 서버가 정함
  async '/api/letters/claim'(c, b, at, out, env, user) {   // 2026-12-25 ✉️ 쪽지에 든 이벤트 코인 받기 (기한 없음, 캐릭터 저장과 한 batch → 두 번 못 받음)
    const id = Math.floor(+b.id) || 0, l = await env.DB.prepare('SELECT coin, got_at FROM letters WHERE id = ? AND uid = ?').bind(id, user.id).first();
    if (!l || !(l.coin > 0)) fail(400, '받을 것이 없는 쪽지예요'); if (l.got_at) fail(400, '이미 받았어요');
    c.life.bgc = (c.life.bgc | 0) + l.coin;
    return { letterGot: { id, coin: l.coin }, tx: [env.DB.prepare('UPDATE letters SET got_at = ?, read_at = CASE WHEN read_at = 0 THEN ? ELSE read_at END WHERE id = ? AND uid = ? AND got_at = 0').bind(at, at, id, user.id), env.DB.prepare('INSERT INTO mk_g_mail (x) SELECT 1 WHERE changes() = 0')], log: ['letter-coin', `#${id} 이벤트 코인 +${l.coin}`] };
  },
  '/api/xmas/box'(c, b, at) {
    townOnly(c); const h = Number(b.h), i = Number(b.i), B = XMAS.box, D = Number.isSafeInteger(h) ? xmDrop(h * 3600e3) : null, L = c.life;
    if (!D || !Number.isInteger(i) || i < 0 || i >= B.n || at < D.start || at > D.end + 15e3) fail(400, '선물 상자가 이미 사라졌어요');
    const X = L.xmB?.h === h ? L.xmB : { h, o: [] }; if (X.o.includes(i)) fail(400, '이미 연 상자예요'); if (X.o.length >= B.max) fail(400, `이번 선물은 ${B.max}개를 다 열었어요. 다음 상자를 기다려 주세요`);
    const no = XM_SANTA.map(x => x[0]).filter(k => !c.hats.includes(k)); if (b._xg?.k === 'santa' && !no.length) b._xg = null;
    let G = b._xg ||= xmGiftRoll(!no.length);
    if (G.k === 'santa') {   // 산타 세트: 없는 부위 하나 (다 모은 사람에게는 산타가 안 뽑힘). 다시 시도해도 같은 부위
      if (!no.includes(b._xs)) b._xs = no[Math.floor(Math.random() * no.length)];
      G = { k: 'santa', g: 's', n: 1, sk: b._xs };
    }
    giftGive(c, G, at);
    L.xmB = { h, o: [...X.o, i] }; cntAdd(c, 'xmBox');
    return { xmBox: { ...G, i, left: B.max - L.xmB.o.length }, log: ['xmas-box', `${G.sk || G.k}×${G.n}`] };
  },
  // 미로 뽑기권: 이벤트 상점 뽑기와 같은 결과 (코인 대신 뽑기권 1장)
  '/api/maze/use'(c, b, at, out, env, user) {
    const k = String(b.k || ''), t = c.life.mzt || {}; if (!MAZE_TK[k]) fail(400, '없는 뽑기권이에요'); if (!(t[k] > 0)) fail(400, '뽑기권이 없어요');
    const n = Math.max(1, Math.min(99, Math.floor(+b.n || 1), t[k]));
    if (n > 1) {   // 2026-12-26 사용자: 여러 장 한꺼번에 (한 장씩 같은 굴림, 결과는 b._mm에 기억해서 저장을 다시 해도 같음). 가방이 꽉 차면 거기까지만 씀
      const B = b._mm ||= Array.from({ length: n }, () => ({ k, _free: 1 })), many = [];
      for (const q of B) { try { const r = GAME['/api/event/buy'](c, q, at); many.push({ lg: r.lg, pbox: r.pbox, lbox: r.lbox }); } catch (e) { if (!many.length) throw e; break; } }
      c.life.mzt = { ...t, [k]: t[k] - many.length };
      const S = {}; for (const m of many) { const x = m.lg || m.pbox || m.lbox; S[m.lg ? x.id : x.k] = (S[m.lg ? x.id : x.k] || 0) + (m.lg ? 1 : x.n); }
      return { ev: k, many, brag: drawBrag(user, k, many), log: ['maze-tk', `${k}×${many.length} ${Object.entries(S).map(([i, q]) => `${i}:${q}`).join(' ')}`.slice(0, 600)] };
    }
    const r = GAME['/api/event/buy'](c, { ...b, k, _free: 1 }, at); c.life.mzt = { ...t, [k]: t[k] - 1 }; r.log = ['maze-tk', k]; r.brag = drawBrag(user, k, [r]); return r;
  },
  async '/api/jump/join'(c, b, at, out, env, user) {   // 2026-11-24 점프 레이스 참여 (빙고와 같음). 2026-12-03 사용자: 신청만 (사냥 · 던전 그대로, 시작할 때 화면이 데려감)
    const res = await jumpDO(env).fetch('https://jump/join', { method: 'POST', body: JSON.stringify({ start: Number(b.start), uid: user.id, nick: user.nick, look: lookOf(c) }) });
    const j = await res.json(); if (!res.ok) fail(400, j.error || '참여하지 못했어요');
    const jobQuit = c.jobAt ? GAME['/api/job/quit'](c, {}, at) : null;
    return { jump: { start: j.start, seed: j.seed, n: j.n }, jobQuit };
  },
  // 점프 레이스 끝: 칭호 · 뱃지용 기록만 (사용자: 보상은 칭호 · 뱃지만). cnt.jumpPlay 참여 · jumpClear 완주 · jump1 1위 · jumpBest 가장 빠른 완주(ms)
  async '/api/jump/claim'(c, b, at, out, env, user) {
    const start = Number(b.start); if (c.life.jpGot === start) fail(400, '이미 기록했어요');
    const res = await jumpDO(env).fetch(`https://jump/result?start=${start}&uid=${user.id}`), j = await res.json(); if (!res.ok) fail(400, j.error || '기록이 없어요');
    c.life.jpGot = start; cntAdd(c, 'jumpPlay');
    const rank = Math.max(0, j.rank | 0), cn = c.life.cnt;
    if (rank) { cntAdd(c, 'jumpClear'); if (rank === 1) cntAdd(c, 'jump1'); if (j.time) cn.jumpBest = cn.jumpBest ? Math.min(cn.jumpBest, j.time) : j.time; }
    const xm = xmMul(start, 'mini'), coin = (j.pub ? pubCoin(rank, j.n) : JUMP_COIN(rank)) * xm; c.life.bgc = Math.max(0, (c.life.bgc | 0) + coin);   // 2026-11-26 사용자: 점프 레이스 이벤트 코인
    return { jump: { xm, pub: j.pub ? 1 : 0, rank, coin, high: j.high || 0, n: j.n, wins: j.wins, time: j.time || 0, clears: cn.jumpClear || 0, plays: cn.jumpPlay || 0 }, log: ['jump', rank ? `${rank}위` : `높이 ${j.high}%`], chron: rank === 1 ? ['jump', `점프 레이스 1위! (${j.n}명 중)`] : null };
  },
  // 2026-11-29 ⚔️ 채팅 배틀: 사우나에 있는 사람만 참가 · 취소 (보상 없음, 캐릭터는 안 바뀜)
  async '/api/battle/join'(c, b, at, out, env, user) {
    if (!c.life.sau) fail(400, '채팅 배틀은 사우나에서만 참가할 수 있어요');
    const res = await battleDO(env).fetch('https://battle/join', { method: 'POST', body: JSON.stringify({ uid: user.id, nick: user.nick, look: lookOf(c) }) }), j = await res.json(); if (!res.ok) fail(400, j.error || '참가하지 못했어요');
    return { battle: j };
  },
  async '/api/battle/leave'(c, b, at, out, env, user) {
    const res = await battleDO(env).fetch('https://battle/leave', { method: 'POST', body: JSON.stringify({ uid: user.id }) }), j = await res.json(); if (!res.ok) fail(400, j.error || '취소하지 못했어요');
    return { battle: j };
  },
  // 2026-12-12 사용자: 미니 게임 센터에서 누구나 빙고 레이스 · 넘버 러시를 엶 (2분 모집 · 5명 이상이면 시작 · 끝나고 1분 뒤부터 다시). 진행은 김치복 캐릭터 (관리자 열기와 같음)
  async '/api/mini/open'(c, b, at, out, env, user) {
    const g = b.g === 'nr' ? 'nr' : b.g === 'jump' ? 'jump' : b.g === 'rps' ? 'rps' : b.g === 'maze' ? 'maze' : 'bingo';   /* 2026-12-25 사용자: 미로도 (순한 보상) */
    /* 2026-12-19 사용자: 역전! 가위바위보도 누구나 열기 (공개) */   /* 2026-12-19 역전! 가위바위보 */   // 2026-12-13 점프 레이스도
    if (b._mo) return { mini: b._mo, log: ['mini', g] };   // 저장이 겹쳐 다시 불려도 두 번 열지 않게
    {   // 2026-12-12 사용자: 빙고 레이스 · 넘버 러시 · 점프 레이스 중 하나가 모집 · 진행 중이면 다른 것도 못 열고, 1분 쉬는 시간도 같이
      const ST = { bingo: [quizDO, 'quiz', '빙고 레이스'], nr: [nrDO, 'nr', '넘버 러시'], jump: [jumpDO, 'jump', '점프 레이스'], rps: [rpsDO, 'rps', '역전! 가위바위보'], maze: [mazePubDO, 'maze', '미로'] };
      for (const k in ST) {
        if (k === g) continue;
        const [D, h, on] = ST[k], o = await D(env).fetch(`https://${h}/state`).then(r => r.json()).catch(() => ({}));
        if (o.open || o.run) fail(400, `지금 ${on}가 진행 중이라 열 수 없어요`);
        if (o.cd && Date.now() < o.cd) fail(400, `${Math.ceil((o.cd - Date.now()) / 1000)}초 뒤에 다시 열 수 있어요`);
      }
    }
    const ku = await env.DB.prepare("SELECT c.* FROM characters c JOIN users u ON u.id = c.user_id WHERE u.nick = '김치복'").first(), host = ku ? { n: '김치복', ...lookRow(ku) } : null;
    const res = await (g === 'maze' ? mazePubDO(env).fetch('https://maze/force', { method: 'POST', body: JSON.stringify({ pub: 1, by: user.nick }) }) : g === 'nr' ? nrDO(env).fetch('https://nr/force', { method: 'POST', body: JSON.stringify({ host, pub: 1, by: user.nick }) })
      : g === 'jump' ? jumpDO(env).fetch('https://jump/force', { method: 'POST', body: JSON.stringify({ pub: 1, by: user.nick }) })
      : g === 'rps' ? rpsDO(env).fetch('https://rps/force', { method: 'POST', body: JSON.stringify({ pub: 1, by: user.nick }) })
      : quizDO(env).fetch('https://quiz/force', { method: 'POST', body: JSON.stringify({ host, need: 1, pub: 1, by: user.nick }) }));
    const j = await res.json(); if (!res.ok) fail(400, j.error || '열 수 없어요');
    await toRooms(env, { act: g === 'nr' ? 'nrush' : g, start: j.start, pub: 1, by: user.nick });   /* rps는 act 'rps' */
    b._mo = { g, start: j.start };
    if (g === 'maze' && b._local && !b.noNpc) await mazeTestNpc(env, j.start, mazePubDO);
    if (g === 'rps' && b._local) await rpsTestNpc(env, j.start);   /* (누구나 열기는 테스트 서버에서만 — 위에서 막음) */   /* 테스트 서버만 가상 참가자 10명 */
    return { mini: b._mo, log: ['mini', g] };
  },
  async '/api/rps/join'(c, b, at, out, env, user) {   // 2026-12-19 ✊ 역전! 가위바위보 신청 (시작하면 화면이 데려감)
    const res = await rpsDO(env).fetch('https://rps/join', { method: 'POST', body: JSON.stringify({ start: Number(b.start), uid: user.id, nick: user.nick, look: lookOf(c) }) });
    const j = await res.json(); if (!res.ok) fail(400, j.error || '참여하지 못했어요');
    const jobQuit = c.jobAt ? GAME['/api/job/quit'](c, {}, at) : null;
    return { rps: { start: j.start, n: j.n }, jobQuit };
  },
  // 역전! 가위바위보 보상: 다른 미니 게임과 같은 순위별 이벤트 코인 (우승 1 · 준우승 2 · 준결승 3 · 8강 5 …). 모든 판에서 직접 골라야 (안 고르면 무작위 → 보상 없음)
  // 기록 = cnt.rpsPlay · rpsWin · rpsTop3 · rpsMw(이긴 경기) · rpsRev(한 경기 최다 역전)
  async '/api/rps/claim'(c, b, at, out, env, user) {
    const start = Number(b.start); if (c.life.rpsGot === start) fail(400, '이미 보상을 받았어요');
    const res = await rpsDO(env).fetch(`https://rps/result?start=${start}&uid=${user.id}`), j = await res.json(); if (!res.ok) fail(400, j.error || '기록이 없어요');
    const ok = j.tot > 0 && j.dir >= j.tot, rank = Math.max(0, j.place | 0), ko = ok && rank > 2 && j.by && j.by === j.win ? rpsKo(j.n, j.pub) : 0, wc = ok && j.pub ? RPS.winC * (j.mw | 0) : 0, xm = xmMul(start, 'mini'), coin = ok ? ((j.pub ? pubCoin(rank, j.n) : nrCoins(rank)) + wc + ko) * xm : 0;   /* 2026-12-21 이긴 경기마다 +winC (누구나 연 판) */   /* 2026-12-19 나를 이긴 사람이 우승 = 보너스 (결승에서 진 준우승은 빼기 — 우승자와 같은 코인이 됐음) */
    c.life.bgc = Math.max(0, (c.life.bgc | 0) + coin); c.life.rpsGot = start;
    cntAdd(c, 'rpsPlay'); if (rank === 1) cntAdd(c, 'rpsWin'); if (rank && rank <= 3) cntAdd(c, 'rpsTop3'); if (j.mw) cntAdd(c, 'rpsMw', j.mw | 0);
    const cn = c.life.cnt; cn.rpsRev = Math.max(cn.rpsRev || 0, j.rev | 0);
    return { rps: { xm, pub: j.pub ? 1 : 0, rank, coin, ok, ko: ko * xm, wc: wc * xm, koN: ko ? j.byN : '', dir: j.dir, tot: j.tot, n: j.n, mw: j.mw, rev: j.rev, have: c.life.bgc, plays: cn.rpsPlay || 0, wins: cn.rpsWin || 0, list: j.list || [] }, log: ['rps', `${rank}위`],
      chron: rank === 1 && j.n > 1 ? ['rps', `역전! 가위바위보 우승! (${j.n}명 중)`] : null };
  },
  async '/api/nrush/join'(c, b, at, out, env, user) {   // 2026-12-11 🔢 넘버 러시 신청 (빙고처럼 신청만, 시작하면 화면이 데려감)
    const res = await nrDO(env).fetch('https://nr/join', { method: 'POST', body: JSON.stringify({ start: Number(b.start), uid: user.id, nick: user.nick, look: lookOf(c) }) });
    const j = await res.json(); if (!res.ok) fail(400, j.error || '참여하지 못했어요');
    const jobQuit = c.jobAt ? GAME['/api/job/quit'](c, {}, at) : null;
    return { nrush: { start: j.start, n: j.n }, jobQuit };
  },
  // 넘버 러시 보상: 빙고 · 점프와 같은 순위별 이벤트 코인 (같은 점수 = 같은 순위). 직접 고른 라운드가 NR.direct번 이상이어야
  // 기록 = cnt.nrPlay · nrWin · nrTop3 · nrBest(최고 최종 점수) · nrX10 · nrX0
  async '/api/nrush/claim'(c, b, at, out, env, user) {
    const start = Number(b.start); if (c.life.nrGot === start) fail(400, '이미 보상을 받았어요');
    const res = await nrDO(env).fetch(`https://nr/result?start=${start}&uid=${user.id}`), j = await res.json(); if (!res.ok) fail(400, j.error || '기록이 없어요');
    const ok = j.dir >= NR.direct, rank = Math.max(0, j.rank | 0), xm = xmMul(start, 'mini'), coin = ok ? (j.pub ? pubCoin(rank, j.n) : nrCoins(rank)) * xm : 0;   // 2026-12-12 누구나 연 판 = 1위 참가자 수 … 꼴찌 1
    c.life.bgc = Math.max(0, (c.life.bgc | 0) + coin); c.life.nrGot = start;
    cntAdd(c, 'nrPlay'); if (rank === 1) cntAdd(c, 'nrWin'); if (rank && rank <= 3) cntAdd(c, 'nrTop3'); if (j.x10) cntAdd(c, 'nrX10'); if (j.x0) cntAdd(c, 'nrX0');
    const cn = c.life.cnt; cn.nrBest = Math.max(cn.nrBest || 0, j.score | 0);
    return { nrush: { xm, pub: j.pub ? 1 : 0, rank, coin, ok, dir: j.dir, need: NR.direct, score: j.score, n: j.n, h: j.h, have: c.life.bgc, plays: cn.nrPlay || 0, wins: cn.nrWin || 0, list: j.list || [] }, log: ['nrush', `${rank}위 ${j.score}점`],
      chron: rank === 1 && j.n > 1 ? ['nrush', `넘버 러시 1위! (${j.n}명 중 · ${j.score}점)`] : null };
  },
  async '/api/bingo/join'(c, b, at, out, env, user) {   // 2026-12-03 사용자: 수락하면 마을로 와져서 전리품 던전이 끝났음 → 신청만 (시작할 때 화면이 데려감)
    const look = lookOf(c);
    const res = await quizDO(env).fetch('https://quiz/join', { method: 'POST', body: JSON.stringify({ start: Number(b.start), uid: user.id, nick: user.nick, look }) });
    const j = await res.json(); if (!res.ok) fail(400, j.error || '참여하지 못했어요');
    const jobQuit = c.jobAt ? GAME['/api/job/quit'](c, {}, at) : null;   // 빙고도 같음
    return { bingo: { start: j.start, n: j.n }, jobQuit };
  },
  // 빙고 레이스 보상: 순위별 고정 이벤트 코인. 빙고를 못 하면 0
  // 기록 = cnt.bingoPlay(참여) · cnt.bingo(빙고 성공) · cnt.bingo1(1위) · cnt.bingoTop3(3위 안) · cnt.bingoBest(가장 좋은 순위)
  async '/api/bingo/claim'(c, b, at, out, env, user) {
    const start = Number(b.start); if (c.life.bgGot === start) fail(400, '이미 보상을 받았어요');
    const res = await quizDO(env).fetch(`https://quiz/result?start=${start}&uid=${user.id}`), j = await res.json(); if (!res.ok) fail(400, j.error || '기록이 없어요');
    const rank = Math.max(0, j.rank | 0), xm = xmMul(start, 'mini'), coin = (j.pub ? pubCoin(rank, j.n) : bingoCoins(rank)) * xm;   // 2026-12-12 누구나 연 판 = 1위 참가자 수 … 꼴찌 1
    c.life.bgc = Math.max(0, (c.life.bgc | 0) + coin); c.life.bgGot = start;
    cntAdd(c, 'bingoPlay');
    const cn = c.life.cnt;
    if (rank) { cntAdd(c, 'bingo'); if (rank === 1) cntAdd(c, 'bingo1'); if (rank <= 3) cntAdd(c, 'bingoTop3'); cn.bingoBest = cn.bingoBest ? Math.min(cn.bingoBest, rank) : rank; }
    return { bingo: { xm, pub: j.pub ? 1 : 0, need: j.need || 1, rank, coin, have: c.life.bgc, n: j.n, wins: j.wins, calls: j.calls, total: cn.bingo || 0, plays: cn.bingoPlay || 0 }, log: ['bingo', rank ? `${rank}위` : '빙고 못 함'],
      chron: rank === 1 ? ['bingo', `빙고 레이스 1위! (${j.n}명 중)`] : null };
  },
  // 레이드 보상: 레이드 방에서 기록을 읽고 → 골드·경험치 + 확률로 전용 스킨. life.raidGot 으로 한 번만
  async '/api/raid/claim'(c, b, at, out, env, user) {
    const raidStat = (c, j) => { if (j.dmg > 0) cntAdd(c, 'raidDmg', Math.round(j.dmg)); if (j.rank === 1 && j.n > 1) cntAdd(c, 'raidMvp'); };   // 2026-11-23 세부 기록
    const start = Number(b.start); if (!Number.isFinite(start)) fail(400, '잘못된 요청이에요');
    if (c.life.raidGot === start) fail(400, '이미 보상을 받았어요');
    const res = await raidDO(env).fetch(`https://raid/result?start=${start}&uid=${user.id}`), j = await res.json();
    if (!res.ok) fail(res.status, j.error || '보상을 받지 못했어요');
    if (j.fail) { c.life.raidGot = start; raidStat(c, j); return { raid: { fail: 1, cut: j.cut, boss: j.boss, n: j.n, dmg: j.dmg, rank: j.rank }, log: ['raid-fail', j.boss] }; }   // 2026-11-22 5분 안에 못 잡음 / 강제 종료 → 보상 없음
    const D = derive(c), RW = raidReward(c.lv), m = (j.dead ? RAID.deadMul : 1) * (.85 + .3 * Math.min(1, j.share * j.n)) * raidCrowd(j.n10 ?? j.n) * (j.n === 1 ? RAID.solo : 1);   // 2026-11-21 혼자 잡으면 조금 적게 (RAID.solo)
    const xm = xmMul(start, 'raid');   // 🎄 크리스마스: 골드 · 경험치 · 스킨 · 거울 조각 2배 (레이드가 시작한 시각 기준)
    let gold = Math.round(raidGold(c.lv, j.rank) * (j.dead ? RAID.deadMul : 1)) * xm; /* 2026-11-25 사용자: 쓰러지면 골드도 50% */ const rankMul = raidRankMul(j.rank); /* 2026-11-24 골드 = 레벨 × 66,000 × 순위 배율 (인원·혼자·골드 효과는 골드에 안 씀, 경험치는 그대로) */ let exp = Math.round(raidExpPure(c) * m) * xm;
    let skin = null, skinLv = 0, skinN = 0; const skins = [];
    if (j.boss === 'mirror') {   // 2026-12-04 사용자: 거울 마녀는 스킨 대신 거울 조각 (1개 + 30% 확률로 1개 더)
      const n = (1 + (Math.random() < MW_SKIN.drop2 ? 1 : 0)) * xm; c.life.mws = (c.life.mws | 0) + n; cntAdd(c, 'mwsGot', n);
      const gx = giveExp(c, exp); if (gx.gold) { gold += gx.gold; exp = 0; } c.gold += gold - gx.gold; cntAdd(c, 'raidG', gold); c.life.raidGot = start; cntAdd(c, 'raid'); raidStat(c, j); c.hp = D.maxHp; c.hpAt = at;
      return { raid: { xm, boss: j.boss, gold, exp, up: gx.up, shard: n, skins: [], rankMul, crowd: Math.round((raidCrowd(j.n10 ?? j.n) - 1) * 100), solo: j.n === 1 ? Math.round((1 - RAID.solo) * 100) : 0, dead: j.dead, rank: j.rank, n: j.n, dmg: j.dmg }, log: ['raid', `${gold} ${exp} 거울조각${n}`],
        chron: ['raid', `${RAID_BOSS[j.boss]?.n || '레이드'} 레이드에 성공했어요!`] };
    }
    // 2026-11-18 전용 스킨은 무조건 1개, RAID.drop2 확률로 2개. 세트 6부위 중 하나씩. 이미 있으면 개수가 늘어 레벨이 오름
    const nDrop = (1 + (Math.random() < RAID.drop2 ? 1 : 0)) * xm;
    for (let i = 0; i < nDrop; i++) {
      const all = raidSet(RAID_BOSS[j.boss]?.set || 'rdragon').filter(k => rskLv(rskCount(c, k)) < RSK.max);
      if (!all.length) { gold += Math.round(RW.gold * .5); continue; }   // 전부 최고 레벨이면 골드로
      const k = all[Math.floor(Math.random() * all.length)], rsk = c.life.rsk || (c.life.rsk = {});
      if (!c.hats.includes(k)) { c.hats.push(k); rsk[k] = 1; } else rsk[k] = rskCount(c, k) + 1;
      skins.push({ skin: k, lv: rskLv(rsk[k]), n: rsk[k] });
    }
    if (skins[0]) ({ skin, lv: skinLv, n: skinN } = skins[0]);
    const gx = giveExp(c, exp); if (gx.gold) { gold += gx.gold; exp = 0; } /* 2026-11-28 최고 레벨이면 경험치 몫도 골드 */ c.gold += gold - gx.gold; cntAdd(c, 'raidG', gold); const up = gx.up; c.life.raidGot = start; cntAdd(c, 'raid'); raidStat(c, j); c.hp = D.maxHp; c.hpAt = at;
    return { raid: { xm, boss: j.boss, gold, exp, up, skin, skinLv, skinN, skins, rankMul, crowd: Math.round((raidCrowd(j.n10 ?? j.n) - 1) * 100), solo: j.n === 1 ? Math.round((1 - RAID.solo) * 100) : 0, dead: j.dead, rank: j.rank, n: j.n, dmg: j.dmg }, log: ['raid', `${gold} ${exp} ${skins.map(x => x.skin).join(' ')}`.trim()],
      chron: ['raid', `${RAID_BOSS[j.boss]?.n || '레이드'} 레이드에 성공했어요!`] };   // 2026-11-20 마을 소식에서는 한 레이드를 한 줄로 묶어 보여 줌 (news)
  },
  // 스킨샵 (겉모습만, 현금 결제 없음)
  // 2026-11-25 생활 2단계: 도끼 · 곡괭이 올리기 (벌목소 · 채석장) — 골드 + 재료 + 그 분야 생활 레벨
  '/api/tool/up'(c, b) {
    const k = String(b.k || ''); if (!Object.hasOwn(TOOL_KIND, k)) fail(400, '잘못된 요청이에요');
    const N = toolNext(c, k); if (N.max) fail(400, '이미 최고 레벨이에요'); if (N.lock) fail(400, N.lock);
    const bad = N.need.find(x => !x[3]); if (bad) fail(400, `${bad[0]}이(가) 모자라요 (${bad[1].toLocaleString()} / ${bad[2].toLocaleString()})`);
    spend(c, N.next.gold, 'toolG'); toolPay(c, N.next);
    const T = c.life.tool && typeof c.life.tool === 'object' ? c.life.tool : (c.life.tool = {}); T[k] = (T[k] || 0) + 1;
    return { tool: { k, tier: T[k] + 1 }, log: ['tool', `${TOOL_KIND[k].n} ${T[k] + 1}단계`] };
  },
  // 생활 도구 스킨: 사기 (스킨샵) · 쓰기/벗기
  async '/api/craft/order'(c, b, at, out, env, user) { if (REC_BY_W[String(b.r || '')]?.furn) b._fn = (await env.DB.prepare("SELECT COUNT(*) n FROM mk_items WHERE owner = ? AND state IN ('bag', 'stored') AND substr(tpl, 1, 5) = 'furn_'").bind(user.id).first())?.n || 0; const r = craftOrderH(c, b, at); spend(c, r._spend, 'craftG'); delete r._spend; return r; },   // 2026-11-25 생활 4단계
  '/api/craft/cancel'(c, b, at) { return craftCancelH(c, b, at); },
  '/api/craft/move'(c, b, at) { return craftMoveH(c, b, at); },   // 2026-12-21 제작 현황 끌어서 순서 바꾸기
  '/api/alba/start'(c, b, at) { return albaStartH(c, b, at); },   // 2026-12-05 🧑‍🔧 제작소 알바 (craft.js)
  '/api/alba/stop'(c, b) { return albaStopH(c, b); },
  '/api/alba/claim'(c, b, at) { return albaClaimH(c, b, at); },
  '/api/craft/dev/skip'(c, b) { return craftSkipH(c, b); },
  '/api/craft/claim'(c, b, at, out, env, user) { return craftClaimH(c, b, at, out, env, user); },
  '/api/acc/slot'(c, b) { const r = accSlotH(c, b); spend(c, r._spend, 'accSlotG'); delete r._spend; return r; },
  '/api/acc/equip'(c, b, at, out, env, user) { return accEquipH(c, b, at, out, env, user); },
  '/api/acc/auto'(c, b, at, out, env, user) { return accAutoH(c, b, at, out, env, user); },   // 2026-12-22 ✨ 자동 장착
  '/api/acc/unequip'(c, b, at, out, env, user) { return accUnequipH(c, b, at, out, env, user); },
  '/api/acc/dismantle'(c, b, at, out, env, user) { return accDismantleH(c, b, at, out, env, user); },
  '/api/acc/extend'(c, b, at, out, env, user) { return accExtendH(c, b, at, out, env, user); },
  '/api/guild/npc/give'(c, b) {   // 2026-12-16 🏪 길드 납품소: 하급 자원 납품 → 납품 포인트 (life.gnp)
    const L = c.life, give = b.items && typeof b.items === 'object' ? b.items : {}; let pts = 0, n = 0; const got = {};
    for (const [id, q0] of Object.entries(give)) { const per = GUILD_NPC.pts[id]; if (!per || !Object.hasOwn(GUILD_NPC.pts, id)) fail(400, '납품할 수 없는 물건이에요');
      const q = Math.floor(+q0 || 0); if (q <= 0) continue; const bag = id === 'wood' || id === 'stone' ? (L.res ||= {}) : (L.mat ||= {}), have = Math.floor(bag[id] || 0);
      if (q > have) fail(400, `${MAT_BY[id]?.n || id}이(가) 모자라요 (가진 것 ${have}개)`); bag[id] = have - q; if (!bag[id] && bag !== L.res) delete bag[id]; pts += q * per; n += q; got[id] = q; }
    if (!n) fail(400, '납품할 수량을 넣어 주세요'); L.gnp = (L.gnp || 0) + pts; cntAdd(c, 'gnpGive', n); cntAdd(c, 'gnpPts', pts);
    return { npcGive: { n, pts, items: got, total: L.gnp }, log: ['guild-npc', `납품 ${n}개 → ${pts}점`] };
  },
  '/api/guild/npc/buy'(c, b, at) {   // 납품 포인트 → 특수 주괴 (일주일 7개까지)
    const L = c.life, S = GUILD_NPC.shop.find(x => x.id === String(b.id || '')); if (!S) fail(400, '없는 물건이에요'); const q = Math.max(1, Math.min(100, Math.floor(+b.n || 1)));
    const w = npcWeek(at); if (L.gnw?.w !== w) L.gnw = { w, n: {} }; const used = L.gnw.n[S.id] || 0; if (used + q > S.week) fail(400, used >= S.week ? `이번 주 교환을 다 했어요 (일요일 0시에 다시 ${S.week}개)` : `이번 주에는 ${S.week - used}개까지 바꿀 수 있어요 (일요일 0시에 다시)`);
    if ((L.gnp || 0) < S.cost * q) fail(400, `납품 포인트가 모자라요 (${S.cost * q}점 필요)`); L.gnp -= S.cost * q; L.gnw.n[S.id] = used + q; matAdd(c, S.id, q); cntAdd(c, 'gnpBuy_' + S.id, q);
    return { npcBuy: { id: S.id, n: q, total: L.gnp, left: S.week - used - q }, log: ['guild-npc-buy', `${S.id} ${q}개`] };
  },
  '/api/acc/extend-all'(c, b, at, out, env, user) { return accExtendAllH(c, b, at, out, env, user); },   // 2026-12-16 끼고 있는 것 모두 연장 (연장 도구)
  '/api/acc/lock'(c, b, at, out, env, user) { return accLockH(c, b, at, out, env, user); },   // 2026-12-14 스드1 건의: 장신구 잠금   // 2026-12-09 장신구 기간 연장
  '/api/life/devfill'(c, b, at, out, env, user) { return lifeDevFillH(c, b, at, out, env, user); },   // 2026-12-06 테스트 서버: 전설 요리 · 가구 소환
  '/api/acc/take'(c, b, at, out, env, user) { return accTakeH(c, b, at, out, env, user); },
  '/api/cook/swap'(c, b) { return cookSwapH(c, b); },   // 2026-12-22 재료 교환
  '/api/cook/prep'(c, b) { return cookPrepH(c, b); },   // 2026-11-25 6단계 카페 식재료 손질 · 요리
  '/api/food/use'(c, b, at) { return foodUseH(c, b, at); },
  '/api/ldish/cook'(c, b, at) { return ldCookH(c, b, at); },   // 2026-11-27 전설 전설 요리
  '/api/ldish/eat'(c, b) { return ldEatH(c, b); },
  '/api/food/drop'(c, b) {   // 2026-12-02 사용자: 가방에서 음식 버리기 (돌려받는 것 없음)
    const id = String(b.id || ''); if (!FOOD_BY[id]) fail(400, '없는 요리예요'); const have = Math.floor(c.life.mat?.[id] || 0), n = Math.max(1, Math.min(have, Math.floor(+b.n || 1)));
    if (have < 1) fail(400, '가진 것이 없어요'); foodTake(c, id, n); c.life.mat[id] = have - n; if (!c.life.mat[id]) delete c.life.mat[id]; cntAdd(c, 'foodDrop', n); return { foodDrop: { id, n } };
  },
  '/api/ldish/drop'(c, b) {   // 2026-12-02 사용자: 전설 요리 버리기 (돌려받는 것 없음)
    const A = Array.isArray(c.life.ldi) ? c.life.ldi : [], ks = new Set((Array.isArray(b.ks) ? b.ks : [b.k]).map(Number)), n0 = A.length; c.life.ldi = A.filter(x => !ks.has(+x.k)); const n = n0 - c.life.ldi.length;
    if (!n) fail(400, '그 전설 요리가 없어요'); return { ldDrop: n };
  },
  '/api/lure/use'(c, b) { return lureUseH(c, b); },
   // 2026-12-01 /api/food/auto 없앰 (자동으로 다시 먹기)   // 2026-11-25 7단계 특수 미끼 · 특수 비료 켜기
  async '/api/furn/place'(c, b, at, out, env, user) { const r = await furnPlaceH(c, b, at, out, env, user); houseRoomReset(user.id); return r; },   // 2026-11-25 5단계 가구
  '/api/furn/move'(c, b, at, out, env, user) { const r = furnMoveH(c, b, at, out, env, user); houseRoomReset(user.id); return r; },
  async '/api/furn/remove'(c, b, at, out, env, user) { const r = await furnRemoveH(c, b, at, out, env, user); houseRoomReset(user.id); return r; },
  async '/api/furn/save'(c, b, at, out, env, user) { const r = await furnSaveH(c, b, at, out, env, user); houseRoomReset(user.id); return r; },   // 2026-11-26 집 꾸미기 편집기: 배치 전체를 한 번에
  '/api/market/list'(c, b, at, out, env, user) { return mkListH(c, b, at, out, env, user); },   // 2026-11-25 경매장 (rid = 요청 id, 화면이 만듦)
  '/api/market/cancel'(c, b, at, out, env, user) { return mkCancelH(c, b, at, out, env, user); },
  '/api/market/reprice'(c, b, at, out, env, user) { return mkRepriceH(c, b, at, out, env, user); },   // 2026-12-03 올린 매물 가격 바꾸기
  '/api/market/buy'(c, b, at, out, env, user) { return mkBuyH(c, b, at, out, env, user); },
  '/api/market/claim'(c, b, at, out, env, user) { return mkClaimH(c, b, at, out, env, user); },
  '/api/market/dev/item'(c, b, at, out, env, user) { return mkDevItemH(c, b, at, out, env, user); },
  '/api/lskin/buy'(c, b) {   // 2026-11-25 골드 판매 없음 (GPT 결정) → 이 컴퓨터 테스트 서버에서만 시험용으로 바로 받기
    if (!b._local) fail(403, '생활 도구 스킨은 업적 · 랜덤 획득 · 교환으로 얻어요');
    const part = String(b.part || ''), S = LSKINS.find(s => s.id === b.id); if (!S || !LSK_PARTS.some(p => p[0] === part)) fail(400, '없는 스킨이에요');
    if (lskOwn(c, part, S.id)) fail(400, '이미 가지고 있어요');
    const r = lskGrant(c, S.id, part, 'test'); c.life.lsk[part] = S.id;
    return { lskin: { part, id: S.id }, lsk: [r], log: ['lskin-test', `${part}:${S.id}`] };
  },
  '/api/lskin/mission'(c, b, at, out, env, user) {   // 2026-11-25 세트별 6단계 미션: 단계마다 아직 없는 부위 하나 고르기
    if (!LIFE2S.skins) fail(403, '아직 준비 중이에요'); const r = lskMissionClaim(c, String(b.set || ''), String(b.part || '')); if (r.err) fail(400, r.err);
    return { lsk: r.done ? [] : [r], done: r.done || 0, chron: r.done ? null : lskChron(user, [r]) };
  },
  '/api/lskin/ach'(c, b, at, out, env, user) {   // 업적 받기 (계정당 한 번)
    const r = lskAchClaim(c, String(b.k || '')); if (r.err) fail(400, r.err);
    return { lsk: [r], ...(r.new && { chron: lskChron(user, [r]) }), log: ['lskin-ach', String(b.k)] };
  },
  '/api/lskin/trade'(c, b, at, out, env, user) {   // 교환권 조각으로 아직 없는 스킨 고르기
    const r = lskTrade(c, String(b.id || ''), String(b.part || '')); if (r.err) fail(400, r.err);
    return { lsk: [r], chron: lskChron(user, [r]), log: ['lskin-trade', `${b.part}:${b.id}`] };
  },
  '/api/lskin/set'(c, b) {   // 2026-12-02 사용자: 생활 도구 스킨 세트 바로 착용 (가진 부위만 그 세트로, 없는 부위는 지금 것 그대로)
    const id = String(b.id || ''), own = LSK_PARTS.map(p => p[0]).filter(p => lskOwn(c, p, id)); if (!own.length) fail(400, '이 세트 스킨이 하나도 없어요');
    const W = c.life.lsk && typeof c.life.lsk === 'object' ? c.life.lsk : (c.life.lsk = {}); for (const p of own) W[p] = id;
    return { lskset: { id, parts: own } };
  },
  '/api/lskin/apply'(c, b) {   // 2026-12-06 스킨 프리셋: 생활 도구 스킨을 한 번에 (가진 것만, '' = 기본)
    const w = b.w && typeof b.w === 'object' ? b.w : fail(400, '잘못된 요청이에요'), W = c.life.lsk && typeof c.life.lsk === 'object' ? c.life.lsk : (c.life.lsk = {}), miss = [];
    for (const [p] of LSK_PARTS) { if (!(p in w)) continue; const id = String(w[p] || ''); if (!id) delete W[p]; else if (lskOwn(c, p, id)) W[p] = id; else miss.push(p); }
    return { lskApply: { miss } };
  },
  '/api/lskin/wear'(c, b) {
    const part = String(b.part || ''), id = String(b.id || ''); if (!LSK_PARTS.some(p => p[0] === part)) fail(400, '잘못된 요청이에요');
    if (id && !lskOwn(c, part, id)) fail(400, '가지고 있지 않은 스킨이에요');
    const W = c.life.lsk && typeof c.life.lsk === 'object' ? c.life.lsk : (c.life.lsk = {}); if (id) W[part] = id; else delete W[part];
    return { lskin: { part, id } };
  },
  '/api/skin'(c, b) {
    /* 2026-12-04 사용자: 사냥 중에도 됨 (퀵 메뉴) */
    const id = String(b.id || '');
    if (id.startsWith('eye:')) {   // 눈 모양 스킨
      const e = EYE_SKINS.find(x => 'eye:' + x.id === id && x.price); if (!e) fail(400, '없는 스킨이에요');
      if (c.hats.includes(id)) fail(400, '이미 가지고 있어요');
      spend(c, skinCost(c.hats, 'eye'), 'skinG'); c.hats.push(id); c.eyes = e.id;
      return { log: ['skin', id] };
    }
    if (id.startsWith('suit:') || id.startsWith('wsk:')) {   // 의상 · 무기 스킨 (입기는 /api/character 로)
      const s = id.startsWith('suit:') ? SUITS.find(x => 'suit:' + x.id === id) : WSKINS.find(x => wskKey(x) === id);
      if (!s || s.raid || s.fk) fail(400, s ? (s.fk ? '낚시점 낚시왕 보상이에요' : '레이드에서만 얻을 수 있어요') : '없는 스킨이에요');
      if (c.hats.includes(id)) fail(400, '이미 가지고 있어요');
      spend(c, skinCost(c.hats, skinTabOf(id)), 'skinG'); c.hats.push(id);
      return { log: ['skin', id] };
    }
    const h = HATS.find(x => x.id === id && x.id !== 'none' && !x.raid && !x.free && !x.fk); if (!h) fail(400, '없는 스킨이에요');
    if (c.hats.includes(h.id)) fail(400, '이미 가지고 있어요');
    spend(c, h.price ? skinCost(c.hats, 'hat') : 0, 'skinG'); c.hats.push(h.id); c.hat = h.id;
    return { log: ['skin', h.id] };
  },
  // 🎁 이벤트 상점 (2026-11-21): 이벤트 코인으로 스킨 하나씩 (EVENT_SHOP)
  // 2026-11-22 v2: 입장하면 티켓 1장 + 시작 시각·초당 피해를 기억 (life.gdg.cur). 화면에서 진짜로 싸운 뒤 /api/gdg/end 로 처치 수를 보냄
  '/api/ldg/run'(c, b, at) {   // 2026-12-02 사용자: 🎁 전리품 던전 입장 → 무작위 사냥터 하나를 사냥 상태 그대로 (c.hunt.ld)
    if (!c.equip?.[c.cls || 'sword']) fail(400, '무기를 끼지 않아 공격할 수 없어요. 캐릭터창 → 장비에서 무기를 끼워 주세요');
    if (c.hunt) fail(400, '사냥 중에는 들어갈 수 없어요. 사냥터를 나온 뒤 들어와 주세요');
    if (c.life.ldp) fail(400, '멈춰 둔 전리품 던전이 있어요. 던전을 먼저 이어서 해 주세요');   // 2026-12-03
    townOnly(c); notWorking(c); if (c.hp < 1) fail(400, '체력이 없어요. 잠깐 쉬었다 가세요');
    const g = ldgTicket(c, at), fi = b._fi ??= Math.floor(Math.random() * FIELDS.length); g.n--; cntAdd(c, 'ldg');
    startHunt(c, fi, at); c.hunt.ld = { at, lv: c.lv, bk: 0 }; c.hunt.boss = 1e12; delete c.hunt.cd;   /* 2026-12-04 전리품 던전은 스킬 쿨타임 없이 시작 */
    return { ldg: { f: fi, left: g.n }, log: ['ldg', FIELDS[fi].n] };
  },
  // 2026-12-03 사용자: 레이드 · 빙고 등으로 잠깐 다른 맵에 가도 전리품 던전 남은 시간 보장 → 끝내지 않고 멈춤 (life.ldp = {h: 그 사냥 상태, at: 멈춘 시각})
  //   멈춘 동안은 시간이 안 흐름 (이어 할 때 시작 시각을 멈춘 만큼 뒤로). 화면이 레이드 등이 끝나거나 새로 고침하면 저절로 /api/ldg/resume
  // 2026-12-14 민들래 건의 · 사용자: ⚡ 소탕 = 티켓 1장으로 바로 끝, 직접 깬 최근 판(life.ldLast) 보상의 3분의 2 (소수는 확률로 반올림)
  '/api/ldg/sweep'(c, b, at) {
    const L = c.life.ldLast; if (!L || !(L.kills > 0)) fail(400, '전리품 던전을 한 번 직접 깨야 소탕할 수 있어요');
    if (c.hunt?.ld || c.life.ldp) fail(400, '진행 중인 전리품 던전이 있어요. 먼저 끝내 주세요');
    const g = ldgTicket(c, at); g.n--; cntAdd(c, 'ldg'); cntAdd(c, 'ldgSw');
    const r = x => { const v = Math.max(0, +x || 0) * LDG_SWEEP, f = Math.floor(v); return f + (Math.random() < v - f ? 1 : 0); };
    const exp = r(L.exp), gold = r(L.gold), m = {}; let n = 0;
    c.gold += gold; cntAdd(c, 'huntG', gold); if (exp > 0) addExp(c, exp);
    for (const [k, q] of Object.entries(L.m || {})) { const x = r(q); if (x > 0 && matAdd(c, k, x)) { m[k] = x; n += x; } }
    { const S = c.life.ldgS ||= {}; S.sum = (S.sum || 0) + n; }
    return { ldgSweep: { exp, gold, m, n, left: g.n }, log: ['ldg-sweep', `+${exp}exp +${gold}g 전리품 ${n}`] };
  },
  '/api/ldg/pause'(c, b, at) {
    if (!c.hunt?.ld) return { ldp: c.life.ldp ? 1 : 0 };
    keepCd(c, at); c.life.ldp = { h: c.hunt, at }; c.hunt = null;
    return { ldp: 1, log: ['ldg-pause', FIELDS[c.life.ldp.h.f]?.n || ''] };
  },
  '/api/ldg/resume'(c, b, at) {
    const P = c.life.ldp; if (!P?.h?.ld) { delete c.life.ldp; return { ldp: 0 }; }
    if (c.hunt) fail(400, '사냥 중이에요. 사냥터를 나온 뒤 이어서 할 수 있어요');
    const d = Math.max(0, at - (P.at || at)), h = P.h;
    h.ld.at += d; h.start += d; h.last = at; if (h.scr) h.scr = at;
    c.hunt = h; delete c.life.ldp;
    return { ldp: 0, resumed: 1, log: ['ldg-resume', `${Math.round(d / 1000)}초 멈춤`] };
  },
  '/api/gdg/run'(c, b, at) {
    if (!c.equip?.[c.cls || 'sword']) fail(400, '무기를 끼지 않아 공격할 수 없어요. 캐릭터창 → 장비에서 무기를 끼워 주세요');   /* 2026-11-25 무기 없으면 못 들어감 */ 
    if (GDG_LOCK && !c._adm) fail(400, '황금 던전은 점검 중이에요. 곧 다시 열려요');   // 2026-11-24 관리자는 점검 중에도 (개발자 버튼)
    townOnly(c); if (c.jobAt) fail(400, '카페 알바 중에는 들어갈 수 없어요');
    const g = gdgTicket(c, at), D = gdgDerive(c);   // 2026-11-23 기간제 버프 없이 (화면 enterGd와 같은 값)
    g.n--; g.runs = (g.runs || 0) + 1; g.cur = { at, dps: Math.round(raidDps(D) * 100) / 100 }; c.life.cnt.gdg = (c.life.cnt.gdg || 0) + 1;
    return { gdg: { start: at, hp0: D.maxHp, left: g.n }, log: ['gdg', '입장'] };
  },
  // 끝: 처치 수는 gdgCap으로 정리 (앞 스테이지를 다 잡아야 다음 · 초당 피해로 낼 수 있는 만큼까지). 10분이 지난 입장은 무효
  '/api/gdg/end'(c, b, at) {
    const g = c.life.gdg = { ...(c.life.gdg || {}) }, cur = g.cur; if (!cur || at - cur.at > 600e3) { delete g.cur; fail(400, '진행 중인 황금 던전이 없어요'); }
    const r = gdgCap(Array.isArray(b.kills) ? b.kills.slice(0, 60) : [], cur.dps, (at - cur.at) / 1000 - 1);   // 시작 안내(1.6초)를 조금 빼고 셈
    const pu = b.pots && typeof b.pots === 'object' ? b.pots : {}; for (const k of Object.keys(POTS)) { const n = Math.max(0, Math.min(c.pots?.[k] || 0, Math.floor(+pu[k] || 0), 200)); if (n) c.pots[k] -= n; }   // 던전에서 마신 물약
    delete g.cur; g.best = Math.max(g.best || 0, r.best); g.top = Math.max(g.top || 0, r.gold); c.gold += r.gold; cntAdd(c, 'gdgG', r.gold);
    return { gdg: { ...r, died: !!b.died, left: gdgTix(g, at).n, bestNow: g.best }, log: ['gdg', `${r.best}단계 +${r.gold}`] };
  },
  '/api/gdg/sweep'(c, b, at) {
    if (!c.equip?.[c.cls || 'sword']) fail(400, '무기를 끼지 않아 공격할 수 없어요. 캐릭터창 → 장비에서 무기를 끼워 주세요');   /* 2026-11-25 무기 없으면 못 들어감 */ 
    if (GDG_LOCK && !c._adm) fail(400, '황금 던전은 점검 중이에요. 곧 다시 열려요');   // 2026-11-24 관리자는 점검 중에도 (개발자 버튼)
    /* 2026-12-04 사용자: 사냥 중에도 됨 (퀵 메뉴) */
    const g = gdgTicket(c, at); if (!g.best && !g.top) fail(400, '아직 기록이 없어요. 먼저 한 번 도전해 주세요');
    const gold = gdgSweep(g.best, g.top); g.n--; c.gold += gold; cntAdd(c, 'gdgG', gold);
    return { gdgSweep: { gold, best: g.best, left: g.n }, log: ['gdg-sweep', `${g.best}단계 +${gold}`] };
  },
  // ═════ 2026-12-13 🗼 무한의 탑 (TOWER.admin이면 관리자만): 시작 → 화면에서 싸움 → 끝 (깼으면 카드 고르기 차례) ═════
  //   2026-12-20 전면 설계: 매주 초기화 · 40층 · 다시 뽑기 3번 · 보상은 그 주에 처음 깬 층마다 · 30F 탑 칭호 선택권(life.twTk)
  //   저장 life.tower = { s 주, f 깬 층, ft 깬 시각, pick 고를 차례인 층, b: [[카드 id, 등급]…], rr 이번 주 다시 뽑기, pr 지금 층 다시 뽑기, last 지난 주 {s, f, ft}, cur: {fl, at, dps} 진행 중 }
  '/api/tower/start'(c, b, at) {
    towerGate(c); townOnly(c); if (c.jobAt) fail(400, '카페 알바 중에는 들어갈 수 없어요');
    if (!c.equip?.[c.cls || 'sword']) fail(400, '무기를 끼지 않아 공격할 수 없어요. 캐릭터창 → 장비에서 무기를 끼워 주세요');
    const st = towerSt(c, at), fl = Math.floor(+b.fl || 0);
    if (st.pick) fail(400, '먼저 강화 카드를 골라 주세요');
    if (st.f >= TOWER.maxF) fail(400, `이번 주 ${TOWER.maxF}층까지 모두 깼어요! 다음 주에 다시 도전해요`);
    if (fl !== st.f + 1) fail(400, `지금은 ${st.f + 1}층에 도전할 수 있어요`);
    const pt = towerPet(c, at), D = towerDerive(c, st, pt.ok); st.cur = { fl, at, dps: Math.round(raidDps(D) * 100) / 100 }; c.life.tower = st; cntAdd(c, 'twRun');   /* 2026-12-20 펫 능력은 들어가자마자 켜짐 (서버 확인은 켜진 값으로 넉넉히) */
    return { twRun: { fl, start: at, hp0: D.maxHp, pet: pt }, tower: st, log: ['tower', `${fl}층 시작`] };
  },
  // 끝: ok = 화면에서 목표를 다 이룸. 서버는 그 층 몬스터 체력 합을 낼 수 있을 만큼 시간이 흘렀는지만 확인 (황금 던전과 같은 방식)
  '/api/tower/end'(c, b, at) {
    const st = towerSt(c, at), cur = st.cur; if (!cur || at - cur.at > 900e3) { delete st.cur; c.life.tower = st; fail(400, '진행 중인 무한의 탑 층이 없어요'); }
    const sp = towerSpec(st.s, cur.fl), sec = (at - cur.at) / 1000 - TOWER.intro, need = sp.total / Math.max(1, cur.dps * TOWER.capK);
    const ok = !!b.ok && sec >= need - 1 && sec <= sp.dur + 20; delete st.cur;
    let rew = null;
    if (ok) {
      st.f = cur.fl; st.ft = at; st.pick = cur.fl < TOWER.maxF ? cur.fl : 0; st.pr = 0; rew = { ...towerRew(cur.fl) };
      const L = c.life;
      if (rew.gold) { c.gold += rew.gold; cntAdd(c, 'twG', rew.gold); }
      if (rew.shard) L.shard = (L.shard || 0) + rew.shard;
      for (const k of [1, 2, 3]) if (rew['rs' + k]) { const R = L.rsc ||= {}; R[k] = (R[k] || 0) + rew['rs' + k]; }
      if (rew.gdg) { const g = L.gdg ||= {}; g.n = (g.n || 0) + rew.gdg; }
      if (rew.gus) L.gus = (L.gus || 0) + rew.gus;
      if (rew.bgc) L.bgc = (L.bgc || 0) + rew.bgc;
      for (const k of Object.keys(TOWER_ITEMS)) if (rew[k]) { const I = L.twi ||= {}; I[k] = (I[k] || 0) + rew[k]; }   // 2026-12-20 +100% 쿠폰 · 고급 자원 선택권 (가방 소모품)
      if (rew.tk) {   // 탑 칭호를 다 가졌으면 선택권 대신 장비 파편
        if (!towerTkList(L.titles).length && !(L.twTk > 0)) { delete rew.tk; rew.shard = (rew.shard || 0) + TOWER_TK_SHARD; L.shard = (L.shard || 0) + TOWER_TK_SHARD; rew.tkShard = 1; }
        else L.twTk = (L.twTk || 0) + rew.tk;
      }
      L.twBest = Math.max(L.twBest || 0, cur.fl); const cn = L.cnt ||= {}; cn.twBest = Math.max(cn.twBest || 0, cur.fl);
      cntAdd(c, 'twClear'); if (cur.fl === 30) cntAdd(c, 'tw30w');
      TWR_MEM.at = 0;
    }
    c.life.tower = st;
    return { twEnd: { fl: cur.fl, ok, sec: Math.round(sec), rew, why: b.ok && !ok ? '너무 빨리 끝나 서버 확인에 실패했어요' : '' }, tower: st, log: ['tower', `${cur.fl}층 ${ok ? '클리어' : '실패'}`] };
  },
  '/api/tower/pick'(c, b, at) {
    towerGate(c); const st = towerSt(c, at), fl = Math.floor(+b.fl || 0), i = Math.floor(+b.i);
    if (!st.pick || st.pick !== fl) fail(400, '고를 강화 카드가 없어요');
    const o = towerPicks(st.s, fl, st.pr)[i]; if (!o) fail(400, '잘못된 선택이에요');
    st.b = [...st.b, [o.id, o.g]]; st.pick = 0; st.pr = 0; c.life.tower = st;
    return { tower: st, log: ['tower', `${fl}층 카드 ${o.id} ${o.g}`] };
  },
  '/api/tower/reroll'(c, b, at) {   // 2026-12-20 다시 뽑기 (주에 TOWER.rerolls번, 지금 고르는 층 선택지만 새로)
    towerGate(c); const st = towerSt(c, at), fl = Math.floor(+b.fl || 0);
    if (!st.pick || st.pick !== fl) fail(400, '고를 강화 카드가 없어요');
    if ((st.rr | 0) >= TOWER.rerolls) fail(400, '이번 주 다시 뽑기를 다 썼어요');
    st.rr = (st.rr | 0) + 1; st.pr = (st.pr | 0) + 1; c.life.tower = st;
    return { tower: st, log: ['tower', `${fl}층 다시 뽑기 ${st.rr}`] };
  },
  '/api/tower/title'(c, b) {   // 2026-12-20 칭호 선택권: 전체 칭호 중 아직 없는 것 하나 {id}
    const L = c.life, id = String(b.id || '');
    if (!(L.twTk > 0)) fail(400, '칭호 선택권이 없어요');
    if (!towerTkList(L.titles).some(t => t.id === id)) fail(400, '고를 수 없는 칭호예요');
    L.twTk--; L.titles.push(id); cntAdd(c, 'twTkUse');
    return { newTitles: [id], log: ['tower', `칭호 선택 ${id}`] };
  },
  '/api/tower/use'(c, b, at) {   // 2026-12-20 탑 보상 소모품 사용 {k, id(고급 자원)}
    const L = c.life, k = String(b.k || ''), I = L.twi ||= {}, T = TOWER_ITEMS[k];
    if (!T) fail(400, '없는 물건이에요'); if (!(I[k] > 0)) fail(400, `${T.n}이 없어요`);
    if (T.cpn && xmasOn(at)) fail(400, XM_CPN_NO);
    if (T.cpn) { const cp = L.cpn = { ...(L.cpn || {}) }; cp[T.cpn] = Math.max(cp[T.cpn] || 0, at) + T.min * 60e3; I[k]--; return { twUse: { k, until: cp[T.cpn] }, log: ['tower-use', k] }; }
    const id = String(b.id || ''); if (!TOWER_RTK.includes(id)) fail(400, '고를 수 없는 자원이에요');
    const n = towerRtkN(id); if (!matAdd(c, id, n)) fail(400, '제작 재료 가방에 자리가 없어요');
    I[k]--; return { twUse: { k, id, n }, log: ['tower-use', `${id}×${n}`] };
  },
  '/api/tower/dev'(c, b, at) {   // 관리자 시험: 기록 지우기 · 층 정하기 · 선택권
    if (!c._adm) fail(403, '관리자만 쓸 수 있어요');
    const st = towerSt(c, at); delete st.cur;
    if (b.reset) { st.f = 0; st.ft = 0; st.pick = 0; st.b = []; st.rr = 0; st.pr = 0; }
    if (b.f != null) { st.f = Math.max(0, Math.min(TOWER.maxF, Math.floor(+b.f) || 0)); st.pick = 0; st.ft = at; }
    if (b.tk && b._local) c.life.twTk = (c.life.twTk || 0) + 1;
    if (b.twi && b._local) { const I = c.life.twi ||= {}; for (const k of Object.keys(TOWER_ITEMS)) I[k] = (I[k] || 0) + 1; }   // 테스트 서버: 보상 소모품 하나씩
    c.life.tower = st; TWR_MEM.at = 0; return { tower: st };
  },
  // ═════ 2026-12-04 🪞 거울 마녀 스킨: 거울 조각(life.mws) 1개로 사기 · 옵션 바꾸기(고르기) · 강화 ═════
  '/api/mw/buy'(c, b) {
    if (Object.values(c.life.mwk || {}).some(o => o?.p)) fail(400, '먼저 옵션 변경 결과를 골라 주세요');   // 2026-12-04 부정 방지: 고르기 전엔 다른 것 못 함
    const p = String(b.part || ''); if (!Object.hasOwn(MW_KEY, p)) fail(400, '잘못된 부위예요');
    const W = c.life.mwk ||= {}, key = MW_KEY[p]; if (W[p] && c.hats.includes(key)) fail(400, '이미 가지고 있어요');
    if ((c.life.mws | 0) < MW_SKIN.cost) fail(400, '거울 조각이 모자라요');
    c.life.mws -= MW_SKIN.cost; if (!c.hats.includes(key)) c.hats.push(key);
    W[p] = { lv: 1, o: mwRoll(mwLines(1), mwTier(1)) }; cntAdd(c, 'mwsUse');
    return { mw: { k: 'buy', part: p, it: W[p] }, log: ['mw-buy', p] };
  },
  '/api/mw/reroll'(c, b) {
    if (Object.values(c.life.mwk || {}).some(o => o?.p)) fail(400, '먼저 옵션 변경 결과를 골라 주세요');   // 2026-12-04 부정 방지: 고르기 전엔 다른 것 못 함
    const p = String(b.part || ''), it = c.life.mwk?.[p]; if (!it || !c.hats.includes(MW_KEY[p])) fail(400, '아직 없는 부위예요');
    if (it.p) fail(400, '먼저 지난 옵션 변경 결과를 골라 주세요');
    if ((c.life.mws | 0) < MW_SKIN.cost) fail(400, '거울 조각이 모자라요');
    c.life.mws -= MW_SKIN.cost; it.p = mwRoll(mwLines(it.lv), mwTier(it.lv)); cntAdd(c, 'mwsUse'); cntAdd(c, 'mwReroll');
    return { mw: { k: 'reroll', part: p, it }, log: ['mw-reroll', p] };
  },
  '/api/mw/pick'(c, b) {
    const p = String(b.part || ''), it = c.life.mwk?.[p]; if (!it?.p) fail(400, '고를 옵션이 없어요');
    if (b.take) it.o = it.p; delete it.p;
    return { mw: { k: 'pick', part: p, it, take: !!b.take }, log: ['mw-pick', `${p} ${b.take ? 'new' : 'old'}`] };
  },
  '/api/mw/enh'(c, b) {
    if (Object.values(c.life.mwk || {}).some(o => o?.p)) fail(400, '먼저 옵션 변경 결과를 골라 주세요');   // 2026-12-04 부정 방지: 고르기 전엔 다른 것 못 함
    const p = String(b.part || ''), it = c.life.mwk?.[p]; if (!it || !c.hats.includes(MW_KEY[p])) fail(400, '아직 없는 부위예요');
    if (it.p) fail(400, '먼저 옵션 변경 결과를 골라 주세요');
    if (it.lv >= MW_SKIN.max) fail(400, '이미 최고 레벨이에요');
    if ((c.life.mws | 0) < MW_SKIN.cost) fail(400, '거울 조각이 모자라요');
    c.life.mws -= MW_SKIN.cost; cntAdd(c, 'mwsUse'); cntAdd(c, 'mwEnhTry');
    const ok = Math.random() < MW_SKIN.rate[it.lv];
    if (ok) {
      const t0 = mwTier(it.lv); it.lv++; const t1 = mwTier(it.lv);
      if (t1 > t0) for (const o of it.o) o[2] = Math.min(4, Math.round((o[2] + MW_SKIN.fix) * 100) / 100);   // 세기가 오르면 이미 있던 줄도 조금 보정
      const add = mwLines(it.lv) - it.o.length; if (add > 0) it.o.push(...mwRoll(add, t1, Math.random, it.o.map(o => o[0])));
      cntAdd(c, 'mwEnhOk');
    }
    return { mw: { k: 'enh', part: p, it, ok }, log: ['mw-enh', `${p} ${it.lv} ${ok ? 'ok' : 'fail'}`] };
  },
  '/api/event/buy'(c, b, at) {
    const S = EVENT_SHOP.bingo, k = String(b.k || ''), it = S.items.find(x => x.k === k);
    if (it && EV_BAG[k] && !b._free) {   // 2026-12-24 사용자: 쿠폰 · 뽑기권은 사면 가방 소모품으로 (여러 장 한 번에)
      const n = Math.max(1, Math.min(99, Math.floor(+b.n || 1))), have = c.life[S.coin] || 0, cost = it.cost * n; if (have < cost) fail(400, `이벤트 코인이 ${cost - have}개 모자라요`);
      const [box, id] = EV_BAG[k]; c.life[S.coin] = have - cost; const B = c.life[box] = { ...(c.life[box] || {}) }; B[id] = (B[id] || 0) + n; return { ev: k, bag: n, have: B[id], log: ['event-buy', `${k}×${n}`] };
    }
    if (it) {   // 쓰는 물건: 사면 바로 효과
      const have = c.life[S.coin] || 0; if (!b._free && have < it.cost) fail(400, `이벤트 코인이 ${it.cost - have}개 모자라요`);   /* 2026-12-22 _free = 미로 뽑기권 (서버 안에서만) */
      const lgBag = it.lg && (it.lg === 'c' ? (c.life.farm.bag ||= []) : (c.life.fbag ||= [])); if (lgBag && lgBag.length >= (it.lg === 'c' ? FARM.bag : FISH_BAG)) fail(400, `${it.lg === 'c' ? '작물' : '물고기'} 가방이 꽉 찼어요`);
      if (!b._free) c.life[S.coin] = have - it.cost; const r = { ev: k, log: ['event-buy', k] };
      if (lgBag) { const P = b._lg ||= evLgRoll(it.lg), L = c.life;   // 2026-12-20 전설 뽑기 (결과는 사는 순간, 바로 가방에)
        lgBag.push(it.lg === 'c' ? { k: L.farm.seq = (L.farm.seq || 0) + 1, id: P.id, g: P.v, p: P.p, at } : { k: L.fbk = (L.fbk || 0) + 1, id: P.id, len: P.v, p: P.p, at });
        cntAdd(c, 'evLg'); r.lg = P; r.log = ['event-lg', `${P.id} ${P.v} ${P.p}`]; return r; }
      if (k === 'pouch') { r.gold = progressRewardGold(c, 'pouch'); c.gold += r.gold; cntAdd(c, 'eventG', r.gold); }
      else if (it.lbox) { const P = b._lb ||= lootBoxRoll(); r.lbox = { ...P, got: matAdd(c, P.k, P.n) ? P.n : 0 }; c.life.lbox = { at, k: P.k, n: P.n }; cntAdd(c, 'lbox'); r.log = ['event-lbox', `${P.k}×${P.n}`]; }   // 2026-12-02 결과는 사는 순간 정해지고 바로 가방에 (화면 룰렛은 보여 주기만)
      else if (it.pbox) { const P = b._pb ||= procBoxRoll(); r.pbox = { ...P, got: matAdd(c, P.k, P.n) ? P.n : 0 }; cntAdd(c, 'pbox'); r.log = ['event-pbox', `${P.k}×${P.n}`]; }   // 2026-12-08 랜덤 가공품 상자 (결과는 사는 순간)
      else if (it.rs) { const s = c.life.rsc = { ...(c.life.rsc || {}) }; s[it.rs] = (s[it.rs] || 0) + 1; r.rs = it.rs; r.rsn = s[it.rs]; }   // 옵션 변경권 1장
      else { const cp = c.life.cpn = { ...(c.life.cpn || {}) }; cp[it.cpn] = Math.max(cp[it.cpn] || 0, at) + it.min * 60e3; r.until = cp[it.cpn]; }
      return r;
    }
    if (!S.keys.includes(k)) fail(400, '없는 물건이에요');
    if (c.hats.includes(k)) fail(400, '이미 가지고 있어요');
    const have = c.life[S.coin] || 0; if (have < S.cost) fail(400, `이벤트 코인이 ${S.cost - have}개 모자라요`);
    c.life[S.coin] = have - S.cost; c.hats.push(k);
    return { ev: k, log: ['event-buy', k] };
  },
  // 카페 알바: 1분 기다리면 골드
  '/api/job/start'(c, b, at) {
    notSaverLife(c, at, b);
    townOnly(c); if (c.jobAt) fail(400, '이미 알바 중이에요'); gatherAreaLeaveAll(c, at);   /* 2026-12-09 제보 '카페 알바가 안 됨': 채집 구역을 나가기 신호 없이 빠져나오면(퀵 · 레이드 등) 서버가 최대 10분 동안 아직 구역 안이라고 보고 막았음 → 마을에서 알바를 시작하면 남은 입장 정보를 끝냄 (화면이 구역 안에서는 이미 막음) */
    c.jobAt = at; delete c.life.svJob;   // 손으로 시작한 알바는 보호기 알바가 아님
  },
  '/api/job/finish'(c, b, at) {
    notSaverLife(c, at, b);
    if (!c.jobAt) fail(400, '알바 중이 아니에요');
    const left = Math.ceil((c.jobAt + JOB.sec * 1000 - at) / 1000);
    if (left > 0) fail(400, `아직 ${left}초 남았어요`);
    const cl = cafeLv(c), cm = cafeMul(derive(c).fx), tips = Math.round(jobTips(c.jobAt, cl) * cm), pay = Math.round(JOB.pay(cl) * cm), gl = jobGuests(c.jobAt, cl), guests = gl.length; c.gold += pay + tips; c.jobAt = 0; cntAdd(c, 'job'); cntAdd(c, 'cafeG', pay + tips);
    cntAdd(c, 'guest', guests); cntAdd(c, 'vip', gl.filter(g => g.vip).length);   // 2026-11-22 알바왕 세트 목표
    const lexp = 0;   // 2026-12-03 사용자: 카페 알바 경험치 없앰
    const cx = CAFE.xp(guests), up = cafeGain(c, cx);   // 알바 경험치 (2026-11-20)
    (c.life.cnt ||= {}).cafeLv = Math.max(c.life.cnt.cafeLv || 0, cafeLv(c));
    return { pay, tips, lexp, cafe: { xp: cx, up, lv: cafeLv(c) }, log: ['job', String(pay + tips)] };
  },
  // 그만두면 알바비는 없고, 그때까지 온 손님 팁만 받음
  '/api/cafe/click'(c, b, at) { const L = c.life, d = dayKey(at); if (L.cafeDay !== d) { L.cafeDay = d; cntAdd(c, 'cafeClick'); } return {}; },   // 2026-11-27 일일 미션: 네이버 팬카페 글 보기 (하루 한 번만 셈)
  '/api/job/quit'(c, b, at) { const cl = cafeLv(c), tips = c.jobAt ? Math.round(jobTips(c.jobAt, cl, at) * cafeMul(derive(c).fx)) : 0, n = c.jobAt ? jobGuests(c.jobAt, cl).filter(g => c.jobAt + g.t <= at).length : 0; c.gold += tips; c.jobAt = 0; if (tips) cntAdd(c, 'cafeG', tips); const cx = n * 3, up = cx ? cafeGain(c, cx) : 0; if (n) cntAdd(c, 'guest', n); (c.life.cnt ||= {}).cafeLv = Math.max(c.life.cnt.cafeLv || 0, cafeLv(c)); return { tips, cafe: { xp: cx, up, lv: cafeLv(c) } }; },   // 그만두면 손님 경험치만
  // 손 낚시: 물을 누르면 바로. 서버가 결과를 정하고, 화면은 wait(ms) 뒤에 입질 → 결과를 보여 줌
  // 손 낚시 (2026-11-19 나눔): 던지기(hand) → 입질 시간(wait) 뒤 당기기(reel). 자리를 떠나면 화면이 cancel → 아무것도 안 낚임
  '/api/fish/hand'(c, b, at, out, env, user) { notSaverLife(c, at, b); return fishCast(c, b, at, env, user); },
  '/api/fish/reel'(c, b, at, out, env, user) { notSaverLife(c, at, b); const r = fishReel(c, at, env, user); const mark = x => { if (x?.caught) cntAdd(c, b.au ? 'lifeA_fish' : 'lifeD_fish'); return x; }; return r?.then ? r.then(mark) : mark(r); },   // 2026-11-25 직접 · 자동 생활 따로 셈 (au = 화면의 자동 생활 · 임무 자동)
  '/api/fish/cancel'(c) { delete c.life.fcast; },
  // 자동 낚시용 미끼 사기 (골드)
  // 자동 낚시 한 번: 미끼 1개를 씀. 낚을 확률은 손 낚시보다 조금 낮음. 쿨타임은 손 낚시와 같음 (2초, 2026-11-17)
  // ───── 할 이유 (기획서 4-8) ─────
  // 공동 건설에 기부: 목재·석재·골드. 모자라는 만큼만 받음. 다 모이면 다음 건물로
  async '/api/village/give'(c, b, at, out, env, user) {
    const W = await world(env, true), P = VILLAGE[W.lv]; if (!P) fail(400, '마을 공사가 모두 끝났어요. 고마워요!');
    const have = { wood: c.life.res.wood, stone: c.life.res.stone, gold: c.gold }, g = {};
    for (const k of ['wood', 'stone', 'gold']) {
      const n = Math.floor(Number(b[k]) || 0); if (!Number.isFinite(n) || n < 0) fail(400, '잘못된 숫자예요');
      g[k] = Math.max(0, Math.min(n, have[k], P.need[k] - W[k]));
    }
    if (!g.wood && !g.stone && !g.gold) fail(400, '보낼 수 있는 게 없어요 (가진 것이 없거나 이미 다 모였어요)');
    c.life.res.wood -= g.wood; c.life.res.stone -= g.stone; c.gold -= g.gold; cntAdd(c, 'give'); cntAdd(c, 'giveG', g.gold);
    return { gave: g, log: ['give', JSON.stringify(g)], after: async () => {
      const DB = env.DB;
      // 2026-11-27 동시에 기부해도 필요량을 넘게 빠지지 않게: 먼저 더해 보고(RETURNING) 넘친 만큼은 돌려준 뒤 필요량으로 맞춤. 실제로 들어간 양만 기여도에
      const r1 = await DB.prepare('UPDATE village SET wood = wood + ?, stone = stone + ?, gold = gold + ?, at = ? WHERE id = 1 AND lv = ? RETURNING wood, stone, gold').bind(g.wood, g.stone, g.gold, at, W.lv).first();
      const acc = {}, back = {}; for (const k of ['wood', 'stone', 'gold']) { const over = r1 ? Math.min(g[k], Math.max(0, r1[k] - P.need[k])) : g[k]; back[k] = over; acc[k] = g[k] - over; }
      const st = [DB.prepare('UPDATE village SET wood = MIN(?, wood), stone = MIN(?, stone), gold = MIN(?, gold) WHERE id = 1 AND lv = ?').bind(P.need.wood, P.need.stone, P.need.gold, W.lv)];
      if (back.wood || back.stone || back.gold) st.push(DB.prepare("UPDATE characters SET gold = gold + ?, life = json_set(life, '$.res.wood', COALESCE(json_extract(life, '$.res.wood'), 0) + ?, '$.res.stone', COALESCE(json_extract(life, '$.res.stone'), 0) + ?, '$.cnt.giveBackG', COALESCE(json_extract(life, '$.cnt.giveBackG'), 0) + ?), ver = ver + 1 WHERE user_id = ?").bind(back.gold, back.wood, back.stone, back.gold, user.id));
      if (acc.wood || acc.stone || acc.gold) st.push(DB.prepare('INSERT INTO village_give (user_id, score, at) VALUES (?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET score = score + excluded.score, at = excluded.at').bind(user.id, giveScore({ ...acc, gold2: acc.gold }), at),
        DB.prepare('INSERT INTO village_give2 (user_id, lv, wood, stone, gold, gold2, at) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(user_id, lv) DO UPDATE SET wood = wood + excluded.wood, stone = stone + excluded.stone, gold = gold + excluded.gold, gold2 = gold2 + excluded.gold2, at = excluded.at').bind(user.id, W.lv, acc.wood, acc.stone, acc.gold, acc.gold, at));
      await DB.batch(st); VRANK.clear();
      const v = await DB.prepare('SELECT * FROM village WHERE id = 1').first();
      if (v && v.lv === W.lv && v.wood >= P.need.wood && v.stone >= P.need.stone && v.gold >= P.need.gold) {
        const done = await DB.prepare('UPDATE village SET lv = lv + 1, wood = 0, stone = 0, gold = 0 WHERE id = 1 AND lv = ?').bind(W.lv).run();
        if (done.meta.changes) {
          await chron(env, 'village', `🎉 마을 사람들이 힘을 모아 「${P.n}」을(를) 완성했어요! 이제 모두 ${fxText(P.fx)}`);
          await toRooms(env, { act: 'event', e: { k: 'village', lv: W.lv + 1, n: P.n } });
        }
      }
      WORLD.at = 0; NEWS.at = 0;
    } };
  },
  // 방송 출석: 김치복님이 방송 중일 때 하루 한 번 (선물 없음, 칭호용 횟수만)
  '/api/live/checkin'(c, b, at) {
    if (!c._w?.live) fail(400, '지금은 방송 중이 아니에요');
    const day = dayKey(at); if (c.life.liveDay === day) fail(400, '오늘은 이미 출석했어요');
    c.life.liveDay = day; cntAdd(c, 'live');
    return { gift: 0 };
  },
  // ───── 4단계 ─────
  // 칭호 달기 (가진 것만)
  // 마을 주민 임무: 받기 · 안부 전하기 · 보상 받기 · 포기 (주민과 임무는 시간으로 정해짐 → npcList)
  '/api/npc/take'(c, b, at) {
    if (b.blk != null && Number(b.blk) !== npcBlk(at)) fail(409, '마을 주민이 바뀌었어요. 화면을 새로 고침해 주세요');   // 2026-11-20 화면과 서버가 다른 주민을 보고 있으면 거절 (예전엔 다른 주민 임무가 받아졌음)
    const st = npcState(c, at), p = npcList(st.blk)[Number(b.i)];
    if (!p) fail(400, '지금 마을에 없는 주민이에요');
    if (own(st.q, String(p.i))) fail(400, '이미 받은 임무예요');
    if (npcActive(st) >= NPC_MAX) fail(400, `임무는 한 번에 ${NPC_MAX}개까지 받을 수 있어요`);
    st.q[p.i] = { b: p.task.k === 'talk' || p.task.k === 'deliv' ? 0 : c.life.cnt[p.task.k] || 0, s: 0 }; cntAdd(c, 'npcTake');
    return { log: ['npc-take', p.task.n] };
  },
  '/api/npc/deliver'(c, b, at) {   // 2026-11-26 배달 임무: 왕 주민(김참치 등)에게 전함 {to: 'kc'|'sm'|'bs'|'es'}
    if (b.blk != null && Number(b.blk) !== npcBlk(at)) fail(409, '마을 주민이 바뀌었어요. 화면을 새로 고침해 주세요');
    const st = npcState(c, at), L = npcList(st.blk), to = NPC_DELIV.findIndex(x => x[0] === String(b.to || ''));
    const p = L.find(p => p.task.k === 'deliv' && p.task.dv === to && st.q[p.i]?.s === 0 && !st.q[p.i].t);
    if (to < 0 || !p) fail(400, '배달할 꾸러미가 없어요');
    st.q[p.i].t = 1; return { delivered: p.i };
  },
  '/api/npc/talk'(c, b, at) {
    if (b.blk != null && Number(b.blk) !== npcBlk(at)) fail(409, '마을 주민이 바뀌었어요. 화면을 새로 고침해 주세요');   // 2026-11-20 화면과 서버가 다른 주민을 보고 있으면 거절 (예전엔 다른 주민 임무가 받아졌음)
    const st = npcState(c, at), L = npcList(st.blk), to = Number(b.i);
    const p = L.find(p => p.task.to === to && st.q[p.i]?.s === 0 && !st.q[p.i].t);
    if (!p) fail(400, '전할 안부가 없어요');
    st.q[p.i].t = 1;
    return { talked: p.i };
  },
  '/api/npc/done'(c, b, at) {
    if (b.blk != null && Number(b.blk) !== npcBlk(at)) fail(409, '마을 주민이 바뀌었어요. 화면을 새로 고침해 주세요');   // 2026-11-20 화면과 서버가 다른 주민을 보고 있으면 거절 (예전엔 다른 주민 임무가 받아졌음)
    const st = npcState(c, at), p = npcList(st.blk)[Number(b.i)], q = p && own(st.q, String(p.i)) ? st.q[p.i] : null;
    if (!q || q.s !== 0) fail(400, '받은 임무가 없어요');
    if (npcProg(c, q, p.task) < p.task.v) fail(400, '아직 임무를 다 하지 못했어요');
    q.s = 1; const { gold, exp } = npcRew(c);
    c.gold += gold; addExp(c, exp); cntAdd(c, 'npc'); cntAdd(c, 'npcG', gold);
    return { npcDone: { i: p.i, gold, coin: 0 }, lexp: exp, log: ['npc-done', p.task.n] };
  },
  '/api/npc/drop'(c, b, at) {
    const st = npcState(c, at), i = String(Number(b.i));
    if (!own(st.q, i) || st.q[i].s !== 0) fail(400, '받은 임무가 없어요');
    delete st.q[i];
  },
  // 낚시왕 보상 (2026-11-19): 물고기 50마리마다 다음 부위 하나. 받은 것은 hats에 들어감 (순서대로라서 '몇 개 받았나'는 hats로 셈)
  '/api/fish/king'(c, b) { return kingClaim(c, 'fish', b); },
  '/api/mine/king'(c, b) { return kingClaim(c, 'mine', b); },
  '/api/wood/king'(c, b) { return kingClaim(c, 'wood', b); },   // 벌목왕 (2026-11-23): 손으로 벤 목재 100개마다   // 채굴왕 (2026-11-19): 손으로 캔 석재 100개마다
  '/api/title'(c, b) { const id = String(b.id || ''); if (!c.life.titles.includes(id)) fail(400, '아직 없는 칭호예요'); c.title = id; },
  // 뱃지 달기 (2026-11-20 도감 센터). id = '' 이면 떼기
  // 📘 가이드 퀘스트 (2026-11-20): 다 하면 보상 받고 다음 단계로 (건너뛰기는 2026-11-20 없앰)
  '/api/guide/mark'(c, b) {   // 화면에서만 알 수 있는 행동 (걷기·건물 누르기·바로가기 등). 지금 단계일 때만 셈
    const k = String(b.k || ''), q = guideQ(c); if (!q || q[4] !== k || !GUIDE_MARKS.includes(k)) fail(400, '지금 가이드 단계가 아니에요'); cntAdd(c, k);
  },
  '/api/guide/claim'(c) {
    const P = guideProg(c); if (!P) fail(400, '가이드 퀘스트를 모두 끝냈어요'); if (!P.ok) fail(400, `아직 다 못 했어요 (${P.n} / ${P.v})`);
    const r = P.q[8], exp = guideExp(c.lv); c.gold += r.gold || 0; cntAdd(c, 'guideG', r.gold || 0); c.life.res.wood += r.wood || 0; c.life.res.stone += r.stone || 0; const gx = giveExp(c, exp);   /* 2026-11-28 최고 레벨이면 경험치 몫도 골드 */
    const nx = guideNext(c); if (!nx) cntAdd(c, 'guideDone'); c._noEarn = 1;
    return { guide: { done: P.q[0], r: gx.gold ? { ...r, gold: (r.gold || 0) + gx.gold } : r, exp: gx.gold ? 0 : exp, end: !nx }, lexp: gx.gold ? 0 : exp, log: ['guide', P.q[0]] };
  },
  // 2026-12-04 사용자: 🐾 펫샵 (PET.dev = 관리자만). life.pet은 처음 쓸 때 만들고 외형 선택권 1장을 줌
  '/api/pet/open'(c) { petGate(c); return { pet: c.life.pet }; },
  '/api/pet/gacha'(c, b, at, out, env, user) {   // 외형 뽑기권 1장 → 아직 없는 외형 중 무작위
    const p = petGate(c), mat = matQty(c, 'pet_gt'); if ((p.gt | 0) < 1 && mat < 1) fail(400, '외형 뽑기권이 없어요');   // 2026-12-12 세공소에서 만든 뽑기권(재료 가방 pet_gt)도 씀 — 받은 것(p.gt) 먼저
    const pool = PET.looks.filter(x => !p.has.includes(x.id)); if (!pool.length) fail(400, '모든 외형을 이미 가지고 있어요');
    const n = Math.max(1, Math.min(99, Math.floor(+b?.n || 1), (p.gt | 0) + mat, pool.length)), gots = [];   // 2026-12-26 여러 장 한꺼번에 (없는 외형 수까지)
    for (let i = 0; i < n; i++) { const got = pool.splice(Math.floor(Math.random() * pool.length), 1)[0].id; if ((p.gt | 0) >= 1) p.gt--; else { c.life.mat.pet_gt -= 1; if (!c.life.mat.pet_gt) delete c.life.mat.pet_gt; } p.has.push(got); if (!p.cur) petWear(p, got, now()); gots.push(got); }
    return { pet: p, petGot: gots[gots.length - 1], petGots: gots, brag: [`🐾 ${user.nick}님이 펫 외형 뽑기에서 ${eul(gots.slice(0, 3).map(id => PET_BY[id].n).join(' · ') + (gots.length > 3 ? ` 외 ${gots.length - 3}종` : ''))} 뽑으셨습니다!`, 800] };
  },
  '/api/pet/pick'(c, b) {   // 외형 선택권 1장 → 고른 외형 (아직 없는 것만)
    const p = petGate(c), id = String(b.id || ''); if ((p.st | 0) < 1) fail(400, '외형 선택권이 없어요');
    if (!PET_BY[id]) fail(400, '없는 외형이에요'); if (p.has.includes(id)) fail(400, '이미 가지고 있는 외형이에요');
    p.st--; p.has.push(id); if (!p.cur) petWear(p, id, now()); return { pet: p, petGot: id };
  },
  '/api/pet/name'(c, b) {   // 2026-12-11 사용자: 펫 이름 짓기 (펫 밑에 보임 · 다른 사람도). '' = 이름 지우기
    const p = petGate(c), n = [...String(b.n || '').replace(/[\p{Cc}\p{Cf}<>]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, PET_NAME_MAX).join('');
    if (n && scanBad(n).hit) fail(400, '이름에 쓸 수 없는 말이 들어 있어요');
    if (n) p.nm = n; else delete p.nm; return { pet: p };
  },
  '/api/pet/wear'(c, b, at) {   // 데리고 다닐 외형 ('' = 혼자)
    const p = petGate(c), id = String(b.id || ''); if (id && !p.has.includes(id)) fail(400, '가지고 있지 않은 외형이에요');
    petWear(p, id, at); return { pet: p };
  },
  '/api/pet/use'(c, b, at) {   // 2026-12-11 소모품 쓰기 (간식 = 포만감 + · 장난감 · 샴푸 · 목걸이 · 꾸러미 = 효과 시간) → 친밀도 경험치 (하루 상한까지)
    const p = petGate(c), I = PET_ITEM[b.id]; if (!I) fail(400, '없는 펫 용품이에요'); if (!p.cur) fail(400, '먼저 펫을 데리고 다녀 주세요');
    if (matQty(c, I.id) < 1) fail(400, `${I.n}이(가) 없어요`);
    petTick(p, at); if (I.full && petFull(p, at) >= PET.full.max) fail(400, '펫이 배불러요 (포만감 가득)');
    c.life.mat[I.id] -= 1; if (!c.life.mat[I.id]) delete c.life.mat[I.id]; cntAdd(c, 'petUse_' + I.k);
    if (I.full) p.fu = Math.min(PET.full.max, petFull(p, at) + I.full);
    if (I.bf) { p.bf ||= {}; p.bf[I.bf[0]] = at + I.bf[1] * 1000; }
    const lv0 = petLv(p), g = petBond(p, I.bx || 0, at); return { pet: p, petUse: { id: I.id, bx: g, up: petLv(p) > lv0 ? petLv(p) : 0 } };
  },
  '/api/pet/ab'(c, b, at) {   // 능력 바꾸기 (무료). 2026-12-12 사용자: 24시간에 한 번 (처음 고를 땐 바로)
    const p = petGate(c), id = String(b.id || ''); if (!PET_AB[id]) fail(400, '없는 능력이에요'); if (p.ab === id) return { pet: p };
    if (p.ab) { petTick(p, at); if ((p.fu || 0) < PET.abFull) fail(400, `능력을 바꾸려면 포만감이 ${PET.abFull} 있어야 해요 (지금 ${Math.floor(p.fu || 0)})`); p.fu = Math.round(((p.fu || 0) - PET.abFull) * 100) / 100; p.abCh = at; }   /* 2026-12-14 사용자: 24시간 기다림 대신 포만감 50 */
    p.ab = id; if (!p.abAt) p.abAt = at; return { pet: p };   /* 2026-12-16 능력을 바꿔도 주기는 그대로 (바꿀 때마다 켜짐부터 시작하던 것) */
  },
  '/api/pet/dev'(c, b, at) {   // 시험용 (관리자만): gt · st · 소모품 · 친밀도 Lv · 포만감
    const p = petGate(c); const n = v => Math.max(0, Math.min(999, Number(v) | 0));
    p.gt = (p.gt | 0) + n(b.gt); p.st = (p.st | 0) + n(b.st); if (b.it) for (const I of PET.items) matAdd(c, I.id, n(b.it));
    if (b.blv != null) { p.blv = Math.max(1, Math.min(PET.bond.max, Number(b.blv) | 0)); p.bx = 0; }
    if (b.abfree) delete p.abCh;   // 2026-12-12 능력 바꾸기 24시간 기다림 없애기 (시험용)
    if (b.fu != null) { p.fu = Math.max(0, Math.min(PET.full.max, Number(b.fu) || 0)); p.fuAt = at; }
    if (b.day0) p.bd = null;
    return { pet: p };
  },
  '/api/wolf'(c, b) { const v = Number(b.k); if (!Number.isInteger(v) || v < 1 || v > WOLF_PET.n) fail(400, '없는 늑대예요'); if (jobOf(c) !== 'wildhunter') fail(400, '와일드헌터만 늑대를 고를 수 있어요'); c.life.wolf = v; },   // 2026-11-23 동행 늑대
  '/api/acc/buy'(c, b) {   // 2026-11-26 악세사리 사기 (값은 가진 악세사리 수만큼 두 배씩) → 바로 낌
    const a = ACCS.find(x => x.id === String(b.id || '')); if (!a) fail(400, '없는 악세사리예요');
    const key = 'acc:' + a.id; if (c.hats.includes(key)) fail(400, '이미 가지고 있어요');
    const cost = accCost(c.hats); spend(c, cost, 'skinG'); c.hats.push(key);
    c.life.acc = { ...(c.life.acc || {}), [a.t]: a.id }; return { cost, log: ['acc', a.id, cost] };
  },
  '/api/hair/buy'(c, b) {   // 2026-12-24 스킨샵 헤어 사기 (값은 가진 헤어 수만큼 두 배씩) → 바로 씀. 바꾸기는 /api/character
    const h = HAIR_SHOP.find(x => x.id === String(b.id || '')); if (!h) fail(400, '없는 헤어예요');
    const key = 'hair:' + h.id; if (c.hats.includes(key)) fail(400, '이미 가지고 있어요');
    const cost = hairCost(c.hats); spend(c, cost, 'skinG'); c.hats.push(key); c.hair = h.id; return { cost, log: ['hair', h.id, cost] };
  },
  '/api/acc/wear'(c, b) {   // {t: 'g'|'b', id: '' = 벗기} · {t: 'c', id: 헤어 색 번호 | '' = 헤어 색 따라가기} = 수염 색 (2026-11-26)
    if (b.t === 'c') { const i = b.id === '' || b.id == null ? '' : Number(b.id); if (i !== '' && !(Number.isInteger(i) && i >= 0 && i < HAIR_COLORS.length)) fail(400, '없는 색이에요'); c.life.acc = { ...(c.life.acc || {}), c: i }; return {}; }
    const t = b.t === 'b' ? 'b' : 'g', id = String(b.id || ''); if (id && !(ACCS.some(x => x.id === id && x.t === t) && c.hats.includes('acc:' + id))) fail(400, '가지고 있지 않아요');
    c.life.acc = { ...(c.life.acc || {}), [t]: id }; return {};
  },
  '/api/acc/set'(c, b) {   // 2026-11-26 스킨 프리셋: 안경 · 수염 · 수염 색을 한 번에 ('' = 없음). 가진 것만
    const g = String(b.g || ''), bd = String(b.b || ''), ok = (id, t) => !id || (ACCS.some(x => x.id === id && x.t === t) && c.hats.includes('acc:' + id));
    if (!ok(g, 'g') || !ok(bd, 'b')) fail(400, '가지고 있지 않은 악세사리예요');
    const A = { ...(c.life.acc || {}), g, b: bd }; if (b.c !== undefined) { const i = b.c === '' || b.c == null ? '' : Number(b.c); if (i !== '' && !(Number.isInteger(i) && i >= 0 && i < HAIR_COLORS.length)) fail(400, '없는 색이에요'); A.c = i; }
    c.life.acc = A; return {};
  },
  '/api/aura'(c, b) { const v = String(b.k || ''); if (v && !auraOk(c.hats, v)) fail(400, '그 세트 스킨을 3개 모아야 써요'); c.life.aura = v; },   // 2026-11-22 세트 이펙트 고르기 ('' = 없음)
  '/api/tagc'(c, b) { const v = String(b.c || ''); if (!TAG_COLORS.includes(v)) fail(400, '없는 색이에요'); c.life.tagc = v; },   // 이름표 배경색
  // 2026-11-23 왕 딱지 고르기 (여러 개면 하나만 보임): '' = 기본. 바로 딱지 기억(TOPS)에도 반영 → 다른 서버 인스턴스는 2분 안에
  '/api/toptag'(c, b, at, out, env, user) { const k = String(b.k || ''); if (k && k !== 'off' && !TOP_KEYS.includes(k)) fail(400, '잘못된 딱지예요');   /* 2026-12-01 'off' = 왕관 숨김 */ c.life.toptag = k; return { after: async () => { if (TOPS.v) (TOPS.v.pick ||= {})[user.id] = k; } }; },
  // 2026-12-15 사용자: 퀵 즐겨찾기 · 자동 생활 체크를 PC · 휴대폰 같이 (life.uset = {qfav: [이름…], aup: {일: 1}})
  '/api/uset'(c, b) {
    const U = (c.life.uset && typeof c.life.uset === 'object') ? c.life.uset : (c.life.uset = {});
    if (b.qfav !== undefined) { if (!Array.isArray(b.qfav)) fail(400, '잘못된 값이에요'); U.qfav = [...new Set(b.qfav.filter(x => typeof x === 'string' && x.length <= 24))].slice(0, 60); }
    if (b.aup !== undefined) { if (!b.aup || typeof b.aup !== 'object') fail(400, '잘못된 값이에요'); const A = {}; for (const k of ['farm', 'tree', 'rock', 'fish', 'sea', 'cafe']) if (b.aup[k]) A[k] = 1; U.aup = A; }
    return { uset: U };
  },
  '/api/rwarn/ok'(c, b, at) { if (c.life.rwarn && !c.life.rwarn.ok) c.life.rwarn.ok = at; return { log: ['rwarn-ok', '부정 거래 경고 확인'] }; },   // 2026-12-15 관리자 경고를 읽고 확인
  async '/api/ipwarn'(c, b, at, out, env, user) {   // 2026-12-15 같은 IP 계정 안내 동의
    if (String(b.txt || '').trim() !== '동의합니다') fail(400, '‘동의합니다’를 입력해 주세요');
    const ids = await ipLinks(env, user.id); c.life.ipAg = { ids, at };
    return { ipAg: 1, log: ['ipwarn', `같은 IP 계정 안내 동의 · 묶인 계정 ${ids.join(',')}`] };
  },
  '/api/badge'(c, b) { const id = String(b.id || ''); if (id && !hasBadge(c, id)) fail(400, '아직 없는 뱃지예요'); c.life.badge = id; },
  // 낚시점: 낚싯대 · 미끼 올리기 (2026-11-20부터 골드, 한 단계씩)
  '/api/fish/shop'(c, b) {
    const k = b.k; if (!own(FISH_SHOP, k)) fail(400, '없는 물건이에요'); const S = FISH_SHOP[k];
    const l = c.life.fish[k] || 0; if (l >= S.cost.length) fail(400, '이미 최고 단계예요');
    if ((c.lv || 1) < GEAR_LV[l + 1]) fail(400, `Lv.${GEAR_LV[l + 1]}부터 살 수 있어요`);   // 2026-11-29 레벨 제한
    const n = fishCasts(c.life.cnt); if (n < S.need[l]) fail(400, `낚시를 ${S.need[l] - n}번 더 해야 해요 (낚시 ${S.need[l]}번 필요)`);   // 2026-11-20 낚시 횟수 조건
    const lv = lifeState(c).fish.lv; if (lv < gearLvNeed(l)) fail(400, `낚시 Lv.${gearLvNeed(l)}부터 올릴 수 있어요 (지금 Lv.${lv})`);   // 2026-11-27 생활 레벨 조건
    spend(c, S.cost[l], 'fishShopG'); c.life.fish[k] = l + 1;
    return { log: ['fish-shop', `${k} Lv${l + 2}`] };
  },
  // 물고기 가방 팔기 (낚시점): ks = 팔 물고기 번호들. 확인 창의 값(want)과 다르면 거절 (그 사이 바뀐 경우)
  '/api/fish/sell'(c, b) {
    const bag = fishBag(c), ks = Array.isArray(b.ks) ? new Set(b.ks.map(Number).filter(Number.isInteger)) : null;
    if (!ks || !ks.size) fail(400, '팔 물고기를 골라 주세요');
    const sold = bag.filter(f => ks.has(f.k)); if (sold.length !== ks.size) fail(400, '가방에 없는 물고기가 있어요. 다시 열어 주세요');
    const gold = sold.reduce((a, f) => a + f.p, 0); if (Number.isFinite(b.want) && b.want !== gold) fail(400, '값이 바뀌었어요. 다시 확인해 주세요');
    c.life.fbag = bag.filter(f => !ks.has(f.k)); c.gold += gold; cntAdd(c, 'fishSold', sold.length); cntAdd(c, 'fishG', gold);
    return { sold: sold.length, gold, log: ['fish-sell', `${sold.length}마리 ${gold}`] };
  },
  // 2026-12-14 사용자: 👢 낡은 장화 분해 → 야생 가죽 (장화 하나에 하나, 가방에 있는 장화 모두)
  '/api/fish/boot'(c) {
    const bag = fishBag(c), boots = bag.filter(f => f.id === 'f15'); if (!boots.length) fail(400, '가방에 낡은 장화가 없어요');
    let n = 0; for (const f of boots) { if (!matAdd(c, 'drop_plain', 1)) break; n++; }
    if (!n) fail(400, '재료 가방이 꽉 차서 가죽을 넣을 수 없어요');
    const gone = new Set(boots.slice(0, n).map(f => f.k)); c.life.fbag = bag.filter(f => !gone.has(f.k)); cntAdd(c, 'bootDm', n);
    return { bootDm: n, log: ['fish-boot', `장화 ${n} → 야생 가죽`] };
  },
  // 2026-11-22 물고기 창고: put = 가방 → 창고, take = 창고 → 가방 (k 번호 목록)
  '/api/fish/store'(c, b) {
    const r = storeMove(fishBag(c), Array.isArray(c.life.fstore) ? c.life.fstore : [], b, FISH_BAG, FISH_STORE, '물고기를');
    c.life.fbag = r.bag; c.life.fstore = r.st; return { stored: r.n };
  },
  // 등급별 자동 판매 (낚자마자 팔기): g = { normal: 1, rare: 0, legend: 0 }
  '/api/fish/autosell'(c, b) { const g = b?.g || {}; c.life.fsell = Object.fromEntries(FG_KEYS.map(k => [k, g[k] ? 1 : 0])); },
  // ───── 🌱 텃밭 (2026-11-20 개편): 수수께끼 씨앗 심기 · 수확(작물 가방으로) · 팔기 · 호미/비료 · 농사왕 ─────
  // 심는 순간 작물·무게·값·다 자라는 시각을 정해서 저장 (그 뒤 장비를 바꿔도 안 바뀜). 화면에는 수확 전까지 작물을 안 알려 줌(meOut)
  '/api/farm/plant'(c, b, at) {   // i = 칸 번호 · all = 빈 칸 모두
    notSaverLife(c, at, b); const SF = sunFarm(c, b, at); if (!SF) farmHere(c, b);
    notWorking(c);   // 2026-11-22 알바 중에는 텃밭 일 안 됨
    const f = SF ? { plots: SF.plots } : c.life.farm, G = farmGear(c), n = SF ? SF.plots.length : farmPlots(G.hoe);   // 2026-11-29 레벨 제한 · 2026-12-07 햇살 밭은 16칸 모두 열림
    let idx;
    if (b.all) { idx = []; for (let i = 0; i < n; i++) if (!f.plots[i]) idx.push(i); if (!idx.length) fail(400, '빈 밭이 없어요'); }
    else { const i = Number(b.i); if (!Number.isInteger(i) || i < 0 || i >= (SF ? n : FARM.maxPlots)) fail(400, '없는 밭이에요'); if (i >= n) fail(400, '아직 잠긴 밭이에요. 호미를 올리면 열려요'); if (f.plots[i]) fail(400, '이미 심은 밭이에요'); idx = [i]; }
    let lureN = 0, seedN = 0;
    for (const i of idx) { const lu = lureCrop(c, G.hoe); if (SF) lu.mod = { ...(lu.mod || {}), legend: (lu.mod?.legend || 1) * SF.A.legendMul };   /* 2026-12-07 햇살 밭: 전설 ×1.5 */ let r = rollCrop(G.hoe, lu.t, lu.mod, gTier(G.hoe, G.fert)); if (!r) fail(500, '씨앗을 심을 수 없어요 (설정 오류)');
      if (lu.seed) seedN += lureSpend(c, 'seed');
      if (lu.use) lureN += lureSpend(c, 'fert');   /* 2026-11-25 7단계 특수 비료: 심은 칸마다 1번 (효과 없으면 안 씀) */
      if (c.life.lgCrop) for (let k = 0; k < 400 && CROP_BY[r.id]?.grade !== 'legend'; k++) r = rollCrop(9, 9) || r;   /* 관리자 치트: 전설 작물만 */
      f.plots[i] = { at, r: at + Math.round(r.sec * 1000 / lf5(b) / (1 + (derive(c).fx?.growSpd || 0) / 100)),   /* 2026-12-01 작물 성장 속도 (미식 스펙 · 작물 도감) */ id: r.id, g: r.g, p: r.p }; }
    cntAdd(c, 'plant', idx.length); if (SF) gaNote(c, at, SF.A.id, { t: idx.length, u: { ...(lureN && { [c._lu?.fert]: lureN }), ...(seedN && { [c._lu?.seed]: seedN }) } });   // 📋 오늘 채집 기록
    return { planted: idx.length, log: ['plant', `${idx.length}칸`], ...((lureN || seedN) && { lure: seedN && (!lureN || !lureOn(c, 'seed')) ? { k: 'seed', n: seedN, id: c._lu?.seed, left: lureOn(c, 'seed')?.left || 0 } : { k: 'fert', n: lureN, id: c._lu?.fert, left: lureOn(c, 'fert')?.left || 0 } }) };
  },
  '/api/farm/harvest'(c, b, at, out, env, user) {   // i = 칸 번호 · all = 다 자란 칸 모두
    notSaverLife(c, at, b); const SF = sunFarm(c, b, at); if (!SF) farmHere(c, b);
    notWorking(c);   // 2026-11-22 알바 중에는 텃밭 일 안 됨
    const DL = derive(c), f0 = c.life.farm, f = SF ? { plots: SF.plots, bag: f0.bag, sell: f0.sell, get seq() { return f0.seq; }, set seq(v) { f0.seq = v; } } : f0, mul = 1 + ((DL.fx.farmP || 0) + DL.lukV) / 100, cn = c.life.cnt, best = c.life.cbest ||= {}, got = [], lkG = []; let full = 0, lucky = 0, luckyEx = 0;   // 2026-11-23 운: 작물 값 + 행운(가끔 하나 더)
    const idx = b.all ? f.plots.map((_, i) => i) : [Number(b.i)];
    for (const i of idx) {
      const p = f.plots[i];
      if (!p || at < p.r) { if (!b.all) fail(400, p ? '아직 자라는 중이에요' : '빈 밭이에요'); continue; }
      const x = CROP_BY[p.id]; if (!x) { f.plots[i] = null; continue; }
      const sellNow = !!f.sell?.[x.grade];   // 2026-11-20 '수확하자마자 팔기'로 해 둔 등급은 가방에 안 넣고 바로 골드
      if (!sellNow && f.bag.length >= FARM.bag) { full = 1; continue; }
      f.plots[i] = null;
      const it = { k: (f.seq = (f.seq || 0) + 1), id: x.id, g: p.g, p: Math.min(FARM.priceMax, Math.round(p.p * mul)), at }, big = isBigCrop(x.id, p.g);
      if (sellNow) { c.gold += it.p; cntAdd(c, 'cropSold'); cntAdd(c, 'cropG', it.p); } else f.bag.push(it);
      if (Math.random() * 100 < DL.lucky && (sellNow || f.bag.length < FARM.bag)) { lucky++; const it2 = { ...it, k: (f.seq = f.seq + 1) }; lkG.push(it2); if (sellNow) { c.gold += it2.p; cntAdd(c, 'cropSold'); cntAdd(c, 'cropG', it2.p); } else f.bag.push(it2); cntAdd(c, 'lucky'); if (luckyRare(c, 'farm')) luckyEx = (luckyEx || 0) + 1; }   // 🍀 행운: 같은 작물 하나 더 · 2026-12-09 식물 섬유 하나 더
      got.push({ ...it, i, big, grade: x.grade, sold: sellNow ? 1 : 0 });
      cntAdd(c, 'cc_' + x.id); if (!best[x.id] || p.g > best[x.id]) best[x.id] = p.g;
      if (x.grade === 'rare') cntAdd(c, 'rareCrop'); if (x.grade === 'legend') cntAdd(c, 'legendCrop'); if (big) cntAdd(c, 'bigCrop');
    }
    let replant = 0; if (!SF && c.gfx?.replant) try { replant = GAME['/api/farm/plant'](c, { ...b, all: 1 }, at).planted || 0; } catch {}   /* 2026-12-16 스드1 건의: 공동 건설 '마을 텃밭 증축'을 지으면 수확한 칸에 바로 다시 심음 */
    if (!got.length) fail(400, full ? `작물 가방이 꽉 찼어요 (${FARM.bag}개). 텃밭 창고에서 팔아 주세요` : '다 자란 작물이 없어요');
    cntAdd(c, 'crops', got.length); const lx = LIFE_ON ? lifeGain(c, 'farm', got.length * LIFE_XP_EACH.farm, at, undefined, lf5(b)) : null, lexp = LIFE_ON ? 0 : lifeExp(c, 'crop', got.length); if (lexp) addExp(c, lexp);   // 2026-11-25 수확한 두둑마다 농사 경험치 (행운으로 더 나온 건 안 셈)
    // 농사 랭킹판 기록 (제일 비싼 · 제일 무거운 · 수확 수)
    const info = x => JSON.stringify({ id: x.id, g: x.g, p: x.p }), bp = got.reduce((a, x) => (x.p > a.p ? x : a)), bw = got.reduce((a, x) => (x.g > a.g ? x : a));
    const after = () => env.DB.prepare(`INSERT INTO farming (user_id, count, best_price, best_price_crop, best_w, best_w_crop, price_at, w_at, count_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(user_id) DO UPDATE SET count = count + excluded.count,
        price_at = CASE WHEN excluded.best_price > best_price THEN excluded.price_at ELSE price_at END, w_at = CASE WHEN excluded.best_w > best_w THEN excluded.w_at ELSE w_at END, count_at = excluded.count_at,
        best_price_crop = CASE WHEN excluded.best_price > best_price THEN excluded.best_price_crop ELSE best_price_crop END, best_price = MAX(best_price, excluded.best_price),
        best_w_crop = CASE WHEN excluded.best_w > best_w THEN excluded.best_w_crop ELSE best_w_crop END, best_w = MAX(best_w, excluded.best_w)`)
      .bind(user.id, got.length, bp.p, info(bp), bw.g, info(bw), Date.now(), Date.now(), Date.now()).run().then(() => weekBest(env, user.id, 'crop', bw.g, info(bw)));
    const lg = got.filter(g => g.grade === 'legend').reduce((a, x) => (!a || x.p > a.p ? x : a), null);
    const fiber = rollFiber(c, got.length), lsk = []; if (SF) { const A = [...got, ...lkG], fx = {}; for (const x of A) fx[x.id] = (fx[x.id] || 0) + 1; gaNote(c, at, SF.A.id, { n: A.length, v: A.reduce((a, x) => a + x.p, 0), x: (lx?.a || 0) + (lx?.t || 0), f: fx, m: { fiber: fiber + luckyEx }, top: [bp.id, bp.p, bp.g] }); }   // 📋 오늘 채집 기록
    for (let q = 0; q < got.length; q++) lsk.push(...lskRoll(c, 'farm'));
    lskTrack(c, 'farm', got.length); cntAdd(c, b.au ? 'lifeA_farm' : 'lifeD_farm', got.length); lskTrack(c, 'rareGet', got.filter(g => g.grade === 'rare' || g.grade === 'legend').length); lskTrack(c, 'legendGet', got.filter(g => g.grade === 'legend').length); lskTrack(c, 'legendCrop', got.filter(g => g.grade === 'legend').length);   // 2026-11-25 생활 스킨 미션   // 호미 (수확한 두둑마다)   // 2026-11-25 수확한 두둑마다 5% 식물 섬유
    return { ...(lsk.length && { lsk }), ...(replant && { replant }), got, lexp, lx, fiber, after, lucky: lucky ? { k: 'crop', n: lucky, ex: luckyEx ? 'fiber' : null, exn: luckyEx } : 0, legend: lg ? ['crop', { id: lg.id, n: CROP_BY[lg.id].n, g: lg.g, p: lg.p }] : null, log: ['harvest', `${got.length}개`], chron: got.some(g => g.grade === 'legend') ? ['farm', `전설 작물 ${got.filter(g => g.grade === 'legend').map(g => `${CROP_BY[g.id].n} ${cropW(g.g)}`).join(', ')}을(를) 수확했어요!`]   /* 2026-11-28 사용자: 작물도 무게 */ : null };
  },
  // 작물 가방 팔기: ks = 팔 작물 번호들. 확인 창의 합계(want)와 다르면 거절
  '/api/farm/sell'(c, b) {
    const f = c.life.farm, ks = Array.isArray(b.ks) ? new Set(b.ks.map(Number).filter(Number.isInteger)) : null;
    if (!ks || !ks.size) fail(400, '팔 작물을 골라 주세요');
    const sold = f.bag.filter(x => ks.has(x.k)); if (sold.length !== ks.size) fail(400, '가방에 없는 작물이 있어요. 다시 열어 주세요');
    const gold = sold.reduce((a, x) => a + x.p, 0); if (Number.isFinite(b.want) && b.want !== gold) fail(400, '값이 바뀌었어요. 다시 확인해 주세요');
    f.bag = f.bag.filter(x => !ks.has(x.k)); c.gold += gold; cntAdd(c, 'cropSold', sold.length); cntAdd(c, 'cropG', gold);
    return { sold: sold.length, gold, log: ['crop-sell', `${sold.length}개 ${gold}`] };
  },
  // 2026-11-22 작물 창고: put = 가방 → 창고, take = 창고 → 가방
  '/api/farm/store'(c, b) {
    const f = c.life.farm, r = storeMove(f.bag || [], Array.isArray(f.store) ? f.store : [], b, FARM.bag, CROP_STORE, '작물을');
    f.bag = r.bag; f.store = r.st; return { stored: r.n };
  },
  // 호미 · 비료 올리기 (한 단계씩): 골드 + 누적 수확 횟수 조건
  '/api/farm/shop'(c, b) {
    const f = c.life.farm, k = b.k === 'hoe' ? 'hoe' : b.k === 'fert' ? 'fert' : null; if (!k) fail(400, '없는 물건이에요');
    const T = k === 'hoe' ? HOES : FERTS, l = f[k] || 0; if (l >= T.length - 1) fail(400, '이미 최고 단계예요');
    if ((c.lv || 1) < GEAR_LV[l + 1]) fail(400, `Lv.${GEAR_LV[l + 1]}부터 살 수 있어요`);   // 2026-11-29 레벨 제한
    const nx = T[l + 1], have = c.life.cnt.crops || 0; if (have < nx[5]) fail(400, `수확을 ${nx[5] - have}번 더 해야 해요 (누적 수확 ${nx[5]}번 필요)`);
    const lv = lifeState(c).farm.lv; if (lv < gearLvNeed(l)) fail(400, `농사 Lv.${gearLvNeed(l)}부터 올릴 수 있어요 (지금 Lv.${lv})`);   // 2026-11-27 생활 레벨 조건
    spend(c, nx[4], 'farmShopG'); f[k] = l + 1;
    return { log: ['farm-shop', `${k} Lv${l + 2}`] };
  },
  '/api/farm/autosell'(c, b) { const g = b?.g || {}; c.life.farm.sell = Object.fromEntries(FG_KEYS.map(k => [k, g[k] ? 1 : 0])); },   // 수확하자마자 팔기 (등급별)
  '/api/farm/king'(c, b) { return kingClaim(c, 'farm', b); },
  '/api/hunt/king'(c, b) { return kingClaim(c, 'hunt', b); },
  '/api/enh/king'(c, b) { c.life.cnt = c.life.cnt || {}; c.life.cnt.enhSum = enhSum(c); return kingClaim(c, 'enh', b); },   // 2026-11-24 강화왕: 6칸 강화 단계 합
  '/api/job/skin'(c, b) { if (!JOB_OPEN) fail(400, '전직은 준비 중이에요'); const set = Object.hasOwn(JOB_KING, String(b.set)) ? b.set : 'paladin'; if (JOBS[set].dev && !c._adm) fail(400, '아직 준비 중이에요');   /* 2026-11-23 와일드헌터 세트도 */ return kingClaim(c, set, b); },   // 2026-11-23 워록 세트도 (b.set)   // 2026-11-23 팔라딘 세트 (전직관 헤럴드 '스킨' 탭, 팔라딘으로 잡은 몬스터 2만·4만·6만·8만)
  '/api/cafe/king'(c, b) { (c.life.cnt ||= {}).cafeLv = Math.max(c.life.cnt.cafeLv || 0, cafeLv(c)); return kingClaim(c, 'cafe', b); },   // 2026-11-22 알바왕(메이드복) 세트 (카페)   // 2026-11-21 사냥왕 세트 (사냥꾼 쉼터)
  '/api/hunt/incense'(c) {   // 2026-11-21 사냥꾼 쉼터 향로 올리기 (사냥터 몬스터 +1마리)
    if (c.hunt) fail(400, '사냥 중에는 올릴 수 없어요');
    const l = c.life.inc || 0; if (l >= INCENSE.max) fail(400, '이미 최고 단계예요');
    const [gold, need, lvNeed] = INCENSE.lv[l], have = c.life.cnt?.kills || 0; if (c.lv < lvNeed) fail(400, `Lv.${lvNeed}부터 올릴 수 있어요`); if (have < need) fail(400, `몬스터를 ${(need - have).toLocaleString()}마리 더 잡아야 해요 (누적 ${need.toLocaleString()}마리 필요)`);
    spend(c, gold, 'incG'); c.life.inc = l + 1;
    return { log: ['incense', `Lv${l + 1}`] };
  },   // 농사왕 세트 (텃밭 창고 '농사왕' 탭)
  // 채집: 마을의 나무·바위 (사람마다 따로 자람)
  '/api/gather/area'(c, b, at) {
    if (b.action === 'enter') { townOnly(c); notWorking(c); const A = GATHER_AREAS.find(x => x.id === b.area), q = A && gatherAreaReq(c, A); if (q && !q.ok) fail(400, `${A.name}은(는) ${q.n} Lv.${q.need}부터 들어갈 수 있어요 (지금 Lv.${q.lv})`); }   // 2026-12-13 사용자
    return { gatherArea: gatherAreaTime(c, at, b.action, b.area, b.lease, b.bg ? 1 : 0) };
  },
  '/api/gather/extend'(c, b, at) {   // 2026-12-11 사용자: 하루 한 번 · 채집 구역 하나만 3시간 연장
    const r = gatherExtend(c, at, b.area, b.lease);
    if (r.err) fail(400, r.err);
    return { ...r, log: ['gaExt', b.area] };
  },
  async '/api/gather'(c, b, at, out, env, user) {
    notSaverLife(c, at, b);   // 2026-11-30 지시서 32
    townOnly(c); notWorking(c);
    const n = gatherNode(Number(b.node)); if (!n || n.off || n.area !== b.area) fail(400, '없는 자원이에요');
    if (n.area && !gatherAreaTime(c, at, 'tick', n.area, b.lease).active) fail(403, '채집 맵 이용 시간이 끝났거나 입장 정보가 만료됐어요');
    const L = c.life, G = GATHER[n.k];
    const fk = lf5(b), gs = Math.max(GATHER.gap, gatherSec(c, n.k, G.sec) * 1000 * .8); { const iv = gs / fk, tat = Math.max(L.gTat || 0, at); if (tat - at > iv * 1.5) fail(429, '너무 빨라요'); L.gTat = tat + iv; }   /* 2026-12-09 제보 '채광 빠르다고 성공 안 됨': 예전엔 바로 앞 요청과의 간격만 봐서 휴대폰 인터넷이 잠깐 느렸다 빨라지면 정상 플레이도 걸렸음 → 평균 속도만 막음 (일찍 온 요청은 한 번 반 간격까지 봐줌) */   // 2026-11-30 지시서 32: 화면과 같은 채집 시간(도구 속도 반영)의 80% (예전 1.2초 고정이라 실제 채집 1.9초보다 짧았음)
    if ((L.nodes[n.i] || 0) > at) fail(400, `아직 자라는 중이에요 (${Math.ceil((L.nodes[n.i] - at) / 60e3)}분)`);
    const x = Number(b.x), y = Number(b.y);
    if (!(Math.abs(x - (n.x + .5) * T) < 2.6 * T && Math.abs(y - (n.y + .5) * T) < 2.6 * T)) fail(400, '조금 더 가까이 가서 해 주세요');
    const DG = derive(c), luckyG = Math.random() * 100 < DG.lucky;
    const base = G.amt[0] + Math.floor(Math.random() * (G.amt[1] - G.amt[0] + 1));
    const amt = (base + (DG.fx.gather || 0)) * (luckyG ? 2 : 1);   // 2026-11-23 🍀 행운: 두 배
    const ck = G.res === 'wood' ? 'trees' : 'rocks', cn = c.life.cnt || (c.life.cnt = {});   // 2026-11-21 캔 나무·바위 '횟수' (wood·stone은 얻은 개수)
    if (cn[ck] === undefined) cn[ck] = gatherGuess(cn, ck);   // 처음 한 번: 예전에 모은 개수로 어림
    L.res[G.res] += amt; cntAdd(c, G.res, amt); cntAdd(c, ck); L.gatherAt = at;
    const [minRegrow, maxRegrow] = n.area ? [20000, 30000] : G.regrow;
    L.nodes[n.i] = Math.round(at + (minRegrow + Math.random() * (maxRegrow - minRegrow)) / fk);
    for (const k of Object.keys(L.nodes)) if (L.nodes[k] < at) delete L.nodes[k];   // 다 자란 기록은 지움
    if (!n.area && !isSolid(Math.floor(x / T), Math.floor(y / T))) { c.x = x; c.y = y; }
    const lk = G.res === 'wood' ? 'wood' : 'mine', lx = LIFE_ON ? lifeGain(c, lk, LIFE_XP_EACH[lk], at, undefined, fk) : null, lexp = LIFE_ON ? 0 : lifeExp(c, 'gather'); if (lexp) addExp(c, lexp);   // 2026-11-25 벌목 2 · 채광 3 (대박이어도 한 번)
    if (luckyG) cntAdd(c, 'lucky');
    const rare = gatherRare(c, user.id, n, Math.random, at), lsk = lskRoll(c, lk), lx2 = luckyG ? luckyRare(c, n.k, rare.kind) : null;
    if (luckyG && rare.extra && matAdd(c, rare.extra, rare.n)) { rare.x2 = 1; rare.n *= 2; }   /* 2026-12-14 빈ㅡ이 건의: 대박이면 같이 나온 고급 채집물(구리 광석 등)도 두 배 */   // 2026-12-09 대박 = 고급 채집물 하나 더
    lskTrack(c, lk); cntAdd(c, (b.au ? 'lifeA_' : 'lifeD_') + lk); if (rare.kind !== 'normal') { lskTrack(c, 'rareGet'); if (lk === 'mine') lskTrack(c, 'rareNode'); else lskTrack(c, 'rareTree'); if (rare.kind === 'legend') lskTrack(c, 'legendGet'); } if (rare.extra && LM_GEM.has(rare.extra)) lskTrack(c, 'gemGet');   // 2026-11-25 생활 스킨 미션 (대박 추가분은 안 셈)   // 생활 도구 스킨 (벌목 · 채광 한 번마다)   // 2026-11-25 희귀 나무 · 광맥: 노드 종류(캔 횟수로 정해짐) + 추가 재료 하나 (기본 자원 · 대박과 따로)
    if (n.area) { const m = { [G.res]: amt }; for (const [k, q] of [[rare.extra, rare.n || 1], [lx2, 1]]) if (k) m[k] = (m[k] || 0) + q; gaNote(c, at, n.area, { n: 1, x: (lx?.a || 0) + (lx?.t || 0), m }); }   // 📋 오늘 채집 기록
    return { ...(lsk.length && { lsk, chron: lskChron(user, lsk) }), res: G.res, amt, until: L.nodes[n.i], lexp, lx, rare, lucky: luckyG ? { k: G.res, n: amt, ex: lx2 } : 0 };
  },
  // 벌목소·채석장 알바: 고용 · 모인 것 받기
  '/api/work/hire'(c, b, at) {
    const k = b.kind; if (!own(WORK, k)) fail(400, '없는 곳이에요'); const W = WORK[k];
    const w = c.life.work[k]; if (w.n >= W.max) fail(400, `알바는 ${W.max}명까지예요`);
    const cost = W.hire(w.n + 1);
    if (c.gold < cost.gold) fail(400, '골드가 부족해요');
    for (const r of ['wood', 'stone']) if (cost[r] && c.life.res[r] < cost[r]) fail(400, `${r === 'wood' ? '목재' : '석재'}가 부족해요`);
    workSettle(w, k, at, c.life.res); c.gold -= cost.gold; fundAdd(c, cost.gold); cntAdd(c, 'hireG', cost.gold); for (const r of ['wood', 'stone']) if (cost[r]) c.life.res[r] -= cost[r];
    w.n++; cntAdd(c, 'hire');
    return { log: ['hire', `${k} ${w.n}`] };
  },
  '/api/work/collect'(c, b, at) {
    const k = b.kind; if (!own(WORK, k)) fail(400, '없는 곳이에요'); const W = WORK[k];
    const w = c.life.work[k], { have } = workSettle(w, k, at, c.life.res); if (have < 1) fail(400, c.life.res[W.res] < W.per ? `${W.res === 'wood' ? '목재' : '석재'}가 없어서 알바가 쉬고 있어요` : '아직 가공한 게 없어요');
    w.acc -= have; c.life.res[W.res] -= have * W.per; matAdd(c, W.out, have); cntAdd(c, 'w_' + W.out, have);   // 2026-12-03 사용자: 알바 = 내 목재 · 석재 가공 (3 → 1)
    return { out: W.out, used: have * W.per, res: W.res, amt: have };
  },
  // 소원 분수: 5분에 한 번, 100골드 (2026-11-21 개편: 꽝 30%, 사냥 N분어치 골드·경험치, 버프 60분, 잭팟 = 모인 돈 × 2)
  // play()가 다시 시도해도 같은 결과가 나오게 굴린 값·잭팟 금액은 b에 기억 (잭팟을 두 번 받지 않게)
  async '/api/wish'(c, b, at, out, env, user) {   // 2026-11-23 사용자: 사냥 중에도 현황판 ⛲ 버튼으로 빌 수 있게 (townOnly 뺌)
    const L = c.life, left = Math.ceil((wishReadyAt(L.wishAt) - at) / 1000);
    if (left > 0) fail(400, `분수가 아직 잔잔해요. ${Math.ceil(left / 60)}분 뒤에 다시 빌 수 있어요`);
    // 2026-11-23 개편: 값 = 레벨 × 100 (💎 큰 소원 × 1000 = 고른 효과 확률 2배, 음료 확률에서 뺌). 빌 때마다 📘 분수의 축복(경험치 +20% 3분) + 결과 하나 (꽝 없음)
    const big = !!b.big, pick = big ? String(b.pick || '') : '';
    if (big && !WISH_PICK.includes(pick)) fail(400, '큰 소원으로 노릴 효과를 골라 주세요');
    const cost = wishCost(c.lv, big);
    spend(c, cost, 'wishG'); L.wishAt = at; cntAdd(c, 'wish'); L.wbl = at + WISH_BLESS.min * 60e3;
    if (!b._o) setWishTop((await tops(env))?.lvN);   // 2026-11-26 잭팟 확률 = 랭킹 1위 레벨 기준
    const o = b._o ||= rollWish(c.lv, pick), r = { k: o.k, big, pick, bless: WISH_BLESS.min };
    if (o.k === 'jackpot' && (b._hb ??= (await heistBusy(env)) ? 1 : 0)) {   // 2026-11-26 사용자: 감옥 · 도둑 사건 중엔 잭팟 대신 음료 (예전 황금기)
      o.k = 'pots'; o.t = ['s', 'l', 'xl'][Math.floor(Math.random() * 3)]; o.n = WISH_N.pots[0] + Math.floor(Math.random() * (WISH_N.pots[1] - WISH_N.pots[0] + 1)); r.k = 'pots'; r.jpLock = 1; }
    if (o.k === 'pots') {   // 음료 10~100개 (최대 999는 못 넘음). 고른 종류가 꽉 찼으면 자리 있는 종류로
      const ks = [o.t, ...['s', 'l', 'xl'].filter(k => k !== o.t)], t = ks.find(k => (c.pots[k] || 0) < 999) || o.t;
      r.t = t; r.n = Math.max(0, Math.min(o.n, 999 - (c.pots[t] || 0))); c.pots[t] = (c.pots[t] || 0) + r.n;
    }
    if (o.k === 'bgc') { r.n = o.n; L.bgc = (L.bgc || 0) + o.n; }
    if (o.k === 'tix') { const lt = (o.w ??= Math.random() < .5 ? 'l' : 'g') === 'l', g = lt ? ldgTicket(c, at, false) : gdgTicket(c, at, false); r.w = o.w; r.n = Math.max(0, Math.min(o.n, HUNT_TIX.max - g.n)); g.n += r.n; }   // 2026-12-02 사용자: '던전 티켓' = 황금 던전 · 전리품 던전 중 무작위   // 황금 던전 티켓 (사냥 티켓과 같은 99장까지)
    const wb = wishBuff(o.k, c.lv);
    delete L.wbp;   // 고르지 않고 또 빌면 예전 고르기는 '지금 버프 유지'로 끝
    if (wb) {   // 버프는 한 칸. 2026-11-25 사용자: 다른 버프가 걸려 있으면 고르게 (같은 버프면 그냥 새로 덮어씀)
      const nb = { k: o.k, until: at + WISH_BUFF_MIN * 60e3, fx: wb.fx, d: wb.d }, cur = L.buff && L.buff.until > at ? L.buff : null;
      r.buff = o.k; r.min = WISH_BUFF_MIN; r.d = wb.d;
      if (cur && cur.k !== o.k) { L.wbp = { ...nb, at }; r.choose = { old: { k: cur.k, d: cur.d, left: Math.ceil((cur.until - at) / 1000) }, now: { k: o.k, d: wb.d, min: WISH_BUFF_MIN } }; }
      else L.buff = nb;
    }
    if (o.k === 'jackpot') b._hon ??= HEIST.on && (await heistOnGet(env)) ? 1 : 0;   // 2026-11-26 관리자가 켰을 때만 도둑 사건
    if (o.k === 'jackpot' && b._hon) {   // 2026-11-26 사용자: 잭팟은 바로 안 주고 도둑 사건으로 (고르기 60초)
      if (!b._hs) { const info = { defer: 1 }; const g = await jackpot(env, user, info); b._hs = await heistOpen(env, user, c, g, info.last || 0, info.win); }   // 2026-11-26 사용자: 역대 당첨자 명단은 사건 결과가 나온 뒤에 (heist.js winRow)
      r.heist = b._hs; r.gold = b._hs?.amount || 0; cntAdd(c, 'jackpot');
    }
    else if (o.k === 'jackpot') { b._jp ??= await jackpot(env, user); r.gold = b._jp; b._jk ??= JACK_ON ? await jackOpen(env, user, c, Math.floor(r.gold * JACK.share)) : null; r.jk = b._jk; c.gold += r.gold - (b._jk?.pool || 0); c._noEarn = 1; cntAdd(c, 'jackpot'); cntAdd(c, 'jpG', r.gold - (b._jk?.pool || 0)); }   // 2026-11-23 잭팟 레이드에 당첨금 일부를 검
    return { wish: r, log: ['wish', o.k], chron: o.k === 'jackpot' && !r.heist ? ['wish', `소원 분수에서 💰 잭팟! 🪙 ${r.gold.toLocaleString()}골드를 받았어요`] : null,
      after: async () => { await env.DB.prepare('UPDATE fountain SET pool = pool + ?, cnt = cnt + 1 WHERE id = 1').bind(cost).run().then(() => { FOUNT.at = 0; }).catch(() => {}); if (o.k === 'jackpot' && !r.heist) await toRooms(env, { act: 'brag', text: `💰 ${user.nick}님이 분수에서 잭팟이 터졌습니다! ${r.gold.toLocaleString()}골드 획득!` }).catch(() => {}); } };   // 던진 골드는 분수에 모임 · 2026-11-25 잭팟 채팅 알림
  },
  // 2026-11-25 분수에서 다른 버프가 나왔을 때 고르기: take 1 = 새 버프(지금부터 30분), 0 = 지금 버프 유지
  '/api/wish/pick'(c, b, at) {
    const L = c.life, p = L.wbp; if (!p) fail(400, '고를 버프가 없어요');
    delete L.wbp;
    if (+b.take === 1) { L.buff = { k: p.k, until: at + WISH_BUFF_MIN * 60e3, fx: p.fx, d: p.d }; return { wpick: { take: 1, k: p.k } }; }
    return { wpick: { take: 0 } };
  },
  // 집: 짓기(처음) · 옮기기(이사) · 지붕 색. 집 자리는 서버가 지도로 확인
  async '/api/house/build'(c, b, at, out, env, user) {
    townOnly(c);
    const x = Number(b.x), y = Number(b.y), roof = Math.max(0, Math.min(HOUSE.roofs.length - 1, Math.trunc(Number(b.roof)) || 0)), had = !!c.life.house;
    if (!Number.isInteger(x) || !Number.isInteger(y)) fail(400, '집을 지을 수 없는 자리예요');
    const others = (await env.DB.prepare('SELECT x, y FROM houses WHERE user_id != ?').bind(user.id).all()).results;
    const why = canHouseD(x, y, others); if (why) fail(400, why);
    // 집은 치복동 A동에 (2026-11-19). 타운에 있던 집(d 없음)은 처음 한 번 무료로 다시 놓음
    const cost = !had ? HOUSE.cost : c.life.house.d ? HOUSE.move : { gold: 0, wood: 0, stone: 0 };
    if (c.gold < cost.gold) fail(400, '골드가 부족해요');
    for (const r of ['wood', 'stone']) if (c.life.res[r] < cost[r]) fail(400, `${r === 'wood' ? '목재' : '석재'}가 부족해요`);
    c.gold -= cost.gold; fundAdd(c, cost.gold); cntAdd(c, 'houseG', cost.gold); c.life.res.wood -= cost.wood; c.life.res.stone -= cost.stone;
    c.life.house = { ...(had ? c.life.house : { lv: 0 }), x, y, d: 1, roof: had ? c.life.house.roof : roof }; if (!had) cntAdd(c, 'house');
    const h = c.life.house;
    return { moved: had, log: ['house', `${x},${y}`], chron: had ? null : ['house', '치복동에 집을 지었어요'],
      after: async () => { await env.DB.prepare('INSERT INTO houses (user_id, x, y, roof, at, lv) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET x = excluded.x, y = excluded.y, roof = excluded.roof, at = excluded.at, lv = excluded.lv').bind(user.id, h.x, h.y, h.roof, at, h.lv || 0).run(); await toRooms(env, { act: 'house', h: { id: user.id, nick: user.nick, ...h } }); } };
  },
  // 집 업그레이드 (한 단계씩, 점점 비쌈). 수입이 바뀌기 전에 먼저 정산
  // 2026-11-26 사용자: 집에 놓은 수조에 물고기 넣기 (물고기 가방에서 옮김, 이미 있으면 서로 바꿈) · take = 꺼내서 가방으로
  async '/api/house/aq'(c, b, at, out, env, user) {
    const h = c.life.house, u = String(b.u || ''); if (!u || !(Array.isArray(h?.furn) && h.furn.some(p => p.u === u))) fail(400, '설치한 수조가 아니에요');
    const r = await env.DB.prepare("SELECT tpl FROM mk_items WHERE uuid = ? AND owner = ? AND state = 'placed'").bind(u, user.id).first(); if (r?.tpl !== 'furn_aquarium') fail(400, '수조가 아니에요');
    const A = h.aq && typeof h.aq === 'object' ? h.aq : (h.aq = {}), bag = fishBag(c);
    for (const k of Object.keys(A)) if (!h.furn.some(p => p.u === k) && !Object.hasOwn(A, k)) delete A[k];
    if (b.take) { if (!A[u]) fail(400, '수조가 비어 있어요'); if (bag.length >= FISH_BAG) fail(400, '물고기 가방이 꽉 찼어요'); bag.push(A[u]); delete A[u]; houseRoomReset(user.id); return { aq: null }; }
    const i = bag.findIndex(f => f.k === b.k); if (i < 0) fail(400, '가방에 없는 물고기예요');
    const [f] = bag.splice(i, 1); if (A[u]) bag.push(A[u]); A[u] = f; houseRoomReset(user.id); return { aq: f };
  },
  async '/api/house/up'(c, b, at, out, env, user) {
    /* 2026-12-04 사용자: 사냥 중에도 됨 (퀵 메뉴) */
    const h = c.life.house; if (!h) fail(400, '먼저 집을 지어 주세요');
    const nx = HOUSE_TIERS[(h.lv || 0) + 1]; if (!nx) fail(400, '이미 가장 높은 단계예요');
    const cost = nx.cost;
    if (c.gold < cost.gold) fail(400, '골드가 부족해요');
    for (const r of ['wood', 'stone']) if (c.life.res[r] < cost[r]) fail(400, `${r === 'wood' ? '목재' : '석재'}가 부족해요`);
    for (const [id, q] of Object.entries(nx.mats || {})) if (matQty(c, id) < q) fail(400, `${MAT_BY[id]?.n || id}이(가) 부족해요 (${matQty(c, id)} / ${q})`);   // 2026-11-26 사용자: 생활 가공품 필요
    for (const [id, q] of Object.entries(nx.mats || {})) c.life.mat[id] -= q;
    houseSettle(h, at);
    c.gold -= cost.gold; fundAdd(c, cost.gold); cntAdd(c, 'houseG', cost.gold); c.life.res.wood -= cost.wood; c.life.res.stone -= cost.stone; h.lv = (h.lv || 0) + 1; if (nx.inc && !h.at) h.at = at;
    const refit = await furnRefit(c, env, user); houseRoomReset(user.id);   // 2026-11-25 새 크기에서 안 맞는 가구는 보관함으로 (지우지 않음)
    return { ...(refit.length && { tx: refit.flatMap(q => [q, env.DB.prepare('INSERT INTO mk_g_item (x) SELECT 1 WHERE changes() = 0')]) }), log: ['house-up', String(h.lv)], chron: h.lv >= 3 ? ['house', `집을 ${nx.n}(으)로 올렸어요!`] : null,
      after: async () => { await env.DB.prepare('UPDATE houses SET lv = ? WHERE user_id = ?').bind(h.lv, user.id).run(); await toRooms(env, { act: 'house', h: { id: user.id, nick: user.nick, ...h } }); } };
  },
  // 임대 수입 받기 (호화로운 집부터)
  '/api/house/collect'(c, b, at) {
    const h = c.life.house; if (!h) fail(400, '먼저 집을 지어 주세요');
    const s = houseSettle(h, at); if (!s.rate) fail(400, `${HOUSE_TIERS.findIndex(t => t.inc) + 1}단계 ${HOUSE_TIERS.find(t => t.inc)?.n}부터 임대 수입이 시작돼요`);
    if (s.have < 1) fail(400, '아직 모인 수입이 없어요');
    c.gold += s.have; h.acc -= s.have; cntAdd(c, 'rentG', s.have);
    return { got: s.have, log: ['house-inc', String(s.have)] };
  },
  async '/api/house/roof'(c, b, at, out, env, user) {
    if (!c.life.house) fail(400, '먼저 집을 지어 주세요');
    c.life.house.roof = Math.max(0, Math.min(HOUSE.roofs.length - 1, Math.trunc(Number(b.roof)) || 0));
    const h = c.life.house;
    return { after: async () => { await env.DB.prepare('UPDATE houses SET roof = ? WHERE user_id = ?').bind(h.roof, user.id).run(); await toRooms(env, { act: 'house', h: { id: user.id, nick: user.nick, ...h } }); } };
  },
  // 능력치 찍기 (남은 포인트 안에서)
  '/api/stats'(c, b) {
    const add = b.add || {}; let sum = 0;
    for (const k of Object.keys(STATS)) { const v = add[k] ?? 0; if (!Number.isInteger(v) || v < 0 || v > 400) fail(400, '능력치 값이 이상해요'); sum += v; }
    if (!sum) fail(400, '올릴 능력치를 골라 주세요');
    if (sum > c.points) fail(400, '남은 포인트가 부족해요');
    for (const k of Object.keys(STATS)) c[k] += add[k] ?? 0;
    c.points -= sum; cntAdd(c, 'statUp');
  },
};
async function saveLook(req, env, user) {
  const b = await readBody(req), c = await env.DB.prepare('SELECT hats FROM characters WHERE user_id = ?').bind(user.id).first();
  const owned = JSON.parse(c.hats);
  const face = FACES.includes(b.face) ? b.face : null, body = BODIES.includes(b.body) ? b.body : null;
  const eyes = b.eyes === 'dot' || (EYE_SKINS.some(e => e.id === b.eyes) && owned.includes('eye:' + b.eyes)) ? b.eyes : null;
  const hat = typeof b.hat === 'string' && (owned.includes(b.hat) || HATS.some(h => h.free && h.id === b.hat)) ? b.hat : null;
  const hair = b.hair != null && hairOk(owned, hairId(b.hair)) ? hairId(b.hair) : null,   /* 2026-11-25 건의: 소개만 바꿔도 hair가 없어서 민머리로 바뀌던 것 */
    hairC = HAIR_COLORS.includes(b.hairC) ? b.hairC : null, hh = typeof b.hatHair === 'boolean' ? (b.hatHair ? 1 : 0) : null;
  const suit = b.suit === '' || b.suit === 'base' || (typeof b.suit === 'string' && SUITS.some(s => s.id === b.suit) && owned.includes('suit:' + b.suit)) ? b.suit : null;
  let wsk = null;
  if (b.wsk && typeof b.wsk === 'object') {   // { sword, bow, staff }: 빈 값 = 기본 무기 그림
    wsk = {};
    for (const t of ['sword', 'bow', 'staff']) { const v = b.wsk[t]; if (typeof v === 'string' && v && WSKINS.some(w => w.t === t && w.id === v) && owned.includes(`wsk:${t}:${v}`)) wsk[t] = v; }
    wsk = JSON.stringify(wsk);
  }
  let intro = null;
  if (typeof b.intro === 'string') {
    intro = b.intro.replace(/\s+/g, ' ').trim();
    if ([...intro].length > 30) fail(400, '한 줄 소개는 30글자까지예요');
    const r = scanBad(intro); if (r.hard) fail(400, '한 줄 소개에 쓸 수 없는 말이 있어요'); intro = r.text;
  }
  // ver + 1: 같은 때 다른 요청(사냥 정산 등)이 옛 값으로 덮어쓰지 않게
  await env.DB.prepare('UPDATE characters SET face = COALESCE(?, face), body = COALESCE(?, body), eyes = COALESCE(?, eyes), hat = COALESCE(?, hat), hair = COALESCE(?, hair), hair_c = COALESCE(?, hair_c), hat_hair = COALESCE(?, hat_hair), suit = COALESCE(?, suit), wsk = COALESCE(?, wsk), intro = COALESCE(?, intro), ver = ver + 1, updated_at = ? WHERE user_id = ?')
    .bind(face, body, eyes, hat, hair, hairC, hh, suit, wsk, intro, now(), user.id).run();
  return json({ me: await loadMe(env, user) });
}
// 나무·바위 자리는 캐고 나면(그루터기·돌 흔적) 지나갈 수 있음 (2026-11-20) → 위치 저장은 그 칸도 허락
const NODE_T = new Set(NODES.map(n => n.y * MW + n.x)), walkSolid = (x, y) => isSolid(x, y) && !NODE_T.has(y * MW + x);
async function saveMove(req, env, user) {
  const b = await readBody(req), x = Number(b.x), y = Number(b.y);
  if (!Number.isFinite(x) || !Number.isFinite(y)) fail(400, '위치가 이상해요');
  const cx = Math.max(T / 2, Math.min(MW * T - T / 2, x)), cy = Math.max(T / 2, Math.min(MH * T - T / 2, y));
  if (walkSolid(Math.floor(cx / T), Math.floor(cy / T))) return json({ ok: false });
  // 사냥 중에는 마을 위치를 바꾸지 않음
  // 2026-11-20 위치 저장이 '화면 켜짐' 신호도 겸함 (life.seen). ver는 안 올림 → 다른 저장과 부딪혀 다시 하는 일이 줄어듦
  const t = now();
  await env.DB.prepare("UPDATE characters SET x = ?, y = ?, life = CASE WHEN json_valid(life) THEN json_set(life, '$.seen', ?) ELSE life END, updated_at = ? WHERE user_id = ? AND hunt = ''").bind(cx, cy, t, t, user.id).run();
  return json({ ok: true });
}
// 닉네임 바꾸기 (2026-11-18): 일주일에 한 번. 로그인 아이디도 새 닉네임으로 바뀜
const NICK_GAP = 7 * 864e5;
async function changeNick(req, env, s) {
  const b = await readBody(req), user = s.user, nick = String(b.nick || '').trim(), t = now();
  if (user.nick_at && t - user.nick_at < NICK_GAP) { const d = Math.ceil((user.nick_at + NICK_GAP - t) / 864e5); fail(429, `닉네임은 일주일에 한 번만 바꿀 수 있어요 (${d}일 남음)`); }
  if (nick === user.nick) fail(400, '지금 닉네임과 같아요');
  if (!allOk(nickChecks(nick))) fail(400, '닉네임 규칙을 확인해 주세요 (띄어쓰기 포함 2~10글자, 한글·영문·숫자·띄어쓰기)');
  if (nick === OWNER_NICK && !user.is_admin) fail(400, '쓸 수 없는 닉네임이에요');
  if (scanBad(nick).hit) fail(400, '닉네임에 쓸 수 없는 말이 들어 있어요');
  const same = await findUser(env, nick); if (same && same.id !== user.id) fail(409, '이미 있는 닉네임이에요');
  await env.DB.batch([
    env.DB.prepare('UPDATE users SET nick = ?, nick_key = ?, nick_at = ? WHERE id = ?').bind(nick, nick.toLowerCase(), t, user.id),
    env.DB.prepare('INSERT INTO activity (user_id, kind, detail, at) VALUES (?, ?, ?, ?)').bind(user.id, 'nick', `${user.nick} → ${nick}`, t),
  ]);
  RANK_MEM_CLEAR();
  await toRooms(env, { act: 'nick', id: user.id, n: nick });   // 마을에 있는 사람들 화면의 이름표도 바로
  try { await env.CHZZK.get(env.CHZZK.idFromName('main')).fetch('https://chzzk/nick'); } catch {}   // 치지직 채팅 연동도 새 닉네임으로 바로 (예전엔 30초 기억 때문에 늦었음)
  return json({ ok: true, nick, nickAt: t });
}
// 2026-11-20 치지직 연동 확인 (닉네임 창 버튼 · 닉네임 바꾼 뒤): 방송 중인지 · 이번 방송 채팅에 이 닉네임이 있었는지 · 지금 마을에서 연동되는 자리인지
async function chzzkCheck(env, user) {
  let cz = { live: false, at: 0 }; try { cz = await (await env.CHZZK.get(env.CHZZK.idFromName('main')).fetch('https://chzzk/seen?n=' + encodeURIComponent(user.nick))).json(); } catch {}
  let town = null;
  for (let ch = 1; ch <= MAX_CH && !town; ch++) try { town = await (await env.TOWN.get(env.TOWN.idFromName('town-' + ch)).fetch('https://town/where?id=' + user.id)).json(); } catch {}
  return json({ nick: user.nick, live: !!cz.live, seen: cz.at || 0, town });
}
async function changePw(req, env, s) {
  const b = await readBody(req), user = s.user;
  const locked = lockedMsg(user); if (locked) fail(429, locked);
  if (!(await checkPw(user, b.old))) { const r = await countFail(env, user); fail(401, typeof r === 'string' ? r : `지금 비밀번호가 맞지 않아요 (${r}/${LOCK_FAILS})`); }
  const pw = String(b.pw || '');
  if (!allOk(pwChecks(pw, user.nick))) fail(400, '새 비밀번호: 영문+숫자 8글자 이상, 닉네임·흔한 비밀번호 X');
  const salt = randB64(16);
  await env.DB.batch([
    env.DB.prepare('UPDATE users SET pw_hash = ?, pw_salt = ?, pw_iter = ?, fail_count = 0 WHERE id = ?').bind(await pbkdf2(pw, salt, PBKDF2_ITER), salt, PBKDF2_ITER, user.id),
    env.DB.prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash != ?').bind(user.id, s.tokenHash),   // 이 기기 말고 다른 곳은 로그아웃
    env.DB.prepare('INSERT INTO activity (user_id, kind, at) VALUES (?, ?, ?)').bind(user.id, 'password', now()),
  ]);
  return json({ ok: true });
}
async function newRecovery(req, env, user) {
  const b = await readBody(req);
  const locked = lockedMsg(user); if (locked) fail(429, locked);
  if (!(await checkPw(user, b.pw))) { const r = await countFail(env, user); fail(401, typeof r === 'string' ? r : `비밀번호가 맞지 않아요 (${r}/${LOCK_FAILS})`); }
  const code = newCode();
  await env.DB.prepare('UPDATE users SET rec_hash = ?, fail_count = 0 WHERE id = ?').bind(await sha256(normCode(code)), user.id).run();
  await log(env, user.id, 'recovery-code');
  return json({ ok: true, code });
}

// 낚시 한 번 (손·자동 같이 씀): 쿨타임 확인 → 물고기 정하기 → 낚을 확률로 성공/실패 → 바로 팔아서 골드·낚시 코인
// b.w = [x, y] 찌를 던진 물 칸 → 바다면 바다 물고기, 아니면(강·연못) 강 물고기
// 던지기: 쿨타임 확인 후 던진 자리·시각만 기억 (life.fcast). 결과는 당길 때 정함
async function fishCast(c, b, at, env, user) {
  townOnly(c); notWorking(c);
  // 2026-11-20 마지막으로 던진 시각은 캐릭터(life.fcAt)에 같이 저장 → 낚시 기록표를 읽고 쓰지 않음 (DB 쓰기 줄이기)
  const fk = lf5(b), left = Math.ceil(((c.life.fcAt || 0) + FISHING.cooldown / fk - at) / 1000);
  if (left > 0) fail(429, `${left}초 뒤에 다시 던질 수 있어요`);
  if (fishBag(c).length >= FISH_BAG && !FG_KEYS.every(g => c.life.fsell?.[g])) fail(400, `물고기 가방이 꽉 찼어요 (${FISH_BAG}마리). 낚시점에서 팔아 주세요`);
  // 2026-12-07 🎣 강과 바다가 만나는 곳 (개인 구역): 나룻배 둘레는 모두 바다 · 던질 때마다 입장 정보 확인
  if (b.area) {
    const A = GATHER_AREAS.find(a => a.id === b.area && a.kind === 'fish'); if (!A) fail(400, '없는 구역이에요');
    if (!gatherAreaTime(c, at, 'tick', A.id, b.lease).active) fail(403, '채집 맵 이용 시간이 끝났거나 입장 정보가 만료됐어요');
    const wait = Math.round(fishWait() / fk / (1 + (derive(c).fx?.fishSpd || 0) / 100));
    c.life.fcast = { at, wait, ar: A.id, ...(fk > 1 ? { fk } : {}) }; c.life.fcAt = at;
    return { wait, cooldown: FISHING.cooldown / fk, cast: 1 };
  }
  const w = Array.isArray(b.w) && b.w.length === 2 && b.w.every(Number.isInteger) ? b.w : null;
  if (!w || !waterIn(w[0], w[1])) fail(400, '물에만 낚싯대를 던질 수 있어요');   // 2026-11-20 지도 밖(가장자리 바깥)이나 땅에 던진 건 거절
  // 찌 자리는 던진 물 칸에서 2칸 안이어야 함 (멀리서 물고기 그림자만 노리지 못하게)
  const p = w && Array.isArray(b.p) && b.p.length === 2 && b.p.every(Number.isFinite) && Math.hypot(b.p[0] - (w[0] + .5) * T, b.p[1] - (w[1] + .5) * T) < 2 * T ? b.p : null;
  const q = Array.isArray(b?.q) && b.q.length === 2 && Number.isFinite(+b.q[0]) && Number.isFinite(+b.q[1]) ? [+b.q[0], +b.q[1]] : null, wait = Math.round(fishWait() / fk / (1 + (derive(c).fx?.fishSpd || 0) / 100));   // 2026-12-01 미식 스펙 낚시 속도 (입질까지 시간)
  c.life.fcast = { at, wait, w, p, q, ...(fk > 1 ? { fk } : {}) }; c.life.fcAt = at;
  return { wait, cooldown: FISHING.cooldown / fk, cast: 1 };
}
// 당기기: 던진 지 wait가 지났을 때만 (조금 일찍은 봐줌). 너무 오래 지나면 놓침
async function fishReel(c, now, env, user) {
  townOnly(c); notWorking(c);
  const fc = c.life.fcast; if (!fc) fail(400, '던진 낚싯대가 없어요');
  if (now < fc.at + fc.wait - 300) fail(400, '아직 입질이 없어요');   // 2026-11-30 지시서 32: 1.5초 → 0.3초 (화면은 입질 0.6초 뒤에 당김, 시계 오차만 봐줌)
  delete c.life.fcast;
  const cn = c.life.cnt || (c.life.cnt = {}); cn.cast = fishCasts(cn) + 1;   // 낚시 횟수 (낚든 놓치든 당기면 1번)
  if (now > fc.at + fc.wait + 30e3) return { caught: false, gone: 1, cooldown: FISHING.cooldown, fish: { i: '💨', n: '물고기', grade: 'common' } };
  return fishOnce(c, fc, fc.at, env, user, now);
}
const fishBag = c => (Array.isArray(c.life.fbag) ? c.life.fbag : (c.life.fbag = []));
// 2026-11-22 가방 ↔ 창고 옮기기 (물고기·작물 같이 씀). 칸이 넘치면 통째로 거절
function storeMove(bag, st, b, bagMax, stMax, what) {
  const ids = x => (Array.isArray(x) ? new Set(x.slice(0, 400).map(Number).filter(Number.isInteger)) : new Set());
  const put = ids(b.put), take = ids(b.take);
  if (!put.size && !take.size) fail(400, `옮길 ${what} 골라 주세요`);
  const P = bag.filter(x => put.has(x.k)), Tk = st.filter(x => take.has(x.k));
  if (P.length !== put.size || Tk.length !== take.size) fail(400, '목록이 바뀌었어요. 창을 다시 열어 주세요');
  const nb = bag.filter(x => !put.has(x.k)).concat(Tk), ns = st.filter(x => !take.has(x.k)).concat(P);
  if (ns.length > stMax) fail(400, `창고가 모자라요 (${stMax}칸까지)`);
  if (nb.length > bagMax) fail(400, `가방이 모자라요 (${bagMax}칸까지)`);
  return { bag: nb, st: ns, n: P.length + Tk.length };
}
async function fishOnce(c, b, at, env, user, now) {
  const fd = Array.isArray(c.life.fday) ? c.life.fday : [];   // [날짜, 그날 낚은 수] (2026-11-20 기록표 대신 캐릭터에)
  const ar = GATHER_AREAS.find(a => a.id === b.ar && a.kind === 'fish');   // 2026-12-07 강과 바다가 만나는 곳: 강 · 바다 물고기 모두, 모두 그림자 낚시, 전설 ×1.5
  const w = Array.isArray(b.w) && b.w.length === 2 && b.w.every(Number.isInteger) ? b.w : null, sea = ar ? 'both' : !!w && tileAt(w[0], w[1]) === WATER && seaAt(w[0], w[1]);
  // 물고기 그림자 근처에 던지면 좋은 물고기 (미끼 +3단계로 두 번 굴려 비싼 것, 낚을 확률 +12%p)
  const gone = Array.isArray(c.life.fsh) ? c.life.fsh : (c.life.fsh = []), p = Array.isArray(b.p) && b.p.length === 2 && b.p.every(Number.isFinite) ? b.p : null;
  // 그림자 판정 (2026-11-18 후하게): 찌 자리 또는 누른 자리(찌에서 5칸 안) · 지금/3초 전/6초 전 그림자 위치
  const q = Array.isArray(b?.q) && p && Number.isFinite(+b.q[0]) && Number.isFinite(+b.q[1]) && Math.hypot(b.q[0] - p[0], b.q[1] - p[1]) < 5 * T ? [+b.q[0], +b.q[1]] : null;
  const reps = Array.isArray(c.life.fsr) ? c.life.fsr : [];   // 2026-11-24 낚을 때마다 새로 생긴 그림자
  let sh = null; if (p && !ar) for (const dt of [0, 3000, 6000]) { sh = shadowAt(at - dt, p[0], p[1], gone, reps) || (q && shadowAt(at - dt, q[0], q[1], gone, reps)); if (sh) break; }
  const D = derive(c), F = fishGear(c), wait = 0, tv = gTier(F.rod, F.bait);   // 2026-11-29 레벨 제한: 레벨이 쓸 수 있는 장비 단계까지만
  // 2026-11-20 새 규칙: 먼저 낚을 확률(낚싯대) → 낚았으면 물고기 정하기(미끼·낚싯대). 그림자 근처면 미끼 +3단계로 두 번 굴려 비싼 것
  // 2026-11-25 7단계 특수 미끼: 이번 한 번의 미끼 단계(+2) · 희귀 배율. 효과가 있을 때만 1번 씀 (놓쳐도 씀, 그림자 덤까지 합쳐 이미 최고면 안 씀)
  const lgOnly = !!c.life.lgOnly, lu = lgOnly ? { t: F.bait, mod: null, use: false } : lureFish(c, F.rod, sea, sh || ar ? FSHADOW.bait : 0); if (lu.use) lureSpend(c, 'bait');
  if (ar) lu.mod = { ...(lu.mod || {}), legend: (lu.mod?.legend || 1) * ar.legendMul };
  let fish = rollFish(F.rod, lu.t, sea, lu.mod, tv);
  if (sh || ar) { const b2 = Math.min(9, lu.t + FSHADOW.bait), f2 = rollFish(F.rod, b2, sea, lu.mod, tv), f3 = rollFish(F.rod, b2, sea, lu.mod, tv); fish = f2.price >= f3.price ? f2 : f3; }
  // 관리자 치트 lgOnly: 전설만 + 늘 낚임
  if (lgOnly) for (let i = 0; i < 400 && fish.grade !== 'legend'; i++) fish = rollFish(RODS.length - 1, BAITS.length - 1, sea);
  const base = { wait, cooldown: FISHING.cooldown, sea: ar ? !!fish.sea : sea, sh: sh ? sh.id : 0, ...(ar && { area: ar.id }), ...(lu.use && { lure: { k: 'bait', id: c._lu?.bait, left: lureOn(c, 'bait')?.left || 0 } }) };
  const luU = lu.use && c._lu?.bait ? { [c._lu.bait]: 1 } : {}; if (ar) gaNote(c, now, ar.id, { t: 1, u: luU });   // 📋 오늘 채집 기록: 던진 횟수 · 쓴 미끼 (놓쳐도)
  if (!lgOnly && Math.random() >= Math.min(1, fishHit(F.rod, D.fx) + (sh || ar ? FSHADOW.hit : 0))   /* 2026-12-21 민들래 · 사용자: 100% 넘으면 무조건 (예전 99% 상한) */) return { ...base, caught: false, fish: { i: fish.i, n: fish.n, grade: fish.grade, id: fish.id } };
  const day = dayKey(now), dayN = fd[0] === day ? fd[1] + 1 : 1; c.life.fday = [day, dayN]; const tired = 1;   // 2026-11-21 사용자 요청: '하루 400마리 넘으면 값 절반' 없앰 (원래 매크로 대비용) // 하루에 너무 많이 낚으면 값이 절반
  const big = isBigFish(fish), price = Math.round(fish.price * tired), info = JSON.stringify({ id: fish.id, i: fish.i, n: fish.n, grade: fish.grade, len: fish.len, price });
  const sell = Math.min(FISH_PRICE_MAX, Math.round(price * (1 + ((D.fx.fishP || 0) + (D.fx.fishC || 0) + D.lukV) / 100)));   // 2026-11-23 운: 물고기 값
  const info2 = JSON.stringify({ id: fish.id, i: fish.i, n: fish.n, grade: fish.grade, len: fish.len, price: sell });
  // 물고기 가방에 넣음 (최대 FISH_BAG). 그 등급을 '낚자마자 팔기'로 해 두었거나 가방이 꽉 찼으면 바로 팔림
  const bag = fishBag(c), auto = !!c.life.fsell?.[fish.grade] || bag.length >= FISH_BAG;
  if (auto) { c.gold += sell; cntAdd(c, 'fishSold'); cntAdd(c, 'fishG', sell); } else {   /* 2026-11-23 낚자마자 팔린 것도 '판 물고기'로 셈 (작물은 원래 셈) */ const k = c.life.fbk = (c.life.fbk || 0) + 1; bag.push({ k, id: fish.id, len: fish.len, p: sell, at: now }); }
  const luckyF = Math.random() * 100 < D.lucky && (auto || bag.length < FISH_BAG);   // 2026-11-23 🍀 행운: 같은 물고기 한 마리 더
  if (luckyF) { if (auto) { c.gold += sell; cntAdd(c, 'fishSold'); cntAdd(c, 'fishG', sell); } else { const k = c.life.fbk = (c.life.fbk || 0) + 1; bag.push({ k, id: fish.id, len: fish.len, p: sell, at: now }); } cntAdd(c, 'fish'); cntAdd(c, 'lucky'); }
  const lfx = luckyF ? luckyRare(c, 'fish') : null;   // 2026-12-09 대박 = 진주 하나 더
  cntAdd(c, 'fish'); cntAdd(c, 'fc_' + fish.id); if (fish.grade === 'legend') cntAdd(c, 'lf_' + fish.id);   // fc_ = 도감용 어종별 수, lf_ = 전설 칭호
  if (sh) { const old = (Math.floor(at / FSHADOW.slot) - 8) * 10, keep = FSHADOW.life + 10000; c.life.fsh = [...gone.filter(id => (id > 1e11 ? id >= at - keep - 1500 : id >= old)), sh.id];   // 낚은 그림자는 사라짐 (새로 생긴 그림자 번호 = 시각이라 따로 정리)
    c.life.fsr = [...reps.filter(r => Array.isArray(r) && r[0] >= at - keep), [at, sh.id % 100000]]; }   // 2026-11-24 다른 곳에 하나 새로 (전체 수 그대로)
  { const hi = fish.grade === 'rare' || fish.grade === 'legend'; lskTrack(c, 'fish'); const seaF = ar ? fish.sea : sea; if (seaF) lskTrack(c, 'seaFish'); if (hi) { lskTrack(c, 'rareGet'); if (seaF) lskTrack(c, 'rareSea'); } if (fish.grade === 'legend') { lskTrack(c, 'legendGet'); lskTrack(c, 'legendFish'); } }   // 2026-11-25 생활 스킨 미션
  const pearl = rollPearl(c), lsk = lskRoll(c, 'fish'), lx = LIFE_ON ? lifeGain(c, 'fish', LIFE_XP_EACH.fish, now, undefined, b.fk || 1) : null, lexp = LIFE_ON ? 0 : lifeExp(c, 'fish'); if (lexp) addExp(c, lexp);   // 2026-11-25 낚시 성공 한 번 = 5 (행운으로 한 마리 더여도 한 번)
  if (ar) { const q = luckyF ? 2 : 1; gaNote(c, now, ar.id, { n: q, v: sell * q, x: (lx?.a || 0) + (lx?.t || 0), f: { [fish.id]: q }, m: { pearl: (pearl ? 1 : 0) + (lfx ? 1 : 0) }, top: [fish.id, sell, fish.len] }); }   // 📋 오늘 채집 기록
  if (big) cntAdd(c, 'perfect'); if (fish.grade === 'legend') cntAdd(c, 'legendFish'); if (fish.n === '낡은 장화') cntAdd(c, 'boot');
  return { ...base, caught: true, big, lexp, lx, pearl, ...(lsk.length && { lsk }), lucky: luckyF ? { k: 'fish', n: 1, ex: lfx } : 0, fish: { ...fish, price: sell }, sold: auto ? 1 : 0, bagN: bag.length, tired: tired < 1, chron: fish.grade === 'legend' ? ['fish', `전설 물고기 ${fish.n} ${fish.len}cm를 낚았어요!`] : lskChron(user, lsk) || null, legend: fish.grade === 'legend' ? ['fish', { id: fish.id, n: fish.n, len: fish.len, p: sell }] : null,
    after: async () => { await env.DB.prepare(`INSERT INTO fishing (user_id, bait, count, gold, day, day_n, best_price, best_price_fish, best_len, best_len_fish, price_at, len_at, count_at) VALUES (?, '', 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(user_id) DO UPDATE SET count = count + 1, gold = gold + excluded.gold, day = excluded.day, day_n = excluded.day_n,
        price_at = CASE WHEN excluded.best_price > best_price THEN excluded.price_at ELSE price_at END, len_at = CASE WHEN excluded.best_len > best_len THEN excluded.len_at ELSE len_at END, count_at = excluded.count_at,
        best_price_fish = CASE WHEN excluded.best_price > best_price THEN excluded.best_price_fish ELSE best_price_fish END, best_price = MAX(best_price, excluded.best_price),
        best_len_fish = CASE WHEN excluded.best_len > best_len THEN excluded.best_len_fish ELSE best_len_fish END, best_len = MAX(best_len, excluded.best_len)`)
      .bind(user.id, sell, day, dayN, sell, info2, fish.len, info2, Date.now(), Date.now(), Date.now()).run(); await weekBest(env, user.id, 'fish', fish.len, info2); delete RANK_MEM._fish; delete RANK_MEM.fishp; delete RANK_MEM.fishl; delete RANK_MEM.fishn; } };   // 낚았을 때만 한 번 씀 (없으면 새로). 2026-11-21 낚은 순간의 값(효과 포함)으로 기록하고 랭킹 기억을 비움 → 바로 반영
}

// ───────── 랭킹 (2026-11-17): 레벨 · 번 돈 · 낚시 · 강화 합 · 기여도. 상위 50명 + 내 순위. 1분 동안 기억 ─────────
// json 칸이 비었거나 깨진 계정이 하나라도 있으면 json_extract가 검색 전체를 실패시킴 → json_valid로 먼저 확인 (2026-11-17)
const jx = (col, path) => `COALESCE(CASE WHEN json_valid(${col}) THEN json_extract(${col}, '${path}') END, 0)`;
const ENH_SUM = ['sword', 'bow', 'staff', 'hat', 'armor', 'shoes'].map(k => jx('c.enh', '$.' + k)).join(' + ');
// 2026-12-26 사용자: 모든 랭킹에서 값이 같으면 먼저 도달한 사람이 위. 낚시 · 농사 표는 price_at · len_at · w_at · count_at (migration 0053), 캐릭터 기록(life.cnt 등)은 life.rkt[종목] = [값, 그 값이 된 시각] (play()의 rankTick). 시각이 없으면 적기 전부터 그 값이었던 것 = 가장 먼저
const RKT = { earn: c => c.life.earn, kills: c => c.life.cnt?.kills, wood: c => c.life.cnt?.wood, stone: c => c.life.cnt?.stone, enhG: c => c.life.cnt?.enhG, ldeat: c => c.life.cnt?.ldEat, enh: c => Object.values(c.enh || {}).reduce((a, v) => a + (+v || 0), 0) };
function rankTick(c, at) { const old = c.life.rkt && typeof c.life.rkt === 'object', R = old ? c.life.rkt : (c.life.rkt = {}); for (const k in RKT) { const v = Math.floor(+RKT[k](c) || 0); if (R[k]?.[0] !== v) R[k] = [v, old ? at : 0]; } }
const rkt = k => `-${jx('c.life', `$.rkt.${k}[1]`)}`;
const RANK = {
  lv: { v: 'c.lv', t: `CASE WHEN c.lv >= ${LV_CAP} THEN -COALESCE(NULLIF(${jx('c.life', '$.lv200')}, 0), 9e15) ELSE c.exp END`, min: 10 },   // 2026-11-29 사용자: 최고 레벨끼리는 먼저 도달한 사람이 위 (life.lv200 = 도달 시각)   // 2026-11-20 사용자 요청: 레벨 랭킹은 Lv.10부터
  earn: { v: jx('c.life', '$.earn'), t: rkt('earn') },
  kills: { v: jx('c.life', '$.cnt.kills'), t: rkt('kills') },
  wood: { v: jx('c.life', '$.cnt.wood'), t: rkt('wood') },    // 2026-11-23 벌목 랭킹: 손으로 벤 목재 (/api/gather만 셈, 알바는 안 셈)
  stone: { v: jx('c.life', '$.cnt.stone'), t: rkt('stone') },  // 2026-11-23 채굴 랭킹: 손으로 캔 석재   // 2026-11-21 사냥 랭킹: 잡은 몬스터 수
  fishp: { v: 'COALESCE(f.best_price, 0)', t: '-COALESCE(f.price_at, 0)', i: 'f.best_price_fish' },   // 제일 비싼 물고기
  fishl: { v: 'COALESCE(f.best_len, 0)', t: '-COALESCE(f.len_at, 0)', i: 'f.best_len_fish' },       // 제일 큰 물고기
  fishn: { v: 'COALESCE(f.count, 0)', t: '-COALESCE(f.count_at, 0)' },                              // 제일 많이 잡은 (2026-11-20)
  enh: { v: `(${ENH_SUM})`, t: rkt('enh') },
  enhG: { v: jx('c.life', '$.cnt.enhG'), t: rkt('enhG') },   // 2026-11-28 사용자: 대장간 랭킹 = 강화에 쓴 골드 (2026-11-23부터 센 값) · 1위 = 강화왕 왕관
  ldeat: { v: jx('c.life', '$.cnt.ldEat'), t: rkt('ldeat') },   // 2026-12-25 사용자: 전설 요리 랭킹 = 지금까지 먹은 전설 요리 수
  give: { v: 'ROUND(COALESCE(g.score, 0))', t: '-COALESCE(g.at, 0)' },   // 기여도: 공동 건설에 기부한 점수

  life: { v: jx('c.life', '$.lx.s'), t: `CASE WHEN ${jx('c.life', '$.lx.s')} >= ${LIFE_SK.length * 100} THEN -COALESCE(NULLIF(MAX(${LIFE_SK.map(k => jx('c.life', `$.lx.t100.${k}`)).join(', ')}), 0), 9e15) ELSE ${jx('c.life', '$.lx.t')} END` },   // 2026-12-26 건의(0루트0): 700레벨끼리는 먼저 달성한 사람이 위 (마지막 분야가 100이 된 시각, 예전엔 계정 번호 순)
  // 2026-12-01 사용자: 생활 분야별 랭킹 (경험치 순, Lv.100끼리는 도달 시각 life.lx.t100.<분야>가 빠른 사람이 위, 기록이 없으면 맨 뒤)
  ...Object.fromEntries(LIFE_SK.map(k => ['lx_' + k, { v: 'MIN(' + LXP_MAX + ', ' + jx('c.life', `$.lx.xp.${k}`) + ')', t: `CASE WHEN ${jx('c.life', `$.lx.xp.${k}`)} >= ${LXP_MAX} THEN -COALESCE(NULLIF(${jx('c.life', `$.lx.t100.${k}`)}, 0), 9e15) ELSE 0 END` }])),   // 2026-11-25 생활 레벨 합계 (같으면 경험치 합계)
};
const RANK_MEM = {}, RANK_LOADING = new Map();
const rankFish = s => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
// 랭킹에 안 나오는 계정 (2026-11-17 사용자 요청: 김치복 · 테스트, 그리고 시험용 zz 계정)
const RANK_MEM_CLEAR = () => { for (const k in RANK_MEM) delete RANK_MEM[k]; RANK_LOADING.clear(); };
// 2026-11-25 경제 기록 (생활 대개편 준비, 기록만 하고 게임에는 안 씀)
// ccuLog: 5분마다 마을 채널별 접속 인원 → ccu 표 / econDay: 매일 새벽 4시 모든 캐릭터의 life.cnt 합계(출처별 골드 *G 키 등) + 보유 골드 → econ_day 표 (테스트 · zz 계정 뺌)
// 모든 마을 채널의 접속자 (15초 기억). 테스트 · zz 계정은 빼고, 레벨 높은 순
const ONLINE = { at: 0, v: null, p: null };
async function onlineList(env) {
  if (ONLINE.v && Date.now() - ONLINE.at < 15e3) return ONLINE.v; if (ONLINE.p) return ONLINE.p;
  ONLINE.p = (async () => {
    const chs = await Promise.all(Array.from({ length: MAX_CH }, (_, i) => env.TOWN.get(env.TOWN.idFromName('town-' + (i + 1))).fetch('https://town/list').then(r => r.json()).catch(() => [])));
    const seen = new Set(), list = [];
    chs.forEach((L, i) => { for (const a of L || []) { if (seen.has(a.id) || a.n === TEST_NICK || String(a.n || '').startsWith('zz')) continue; seen.add(a.id); list.push({ ...a, ch: i + 1 }); } });
    list.sort((a, b) => (b.lv || 0) - (a.lv || 0) || String(a.n).localeCompare(String(b.n), 'ko'));
    ONLINE.v = { n: list.length, list, at: Date.now() }; ONLINE.at = Date.now(); return ONLINE.v;
  })().finally(() => { ONLINE.p = null; });
  return ONLINE.p;
}
async function ccuLog(env, t) {
  const ns = [], ms = []; for (let ch = 1; ch <= MAX_CH; ch++) { let n = 0, m = 0; try { [n, m] = (await (await env.TOWN.get(env.TOWN.idFromName('town-' + ch)).fetch('https://town/count')).text()).split(',').map(v => +v || 0); } catch {} ns.push(n || 0); ms.push(m || 0); }
  await env.DB.prepare('INSERT OR REPLACE INTO ccu (at, n, ch) VALUES (?, ?, ?)').bind(Math.floor(t / 3e5) * 3e5, ns.reduce((a, b) => a + b, 0), ns.join(',') + ';' + ms.join(',')).run();   // 2026-12-08 ch = '채널별 인원;채널별 휴대폰 인원'
}
async function econDay(env, day) {
  const rows = (await env.DB.prepare("SELECT c.gold, c.lv, c.life FROM characters c JOIN users u ON u.id = c.user_id WHERE u.nick <> ? AND u.nick NOT LIKE 'zz%'").bind(TEST_NICK).all()).results;
  const sum = {}, skip = /^(fc_|cc_|mk_|m2_|kw_|kj_)/; let gold = 0;
  for (const r of rows) { gold += r.gold || 0; let L; try { L = JSON.parse(r.life || '{}'); } catch { continue; } for (const [k, v] of Object.entries(L.cnt || {})) if (typeof v === 'number' && !skip.test(k)) sum[k] = (sum[k] || 0) + v; sum.earn = (sum.earn || 0) + (+L.earn || 0); }
  const fund = (await env.DB.prepare('SELECT fund FROM village WHERE id = 1').first().catch(() => null))?.fund ?? null;
  const m = await econMon(env, rows, sum).catch(e => ({ err: String(e?.message || e) }));   // 2026-11-30 지시서 33: 배포 뒤 관찰 지표
  await env.DB.prepare('INSERT OR REPLACE INTO econ_day (day, at, data) VALUES (?, ?, ?)').bind(day, Date.now(), JSON.stringify({ n: rows.length, gold, fund, cnt: sum, m })).run();
}
// 2026-11-30 지시서 33 (배포 뒤 관찰): 하루마다 쌓는 지표. 생성 · 소각은 누적 합계(gin · gout)라 두 날의 차이로 봄 (자동 조정 안 함)
//   act1 · act7 = 하루 · 7일 안에 들어온 계정 수와 그 계정들의 보유 골드 (같은 모집단) · gin/gout/unk = 회계 키 누적 · esc = 경매장 정산함 안 받은 골드(에스크로) · open = 열린 매물
//   mk = 지난 24시간 장신구 · 가구 품질별 팔림 / 기간 만료 · gm = 미식 스펙 원시 누적 합의 집중도 (1위 · 상위 5명 몫, 가진 사람 수)
async function econMon(env, rows, sum) {
  const now = Date.now(), o = { act1: [0, 0], act7: [0, 0] }, gm = [];
  for (const r of rows) { let L; try { L = JSON.parse(r.life || '{}'); } catch { continue; } const seen = +L.seen || 0; if (now - seen < 864e5) { o.act1[0]++; o.act1[1] += r.gold || 0; } if (now - seen < 7 * 864e5) { o.act7[0]++; o.act7[1] += r.gold || 0; }
    const g = Object.values(L.gm || {}).reduce((a, v) => a + (+v || 0), 0); if (g > 0) gm.push(g); }
  o.gin = GOLD_IN.reduce((a, k) => a + (sum[k] || 0), 0); o.gout = GOLD_OUT.reduce((a, k) => a + (sum[k] || 0), 0); o.unk = sum.goldUnk || 0; o.unkN = sum.goldUnkN || 0;
  o.enh = sum.enhG || 0; o.gacha = (sum.gachaG || 0) + (sum.skgG || 0);
  gm.sort((a, b) => b - a); const gs = gm.reduce((a, b) => a + b, 0); o.gm = { n: gm.length, top1: gs ? Math.round(gm[0] / gs * 1000) / 1000 : 0, top5: gs ? Math.round(gm.slice(0, 5).reduce((a, b) => a + b, 0) / gs * 1000) / 1000 : 0 };
  try { o.esc = (await env.DB.prepare("SELECT COALESCE(SUM(gold), 0) g FROM mk_mail WHERE claimed IS NULL AND kind = 'gold'").first()).g;
    o.open = (await env.DB.prepare("SELECT COUNT(*) c FROM mk_listing WHERE status = 'open'").first()).c;
    const L = (await env.DB.prepare("SELECT status, item, json_extract(data, '$.q') q, COUNT(*) c, SUM(price) p FROM mk_listing WHERE kind = 'inst' AND done_at > ? AND status IN ('sold', 'expired') GROUP BY status, substr(item, 1, 5), q").bind(now - 864e5).all()).results;
    o.mk = L.map(x => [x.status, String(x.item).startsWith('furn_') ? 'furn' : 'acc', x.q || '', x.c, x.p]); } catch { o.mk = null; }   // 경매장 표가 없는 서버(지금 본 서버)는 건너뜀
  return o;
}
const TEST_NICK = '테스트';   // 관리자 화면 '테스트 계정으로 전환' 계정 (랭킹 · 어뷰징 검사에서 빠짐)
const RANK_HIDE = "u.nick <> '테스트' AND u.nick NOT LIKE 'zz%'";
// 2026-12-14 사용자: 이번 주 기록 (대형 수조 · 작물 순위대). 주는 한국 시간 일요일 0시에 바뀜
const weekNo = (t = Date.now()) => Math.floor((Math.floor((t + 9 * 3600e3) / 86400e3) + 4) / 7);
const weekBest = (env, uid, kind, v, info) => env.DB.prepare(`INSERT INTO week_best (kind, wk, user_id, v, info, at) VALUES (?, ?, ?, ?, ?, ?)
  ON CONFLICT(kind, wk, user_id) DO UPDATE SET info = CASE WHEN excluded.v > v THEN excluded.info ELSE info END, at = CASE WHEN excluded.v > v THEN excluded.at ELSE at END, v = MAX(v, excluded.v)`)
  .bind(kind, weekNo(), uid, v, info, Date.now()).run().then(() => { delete RANK_MEM['_wk_' + kind]; }).catch(() => {});
async function weekTop(env, kind) {
  const k = '_wk_' + kind, wk = weekNo(); let B = RANK_MEM[k];
  if (!B || B.wk !== wk || now() - B.at > 30e3) {
    let rows = []; try { rows = (await env.DB.prepare(`SELECT u.nick, w.info FROM week_best w JOIN users u ON u.id = w.user_id WHERE w.kind = ? AND w.wk = ? AND u.banned = 0 AND ${RANK_HIDE} ORDER BY w.v DESC, w.at ASC LIMIT 3`).bind(kind, wk).all()).results; } catch {}
    B = RANK_MEM[k] = { at: now(), wk, r: rows.map(x => { try { return { nick: x.nick, ...JSON.parse(x.info) }; } catch { return null; } }).filter(Boolean) };
  }
  return json({ top: B.r, wk, next: (wk * 7 - 4 + 7) * 86400e3 - 9 * 3600e3 });
}   // 2026-11-20 김치복도 랭킹에 들어감
// 2026-11-23 랭킹 1위 딱지 (이름표·채팅): lv 레벨 1위 · fish 낚시 많이 (낚시 랭킹판 '제일 많이') · farm 농사 많이 (농사 랭킹판 '제일 많이') · hunt 사냥 많이 (사냥 랭킹 = 잡은 몬스터 수)
// 4종을 한 번에 2분마다 한 번만 물어봄 (응답마다 붙여도 DB는 2분에 한 번)
// 2026-12-20 🗼 무한의 탑 주간 랭킹: 이번 주(life.tower.s = 이번 주) 깬 층 높은 순 → 같으면 먼저 깬 사람. w=last = 지난 주 (아직 이번 주에 안 들어온 사람은 tower, 들어온 사람은 tower.last)
const TWR_MEM = { at: 0, k: '', v: null };
async function towerRank(env, user, last) {
  const s = towerSeason(Date.now()) - (last ? 1 : 0), key = String(s);
  if (TWR_MEM.k !== key || now() - TWR_MEM.at > 60e3) {
    const f = `CASE WHEN ${jx('c.life', '$.tower.s')} = ${s} THEN ${jx('c.life', '$.tower.f')} WHEN ${jx('c.life', '$.tower.last.s')} = ${s} THEN ${jx('c.life', '$.tower.last.f')} ELSE 0 END`;
    const ft = `CASE WHEN ${jx('c.life', '$.tower.s')} = ${s} THEN ${jx('c.life', '$.tower.ft')} ELSE ${jx('c.life', '$.tower.last.ft')} END`;
    const r = await env.DB.prepare(`SELECT u.id, u.nick, c.lv, c.cls, ${f} AS f, ${ft} AS ft FROM characters c JOIN users u ON u.id = c.user_id WHERE u.banned = 0 AND ${RANK_HIDE} AND ${f} > 0 ORDER BY f DESC, ft ASC, u.id LIMIT 500`).all();
    TWR_MEM.k = key; TWR_MEM.at = now(); TWR_MEM.v = r.results.map(x => ({ id: x.id, nick: x.nick, lv: x.lv, cls: x.cls, f: x.f | 0, ft: x.ft || 0 }));
  }
  const all = TWR_MEM.v || [], i = all.findIndex(x => x.id === user.id);
  return { s, top: all.slice(0, 50), me: i >= 0 ? { rank: i + 1, ...all[i] } : null, n: all.length };
}
let TOPS = { at: 0, v: {} };
const TOP_KEYS = ['lv', 'fish', 'farm', 'hunt', 'give', 'enh', 'earn', 'tower'];   /* 2026-12-20 탑의 지배자 = 이번 주 무한의 탑 1위 */   // 2026-11-28 강화왕 다시: 강화에 쓴 골드 1위   // 2026-11-28 사용자: 강화왕('enh') 딱지 우선 뺌 (다시 넣으려면 여기와 game.html TOP_TAGS에 'enh')
async function tops(env) {
  if (now() - TOPS.at < 120e3) return TOPS.v;
  TOPS.at = now();
  const H = `u.banned = 0 AND ${RANK_HIDE}`, kills = jx('c.life', '$.cnt.kills'), earn = jx('c.life', '$.earn');
  try {
    // 2026-11-23 기부왕(공동 건설 기여도) · 강화왕(강화 합) · 수입왕(번 돈) 추가. 딱지가 여러 개인 사람은 고른 것 하나만 보임 (life.toptag → pick)
    const [lv, fish, farm, hunt, give, enh, inc] = await env.DB.batch([
      env.DB.prepare(`SELECT u.id, c.lv FROM characters c JOIN users u ON u.id = c.user_id WHERE ${H} AND c.lv >= ${RANK.lv.min} ORDER BY c.lv DESC, ${RANK.lv.t} DESC, u.id LIMIT 1`),   /* 2026-12-08 레벨 랭킹과 같은 순서 (Lv.200끼리는 먼저 도달한 사람, 예전엔 exp 0끼리 id 순이라 김치복이 1위로 보였음) */
      env.DB.prepare(`SELECT u.id FROM fishing f JOIN users u ON u.id = f.user_id WHERE ${H} AND f.count > 0 ORDER BY f.count DESC, f.count_at, u.id LIMIT 1`),
      env.DB.prepare(`SELECT u.id FROM farming f JOIN users u ON u.id = f.user_id WHERE ${H} AND f.count > 0 ORDER BY f.count DESC, f.count_at, u.id LIMIT 1`),
      env.DB.prepare(`SELECT u.id FROM characters c JOIN users u ON u.id = c.user_id WHERE ${H} AND ${kills} > 0 ORDER BY ${kills} DESC, ${RANK.kills.t} DESC, u.id LIMIT 1`),
      env.DB.prepare(`SELECT u.id FROM village_give g JOIN users u ON u.id = g.user_id WHERE ${H} AND g.score > 0 ORDER BY g.score DESC, g.at, u.id LIMIT 1`),
      env.DB.prepare(`SELECT u.id FROM characters c JOIN users u ON u.id = c.user_id WHERE ${H} AND ${jx('c.life', '$.cnt.enhG')} > 0 ORDER BY ${jx('c.life', '$.cnt.enhG')} DESC, ${RANK.enhG.t} DESC, c.user_id LIMIT 1`),   /* 2026-11-28 강화왕 = 강화에 쓴 골드 1위 */
      env.DB.prepare(`SELECT u.id FROM characters c JOIN users u ON u.id = c.user_id WHERE ${H} AND ${earn} > 0 ORDER BY ${earn} DESC, ${RANK.earn.t} DESC, u.id LIMIT 1`)]);
    const id = r => r.results[0]?.id || 0;
    const v = { lvN: lv.results[0]?.lv || 0, lv: id(lv), fish: id(fish), farm: id(farm), hunt: id(hunt), give: id(give), enh: id(enh), earn: id(inc), pick: {} };
    try { const tr = TOWER.admin ? null : await towerRank(env, { id: 0 }, false); v.tower = tr?.top[0]?.id || 0; } catch { v.tower = 0; }   // 공개 전(TOWER.admin)엔 왕관 없음
    const ids = [...new Set(TOP_KEYS.map(k => v[k]).filter(Boolean))];
    if (ids.length) { const r = await env.DB.prepare(`SELECT c.user_id AS u, ${jx('c.life', '$.toptag')} AS k FROM characters c WHERE c.user_id IN (${ids.map(() => '?').join(',')})`).bind(...ids).all(); for (const x of r.results) if (x.k) v.pick[x.u] = x.k; }
    TOPS.v = v;
  } catch {}
  return TOPS.v;
}
async function rankList(env, user, k) {
  if (!own(RANK, k)) fail(400, '잘못된 요청이에요');
  // 2026-11-20 그 종목에 필요한 표만 이어 붙이고, 순위 전체(최대 3000명)를 1분 기억 → 내 순위도 기억한 목록에서 찾음 (예전엔 열 때마다 모든 계정을 다시 셌음)
  const R = RANK[k], from = 'FROM characters c JOIN users u ON u.id = c.user_id' + (k.startsWith('fish') ? ' LEFT JOIN fishing f ON f.user_id = c.user_id' : '') + (k === 'give' ? ' LEFT JOIN village_give g ON g.user_id = c.user_id' : '') + ' WHERE u.banned = 0 AND ' + RANK_HIDE;
  let M = RANK_MEM[k];
  if (!M || now() - M.at > 60e3) {
    if (!RANK_LOADING.has(k)) {
      const tie = k === 'enhG' ? 'c.user_id' : 'u.id';
      const query = env.DB.prepare(`SELECT u.id, u.nick, c.lv, c.cls, c.title, ${R.v} AS v, ${R.t} AS t, ${R.i || 'NULL'} AS i ${from} AND ${R.min ? `${R.v} >= ${R.min}` : `${R.v} > 0`} ORDER BY v DESC, t DESC, ${tie} LIMIT 3000`).all().then(r => {
        const all = r.results;
        const snapshot = { at: now(), all, pos: new Map(all.map((x, i) => [x.id, i])),
          list: all.slice(0, 50).map(x => ({ id: x.id, nick: x.nick, lv: x.lv, cls: x.cls, title: x.title, v: x.v, f: rankFish(x.i) })) };
        if (RANK_LOADING.get(k) === query) RANK_MEM[k] = snapshot;
        return snapshot;
      }).finally(() => { if (RANK_LOADING.get(k) === query) RANK_LOADING.delete(k); });
      RANK_LOADING.set(k, query);
    }
    M = await RANK_LOADING.get(k);
  }
  const i = M.pos.get(user.id), mine = i === undefined ? null : M.all[i];
  return json({ k, list: M.list, me: { v: mine?.v || 0, rank: mine ? i + 1 : 0, f: rankFish(mine?.i) }, at: M.at });
}

// ───────── 2026-11-21 캐릭터 정보 (랭킹에서 이름 누르기) ─────────
// 누구나 읽기. 한 사람마다 1분 기억 (같은 사람을 여럿이 눌러도 DB는 1분에 한 번). 기록은 life.cnt 에서
const gatherGuess = (cn, k) => Math.round(k === 'trees' ? (cn.wood || 0) / 3 : (cn.stone || 0) / 2);   // 나무 1번 = 2~4개, 바위 1번 = 1~3개
const PROF_MEM = new Map();
async function profile(env, idS) {
  const id = Number(idS); if (!Number.isInteger(id) || id <= 0) fail(400, '잘못된 요청이에요');
  const hit = PROF_MEM.get(id); if (hit && now() - hit.at < 60e3) return json(hit.v);
  const r = await env.DB.prepare('SELECT c.*, u.nick, u.created_at AS joined FROM characters c JOIN users u ON u.id = c.user_id WHERE c.user_id = ? AND u.banned = 0').bind(id).first();
  if (!r) fail(404, '캐릭터를 찾을 수 없어요');
  let cn = {}; try { cn = JSON.parse(r.life || '{}').cnt || {}; } catch {}
  const g = k => Math.max(0, Math.floor(Number(cn[k]) || 0));
  const v = { id, nick: r.nick, joined: r.joined, ...lookRow(r), stats: {
    kills: g('kills'), boss: g('boss'), fish: g('fish'), crops: g('crops'), job: g('job'),
    trees: cn.trees === undefined ? gatherGuess(cn, 'trees') : g('trees'), rocks: cn.rocks === undefined ? gatherGuess(cn, 'rocks') : g('rocks'),
    raid: g('raid'), bingo: g('bingo'),
    kw: { sword: g('kw_sword'), bow: g('kw_bow'), staff: g('kw_staff') },   // 2026-11-23 무기별 처치
    kj: Object.fromEntries(Object.keys(cn).filter(k => k.startsWith('kj_')).map(k => [k.slice(3), g(k)])) } };   // 2026-11-23 직업을 달고 잡은 수
  if (PROF_MEM.size > 400) PROF_MEM.clear();
  PROF_MEM.set(id, { at: now(), v });
  return json(v);
}

// ───────── 2026-11-21 오류 모으기 (관리자 화면 → 🐞 오류) ─────────
// 같은 오류(메시지 + 파일·줄)는 한 줄로 묶고 횟수만 늘림. 화면은 한 번 켤 때 같은 오류를 한 번만, 모두 8개까지만 보냄
const ERR_MEM = new Map();   // 사람마다 한 시간에 20개까지 (이 서버 칸 안에서) + 같은 서버 오류 1분에 한 번
const cut = (s, n) => String(s ?? '').slice(0, n);
async function errPut(env, e) {
  await env.DB.prepare(`INSERT INTO errlog (sig, kind, msg, src, stack, n, nicks, first_at, last_at, last_nick, ua, ver, place) VALUES (?1, ?2, ?3, ?4, ?5, 1, '|' || ?6 || '|', ?7, ?7, ?6, ?8, ?9, ?10)
    ON CONFLICT(sig) DO UPDATE SET n = n + 1, last_at = ?7, last_nick = ?6, ua = ?8, ver = ?9, place = ?10, stack = ?5,
    nicks = CASE WHEN instr(nicks, '|' || ?6 || '|') > 0 OR length(nicks) > 240 THEN nicks ELSE nicks || ?6 || '|' END`)
    .bind(e.sig, e.kind, e.msg, e.src, e.stack, e.nick, now(), e.ua, e.ver, e.place).run();
}
async function errLog(req, env, user) {
  const b = await readBody(req), list = Array.isArray(b?.list) ? b.list.slice(0, 5) : [];
  const t = now(), m = ERR_MEM.get(user.id) || { at: t, n: 0 };
  if (t - m.at > 3600e3) { m.at = t; m.n = 0; }
  if (ERR_MEM.size > 2000) ERR_MEM.clear();
  ERR_MEM.set(user.id, m);
  for (const x of list) {
    if (m.n >= 20) break; m.n++;
    const msg = cut(x?.m, 300), src = cut(x?.src, 80); if (!msg) continue;
    await errPut(env, { sig: cut('c|' + msg + '|' + src, 400), kind: 'client', msg, src, stack: cut(x?.st, 900), nick: cut(user.nick, 20), ua: cut(x?.ua, 160), ver: cut(x?.ver, 16), place: cut(x?.w, 40) });
  }
  return json({ ok: true });
}
async function errServer(env, e, path) {
  try {
    const msg = cut(e?.message || e, 300), src = cut(path, 80), k = 's|' + msg + '|' + src;
    if (ERR_MEM.get(k) > now() - 60e3) return; ERR_MEM.set(k, now());
    await errPut(env, { sig: cut(k, 400), kind: 'server', msg, src, stack: cut(e?.stack, 900), nick: '-', ua: '', ver: '', place: '' });
  } catch {}
}

async function fishRank(env, user) {
  const q = (order, where, tie) => env.DB.prepare(`SELECT u.nick, f.count, f.best_price_fish, f.best_len_fish FROM fishing f JOIN users u ON u.id = f.user_id WHERE ${where} AND u.banned = 0 AND ${RANK_HIDE} ORDER BY ${order} DESC, ${tie}, u.id LIMIT 10`);
  let B = RANK_MEM._fish; if (!B || now() - B.at > 30e3) { const [a, b2, c2] = await env.DB.batch([q('f.best_price', 'f.best_price > 0', 'f.price_at'), q('f.best_len', 'f.best_len > 0', 'f.len_at'), q('f.count', 'f.count > 0', 'f.count_at')]); B = RANK_MEM._fish = { at: now(), r: [a, b2, c2] }; }   // 2026-11-20 30초 기억
  const [price, len, count] = B.r, mine = await env.DB.prepare('SELECT count, gold, best_price_fish, best_len_fish FROM fishing WHERE user_id = ?').bind(user.id).all();
  const fish = s => (s ? JSON.parse(s) : null);
  const rows = r => r.results.map(x => ({ nick: x.nick, count: x.count, price: fish(x.best_price_fish), len: fish(x.best_len_fish) }));
  const m = mine.results[0];
  return json({ price: rows(price), len: rows(len), count: rows(count), mine: m ? { count: m.count, gold: m.gold, price: fish(m.best_price_fish), len: fish(m.best_len_fish) } : null, cooldown: FISHING.cooldown });
}

// 농사 랭킹판 (2026-11-20): 제일 비싼 작물 · 제일 무거운 작물 · 수확 수, 상위 10명
async function farmRank(env, user) {
  const q = (order, tie) => env.DB.prepare(`SELECT u.nick, f.count, f.best_price_crop, f.best_w_crop FROM farming f JOIN users u ON u.id = f.user_id WHERE ${order} > 0 AND u.banned = 0 AND ${RANK_HIDE} ORDER BY ${order} DESC, ${tie}, u.id LIMIT 10`);
  let B = RANK_MEM._farm; if (!B || now() - B.at > 30e3) B = RANK_MEM._farm = { at: now(), r: await env.DB.batch([q('f.best_price', 'f.price_at'), q('f.best_w', 'f.w_at'), q('f.count', 'f.count_at')]) };   // 2026-11-20 30초 기억
  const [price, w, count] = B.r, mine = await env.DB.prepare('SELECT count, best_price_crop, best_w_crop FROM farming WHERE user_id = ?').bind(user.id).all();
  const cr = s => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
  const rows = r => r.results.map(x => ({ nick: x.nick, count: x.count, price: cr(x.best_price_crop), w: cr(x.best_w_crop) }));
  const m = mine.results[0];
  return json({ price: rows(price), w: rows(w), count: rows(count), mine: m ? { count: m.count, price: cr(m.best_price_crop), w: cr(m.best_w_crop) } : null });
}

// ───────── 3단계: 차단 · 신고 · 관리자 ─────────
async function block(req, env, user) {
  const b = await readBody(req), id = Number(b.id);
  if (!Number.isInteger(id) || id === user.id) fail(400, '잘못된 요청이에요');
  if (b.off) await env.DB.prepare('DELETE FROM blocks WHERE user_id = ? AND target_id = ?').bind(user.id, id).run();
  else {
    const n = (await env.DB.prepare('SELECT COUNT(*) AS n FROM blocks WHERE user_id = ?').bind(user.id).first()).n;
    if (n >= 200) fail(400, '차단은 200명까지예요');
    await env.DB.prepare('INSERT OR IGNORE INTO blocks (user_id, target_id, at) VALUES (?, ?, ?)').bind(user.id, id, now()).run();
  }
  return json({ ok: true });
}
const REASONS = ['욕설·비하', '도배', '불쾌한 행동', '사칭', '기타'];
// ───── 건의 게시판 (2026-11-20): 공개 글은 모두가, 비공개(priv) 글은 쓴 사람과 김치복(관리자)만 봄 ─────
const SUGGEST_MAX = 500;
async function suggestList(env, user) {
  const adm = !!user.is_admin;
  const rows = (await env.DB.prepare(`SELECT s.id, s.user_id AS uid, u.nick, s.body, s.priv, s.at, s.ok_at, s.rep, s.rep_at FROM suggestions s JOIN users u ON u.id = s.user_id
    WHERE u.banned = 0 AND (s.priv = 0 OR s.user_id = ? OR ?) ORDER BY s.at DESC LIMIT ?`).bind(user.id, adm ? 1 : 0, adm ? 300 : 60).all()).results;
  return json({ list: rows.map(({ ok_at, ...r }) => ({ ...r, mine: r.uid === user.id, ...((adm || r.uid === user.id) && sugevOn(r.at) && { ok: ok_at ? 1 : 0 }) })), max: SUGGEST_MAX, admin: adm });
}
async function suggestWrite(req, env, user) {
  const b = await readBody(req), t = now();
  let body = String(b.body || '').replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim();
  if (body.length < 5) fail(400, '5글자 이상 써 주세요');
  if ([...body].length > SUGGEST_MAX) fail(400, `${SUGGEST_MAX}글자까지 쓸 수 있어요`);
  const r = scanBad(body); if (r.hard) fail(400, '쓸 수 없는 말이 들어 있어요'); body = r.text;
  const last = await env.DB.prepare('SELECT at FROM suggestions WHERE user_id = ? ORDER BY at DESC LIMIT 1').bind(user.id).first();
  if (last && t - last.at < 60e3) fail(429, '1분 뒤에 다시 쓸 수 있어요');
  await env.DB.prepare('INSERT INTO suggestions (user_id, body, priv, at) VALUES (?, ?, ?, ?)').bind(user.id, body, b.priv ? 1 : 0, t).run();
  return suggestList(env, user);
}
// 2026-12-25 📮 연말 건의 이벤트: 관리자 승인 → 쓴 사람에게 이벤트 코인이 든 쪽지 (한 글에 한 번, 두 번 눌러도 한 번)
async function suggestOk(env, user, id) {
  const s = await env.DB.prepare('SELECT user_id, body, at, ok_at FROM suggestions WHERE id = ?').bind(id).first(); if (!s) fail(404, '없는 글이에요');
  if (!sugevOn(s.at)) fail(400, '이벤트 기간에 쓴 건의 글이 아니에요'); if (s.ok_at) fail(400, '이미 승인한 글이에요');
  const t = now(), b = [...s.body.replace(/\s+/g, ' ')], q = b.length > 80 ? b.slice(0, 80).join('') + '…' : b.join('');
  const text = `📮 연말 건의 이벤트\n\n보내 주신 건의가 승인됐어요. 소중한 의견 고마워요!\n\n「${q}」\n\n아래 [받기] 버튼을 누르면 이벤트 코인 ${SUGEV.coin}개를 받아요. 받는 기한은 없어요.\n\n※ 승인은 이벤트 참여 확인이에요. 건의는 종합적으로 판단해서 반영하거나 참고할 예정이라, 무조건 반영되지는 않아요.`;
  const w = await env.DB.batch([env.DB.prepare('UPDATE suggestions SET ok_at = ? WHERE id = ? AND ok_at = 0').bind(t, id),
    env.DB.prepare('INSERT INTO letters (uid, from_id, body, at, coin) SELECT ?, ?, ?, ?, ? WHERE changes() = 1').bind(s.user_id, user.id, text, t, SUGEV.coin)]);
  if (!w[0].meta?.changes) fail(400, '이미 승인한 글이에요');
  try { await toRooms(env, { act: 'letter', id: s.user_id, n: await letterN(env, s.user_id) }); } catch {}
  return suggestList(env, user);
}
// 2026-12-25 사용자: 건의 글에 김치복(관리자) 댓글 (글마다 하나, 다시 쓰면 고침 · 빈 글이면 지움)
async function suggestReply(env, id, text) {
  const rep = String(text || '').replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim(); if ([...rep].length > SUGGEST_MAX) fail(400, `${SUGGEST_MAX}글자까지 쓸 수 있어요`);
  const r = await env.DB.prepare('UPDATE suggestions SET rep = ?, rep_at = ? WHERE id = ?').bind(rep, rep ? now() : 0, id).run(); if (!r.meta?.changes) fail(404, '없는 글이에요');
}
async function suggestDel(req, env, user) {
  const b = await readBody(req), id = Number(b.id);
  const r = await env.DB.prepare('SELECT user_id FROM suggestions WHERE id = ?').bind(id).first(); if (!r) fail(404, '없는 글이에요');
  if (r.user_id !== user.id && !user.is_admin) fail(403, '내 글만 지울 수 있어요');
  await env.DB.prepare('DELETE FROM suggestions WHERE id = ?').bind(id).run();
  return suggestList(env, user);
}
// ───── 공략 게시판 (2026-11-22): 직업별 탭(전사·궁수·법사). 하루 3건(한국 날짜), 제목 40자 · 본문 2000자. 고치기는 내 글만, 지우기는 내 글 + 관리자 ─────
const TIP = { title: 40, body: 2000, min: 10, perPage: 100, day: 3 };   // 2026-11-22 하루 1 → 3건
const kDay = t => Math.floor((t + 9 * 3600e3) / DAY);   // 한국 날짜 번호
function tipClean(b) {   // 2026-11-23 사용자: 공략 게시판 통합 → 새 글·고친 글은 cls 'all' (예전 직업별 글도 한 목록에 같이 보임)
  const title = String(b.title || '').replace(/\s+/g, ' ').trim(), body = String(b.body || '').replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim();
  if ([...title].length < 2) fail(400, '제목을 2글자 이상 써 주세요');
  if ([...title].length > TIP.title) fail(400, `제목은 ${TIP.title}글자까지예요`);
  if ([...body].length < TIP.min) fail(400, `본문을 ${TIP.min}글자 이상 써 주세요`);
  if ([...body].length > TIP.body) fail(400, `본문은 ${TIP.body}글자까지예요`);
  const r1 = scanBad(title), r2 = scanBad(body); if (r1.hard || r2.hard) fail(400, '쓸 수 없는 말이 들어 있어요');
  return { cls: 'all', title: r1.text, body: r2.text };
}
async function tipsCanWrite(env, user) {
  const d0 = kDay(now()) * DAY - 9 * 3600e3;   // 오늘(한국 날짜) 0시. 지운 글도 셈
  const r = await env.DB.prepare('SELECT COUNT(*) n FROM tips WHERE user_id = ? AND at >= ?').bind(user.id, d0).first();
  return (r?.n || 0) < TIP.day;
}
async function tipsList(env, user) {   // 2026-11-23 통합: 직업 상관없이 한 목록 (예전 글은 cls가 직업이라 화면이 작은 꼬리표로 보여 줌)
  const rows = (await env.DB.prepare(`SELECT t.id, t.user_id AS uid, u.nick, t.cls, t.title, t.at, t.edit_at, length(t.body) AS len FROM tips t JOIN users u ON u.id = t.user_id
    WHERE t.del = 0 AND u.banned = 0 ORDER BY t.at DESC LIMIT ?`).bind(TIP.perPage).all()).results;
  return json({ list: rows.map(r => ({ ...r, mine: r.uid === user.id })), can: await tipsCanWrite(env, user), admin: !!user.is_admin, max: TIP.body, tmax: TIP.title });
}
async function tipsRead(env, user, id) {
  const r = await env.DB.prepare('SELECT t.id, t.user_id AS uid, u.nick, t.cls, t.title, t.body, t.at, t.edit_at FROM tips t JOIN users u ON u.id = t.user_id WHERE t.id = ? AND t.del = 0 AND u.banned = 0').bind(id).first();
  if (!r) fail(404, '없는 글이에요 (지워졌을 수 있어요)');
  return json({ post: { ...r, mine: r.uid === user.id }, admin: !!user.is_admin });
}
async function tipsWrite(req, env, user) {
  const v = tipClean(await readBody(req));
  if (!await tipsCanWrite(env, user)) fail(429, '공략 글은 하루에 3건까지 쓸 수 있어요. 내일 다시 써 주세요');
  const r = await env.DB.prepare('INSERT INTO tips (user_id, cls, title, body, at) VALUES (?, ?, ?, ?, ?) RETURNING id').bind(user.id, v.cls, v.title, v.body, now()).first();
  await log(env, user.id, 'tip', `${v.cls} ${v.title}`);
  return json({ ok: true, id: r.id, cls: v.cls });
}
async function tipsEdit(req, env, user) {
  const b = await readBody(req), id = Number(b.id), v = tipClean(b);
  const r = await env.DB.prepare('SELECT user_id FROM tips WHERE id = ? AND del = 0').bind(id).first(); if (!r) fail(404, '없는 글이에요');
  if (r.user_id !== user.id) fail(403, '내 글만 고칠 수 있어요');
  await env.DB.prepare('UPDATE tips SET cls = ?, title = ?, body = ?, edit_at = ? WHERE id = ?').bind(v.cls, v.title, v.body, now(), id).run();
  return json({ ok: true, id, cls: v.cls });
}
async function tipsDel(req, env, user) {
  const b = await readBody(req), id = Number(b.id);
  const r = await env.DB.prepare('SELECT user_id FROM tips WHERE id = ? AND del = 0').bind(id).first(); if (!r) fail(404, '없는 글이에요');
  if (r.user_id !== user.id && !user.is_admin) fail(403, '내 글만 지울 수 있어요');
  await env.DB.prepare('UPDATE tips SET del = 1 WHERE id = ?').bind(id).run();
  return json({ ok: true });
}
async function report(req, env, user) {
  const b = await readBody(req), id = Number(b.id), t = now();
  if (!Number.isInteger(id) || id === user.id || !REASONS.includes(b.reason)) fail(400, '잘못된 요청이에요');
  const target = await env.DB.prepare('SELECT id FROM users WHERE id = ?').bind(id).first(); if (!target) fail(404, '없는 사람이에요');
  if (await env.DB.prepare('SELECT id FROM reports WHERE reporter_id = ? AND target_id = ? AND at > ?').bind(user.id, id, t - DAY).first()) fail(400, '이미 신고했어요. 김치복님이 확인할 거예요');
  if ((await env.DB.prepare('SELECT COUNT(*) AS n FROM reports WHERE reporter_id = ? AND at > ?').bind(user.id, t - DAY).first()).n >= 10) fail(429, '오늘은 신고를 너무 많이 했어요');
  const lines = (await env.DB.prepare('SELECT ch, text, at FROM chat_log WHERE user_id = ? ORDER BY at DESC LIMIT 20').bind(id).all()).results.reverse();
  await env.DB.prepare('INSERT INTO reports (reporter_id, target_id, reason, lines, at) VALUES (?, ?, ?, ?, ?)').bind(user.id, id, b.reason, JSON.stringify(lines), t).run();
  // 서로 다른 3명 이상이 신고하면 확인 전까지 근처 대화만
  const n = (await env.DB.prepare('SELECT COUNT(DISTINCT reporter_id) AS n FROM reports WHERE target_id = ? AND done = 0').bind(id).first()).n;
  if (n >= 3) await toRooms(env, { act: 'limit', id, on: true });
  return json({ ok: true });
}
// 관리자 화면 (김치복님): 신고함 · 채팅 기록 · 사람 찾기(임시 비밀번호·채팅 금지·내보내기·영구 차단) · 공지
// 관리자 치트 (자기 캐릭터만). k = 종류, n = 숫자
const CHEAT_MAX = 1e9;
function cheat(c, k, b, at, env, user) {
  const n = Math.max(-CHEAT_MAX, Math.min(CHEAT_MAX, Math.round(Number(b.n) || 0))), L = c.life, add = (o, key) => { o[key] = Math.max(0, (o[key] || 0) + n); };
  if (k === 'gold') { c._noEarn = true; const g1 = Math.max(0, c.gold + n); cntAdd(c, g1 >= c.gold ? 'adminG' : 'otherOutG', Math.abs(g1 - c.gold)); c.gold = g1; return { msg: `골드 ${n >= 0 ? '+' : ''}${n.toLocaleString()}` }; }
  if (k === 'exp') { c.exp = Math.max(0, c.exp + n); return { msg: `경험치 +${n.toLocaleString()}` }; }
  if (k === 'lv' || k === 'lvup') {   // lvup = 지금 레벨에서 n만큼 올림 (2026-11-22 +1업)
    const lv = Math.max(1, Math.min(LV_CAP, k === 'lvup' ? c.lv + Math.max(1, n) : n || 1)); c.lv = lv; c.exp = 0;
    if (totalPoints(lv) < spentPoints(c)) { c.str = c.dex = c.int = c.luk = 5; c.presets = c.presets.map(p => ({ ...p, s: [5, 5, 5, 5] })); }
    c.points = totalPoints(lv) - spentPoints(c); c.hp = derive(c).maxHp; return { msg: `${lv}레벨로 바꿨어요` };
  }
  if (k === 'wood' || k === 'stone') { add(L.res, k); return { msg: `${k === 'wood' ? '목재' : '석재'} +${n}` }; }
  if (k === 'fishCoin' || k === 'farmCoin') { add(L.coins, k === 'fishCoin' ? 'fish' : 'farm'); return { msg: `${k === 'fishCoin' ? '낚시' : '텃밭'} 코인 +${n}` }; }
  if (k === 'pots') { for (const p of ['s', 'l', 'xl']) c.pots[p] = (c.pots[p] || 0) + 50; c.hp = derive(c).maxHp; return { msg: '물약 50개씩 + 체력 가득' }; }
  if (k === 'titles') { L.titles = TITLES.map(x => x.id); return { msg: `칭호 ${TITLES.length}개 모두 받음` }; }
  if (k === 'skins') { c.hats = [...new Set([...c.hats, ...HATS.map(h => h.id), ...EYE_SKINS.filter(e => e.id !== 'dot').map(e => 'eye:' + e.id), ...SUITS.map(s => 'suit:' + s.id), ...WSKINS.map(wskKey)])]; return { msg: '스킨 모두 받음' }; }
  if (k === 'mws') { L.mws = (L.mws | 0) + 10; return { msg: '거울 조각 +10 (시험용)' }; }   // 2026-12-04
  if (k === 'rsc') { const R = L.rsc ||= {}; for (const x of [1, 2, 3]) R[x] = (R[x] | 0) + 10; return { msg: '장비 옵션 변경권 3종 +10장씩 (시험용)' }; }
  if (k === 'gus') { L.gus = (L.gus | 0) + 10; return { msg: '등급 업 주문서 +10장 (시험용)' }; }   // 2026-11-25   // 2026-11-24
  if (k === 'jobk') { for (const s of ['sword', 'bow', 'staff']) L.cnt['kw_' + s] = Math.max(L.cnt['kw_' + s] || 0, JOB_REQ.kills); L.kwb = 3; for (const j of Object.keys(JOBS)) L.cnt['kj_' + j] = Math.max(L.cnt['kj_' + j] || 0, 80000); return { msg: `무기별 처치 수 ${JOB_REQ.kills.toLocaleString()} · 직업별 처치 80,000 (전직 시험)` }; }   // 2026-11-23 전직 시험용 (팔라딘 스킨 4부위까지 받게 8만)
  if (k === 'jobreset') { delete L.jc; return { msg: '전직 기록을 지웠어요 (시험용)' }; }
  if (k === 'jobset') {   // 2026-11-24 개발자: 연출 · 비용 · 조건 없이 바로 전직 (Lv.100 스킬은 해금된 채로, 그 계열 클래스로 바꿈)
    const j = String(b.id || ''); if (!Object.hasOwn(JOBS, j)) fail(400, '없는 직업이에요');
    const J = L.jc = { ...(L.jc || {}) }; J.job = j; J.by = { ...(J.by || {}), [JOBS[j].cls]: j }; J.sk = { ...(J.sk || {}), [j]: (J.sk?.[j] | 0) | 1 }; J.had = [...new Set([...(J.had || []), j])]; J.at = at; c.cls = JOBS[j].cls;
    return { msg: `${JOBS[j].n}(으)로 바로 전직했어요` };
  }
  if (k === 'jobadd') {   // 2026-11-24 개발자: 지금 직업의 전직 스킬 하나 바로 해금 (조건 없이)
    const m = /^job:([012])$/.exec(String(b.id || '')), j = jobOf(c); if (!m || !j) fail(400, '전직한 뒤에 쓸 수 있어요');
    L.jc = { ...L.jc, sk: { ...(L.jc.sk || {}), [j]: (L.jc.sk?.[j] | 0) | (1 << +m[1]) } };
    return { msg: `전직 스킬 Lv.${[100, 110, 120][+m[1]]}을 바로 배웠어요` };
  }
  if (k === 'skdel') {   // 2026-11-24 개발자: 스킬 하나 빼기 (기본 스킬 = 모은 장 0, 전직 스킬 job:번호 = 해금 지우기)
    const id = String(b.id || ''), s = SKILLS.find(x => x.id === id);
    if (s) { if (L.sk) delete L.sk[id]; return { msg: `${s.n} 스킬을 뺐어요` }; }
    const m = /^job:([12])$/.exec(id), j = jobOf(c);
    if (m && j && L.jc.sk?.[j]) { L.jc.sk = { ...L.jc.sk, [j]: L.jc.sk[j] & ~(1 << +m[1]) }; return { msg: `전직 스킬 Lv.${[100, 110, 120][+m[1]]}을 뺐어요` }; }
    fail(400, '없는 스킬이에요');
  }
  if (k === 'skmax') { L.sk = L.sk || {}; for (const x of SKILLS) L.sk[x.id] = Math.max(L.sk[x.id] || 0, SK_NEED[SK_MAX - 1]); return { msg: `스킬 ${SKILLS.length}개 모두 Lv.${SK_MAX}` }; }   // 2026-11-20 모든 스킬 최고 레벨
  if (k === 'rskmax') {   // 레이드 스킨 모두 + 최고 레벨 (2026-11-18)
    const keys = Object.values(RAID_BOSS).flatMap(b => raidSet(b.set)), need = 2 ** (RSK.max - 1);
    c.hats = [...new Set([...c.hats, ...keys])]; L.rsk = L.rsk || {}; for (const key of keys) L.rsk[key] = Math.max(L.rsk[key] || 0, need);
    return { msg: `레이드 스킨 ${keys.length}개 모두 Lv.${RSK.max}` };
  }
  if (k === 'gear') {   // 모든 칸에 최고 단계·최고 등급 + 최고 강화
    const g = Object.keys(GRADES).at(-1);
    for (const slot of Object.keys(SLOTS)) { const st = maxSt(slot); c.equip[slot] = makeItem(slot, st, g, null, rollOpts(slot, st, g)); c.enh[slot] = ENH_MAX; }
    c.bag = []; c.hp = derive(c).maxHp; return { msg: `모든 칸에 최고 단계(${STAGES}) ${GRADES[g].n} + 강화 ${ENH_MAX}` };
  }
  if (k === 'farm') { for (const p of L.farm.plots) if (p) p.r = at; return { msg: '텃밭 다 자람' }; }
  if (k === 'fishmax') { L.fish.rod = RODS.length - 1; L.fish.bait = BAITS.length - 1; return { msg: '낚싯대 · 미끼 최고 단계' }; }   // 2026-11-20
  // 2026-11-27 사용자: 생활 가방 개발자 버튼 — 등급별 무작위 물고기 · 작물을 가방에 (b.g = normal · rare · legend, n개, 가방 칸까지)
  if (k === 'fishget' || k === 'cropget') {
    const g = ['normal', 'rare', 'legend'].includes(b.g) ? b.g : 'normal', cnt0 = Math.max(1, Math.min(50, Math.round(+b.n || 1))), fish = k === 'fishget';
    const list = (fish ? FISH_LIST : CROP_LIST).filter(x => x.grade === g), bag = fish ? (L.fbag ||= []) : (L.farm.bag ||= []), cap = fish ? FISH_BAG : FARM.bag; let got = 0;
    for (let i = 0; i < cnt0 && bag.length < cap && list.length; i++) { const x = list[Math.floor(Math.random() * list.length)], v = Math.round(x.min + Math.random() * (x.max - x.min));
      if (fish) bag.push({ k: L.fbk = (L.fbk || 0) + 1, id: x.id, len: v, p: fishPrice(x, v), at }); else bag.push({ k: L.farm.seq = (L.farm.seq || 0) + 1, id: x.id, g: v, p: cropPrice(x, v), at }); got++; }
    return { msg: `${fish ? '물고기' : '작물'} ${({ normal: '일반', rare: '희귀', legend: '전설' })[g]} ${got}개${got < cnt0 ? ' (가방이 꽉 참)' : ''}` };
  }
  if (k === 'lgcrop') { L.lgCrop = !L.lgCrop; return { msg: L.lgCrop ? '전설 작물만 심기 켬 (지금부터 심는 씨앗)' : '전설 작물만 심기 끔' }; }
  if (k === 'lgonly') { L.lgOnly = !L.lgOnly; return { msg: L.lgOnly ? '전설 물고기만 낚이기 켬' : '전설 물고기만 낚이기 끔' }; }
  if (k === 'farmmax') { L.farm.hoe = 9; L.farm.fert = 9; return { msg: '호미 · 비료 최고 단계' }; }
  if (k === 'work') {
    for (const [w, W] of Object.entries(WORK)) { const x = L.work[w]; if (!x.n) x.n = 1; x.acc = workRate(w, x.n) * W.cap; x.at = at; }
    return { msg: '벌목소·채석장 창고 가득' };
  }
  if (k === 'mzt') { c.life.mzt = { lbox: 3, pbox: 3, lgfish: 3, lgcrop: 3 }; return; }   // 2026-12-22 미로 뽑기권 시험 (테스트 계정만)
  if (k === 'gdg') {   // 2026-11-22 황금 던전 티켓 초기화 (가득 채움)
    L.gdg = { ...(L.gdg || {}), n: GOLD_DG.tixMax, day: Math.floor((at + 9 * 3600e3) / 864e5) }; delete L.gdg.used; delete L.gdg.cur; L.ldg = { n: GOLD_DG.tixMax, day: L.gdg.day }; return { msg: '황금 · 전리품 던전 티켓 10장씩' };
  }
  if (k === 'boss') {   // 2026-11-22 사냥터 보스 바로 소환 (보스 타이머를 지금으로)
    if (!c.hunt) return { msg: '사냥터에서만 쓸 수 있어요' };
    c.hunt.boss = c.hunt.t; return { msg: '보스를 바로 불렀어요' };
  }
  if (k === 'cool') {   // 분수·채집·나무·바위·낚시 기다리는 시간 없애기
    L.wishAt = 0; L.gatherAt = 0; L.nodes = {}; for (const p of L.farm.plots) if (p) p.r = at; if (c.jobAt) c.jobAt = 1;
    L.fcAt = 0; return { msg: '기다리는 시간 모두 없앰' };
  }
  if (k === 'god') { L.god = !L.god; if (L.god) c.hp = derive(c).maxHp; return { msg: L.god ? '갓모드 켬: 안 맞고 공격력 10배' : '갓모드 끔' }; }
  fail(400, '없는 치트예요');
}
// ───────── 홈페이지 모드 추천: 순서 (김치복이 사이트에서 드래그로 바꿈) ─────────
// 저장은 D1 mod_order 표. 사이트는 GET /api/mods-order로 바로 읽어서 적용하고,
// 매일 자동 갱신(scripts/update.mjs mods)이 같은 값을 data/mods.json의 order에도 옮겨 적음
let MOD_ORDER = { at: 0, v: null };
async function modOrderGet(env) {
  if (MOD_ORDER.v && Date.now() - MOD_ORDER.at < 10e3) return MOD_ORDER.v;
  const rows = (await env.DB.prepare('SELECT cat, ids, at FROM mod_order').all()).results;
  const cats = {}; let at = 0;
  for (const r of rows) { try { cats[r.cat] = JSON.parse(r.ids); at = Math.max(at, r.at); } catch {} }
  MOD_ORDER = { at: Date.now(), v: { cats, at } };
  return MOD_ORDER.v;
}
async function modsOrder(req, env, user) {
  if (!user.is_admin) fail(403, '관리자만 쓸 수 있어요');
  const t = await req.text(); if (t.length > 30000) fail(413, '보낸 내용이 너무 커요');
  let b; try { b = JSON.parse(t); } catch { fail(400, '잘못된 요청이에요'); }
  // groups = [[소분류, [모드 id…]], …] (소분류 순서 → 그 안의 모드 순서). 다른 소분류로 옮긴 것도 여기에 담김
  const cat = String(b?.cat || '').slice(0, 40), groups = Array.isArray(b?.groups) ? b.groups : null;
  // del = 사이트에서 지운 모드 id들 (그 시각보다 나중에 다시 추가한 모드는 다시 보임)
  if (!cat || !groups || groups.length > 60) fail(400, '잘못된 요청이에요');
  const clean = groups.map(g => [String(g?.[0] || '').trim().slice(0, 60), Array.isArray(g?.[1]) ? g[1].map(x => String(x).slice(0, 80)) : []]);
  const ids = clean.flatMap(g => g[1]);
  const delIds = [...new Set((Array.isArray(b?.del) ? b.del : []).map(x => String(x).slice(0, 80)))].slice(-500);
  if (clean.some(g => !g[0] || !g[1].length) || ids.length > 500 || new Set(ids).size !== ids.length || delIds.some(id => ids.includes(id)) || !(ids.length + delIds.length)) fail(400, '잘못된 요청이에요');
  const old = await env.DB.prepare('SELECT ids FROM mod_order WHERE cat = ?').bind(cat).first();
  let oldDel = {}; try { const v = JSON.parse(old?.ids || 'null'); if (v && !Array.isArray(v) && v.del) oldDel = v.del; } catch {}
  const t0 = now(), del = Object.create(null);
  for (const id of delIds) del[id] = own(oldDel, id) ? oldDel[id] : t0;
  await env.DB.prepare('INSERT INTO mod_order (cat, ids, at) VALUES (?, ?, ?) ON CONFLICT(cat) DO UPDATE SET ids = excluded.ids, at = excluded.at').bind(cat, JSON.stringify({ g: clean, del }), t0).run();
  MOD_ORDER.at = 0;
  await log(env, user.id, 'admin-mods-order', `${cat} ${ids.length}${delIds.length ? ` 지움 ${delIds.length}` : ''}`);
  return json({ ok: true });
}

// 관리자 버튼 숫자: 처리 안 한 신고 · 의심 계정
async function admCounts(env) {
  const t = now(), [r, f, e, k] = await env.DB.batch([
    env.DB.prepare('SELECT COUNT(DISTINCT target_id) AS n FROM reports WHERE done = 0'),
    env.DB.prepare('SELECT COUNT(DISTINCT user_id) AS n FROM flags WHERE ok_until < ?').bind(t),
    env.DB.prepare('SELECT COUNT(*) AS n FROM errlog WHERE last_at > ?').bind(t - 864e5),
    env.DB.prepare("SELECT COUNT(*) AS n FROM risk_cases WHERE status = 'open' AND lk > 0")]).catch(async () => [...(await env.DB.batch([env.DB.prepare('SELECT COUNT(DISTINCT target_id) AS n FROM reports WHERE done = 0'), env.DB.prepare('SELECT COUNT(DISTINCT user_id) AS n FROM flags WHERE ok_until < ?').bind(t), env.DB.prepare('SELECT COUNT(*) AS n FROM errlog WHERE last_at > ?').bind(t - 864e5)])), { results: [{ n: 0 }] }]);
  return { reports: r.results[0].n, flags: f.results[0].n, errs: e.results[0].n, risk: k.results[0].n };
}
async function admin(p, m, req, env, user, url) {
  if (!user.is_admin) fail(403, '관리자만 쓸 수 있어요');
  const isDev = user.nick === TEST_NICK || /^(localhost|127\.0\.0\.1)$/.test(url.hostname);   // 2026-11-22 테스트 계정, 또는 테스트 서버(이 컴퓨터)
  const DB = env.DB, t = now(), q = k => url.searchParams.get(k) || '';
  const body = m === 'POST' ? await readBody(req) : {}, id = Number(body.id);
  const userOf = async uid => { const u = await DB.prepare('SELECT id, nick, is_admin FROM users WHERE id = ?').bind(uid).first(); if (!u) fail(404, '없는 사람이에요'); return u; };
  const done = async (kind, detail) => DB.prepare('INSERT INTO activity (user_id, kind, detail, at) VALUES (?, ?, ?, ?)').bind(user.id, 'admin-' + kind, detail, t).run();
  if (m === 'POST' && p === '/api/admin/live') {   // 방송 보너스를 정해진 분만큼 켬 (0 = 끔)
    const min = Math.max(0, Math.min(600, Math.floor(Number(body.min) || 0)));
    await DB.prepare('UPDATE village SET live_until = ? WHERE id = 1').bind(min ? t + min * 60e3 : 0).run(); WORLD.at = 0; await done('live', String(min));
    return json({ ok: true, until: min ? t + min * 60e3 : 0 });
  }
  if (m === 'GET' && p === '/api/admin/craft') return json(await craftStat(env, TEST_NICK));   // 2026-12-01 🍳 생활 제작 기록
  if (m === 'GET' && p === '/api/admin/econ') return json({ list: await econList(env, +url.searchParams.get('n') || 16), now: t });   // 2026-11-27 📊 생활 경제 지표
  if (m === 'POST' && p === '/api/admin/econ-day-now' && isDev) { await econDay(env, 'test'); return json(JSON.parse((await DB.prepare("SELECT data FROM econ_day WHERE day = 'test'").first())?.data || '{}')); }   // 2026-11-30 지시서 33 시험: 일일 관찰 지표 한 번
  if (m === 'POST' && p === '/api/admin/econ-now' && isDev) return json(await lifeEcon(env, t + (+body.skip || 0), TEST_NICK));   // 시험: 지금 한 번 모으기 (skip ms 뒤 시각으로)
  if (m === 'GET' && p === '/api/admin/errors') {   // 2026-11-21 오류 기록 (최근 순 100개)
    const r = await DB.prepare('SELECT sig, kind, msg, src, stack, n, nicks, first_at, last_at, last_nick, ua, ver, place FROM errlog ORDER BY last_at DESC LIMIT 100').all();
    return json({ list: r.results, now: t });
  }
  if (m === 'POST' && p === '/api/admin/errors/clear') {   // sig 하나 또는 전부 지우기
    if (body.all) await DB.prepare('DELETE FROM errlog').run(); else await DB.prepare('DELETE FROM errlog WHERE sig = ?').bind(cut(body.sig, 400)).run();
    return json({ ok: true });
  }
  if (m === 'POST' && p === '/api/admin/jack') {
    if (!JACK_ON) fail(400, '잭팟 레이드는 지금 꺼 둔 상태예요');   // 2026-11-25   // 2026-11-23 관리자: 잭팟 레이드 강제 열기 (2026-11-24부터 당첨자 = 가장 최근 분수 잭팟 당첨자). 걸 돈은 내 골드에서 — 모자라면 마이너스(빚) (사용자 결정)
    const F = await fountain(env), pool = Math.max(1000, Math.floor(Number(body.pool) || Math.round(Math.max(F.prize, WISH.cost * WISH.jpMul) * JACK.share)));
    return play(env, user, async (c, at) => {
      /* 2026-11-24 사용자: 당첨자 = 나가 아니라 가장 최근 분수 잭팟 당첨자 (걸 돈은 예전처럼 관리자 골드에서) */
      const w = await DB.prepare('SELECT user_id, nick FROM fountain_win ORDER BY id DESC LIMIT 1').first(); if (!w) fail(400, '아직 분수 잭팟 당첨자가 없어요');
      const wc = await DB.prepare('SELECT * FROM characters WHERE user_id = ?').bind(w.user_id).first(); if (!wc) fail(400, '최근 당첨자 캐릭터를 찾지 못했어요');
      const r = await jackOpen(env, { id: w.user_id, nick: w.nick }, c, pool, true, lookRow(wc)); if (!r) fail(400, '이미 잭팟 레이드가 진행 중이에요');
      c.gold -= pool; c._noEarn = 1; cntAdd(c, 'otherOutG', pool); await done('jack', `당첨자 ${w.nick} · ${pool}골드 · 빚 ${c.gold < 0 ? -c.gold : 0}`);
      r.win = w.nick;
      return { jack: r };
    });
  }
  if (m === 'POST' && p === '/api/admin/battle') {   // 2026-11-29 ⚔️ 채팅 배틀 켜기(open) · 모집 취소 / 강제 종료(stop). 관리자 권한은 admin() 맨 위에서 확인
    const act = body?.act === 'stop' ? 'stop' : 'open';
    if (act === 'open') { const ch = await DB.prepare('SELECT life FROM characters WHERE user_id = ?').bind(user.id).first(); let L = {}; try { L = JSON.parse(ch?.life || '{}'); } catch {} if (!L.sau) fail(400, '채팅 배틀은 사우나 안에서 켤 수 있어요'); }
    const res = await battleDO(env).fetch('https://battle/' + act, { method: 'POST', body: '{}' }), j = await res.json(); if (!res.ok) fail(400, j.error);
    await toRooms(env, { act: 'battle' }); await done('battle', act);
    return json({ ok: true, battle: j });
  }
  if (m === 'POST' && p === '/api/admin/maze') {   // 2026-12-22 🌀 미로: 30초 모집 (관리자만)
    await miniCut(env, mazeDO(env), 'maze');
    const res = await mazeDO(env).fetch('https://maze/force', { method: 'POST', body: '{}' }), j = await res.json(); if (!res.ok) fail(400, j.error);
    const npc = /^(localhost|127\.0\.0\.1)$/.test(url.hostname) ? await mazeTestNpc(env, j.start) : 0;   /* 테스트 서버만 가상 참가자 */
    await toRooms(env, { act: 'maze', start: j.start }); await done('maze', String(j.start));
    return json({ ok: true, start: j.start, npc });
  }
  if (m === 'POST' && p === '/api/admin/maze-now') {
    const res = await (await mazeRoom(env, Number(body?.start) || 0)).fetch('https://maze/now', { method: 'POST', body: '{}' }), j = await res.json(); if (!res.ok) fail(400, j.error);
    await toRooms(env, { act: 'maze', start: j.start, from: j.from }); await done('maze-now', String(j.start));
    return json({ ok: true, start: j.start, end: j.end, seed: j.seed });
  }
  if (m === 'POST' && p === '/api/admin/jump') {   // 2026-11-24 점프 레이스: 지금부터 2분 모집
    await miniCut(env, jumpDO(env), 'jump');
    const res = await jumpDO(env).fetch('https://jump/force', { method: 'POST', body: '{}' }), j = await res.json(); if (!res.ok) fail(400, j.error);
    await toRooms(env, { act: 'jump', start: j.start }); await done('jump', String(j.start));
    return json({ ok: true, start: j.start });
  }
  if (m === 'POST' && p === '/api/admin/nrush') {   // 2026-12-11 🔢 넘버 러시: 지금부터 2분 모집 (관리자 누구나 — 빙고 · 점프처럼, '바로 시작'만 개발자)
    const ku = await env.DB.prepare("SELECT c.* FROM characters c JOIN users u ON u.id = c.user_id WHERE u.nick = '김치복'").first();   // 진행자 = 김치복 캐릭터 (빙고와 같음)
    await miniCut(env, nrDO(env), 'nr');
    const res = await nrDO(env).fetch('https://nr/force', { method: 'POST', body: JSON.stringify({ host: ku ? { n: '김치복', ...lookRow(ku) } : null }) }), j = await res.json(); if (!res.ok) fail(400, j.error || '열 수 없어요');
    await toRooms(env, { act: 'nrush', start: j.start }); await done('nrush', String(j.start));
    return json({ ok: true, start: j.start });
  }
  if (m === 'POST' && p === '/api/admin/rps') {   // 2026-12-19 ✊ 역전! 가위바위보: 30초 모집 (관리자)
    await miniCut(env, rpsDO(env), 'rps');
    const res = await rpsDO(env).fetch('https://rps/force', { method: 'POST', body: '{}' }), j = await res.json(); if (!res.ok) fail(400, j.error || '열 수 없어요');
    await toRooms(env, { act: 'rps', start: j.start }); await done('rps', String(j.start));
    const npc = /^(localhost|127\.0\.0\.1)$/.test(url.hostname) ? await rpsTestNpc(env, j.start) : 0;   /* 테스트 서버만 가상 참가자 */
    return json({ ok: true, start: j.start, npc });
  }
  if (m === 'POST' && p === '/api/admin/rps-now') {   // 모집 건너뛰기 (3초 뒤 시작)
    const res = await rpsDO(env).fetch('https://rps/now', { method: 'POST' }), j = await res.json(); if (!res.ok) fail(400, j.error || '안 돼요');
    return json({ ok: true, start: j.start, at: j.at });
  }
  if (m === 'POST' && p === '/api/admin/nrush-now') {   // 모집 건너뛰기 (3초 뒤 시작)
    if (!isDev) fail(403, '개발자만');
    const res = await nrDO(env).fetch('https://nr/now', { method: 'POST' }), j = await res.json(); if (!res.ok) fail(400, j.error || '안 돼요');
    return json({ ok: true, start: j.start });
  }
  if (m === 'POST' && p === '/api/admin/bingo') {   // 2026-11-21 빙고: 지금부터 2분 모집 (김치복 캐릭터가 숫자를 불러 줌)
    await miniCut(env, quizDO(env), 'bingo');
    const j = await bingoOpen(env, body?.need === 3 ? 3 : 1); if (j.error) fail(400, j.error);   // need 3 = 3빙고
    await done('bingo', `${j.start} · ${j.need === 3 ? '3빙고' : '빙고'}`);
    return json({ ok: true, start: j.start, need: j.need });
  }
  if (m === 'POST' && p === '/api/admin/mini-stop') {   // 2026-12-13 사용자: 빙고 레이스 · 점프 레이스 · 넘버 러시 강제 종료 (관리자, 보상 없음)
    const g = body?.g, DO = g === 'maze' ? await mazeSt(env).then(([A, P]) => (!A.open && !A.run && (P.open || P.run) ? mazePubDO : mazeDO)(env)) : g === 'jump' ? jumpDO(env) : g === 'nr' ? nrDO(env) : g === 'bingo' ? quizDO(env) : g === 'rps' ? rpsDO(env) : null; if (!DO) fail(400, '없는 게임이에요');
    const res = await DO.fetch('https://mini/stop', { method: 'POST' }), j = await res.json(); if (!res.ok) fail(400, j.error || '안 돼요');
    await toRooms(env, { act: 'minicancel', g, start: j.start, n: 0, stop: 1 }); await done('mini-stop', g + ' ' + j.start);
    return json({ ok: true });
  }
  if (m === 'POST' && p === '/api/admin/bingo-now') {   // 2026-12-13 사용자: 빙고 레이스 바로 시작 (관리자, 모집 건너뛰고 3초 뒤)
    const res = await quizDO(env).fetch('https://quiz/now', { method: 'POST' }), j = await res.json(); if (!res.ok) fail(400, j.error || '안 돼요');
    await toRooms(env, { act: 'bingo', start: j.start, from: j.from }); await done('bingo-now', String(j.start));
    return json({ ok: true, start: j.start, from: j.from });
  }
  if (m === 'POST' && p === '/api/admin/raid') {   // 지금부터 30초 모집하는 레이드를 엶 (시험용)
    if (body?.boss === 'mirror' && Date.now() < MIRROR_FROM && !/^(localhost|127\.0\.0\.1)$/.test(url.hostname)) fail(403, '거울 마녀는 12월 4일 21:30부터 부를 수 있어요');   // 2026-11-28
    const res = await raidDO(env).fetch('https://raid/force', { method: 'POST', body: JSON.stringify({ boss: body?.boss }) }), j = await res.json(); if (!res.ok) fail(400, j.error);
    await toRooms(env, { act: 'raid', start: j.start, from: j.from || 0 }); await done('raid', String(j.start));
    return json({ ok: true, start: j.start });
  }
  if (m === 'POST' && p === '/api/admin/raid-end') {   // 2026-11-22 레이드 강제 종료 (테스트 계정만, 실패 처리 → 보상 없음)
    if (!isDev) fail(403, '테스트 계정에서만 쓸 수 있어요');
    const res = await raidDO(env).fetch('https://raid/end', { method: 'POST' }), j = await res.json(); if (!res.ok) fail(400, j.error);
    await done('raid-end', j.boss || '');
    return json({ ok: true });
  }
  // 2026-11-22 테스트 서버(이 컴퓨터)에서만: 진짜 서버 랭킹 1위 캐릭터로 플레이 (scripts/copy-top.mjs가 settings의 top_char에 넣어 둠) · 내 캐릭터로 돌아가기
  if (m === 'POST' && (p === '/api/admin/play-top' || p === '/api/admin/play-back')) {
    if (!/^(localhost|127.0.0.1)$/.test(url.hostname)) fail(403, '테스트 서버에서만 쓸 수 있어요');
    const cols = (await DB.prepare("SELECT name FROM pragma_table_info('characters')").all()).results.map(r => r.name).filter(c => c !== 'user_id' && c !== 'ver');
    const mine = await DB.prepare('SELECT * FROM characters WHERE user_id = ?').bind(user.id).first(); if (!mine) fail(400, '캐릭터가 없어요');
    const getS = async k => { const r = await DB.prepare('SELECT v FROM settings WHERE k = ?').bind(k).first(); return r ? JSON.parse(r.v) : null; };
    let src, msg;
    if (p === '/api/admin/play-top') {
      src = await getS('top_char'); if (!src) fail(400, '랭킹 1위 데이터가 없어요. game-worker 폴더에서 node scripts/copy-top.mjs 를 먼저 실행해 주세요');
      const first = !(await getS('my_char_' + user.id));
      if (first) await DB.prepare('INSERT INTO settings (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v').bind('my_char_' + user.id, JSON.stringify(mine)).run();   // 처음 한 번만 내 캐릭터를 기억
      // 2026-12-15 사용자: 그 캐릭터의 장신구 · 가구 실물도 (낀 장신구 · 놓은 가구가 그대로 보이게). 내 것은 owner = -내 id로 잠깐 치워 둠
      const items = (await getS('top_items')) || [];
      if (items.length) {
        const ic = (await DB.prepare("SELECT name FROM pragma_table_info('mk_items')").all()).results.map(r => r.name);
        const st = [];
        if (first || !(await DB.prepare('SELECT 1 FROM mk_items WHERE owner = ? LIMIT 1').bind(-user.id).first())) st.push(DB.prepare('UPDATE mk_items SET owner = ? WHERE owner = ?').bind(-user.id, user.id));   // 아직 치워 둔 게 없으면 내 것을 치움 (예전 1위 데이터엔 실물이 없었음)
        st.push(DB.prepare('DELETE FROM mk_items WHERE owner = ?').bind(user.id));
        for (const it of items) { const c2 = ic.filter(c => c in it); st.push(DB.prepare(`INSERT OR REPLACE INTO mk_items (${c2.join(',')}) VALUES (${c2.map(() => '?').join(',')})`).bind(...c2.map(c => c === 'owner' ? user.id : it[c] ?? null))); }
        for (let i = 0; i < st.length; i += 90) await DB.batch(st.slice(i, i + 90));
      }
      src = { ...src, hunt: '' };   // 사냥 중이던 기록이면 마을에서 시작
      msg = `${src.top_nick} (Lv.${src.lv}) 캐릭터로 바꿨어요`;
    } else {
      src = await getS('my_char_' + user.id); if (!src) fail(400, '돌아갈 내 캐릭터 기록이 없어요');
      await DB.prepare('DELETE FROM settings WHERE k = ?').bind('my_char_' + user.id).run(); msg = '원래 내 캐릭터로 돌아왔어요';
      if (await DB.prepare('SELECT 1 FROM mk_items WHERE owner = ? LIMIT 1').bind(-user.id).first() || (await getS('top_items'))?.length) await DB.batch([DB.prepare('DELETE FROM mk_items WHERE owner = ?').bind(user.id), DB.prepare('UPDATE mk_items SET owner = ? WHERE owner = ?').bind(user.id, -user.id)]);   // 치워 둔 내 장신구 · 가구를 돌려놓음
    }
    const use = cols.filter(c => c in src);
    await DB.prepare(`UPDATE characters SET ${use.map(c => c + ' = ?').join(', ')}, ver = ver + 1 WHERE user_id = ?`).bind(...use.map(c => src[c]), user.id).run();
    await done(p.endsWith('top') ? 'play-top' : 'play-back', src.top_nick || ''); return json({ ok: true, msg });
  }
  if (m === 'POST' && p === '/api/admin/jump-now') {   // 2026-11-24 점프 레이스 모집 건너뛰기 (개발자)
    if (!isDev) fail(403, '테스트 계정에서만 쓸 수 있어요');
    const res = await jumpDO(env).fetch('https://jump/now', { method: 'POST', body: '{}' }), j = await res.json(); if (!res.ok) fail(400, j.error);
    await toRooms(env, { act: 'jump', start: j.start }); await done('jump-now', String(j.start));
    return json({ ok: true, start: j.start, end: j.end, seed: j.seed });
  }
  if (m === 'POST' && p === '/api/admin/raid-now') {   // 2026-11-22 레이드 모집 건너뛰기 (테스트 계정만)
    if (!isDev) fail(403, '테스트 계정에서만 쓸 수 있어요');
    const res = await raidDO(env).fetch('https://raid/now', { method: 'POST', body: JSON.stringify({ uid: user.id }) }), j = await res.json(); if (!res.ok) fail(400, j.error);
    await done('raid-now', String(j.start));
    return json({ ok: true, start: j.start });
  }
  if (m === 'POST' && p === '/api/admin/jobdev') {   // 2026-12-03 사용자: 개발자 모드 '전직하기' — 관리자는 테스트 · 진짜 서버 모두 조건 · 비용 없이 바로 전직 (준비 중 직업 포함)
    const j = String(body.job || ''); if (!Object.hasOwn(JOBS, j)) fail(400, '없는 직업이에요');
    await done('jobdev', j);
    return play(env, user, (c, at) => cheat(c, 'jobset', { id: j }, at, env, user));
  }
  if (m === 'POST' && p === '/api/admin/cheat') {
    if (!isDev) fail(403, '치트는 테스트 계정에서만 쓸 수 있어요 (관리자 화면 → 테스트 계정으로 전환)');   // 2026-11-20 김치복은 플레이어 캐릭터
    const k = String(body.k || ''); await done('cheat', `${k} ${body.n ?? ''}`.trim());
    return play(env, user, (c, at) => cheat(c, k, body, at, env, user));
  }
  if (m === 'GET' && p === '/api/admin/reports') {
    const rows = (await DB.prepare(`SELECT r.*, a.nick AS reporter, b.nick AS target FROM reports r JOIN users a ON a.id = r.reporter_id JOIN users b ON b.id = r.target_id
      WHERE r.done = ? ORDER BY r.at DESC LIMIT 100`).bind(q('done') === '1' ? 1 : 0).all()).results;
    return json({ reports: rows.map(r => ({ ...r, lines: JSON.parse(r.lines) })) });
  }
  if (m === 'POST' && p === '/api/admin/report-done') {
    const r = await DB.prepare('SELECT target_id FROM reports WHERE id = ?').bind(id).first(); if (!r) fail(404, '없는 신고예요');
    await DB.prepare('UPDATE reports SET done = 1, note = ? WHERE target_id = ? AND done = 0').bind(String(body.note || '').slice(0, 100), r.target_id).run();
    await toRooms(env, { act: 'limit', id: r.target_id, on: false });
    await done('report', String(r.target_id)); return json({ ok: true });
  }
  if (m === 'GET' && p === '/api/admin/chat') {
    const nick = q('nick').toLowerCase(), text = q('q');
    const u = nick ? await DB.prepare('SELECT id FROM users WHERE nick_key = ?').bind(nick).first() : null;
    if (nick && !u) return json({ lines: [] });
    const rows = (await DB.prepare(`SELECT user_id, nick, ch, text, at FROM chat_log WHERE (? = 0 OR user_id = ?) AND (? = '' OR text LIKE ?) ORDER BY at DESC LIMIT 200`)
      .bind(u ? 1 : 0, u?.id || 0, text, `%${text}%`).all()).results;
    return json({ lines: rows });
  }
  if (m === 'GET' && p === '/api/admin/user') {   // 닉네임 또는 id로 찾기 (2026-11-20 같은 IP·기기 계정 · 의심 · 사본 같이)
    const sel = 'SELECT u.id, u.nick, u.created_at, u.last_login, u.banned, u.mute_until, u.is_admin, c.lv, c.gold FROM users u LEFT JOIN characters c ON c.user_id = u.id WHERE ';
    const u = q('id') ? await DB.prepare(sel + 'u.id = ?').bind(Number(q('id'))).first() : await DB.prepare(sel + 'u.nick_key = ?').bind(q('nick').trim().toLowerCase()).first();
    if (!u) fail(404, '그 닉네임은 없어요');
    const [w, r, links, fl, snaps, acc] = await DB.batch([
      DB.prepare('SELECT COUNT(*) AS n FROM warnings WHERE user_id = ? AND at > ?').bind(u.id, t - 7 * DAY),
      DB.prepare('SELECT COUNT(*) AS n FROM reports WHERE target_id = ? AND done = 0').bind(u.id),
      DB.prepare(`SELECT b.user_id AS id, x.nick, x.banned, c.lv, GROUP_CONCAT(DISTINCT a.kind) AS kinds, MAX(b.last_at) AS last FROM access a JOIN access b ON b.kind = a.kind AND b.h = a.h AND b.user_id <> a.user_id
        JOIN users x ON x.id = b.user_id LEFT JOIN characters c ON c.user_id = b.user_id WHERE a.user_id = ? GROUP BY b.user_id ORDER BY last DESC LIMIT 30`).bind(u.id),
      DB.prepare('SELECT k, why, score, at, ok_until FROM flags WHERE user_id = ? ORDER BY score DESC').bind(u.id),
      DB.prepare('SELECT day, lv, gold, at FROM char_snap WHERE user_id = ? ORDER BY at DESC').bind(u.id),
      DB.prepare("SELECT COUNT(CASE WHEN kind = 'ip' THEN 1 END) AS ip, COUNT(CASE WHEN kind = 'dev' THEN 1 END) AS dev FROM access WHERE user_id = ?").bind(u.id)]);
    const rk = await DB.prepare('SELECT * FROM risk_cases WHERE uid = ?').bind(u.id).first().catch(() => null), rlog = (await DB.prepare('SELECT * FROM risk_log WHERE uid = ? ORDER BY at DESC LIMIT 10').bind(u.id).all().catch(() => ({ results: [] }))).results, tu = await DB.prepare('SELECT trade_until FROM users WHERE id = ?').bind(u.id).first().catch(() => null);
    return json({ user: { ...u, warns: w.results[0].n, reports: r.results[0].n, ips: acc.results[0].ip, devs: acc.results[0].dev, trade_until: tu?.trade_until || 0 }, links: links.results, flags: fl.results, snaps: snaps.results, risk: rk ? { ...rk, data: JSON.parse(rk.data || '{}') } : null, rlog, letters: await lettersOf(env, u.id, 10).catch(() => []) });
  }
  if (m === 'POST' && p === '/api/admin/suggest-ok') { const r = await suggestOk(env, user, Math.floor(id) || 0); await done('suggest-ok', String(id)); return r; }   // 2026-12-25 📮 건의 승인
  if (m === 'POST' && p === '/api/admin/suggest-reply') { await suggestReply(env, Math.floor(id) || 0, body.text); await done('suggest-reply', String(id)); return suggestList(env, user); }   // 2026-12-25 💬 건의 댓글
  if (m === 'POST' && p === '/api/admin/letter') {   // 2026-12-25 ✉️ 쪽지 보내기
    const u = await userOf(id), text = String(body.text ?? '').replace(/\r\n?/g, '\n').replace(/[^\P{Cc}\n]/gu, '').trim();
    if (!text) fail(400, '쪽지 내용을 적어 주세요'); if ([...text].length > LETTER_MAX) fail(400, `쪽지는 ${LETTER_MAX}자까지 적을 수 있어요`);
    await DB.prepare('INSERT INTO letters (uid, from_id, body, at) VALUES (?, ?, ?, ?)').bind(u.id, user.id, text, t).run(); await done('letter', `${u.nick}: ${[...text].slice(0, 60).join('')}`);
    try { await toRooms(env, { act: 'letter', id: u.id, n: await letterN(env, u.id) }); } catch {}
    return json({ ok: true });
  }
  if (m === 'GET' && p === '/api/admin/overview') {   // 관리자 화면 맨 위 요약
    const [users, sign, act, rep, fl, er] = await DB.batch([
      DB.prepare('SELECT COUNT(*) AS n FROM users'),
      DB.prepare('SELECT COUNT(*) AS n FROM users WHERE created_at > ?').bind(t - DAY),
      DB.prepare('SELECT COUNT(*) AS n FROM characters WHERE updated_at > ?').bind(t - DAY),
      DB.prepare('SELECT COUNT(DISTINCT target_id) AS n FROM reports WHERE done = 0'),
      DB.prepare('SELECT COUNT(DISTINCT user_id) AS n FROM flags WHERE ok_until < ?').bind(t),
      DB.prepare('SELECT COUNT(*) AS n FROM errlog WHERE last_at > ?').bind(t - DAY)]);
    const rk = await DB.prepare("SELECT COUNT(*) AS n FROM risk_cases WHERE status = 'open' AND lk > 0").first().catch(() => ({ n: 0 }));
    return json({ npop: await DB.prepare("SELECT v FROM settings WHERE k = 'ntc_pop'").first().then(r => (r ? JSON.parse(r.v) : null)).catch(() => null), macro: await macroCount(env), risk: rk?.n || 0, users: users.results[0].n, signups: sign.results[0].n, active: act.results[0].n, reports: rep.results[0].n, flags: fl.results[0].n, errs: er.results[0].n, maint: await maintGet(env, true), heist: await heistOnGet(env, true), winter: await winterGet(env, true) });
  }
  if (m === 'GET' && p === '/api/admin/device') {   // 2026-12-08 사용자: PC · 휴대폰 비율 (동시 접속 = ccu 5분마다 · 이용 시간 = life.cnt.tp/tm · 하루 합 = econ_day 차이)
    const [cc, pp, ed] = await DB.batch([
      DB.prepare('SELECT at, n, ch FROM ccu WHERE at > ? ORDER BY at').bind(t - 8 * DAY),
      DB.prepare(`SELECT ${jx('c.life', '$.cnt.tp')} AS tp, ${jx('c.life', '$.cnt.tm')} AS tm FROM characters c JOIN users u ON u.id = c.user_id WHERE ${RANK_HIDE}`),
      DB.prepare('SELECT day, data FROM econ_day ORDER BY day DESC LIMIT 9')]);
    const days = {}; let last = null;
    for (const r of cc.results) { const [a, b] = String(r.ch || '').split(';'); if (b == null) continue; const mo = b.split(',').reduce((x, y) => x + (+y || 0), 0), d = kDay(r.at), D = days[d] ||= { n: 0, pc: 0, m: 0, peak: 0 }; D.n++; D.m += mo; D.pc += r.n - mo; D.peak = Math.max(D.peak, r.n); last = { at: r.at, pc: r.n - mo, m: mo }; }
    const ppl = { pc: 0, m: 0, both: 0 }; let tp = 0, tm = 0;
    for (const r of pp.results) { const a = +r.tp || 0, b = +r.tm || 0; if (!a && !b) continue; tp += a; tm += b; const s = a / (a + b); if (s >= .8) ppl.pc++; else if (s <= .2) ppl.m++; else ppl.both++; }
    const E = ed.results.map(r => { let o = {}; try { o = JSON.parse(r.data).cnt || {}; } catch {} return { day: r.day, tp: o.tp || 0, tm: o.tm || 0 }; }), daily = [];
    for (let i = 0; i + 1 < E.length; i++) daily.push({ day: E[i].day, tp: E[i].tp - E[i + 1].tp, tm: E[i].tm - E[i + 1].tm });
    const pf = await DB.prepare(`SELECT p.user_id, u.nick, COUNT(*) n, SUM(p.sec) s, SUM(p.frames) f, SUM(p.slow) sl, SUM(p.kills) k, SUM(p.phone * p.sec) ps, MAX(p.at) last, MAX(p.lv) lv FROM perf_log p JOIN users u ON u.id = p.user_id WHERE p.at > ? GROUP BY p.user_id ORDER BY k * 1.0 / s DESC`).bind(t - Math.min(30, +url.searchParams.get('pd') || 1) * DAY).all().catch(() => ({ results: [] }));   // 2026-12-14 순위권 10명 기기 속도
    return json({ perf: pf.results, last, ccu: Object.entries(days).map(([d, D]) => ({ day: +d, pc: D.pc / D.n, m: D.m / D.n, peak: D.peak })), tp, tm, ppl, daily: daily.filter(d => d.tp > 0 || d.tm > 0) });
  }
  if (m === 'GET' && p === '/api/admin/risk') return json(await riskList(env, q('all') === '1'));   // 2026-12-15 부정 거래 검토 대기
  if (m === 'POST' && p === '/api/admin/risk/act') { const r = await riskAct(env, user, body, t); await done('risk', `${body.uid} ${r.detail}`); if (body.act === 'ban') await toRooms(env, { act: 'kick', id: Number(body.uid), why: '이용이 정지됐어요' }); return json(r); }
  if (m === 'POST' && p === '/api/admin/tradeban') { const u = await userOf(id), d = Math.max(0, Math.min(365, Math.floor(+body.days || 0))); await DB.batch([DB.prepare('UPDATE users SET trade_until = ? WHERE id = ?').bind(d ? t + d * DAY : 0, u.id), DB.prepare('INSERT INTO risk_log (at, admin, uid, act, detail) VALUES (?, ?, ?, ?, ?)').bind(t, user.id, u.id, d ? 'tban' : 'untban', d ? `거래 정지 ${d}일 (사람 찾기)` : '거래 정지 풂 (사람 찾기)')]); await done('tradeban', `${u.nick} ${d}`); return json({ ok: true }); }   // 2026-12-15
  if (m === 'POST' && p === '/api/admin/risk-scan') { const n = await riskScan(env, t); await done('risk-scan', String(n)); return json({ ok: true, n }); }
  if (m === 'GET' && p === '/api/admin/flags') {   // 의심 계정 (점수 높은 순)
    const rows = (await DB.prepare(`SELECT f.user_id AS id, u.nick, u.created_at, u.banned, c.lv, f.k, f.why, f.score, f.at FROM flags f JOIN users u ON u.id = f.user_id LEFT JOIN characters c ON c.user_id = f.user_id
      WHERE f.ok_until < ? ORDER BY f.at DESC LIMIT 400`).bind(t).all()).results, by = new Map();
    for (const r of rows) { let x = by.get(r.id); if (!x) by.set(r.id, x = { id: r.id, nick: r.nick, lv: r.lv, created_at: r.created_at, banned: r.banned, score: 0, list: [] }); x.score += r.score; x.list.push({ k: r.k, why: r.why, at: r.at, n: r.score }); }
    return json({ users: [...by.values()].sort((a, b) => b.score - a.score), groups: (await groups(env, t)).filter(g => g.ids.length >= 2).length });
  }
  if (m === 'POST' && p === '/api/admin/flag-ok') {   // 문제 없음 → 그 기간 동안 의심 목록에서 숨김
    const u = await userOf(id), days = Math.max(1, Math.min(365, Number(body.days) || 30));
    await DB.prepare('UPDATE flags SET ok_until = ? WHERE user_id = ?').bind(t + days * DAY, u.id).run(); await done('flag-ok', `${u.nick} ${days}일`); return json({ ok: true });
  }
  if (m === 'GET' && p === '/api/admin/macro') return json(await macroList(env, t));   // 2026-12-26 🤖 매크로 감시
  if (m === 'GET' && p === '/api/admin/macro/user') { const u = Number(q('id')) || 0; await acNote(env, user.id, u, 'view'); return json(await macroUser(env, u, t)); }   // 누가 누구 기록을 봤는지도 남김
  if (m === 'GET' && p === '/api/admin/ac/rules') return json(await acRules(env));   // 2026-12-26 🔒 보안
  if (m === 'GET' && p === '/api/admin/ac/events') return json(await acEvents(env, q('k'), Number(q('id')) || 0));
  if (m === 'GET' && p === '/api/admin/ac/log') return json(await acLogs(env));
  if (m === 'POST' && p === '/api/admin/ac/rule') { if (!(await acRuleSet(env, String(body.rule || ''), String(body.mode || '')))) fail(400, '없는 규칙이에요'); await acNote(env, user.id, 0, 'rule', `${body.rule} → ${body.mode}`); return json(await acRules(env)); }
  if (m === 'POST' && p === '/api/admin/ac/act') {
    const u = await userOf(id), act = String(body.act || ''); if (u.is_admin && ['ban', 'warn', 'logout'].includes(act)) fail(400, '관리자 계정에는 할 수 없어요');
    try { await acAct(env, user, u, act, body.note, why => toRooms(env, { act: 'kick', id: u.id, why }), t); } catch (e) { fail(400, e.message); }
    if (act === 'check') try { await toRooms(env, { act: 'hc', id: u.id }); } catch {}
    await done('ac-' + act, `${u.nick} ${String(body.note || '').slice(0, 80)}`); return json({ ok: true });
  }
  if (m === 'POST' && p === '/api/admin/macro/ok') { const u = await userOf(id), d = body.days === 0 ? 0 : 30; await macroOk(env, u.id, d, t); await done('macro-ok', `${u.nick} ${d}일`); return json({ ok: true }); }
  if (m === 'POST' && p === '/api/admin/macro/scan') { const n = await macroScan(env, t); await done('macro-scan', String(n)); return json({ ok: true, n }); }
  if (m === 'POST' && p === '/api/admin/scan') { const n = await scan(env); await done('scan', String(n)); return json({ ok: true, n }); }   // 지금 바로 다시 검사
  if (m === 'POST' && p === '/api/admin/snap-now') { await snapAll(env, dayKey(t)); await done('snap', dayKey(t)); return json({ ok: true }); }
  if (m === 'GET' && p === '/api/admin/market-resale') return json(await marketResaleReview(env, t));
  if (p === '/api/admin/market') {   // 2026-11-25 경매장 설정 (켜기 · 비상 정지 · NPC 구매/공급 · 예산). 운영(localhost 아님)은 예산 늘 0
    if (m === 'GET') { const lg = (await DB.prepare('SELECT kind, COUNT(*) n, SUM(gold) g FROM mk_ledger GROUP BY kind').all()).results, f = await DB.prepare('SELECT fund FROM village WHERE id = 1').first();   // 장부 합계 (거래 · 수수료 · 금고 · 소각 · NPC)
      return json({ s: await mkSettings(env, true), dev: /^(localhost|127\.0\.0\.1)$/.test(url.hostname), ledger: Object.fromEntries(lg.map(r => [r.kind, { n: r.n, g: r.g }])), fund: f?.fund ?? 0 }); }
    const v = await mkSettingsSave(env, body, /^(localhost|127\.0\.0\.1)$/.test(url.hostname)); await done('market', JSON.stringify(v)); return json({ s: v });
  }
  if (m === 'POST' && p === '/api/admin/market-tick' && isDev) return json(await mkTick(env, t + (+body.skip || 0), !!body.force));   // 시험: 크론 한 번 (skip ms만큼 뒤 시각으로)
  if (m === 'POST' && p === '/api/admin/restore') {   // 이 계정 되돌리기 (사본 날짜)
    const u = await userOf(id), day = String(body.day || '');
    { const sn = await DB.prepare('SELECT at FROM char_snap WHERE user_id = ? AND day = ?').bind(u.id, day).first(); const why = sn && await mkRestoreBlock(env, u.id, sn.at); if (why) fail(409, why); }   // 2026-11-25 경매장 복제 막기
    if (!(await restore(env, u.id, day, '되돌리기 전 ' + new Date(t + 9 * 3600e3).toISOString().slice(5, 16).replace('T', ' ')))) fail(404, '그 날짜 사본이 없어요');
    await toRooms(env, { act: 'kick', id: u.id, why: '관리자가 계정을 예전 상태로 되돌렸어요. 다시 들어와 주세요' });
    await done('restore', `${u.nick} ${day}`); return json({ ok: true });
  }
  if (m === 'POST' && p === '/api/admin/switch') {   // 2026-11-20 김치복 → 테스트 계정으로 바로 전환 (없으면 만듦, 치트를 쓰게 관리자로). 돌아오기는 화면이 김치복 토큰을 기억해 둠
    if (user.nick === TEST_NICK) fail(400, '이미 테스트 계정이에요');
    let u = await findUser(env, TEST_NICK);
    if (!u) {
      const salt = randB64(16), r = await DB.prepare('INSERT INTO users (nick, nick_key, pw_hash, pw_salt, pw_iter, rec_hash, created_at, last_login, is_admin) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)')
        .bind(TEST_NICK, TEST_NICK.toLowerCase(), await pbkdf2(randB64(18), salt, PBKDF2_ITER), salt, PBKDF2_ITER, await sha256(newCode()), t, t).run();
      await charInsert(env, r.meta.last_row_id, t).run(); u = await findUser(env, TEST_NICK);
    }
    if (u.banned) fail(400, '테스트 계정이 차단돼 있어요');
    await DB.prepare('UPDATE users SET is_admin = 1, last_login = ? WHERE id = ?').bind(t, u.id).run();
    await done('switch', TEST_NICK); return json({ token: await newSession(env, u.id, true), nick: u.nick });
  }
  if (m === 'POST' && p === '/api/admin/claude') {   // 2026-11-25 🌱 클로드 NPC 켜기/끄기 (김치복이 마을의 클로드를 누름)
    if (!CLAUDE_OPEN) throw new HttpError(400, '클로드는 지금 숨겨 둔 상태예요');   // 2026-11-25 숨김
    const on = !!body.on; await claudeSet(env, on);
    try { await toRooms(env, { act: 'claude', on }); } catch {}
    await done('claude', on ? '켬' : '끔'); return json({ ok: true, on });
  }
  if (m === 'POST' && p === '/api/admin/heist') {   // 2026-11-26 분수 도둑 사건 켜기/끄기
    const on = !!body.on; await DB.prepare("INSERT OR REPLACE INTO settings (k, v) VALUES ('heist_on', ?)").bind(JSON.stringify({ on, at: now() })).run(); HEIST_MEM = { at: Date.now(), on };
    await done('heist', on ? '켬' : '끔'); return json({ ok: true, on });
  }
  if (m === 'POST' && p === '/api/admin/ntcpop') {   // 2026-12-26 사용자: 공지사항을 팝업으로 띄우기/그만 띄우기 (켤 때마다 at이 새로 → 모두에게 다시 한 번)
    const nid = Math.floor(+body.nid || 0), v = body.on && nid > 0 ? { id: nid, at: t } : { id: 0, at: 0 }; await DB.prepare("INSERT OR REPLACE INTO settings (k, v) VALUES ('ntc_pop', ?)").bind(JSON.stringify(v)).run();
    try { await toRooms(env, { act: 'npop', ...v }); } catch {}
    await done('ntcpop', v.at ? `공지 ${nid} 켬` : '끔'); return json({ ok: true, npop: v });
  }
  if (m === 'POST' && p === '/api/admin/winter') {   // 2026-12-22 ❄️ 겨울 테마 켜기/끄기
    const on = !!body.on; await DB.prepare("INSERT OR REPLACE INTO settings (k, v) VALUES ('winter', ?)").bind(JSON.stringify({ on, at: now() })).run(); WINTER_MEM = { at: Date.now(), on };
    try { await toRooms(env, { act: 'winter', on }); } catch {}
    await done('winter', on ? '켬' : '끔'); return json({ ok: true, on });
  }
  if (m === 'POST' && p === '/api/admin/jobsale') {   // 2026-11-24 전직 할인 이벤트 켜기/끄기 (끌 때까지)
    const on = !!body.on;
    await DB.prepare("INSERT OR REPLACE INTO settings (k, v) VALUES ('job_sale', ?)").bind(JSON.stringify({ on, at: now() })).run(); JSALE_MEM = { at: Date.now(), on }; setJobSale(on);
    try { await toRooms(env, { act: 'notice', text: on ? '🎖️ 전직 이벤트! 지금 전직 비용 90% 할인 (이벤트가 끝날 때까지)' : '🎖️ 전직 할인 이벤트가 끝났어요' }); } catch {}
    await done('jobsale', on ? '켬' : '끔'); return json({ ok: true, on });
  }
  if (m === 'POST' && p === '/api/admin/maint') {   // 관리자만 접속 가능 (점검 모드)
    const v = { on: !!body.on, msg: String(body.msg || '').trim().slice(0, 100) };
    await DB.prepare("INSERT OR REPLACE INTO settings (k, v) VALUES ('maint', ?)").bind(JSON.stringify(v)).run(); maintSet(v);
    if (v.on) await toRooms(env, { act: 'maint', msg: v.msg || MAINT_MSG });
    await done('maint', `${v.on ? '켬' : '끔'} ${v.msg}`); return json({ ok: true, maint: v });
  }
  if (m === 'POST' && p === '/api/admin/temp-pw') {   // 비밀번호·복구 코드를 다 잊은 사람에게 임시 비밀번호
    const u = await userOf(id), abc = 'abcdefghjkmnpqrstuvwxyz', dig = '23456789', r = crypto.getRandomValues(new Uint8Array(8));
    const pw = 'cb' + [...r.slice(0, 5)].map(x => abc[x % abc.length]).join('') + [...r.slice(5)].map(x => dig[x % dig.length]).join('');
    const salt = randB64(16);
    await DB.batch([
      DB.prepare('UPDATE users SET pw_hash = ?, pw_salt = ?, pw_iter = ?, fail_count = 0, lock_until = 0 WHERE id = ?').bind(await pbkdf2(pw, salt, PBKDF2_ITER), salt, PBKDF2_ITER, u.id),
      DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(u.id),
    ]);
    await done('temp-pw', u.nick); return json({ pw, nick: u.nick });
  }
  if (m === 'POST' && p === '/api/admin/mute') {
    const u = await userOf(id), min = Math.max(0, Math.min(10080, Number(body.min) || 0)), until = min ? t + min * 60e3 : 0;
    await DB.prepare('UPDATE users SET mute_until = ? WHERE id = ?').bind(until, u.id).run();
    await toRooms(env, { act: 'mute', id: u.id, until }); await done('mute', `${u.nick} ${min}`); return json({ ok: true, until });
  }
  if (m === 'POST' && p === '/api/admin/kick') { const u = await userOf(id); await toRooms(env, { act: 'kick', id: u.id }); await done('kick', u.nick); return json({ ok: true }); }
  if (m === 'POST' && p === '/api/admin/ban') {
    const u = await userOf(id), on = !!body.on; if (u.id === user.id) fail(400, '자기 자신은 막을 수 없어요');
    await DB.prepare("UPDATE users SET banned = ?, ban_until = 0, ban_msg = '' WHERE id = ?").bind(on ? 1 : 0, u.id).run();
    if (on) { await DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(u.id).run(); await toRooms(env, { act: 'kick', id: u.id, why: '이용이 정지됐어요' }); }
    await done('ban', `${u.nick} ${on}`); return json({ ok: true });
  }
  if (m === 'POST' && p === '/api/admin/notice') {
    const text = String(body.text || '').trim().slice(0, 100); if (!text && !body.clear) fail(400, '공지 내용을 써 주세요');
    await saveNotice(DB, text);   // 2026-11-22 마지막 공지는 채팅창 맨 아래에 고정 (clear = 내리기)
    await toRooms(env, { act: 'notice', text }); await done(text ? 'notice' : 'notice-clear', text); return json({ ok: true });
  }
  fail(404, '없는 주소예요');
}

// 2026-12-04 🤖 클로드AI 두뇌에 서버 기능을 넘겨줌 (플레이어 버튼과 같은 GAME · play)
botSetup({ play, GAME, toChar, charInsert, saveLook, raidDO, heistDO, lookRow, lookOf, toRooms, TERMS_VER, mkMine, mkStats });   // 2026-12-14 mkMine · mkStats = 클로드 경매장
