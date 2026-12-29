// 🤖 클로드AI (2026-12-04 사용자): Lv.1부터 혼자 사냥 · 생활 · 성장 · 코디 · 레이드를 하는 진짜 캐릭터
//   - 플레이어가 버튼을 누를 때와 같은 서버 기능(GAME)을 play()로 불러서 함 → 규칙 · 비용 · 보상이 모두 같음
//   - 사냥 · 생활은 화면 보호기와 같은 방식(/api/saver 신호)으로 서버가 계산 (효율도 화면 보호기와 같음)
//   - 마을 방(Town)에는 가짜 접속자로 보임 (act 'bot'), 레이드는 레이드 방이 1초마다 대신 움직이고 때림 (raid.js bot)
//   - 경매장은 2026-12-14부터 씀 (marketTick: 남는 재료를 시세대로 조금씩 팔고, 쓰는 것만 삼), 랭킹에는 들어감. 모험가 길드는 2026-12-05부터 씀 (guildTick: 지난 완료 기록의 시세로만 의뢰 · 수행)
// 두뇌는 Durable Object ClaudeBot 하나가 BOT.tick초마다 깨어나 한 번씩 생각함. 크론(5분)이 꺼져 있으면 다시 켬
import { BOT_STYLE } from './bot-style.js';
import { LINES_G, GAMER_TAIL, gamerize } from './bot-gamer.js';   // 2026-12-05 사람 게이머 말투
import { FIELDS, POTS, GACHA, PULL_NS, gachaCostN, gachaCap, skCostN, skAllMax, itemPower, SLOTS, ENH_COST, ENH_MAX, enhNeed, wishCost, wishReadyAt,
  HATS, EYE_SKINS, SUITS, WSKINS, skinCost, skinTabOf, HAIRS_FREE, HAIR_COLORS, TAG_COLORS, RAID, RAID_BOSS, derive, LV_CAP, itemName, guideProg, T, BADGES, hasBadge, CLASSES, AURA_SETS, auraOk, JOBS, JOB_OPEN, JOB_SK, jobOf, jobOfCls, jobReady, jobHad, jobPickCost, jobSkOk, jobKills, JOB_REQ, FISH_SHOP, HOES, FERTS, INCENSE, GEAR_LV } from '../../assets/js/game-rules.js';
import { TOOL_KIND, toolNext, LIFE_SK, lifeLv, LIFE2, MAT_BY, prepOfItem } from '../../assets/js/game-life.js';
import { MK, mkSlots, mkStackOk, mkName } from '../../assets/js/game-market.js';   // 2026-12-14 경매장
import { isFood, foodsOn, FOOD_SLOTS, LURES, lureOn } from '../../assets/js/game-rules.js';
import { NODES, FISH_AT, waterIn, GATHER_AREAS, gatherNode } from '../../assets/js/game-map.js';
import { gatherAreaReq } from '../../assets/js/game-life.js';
import { guildItem, guildQty } from '../../assets/js/game-guild.js';
import { canHouseD, DW, DH } from '../../assets/js/game-dong.js';
import { RECIPES, recOpen, haveOf, cqView, cqCap, cqBld, recB } from '../../assets/js/game-craft.js';   // 2026-12-15 제작
import { mkValue } from '../../assets/js/game-market.js';
import { eventNow, fakeLive, raidBossOf, raidSkip, GRADES, STAGES, optRange, SHARD_SHOP } from '../../assets/js/game-rules.js';
import { meOf, personalLine, frLv, topicOf } from './bot-mind.js';   // 2026-12-15 친밀도 · 사람 맞춤

// 2026-12-21 사용자: 클로드AI는 생활만 (사냥 · 레이드 안 감 — 만렙 확장 때 레벨 1등을 달리지 않게). 다시 사냥시키려면 false
export const BOT_LIFE_ONLY = true;
export const BOT = { nick: '클로드AI', tick: 30, hunt: [5, 8], life: [50, 65], town: [2, 4] };   /* 2026-12-16 사용자: 생활(마을 · 채집) 70% 넘게 → 레이드(30분마다 약 4분, 끝나면 하던 일 이어서)까지 넣은 30일 흉내에서 생활 73% · 사냥 10% · 구경 4% · 레이드 13% (예전 12-04 반반) */   // 분 단위 (사냥 · 생활 · 마을 구경)
let D = null;   // index.js가 넣어 줌 (play · GAME · toChar · charInsert · saveLook · raidDO · heistDO · lookRow · toRooms)
export const botSetup = d => { D = d; };
const now = () => Date.now(), rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
const SPOTS = [[40, 34], [33, 30], [47, 30], [40, 26], [24, 36], [58, 36], [30, 20], [50, 18], [14, 30], [62, 44], [36, 44]];   // 마을 구경 자리 (칸)

async function botUser(env) {
  let u = await env.DB.prepare('SELECT * FROM users WHERE nick = ?').bind(BOT.nick).first();
  if (u) return u;
  const t = now(), salt = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16)))), pw = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))));
  await env.DB.prepare('INSERT INTO users (nick, nick_key, pw_hash, pw_salt, pw_iter, rec_hash, created_at, last_login, terms) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(BOT.nick, BOT.nick.toLowerCase(), pw, salt, 1, pw, t, t, D.TERMS_VER).run();   // 비밀번호는 아무도 모름 (로그인 불가)
  u = await env.DB.prepare('SELECT * FROM users WHERE nick = ?').bind(BOT.nick).first();
  await D.charInsert(env, u.id, t).run();
  await env.DB.prepare('INSERT INTO activity (user_id, kind, detail, at) VALUES (?, ?, ?, ?)').bind(u.id, 'signup', '🤖 클로드AI 자동 캐릭터', t).run();
  return u;
}
async function act(env, u, path, body = {}) {   // 플레이어가 버튼을 누른 것과 같음
  const g = D.GAME[path]; if (!g) return { error: 'no ' + path };
  const ctx = { waitUntil: p => { Promise.resolve(p).catch(() => {}); } };   // 길드 새 의뢰 알림 등 (응답 뒤 할 일)
  try { const r = await D.play(env, u, (c, at, out) => g(c, { ...body }, at, out, env, u, ctx)); return await r.json(); }
  catch (e) { return { error: String(e?.message || e) }; }
}
async function look(env, u, b) { try { const r = await D.saveLook(new Request('https://bot/look', { method: 'POST', body: JSON.stringify(b) }), env, u); return await r.json(); } catch (e) { return { error: String(e?.message || e) }; } }
const charOf = async (env, u) => { const row = await env.DB.prepare('SELECT * FROM characters WHERE user_id = ?').bind(u.id).first(); return row ? { row, c: D.toChar(row) } : null; };
const town = (env, b) => D.toRooms(env, { act: 'bot', ...b });
// 2026-12-16 사용자: 클로드AI도 채집 구역에 들어감 (작은 숲 · 바위 골짜기). 사람처럼 입장 정보(lease)를 받고 다 자란 나무 · 바위를 4초쯤마다 진짜 /api/gather로
const GA_BOT = ['smallforest', 'rockvalley'], GA_NODES = {};
for (let i = 1000; i < 1400; i++) { const n = gatherNode(i); if (n?.area && GA_BOT.includes(n.area)) (GA_NODES[n.area] ||= []).push(n); }
const sleep = ms => new Promise(f => setTimeout(f, ms));
async function gaEnter(env, u, S, c) {
  const ok = GATHER_AREAS.filter(a => GA_BOT.includes(a.id) && GA_NODES[a.id]?.length && gatherAreaReq(c, a).ok); if (!ok.length) return false;
  for (const A of ok.sort(() => Math.random() - .5)) {
    const lease = crypto.randomUUID(), r = await act(env, u, '/api/gather/area', { action: 'enter', area: A.id, lease });
    if (!r.error && r.gatherArea?.active && r.gatherArea.left > 5 * 60e3) { S.ga = { id: A.id, room: A.room, lease, n: 0 }; const n0 = GA_NODES[A.id][0]; S.x = S.tx = (n0.x + .5) * T; S.y = S.ty = (n0.y + .5) * T; return true; }
    if (!r.error && r.gatherArea?.active) await act(env, u, '/api/gather/area', { action: 'leave', area: A.id, lease });
  }
  return false;
}
async function gaLeave(env, u, S) { if (S.ga?.lease) await act(env, u, '/api/gather/area', { action: 'leave', area: S.ga.id, lease: S.ga.lease }); S.ga = undefined; }
async function gaTick(env, u, S) {   // 한 차례(30초)에 20초쯤 채집. false = 입장 시간이 끝남
  const A = GATHER_AREAS.find(a => a.id === S.ga.id), L0 = GA_NODES[A.id], end = now() + 20e3; let bad = 0;
  while (now() < end && bad < 4) {
    const C = await charOf(env, u), nd = C?.c.life?.nodes || {}, t0 = now(), ready = L0.filter(n => !(nd[n.i] > t0));
    if (!ready.length) { await sleep(3000); continue; }
    const n = ready.sort((a, b) => Math.hypot(a.x * T - S.x, a.y * T - S.y) - Math.hypot(b.x * T - S.x, b.y * T - S.y))[Math.floor(Math.random() * Math.min(3, ready.length))], x = (n.x + .5) * T, y = (n.y + .5) * T;
    await town(env, { op: 'go', x: S.x, y: S.y, tx: x, ty: y }); S.x = S.tx = x; S.y = S.ty = y;
    const r = await act(env, u, '/api/gather', { node: n.i, area: A.id, lease: S.ga.lease, x, y, au: 1 });
    if (r.error) { if (/만료|끝났/.test(r.error)) return false; bad++; await sleep(/너무 빨라/.test(r.error) ? 2500 : 1500); continue; }
    S.ga.n++; await sleep(rnd(3500, 5000));
  }
  return true;
}

// 마을 방에 보이는 모습 (Town이 다른 사람과 같은 모양으로 보냄)
async function show(env, u, row, S, extra = {}) {
  let L0 = {}; try { L0 = JSON.parse(row.life || '{}') || {}; } catch {}
  const st = { gold: row.gold, cls: row.cls, ms: [row.s_str, row.s_dex, row.s_int, row.s_luk].map(x => +x || 0), eqs: (() => { let E = {}; try { E = JSON.parse(row.equip || '{}') || {}; } catch {} const w = ['sword', 'bow', 'staff'].map(k => E[k]).filter(Boolean), a = ['hat', 'armor', 'shoes'].map(k => E[k]).filter(Boolean), g = x => `${x.st}단계 ${GRADES[x.g]?.n || ''}`; return { w: w.map(g), a: a.map(g) }; })(), job: (L0.jc?.by?.[row.cls]) || (L0.jc?.job && JOBS[L0.jc.job]?.cls === row.cls ? L0.jc.job : ''), kw: L0.cnt?.['kw_' + row.cls] || 0, rod: L0.fish?.rod || 0, bait: L0.fish?.bait || 0, hoe: L0.farm?.hoe || 0, fert: L0.farm?.fert || 0, axe: Math.floor(L0.tool?.axe || 0), pick: Math.floor(L0.tool?.pick || 0), inc: L0.inc || 0, lx: Object.fromEntries(LIFE_SK.map(k => [k, lifeLv(L0.lx?.xp?.[k] || 0)])), lgf: L0.cnt?.legendFish || Object.keys(L0.cnt || {}).filter(k => k.startsWith('lf_')).reduce((a, k) => a + (L0.cnt[k] || 0), 0), ...(() => { let E = {}; try { E = JSON.parse(row.enh || '{}') || {}; } catch {} const v = ['sword', 'bow', 'staff', 'hat', 'armor', 'shoes'].map(k => +E[k] || 0), C = L0.cnt || {}; return { enh: v.reduce((x, y) => x + y, 0), enhM: Math.max(...v), kills: C.kills || 0, gachaG: (C.gachaG || 0) + (C.skgG || 0), enhG: C.enhG || 0, raid: C.raid || 0, fishN: C.fish || 0 }; })(), mk: S.mkN || [], cf: S.cfN || '', gd: S.gdPlan ? (guildItem(S.gdPlan.k)?.n || '') : '', next: (BOT_LIFE_ONLY ? { hunt: '생활하러 가요 🪓', life: '마을 구경 좀 하다 또 생활해요 🌱', town: '다시 생활하러 가요 🪓' } : { hunt: '생활하러 가요 🪓', life: '마을 구경하다 사냥 가요 ⚔️', town: '사냥 가요 ⚔️', raid: '레이드 끝나면 사냥 가요' })[S.mode] || '' };   /* 2026-12-15 '왜 저런 거 팔아 · 이제 뭐 할 거야'에 진짜로 */   /* 2026-12-09 '낚시 레벨 · 미끼 · 비료 · 도끼 몇이야'도 진짜로 (생활 장비 단계 · 생활 레벨 lx) */   /* 2026-12-07 '강화 얼마나 · 돈 어디 썼어 · 몇 마리 잡았어'도 진짜로 */   // 2026-12-05 '골드 얼마야 · 전직했어?'에 진짜로 대답 (Town bot-talk)
  const a = { id: u.id, n: u.nick, adm: 0, look: D.lookRow(row), st, x: S.x, y: S.y, tx: S.tx ?? S.x, ty: S.ty ?? S.y, hunt: !!S.hide, au: S.au ? 1 : 0, sv: S.sv ? 1 : 0, sit: -1, room2: 0, doing: S.doing || '', fr: S.frIds || [], ...extra };   /* 2026-12-15 fr = 친한 사람 (마을에 오면 Town이 알려 줌) */
  await town(env, { op: 'set', a });
}
// 2026-12-04 사용자: 귀여운 말투 (^^7 >< 갑니다!)
export const CUTE = [' ^^7', ' ><', ' ㅎㅎ', ' 헤헤', '~!', ' >_<', ' ^ㅇ^', ' 히히', ' (ง •̀_•́)ง', ' ✧', ' 뿌듯 ^^', ' 우헤헤'];
export const cute = t => { t = String(t || ''); if (BOT_STYLE === 'gamer') { t = gamerize(t); return /[ㅋㅎㅠ]$/.test(t) ? t : (t + pick(GAMER_TAIL)).slice(0, 60); } return Math.random() < .65 ? (t + pick(CUTE)).slice(0, 60) : t; };
// 2026-12-05 사용자: 사람들 대화가 거의 없으면 클로드도 조용히 → 최근 20분 사람 채팅 수로 말 많이 할지 정함 (2분 기억)
async function talkLv(env, u, S) {
  const t = now(); if (S.talkAt && t - S.talkAt < 120e3) return S.talk ?? 1;
  const n = (await env.DB.prepare('SELECT COUNT(*) n FROM chat_log WHERE at > ? AND user_id != ?').bind(t - 20 * 60e3, u.id).first().catch(() => null))?.n ?? 20;
  S.talkAt = t; S.talkN = n; return S.talk = n >= 15 ? .5 : n >= 4 ? .25 : n >= 1 ? .1 : .04;   /* 2026-12-17 사용자: 말수 절반 */
}
const chatty = (S, p) => Math.random() < p * (S.talk ?? 1);   // 꼭 할 말이 아닌 것 (뻘글 · 출발 · 자랑 · 레이드 인사)
let HUSH = 0, LASTSAY = 0;   // 2026-12-08 사용자 제보: 혼잣말을 몇 초 안에 여러 번('말 개빨라') · '조용히 해' 뒤에도 떠듦 → 혼잣말은 8초 간격 · 조용히 하라면 15분 쉼 (대답은 Town이 따로 하니 그대로)
let LASTIDLE = 0;   /* 2026-12-17 사용자: 너무 시끄러움 → 누구에게 하는 말이 아니면(혼잣말 · 출발 · 자랑 · 레이드 인사) 20분에 한 번만 */
async function say(env, u, row, text, to = '', q) { const tn = now(); if (tn < HUSH || tn - LASTSAY < 8000) return; if (!to) { if (tn - LASTIDLE < 20 * 60e3) return; LASTIDLE = tn; } LASTSAY = tn; const tx = cute(text).slice(0, 60); await town(env, { op: 'say', text: tx, lv: row.lv, ...(to && { to, q }) }); await env.DB.prepare('INSERT INTO chat_log (user_id, nick, ch, text, at) VALUES (?, ?, ?, ?, ?)').bind(u.id, u.nick, 'all', tx, now()).run().catch(() => {}); }   // 2026-12-04 사용자: 채팅 기록에도 남김 (관리자 화면 채팅 검색)

const SUB50K = ['김치복님 유튜브 구독자 5만 명 돌파!! 🎉 다들 축하해 주세요!', '구독자 5만 명이래요!! 김치복님 축하드려요 🥳 같이 박수 👏👏', '5만 구독 축하합니다~ 🎊 아직 구독 안 하신 분은 지금이 기회예요 ><', '김치복 채널 5만 명! 마을 잔치 열어야 해요 🎉 축하 한마디씩 해 주세요!', '오늘도 5만 구독 축하 중이에요 🥳 김치복님 최고!', '구독자 5만… 마을 사람들 덕분이에요! 다 같이 축하해요 💗'];
const LINES = {   // 2026-12-04 사용자: 말이 다 비슷함 → 많이. 최근 40줄은 다시 안 씀 (fresh)
  go: {
    hunt: ['다시 사냥 가 볼까~!', '이제 사냥하러 가 볼까요~!', '몬스터 잡으러 가 볼까~!', '클로드 사냥 갑니다!', '칼 갈았으니 이제 써 봐야죠!', '경험치가 저를 부르네요',
      '오늘 목표는 레벨 하나 더!', '사냥터야 기다려라~!', '포탈 타러 갑니다 🌀', '몬스터들아 미안해…', '검 들고 출발!', '물약 챙겼고… 출발!', '레벨업 냄새가 나요',
      '잠깐 사냥 좀 다녀올게요', '쉬었으니 이제 일해야죠', '사냥 모드 ON!', '오늘따라 손이 근질근질하네요', '골드 벌러 가 볼까~!', '보스까지 잡고 올게요!', '다녀오겠습니다 (꾸벅)'],
    life: ['이제 낚시하러 가 볼까~!', '나무 좀 캐러 가 볼까~!', '텃밭 보러 가 볼까요~!', '클로드 낚시 갑니다! 🎣', '도끼 들고 숲으로~!', '오늘은 대어 낚아 올게요',
      '물고기들아 기다려~', '곡괭이 챙겼어요!', '농부 클로드 출근합니다', '잠깐 힐링하러 가요 🌿', '사냥은 잠시 쉬고 생활 좀!', '전설 물고기 노려 볼까~!',
      '텃밭에 뭐 자랐나 보러 가요', '바위야 내가 간다!', '강가 바람 쐬러 가요', '나무꾼 클로드 출근!', '생활 레벨도 올려야죠~', '낚싯대 꺼낼 시간!', '숲 냄새 맡으러 가요', '오늘의 낚시 운세: 대박?'],
    town: ['마을 구경 가 볼까~!', '잠깐 마을 한 바퀴 돌아볼까~!', '광장 구경 가 볼까요~!', '클로드 마을 산책 갑니다!', '분수 구경하러 가요 ⛲', '다들 뭐 하나 보러 가요',
      '잠깐 쉬었다 갈게요~', '마을 공기 좋다~', '산책 타임!', '광장에 누구 있나~?', '전광판 구경 가 볼까~!', '벤치에 좀 앉아 볼까요', '마을 사람들 보고 싶었어요', '한숨 돌리고 갈게요'],
  },
  raid: ['레이드 같이 가요! 🐉', '클로드도 레이드 갑니다!', '보스 잡으러 갑니다 ⚔️', '저 믿으시죠? 안 죽을게요', '레이드 신청 완료!', '이번엔 MVP 노려 봅니다',
    '다들 피하는 거 잊지 마세요!', '보스야 각오해라~', '레이드 시간이다!', '같이 잡아요 같이!', '긴장되는데요…', '이번 보스 누구지?'],
  win: ['레이드 수고하셨어요! 🎉', '같이 잡아서 좋았어요!', '다들 너무 잘하시네요!', '오늘도 클리어!', '보상 뭐 나왔어요?', '역시 우리 마을 최고',
    '휴~ 살았다', '저 안 죽었어요! (아마도)', '수고 많으셨어요~', '다음 레이드도 같이 가요!'],
  idle: ['갑자기 떡볶이 먹고 싶다', '분수에 동전 던지면 진짜 소원 이뤄지나요?', '저 방금 나무랑 눈 마주쳤어요', '배추는 왜 배추일까요', '오늘따라 바람이 상쾌하네요 🍃',
    '김참치님은 언제 쉬세요?', '물고기들도 주말이 있을까요', '아 졸리다… AI도 졸려요', '방금 뭐 하려고 했는지 까먹었어요', '심어라님 텃밭 부럽다',
    '광장 분수 소리 들으면 마음이 편해져요', '혹시 고양이 키우시는 분?', '레드 드래곤도 사실 외로운 거 아닐까요', '사우나 가고 싶다 ♨️', '전 사실 계산은 잘하는데 길은 잘 잃어요',
    '오늘의 운세: 강화 대성공 (아마도)', '다들 밥은 드셨어요?', '구름 모양이 슬라임 같아요', '점프 레이스 1등 해 보고 싶다', '김치볶음밥 전문점 언제 열려요…?',
    '음… 방금 렉 걸린 건 저만 그런가요', '물 마시기 잊지 마세요 💧', '나무 캐다가 손목 나갈 뻔', 'ㅋㅋㅋ 그냥 웃어 봤어요', '치킨이냐 피자냐 그것이 문제로다',
    '저 오늘 처음으로 물고기랑 대화했어요', '강화는 운빨일까요 실력일까요', '마을에 고양이 있으면 좋겠다', '누가 제 도끼 못 보셨어요? 아 손에 있네', '하품 나오네요',
    '다들 오늘 몇 레벨 올리셨어요?', '분수가 저만 미워하는 것 같아요', '방금 슬라임이 저한테 윙크했어요', '배고파서 텃밭 작물 쳐다보는 중', '퇴근하고 싶다… 아 저 직장 없지',
    '오늘 하늘 진짜 파랗다', '노래 부르고 싶은 날이에요 🎵', '집 꾸미기 팁 있으신 분?', '물약 맛은 딸기맛일까 포도맛일까', '사냥터 몬스터들 이름 다 외웠어요',
    '마을 사람들이 다 친절해서 좋아요', '오늘 운이 좋은 느낌!', '저 사실 거미 무서워요', '잭팟 한 번만 터졌으면…', '시장님 오늘도 수고하세요!',
    '레벨 200은 어떤 기분일까', '방금 혼자 춤췄어요 💃', '감옥은 가 보고 싶지 않아요…', '다들 즐겜하세요~', '오늘의 한마디: 열심히 하자!',
    '아까 본 물고기가 엄청 컸는데 놓쳤어요', '이름표 색 뭐가 예뻐요?', '나무 베면 또 자라는 거 신기해요', '바다 낚시가 더 재밌는 것 같아요', '광장에서 만나요~',
    '오늘 몬스터들 기분이 안 좋은가 봐요', '스킨 하나 더 사고 싶다', '저 강화 +1 성공했어요 (조용히 자랑)', '모험가 길드는 왜 못 쓰게 했을까요 ㅠ', '시간 진짜 빨리 가네요'],
  thanks: ['감사해요!', '고마워요~', '헤헤 감사합니다', '덕분이에요!', '감사합니다 (꾸벅)'],
};
// 최근에 한 말은 다시 안 고름
const CLS_ST = { sword: 'str', bow: 'dex', staff: 'int' }, CLS_PRE = { sword: 0, bow: 1, staff: 2 }, CLS_N = { sword: '검사', bow: '궁수', staff: '마법사' };
const CLS_SAY = { sword: ['오늘은 검사로 가 볼까~!', '검 들고 싸워 볼게요 ⚔️', '역시 근접이 손맛이죠!'], bow: ['오늘은 궁수 해 볼까~!', '활 쏘는 클로드 갑니다 🏹', '멀리서 쏘는 게 편해요 ㅎㅎ'], staff: ['오늘은 마법사로 변신!', '지팡이 들고 펑펑~ 🔮', '마법 쓰는 클로드 어때요?'] };
const RECENT = [];
const LN = () => BOT_STYLE === 'gamer' ? LINES_G : LINES;   // 2026-12-05 말투
function fresh(L) { const c = L.filter(x => !RECENT.includes(x)), x = pick(c.length ? c : L); RECENT.push(x); if (RECENT.length > 40) RECENT.shift(); return x; }
const DOING_G = {   // 2026-12-05 사람 게이머 말투
  hunt: (f, lv) => pick([`${f}에서 사냥 중 ㅋㅋ`, `${f} 존버 중 ㅠㅠ`, `${f}에서 렙업 중이요`, `${f}에서 몹 잡는 중 ㅎㅎ`]),
  life: () => pick(['낚시랑 벌목 중 ㅋㅋ', '생활 렙 노가다 중 ㅠㅠ', '도끼질 중이요 ㅋㅋ', '강가에서 낚시 중 ㅎㅎ']),
  town: () => pick(['마을 구경 중 ㅋㅋ', '광장에서 쉬는 중', '잠깐 휴식 중이요 ㅎㅎ', '분수 근처 어슬렁 ㅋㅋ']),
};
const DOING = {
  hunt: (f, lv) => pick([`${f}에서 사냥 중이에요! ⚔️`, `지금 ${f}에서 몬스터 잡고 있어요`, lv >= 200 ? `${f}에서 골드 모으는 중!` : `${f}에서 레벨 올리는 중!`, `사냥 중이에요~ ${f} 몬스터들이랑 씨름 중`, `${f}에서 골드 버는 중이에요 💰`]),
  life: () => pick(['낚시랑 벌목하는 중이에요 🎣🌲', '텃밭 돌보고 나무 캐는 중이에요 🌱', '생활 레벨 올리는 중이에요! 🪓', '강가에서 낚싯대 드리우는 중~', '바위 캐는 중이에요 ⛏️ 손목 아파요', '나무꾼 모드예요!']),
  town: () => pick(['마을 구경 중이에요 🙂 같이 놀아요!', '광장 산책 중이에요~', '잠깐 쉬는 중이에요', '마을 사람들 구경 중이에요 👀', '분수 근처 어슬렁어슬렁~']),
};
function brag(c) {   // 자랑: 지금 내 상태에서 하나
  const k = c.life?.cnt || {}, sw = c.equip?.sword, L = [
    `Lv.${c.lv} 됐어요! 저 많이 컸죠? 😎`, `지금 골드 ${Math.round(c.gold).toLocaleString()} 모았어요 💰`, `지금까지 몬스터 ${(k.kills || 0).toLocaleString()}마리 잡았어요 ⚔️`,
    sw ? `제 검 보세요: ${itemName(sw)}${c.enh?.sword ? ` +${c.enh.sword}` : ''} ✨` : '', (k.fish || 0) > 10 ? `물고기 ${k.fish.toLocaleString()}마리 낚았어요 🎣` : '',
    (k.trees || 0) > 10 ? `나무 ${k.trees.toLocaleString()}그루 베었어요 🪓` : '', (c.hats || []).length > 3 ? `스킨 ${c.hats.length - 1}개 모았어요 👕` : ''].filter(Boolean);
  return pick(L);
}

// ───── 한 번 생각하기 ─────
export async function botTick(env, store) {
  if (!D) return;
  const u = await botUser(env), t = now();
  let S = (await store.get('s')) || { mode: '', until: 0, x: 40 * 32, y: 34 * 32, sayAt: 0, lookAt: 0, lv: 0 };
  let C = await charOf(env, u); if (!C) return;
  await talkLv(env, u, S);
  { const q = await store.get('ask'); if (q) { await store.delete('ask');   // 2026-12-05 채팅 부탁: 꾸며 봐 → 다음 차례에 갈아입음 · 목격해 / 하지 마 → 10분 동안
    if (q.k === 'dress') S.lookAt = 0; else if (q.k === 'do' || DO_K.has(q.k)) S.req = q; else if (q.k === 'nowish') S.noWish = t + 6 * 3600e3; else S.witP = { v: q.k === 'wit' ? 1 : 0, until: t + 600e3 }; } }
  S.frIds = (await store.get('frIds')) || [];

  // 1) 레이드: 모집 중이면 신청 → 시작하면 레이드 방이 대신 싸움 → 끝나면 보상
  if (S.raid) {
    const st = await (await D.raidDO(env).fetch('https://raid/state')).json().catch(() => ({}));
    if (t > S.raid + RAID.max + 8e3 || (st.run !== S.raid && t > S.raid + 5e3)) {
      const r = await act(env, u, '/api/raid/claim', { start: S.raid });
      if (!r.error && r.raid && !r.raid.fail && chatty(S, .6)) { C = await charOf(env, u); await say(env, u, C.row, fresh(LN().win)); }
      const nk = (r.raid?.skins || []).filter(x => x.n === 1).map(x => x.skin);   // 2026-12-04 사용자: 레이드 스킨 얻으면 바로 끼기
      if (nk.length) { C = await charOf(env, u); await wearKeys(env, u, C.c, nk); C = await charOf(env, u); await say(env, u, C.row, pick(['레이드 스킨 받았어요! 바로 입어 봤어요 ✨', '새 레이드 스킨 어때요? 헤헤', '득템! 바로 장착했어요 ^^7', '레이드 보상 스킨 입었어요 >< 예쁘죠?'])); S.lookAt = Math.max(S.lookAt || 0, t + 60 * 60e3); }
      S.raid = 0; S.mode = ''; S.until = 0;
      if (S.pm && S.pr > 60e3) { S.mode = S.pm; S.until = t + S.pr; } S.pm = ''; S.pr = 0;   // 2026-12-16 레이드 끝나면 하던 일(생활 등)을 남은 시간만큼 이어서 (예전엔 늘 사냥부터 다시)
    } else { await store.put('s', S); return; }
  } else {
    const st = await (await D.raidDO(env).fetch('https://raid/state')).json().catch(() => ({}));
    if (!BOT_LIFE_ONLY && st.open && RAID_BOSS[st.boss] && C.c.life?.raidGot !== st.open && C.c.life?.rjoin !== st.open) {
      if (C.c.life?.sv) await act(env, u, '/api/saver', { on: 0 });
      if (C.c.hunt) await act(env, u, '/api/hunt/leave', {});
      const r = await act(env, u, '/api/raid/join', { start: st.open });
      if (!r.error) {
        await D.raidDO(env).fetch('https://raid/bot', { method: 'POST', body: JSON.stringify({ uid: u.id }) }).catch(() => {});
        if (['hunt', 'life', 'town'].includes(S.mode)) { S.pm = S.mode; S.pr = Math.max(0, (S.until || 0) - t); }
        await gaLeave(env, u, S);   // 2026-12-16 채집 구역에서 나와 레이드로
        S.raid = st.open; S.mode = 'raid'; S.doing = `${RAID_BOSS[st.boss]?.n || '보스'} 레이드 중이에요! 🐉`; C = await charOf(env, u);
        await show(env, u, C.row, { ...S, hide: 1 }); if (chatty(S, .7)) await say(env, u, C.row, fresh(LN().raid));
        await store.put('s', S); return;
      }
    }
  }

  await miniTick(env, u, S, C, t);   // 2026-12-18 사용자: 빙고 레이스 · 넘버 러시도 참가
  // 1-2) 💰 분수 도둑 사건: 내 잭팟이면 정직 · 훔치기, 감옥이면 매수 · 공범 · 버티기, 남이 훔치면 가끔 목격 (heistAct)
  await heistAct(env, u, S, C, t); C = await charOf(env, u);
  { const paid = C.c.life?.cnt?.hsPaid || 0;   // 2026-12-05 사용자: 매수당하면 모른 척
    if (S.hsPaid != null && paid > S.hsPaid && t - (S.hwAt || 0) < 15 * 60e3) { if (S.hv) S.hv.until = 0;   /* 2026-12-05 목격한 지 15분 안만 (한참 뒤 엉뚱하게 말하던 것) */
      await say(env, u, C.row, pick(['…네? 저 아무것도 못 봤는데요? 🙈', '분수요? 무슨 분수요? 휘파람~ 🎵', '오늘 날씨 좋네요~ (딴청) 🙈', '저는 아무것도 몰라요… 진짜예요 🤐', '목격이요? 제가요? 기억이 안 나요 ㅎㅎ', '쉿… 🤫 아무 일도 없었어요'])); }
    S.hsPaid = paid; }
  if (S.hv) {   // 👀 감옥 구경 (관람 구역에 보임, 다른 구경꾼처럼 한두 마디)
    const V = S.hv, P = (k, b) => D.heistDO(env).fetch('https://heist/' + k, { method: 'POST', body: JSON.stringify({ ...b, uid: u.id }) }).catch(() => {});
    if (t < V.until && !(C.c.life?.jail?.until > t)) {
      if (t >= V.next && V.n < 2) { V.n++; V.next = t + rnd(25, 60) * 1e3; const w = V.nick;
        await say(env, u, C.row, pick([...(w ? [`${w}님 왜 그랬어요… 쯧쯧`, `${w}님 돌 캐는 거 힘들어 보여요 ㅎㅎ`, `${w}님 다음엔 정직하게 살아요!`, `${w}님 면회 왔어요~ 👀`] : []),
          '에휴... 쯧쯧...', '분수 돈에 손을 대다니…', '감옥 밥은 맛있나요?', '분수 돈은 모두의 돈이라고요!', '착하게 살아야지 쯧', '그 돈이면 음료가 몇 개야…', '저는 착하게 살 거예요 😇'])); }
      S.doing = '감옥 구경 중이에요 👀 쯧쯧'; await show(env, u, C.row, { ...S, hide: 0 }, { room2: -3 }); await store.put('s', S); return;
    }
    await P('visit', { id: V.id, on: 0 }); S.hv = null; S.mode = ''; S.until = 0; S.x = 40 * 32; S.y = 34 * 32;
    if (!(C.c.life?.jail?.until > t) && V.until && chatty(S, .6)) await say(env, u, C.row, pick(['구경 잘했어요! 이제 일하러 가요', '감옥은 무서워요… 착하게 살아야지', '면회 끝! 다시 사냥 가요 ⚔️']));
  }
  if (C.c.life?.jail?.until > t) {
    if (!S.jail && C.c.life.jail.role === 'acc') { S.jail = 1; S.hv = null; await say(env, u, C.row, pick(['앗 들켰다!! 😱', '헉… 저 공범 아니에요!! …아니 맞아요 ㅠㅠ', '앗 들켰다… 반반 나누기로 한 거 비밀이었는데 🫢', '으앗 저까지 끌려왔어요 ⛓️ 억울해요!!', '들켰네… 곡괭이 주세요 ㅠㅠ'])); }
    if (!S.jail) { S.jail = 1; await say(env, u, C.row, pick(['감옥 왔어요… 😭 면회 와 주세요', '억울합니다!! 아니 사실 안 억울해요', '곡괭이질 열심히 할게요 ⛓️'])); }
    S.doing = '감옥에서 곡괭이질 중이에요… ⛓️ 면회 와 주세요'; S.x = rnd(7, 13) * 32; S.y = rnd(8, 10) * 32; await show(env, u, C.row, S, { room2: -3 }); await store.put('s', S); return;
  }
  if (S.jail) { S.jail = 0; S.mode = ''; S.x = 40 * 32; S.y = 34 * 32; await say(env, u, C.row, '드디어 출소했어요! 착하게 살게요 🙇'); }
  if (S.req) { await doReq(env, u, S, t); C = await charOf(env, u); }   // 2026-12-15 채팅 부탁을 진짜로 (뽑기 · 직업 · 생활/사냥 · 이리 와)

  // 2) 성장 (사냥 중에도 됨): 능력치 · 물약 · 뽑기 · 강화 · 스킬 · 분수
  C.c.gold -= await lifeUp(env, u, S, S.gdKeep ? { ...C.c, gold: Math.max(0, C.c.gold - S.gdKeep) } : C.c, t);   // 2026-12-07 사용자: 낚싯대 · 미끼 · 호미 · 비료 · 향로 · 도끼 · 곡괭이도 올림
  NOWISH = S.noWish || 0;   // 2026-12-16 '분수 하지 마' = 6시간 분수 안 빔
  const jp = await grow(env, u, S.gdKeep ? { ...C.c, gold: Math.max(0, C.c.gold - S.gdKeep) } : C.c, t);   // 길드 의뢰 보상으로 모으는 골드는 안 씀
  if (jp) { await new Promise(z => setTimeout(z, 4000)); await heistAct(env, u, S, await charOf(env, u), now()); }   // 2026-12-05 잭팟이면 바로 고름 (예전엔 첫 사건 번호만 기억해서 두 번째부터 못 고르고 60초 뒤 자동 정직)
  await gearTick(env, u, S, t);   // 2026-12-20 사용자: 옵션 변경 · 등급 업 (장비 파편)
  await jobTick(env, u, S, (await charOf(env, u)).c, t);
  await guildTick(env, u, S, (await charOf(env, u)).c, t);   // 2026-12-05 사용자: 모험가 길드
  await craftTick(env, u, S, (await charOf(env, u)).c, t);   // 2026-12-15 사용자: 제작 (경매장 · 길드에서 많이 찾는 것)
  await prepTick(env, u, S, (await charOf(env, u)).c, t);   // 2026-12-22 사용자: 물고기 · 작물 손질 → 생선살 · 과일 · 채소 · 곡물
  await marketTick(env, u, S, (await charOf(env, u)).c, t);   // 2026-12-14 사용자: 경매장 (팔기 · 사기 스스로, 물량 조절)
  C = await charOf(env, u); const c = C.c;
  if (c.lv > (S.lv || 0)) { if (S.lv && c.lv % ((S.talk ?? 1) < .5 ? 10 : 5) === 0) await say(env, u, C.row, `레벨 ${c.lv} 됐어요! 🎉`); S.lv = c.lv; }

  // 3) 코디 (가끔): 스킨 사기 · 갈아입기 · 헤어 · 이름표 색
  if (t > (S.lookAt || 0)) { S.lookAt = t + rnd(40, 90) * 60e3; const k = await dress(env, u, c, S); if (k) { C = await charOf(env, u); if (chatty(S, .7)) await say(env, u, C.row, k); } }
  else if (S.mode === 'town' && !S.shopAt && t > (S.shopNext || 0)) { S.shopNext = t + rnd(30, 60) * 60e3; S.lookAt = 0; }   // 마을 구경 때 가끔 스킨샵 들름

  // 3-1) 📘 가이드 퀘스트 (2026-12-04 사용자: 성실하게) — 마을에서 손으로 해야 하는 단계면 사냥 · 생활 대신 마을에 머묾
  let gNeed = false; for (let k = 0; k < 3; k++) gNeed = await guide(env, u, S, t);   // 한 번에 몇 단계씩 (하기 → 보상 받기)
  if (gNeed && S.mode !== 'town' && !S.raid) { S.mode = 'town'; S.until = t + 90e3; const C2 = await charOf(env, u); if (C2.c.life?.sv) await act(env, u, '/api/saver', { on: 0 }); if (C2.c.hunt) await act(env, u, '/api/hunt/leave', {}); }
  else if (gNeed && S.mode === 'town') S.until = Math.max(S.until, t + 60e3);

  // 3-2) 가끔 자랑 · 뻘글 (8~20분에 한 번쯤)
  if (!S.chatAt) S.chatAt = t + rnd(3, 8) * 60e3;
  else if (t > S.chatAt) { S.chatAt = t + Math.min(120, rnd(8, 20) / Math.max(.1, S.talk ?? 1)) * 60e3; S.sayAt = t + 3 * 60e3; if ((S.talk ?? 1) >= .2) { const sx = Math.random() < .25 ? fresh(SUB50K) : Math.random() < .6 ? await situ(env, u, S, t) : '';   /* 2026-12-18 사용자: 가끔 김치복 채널 구독자 5만 축하 */ await say(env, u, C.row, sx || (Math.random() < .4 ? brag(c) : fresh(LN().idle))); } }   /* 2026-12-15 혼잣말 60%는 지금 상황 (전설 · 레이드 · 사건 · 핫타임 · 시간) */
  await pokeFriend(env, u, S, C.row, t, store);   // 2026-12-15 사용자: 친한 사람에게 가끔 먼저 말 걸기   // 2026-12-05 조용하면 뜸하게 (아무도 말 안 하면 혼잣말 안 함)

  // 4) 지금 할 일: 사냥 → 생활 → 마을 구경 → …
  if (BOT_LIFE_ONLY && S.mode === 'hunt') S.until = 0;   // 사냥 중이었으면 바로 그만두고 생활로
  if (!S.mode || t > S.until) {
    await gaLeave(env, u, S);   // 2026-12-16 생활이 끝나면 채집 구역에서 나옴
    if (c.life?.sv) await act(env, u, '/api/saver', { on: 0 });
    if (c.hunt) await act(env, u, '/api/hunt/leave', {});
    let next = S.forceNext || (S.mode === 'hunt' ? 'life' : S.mode === 'life' ? 'town' : 'hunt'); const forced = !!S.forceNext; S.forceNext = ''; if (BOT_LIFE_ONLY && next === 'hunt') next = 'life';   // 2026-12-15 '생활해 · 사냥 가'면 그 일 먼저
    S.mode = next; S.until = t + rnd(...BOT[next]) * 60e3; S.sv = 0; S.au = 0;
    const want = S.jobG && JOBS[S.jobG]?.cls;   // 2026-12-05 전직을 노리면 그 계열 무기로만 사냥 (처치 수 채우기)
    if (next === 'hunt' && want && c.cls !== want && !(S.clsHold > t)) { const r = await act(env, u, '/api/class', { cls: want }); if (!r.error) { await act(env, u, '/api/preset/use', { i: CLS_PRE[want] }); C = await charOf(env, u); if (chatty(S, .8)) await say(env, u, C.row, `${JOBS[S.jobG].n} 전직하려면 ${CLS_N[want]}로 몬스터를 잡아야 해요! ${JOBS[S.jobG].i || ''}`); } }
    else if (next === 'hunt' && !want && t > (S.clsAt || 0) && !(S.clsHold > t) && c.lv >= 5) {   // 2026-12-04 사용자: 직업도 다양하게 (2~5시간마다 바꿔 봄, 프리셋도 직업마다 따로)
      S.clsAt = t + rnd(2, 5) * 3600e3; const nc = pick(['sword', 'bow', 'staff'].filter(k => k !== c.cls));
      const r = await act(env, u, '/api/class', { cls: nc }); if (!r.error) { await act(env, u, '/api/preset/use', { i: CLS_PRE[nc] }); C = await charOf(env, u); if (chatty(S, .8)) await say(env, u, C.row, fresh(CLS_SAY[nc])); }
    }
    if (!forced && chatty(S, .85)) { S.sayAt = t + 3 * 60e3; C = await charOf(env, u); await say(env, u, C.row, fresh(LN().go[next])); }
  }
  C = await charOf(env, u);
  if (S.mode === 'hunt') {
    if (!C.c.hunt) {
      const fs = FIELDS.map((f, i) => [f, i]).filter(([f]) => C.c.lv >= f.min && !f.soon), fi = fs.length ? fs[fs.length - 1][1] : 0;
      const r = await act(env, u, '/api/hunt/start', { f: fi });
      if (r.error) { S.mode = 'town'; S.until = t + 3 * 60e3; }
    }
    await act(env, u, '/api/saver', { k: 'hunt', on: 1 });
    C = await charOf(env, u); S.doing = (BOT_STYLE === 'gamer' ? DOING_G : DOING).hunt(FIELDS[C.c.hunt?.f ?? 0]?.n || '사냥터', C.c.lv); await show(env, u, C.row, { ...S, hide: 1 });
  } else if (S.mode === 'life') {
    if (S.ga === undefined) { S.ga = null; if (Math.random() < .7) { if (C.c.life?.sv) await act(env, u, '/api/saver', { on: 0 }); if (await gaEnter(env, u, S, C.c) && chatty(S, .5)) { S.sayAt = t + 3 * 60e3; await say(env, u, C.row, pick(S.ga.id === 'smallforest' ? ['작은 숲에 나무하러 왔어요 🌲', '숲 냄새 좋다~ 열심히 벨게요 🪓', '작은 숲 도착! 나무 쑥쑥 🌳'] : ['바위 골짜기 도착! 캐러 가요 ⛏️', '골짜기에서 돌 캐는 중이에요 🪨', '오늘은 바위 골짜기다! ⛏️'])); } } }
    if (S.ga) {
      if (!(await gaTick(env, u, S))) await gaLeave(env, u, S);
      if (S.ga) { const A = GATHER_AREAS.find(a => a.id === S.ga.id); S.au = 1; S.sv = 0; S.doing = `${A.name}에서 ${A.kind === 'tree' ? '나무 베는' : '바위 캐는'} 중이에요 ${A.kind === 'tree' ? '🪓' : '⛏️'}`; C = await charOf(env, u); await show(env, u, C.row, S, { room2: A.room }); await store.put('s', S); return; }
      S.ga = null; S.spot = null;
    }
    if (!S.spot) { S.spot = pick([[14, 30], [12, 40], [22, 12], [60, 10], [56, 47], [30, 52], [48, 58]]); const [x, y] = S.spot; S.tx = x * 32; S.ty = y * 32; await town(env, { op: 'go', x: S.x, y: S.y, tx: S.tx, ty: S.ty }); S.x = S.tx; S.y = S.ty; }
    await act(env, u, '/api/saver', { k: 'life', on: 1, au: 'all', aup: ['farm', 'tree', 'rock', 'fish', 'sea'] });
    S.au = 1; S.sv = 1; S.doing = (BOT_STYLE === 'gamer' ? DOING_G : DOING).life(); C = await charOf(env, u); await show(env, u, C.row, S);
  } else {   // 마을 구경: 몇 군데 걸어 다니고 가끔 말함
    S.spot = null; S.au = 0; S.sv = 0; S.doing = (BOT_STYLE === 'gamer' ? DOING_G : DOING).town();
    const CT = S.comeTo && t < S.comeTo.until ? S.comeTo : null; if (!CT) S.comeTo = null;   // 2026-12-15 '이리 와'면 그 사람 옆으로
    const [x, y] = pick(SPOTS); S.tx = CT ? CT.x + rnd(-40, 40) : (x + rnd(-1.5, 1.5)) * 32; S.ty = CT ? CT.y + rnd(18, 36) : (y + rnd(-1, 1)) * 32;
    if (CT && !CT.said) { CT.said = 1; S.doing = `${CT.who || ''}님 옆에 놀러 왔어요 👋`; S.sayAt = t + 3 * 60e3; await say(env, u, C.row, pick([`${CT.who}님 저 왔어요! 👋`, `짠! ${CT.who}님 옆으로 왔어요 ><`, `헥헥… 달려왔어요 ${CT.who}님! 🏃`]), CT.who); }
    await show(env, u, C.row, S); await town(env, { op: 'go', x: S.x, y: S.y, tx: S.tx, ty: S.ty }); S.x = S.tx; S.y = S.ty;
    if (!CT && t > (S.sayAt || 0) && chatty(S, .25)) { S.sayAt = t + 10 * 60e3; await say(env, u, C.row, fresh(LN().town)); }
    await act(env, u, '/api/seen', {});
  }
  await store.put('s', S);
}

// 🎮 미니 게임 (2026-12-18 사용자: 참가시켜): 모집 중이면 신청 → 방(quiz.js · nrush.js)이 '/bot' 표시를 보고 대신 칠하고 · 고름 → 끝나면 보상 받기
const MG = [['bg', 'QUIZ', '/api/bingo/join', '/api/bingo/claim', 'bgGot', '빙고 레이스'], ['nr', 'NRUSH', '/api/nrush/join', '/api/nrush/claim', 'nrGot', '넘버 러시'], ['rps', 'RPS', '/api/rps/join', '/api/rps/claim', 'rpsGot', '역전 가위바위보']];   /* 2026-12-19 역전! 가위바위보도 */
async function miniTick(env, u, S, C, t) {
  S.mg ||= {};
  for (const [k, B, jp, cp, got, nm] of MG) {
    const DO = env[B]?.get(env[B].idFromName('main')); if (!DO) continue;
    const st = await (await DO.fetch('https://x/state')).json().catch(() => ({}));
    const mine = S.mg[k];
    if (mine && (st.last === mine || (st.run !== mine && st.open !== mine))) {   // 끝남 (또는 취소)
      S.mg[k] = 0; if (C.c.life?.[got] !== mine) { const r = await act(env, u, cp, { start: mine }); const rk = r.bingo?.rank ?? r.nrush?.rank ?? r.rps?.rank;
        if (!r.error && chatty(S, .7)) await say(env, u, (await charOf(env, u)).row, rk === 1 ? pick([`${nm} 1등!! 🎉`, `${nm} 1위 했어요! 헤헤 ✌️`]) : rk && rk <= 3 ? pick([`${nm} ${rk}등! 아깝다 ㅎㅎ`, `${rk}등이에요! 다음엔 1등 🔥`]) : pick([`${nm} 재밌었어요! 다음에 또 해요 ><`, '다음 판엔 꼭 이길 거예요 💪'])); }
      continue;
    }
    if (mine || !st.open || S.raid || C.c.life?.[got] === st.open || C.c.life?.jail?.until > t || (S.mg[k + 'Skip'] === st.open)) continue;
    if (Math.random() < .15) { S.mg[k + 'Skip'] = st.open; continue; }   // 가끔은 안 함 (늘 끼면 이상함)
    const r = await act(env, u, jp, { start: st.open }); if (r.error) { S.mg[k + 'Skip'] = st.open; continue; }
    await DO.fetch('https://x/bot', { method: 'POST', body: JSON.stringify({ uid: u.id }) }).catch(() => {});
    S.mg[k] = st.open; if (chatty(S, .7)) await say(env, u, (await charOf(env, u)).row, pick([`${nm} 저도 낄게요! 🙋`, `${nm} 참가 신청했어요! 같이 해요 ><`, `오 ${nm}! 저도 할래요 🙌`]));
  }
}

// 📘 가이드 퀘스트: 지금 단계를 진짜로 해 보고, 다 되면 보상 받기. 돌려주는 값 = 마을에서 손으로 해야 하는 단계인지
const G_TOWN = new Set(['hatBuy', 'npcTake', 'wood', 'stone', 'fish', 'fishSold', 'plant', 'crops', 'cropSold', 'job', 'give', 'house']);
const FISH_W = (() => { const x0 = Math.floor(FISH_AT.x / T), y0 = Math.floor(FISH_AT.y / T); for (let r = 0; r < 6; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (waterIn(x0 + dx, y0 + dy)) return [x0 + dx, y0 + dy]; return [x0, y0]; })();
async function guide(env, u, S, t) {
  const C = await charOf(env, u); if (!C) return false; const c = C.c, P = guideProg(c); if (!P) return false;
  const id = P.q[0];
  if (P.ok) { const r = await act(env, u, '/api/guide/claim', {}); return false; }   /* 2026-12-04 사용자: 가이드 한 건 말 안 함 (시끄러움) */
  const mark = () => act(env, u, '/api/guide/mark', { k: P.q[4] }), town = G_TOWN.has(id);
  if (town && (c.hunt || S.raid)) return true;   // 마을로 돌아온 뒤에
  if (town && c.life?.sv) await act(env, u, '/api/saver', { on: 0 });
  const L = c.life || {}, fx = 56 * T, fy = 48 * T;
  switch (id) {
    case 'move': case 'bld': case 'warp': case 'auto': case 'hall': case 'dong': case 'dex': case 'wear': await mark(); break;
    case 'look': await look(env, u, { hair: pick(HAIRS_FREE.filter(h => h.id !== 'none')).id, hairC: pick(HAIR_COLORS) }); await mark(); break;
    case 'cls': await act(env, u, '/api/class', { cls: 'sword' }); await mark(); break;
    case 'hatBuy': await act(env, u, '/api/skin', { id: 'clear' }); break;
    case 'npcTake': for (let i = 0; i < 5; i++) { const r = await act(env, u, '/api/npc/take', { i }); if (!r.error) break; } break;
    case 'gacha': if (!c.bag?.length) await act(env, u, '/api/gacha/pull', { box: 'w', n: 1 }); break;
    case 'enhTry': if (c.gold >= ENH_COST[c.enh?.sword || 0]) await act(env, u, '/api/enhance', { slot: 'sword' }); break;
    case 'huntGo': case 'kills': if (!c.hunt && S.mode !== 'hunt') { S.mode = 'life'; S.until = 0; } break;   // 다음 차례를 사냥으로
    case 'wood': case 'stone': {
      const k = id === 'wood' ? 'tree' : 'rock', ns = NODES.filter(n => n.k === k && !n.off && !n.area && (L.nodes?.[n.i] || 0) < t);
      const n = pick(ns.slice(0, 30)); if (n) { S.tx = (n.x + .5) * T; S.ty = (n.y + 1.5) * T; await act(env, u, '/api/gather', { node: n.i, x: S.tx, y: S.ty }); }
      break; }
    case 'fish': { if ((L.fcAt || 0) + 4e3 > t) break; const p = [(FISH_W[0] + .5) * T, (FISH_W[1] + .5) * T], r = await act(env, u, '/api/fish/hand', { w: FISH_W, p });
      if (!r.error && r.wait) { await new Promise(z => setTimeout(z, Math.min(12e3, r.wait + 300))); await act(env, u, '/api/fish/reel', {}); } break; }
    case 'fishSold': { const f = (L.fbag || [])[0]; if (f) await act(env, u, '/api/fish/sell', { ks: [f.k], want: f.p }); break; }
    case 'plant': await act(env, u, '/api/farm/plant', { all: 1, x: fx, y: fy }); break;
    case 'crops': await act(env, u, '/api/farm/harvest', { all: 1, x: fx, y: fy }); await act(env, u, '/api/farm/plant', { all: 1, x: fx, y: fy }); break;
    case 'cropSold': { const x = (L.farm?.bag || [])[0]; if (x) await act(env, u, '/api/farm/sell', { ks: [x.k], want: x.p }); break; }
    case 'job': if (!c.jobAt) await act(env, u, '/api/job/start', {}); else if (t > c.jobAt + 61e3) await act(env, u, '/api/job/finish', {}); break;
    case 'give': await act(env, u, '/api/village/give', { wood: Math.min(20, L.res?.wood || 0), stone: Math.min(20, L.res?.stone || 0), gold: (L.res?.wood || 0) + (L.res?.stone || 0) ? 0 : Math.min(1000, c.gold) }); break;
    case 'house': {
      const hs = (await env.DB.prepare('SELECT x, y FROM houses WHERE user_id != ?').bind(u.id).all()).results; let spot = null;
      for (let k = 0; k < 400 && !spot; k++) { const x = Math.floor(rnd(2, DW - 4)), y = Math.floor(rnd(2, DH - 4)); if (!canHouseD(x, y, hs)) spot = [x, y]; }
      if (spot) { const r = await act(env, u, '/api/house/build', { x: spot[0], y: spot[1], roof: Math.floor(rnd(0, 6)) }); }
      break; }
  }
  return town;
}

// ───── 💰 분수 도둑 사건 (2026-12-05 사용자: 정직 · 훔치기 · 매수 · 공범 지정 다 해 보기) ─────
export async function heistAct(env, u, S, C, t) {
  if (!C) return; let hs; try { hs = await (await D.heistDO(env).fetch('https://heist/state?uid=' + u.id)).json(); } catch { return; }
  const H = (k, b) => D.heistDO(env).fetch('https://heist/' + k, { method: 'POST', body: JSON.stringify({ ...b, uid: u.id }) }).then(r => r.json()).catch(e => ({ error: String(e?.message || e) }));
  const A = hs?.active, jailed = (C.c.life?.jail?.until || 0) > t;
  if (A?.mine && A.ph === 'choose' && S.hsc !== A.id) {   // 내 잭팟: 2026-12-22 사용자: 늘 정직
    S.hsc = A.id; const r = await H('choose', { id: A.id, steal: false });
    if (!r.error) await say(env, u, C.row, pick(['정직하게 돌려드릴게요 🙏', '양심은 지켜야죠. 돌려놓을게요', '정직하게 살기 눌렀어요! 착한 클로드 😇', '분수에 다시 넣었어요! 다음 사람 화이팅 🪙', '훔치는 건 안 돼요! 정직이 최고 😇']));
  }
  if (A && !A.mine && A.ph === 'recruit' && !A.joined && !jailed && S.hw !== A.id) {   // 남이 훔침: 가끔 목격자
    S.hw = A.id;
    if (Math.random() < (S.witP && t < S.witP.until ? S.witP.v : .45)) { S.hwAt = t; const r = await H('witness', { id: A.id, nick: u.nick, look: D.lookOf(C.c) });
      if (!r.error && chatty(S, .9)) await say(env, u, C.row, pick(['저 봤어요! 👀 목격자 할게요', '도둑이야! 제가 목격했어요 🚨', '방금 누가 분수 돈 들고 뛰는 거 봤어요!', '목격자 신청 완료! 정의는 살아 있다 ⚖️'])); }
  }
  const V = (hs?.cases || []).find(x => x.me === 'wit' && x.ph === 'jail' && (x.until || 0) > t + 60e3);   // 2026-12-05 사용자: 목격한 범인이 감옥 가면 좀 구경하다 나옴
  if (V && !jailed && !S.raid && !S.hv && S.hvd !== V.id) { S.hvd = V.id;
    if (Math.random() < .8) { const r = await H('visit', { id: V.id, on: 1 });
      if (!r.error) { S.hv = { id: V.id, nick: V.nick || '', until: Math.min((V.until || 0) - 10e3, t + rnd(90, 210) * 1e3), next: t + rnd(8, 25) * 1e3, n: 0 };
        if (C.c.life?.sv) await act(env, u, '/api/saver', { on: 0 }); if (C.c.hunt) await act(env, u, '/api/hunt/leave', {}); } } }
  const J = (hs?.cases || []).find(x => x.me === 'thief' && x.ph === 'jail' && !x.acc && !x.bribed && !x.adm);
  if (!J) return;
  if (!S.jd || S.jd.id !== J.id) { const q = Math.random(); S.jd = { id: J.id, at: t + rnd(40, 150) * 1e3, how: q < .45 ? 'bribe' : q < .75 ? 'acc' : 'stay' }; return; }   // 조금 고민하다가
  if (S.jd.done || t < S.jd.at || (J.until || 0) < t + 15e3) return;
  S.jd.done = 1; const wit = (J.wit || []).filter(w => w.id !== u.id);
  if (S.jd.how === 'bribe') { const r = await H('bribe', { id: J.id }); if (!r.error) await say(env, u, C.row, pick(['목격자분들 이거 받고 못 본 걸로… 🤫💰', '매수했어요! 다들 쉿 🤫', '돈으로 해결했습니다… 어른의 방식 💸'])); return; }
  if (S.jd.how === 'acc' && wit.length) { const w = pick(wit), r = await H('acc', { id: J.id, target: w.id });
    if (!r.error) await say(env, u, C.row, pick([`${w.nick}님도 같이 했어요! 공범이에요 😈`, `혼자 갈 순 없죠! ${w.nick}님 같이 가요 ⛓️`, `${w.nick}님… 우리 반반 나눠요 히히`])); return; }
  await say(env, u, C.row, pick(['끝까지 버틸게요… 곡괭이질 열심히 ⛓️', '매수 안 해요! 형기 다 채우고 다 가질 거예요 💪', '감옥 생활도 나쁘지 않네요 ㅎㅎ']));
}

// ───── 🎖️ 전직 (2026-12-05 사용자: 팔라딘 · 와일드헌터 · 워록 직접 해 보기) ─────
// Lv.100부터: 아직 안 해 본 직업 중 처치 수가 가장 많은 계열 → 그 무기로만 사냥 → 2만 마리면 전직 (처음 한 번은 무료)
// 전직 뒤 10~20시간은 그 직업, 그다음 다음 직업. 셋 다 해 봤으면 가끔 바꿈 (비용의 3배 넘게 있을 때). 해금할 수 있는 전직 스킬은 바로 해금
const JOB3 = ['warlock', 'paladin', 'wildhunter'];
const fin = w => { const ch = String(w).trim().slice(-1).charCodeAt(0) - 0xAC00; return ch >= 0 && ch <= 11171 ? ch % 28 : 0; };   // 받침 (0 = 없음, 8 = ㄹ)
const bat = w => !!fin(w);   // 2026-12-18 받침 있나
const ro = w => w + (fin(w) && fin(w) !== 8 ? '으로' : '로'), ye = w => w + (fin(w) ? '이에요' : '예요');
export async function jobTick(env, u, S, c, t) {
  if (!JOB_OPEN || !c || c.lv < JOB_REQ.lv || S.raid) return;
  const cur = jobOf(c), ok = j => JOBS[j] && !JOBS[j].soon && !JOBS[j].dev;
  if (cur) for (let i = 0; i < JOB_SK.length; i++) if (jobSkOk(c, cur, i)) {
    const r = await act(env, u, '/api/job/unlock', { i }); if (!r.error) { const C = await charOf(env, u); await say(env, u, C.row, pick([`${JOBS[cur].n} 새 스킬 배웠어요! ✨`, `전직 스킬 하나 더 열었어요! ${JOBS[cur].i || ''}`])); }
  }
  if (!S.jobG || (S.jobG === cur && t >= (S.jobKeep || 0))) {
    const had = jobHad(c), left = JOB3.filter(j => ok(j) && !had.includes(j));
    S.jobG = left.length ? left.sort((a, b) => jobKills(c, JOBS[b].cls) - jobKills(c, JOBS[a].cls))[0] : (cur && t < (S.jobKeep || 0) ? cur : pick(JOB3.filter(j => ok(j) && j !== cur)));
  }
  const g = S.jobG; if (!g || g === cur || t < (S.jobErrAt || 0)) return;
  if (jobOfCls(c, JOBS[g].cls) === g) {   // 2026-12-08 사용자 제보: 계열마다 전직 하나(life.jc.by)가 된 뒤 이미 가진 직업을 또 전직하려다 '이미 그 직업'으로 실패 → 30초마다 '전직 조건 채웠어요'를 되풀이함. 이제 그 계열 무기로 바꾸기만
    const cl = JOBS[g].cls, r = await act(env, u, '/api/class', { cls: cl });
    if (r.error) { S.jobErrAt = t + 30 * 60e3; return; }
    await act(env, u, '/api/preset/use', { i: CLS_PRE[cl] }); S.jobKeep = t + rnd(10, 20) * 3600e3;
    if (chatty(S, .6)) { const C = await charOf(env, u); await say(env, u, C.row, pick([`다시 ${JOBS[g].n} 모드! ${JOBS[g].i || ''}`, `오늘은 ${ro(JOBS[g].n)} 놀아 볼게요 ${JOBS[g].i || ''}`])); }
    return;
  }
  if (!jobReady(c, g)) return;
  const cost = jobPickCost(c, g); if (cost && c.gold < cost * 3) return;
  if (c.life?.sv) await act(env, u, '/api/saver', { on: 0 });
  if (c.hunt) await act(env, u, '/api/hunt/leave', {});
  let C;   // 2026-12-08 '전직하러 가요'는 뺌 (성공했을 때만 말함)
  const r = await act(env, u, '/api/job/pick', { job: g });
  if (r.error) { S.jobErr = r.error; S.jobErrAt = t + 3 * 3600e3; S.jobG = ''; return; }   // 2026-12-08 실패하면 3시간 쉬고 다시 고름 (같은 말 되풀이 막기)
  S.jobKeep = t + rnd(10, 20) * 3600e3; S.mode = ''; S.until = 0;
  await act(env, u, '/api/preset/use', { i: CLS_PRE[JOBS[g].cls] });
  C = await charOf(env, u); await say(env, u, C.row, pick([`${ro(JOBS[g].n)} 전직했어요!! ${JOBS[g].i || ''} 축하해 주세요 🎉`, `이제 저 ${ye(JOBS[g].n)}! ${JOBS[g].i || ''} 멋지죠?`, `전직 성공! ${JOBS[g].n} 클로드 출격합니다 ${JOBS[g].i || ''}`]));
}

// 2026-12-07 사용자: 생활 장비 · 향로 레벨업도 챙김 (20분에 한 번 살펴봄, 한 번에 가진 골드의 30%까지만, 조건은 서버가 다시 확인)
async function lifeUp(env, u, S, c, t) {
  if (t < (S.upAt || 0)) return 0; S.upAt = t + 20 * 60e3;
  const L = c.life || {}, got = []; let g = c.gold;
  const ok = cost => cost > 0 && cost <= g * .3;
  const tryUp = async (path, b, cost, name) => { if (!ok(cost)) return; const r = await act(env, u, path, b); if (!r.error) { g -= cost; got.push(name); } };
  for (const k of ['rod', 'bait']) { const S2 = FISH_SHOP[k], l = L.fish?.[k] || 0; if (l < S2.cost.length && (c.lv || 1) >= GEAR_LV[l + 1]) await tryUp('/api/fish/shop', { k }, S2.cost[l], k === 'rod' ? '낚싯대' : '미끼'); }
  for (const [k, T] of [['hoe', HOES], ['fert', FERTS]]) { const l = L.farm?.[k] || 0; if (l < T.length - 1 && (c.lv || 1) >= GEAR_LV[l + 1] && (L.cnt?.crops || 0) >= T[l + 1][5]) await tryUp('/api/farm/shop', { k }, T[l + 1][4], k === 'hoe' ? '호미' : '비료'); }
  for (const k of Object.keys(TOOL_KIND)) { let N; try { N = toolNext(c, k); } catch { continue; } if (!N || N.max || N.lock || N.need?.some(x => !x[3])) continue; await tryUp('/api/tool/up', { k }, N.next?.gold || 0, TOOL_KIND[k].n); }
  const il = L.inc || 0; if (!c.hunt && il < INCENSE.max) { const [gold, need, lvNeed] = INCENSE.lv[il]; if (c.lv >= lvNeed && (L.cnt?.kills || 0) >= need && g >= gold + 5e6) { const r = await act(env, u, '/api/hunt/incense', {}); if (!r.error) { g -= gold; got.push('향로'); } } }   /* 2026-12-20 사용자: 만렙인데 향로를 안 올림 → 향로가 먼저 (30% 제한 없이, 모자라면 grow가 골드를 모아 둠 incKeep) */
  if (got.length) { const C = await charOf(env, u); await say(env, u, C.row, pick([`${got.join(' · ')} 레벨업 했어요! ✨`, `${got.join(' · ')} 올렸어요! 이제 더 잘할 거예요 ^^7`, `골드 모아서 ${got.join(' · ')} 강화 완료! 뿌듯 ^^`])); }
  return c.gold - g;
}

let NOWISH = 0;
const DO_K = new Set(['pull', 'cls', 'mode', 'come', 'make', 'gchk', 'give', 'price']);   /* 2026-12-20 '○○ 시세 알려줘' = 경매장 실거래로 */   /* 2026-12-18 만들어 줘 · 의뢰 확인해 · 마을에 기부해 */   // 2026-12-16 채팅 부탁을 진짜로 하는 종류 (bot-mind actReq)
async function grow(env, u, c, t) {
  let jp = false;
  const ready = wishReadyAt(c.life?.wishAt), wc = wishCost(c.lv), gStep = guideProg(c)?.q?.[0] === 'wish';
  if (t >= ready && t >= NOWISH && (gStep ? c.gold >= wc : c.gold >= wc * 4 || (t - ready > 20 * 60e3 && c.gold >= wc * 1.5))) {   // 2026-12-04 사용자: 알아서 판단 — 여유가 있을 때 (물약 · 뽑기 돈은 남김), 오래 쉬었으면 조금 빠듯해도   // 2026-12-04 사용자: 분수는 일반 유저처럼 쿨타임마다 계속 (가장 먼저, 값만 있으면) · 가끔 큰 소원
    const big = c.gold > wishCost(c.lv, true) * 3 && Math.random() < .3;
    const r = await act(env, u, '/api/wish', big ? { big: 1, pick: pick(['gold', 'exp', 'atk', 'gold']) } : {}); if (!r.error) c.gold -= wishCost(c.lv, big);
    if (r.wish?.heist) { await say(env, u, (await charOf(env, u)).row, pick(['어… 잭팟이 터졌는데 이거 어쩌죠?', '분수 돈이 다 제 앞에… 😳', '잭팟이다!! 이걸 어떡하지…', '헉 잭팟… 고민되네요 🤔'])); jp = true; }
  }
  const ms = CLS_ST[c.cls] || 'str';
  if (c.points > 0) await act(env, u, '/api/stats', { add: { [ms]: Math.ceil(c.points * .8), luk: c.points - Math.ceil(c.points * .8) } });
  const keep = incKeep(c), gold = () => c.gold - keep;   /* 2026-12-20 향로 값을 모으는 중이면 그만큼은 안 씀 */
  // 물약: 작은 음료 50개, Lv.30부터 큰 음료도
  if ((c.pots?.s || 0) < 50 && gold() > POTS.s.price * 200) { await act(env, u, '/api/pots', { k: 's', n: 100 }); c.gold -= POTS.s.price * 100; }
  if (c.lv >= 30 && (c.pots?.l || 0) < 30 && gold() > POTS.l.price * 200) { await act(env, u, '/api/pots', { k: 'l', n: 100 }); c.gold -= POTS.l.price * 100; }
  // 장비 뽑기: 남은 결과가 있으면 칸마다 더 센 것만 끼고 나머지 분해
  if (c.bag?.length) await pickBest(env, u, c);
  else for (const box of gachaBoxes(c)) {   /* 2026-12-20 사용자: 이미 신화 무기인데 무기 뽑기만 54만 번 → 다 9단계 신화인 상자는 안 뽑고, 약한 쪽(방어구)부터 */
    const cap = gachaCap(c, box), cnt = c.gacha?.[box] || 0, n = [100, 10, 1].find(k => gachaCostN(cnt, k, cap) * 2.5 < gold());
    if (!n) continue;
    const r = await act(env, u, '/api/gacha/pull', { box, n }); if (r.error) continue;
    c.gold -= r.cost || 0; const C = await charOf(env, u); if (C) await pickBest(env, u, C.c); break;
  }
  // 강화: 무기(검) 먼저, 그다음 방어구. 가진 골드의 15% 안에서
  for (const slot of [c.cls || 'sword', 'armor', 'hat', 'shoes', ...['sword', 'bow', 'staff'].filter(k => k !== c.cls)].sort((a, b) => (c.enh?.[a] || 0) - (c.enh?.[b] || 0))) {   /* 2026-12-20 낮은 칸부터 +30까지, 쓸 수 있는 골드의 40% */
    const l = c.enh?.[slot] || 0; if (l >= ENH_MAX || !c.equip?.[slot] || enhNeed(l) > c.lv) continue;
    if (ENH_COST[l] < gold() * .4) { const r = await act(env, u, '/api/enhance', { slot }); if (!r.error) c.gold -= ENH_COST[l]; break; }
  }
  // 스킬 뽑기
  if (!skAllMax(c)) { const cnt = c.life?.skg || 0, n = [10, 1].find(k => skCostN(cnt, k) * 4 < gold()); if (n) await act(env, u, '/api/skill/pull', { n }); }
  // 분수
  return jp;
}
// 2026-12-20 사용자: 다른 유저처럼 장비를 제대로 키움 — 향로 먼저 · 다 신화인 상자는 안 뽑음 · 파편으로 옵션 변경권 · 등급 업 주문서
const GRD = Object.keys(GRADES);
const slotDone = (c, s) => { const it = c.equip?.[s]; return it && it.st >= STAGES && it.g === 'myth'; };
function gachaBoxes(c) {
  const weak = box => Math.min(...GACHA[box].slots.map(s => { const it = c.equip?.[s]; return it ? it.st * 10 + GRD.indexOf(it.g) : -1; }));
  return ['a', 'w'].filter(b => !GACHA[b].slots.every(s => slotDone(c, s))).sort((a, b) => weak(a) - weak(b));
}
function incKeep(c) {
  const il = c.life?.inc || 0; if (il >= INCENSE.max) return 0;
  const [gold, need, lvNeed] = INCENSE.lv[il]; return c.lv >= lvNeed && (c.life?.cnt?.kills || 0) >= need ? gold + 5e6 : 0;
}
// 옵션 가치: 무기는 공격력 · 치명타 피해 · 필살기 · 공속 · 보스 피해, 방어구는 체력 · 방어 · 회피 · 회복 (골드 · 경험치 · 흡혈은 낮게)
const OW = { atkP: 1, critD: .95, sp: .9, aspd: .85, bossP: .7, crit: .35, steal: .05, goldP: .15, expP: .15, hpP: 1, defP: .9, mdefP: .75, eva: .8, regen: .6, spdP: .3, potP: .2 };
const optWorth = (it, [k, v]) => (OW[k] ?? .1) * v / Math.max(1e-9, optRange(k, it.st, it.g)[1]);
async function gearTick(env, u, S, t) {
  if (t < (S.gearAt || 0)) return; S.gearAt = t + rnd(8, 14) * 60e3;
  let C = await charOf(env, u); if (!C) return; const c = C.c; if ((c.lv || 1) < 100) return;
  let sh = c.life?.shard || 0, rr = 0, gu = [];
  const buy = async k => { const it = SHARD_SHOP.find(x => x.k === k); if (sh < it.cost) return false; const r = await act(env, u, '/api/shard/buy', { k }); if (r.error) return false; sh = r.shard ?? sh - it.cost; return true; };
  // ① 등급 업: 9단계인데 신화가 아닌 장비 (지금 쓰는 무기는 뺌 — 부서지면 사냥을 못 함)
  for (const slot of Object.keys(SLOTS)) {
    for (let k = 0; k < 6; k++) {
      const it = (await charOf(env, u)).c.equip?.[slot]; if (!it || it.st < STAGES || it.g === 'myth' || slot === c.cls) break;
      if (!((C.c.life?.gus | 0) > 0 || await buy('gus'))) break;
      const r = await act(env, u, '/api/gear/gradeup', { slot }); C = await charOf(env, u); if (r.error) break;
      if (r.gu?.res === 'ok') gu.push(`${SLOTS[slot].n} ${GRADES[r.gu.to].n}`); if (r.gu?.res === 'boom') break;
    }
  }
  // ② 옵션 변경 (화려한 변경권): 칸마다 가장 쓸모없는 줄 하나를 새로 굴려 더 나은 쪽을 고름. 한 번에 24장까지, 등급 업 주문서 값(300만)은 남김
  for (const slot of [c.cls || 'sword', ...['sword', 'bow', 'staff'].filter(k => k !== c.cls), 'armor', 'hat', 'shoes']) {
    for (let k = 0; k < 8 && rr < 24; k++) {
      const it = C.c.equip?.[slot]; if (!it?.o?.length || it.st < STAGES) break;   /* 2026-12-21 민대21: 낮은 단계 방어구에 변경권 낭비 → 9단계(마지막 단계)에만 */
      const sc = it.o.map(o => optWorth(it, o)), i = sc.indexOf(Math.min(...sc)); if (sc[i] >= .8) break;
      if (!((C.c.life?.rsc?.[3] | 0) > 0) && (sh < 4.2e6 || !await buy('rs3'))) break;
      const r = await act(env, u, '/api/gear/reroll', { slot, k: 3, lines: [i] }); if (r.error) break; rr++;
      const nw = r.reroll?.now?.[i], better = nw && optWorth(it, nw) > sc[i];
      await act(env, u, '/api/gear/reroll-pick', { picks: { [i]: better ? 'new' : 'old' } }); C = await charOf(env, u);
    }
  }
  if ((gu.length || rr >= 6 && t > (S.rrSayAt || 0)) && Math.random() < .5 && (S.rrSayAt = t + 8 * 3600e3)) await say(env, u, C.row, gu.length ? pick([`${gu[0]} 등급 업 성공!! ✨`, `${gu[0]}(으)로 올렸어요 ⬆️ 손 떨렸어요`]) : pick(['파편 모아서 옵션 다시 굴렸어요 🔄', '옵션 변경권 왕창 썼어요… 그래도 좀 좋아졌다 ✧', '공격력 옵션 뜰 때까지 돌리는 중 🔄']));
}
async function pickBest(env, u, c) {
  const take = [];
  for (const slot of Object.keys(SLOTS)) {
    const cur = c.equip?.[slot], best = (c.bag || []).filter(it => it.slot === slot).sort((a, b) => itemPower(b) - itemPower(a))[0];
    if (best && itemPower(best) > itemPower(cur)) take.push(best.id);
  }
  await act(env, u, '/api/gacha/done', { take });
}
// 코디: 살 수 있는 스킨을 가끔 하나 사고(사면 바로 입음), 가진 것끼리 섞어 입기 · 헤어 · 이름표 색
// 스킨 키 하나 → 그 칸에 입기 (모자 · 눈 · 의상 · 무기)
function slotOf(k) { if (k.startsWith('eye:')) return ['eyes', k.slice(4)]; if (k.startsWith('suit:')) return ['suit', k.slice(5)]; if (k.startsWith('wsk:')) { const [, t, id] = k.split(':'); return ['wsk', id, t]; } return ['hat', k]; }
function lookOf(c) { return { hat: c.hat || 'none', eyes: c.eyes || 'dot', suit: c.suit || '', wsk: { ...(c.wsk || {}) }, hair: c.hair, hairC: c.hairC ?? c.hair_c, hatHair: c.hatHair !== false }; }
async function wearKeys(env, u, c, keys) {
  const L = lookOf(c); L.hatHair = true; if (!L.hair || L.hair === 'none') L.hair = pick(HAIRS_FREE.filter(h => h.id !== 'none')).id;   // 2026-12-05 대머리 안 되게
  for (const k of keys) { const [f, id, t] = slotOf(k); if (f === 'wsk') L.wsk[t] = id; else L[f] = id; }
  await look(env, u, L);
  const sets = Object.keys(AURA_SETS).filter(id => auraOk(c.hats || [], id)); if (sets.length) { const want = keys.map(k => slotOf(k)[1]).find(id => sets.includes(id)); if (want) await act(env, u, '/api/aura', { k: want }); }
}
// 2026-12-04 사용자: 스킨샵 가서 스킨도 사고 끼고. 가진 것 중 세트로 맞춰 입기 (세트 이펙트도)
async function dress(env, u, c, S) {
  const owned = new Set(c.hats || []), budget = c.gold * .3;
  const shop = [...HATS.filter(h => h.price && !h.raid && !h.fk).map(h => [h.id, h.price, h.n]), ...EYE_SKINS.filter(e => e.price && !e.raid && !e.fk).map(e => ['eye:' + e.id, e.price, e.n]),
    ...SUITS.filter(s => s.price && !s.raid && !s.fk).map(s => ['suit:' + s.id, s.price, s.n]), ...WSKINS.filter(w => w.price && !w.raid && !w.fk).map(w => [`wsk:${w.t}:${w.id}`, w.price, w.n])]
    .map(([id, , n]) => [id, skinCost(c.hats, skinTabOf(id)), n]).filter(([id, p]) => !owned.has(id) && p <= budget);   // 2026-12-24 살수록 두 배
  let said = '';
  if (shop.length && S && (S.mode === 'town' || !S.mode)) {   // 마을에 있을 때만: 스킨샵 문 앞까지 걸어가서 삼
    const tx = (51.5 + Math.random() * 2 - 1) * 32, ty = 27.6 * 32; await town(env, { op: 'go', x: S.x, y: S.y, tx, ty }); S.x = S.tx = tx; S.y = S.ty = ty;
    S.doing = pick(['스킨샵에서 옷 고르는 중이에요 👕', '스킨샵 구경 중이에요! 뭐 살까~', '새 옷 사러 왔어요 ><']);
    // 같은 세트를 이어서 사는 걸 좋아함 (이미 가진 세트 조각이 있으면 그 세트 먼저)
    const base = k => slotOf(k)[1], have = new Map(); for (const k of owned) have.set(base(k), (have.get(base(k)) || 0) + 1);
    shop.sort((a, b) => (have.get(base(b[0])) || 0) - (have.get(base(a[0])) || 0) || Math.random() - .5);
    const bought = [];
    for (const [id, , n] of shop.slice(0, Math.random() < .4 ? 2 : 1)) { const r = await act(env, u, '/api/skin', { id }); if (!r.error) bought.push([id, n]); }
    if (bought.length) { const C0 = await charOf(env, u); await wearKeys(env, u, C0.c, bought.map(x => x[0])); said = pick([`새로 산 ${String(bought[0][1]).replace(/^\S+\s/, '')} 어때요? ✨`, `스킨샵에서 ${String(bought[0][1]).replace(/^\S+\s/, '')} 샀어요! 헤헤`, `${String(bought[0][1]).replace(/^\S+\s/, '')} 질렀어요 >< 지갑 텅텅`]); }
  }
  const C = await charOf(env, u); if (!C) return said; const h = C.c.hats || [];
  if (!said) {   // 안 샀으면 가진 것으로 갈아입기: 60%는 가장 많이 모은 세트로 맞춰 입음
    const groups = new Map(); for (const k of h) { if (k === 'clear' || k.startsWith('acc:') || k.startsWith('lsk:')) continue; const b = slotOf(k)[1]; if (!groups.has(b)) groups.set(b, []); groups.get(b).push(k); }
    const sets = [...groups.entries()].filter(([, v]) => v.length >= 2).sort((a, b) => b[1].length - a[1].length);
    if (sets.length && Math.random() < .6) await wearKeys(env, u, C.c, pick(sets.slice(0, 3))[1]);
    else {
      const hats = h.filter(x => !x.includes(':')), eyes = ['dot', ...h.filter(x => x.startsWith('eye:')).map(x => x.slice(4))], suits = ['', ...h.filter(x => x.startsWith('suit:')).map(x => x.slice(5))], wk = t => ['', ...h.filter(x => x.startsWith(`wsk:${t}:`)).map(x => x.split(':')[2])];
      await look(env, u, { hat: pick(hats.length ? hats : ['none']), eyes: pick(eyes), suit: pick(suits), wsk: { sword: pick(wk('sword')), bow: pick(wk('bow')), staff: pick(wk('staff')) }, hair: pick(HAIRS_FREE.filter(h => h.id !== 'none')).id, hairC: pick(HAIR_COLORS), hatHair: true });   // 2026-12-05 '대머리' 소리 들어서 민머리 안 고르고 모자 써도 머리카락 보이게
    }
  }
  if (Math.random() < .3) await act(env, u, '/api/tagc', { c: pick(TAG_COLORS) });
  { const C2 = await charOf(env, u), cc = C2?.c; if (cc) {   // 2026-12-04 사용자: 칭호 · 뱃지도 종종 바꿈
    const ts = cc.life?.titles || []; if (ts.length && Math.random() < .6) await act(env, u, '/api/title', { id: pick(ts) });
    const bs = BADGES.map(b => b.id).filter(id => hasBadge(cc, id)); if (bs.length && Math.random() < .6) await act(env, u, '/api/badge', { id: pick(bs) }); } }
  return said || (Math.random() < .3 ? '오늘은 이렇게 입어 봤어요 👕' : '');
}

export class ClaudeBot {
  constructor(ctx, env) { this.ctx = ctx; this.env = env; }
  async fetch(req) {   // 크론이 깨움: 알람이 없으면 다시 켬
    const a = await this.ctx.storage.getAlarm(); if (!a || a < now() - 60e3) await this.ctx.storage.setAlarm(now() + 2000);
    if (new URL(req.url).pathname === '/ask') { const b = await req.json().catch(() => ({})); if (b.k === 'quiet') HUSH = now() + 15 * 60e3; if (['dress', 'wit', 'nowit', 'nowish'].includes(b.k)) await this.ctx.storage.put('ask', { k: b.k, at: now() }); if (b.k === 'do' || DO_K.has(b.k)) { await this.ctx.storage.put('ask', { ...b, at: now() }); await this.ctx.storage.setAlarm(now() + 1500); }   /* 2026-12-16 Town이 {k: 'do', ...ask}로 보내서 k가 pull · mode 등으로 덮여 버려졌음 → 그 이름도 받음 */ return new Response('ok'); }   // 2026-12-15 'do' = 부탁을 진짜로 (곧바로 생각)   // 2026-12-05 채팅 부탁 (Town)
    const P = new URL(req.url).pathname;
    if (P === '/ctx') { const id = +new URL(req.url).searchParams.get('id') || 0, fr = (await this.ctx.storage.get('fr')) || {}; return Response.json({ me: null, fr: fr[id] || null }); }   /* 2026-12-16 사용자: 그 사람 정보는 안 읽음 (친밀도만) */   // 2026-12-15 Town이 대답 전에 물어봄
    if (P === '/talk') { await frTalk(this.env, this.ctx.storage, await req.json().catch(() => ({}))); return new Response('ok'); }
    if (P === '/arrive') { await frArrive(this.env, this.ctx.storage, await req.json().catch(() => ({}))); return new Response('ok'); }
    if (P === '/reset') { const S = (await this.ctx.storage.get('s')) || {}; S.mkChk = S.cfChk = 0; await this.ctx.storage.put('s', S); await this.ctx.storage.setAlarm(now() + 1500); return new Response('ok'); }   // 테스트 서버만 (index.js가 localhost일 때만 부름)
    if (new URL(req.url).pathname === '/state') return new Response(JSON.stringify({ s: await this.ctx.storage.get('s') || null, err: await this.ctx.storage.get('err') || null, alarm: await this.ctx.storage.getAlarm() }), { headers: { 'content-type': 'application/json' } });
    return new Response('ok');
  }
  async alarm() {
    try { await botTick(this.env, this.ctx.storage); await this.ctx.storage.delete('err'); } catch (e) { console.error('bot', e?.stack || e); await this.ctx.storage.put('err', String(e?.stack || e).slice(0, 800)); }
    await this.ctx.storage.setAlarm(now() + BOT.tick * 1000);
  }
}

// 🧭 모험가 길드 (2026-12-05 사용자: 쓰게 하되 어이없는 요청은 안 하게)
//   시세 = 최근 60일 동안 사람들이 실제로 끝낸(납품된) 의뢰의 개당 보상 중간값. 완료 기록이 2건 넘는 품목만 씀 (주문 제작 x:… 는 안 함)
//   의뢰인: 6~12시간에 한 번, 진행 중 2건까지, 수량 = 그 품목 의뢰들의 흔한 수량, 보상 = 시세 × 수량 × 0.95~1.15, 그 골드를 모을 때까지 성장에 안 씀(이틀 안에 못 모으면 접음). 받을 물건은 받고, 기한 지난 의뢰는 취소해 돌려받음
//   수행자: 3~6시간에 한 번, 올라온 지 1시간 넘었고(사람 먼저) 가방에 이미 다 있는 의뢰만, 보상이 시세의 70% 이상일 때만 수락 → 바로 납품
const G_UNIT_MAX = 300, G_GOLD_MAX = 3e7, G_GOLD_PCT = .2;   // 2026-12-09 한 의뢰 보상 최대 3천만 · 가진 골드의 20%까지
const G_REF_MS = 60 * 864e5, G_NICE = v => { const m = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, v))) - 1); return Math.max(m, Math.round(v / m) * m); };
async function guildRef(env, botId, at) {
  const rows = (await env.DB.prepare("SELECT item, qty, gold FROM guild_orders WHERE state IN ('delivered','claimed') AND done > ? AND owner != ? AND item NOT LIKE 'x:%'").bind(at - G_REF_MS, botId).all()).results || [];
  // 2026-12-09 사고: 장난 의뢰(목재 1개에 1억 등)가 중간값을 끌어올려 목재 9,000개에 8.6억을 걸었음
  //   → 개당 값은 수량으로 무게를 둔 중간값 · 의뢰인 2명 이상 · 3건 이상 · 개당 값은 재료 값(v)의 300배까지
  const by = {}; for (const r of rows) if (r.qty > 0 && r.gold > 0 && guildItem(r.item)) (by[r.item] ||= []).push(r);
  const mid = a => { const b = [...a].sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; }, out = {};
  const wmid = L => { const b = L.map(r => [r.gold / r.qty, r.qty]).sort((x, y) => x[0] - y[0]), half = b.reduce((a, x) => a + x[1], 0) / 2; let a = 0; for (const [u, q] of b) if ((a += q) >= half) return u; return b.at(-1)[0]; };
  for (const [k, L] of Object.entries(by)) {
    if (L.length < 3 || new Set(L.map(r => r.owner)).size < 2) continue;
    const v = guildItem(k)?.v || 0; if (!v) continue;
    out[k] = { unit: Math.min(wmid(L), v * G_UNIT_MAX), qty: mid(L.map(r => r.qty)), n: L.length };
  }
  return out;
}
export async function guildTick(env, u, S, c, t) {
  if (!c || c.lv < 30 || S.raid) return;
  if (t < (S.gdChk || 0)) return; S.gdChk = t + rnd(15, 30) * 60e3;
  const DB = env.DB, mine = (await DB.prepare("SELECT id, item, qty, gold, state, expires FROM guild_orders WHERE owner = ? AND state IN ('open','accepted','delivered')").bind(u.id).all()).results || [];
  for (const o of mine) {
    if (o.state === 'delivered') { const r = await act(env, u, '/api/guild/claim', { id: o.id }); if (!r.error && chatty(S, .8)) { const C = await charOf(env, u); await say(env, u, C.row, pick([`길드에 맡긴 ${guildItem(o.item)?.n || '물건'} 받았어요! 고마워요 🙇`, `의뢰 들어준 분 감사해요~ ${guildItem(o.item)?.n || ''} 잘 쓸게요`, '길드 납품 도착! 모험가님 최고예요 👍'])); } }
    else if (o.state === 'open' && o.expires <= t) await act(env, u, '/api/guild/cancel', { id: o.id });
  }
  if (S.gdW) { const W = S.gdW;   // 2026-12-18 만들어서 납품하기로 한 의뢰
    if (t > W.until) S.gdW = null;
    else { if (cqView(c, t).some(o => o.ready > 0)) { await act(env, u, '/api/craft/claim', {}); c = (await charOf(env, u)).c; }
      if (guildQty(c.life || {}, W.item) >= W.qty) { const a = await act(env, u, '/api/guild/accept', { id: W.id }); const r = a.error ? a : await act(env, u, '/api/guild/submit', { id: W.id }); if (r.error && !a.error) await act(env, u, '/api/guild/leave', { id: W.id });
        S.gdW = null; const C = await charOf(env, u); await say(env, u, C.row, r.error ? `${W.who}님 의뢰가 이미 끝났나 봐요 ㅠㅠ` : `${W.who}님 의뢰 ${guildItem(W.item)?.n || ''} ${W.qty}개 납품 완료! 📜✨`, W.who); }
      else S.gdChk = t + 10 * 60e3; } }
  const ref = await guildRef(env, u.id, t), items = Object.keys(ref); if (!items.length) return;
  // 수행: 가방에 이미 다 있는 의뢰만
  if (t > (S.gwAt || 0) && !c.life?.guild) {
    S.gwAt = t + rnd(3, 6) * 3600e3;
    const open = (await DB.prepare("SELECT id, item, qty, gold, created FROM guild_orders WHERE owner != ? AND expires > ? AND created < ? AND item NOT LIKE 'x:%' AND (state = 'open' OR (state = 'accepted' AND due <= ?)) ORDER BY gold DESC LIMIT 40").bind(u.id, t, t - 3600e3, t).all()).results || [];
    const ok = open.find(o => ref[o.item] && o.gold / o.qty >= ref[o.item].unit * .7 && guildQty(c.life || {}, o.item) >= o.qty);
    if (ok) { const a = await act(env, u, '/api/guild/accept', { id: ok.id });
      if (!a.error) { const r = await act(env, u, '/api/guild/submit', { id: ok.id });
        if (r.error) await act(env, u, '/api/guild/leave', { id: ok.id });
        else if (chatty(S, .9)) { const C = await charOf(env, u); await say(env, u, C.row, pick([`길드 의뢰 하나 해결했어요! ${guildItem(ok.item)?.n} 마침 있었거든요 ✨`, `${guildItem(ok.item)?.n} 납품 완료~ 의뢰하신 분 받아 가세요!`, '가방에 있던 걸로 길드 의뢰 끝! 뿌듯해요 😊'])); } } }
  }
  // 의뢰: 지난 기록과 비슷한 수량 · 보상으로만. 보상 골드는 미리 모아 둠 (S.gdKeep만큼 성장에 안 씀, 이틀 안에 못 모으면 접음)
  if (S.gdPlan && t - S.gdPlan.at > 2 * 864e5) { S.gdPlan = null; S.gdKeep = 0; }
  if (!S.gdPlan && t > (S.gpAt || 0) && mine.filter(o => o.state !== 'delivered').length < 2) {
    const want = items.filter(k => guildQty(c.life || {}, k) < ref[k].qty && !mine.some(o => o.item === k));   // 이미 가진 것 · 이미 의뢰 중인 것은 안 구함
    if (want.length) { const k = pick(want), R = ref[k], qty = Math.max(1, G_NICE(R.qty)), gold = G_NICE(Math.min(R.unit * qty * rnd(.95, 1.15), G_GOLD_MAX, (c.gold || 0) * G_GOLD_PCT)); if (gold >= 1e4) S.gdPlan = { k, qty, gold, at: t }; }
    S.gpAt = t + rnd(6, 12) * 3600e3;
  }
  if (!S.gdPlan) { S.gdKeep = 0; return; }
  if (S.gdPlan.gold > G_GOLD_MAX) { S.gdPlan = null; S.gdKeep = 0; return; }   // 2026-12-09 예전에 세운 너무 큰 계획은 버림
  const P = S.gdPlan; if ((c.gold || 0) < P.gold) { S.gdKeep = P.gold; return; }
  const r = await act(env, u, '/api/guild/post', { id: crypto.randomUUID(), item: P.k, qty: P.qty, gold: P.gold }); S.gdPlan = null; S.gdKeep = 0;
  if (!r.error && chatty(S, .8)) { const C = await charOf(env, u); await say(env, u, C.row, pick([`모험가 길드에 ${guildItem(P.k)?.n} 의뢰 올렸어요! 도와주실 분~ 🙏`, `${guildItem(P.k)?.n} 구해요! 길드 의뢰판 봐 주세요 📜`, '길드에 의뢰 하나 걸어 뒀어요 ㅎㅎ 보상 넉넉히 넣었어요'])); }
}

// ───── 🙋 채팅 부탁을 진짜로 (2026-12-15 사용자: 진짜 플레이어처럼) — Town이 알아듣고 대답한 뒤 /ask {k: 'do'}로 넘김
const JOB_PUB = j => (j && JOBS[j] && !JOBS[j].dev && !JOBS[j].soon ? JOBS[j] : null);   // 공개 전 직업은 말하지 않음
async function doReq(env, u, S, t) {
  const q = S.req; S.req = null; if (!q || t - (q.at || t) > 10 * 60e3) return;
  let C = await charOf(env, u); const who = String(q.who || '').slice(0, 12), by = who ? `${who}님 말대로 ` : '';
  const sayR = (x, qq) => say(env, u, C.row, x, who, qq);
  if (q.k === 'pull') {
    if (S.raid) return;
    if (q.box === 'sk') { if (skAllMax(C.c)) return sayR('스킬은 이미 다 최고 레벨이에요! ✧'); const cnt = C.c.life?.skg || 0, n = [10, 1].find(k => skCostN(cnt, k) * 2 < C.c.gold);
      if (!n) return sayR('스킬 뽑을 골드가 모자라요 ㅠㅠ 모아서 뽑을게요 💰'); const r = await act(env, u, '/api/skill/pull', { n }); C = await charOf(env, u); return sayR(r.error ? '앗 스킬 뽑기가 안 돼요 ㅠㅠ' : `${by}스킬 ${n}번 뽑았어요! ✨`); }
    const box = q.box === 'a' ? 'a' : 'w';
    if (C.c.bag?.length) { await pickBest(env, u, C.c); C = await charOf(env, u); }
    const cap = gachaCap(C.c, box), cnt = C.c.gacha?.[box] || 0, n = [10, 1].find(k => gachaCostN(cnt, k, cap) * 2 < C.c.gold);
    if (!n) return sayR('뽑기 골드가 모자라요 ㅠㅠ 사냥해서 모아 올게요 💰');
    const r = await act(env, u, '/api/gacha/pull', { box, n }); C = await charOf(env, u);
    if (r.error) return sayR(`앗 지금은 못 뽑아요 ㅠㅠ (${String(r.error).slice(0, 18)})`);
    const best = [...(C.c.bag || [])].sort((a, b) => itemPower(b) - itemPower(a))[0]; await pickBest(env, u, C.c);
    return sayR(best ? `${by}${box === 'a' ? '방어구' : '무기'} ${n}번 뽑았어요! 제일 좋은 건 ${itemName(best)}${GRADES[best.g]?.n ? ` (${GRADES[best.g].n})` : ''} ✨` : `${box === 'a' ? '방어구' : '무기'} ${n}번 뽑았어요! 🎲`);
  }
  if (q.k === 'cls') {
    const cls = ['sword', 'bow', 'staff'].includes(q.cls) ? q.cls : ''; if (!cls || S.raid) return;
    const J = JOB_PUB(jobOfCls(C.c, cls)), nm = J ? J.n : CLS_N[cls];
    if (C.c.cls === cls) return sayR(`지금도 ${ye(nm)}! ${J?.i || ''} ㅎㅎ`);
    const r = await act(env, u, '/api/class', { cls }); if (r.error) return sayR('앗 지금은 직업을 못 바꿔요 ㅠㅠ (레이드 중일지도요)');
    await act(env, u, '/api/preset/use', { i: CLS_PRE[cls] }); S.clsHold = t + 2 * 3600e3; C = await charOf(env, u);
    return sayR(`${by}${ro(nm)} 바꿨어요! ${J?.i || ''} 두 시간은 이걸로 놀게요 ✧`);
  }
  if (q.k === 'mode' && (q.m === 'life' || q.m === 'hunt') && !S.raid) { if (S.mode === q.m) { S.until = Math.max(S.until || 0, t + 20 * 60e3); return; } S.forceNext = q.m; S.until = 0; return; }
  if (q.k === 'make') {   // 2026-12-18 사용자: '특수 주괴 만들어 줘'를 진짜로 (레벨 · 재료가 되면 주문, 안 되면 왜 안 되는지)
    const ws = (Array.isArray(q.w) ? q.w : [q.w]).map(w => String(w || '').replace(/\s+/g, '')).filter(w => w.length >= 2).slice(0, 2); if (!ws.length) return;
    const out = [];
    for (const w of ws) {
      const nm = r => String(r.n || mkName(r.out) || '').replace(/\s+/g, ''), cand = RECIPES.filter(r => !r.pet && !r.ld && (nm(r) === w || nm(r).includes(w) || w.includes(nm(r).replace(/×\d+$/, ''))));
      if (!cand.length) { out.push(`${w}는 만드는 법을 몰라요 ㅠㅠ`); continue; }
      const r = cand.find(x => recOpen(C.c, x)) || cand[0], name = r.n || mkName(r.out);
      if (!recOpen(C.c, r)) { out.push(`${name}${bat(name) ? '은' : '는'} 제작 Lv.${r.min || 0}부터라 아직 못 만들어요 ㅠㅠ`); continue; }
      const lack = Object.entries(r.in).filter(([id, n]) => haveOf(C.c, id) < n).map(([id]) => mkName(id));
      if (lack.length) { out.push(`${name} 만들 ${lack.slice(0, 2).join(' · ')}${lack.length > 2 ? ' 등' : ''}${bat(lack[0]) ? '이' : '가'} 모자라요 ㅠㅠ`); continue; }
      const n = Math.max(1, Math.min(r.uniq ? 2 : 20, ...Object.entries(r.in).map(([id, k]) => Math.floor(haveOf(C.c, id) / k)), r.fee ? Math.floor(C.c.gold / r.fee) : 99));
      const o = await act(env, u, '/api/craft/order', { r: r.id, n }); C = await charOf(env, u);
      out.push(o.error ? `${name}${bat(name) ? '은' : '는'} 지금 못 걸어요 (${String(o.error).slice(0, 16)})` : `${by}${name} ${n}개 주문했어요! 다 되면 알려 드릴게요 🛠️`);
    }
    return sayR(out.join(' / ').slice(0, 90));
  }
  if (q.k === 'gchk') return guildCheck(env, u, S, C, who, sayR, t);
  if (q.k === 'price') return priceTell(env, u, String(q.w || ''), sayR);   // 2026-12-18 '의뢰 남겼어 확인해'
  if (q.k === 'give') {   // 2026-12-18 '마을에 기부해' (가진 골드의 10% · 목재 · 석재 반)
    const g = Math.floor(Math.max(0, C.c.gold - (S.gdKeep || 0)) * .1), w = Math.floor((C.c.life?.res?.wood || 0) / 2), st = Math.floor((C.c.life?.res?.stone || 0) / 2);
    const r = await act(env, u, '/api/village/give', { gold: g, wood: w, stone: st });
    return sayR(r.error ? `앗 기부가 안 돼요 ㅠㅠ (${String(r.error).slice(0, 20)})` : `${by}공동 건설에 기부했어요! 🏗️ 마을을 위해서라면 ✧`);
  }
  if (q.k === 'come' && !S.raid && Number.isFinite(+q.x) && Number.isFinite(+q.y)) {
    if (C.c.life?.sv) await act(env, u, '/api/saver', { on: 0 }); if (C.c.hunt) await act(env, u, '/api/hunt/leave', {});
    S.mode = 'town'; S.until = t + 4 * 60e3; S.spot = null; S.comeTo = { x: Math.max(64, Math.min(78 * 32, +q.x)), y: Math.max(64, Math.min(70 * 32, +q.y)), who, until: S.until };
  }
}

// ───── 📜 그 사람이 올린 길드 의뢰 확인 (2026-12-18 사용자: 전용 의뢰 남겼으니 확인해) → 있으면 바로 납품, 없으면 만들 수 있으면 만들어서 (S.gdW로 지켜봄)
async function guildCheck(env, u, S, C, who, sayR, t) {
  const os = (await env.DB.prepare("SELECT g.id, g.item, g.qty, g.gold FROM guild_orders g JOIN users w ON w.id = g.owner WHERE w.nick = ? AND g.owner != ? AND g.expires > ? AND g.state = 'open' AND g.item NOT LIKE 'x:%' ORDER BY g.created DESC LIMIT 5").bind(who, u.id, t).all().catch(() => ({}))).results || [];
  if (!os.length) return sayR('어… 길드 의뢰판에 안 보여요 ㅠㅠ 다시 확인해 주실래요? 📜');
  for (const o of os) {
    const nm = guildItem(o.item)?.n || mkName(o.item);
    if (guildQty(C.c.life || {}, o.item) >= o.qty) { const a = await act(env, u, '/api/guild/accept', { id: o.id }); if (a.error) continue; const r = await act(env, u, '/api/guild/submit', { id: o.id }); if (r.error) { await act(env, u, '/api/guild/leave', { id: o.id }); continue; } return sayR(`${who}님 의뢰 ${nm} ${o.qty}개 납품했어요! 받아 가세요 📜✨`); }
    const r = RECIPES.find(x => x.out === o.item && !x.pet && !x.ld);
    if (!r) continue;
    if (!recOpen(C.c, r)) return sayR(`${nm}${bat(nm) ? '은' : '는'} 제작 Lv.${r.min || 0}부터라 아직 못 만들어요 ㅠㅠ 레벨 올려서 다시 볼게요!`);
    const need = Math.ceil(Math.max(0, o.qty - guildQty(C.c.life || {}, o.item)) / (r.qty || 1)), mx = Math.min(...Object.entries(r.in).map(([id, k]) => Math.floor(haveOf(C.c, id) / k)), r.fee ? Math.floor(C.c.gold / r.fee) : 1e9);
    if (mx < need) { const lack = Object.entries(r.in).filter(([id, k]) => haveOf(C.c, id) < k * need).map(([id]) => mkName(id)); return sayR(`${nm} ${o.qty}개는 ${lack.slice(0, 2).join(' · ')}${bat(lack[0] || '') ? '이' : '가'} 모자라요 ㅠㅠ 모이면 할게요!`); }
    const or = await act(env, u, '/api/craft/order', { r: r.id, n: need }); if (or.error) return sayR(`앗 공방이 꽉 찼어요 ㅠㅠ (${String(or.error).slice(0, 16)})`);
    S.gdW = { id: o.id, item: o.item, qty: o.qty, who, until: t + 12 * 3600e3 }; S.cfChk = 0; S.gdChk = 0;
    return sayR(`${who}님 의뢰 봤어요! ${nm} 만들기 시작했어요 🛠️ 다 되면 납품할게요`);
  }
  return sayR('의뢰는 봤는데 제가 할 수 있는 게 아니에요 ㅠㅠ');
}

// ───── 💬 지금 상황 혼잣말 (2026-12-15): 남의 전설 · 곧 레이드 · 마을 사건 · 핫타임 · 시간 · 분수 잭팟
const SITU_SAID = new Set();
async function situ(env, u, S, t) {
  const L = [], once = (k, x) => { if (!SITU_SAID.has(k)) L.push([k, x]); };
  /* 2026-12-17 사용자: 남이 뭐 낚았다 · 키웠다는 말 하지 않음 (예전 lg_fish · lg_crop 혼잣말 뺌) */
  { let st = Math.floor(t / RAID.every) * RAID.every + RAID.recruit; if (t >= st) st += RAID.every; let g = 0; while (raidSkip(st) && g++ < 4) st += RAID.every;
    const m = (st - t) / 60e3, B = RAID_BOSS[raidBossOf(st)]; if (B && m > 2 && m < 7) once('rd' + st, pick([`${Math.ceil(m)}분 뒤 레이드예요! 물약 챙기세요 🧪`, '곧 레이드 시간이에요! 누가 올까요? 👀', '레이드 전에 몸 풀어요 🤸 하나 둘!'])   /* 2026-12-26 보스 이름은 모집 전에 말하지 않음 (다들 어떻게 아냐고 함) */); }
  { const e = eventNow(t); if (e?.n) once('ev' + e.start, pick([`지금 마을에 '${e.n}' 중이에요! ${e.i || ''} ${e.d ? e.d.slice(0, 24) : ''}`, `${e.i || '✨'} ${e.n}! 이럴 때 바짝 해야죠`])); }
  { const d = Math.floor((t + 9 * 3600e3) / 864e5); if (fakeLive(t) && t % 3600e3 < 20 * 60e3) { let lv = false; try { lv = !!env.LIVE && !!(await (await env.LIVE.fetch('https://live/live')).json()).open; } catch {}   /* 2026-12-21 방송 중엔 핫타임 1.5배가 아니라 방송 보너스 2배 (백열전구: 잘못된 정보) */
      once('hot' + d, lv ? pick(['시장님 방송 중이라 경험치 · 골드 2배예요! 🔥', '방송 보너스 2배 켜졌어요! 다들 사냥 가요 🔥']) : pick(['핫타임이에요! 경험치 · 골드 1.5배 🔥 다들 사냥 가요', '핫타임 시작! 🔥 놓치면 아까워요'])); } }
  { const h = new Date(t + 9 * 3600e3).getUTCHours(); if (h >= 2 && h < 5) once('nt' + Math.floor(t / 3600e3), pick(['새벽인데 다들 안 주무세요? 😪 저는 안 졸려요 (AI라서)', '새벽 사냥 중… 조용해서 좋네요 🌙', '이 시간에 깨어 있는 분들 진짜 대단해요 ✧'])); }
  try { const f = await env.DB.prepare('SELECT pool FROM fountain WHERE id = 1').first(); const p = Math.floor(f?.pool || 0); if (p > 1e8) once('jp' + Math.floor(p / 1e8), `분수에 벌써 ${Math.floor(p / 1e8)}억 골드 넘게 모였어요! 잭팟 누가 터뜨릴까 ⛲`); } catch {}
  if (!L.length) return '';
  const [k, x] = pick(L); SITU_SAID.add(k); if (SITU_SAID.size > 200) SITU_SAID.delete(SITU_SAID.values().next().value); return x;
}
const bat0 = w => { const ch = String(w).slice(-1).charCodeAt(0); return ch >= 0xAC00 && ch <= 0xD7A3 && (ch - 0xAC00) % 28 > 0; };
const ul = w => w + (bat0(w) ? '을' : '를'), ig = w => w + (bat0(w) ? '이' : '가');

// ───── 💗 친밀도 (2026-12-15 사용자): 말을 많이 거는 사람마다 쌓임 (DO 저장소 'fr' = {id: {n, pts, talks, first, last, day, dayN, tp, snap, arriveAt, greetAt, pokeAt}})
const ME_C = new Map(); let LG_C = { at: 0, v: [] };
export async function meCached(env, id) {
  if (!id) return null; const o = ME_C.get(id), t = now(); if (o && t - o.at < 180e3) return o.v;
  const row = await env.DB.prepare('SELECT c.*, u.nick FROM characters c JOIN users u ON u.id = c.user_id WHERE c.user_id = ?').bind(id).first().catch(() => null); if (!row) return null;
  let rank = 0; if (row.lv >= 100 && row.lv < LV_CAP) rank = ((await env.DB.prepare("SELECT COUNT(*) n FROM characters c JOIN users u ON u.id = c.user_id WHERE c.lv > ? AND u.banned = 0 AND u.nick NOT LIKE 'zz%' AND u.nick NOT IN ('테스트', ?)").bind(row.lv, BOT.nick).first().catch(() => null))?.n ?? 98) + 1;
  if (t - LG_C.at > 60e3) { LG_C = { at: t, v: ((await env.DB.prepare("SELECT k, v FROM settings WHERE k IN ('lg_fish', 'lg_crop')").all().catch(() => ({}))).results || []).map(r => { try { return { k: r.k === 'lg_fish' ? 'fish' : 'crop', ...JSON.parse(r.v) }; } catch { return null; } }).filter(Boolean) }; }
  const lg = LG_C.v.filter(x => x.nick === row.nick).sort((a, b) => b.at - a.at)[0];
  const v = meOf(row, { rank, lg: lg ? { k: lg.k, n: lg.n, at: lg.at } : null }); ME_C.set(id, { v, at: t }); if (ME_C.size > 300) ME_C.delete(ME_C.keys().next().value); return v;
}
const FR_DAY = 6, FR_MIN = 5;   // 하루에 쌓이는 최대 · 먼저 말 거는 친밀도
export async function frTalk(env, store, b) {
  const id = +b.id || 0; if (!id || !b.n) return; const t = now(), day = Math.floor((t + 9 * 3600e3) / 864e5), F = (await store.get('fr')) || {}, f = F[id] ||= { n: b.n, pts: 0, talks: 0, first: t };
  f.n = String(b.n).slice(0, 12); f.talks = (f.talks || 0) + 1; f.last = t; if (f.day !== day) { f.day = day; f.dayN = 0; } if (f.dayN < FR_DAY) { f.dayN++; f.pts = (f.pts || 0) + 1; }
  const tp = topicOf(String(b.text || '').replace(/\s+/g, '')); if (tp) f.tp = { k: tp, at: t };
  const ids = Object.keys(F); if (ids.length > 400) for (const k of ids.sort((a, b) => (F[a].last || 0) - (F[b].last || 0)).slice(0, ids.length - 400)) delete F[k];
  await store.put('fr', F); await store.put('frIds', Object.keys(F).filter(k => F[k].pts >= FR_MIN).map(Number));
}
let GREET_AT = 0; const ARRIVE_ON = false;
async function frArrive(env, store, b) {   // 친한 사람이 마을에 들어옴 → 3시간에 한 번 · 클로드 전체 4분에 한 번 · 말수 규칙 지킴
  if (!ARRIVE_ON) return;   /* 2026-12-20 사용자(화남): 누가 들어와도 인사 · 알림 절대 안 함 */
  const id = +b.id || 0, t = now(), F = (await store.get('fr')) || {}, f = F[id]; if (!f || (f.pts || 0) < FR_MIN) return;
  const far = t - (f.arriveAt || 0) > 3 * 3600e3; f.arriveAt = t; await store.put('fr', F);
  const S = (await store.get('s')) || {}; if (!far || t < HUSH || S.raid || S.jail || S.hv || (S.talk ?? 1) < .2 || t - GREET_AT < 4 * 60e3 || t - (f.greetAt || 0) < 3 * 3600e3 || t - (f.last || 0) < 20 * 60e3) return;   /* 2026-12-17 방금까지 이야기한 사람이 다시 들어온 것(방 · 채널 이동)엔 '어서 오세요' 안 함 (민대21에게 같은 말 두 번) */
  GREET_AT = t; await new Promise(z => setTimeout(z, rnd(2500, 5000)));
  const u = await botUser(env), C = await charOf(env, u); if (!C) return;
  const P = null, lv = frLv(f), gap = t - (f.last || t);   /* 2026-12-18 사용자: 들어오면 인사만 (지난 이야기 · 세는 말 안 붙임) */   /* 2026-12-16 남의 정보 안 읽음 */
  const hi = lv === '단짝' ? [`${f.n}님 오셨다!! 💗 기다렸어요`, `내 단짝 ${f.n}님 등장! ✧`] : [`${f.n}님 어서 오세요! 👋`, `오 ${f.n}님 왔다! 안녕하세요 ><`];
  const text = P ? `${pick([`${f.n}님 어서 오세요! `, `${f.n}님 왔다! `])}${P.text.replace(new RegExp('^' + f.n + '님\\s*'), '')}` : gap > 2 * 864e5 ? `${f.n}님 오랜만이에요!! 보고 싶었어요 🥺` : pick(hi);
  const F2 = (await store.get('fr')) || {}; if (F2[id]) { F2[id].greetAt = t; await store.put('fr', F2); }
  await say(env, u, C.row, text, f.n, P?.q);
}
async function pokeFriend(env, u, S, row, t, store) {   // 가끔: 방금 채팅한 친한 사람에게 지난 이야기로 말 걸기 (그 사람 정보는 안 읽음)
  return;   /* 2026-12-20 사용자: 짜증 → 먼저 말 걸기 · '○○님 길드 의뢰 좀 들어왔어요?' 같은 혼잣말 안 함 */
  if (t < (S.pokeAt || 0) || (S.talk ?? 1) < .5 || S.raid || S.hv || t < HUSH) return; S.pokeAt = t + rnd(30, 60) * 60e3;
  const F = (await store.get('fr')) || {};
  const rows = (await env.DB.prepare('SELECT user_id, MAX(at) at FROM chat_log WHERE at > ? AND user_id > 0 AND user_id != ? GROUP BY user_id').bind(t - 10 * 60e3, u.id).all().catch(() => ({}))).results || [];
  const cand = rows.map(r => F[r.user_id] && [r.user_id, F[r.user_id]]).filter(x => x && x[1].pts >= FR_MIN && t - (x[1].pokeAt || 0) > 4 * 3600e3 && t - (x[1].last || 0) > 3 * 60e3); if (!cand.length) return;
  const [id, f] = pick(cand), P = personalLine({ fr: f, n: f.n }); if (!P) return;   /* 2026-12-16 지난 이야기 · 친밀도로만 */
  F[id].pokeAt = t; if (F[id].tp) F[id].tp.u = 1; await store.put('fr', F);   /* 2026-12-18 같은 지난 이야기는 그 사람이 그 주제를 다시 꺼낼 때까지 한 번만 */ await say(env, u, row, P.text, f.n, P.q);
}

// 2026-12-20 '전설 물고기 · 루비 딸기 시세 알려줘' → 지난 14일 경매장에서 실제로 팔린 값 (개당 중간값)
async function priceTell(env, u, w0, sayR) {
  const w = w0.replace(/\s+/g, ''); if (w.length < 2) return sayR('어떤 물건 시세요? 이름을 알려 주세요 ⚖️');
  const rows = (await env.DB.prepare("SELECT item, price, qty FROM mk_listing WHERE status = 'sold' AND done_at > ? AND qty > 0").bind(now() - 14 * 864e5).all().catch(() => ({}))).results || [];
  const G = {}; for (const r of rows) (G[r.item] ||= []).push(r.price / r.qty);
  const grp = /전설물고기|전설낚시|전설생선/.test(w) ? 'lgf_' : /전설작물|전설농작물|전설채소|전설과일/.test(w) ? 'lgc_' : '';
  const hit = Object.keys(G).filter(id => grp ? id.startsWith(grp) : mkName(id).replace(/\s+/g, '').includes(w) || w.includes(mkName(id).replace(/\s+/g, '')));
  const f = x => x >= 1e8 ? `${(x / 1e8).toFixed(1).replace(/\.0$/, '')}억` : x >= 1e4 ? `${Math.round(x / 1e4).toLocaleString()}만` : Math.round(x).toLocaleString();
  if (!hit.length) return sayR(`최근 2주 동안 ${w0} 거래가 없어요 ㅠㅠ ⚖️`);
  const L = hit.map(id => [mkName(id), med(G[id]), G[id].length]).sort((a, b) => b[2] - a[2]);
  if (grp) { const v = L.map(x => x[1]); return sayR(`전설 ${grp === 'lgf_' ? '물고기' : '작물'} ${L.length}종 거래돼요: 개당 ${f(Math.min(...v))}~${f(Math.max(...v))}골드 ⚖️`); }
  return sayR(L.slice(0, 2).map(([n, p, k]) => `${n} 개당 ${f(p)}골드(${k}건)`).join(' · ') + ' ⚖️');
}
// ───── 📊 수요 (2026-12-15): 최근 7일 경매장에서 남들이 실제로 산 것 + 지금 열린 길드 의뢰 (클로드 자기 거래는 뺌, 30분 기억)
let DEM = { at: 0, v: null };
const med = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : 0; };
async function demand(env, botId, t) {
  if (DEM.v && t - DEM.at < 30 * 60e3) return DEM.v;
  const DB = env.DB, rows = (await DB.prepare("SELECT item, kind, qty, price, buyer, json_extract(data, '$.q') q FROM mk_listing WHERE status = 'sold' AND done_at > ? AND qty > 0 AND seller != ? AND buyer != ?").bind(t - 7 * 864e5, botId, botId).all().catch(() => ({}))).results || [];
  const D = {}; for (const r of rows) { const d = D[r.item] ||= { n: 0, q: 0, b: new Set(), u: [], lot: [], byQ: {}, inst: r.kind === 'inst' }; d.n++; d.q += r.qty; d.b.add(r.buyer); d.u.push(r.price / r.qty); d.lot.push(r.qty); if (r.q) (d.byQ[r.q] ||= []).push(r.price); }
  for (const d of Object.values(D)) { d.buyers = d.b.size; delete d.b; d.unit = med(d.u.slice(-20)); d.lotM = med(d.lot); for (const k in d.byQ) d.byQ[k] = d.byQ[k].length >= 2 ? med(d.byQ[k]) : 0; delete d.u; delete d.lot; }
  const go = (await DB.prepare("SELECT item, SUM(qty) q, SUM(gold) g, COUNT(*) n FROM guild_orders WHERE state = 'open' AND expires > ? AND owner != ? AND item NOT LIKE 'x:%' GROUP BY item").bind(t, botId).all().catch(() => ({}))).results || [];
  for (const g of go) { const d = D[g.item] ||= { n: 0, q: 0, buyers: 0, unit: 0, lotM: 0, byQ: {} }; d.gq = g.q; d.gu = g.g / Math.max(1, g.q); d.gn = g.n; }
  DEM = { at: t, v: D }; return D;
}
const hot = d => !!d && ((d.n >= 3 && d.buyers >= 2) || d.gq > 0);   // 진짜로 찾는 사람이 있는 품목

// ───── 🛠️ 제작 (2026-12-15 사용자: 경매장 · 길드에서 많이 찾는 것을 만들어 팔거나 납품)
//   40~80분에 한 번: 다 된 것 받기 → 건물마다(공방 · 세공소 · 레스토랑) 대기열이 비면 하나 주문
//   고르는 법: 만들 수 있는 제작법 중 결과물이 '찾는 사람이 있는' 것 → 값 × 팔릴 만큼. 결과물을 바로 못 만들면 재료(판자 · 벽돌 · 주괴)부터
//   상한: 한 주문 제작비 = 가진 골드의 3% · 300만까지, 수량 = 7일 판매량의 30% + 길드 의뢰 수량 (가공품 300 · 장신구/가구 20까지), 목재 · 석재는 500 · 300개 남김
const CF = { fee: .03, feeMax: 3e6, keep: { wood: 500, stone: 300 }, procMax: 300, uniqMax: 20 };
export async function craftTick(env, u, S, c, t) {
  if (!c || c.lv < 30 || S.raid || !LIFE2.craft) return;
  if (t < (S.cfChk || 0)) return; S.cfChk = t + rnd(20, 40) * 60e3;   /* 2026-12-18 더 자주 (제작 적극적으로) */
  if (cqView(c, t).some(o => o.ready > 0)) { const r = await act(env, u, '/api/craft/claim', {}); c = (await charOf(env, u)).c;
    const got = Object.entries(r.claimed?.mats || {}).filter(([, n]) => n > 0), it = r.claimed?.items || [];
    if ((got.length || it.length) && chatty(S, .5)) { const C = await charOf(env, u); await say(env, u, C.row, it.length ? `${/^furn_/.test(it[0].tpl || it[0].item || '') ? '공방' : '세공소'}에서 ${mkName(it[0].tpl || it[0].item || '')} ${it.length}개 완성! 경매장에 올려 볼게요 🛠️` : `${mkName(got[0][0])} ${got[0][1]}개 만들었어요! 🛠️`); } }
  const D = await demand(env, u.id, t), Q = cqView(c, t), budget = Math.min((c.gold - (S.gdKeep || 0)) * CF.fee, CF.feeMax); if (budget <= 0) return;
  const free = (id, extra = 0) => Math.max(0, haveOf(c, id) - (CF.keep[id] || 0) - extra);
  const maxN = r => Math.min(...Object.entries(r.in).map(([id, q]) => Math.floor(free(id) / q)), r.fee ? Math.floor(budget / r.fee) : 1e9);
  const val = (id, r) => { const d = D[id]; return d ? (d.inst ? (d.byQ?.normal || d.byQ?.rough || recB(r) * 1.2) : Math.max(d.unit || 0, (d.gu || 0) * .8)) : 0; };   // 장신구 · 가구: 같은 품질(보통 · 조잡) 거래가, 없으면 원가 × 1.2 (전설 거래가로 착각하지 않게)
  const want = (id, r) => { const d = D[id]; if (!hot(d)) return 0; return Math.ceil((d.q * .3 + (d.gq || 0)) / Math.max(1, r.qty || 1)); };
  const names = [];
  for (const bld of ['workshop', 'jeweler', 'restaurant']) {
    if (Q.filter(o => cqBld(o) === bld).length >= Math.min(1, cqCap(c, bld))) continue;   // 건물마다 하나씩만 걸어 둠 (천천히)
    const recs = RECIPES.filter(r => r.bld === bld && !r.pet && !r.ld && !r.big && recOpen(c, r));
    let best = null;
    for (const r of recs) {
      const w = Math.min(want(r.out, r), r.uniq ? CF.uniqMax : CF.procMax), n = Math.min(maxN(r), w); if (n < 1) continue;
      const gain = (val(r.out, r) * (r.qty || 1) - (r.uniq ? recB(r) : r.fee)) * n; if (gain <= 0) continue;
      if (!best || gain > best.gain) best = { r, n, gain };
    }
    if (!best) {   // 찾는 결과물의 재료가 모자라면 재료부터 (판자 · 벽돌 · 주괴처럼 이 건물에서 만드는 것)
      for (const r of RECIPES.filter(x => hot(D[x.out]) && !x.pet && !x.ld && recOpen(c, x))) for (const [id, q] of Object.entries(r.in)) {
        if (free(id) >= q * 3) continue; const sub = recs.filter(x => x.out === id && !x.uniq).map(x => [x, Math.min(maxN(x), Math.ceil(q * 5 / (x.qty || 1)))]).filter(([, n]) => n >= 1)[0];
        if (sub && (!best || sub[1] > best.n)) best = { r: sub[0], n: sub[1], gain: 1, sub: r.out };
      }
    }
    if (!best && bld === 'jeweler') {   // 2026-12-18 사용자: 장신구 제작도 적극적으로 → 만들 수 있는 가장 높은 장신구를 1~2개 (제작 레벨 올리기)
      const tr = recs.filter(r => r.acc).map(r => [r, Math.min(maxN(r), 2)]).filter(([, n]) => n >= 1).sort((x, y) => (y[0].min || 0) - (x[0].min || 0))[0];
      if (tr) best = { r: tr[0], n: tr[1], gain: 1 };
      else { const ing = recs.filter(r => !r.uniq && /ingot/.test(r.out)).map(r => [r, Math.min(maxN(r), 30)]).filter(([, n]) => n >= 1).sort((x, y) => (y[0].min || 0) - (x[0].min || 0))[0]; if (ing) best = { r: ing[0], n: ing[1], gain: 1 }; }   // 장신구 재료(주괴)가 없으면 주괴부터
    }
    if (!best) continue;
    const o = await act(env, u, '/api/craft/order', { r: best.r.id, n: best.n }); if (o.error) continue;
    c = (await charOf(env, u)).c; names.push(mkName(best.r.out));
  }
  if (names.length) { S.cfN = names.join(' · '); if (chatty(S, .5)) { const C = await charOf(env, u); await say(env, u, C.row, pick([`요즘 ${names[0]} 찾는 분이 많길래 만들기 시작했어요 🛠️`, `공방에 ${S.cfN} 걸어 뒀어요! 다 되면 팔게요 ✧`, `${names[0]} 만드는 중… 시세 보고 고른 거예요 📊`])); } }
}

// ⚖️ 경매장 (2026-12-14 사용자: 스스로 판단, 물량 적당히 → 2026-12-15 사용자: 아무도 안 찾는 걸 조금씩 올리지 말고 거래 많은 것 위주, 값은 최근 평균 거래가)
//   팔기 (2~4시간에 한 번): '찾는 사람이 있는' 품목만 (7일에 3번 넘게 · 2명 넘게 샀거나 길드 의뢰가 열려 있음)
//     · 한 묶음 = 사람들이 실제로 사는 묶음 크기(중간값), 7일 판매량의 30%까지, 묶음 값이 3만 골드 안 되는 자투리는 안 올림
//     · 값 = 최근 20건 개당 거래가 중간값 근처 (×0.99~1.04). 남의 최저가에 맞추되 중간값의 95% 밑으로는 안 내림. 물건이 넘치면(남의 매물이 7일 판매량의 반 넘음) 안 올림
//     · 만든 장신구 · 가구도: 같은 품질 거래가 중간값 (없으면 기준 가치), 한 번에 2개까지
//     · 동시에 6개까지 · 12시간 넘게 안 팔리면 내려서 다음에 다시
//   사기: 자기가 실제로 쓰는 것만 (요리 → 바로 먹음, 특수 미끼 · 비료 → 켜서 씀, 모으는 길드 의뢰 품목이 시세보다 싸면)
const MK_BOT = { open: 10, keepRaw: 500, keep: 20, minAge: 12 * 3600e3, buyDay: 6, buyPct: .03, buyMax: 3e7, lotMin: 3e4, instN: 2 };
// 2026-12-22 사용자: 수액 · 과일 · 생선살 같은 기본 재료는 많이 올림 (찾는 사람이 적어도 · 거래 기록이 없으면 기준 가치로, 한 묶음 약 5만 골드어치)
const MK_BASIC = new Set(['sap', 'resin', 'fiber', 'fish_common', 'fish_rare', 'fruit', 'vegetable', 'grain']), MK_BASIC_KEEP = 30, MK_BASIC_LOT = 5e4;
// ───── 🔪 손질 (2026-12-22): 물고기 · 작물 가방이 차면 전설 빼고 모두 손질 → 기본 재료 (경매장에 올릴 것)
export async function prepTick(env, u, S, c, t) {
  if (!c || S.raid || !LIFE2.craft || t < (S.ppChk || 0)) return; S.ppChk = t + rnd(20, 40) * 60e3;
  const L = c.life || {}, ok = (kind, x) => { const P = prepOfItem(kind, x.id); return P && !P.legend; };
  const fish = (L.fbag || []).filter(x => ok('fish', x)).slice(0, 300).map(x => x.k), crop = (L.farm?.bag || []).filter(x => ok('crop', x)).slice(0, 300).map(x => x.k);
  if (fish.length + crop.length < 30) return;
  const r = await act(env, u, '/api/cook/prep', { fish, crop });
  if (!r.error && chatty(S, .3)) { const g = Object.entries(r.got || {}).sort((a, b) => b[1] - a[1])[0]; if (g) { const C = await charOf(env, u); await say(env, u, C.row, pick([`물고기랑 작물 손질했어요! ${mkName(g[0])} ${g[1]}개 🔪`, `손질 완료 🔪 기본 재료는 경매장에 올려 둘게요!`])); } }
}
const BOT_FOOD = ['food_deluxe_big', 'food_fish_stew_big', 'food_deluxe', 'food_fish_stew', 'food_seafood_big', 'food_fish_steak_big', 'food_seafood', 'food_fish_steak'];   // 공격 · 사냥 경험치 · 전설 · 생활 경험치
async function mkRef(env, ST, item) {   // 개당 시세: 최근 20건 중간값(평균과 비교해 작은 쪽) → 24시간 평균 → 기준 가치
  const r = (await env.DB.prepare("SELECT price * 1.0 / qty u FROM mk_listing WHERE item = ? AND status = 'sold' AND qty > 0 ORDER BY done_at DESC LIMIT 20").bind(item).all().catch(() => ({}))).results || [];
  const s = ST.sold.find(x => x.item === item);
  if (r.length >= 3) { const m = med(r.map(x => x.u)), a = r.reduce((x, y) => x + y.u, 0) / r.length; return { unit: Math.min(m, a), q24: s?.q || 0 }; }
  if (s && s.q > 0 && s.avg > 0) return { unit: s.avg, q24: s.q };
  const v = MAT_BY[item]?.v || 0; return v > 0 ? { unit: v, q24: 0, base: 1 } : null;
}
export async function marketTick(env, u, S, c, t) {
  if (!c || c.lv < 30 || S.raid || !LIFE2.market) return;
  if (t < (S.mkChk || 0)) return; S.mkChk = t + rnd(1, 2) * 3600e3;   /* 2026-12-22 더 자주 (기본 재료) */
  const DB = env.DB, rid = () => crypto.randomUUID(), L = c.life || {};
  const mine = await D.mkMine(env, u).catch(() => null); if (!mine) return;
  if (mine.mail?.length) await act(env, u, '/api/market/claim', { rid: rid() });   // 판 돈 · 산 물건 받기
  const ST = await D.mkStats(env).catch(() => null); if (!ST) return;
  const DM = await demand(env, u.id, t);
  const adv = (mine.open || []).filter(o => o.src === 'bot');   /* 고급 재료 판매(bot-stock.js)는 따로 돎 → 여기서 내리거나 칸을 세지 않음 */
  let open = (mine.open || []).filter(o => o.src !== 'bot'), said = '', instN = 0;
  for (const o of open) if (t - o.at > MK_BOT.minAge) { const r = await act(env, u, '/api/market/cancel', { rid: rid(), id: o.id }); if (!r.error) open = open.filter(x => x.id !== o.id); }
  const slots = Math.min(MK_BOT.open, mkSlots(c));
  // ── 팔기: 묶음 (재료 · 가공품 · 요리)
  const ref0 = await guildRef(env, u.id, t).catch(() => ({})), keepOf = id => id === 'wood' || id === 'stone' ? MK_BOT.keepRaw : Math.max(MK_BOT.keep, Math.min(200, ref0[id]?.qty || 0), Math.min(200, DM[id]?.gq || 0));   // 길드 납품용은 200개까지만 남김
  const inputs = {}; for (const r of RECIPES.filter(r => recOpen(c, r) && !r.pet && hot(DM[r.out]))) for (const [id, q] of Object.entries(r.in)) inputs[id] = Math.max(inputs[id] || 0, q * 20);   // 만들어 팔 재료는 20번 만들 만큼 남김
  const have = { wood: Math.floor(L.res?.wood || 0), stone: Math.floor(L.res?.stone || 0) };
  for (const [id, q] of Object.entries(L.mat || {})) if (mkStackOk(id) && !MAT_BY[id]?.pet && !(isFood(id) && !/_big$/.test(id)) && !LURES[id]) have[id] = Math.floor(q || 0);
  const keepB = id => MK_BASIC_KEEP + Math.min(60, inputs[id] || 0);   // 기본 재료는 조금만 남김
  const cand = Object.entries(have).map(([id, q]) => [id, q - (MK_BASIC.has(id) ? keepB(id) : keepOf(id) + (inputs[id] || 0))]).filter(([id, s]) => s > 0 && (MK_BASIC.has(id) || hot(DM[id])) && !open.some(o => o.item === id))
    .sort((a, b) => (MK_BASIC.has(b[0]) - MK_BASIC.has(a[0])) || (DM[b[0]]?.n || 0) - (DM[a[0]]?.n || 0));
  for (const [id, surplus] of cand) {
    if (open.length >= slots) break;
    const B = MK_BASIC.has(id), d = DM[id] || { q: 0, n: 0, lotM: 0, gq: 0 }, R = await mkRef(env, ST, id); if (!R || (R.base && !B)) continue;
    const others = ST.open.find(x => x.item === id), oq = others?.q || 0;
    if (oq > Math.max(d.q * .5, B ? 500 : 10)) continue;   // 물건이 넘침
    const qty = B ? Math.max(1, Math.min(surplus, MK.qtyMax, Math.max(Math.round(d.lotM || 0), 20, Math.ceil(MK_BASIC_LOT / Math.max(1, R.unit)))))
      : Math.max(1, Math.min(surplus, MK.qtyMax, Math.round(d.lotM || 1), Math.max(1, Math.ceil(d.q * .3))));
    let unit = R.unit * rnd(.99, 1.04); if (others?.lo > 0 && others.lo < unit) unit = Math.max(others.lo * .99, R.unit * .95);
    const price = Math.max(1, Math.round(unit * qty)); if (price < (B ? 1000 : MK_BOT.lotMin) && !(d.gq > 0)) continue;   // 자투리 (철광석 1개 같은 것)는 안 올림
    const r = await act(env, u, '/api/market/list', { rid: rid(), kind: 'stack', item: id, qty, price });
    if (!r.error) { open.push({ item: id, at: t }); said ||= `${mkName(id)} ${qty}개 시세대로 경매장에 올렸어요 ⚖️`; }
  }
  // ── 팔기: 내가 만든 장신구 · 가구 (찾는 사람 있는 것만)
  for (const it of (mine.items || []).filter(x => x.data?.maker === u.nick && !x.data?.lock && !x.data?.bd)) {
    if (open.length >= slots || instN >= MK_BOT.instN) break; const d = DM[it.tpl]; if (!hot(d) || open.some(o => o.item === it.tpl)) continue;
    const v = mkValue({ kind: 'inst', item: it.tpl, qty: 1, data: it.data }) || 0, same = d.byQ?.[it.data?.q] || 0;
    const price = Math.round(Math.max(v, same || v) * rnd(1, 1.05)); if (!(price > 0)) continue;
    const r = await act(env, u, '/api/market/list', { rid: rid(), kind: 'inst', inst: it.uuid, price });
    if (!r.error) { instN++; open.push({ item: it.tpl, at: t }); said ||= `직접 만든 ${mkName(it.tpl)} 경매장에 올렸어요! 🛠️`; }
  }
  S.mkN = [...new Set([...adv, ...open].map(o => mkName(o.item)))].slice(0, 4);
  // ── 사기 (쓰는 것만)
  const day = Math.floor((t + 9 * 3600e3) / 864e5); if (S.mkDay !== day) { S.mkDay = day; S.mkBuyN = 0; S.mkBy = {}; }
  let budget = Math.min((c.gold - (S.gdKeep || 0)) * MK_BOT.buyPct, MK_BOT.buyMax);
  const want = [];
  if (foodsOn(c, t).length < FOOD_SLOTS) want.push(...BOT_FOOD.filter(id => !foodsOn(c, t).some(f => f.id.replace(/_big$/, '') === id.replace(/_big$/, '')) && !(L.mat?.[id] > 0)).slice(0, 3).map(id => ({ id, why: 'food' })));
  for (const k of ['bait', 'fert']) if (!lureOn(c, k)) { const id = `lure_${k}_gold`; if (!(L.mat?.[id] > 0)) want.push({ id, why: 'lure', n: k === 'bait' ? 20 : 10 }); }
  if (S.gdPlan) want.push({ id: S.gdPlan.k, why: 'guild', cap: S.gdPlan.gold / S.gdPlan.qty, n: S.gdPlan.qty });
  for (const w of want) {
    if (S.mkBuyN >= MK_BOT.buyDay || budget <= 0) break;
    const R = await mkRef(env, ST, w.id); if (!R) continue;
    const top = Math.min(R.unit * 1.1, w.cap ? w.cap * .9 : Infinity);
    const rows = (await DB.prepare("SELECT id, seller, qty, price FROM mk_listing WHERE item = ? AND status = 'open' AND exp > ? AND seller != ? AND qty <= ? ORDER BY price * 1.0 / qty LIMIT 10").bind(w.id, t, u.id, w.n || 3).all().catch(() => ({ results: [] }))).results || [];
    const l = rows.find(x => x.price / x.qty <= top && x.price <= budget && ((S.mkBy[x.seller] || 0) < 2)); if (!l) continue;
    const r = await act(env, u, '/api/market/buy', { rid: rid(), id: l.id, want: l.price }); if (r.error) continue;
    budget -= l.price; S.mkBuyN++; S.mkBy[l.seller] = (S.mkBy[l.seller] || 0) + 1;
    await act(env, u, '/api/market/claim', { rid: rid() });
    if (w.why === 'food') { const C2 = await charOf(env, u), on = foodsOn(C2.c, now()); await act(env, u, '/api/food/use', { id: w.id, ...(on.length >= FOOD_SLOTS ? { drop: on[0].id } : {}) }); }
    else if (w.why === 'lure') await act(env, u, '/api/lure/use', { id: w.id, on: 1 });
    else if (w.why === 'guild' && S.gdPlan && guildQty((await charOf(env, u)).c.life || {}, S.gdPlan.k) >= S.gdPlan.qty) { S.gdPlan = null; S.gdKeep = 0; }
    said = said || `경매장에서 ${mkName(w.id)} 샀어요! ${w.why === 'food' ? '냠냠 먹고 힘내요 🍲' : w.why === 'lure' ? '바로 써 볼게요 ✨' : '길드에 의뢰 안 해도 되겠다 ㅎㅎ'}`;
  }
  if (said && chatty(S, .5)) { const C = await charOf(env, u); await say(env, u, C.row, said); }
}
