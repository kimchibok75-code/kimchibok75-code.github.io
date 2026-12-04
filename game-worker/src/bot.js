// 🤖 클로드AI (2026-12-04 사용자): Lv.1부터 혼자 사냥 · 생활 · 성장 · 코디 · 레이드를 하는 진짜 캐릭터
//   - 플레이어가 버튼을 누를 때와 같은 서버 기능(GAME)을 play()로 불러서 함 → 규칙 · 비용 · 보상이 모두 같음
//   - 사냥 · 생활은 화면 보호기와 같은 방식(/api/saver 신호)으로 서버가 계산 (효율도 화면 보호기와 같음)
//   - 마을 방(Town)에는 가짜 접속자로 보임 (act 'bot'), 레이드는 레이드 방이 1초마다 대신 움직이고 때림 (raid.js bot)
//   - 경매장 · 모험가 길드는 쓰지 않음, 랭킹에는 들어감
// 두뇌는 Durable Object ClaudeBot 하나가 BOT.tick초마다 깨어나 한 번씩 생각함. 크론(5분)이 꺼져 있으면 다시 켬
import { FIELDS, POTS, GACHA, PULL_NS, gachaCostN, gachaCap, skCostN, skAllMax, itemPower, SLOTS, ENH_COST, ENH_MAX, enhNeed, wishCost, wishReadyAt,
  HATS, EYE_SKINS, SUITS, WSKINS, HAIRS, HAIR_COLORS, TAG_COLORS, RAID, RAID_BOSS, derive, LV_CAP, itemName, guideProg, T, BADGES, hasBadge, CLASSES, AURA_SETS, auraOk } from '../../assets/js/game-rules.js';
import { NODES, FISH_AT, waterIn } from '../../assets/js/game-map.js';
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
  try { const r = await D.play(env, u, (c, at, out) => g(c, { ...body }, at, out, env, u)); return await r.json(); }
  catch (e) { return { error: String(e?.message || e) }; }
}
async function look(env, u, b) { try { const r = await D.saveLook(new Request('https://bot/look', { method: 'POST', body: JSON.stringify(b) }), env, u); return await r.json(); } catch (e) { return { error: String(e?.message || e) }; } }
const charOf = async (env, u) => { const row = await env.DB.prepare('SELECT * FROM characters WHERE user_id = ?').bind(u.id).first(); return row ? { row, c: D.toChar(row) } : null; };
const town = (env, b) => D.toRooms(env, { act: 'bot', ...b });

// 마을 방에 보이는 모습 (Town이 다른 사람과 같은 모양으로 보냄)
async function show(env, u, row, S, extra = {}) {
  const a = { id: u.id, n: u.nick, adm: 0, look: D.lookRow(row), x: S.x, y: S.y, tx: S.tx ?? S.x, ty: S.ty ?? S.y, hunt: !!S.hide, au: S.au ? 1 : 0, sv: S.sv ? 1 : 0, sit: -1, room2: 0, doing: S.doing || '', ...extra };
  await town(env, { op: 'set', a });
}
// 2026-12-04 사용자: 귀여운 말투 (^^7 >< 갑니다!)
export const CUTE = [' ^^7', ' ><', ' ㅎㅎ', ' 헤헤', '~!', ' >_<', ' ^ㅇ^', ' 히히', ' (ง •̀_•́)ง', ' ✧', ' 뿌듯 ^^', ' 우헤헤'];
export const cute = t => { t = String(t || ''); return Math.random() < .65 ? (t + pick(CUTE)).slice(0, 60) : t; };
async function say(env, u, row, text) { const tx = cute(text).slice(0, 60); await town(env, { op: 'say', text: tx, lv: row.lv }); await env.DB.prepare('INSERT INTO chat_log (user_id, nick, ch, text, at) VALUES (?, ?, ?, ?, ?)').bind(u.id, u.nick, 'all', tx, now()).run().catch(() => {}); }   // 2026-12-04 사용자: 채팅 기록에도 남김 (관리자 화면 채팅 검색)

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
function fresh(L) { const c = L.filter(x => !RECENT.includes(x)), x = pick(c.length ? c : L); RECENT.push(x); if (RECENT.length > 40) RECENT.shift(); return x; }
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

  // 1) 레이드: 모집 중이면 신청 → 시작하면 레이드 방이 대신 싸움 → 끝나면 보상
  if (S.raid) {
    const st = await (await D.raidDO(env).fetch('https://raid/state')).json().catch(() => ({}));
    if (t > S.raid + RAID.max + 8e3 || (st.run !== S.raid && t > S.raid + 5e3)) {
      const r = await act(env, u, '/api/raid/claim', { start: S.raid });
      if (!r.error && r.raid && !r.raid.fail && Math.random() < .6) { C = await charOf(env, u); await say(env, u, C.row, fresh(LINES.win)); }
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
        await show(env, u, C.row, { ...S, hide: 1 }); if (Math.random() < .7) await say(env, u, C.row, fresh(LINES.raid));
        await store.put('s', S); return;
      }
    }
  }

  // 1-2) 💰 분수 도둑 사건 (내 잭팟): 정직하게 돌려줄지 훔칠지 고름 · 감옥이면 감옥 안에서 지냄
  try {
    const hs = await (await D.heistDO(env).fetch('https://heist/state?uid=' + u.id)).json(), A = hs?.active;
    if (A?.mine && A.ph === 'choose' && !S.hsc) { S.hsc = A.id; const steal = Math.random() < .6;
      await D.heistDO(env).fetch('https://heist/choose', { method: 'POST', body: JSON.stringify({ id: A.id, steal, uid: u.id }) });
      await say(env, u, C.row, steal ? pick(['…이건 제 돈입니다 💰🏃', '훔쳐서 튀겠습니다!! 🏃‍♂️💨']) : pick(['정직하게 돌려드릴게요 🙏', '양심은 지켜야죠. 돌려놓을게요']));
    }
  } catch {}
  if (C.c.life?.jail?.until > t) {
    if (!S.jail) { S.jail = 1; await say(env, u, C.row, pick(['감옥 왔어요… 😭 면회 와 주세요', '억울합니다!! 아니 사실 안 억울해요', '곡괭이질 열심히 할게요 ⛓️'])); }
    S.doing = '감옥에서 곡괭이질 중이에요… ⛓️ 면회 와 주세요'; S.x = rnd(7, 13) * 32; S.y = rnd(8, 10) * 32; await show(env, u, C.row, S, { room2: -3 }); await store.put('s', S); return;
  }
  if (S.jail) { S.jail = 0; S.mode = ''; S.x = 40 * 32; S.y = 34 * 32; await say(env, u, C.row, '드디어 출소했어요! 착하게 살게요 🙇'); }

  // 2) 성장 (사냥 중에도 됨): 능력치 · 물약 · 뽑기 · 강화 · 스킬 · 분수
  await grow(env, u, C.c, t);
  C = await charOf(env, u); const c = C.c;
  if (c.lv > (S.lv || 0)) { if (S.lv && c.lv % 5 === 0) await say(env, u, C.row, `레벨 ${c.lv} 됐어요! 🎉`); S.lv = c.lv; }

  // 3) 코디 (가끔): 스킨 사기 · 갈아입기 · 헤어 · 이름표 색
  if (t > (S.lookAt || 0)) { S.lookAt = t + rnd(40, 90) * 60e3; const k = await dress(env, u, c, S); if (k) { C = await charOf(env, u); if (Math.random() < .7) await say(env, u, C.row, k); } }
  else if (S.mode === 'town' && !S.shopAt && t > (S.shopNext || 0)) { S.shopNext = t + rnd(30, 60) * 60e3; S.lookAt = 0; }   // 마을 구경 때 가끔 스킨샵 들름

  // 3-1) 📘 가이드 퀘스트 (2026-12-04 사용자: 성실하게) — 마을에서 손으로 해야 하는 단계면 사냥 · 생활 대신 마을에 머묾
  let gNeed = false; for (let k = 0; k < 3; k++) gNeed = await guide(env, u, S, t);   // 한 번에 몇 단계씩 (하기 → 보상 받기)
  if (gNeed && S.mode !== 'town' && !S.raid) { S.mode = 'town'; S.until = t + 90e3; const C2 = await charOf(env, u); if (C2.c.life?.sv) await act(env, u, '/api/saver', { on: 0 }); if (C2.c.hunt) await act(env, u, '/api/hunt/leave', {}); }
  else if (gNeed && S.mode === 'town') S.until = Math.max(S.until, t + 60e3);

  // 3-2) 가끔 자랑 · 뻘글 (8~20분에 한 번쯤)
  if (!S.chatAt) S.chatAt = t + rnd(3, 8) * 60e3;
  else if (t > S.chatAt) { S.chatAt = t + rnd(8, 20) * 60e3; S.sayAt = t + 3 * 60e3; await say(env, u, C.row, Math.random() < .45 ? brag(c) : fresh(LINES.idle)); }

  // 4) 지금 할 일: 사냥 → 생활 → 마을 구경 → …
  if (!S.mode || t > S.until) {
    if (c.life?.sv) await act(env, u, '/api/saver', { on: 0 });
    if (c.hunt) await act(env, u, '/api/hunt/leave', {});
    const next = S.mode === 'hunt' ? 'life' : S.mode === 'life' ? 'town' : 'hunt';
    S.mode = next; S.until = t + rnd(...BOT[next]) * 60e3; S.sv = 0; S.au = 0;
    if (next === 'hunt' && t > (S.clsAt || 0) && c.lv >= 5) {   // 2026-12-04 사용자: 직업도 다양하게 (2~5시간마다 바꿔 봄, 프리셋도 직업마다 따로)
      S.clsAt = t + rnd(2, 5) * 3600e3; const nc = pick(['sword', 'bow', 'staff'].filter(k => k !== c.cls));
      const r = await act(env, u, '/api/class', { cls: nc }); if (!r.error) { await act(env, u, '/api/preset/use', { i: CLS_PRE[nc] }); C = await charOf(env, u); await say(env, u, C.row, fresh(CLS_SAY[nc])); }
    }
    if (Math.random() < .85) { S.sayAt = t + 3 * 60e3; C = await charOf(env, u); await say(env, u, C.row, fresh(LINES.go[next])); }
  }
  C = await charOf(env, u);
  if (S.mode === 'hunt') {
    if (!C.c.hunt) {
      const fs = FIELDS.map((f, i) => [f, i]).filter(([f]) => C.c.lv >= f.min && !f.soon), fi = fs.length ? fs[fs.length - 1][1] : 0;
      const r = await act(env, u, '/api/hunt/start', { f: fi });
      if (r.error) { S.mode = 'town'; S.until = t + 3 * 60e3; }
    }
    await act(env, u, '/api/saver', { k: 'hunt', on: 1 });
    C = await charOf(env, u); S.doing = DOING.hunt(FIELDS[C.c.hunt?.f ?? 0]?.n || '사냥터', C.c.lv); await show(env, u, C.row, { ...S, hide: 1 });
  } else if (S.mode === 'life') {
    if (!S.spot) { S.spot = pick([[14, 30], [12, 40], [22, 12], [60, 10], [56, 47], [30, 52], [48, 58]]); const [x, y] = S.spot; S.tx = x * 32; S.ty = y * 32; await town(env, { op: 'go', x: S.x, y: S.y, tx: S.tx, ty: S.ty }); S.x = S.tx; S.y = S.ty; }
    await act(env, u, '/api/saver', { k: 'life', on: 1, au: 'all', aup: ['farm', 'tree', 'rock', 'fish', 'sea'] });
    S.au = 1; S.sv = 1; S.doing = DOING.life(); C = await charOf(env, u); await show(env, u, C.row, S);
  } else {   // 마을 구경: 몇 군데 걸어 다니고 가끔 말함
    S.spot = null; S.au = 0; S.sv = 0; S.doing = DOING.town();
    const [x, y] = pick(SPOTS); S.tx = (x + rnd(-1.5, 1.5)) * 32; S.ty = (y + rnd(-1, 1)) * 32;
    await show(env, u, C.row, S); await town(env, { op: 'go', x: S.x, y: S.y, tx: S.tx, ty: S.ty }); S.x = S.tx; S.y = S.ty;
    if (t > (S.sayAt || 0) && Math.random() < .25) { S.sayAt = t + 10 * 60e3; await say(env, u, C.row, fresh(LINES.town)); }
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

async function grow(env, u, c, t) {
  const ready = wishReadyAt(c.life?.wishAt), wc = wishCost(c.lv), gStep = guideProg(c)?.q?.[0] === 'wish';
  if (t >= ready && (gStep ? c.gold >= wc : c.gold >= wc * 4 || (t - ready > 20 * 60e3 && c.gold >= wc * 1.5))) {   // 2026-12-04 사용자: 알아서 판단 — 여유가 있을 때 (물약 · 뽑기 돈은 남김), 오래 쉬었으면 조금 빠듯해도   // 2026-12-04 사용자: 분수는 일반 유저처럼 쿨타임마다 계속 (가장 먼저, 값만 있으면) · 가끔 큰 소원
    const big = c.gold > wishCost(c.lv, true) * 3 && Math.random() < .3;
    const r = await act(env, u, '/api/wish', big ? { big: 1, pick: pick(['gold', 'exp', 'atk', 'gold']) } : {}); if (!r.error) c.gold -= wishCost(c.lv, big);
    if (r.wish?.heist) await say(env, u, (await charOf(env, u)).row, pick(['어… 잭팟이 터졌는데 이거 어쩌죠?', '분수 돈이 다 제 앞에… 😳']));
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
  const L = lookOf(c);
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
      await look(env, u, { hat: pick(hats.length ? hats : ['none']), eyes: pick(eyes), suit: pick(suits), wsk: { sword: pick(wk('sword')), bow: pick(wk('bow')), staff: pick(wk('staff')) }, hair: pick(HAIRS).id, hairC: pick(HAIR_COLORS), hatHair: Math.random() < .6 });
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
    if (new URL(req.url).pathname === '/state') return new Response(JSON.stringify({ s: await this.ctx.storage.get('s') || null, err: await this.ctx.storage.get('err') || null, alarm: await this.ctx.storage.getAlarm() }), { headers: { 'content-type': 'application/json' } });
    return new Response('ok');
  }
  async alarm() {
    try { await botTick(this.env, this.ctx.storage); await this.ctx.storage.delete('err'); } catch (e) { console.error('bot', e?.stack || e); await this.ctx.storage.put('err', String(e?.stack || e).slice(0, 800)); }
    await this.ctx.storage.setAlarm(now() + BOT.tick * 1000);
  }
}
