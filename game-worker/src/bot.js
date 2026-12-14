// 🤖 클로드AI (2026-12-04 사용자): Lv.1부터 혼자 사냥 · 생활 · 성장 · 코디 · 레이드를 하는 진짜 캐릭터
//   - 플레이어가 버튼을 누를 때와 같은 서버 기능(GAME)을 play()로 불러서 함 → 규칙 · 비용 · 보상이 모두 같음
//   - 사냥 · 생활은 화면 보호기와 같은 방식(/api/saver 신호)으로 서버가 계산 (효율도 화면 보호기와 같음)
//   - 마을 방(Town)에는 가짜 접속자로 보임 (act 'bot'), 레이드는 레이드 방이 1초마다 대신 움직이고 때림 (raid.js bot)
//   - 경매장은 2026-12-14부터 씀 (marketTick: 남는 재료를 시세대로 조금씩 팔고, 쓰는 것만 삼), 랭킹에는 들어감. 모험가 길드는 2026-12-05부터 씀 (guildTick: 지난 완료 기록의 시세로만 의뢰 · 수행)
// 두뇌는 Durable Object ClaudeBot 하나가 BOT.tick초마다 깨어나 한 번씩 생각함. 크론(5분)이 꺼져 있으면 다시 켬
import { BOT_STYLE } from './bot-style.js';
import { LINES_G, GAMER_TAIL, gamerize } from './bot-gamer.js';   // 2026-12-05 사람 게이머 말투
import { FIELDS, POTS, GACHA, PULL_NS, gachaCostN, gachaCap, skCostN, skAllMax, itemPower, SLOTS, ENH_COST, ENH_MAX, enhNeed, wishCost, wishReadyAt,
  HATS, EYE_SKINS, SUITS, WSKINS, HAIRS, HAIR_COLORS, TAG_COLORS, RAID, RAID_BOSS, derive, LV_CAP, itemName, guideProg, T, BADGES, hasBadge, CLASSES, AURA_SETS, auraOk, JOBS, JOB_OPEN, JOB_SK, jobOf, jobOfCls, jobReady, jobHad, jobPickCost, jobSkOk, jobKills, JOB_REQ, FISH_SHOP, HOES, FERTS, INCENSE, GEAR_LV } from '../../assets/js/game-rules.js';
import { TOOL_KIND, toolNext, LIFE_SK, lifeLv, LIFE2, MAT_BY } from '../../assets/js/game-life.js';
import { MK, mkSlots, mkStackOk, mkName } from '../../assets/js/game-market.js';   // 2026-12-14 경매장
import { isFood, foodsOn, FOOD_SLOTS, LURES, lureOn } from '../../assets/js/game-rules.js';
import { NODES, FISH_AT, waterIn } from '../../assets/js/game-map.js';
import { guildItem, guildQty } from '../../assets/js/game-guild.js';
import { canHouseD, DW, DH } from '../../assets/js/game-dong.js';

export const BOT = { nick: '클로드AI', tick: 30, hunt: [25, 35], life: [25, 35], town: [2, 4] };   /* 2026-12-04 사용자: 사냥 · 생활 반반 */   // 분 단위 (사냥 · 생활 · 마을 구경)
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

// 마을 방에 보이는 모습 (Town이 다른 사람과 같은 모양으로 보냄)
async function show(env, u, row, S, extra = {}) {
  let L0 = {}; try { L0 = JSON.parse(row.life || '{}') || {}; } catch {}
  const st = { gold: row.gold, cls: row.cls, job: (L0.jc?.by?.[row.cls]) || (L0.jc?.job && JOBS[L0.jc.job]?.cls === row.cls ? L0.jc.job : ''), kw: L0.cnt?.['kw_' + row.cls] || 0, rod: L0.fish?.rod || 0, bait: L0.fish?.bait || 0, hoe: L0.farm?.hoe || 0, fert: L0.farm?.fert || 0, axe: Math.floor(L0.tool?.axe || 0), pick: Math.floor(L0.tool?.pick || 0), inc: L0.inc || 0, lx: Object.fromEntries(LIFE_SK.map(k => [k, lifeLv(L0.lx?.xp?.[k] || 0)])), lgf: L0.cnt?.legendFish || Object.keys(L0.cnt || {}).filter(k => k.startsWith('lf_')).reduce((a, k) => a + (L0.cnt[k] || 0), 0), ...(() => { let E = {}; try { E = JSON.parse(row.enh || '{}') || {}; } catch {} const v = ['sword', 'bow', 'staff', 'hat', 'armor', 'shoes'].map(k => +E[k] || 0), C = L0.cnt || {}; return { enh: v.reduce((x, y) => x + y, 0), enhM: Math.max(...v), kills: C.kills || 0, gachaG: (C.gachaG || 0) + (C.skgG || 0), enhG: C.enhG || 0, raid: C.raid || 0, fishN: C.fish || 0 }; })() };   /* 2026-12-09 '낚시 레벨 · 미끼 · 비료 · 도끼 몇이야'도 진짜로 (생활 장비 단계 · 생활 레벨 lx) */   /* 2026-12-07 '강화 얼마나 · 돈 어디 썼어 · 몇 마리 잡았어'도 진짜로 */   // 2026-12-05 '골드 얼마야 · 전직했어?'에 진짜로 대답 (Town bot-talk)
  const a = { id: u.id, n: u.nick, adm: 0, look: D.lookRow(row), st, x: S.x, y: S.y, tx: S.tx ?? S.x, ty: S.ty ?? S.y, hunt: !!S.hide, au: S.au ? 1 : 0, sv: S.sv ? 1 : 0, sit: -1, room2: 0, doing: S.doing || '', ...extra };
  await town(env, { op: 'set', a });
}
// 2026-12-04 사용자: 귀여운 말투 (^^7 >< 갑니다!)
export const CUTE = [' ^^7', ' ><', ' ㅎㅎ', ' 헤헤', '~!', ' >_<', ' ^ㅇ^', ' 히히', ' (ง •̀_•́)ง', ' ✧', ' 뿌듯 ^^', ' 우헤헤'];
export const cute = t => { t = String(t || ''); if (BOT_STYLE === 'gamer') { t = gamerize(t); return /[ㅋㅎㅠ]$/.test(t) ? t : (t + pick(GAMER_TAIL)).slice(0, 60); } return Math.random() < .65 ? (t + pick(CUTE)).slice(0, 60) : t; };
// 2026-12-05 사용자: 사람들 대화가 거의 없으면 클로드도 조용히 → 최근 20분 사람 채팅 수로 말 많이 할지 정함 (2분 기억)
async function talkLv(env, u, S) {
  const t = now(); if (S.talkAt && t - S.talkAt < 120e3) return S.talk ?? 1;
  const n = (await env.DB.prepare('SELECT COUNT(*) n FROM chat_log WHERE at > ? AND user_id != ?').bind(t - 20 * 60e3, u.id).first().catch(() => null))?.n ?? 20;
  S.talkAt = t; S.talkN = n; return S.talk = n >= 15 ? 1 : n >= 4 ? .5 : n >= 1 ? .2 : .08;
}
const chatty = (S, p) => Math.random() < p * (S.talk ?? 1);   // 꼭 할 말이 아닌 것 (뻘글 · 출발 · 자랑 · 레이드 인사)
let HUSH = 0, LASTSAY = 0;   // 2026-12-08 사용자 제보: 혼잣말을 몇 초 안에 여러 번('말 개빨라') · '조용히 해' 뒤에도 떠듦 → 혼잣말은 8초 간격 · 조용히 하라면 15분 쉼 (대답은 Town이 따로 하니 그대로)
async function say(env, u, row, text) { const tn = now(); if (tn < HUSH || tn - LASTSAY < 8000) return; LASTSAY = tn; const tx = cute(text).slice(0, 60); await town(env, { op: 'say', text: tx, lv: row.lv }); await env.DB.prepare('INSERT INTO chat_log (user_id, nick, ch, text, at) VALUES (?, ?, ?, ?, ?)').bind(u.id, u.nick, 'all', tx, now()).run().catch(() => {}); }   // 2026-12-04 사용자: 채팅 기록에도 남김 (관리자 화면 채팅 검색)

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
  hunt: (f, lv) => pick([`${f}에서 사냥 중이에요! ⚔️`, `지금 ${f}에서 몬스터 잡고 있어요`, `${f}에서 레벨 올리는 중!`, `사냥 중이에요~ ${f} 몬스터들이랑 씨름 중`, `${f}에서 골드 버는 중이에요 💰`]),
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
    if (q.k === 'dress') S.lookAt = 0; else S.witP = { v: q.k === 'wit' ? 1 : 0, until: t + 600e3 }; } }

  // 1) 레이드: 모집 중이면 신청 → 시작하면 레이드 방이 대신 싸움 → 끝나면 보상
  if (S.raid) {
    const st = await (await D.raidDO(env).fetch('https://raid/state')).json().catch(() => ({}));
    if (t > S.raid + RAID.max + 8e3 || (st.run !== S.raid && t > S.raid + 5e3)) {
      const r = await act(env, u, '/api/raid/claim', { start: S.raid });
      if (!r.error && r.raid && !r.raid.fail && chatty(S, .6)) { C = await charOf(env, u); await say(env, u, C.row, fresh(LN().win)); }
      const nk = (r.raid?.skins || []).filter(x => x.n === 1).map(x => x.skin);   // 2026-12-04 사용자: 레이드 스킨 얻으면 바로 끼기
      if (nk.length) { C = await charOf(env, u); await wearKeys(env, u, C.c, nk); C = await charOf(env, u); await say(env, u, C.row, pick(['레이드 스킨 받았어요! 바로 입어 봤어요 ✨', '새 레이드 스킨 어때요? 헤헤', '득템! 바로 장착했어요 ^^7', '레이드 보상 스킨 입었어요 >< 예쁘죠?'])); S.lookAt = Math.max(S.lookAt || 0, t + 60 * 60e3); }
      S.raid = 0; S.mode = ''; S.until = 0;
    } else { await store.put('s', S); return; }
  } else {
    const st = await (await D.raidDO(env).fetch('https://raid/state')).json().catch(() => ({}));
    if (st.open && RAID_BOSS[st.boss] && C.c.life?.raidGot !== st.open && C.c.life?.rjoin !== st.open) {
      if (C.c.life?.sv) await act(env, u, '/api/saver', { on: 0 });
      if (C.c.hunt) await act(env, u, '/api/hunt/leave', {});
      const r = await act(env, u, '/api/raid/join', { start: st.open });
      if (!r.error) {
        await D.raidDO(env).fetch('https://raid/bot', { method: 'POST', body: JSON.stringify({ uid: u.id }) }).catch(() => {});
        S.raid = st.open; S.mode = 'raid'; S.doing = `${RAID_BOSS[st.boss]?.n || '보스'} 레이드 중이에요! 🐉`; C = await charOf(env, u);
        await show(env, u, C.row, { ...S, hide: 1 }); if (chatty(S, .7)) await say(env, u, C.row, fresh(LN().raid));
        await store.put('s', S); return;
      }
    }
  }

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

  // 2) 성장 (사냥 중에도 됨): 능력치 · 물약 · 뽑기 · 강화 · 스킬 · 분수
  C.c.gold -= await lifeUp(env, u, S, S.gdKeep ? { ...C.c, gold: Math.max(0, C.c.gold - S.gdKeep) } : C.c, t);   // 2026-12-07 사용자: 낚싯대 · 미끼 · 호미 · 비료 · 향로 · 도끼 · 곡괭이도 올림
  const jp = await grow(env, u, S.gdKeep ? { ...C.c, gold: Math.max(0, C.c.gold - S.gdKeep) } : C.c, t);   // 길드 의뢰 보상으로 모으는 골드는 안 씀
  if (jp) { await new Promise(z => setTimeout(z, 4000)); await heistAct(env, u, S, await charOf(env, u), now()); }   // 2026-12-05 잭팟이면 바로 고름 (예전엔 첫 사건 번호만 기억해서 두 번째부터 못 고르고 60초 뒤 자동 정직)
  await jobTick(env, u, S, (await charOf(env, u)).c, t);
  await guildTick(env, u, S, (await charOf(env, u)).c, t);   // 2026-12-05 사용자: 모험가 길드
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
  else if (t > S.chatAt) { S.chatAt = t + Math.min(120, rnd(8, 20) / Math.max(.1, S.talk ?? 1)) * 60e3; S.sayAt = t + 3 * 60e3; if ((S.talk ?? 1) >= .2) await say(env, u, C.row, Math.random() < .45 ? brag(c) : fresh(LN().idle)); }   // 2026-12-05 조용하면 뜸하게 (아무도 말 안 하면 혼잣말 안 함)

  // 4) 지금 할 일: 사냥 → 생활 → 마을 구경 → …
  if (!S.mode || t > S.until) {
    if (c.life?.sv) await act(env, u, '/api/saver', { on: 0 });
    if (c.hunt) await act(env, u, '/api/hunt/leave', {});
    const next = S.mode === 'hunt' ? 'life' : S.mode === 'life' ? 'town' : 'hunt';
    S.mode = next; S.until = t + rnd(...BOT[next]) * 60e3; S.sv = 0; S.au = 0;
    const want = S.jobG && JOBS[S.jobG]?.cls;   // 2026-12-05 전직을 노리면 그 계열 무기로만 사냥 (처치 수 채우기)
    if (next === 'hunt' && want && c.cls !== want) { const r = await act(env, u, '/api/class', { cls: want }); if (!r.error) { await act(env, u, '/api/preset/use', { i: CLS_PRE[want] }); C = await charOf(env, u); if (chatty(S, .8)) await say(env, u, C.row, `${JOBS[S.jobG].n} 전직하려면 ${CLS_N[want]}로 몬스터를 잡아야 해요! ${JOBS[S.jobG].i || ''}`); } }
    else if (next === 'hunt' && !want && t > (S.clsAt || 0) && c.lv >= 5) {   // 2026-12-04 사용자: 직업도 다양하게 (2~5시간마다 바꿔 봄, 프리셋도 직업마다 따로)
      S.clsAt = t + rnd(2, 5) * 3600e3; const nc = pick(['sword', 'bow', 'staff'].filter(k => k !== c.cls));
      const r = await act(env, u, '/api/class', { cls: nc }); if (!r.error) { await act(env, u, '/api/preset/use', { i: CLS_PRE[nc] }); C = await charOf(env, u); if (chatty(S, .8)) await say(env, u, C.row, fresh(CLS_SAY[nc])); }
    }
    if (chatty(S, .85)) { S.sayAt = t + 3 * 60e3; C = await charOf(env, u); await say(env, u, C.row, fresh(LN().go[next])); }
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
    if (!S.spot) { S.spot = pick([[14, 30], [12, 40], [22, 12], [60, 10], [56, 47], [30, 52], [48, 58]]); const [x, y] = S.spot; S.tx = x * 32; S.ty = y * 32; await town(env, { op: 'go', x: S.x, y: S.y, tx: S.tx, ty: S.ty }); S.x = S.tx; S.y = S.ty; }
    await act(env, u, '/api/saver', { k: 'life', on: 1, au: 'all', aup: ['farm', 'tree', 'rock', 'fish', 'sea'] });
    S.au = 1; S.sv = 1; S.doing = (BOT_STYLE === 'gamer' ? DOING_G : DOING).life(); C = await charOf(env, u); await show(env, u, C.row, S);
  } else {   // 마을 구경: 몇 군데 걸어 다니고 가끔 말함
    S.spot = null; S.au = 0; S.sv = 0; S.doing = (BOT_STYLE === 'gamer' ? DOING_G : DOING).town();
    const [x, y] = pick(SPOTS); S.tx = (x + rnd(-1.5, 1.5)) * 32; S.ty = (y + rnd(-1, 1)) * 32;
    await show(env, u, C.row, S); await town(env, { op: 'go', x: S.x, y: S.y, tx: S.tx, ty: S.ty }); S.x = S.tx; S.y = S.ty;
    if (t > (S.sayAt || 0) && chatty(S, .25)) { S.sayAt = t + 10 * 60e3; await say(env, u, C.row, fresh(LN().town)); }
    await act(env, u, '/api/seen', {});
  }
  await store.put('s', S);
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
    case 'look': await look(env, u, { hair: pick(HAIRS.filter(h => h.id !== 'none')).id, hairC: pick(HAIR_COLORS) }); await mark(); break;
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
  if (A?.mine && A.ph === 'choose' && S.hsc !== A.id) {   // 내 잭팟: 반반으로 고름
    S.hsc = A.id; const steal = Math.random() < .5, r = await H('choose', { id: A.id, steal });
    if (!r.error) await say(env, u, C.row, steal ? pick(['…이건 제 돈입니다 💰🏃', '훔쳐서 튀겠습니다!! 🏃‍♂️💨', '오늘만 나쁜 클로드 할게요 😈💰', '목격자 없겠지…? 🫣', '분수야 미안! 들고 튑니다 💨'])
      : pick(['정직하게 돌려드릴게요 🙏', '양심은 지켜야죠. 돌려놓을게요', '정직하게 살기 눌렀어요! 착한 클로드 😇', '훔치고 싶었지만… 참았어요 ㅠㅠ', '분수에 다시 넣었어요! 다음 사람 화이팅 🪙']));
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
  const il = L.inc || 0; if (!c.hunt && il < INCENSE.max) { const [gold, need, lvNeed] = INCENSE.lv[il]; if (c.lv >= lvNeed && (L.cnt?.kills || 0) >= need) await tryUp('/api/hunt/incense', {}, gold, '향로'); }
  if (got.length) { const C = await charOf(env, u); await say(env, u, C.row, pick([`${got.join(' · ')} 레벨업 했어요! ✨`, `${got.join(' · ')} 올렸어요! 이제 더 잘할 거예요 ^^7`, `골드 모아서 ${got.join(' · ')} 강화 완료! 뿌듯 ^^`])); }
  return c.gold - g;
}

async function grow(env, u, c, t) {
  let jp = false;
  const ready = wishReadyAt(c.life?.wishAt), wc = wishCost(c.lv), gStep = guideProg(c)?.q?.[0] === 'wish';
  if (t >= ready && (gStep ? c.gold >= wc : c.gold >= wc * 4 || (t - ready > 20 * 60e3 && c.gold >= wc * 1.5))) {   // 2026-12-04 사용자: 알아서 판단 — 여유가 있을 때 (물약 · 뽑기 돈은 남김), 오래 쉬었으면 조금 빠듯해도   // 2026-12-04 사용자: 분수는 일반 유저처럼 쿨타임마다 계속 (가장 먼저, 값만 있으면) · 가끔 큰 소원
    const big = c.gold > wishCost(c.lv, true) * 3 && Math.random() < .3;
    const r = await act(env, u, '/api/wish', big ? { big: 1, pick: pick(['gold', 'exp', 'atk', 'gold']) } : {}); if (!r.error) c.gold -= wishCost(c.lv, big);
    if (r.wish?.heist) { await say(env, u, (await charOf(env, u)).row, pick(['어… 잭팟이 터졌는데 이거 어쩌죠?', '분수 돈이 다 제 앞에… 😳', '잭팟이다!! 이걸 어떡하지…', '헉 잭팟… 고민되네요 🤔'])); jp = true; }
  }
  const ms = CLS_ST[c.cls] || 'str';
  if (c.points > 0) await act(env, u, '/api/stats', { add: { [ms]: Math.ceil(c.points * .8), luk: c.points - Math.ceil(c.points * .8) } });
  const gold = () => c.gold;
  // 물약: 작은 음료 50개, Lv.30부터 큰 음료도
  if ((c.pots?.s || 0) < 50 && gold() > POTS.s.price * 200) { await act(env, u, '/api/pots', { k: 's', n: 100 }); c.gold -= POTS.s.price * 100; }
  if (c.lv >= 30 && (c.pots?.l || 0) < 30 && gold() > POTS.l.price * 200) { await act(env, u, '/api/pots', { k: 'l', n: 100 }); c.gold -= POTS.l.price * 100; }
  // 장비 뽑기: 남은 결과가 있으면 칸마다 더 센 것만 끼고 나머지 분해
  if (c.bag?.length) await pickBest(env, u, c);
  else for (const box of ['w', 'a']) {
    const cap = gachaCap(c, box), cnt = c.gacha?.[box] || 0, n = [100, 10, 1].find(k => gachaCostN(cnt, k, cap) * 2.5 < c.gold);
    if (!n) continue;
    const r = await act(env, u, '/api/gacha/pull', { box, n }); if (r.error) continue;
    c.gold -= r.cost || 0; const C = await charOf(env, u); if (C) await pickBest(env, u, C.c); break;
  }
  // 강화: 무기(검) 먼저, 그다음 방어구. 가진 골드의 15% 안에서
  for (const slot of [c.cls || 'sword', 'armor', 'hat', 'shoes']) {
    const l = c.enh?.[slot] || 0; if (l >= ENH_MAX || !c.equip?.[slot] || enhNeed(l) > c.lv) continue;
    if (ENH_COST[l] < c.gold * .15) { const r = await act(env, u, '/api/enhance', { slot }); if (!r.error) c.gold -= ENH_COST[l]; break; }
  }
  // 스킬 뽑기
  if (!skAllMax(c)) { const cnt = c.life?.skg || 0, n = [10, 1].find(k => skCostN(cnt, k) * 4 < c.gold); if (n) await act(env, u, '/api/skill/pull', { n }); }
  // 분수
  return jp;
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
  const L = lookOf(c); L.hatHair = true; if (!L.hair || L.hair === 'none') L.hair = pick(HAIRS.filter(h => h.id !== 'none')).id;   // 2026-12-05 대머리 안 되게
  for (const k of keys) { const [f, id, t] = slotOf(k); if (f === 'wsk') L.wsk[t] = id; else L[f] = id; }
  await look(env, u, L);
  const sets = Object.keys(AURA_SETS).filter(id => auraOk(c.hats || [], id)); if (sets.length) { const want = keys.map(k => slotOf(k)[1]).find(id => sets.includes(id)); if (want) await act(env, u, '/api/aura', { k: want }); }
}
// 2026-12-04 사용자: 스킨샵 가서 스킨도 사고 끼고. 가진 것 중 세트로 맞춰 입기 (세트 이펙트도)
async function dress(env, u, c, S) {
  const owned = new Set(c.hats || []), budget = c.gold * .3;
  const shop = [...HATS.filter(h => h.price && !h.raid && !h.fk).map(h => [h.id, h.price, h.n]), ...EYE_SKINS.filter(e => e.price && !e.raid && !e.fk).map(e => ['eye:' + e.id, e.price, e.n]),
    ...SUITS.filter(s => s.price && !s.raid && !s.fk).map(s => ['suit:' + s.id, s.price, s.n]), ...WSKINS.filter(w => w.price && !w.raid && !w.fk).map(w => [`wsk:${w.t}:${w.id}`, w.price, w.n])]
    .filter(([id, p]) => !owned.has(id) && p <= budget);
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
      await look(env, u, { hat: pick(hats.length ? hats : ['none']), eyes: pick(eyes), suit: pick(suits), wsk: { sword: pick(wk('sword')), bow: pick(wk('bow')), staff: pick(wk('staff')) }, hair: pick(HAIRS.filter(h => h.id !== 'none')).id, hairC: pick(HAIR_COLORS), hatHair: true });   // 2026-12-05 '대머리' 소리 들어서 민머리 안 고르고 모자 써도 머리카락 보이게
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
    if (new URL(req.url).pathname === '/ask') { const b = await req.json().catch(() => ({})); if (b.k === 'quiet') HUSH = now() + 15 * 60e3; if (['dress', 'wit', 'nowit'].includes(b.k)) await this.ctx.storage.put('ask', { k: b.k, at: now() }); return new Response('ok'); }   // 2026-12-05 채팅 부탁 (Town)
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

// ⚖️ 경매장 (2026-12-14 사용자: 클로드가 판매 · 구매를 스스로 판단. 대신 시장 경제를 생각해서 물량은 적당히)
//   팔기: 안 쓰고 쌓이는 재료만 (목재 · 석재는 500개, 길드 시세 품목은 흔한 의뢰 수량만큼, 나머지는 20개 남김)
//     · 한 번에 한 품목에 매물 하나, 동시에 MK_BOT.open개까지 · 2~4시간에 한 번 살펴봄
//     · 수량 = 최근 24시간 팔린 양의 30% (안 팔린 품목은 남는 것의 10%, 20개까지 맛보기) → 시장이 받아 줄 만큼만
//     · 다른 사람 매물이 이미 하루 팔리는 양보다 많으면 (물건이 넘침) 그 품목은 안 올림
//     · 값 = 최근 실제 거래가(24시간 평균 → 최근 20건 평균 → 기준 가치) 근처. 남의 최저가에 맞추되 평균의 95% 밑으로는 절대 안 내림 (값 후려치기 · 시세 무너뜨리기 금지)
//     · 12시간 넘게 안 팔리면 내려서 다음에 다시 값을 매김
//   사기: 자기가 실제로 쓰는 것만 (전투 · 생활에 도움 되는 요리 → 바로 먹음, 특수 미끼 · 비료 → 켜서 씀, 모아 두는 길드 의뢰 품목이 시세보다 싸면)
//     · 3~6시간에 한 번, 한 번에 가진 골드의 3% · 3천만까지, 하루 MK_BOT.buyDay건까지
//     · 시세(평균)의 110%를 넘는 매물은 안 삼, 내 매물 · 한 사람 매물만 계속 사지 않게 같은 판매자는 하루 2건까지
const MK_BOT = { open: 4, keepRaw: 500, keep: 20, minAge: 12 * 3600e3, buyDay: 6, buyPct: .03, buyMax: 3e7 };
const BOT_FOOD = ['food_deluxe_big', 'food_fish_stew_big', 'food_deluxe', 'food_fish_stew', 'food_seafood_big', 'food_fish_steak_big', 'food_seafood', 'food_fish_steak'];   // 공격 · 사냥 경험치 · 전설 · 생활 경험치
async function mkRef(env, ST, item) {   // 개당 시세: 24시간 평균 → 최근 20건 평균 → 기준 가치
  const s = ST.sold.find(x => x.item === item); if (s && s.q > 0 && s.avg > 0) return { unit: s.avg, q24: s.q, n24: s.n };
  const r = await env.DB.prepare("SELECT COUNT(*) n, AVG(price * 1.0 / qty) unit FROM (SELECT price, qty FROM mk_listing WHERE item = ? AND status = 'sold' AND qty > 0 ORDER BY done_at DESC LIMIT 20)").bind(item).first().catch(() => null);
  if (r?.n >= 3 && r.unit > 0) return { unit: r.unit, q24: 0, n24: 0 };
  const v = MAT_BY[item]?.v || 0; return v > 0 ? { unit: v, q24: 0, n24: 0, base: 1 } : null;
}
export async function marketTick(env, u, S, c, t) {
  if (!c || c.lv < 30 || S.raid || !LIFE2.market) return;
  if (t < (S.mkChk || 0)) return; S.mkChk = t + rnd(2, 4) * 3600e3;
  const DB = env.DB, rid = () => crypto.randomUUID(), L = c.life || {};
  const mine = await D.mkMine(env, u).catch(() => null); if (!mine) return;
  if (mine.mail?.length) await act(env, u, '/api/market/claim', { rid: rid() });   // 판 돈 · 산 물건 받기
  const ST = await D.mkStats(env).catch(() => null); if (!ST) return;
  let open = mine.open || [], said = '';
  // 오래 안 팔린 매물은 내림 (다음 차례에 새 시세로 다시)
  for (const o of open) if (t - o.at > MK_BOT.minAge) { const r = await act(env, u, '/api/market/cancel', { rid: rid(), id: o.id }); if (!r.error) open = open.filter(x => x.id !== o.id); }
  // ── 팔기
  const ref0 = await guildRef(env, u.id, t).catch(() => ({})), keepOf = id => id === 'wood' || id === 'stone' ? MK_BOT.keepRaw : Math.max(MK_BOT.keep, ref0[id]?.qty || 0);
  const have = { wood: Math.floor(L.res?.wood || 0), stone: Math.floor(L.res?.stone || 0) };
  for (const [id, q] of Object.entries(L.mat || {})) if (mkStackOk(id) && !isFood(id) && !MAT_BY[id]?.pet && !LURES[id]) have[id] = Math.floor(q || 0);   // 요리 · 펫 용품 · 미끼는 쓰려고 산 것 (안 팖)
  const cand = Object.entries(have).map(([id, q]) => [id, q - keepOf(id)]).filter(([id, s]) => s > 0 && !open.some(o => o.item === id)).sort(() => Math.random() - .5);
  for (const [id, surplus] of cand) {
    if (open.length >= Math.min(MK_BOT.open, mkSlots(c))) break;
    const R = await mkRef(env, ST, id); if (!R) continue;
    const others = ST.open.find(x => x.item === id), oq = others?.q || 0;
    if (oq > Math.max(R.q24, 10)) continue;   // 이미 물건이 넘침
    const qty = Math.min(surplus, MK.qtyMax, R.q24 > 0 ? Math.max(1, Math.round(R.q24 * .3)) : Math.max(1, Math.min(20, Math.round(surplus * .1))));
    let unit = R.unit * rnd(1, 1.05); if (others?.lo > 0) unit = Math.min(unit, others.lo * .99); unit = Math.max(unit, R.unit * .95);
    const price = Math.max(1, Math.round(unit * qty));
    const r = await act(env, u, '/api/market/list', { rid: rid(), kind: 'stack', item: id, qty, price });
    if (!r.error) { open.push({ item: id, at: t }); said ||= `${MAT_BY[id]?.n || (id === 'wood' ? '목재' : id === 'stone' ? '석재' : id)} ${qty}개 경매장에 올렸어요`; }
  }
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
    else if (w.why === 'guild' && S.gdPlan && guildQty((await charOf(env, u)).c.life || {}, S.gdPlan.k) >= S.gdPlan.qty) { S.gdPlan = null; S.gdKeep = 0; }   // 경매장에서 싸게 구했으면 의뢰는 안 올림
    said = said || `경매장에서 ${mkName(w.id)} 샀어요! ${w.why === 'food' ? '냠냠 먹고 힘내요 🍲' : w.why === 'lure' ? '바로 써 볼게요 ✨' : '길드에 의뢰 안 해도 되겠다 ㅎㅎ'}`;
  }
  if (said && chatty(S, .5)) { const C = await charOf(env, u); await say(env, u, C.row, said); }
}
