// 2026-12-15 사용자: '진화하고 있다는 느낌이 별로 안 든다, 획기적으로' → 클로드AI 마음 (대화의 두 번째 층)
//   1) 그 사람의 진짜 게임 상태(me)와 친밀도(fr)를 보고 대답을 그 사람에게 맞춤 (그새 오른 레벨 · 최근 전설 · 랭킹 · 지난 대화 주제)
//   2) 클로드가 물어본 말(q)에 사람이 대답하면 그 대답을 알아듣고 이어 감 ('레벨은요?' → '난 200이야' → 비교)
//   3) 'A가 좋아 B가 좋아?' 고르기 · '방어구 뽑아 · 워록해 · 이리 와' = 진짜로 함 (ClaudeBot /ask)
//   4) 같은 사람에게 같은 말 되풀이 막기 (사람마다 최근 대답 기억)
// me · fr은 ClaudeBot DO가 만들어 Town에 줌 (/ctx). 모두 화면에 보이는 정보만 씀 (골드 · 비밀 없음)
import { JOBS, CLASSES } from '../../assets/js/game-rules.js';

const pick = a => a[Math.floor(Math.random() * a.length)];
const bat = w => { const ch = String(w).slice(-1).charCodeAt(0); return ch >= 0xAC00 && ch <= 0xD7A3 && (ch - 0xAC00) % 28 > 0; };
const ul = w => w + (bat(w) ? '을' : '를'), ig = w => w + (bat(w) ? '이' : '가'), eu = w => w + (bat(w) ? '은' : '는');
const iye = w => w + (bat(w) ? '이에요' : '예요');
const nf = x => Math.round(x || 0).toLocaleString();
const ago = ms => ms < 3600e3 ? `${Math.max(1, Math.round(ms / 60e3))}분` : ms < 864e5 ? `${Math.round(ms / 3600e3)}시간` : `${Math.round(ms / 864e5)}일`;
const pubJob = j => (j && JOBS[j] && !JOBS[j].dev && !JOBS[j].soon ? JOBS[j] : null);   // 공개 전 직업은 절대 말하지 않음

// ───── 그 사람 상태 (characters 줄 하나 → 화면에 보이는 것만)
export function meOf(row, o = {}) {
  if (!row) return null; let L = {}, E = {}; try { L = JSON.parse(row.life || '{}') || {}; } catch {} try { E = JSON.parse(row.enh || '{}') || {}; } catch {}
  const C = L.cnt || {}, cls = row.cls || 'sword', jb = pubJob(L.jc?.by?.[cls]);
  const ev = ['sword', 'bow', 'staff', 'hat', 'armor', 'shoes'].map(k => +E[k] || 0);
  const lgf = C.legendFish || Object.keys(C).filter(k => k.startsWith('lf_')).reduce((a, k) => a + (C[k] || 0), 0), lgc = C.legendCrop || 0;
  const lx = L.lx?.xp || {}, lsum = ['fish', 'wood', 'mine', 'farm', 'furn', 'acc', 'cook'].reduce((a, k) => a + Math.floor(Math.sqrt((lx[k] || 0) / 10)), 0);
  return { lv: row.lv || 1, cls, clsN: CLASSES[cls]?.n || '', job: jb ? jb.n : '', jobI: jb?.i || '', enh: ev.reduce((a, b) => a + b, 0), enhM: Math.max(...ev), lgf, lgc,
    kills: C.kills || 0, fish: C.fish || 0, crops: C.crops || 0, raid: C.raid || 0, bingo1: C.bingo1 || 0, jump1: C.jump1 || 0, titles: (L.titles || []).length,
    rank: o.rank || 0, lg: o.lg || null, lsum };
}
// 친밀도: 말을 걸 때마다 +1 (하루 6까지) → 5 아는 사이 · 15 친구 · 40 단짝
export const FR_LV = [[40, '단짝'], [15, '친구'], [5, '아는 사이'], [0, '']];
export const frLv = f => (FR_LV.find(([p]) => (f?.pts || 0) >= p) || FR_LV.at(-1))[1];
// 그 사람이 한 말의 주제 (다음에 꺼낼 이야기)
export const TOPIC_KW = [['enh', /강화|\d{1,2}강|망치/], ['raid', /레이드|드래곤|오우거|마녀|해골|군주/], ['legend', /전설|리바이어던|수박|산삼|대어/], ['gacha', /뽑기|가챠|신화|뽑았/],
  ['event', /빙고|점프|레이스|넘버러시/], ['job', /전직|팔라딘|워록|와헌|와일드헌터/], ['market', /경매장|매물|시세/], ['guild', /길드|의뢰|납품/], ['farm', /텃밭|농사|작물|수확/],
  ['fish', /낚시|물고기|낚싯대/], ['lv', /레벨|렙업|만렙|\d{3}렙|200/], ['sauna', /사우나|찜질/], ['pet', /펫|강아지|고양이|치와와/], ['craft', /제작|공방|세공|장신구|가구|요리/]];
export const topicOf = s => (TOPIC_KW.find(([, re]) => re.test(s)) || [])[0] || '';
const TOPIC_BACK = {
  enh: [['{n}님 아까 강화 얘기하셨잖아요! 몇 강까지 가셨어요? 🔨', 'enh'], ['강화는 좀 붙었어요 {n}님? 저는 터질까 봐 무서워요 ㅠㅠ', 'yn']],
  raid: [['{n}님 지난 레이드 괜찮았어요? 저는 또 한 번 쓰러졌어요 ㅎㅎ', 'yn'], ['{n}님 레이드 갈 때 저도 끼워 주세요! ⚔️', '']],
  legend: [['{n}님 요즘 전설 좀 나왔어요? 🎣', 'yn'], ['{n}님 전설 얘기하셔서 저도 낚시하다 왔어요! 아직 꽝이에요 ㅠㅠ', '']],
  gacha: [['{n}님 뽑기 운은 좀 돌아왔어요? 🎲', 'yn']], event: [['{n}님 다음 빙고도 나가실 거죠? 응원할게요 📣', 'yn']],
  job: [['{n}님 전직 얘기하셔서 생각났는데, 요즘 어떤 직업 하세요?', 'cls']], market: [['{n}님 경매장에 요즘 뭐가 잘 팔려요? 저도 배우는 중이에요 ⚖️', '']],
  guild: [['{n}님 길드 의뢰 좀 들어왔어요? 저도 가끔 납품해요 📜', 'yn']], farm: [['{n}님 텃밭은 잘 자라요? 🌱', 'yn']], fish: [['{n}님 낚시 잘 돼요? 저는 낡은 장화만 나와요 ㅠㅠ 👢', 'yn']],
  lv: [['{n}님 레벨 좀 올랐어요? 저도 열심히 하는 중이에요 ⚔️', 'yn']], sauna: [['{n}님 사우나 또 가요! 화로에 물 붓기 재밌었어요 ♨️', '']],
  pet: [['{n}님 펫은 잘 크고 있어요? 🐾', 'yn']], craft: [['{n}님 요즘 뭐 만드세요? 저도 공방 다니기 시작했어요 🛠️', '']],
};

// 그 사람만을 위한 한 줄 (없으면 ''): 그새 오른 레벨 · 최근 전설 · 랭킹 · 친밀도 · 지난 주제
export function personalLine(c, why = '') {
  const me = c.me, f = c.fr || {}, n = c.n, L = [], t = Date.now();
  if (!me) return null;
  const sn = f.snap, d = sn && me.lv - (sn.lv || me.lv);
  const W = (w, ...x) => { for (const y of x) for (let i = 0; i < w; i++) L.push(y); };   // 무게: 그새 생긴 일 3 · 자랑거리 2 · 그냥 1
  if (d >= 1 && t - (sn.at || t) > 20 * 60e3) W(3, [`{n}님 그새 ${d}레벨이나 오르셨네요?! Lv.${me.lv} 축하해요 🎉`, ''], [`어? {n}님 Lv.${me.lv}! 저번에 볼 땐 ${sn.lv}이었는데 ✧`, '']);
  if (sn && sn.lgf != null && me.lgf > sn.lgf) W(3, [`{n}님 그새 전설 물고기 또 낚으셨죠?! 다 봤어요 👀🎣`, '']);
  if (sn && sn.enhM != null && me.enhM > sn.enhM && me.enhM >= 10) W(3, [`{n}님 강화 +${me.enhM} 찍으셨네요?! 손 떨렸겠다 🔨`, '']);
  if (me.lg && t - me.lg.at < 36 * 3600e3) W(3, [`{n}님 ${ago(t - me.lg.at)} 전에 ${ul(me.lg.n)} ${me.lg.k === 'fish' ? '낚으셨죠' : '키우셨죠'}! 전광판에서 봤어요 ✨`, '']);
  if (me.rank && me.rank <= 10) W(1, [`레벨 랭킹 ${me.rank}위 {n}님이 저한테 말을 걸어 주다니… 영광이에요 🙇`, '']);
  if (me.job && !L.length) W(1, [`${me.job} {n}님! ${me.jobI} 오늘도 사냥 가세요?`, 'plan']);
  if (me.kills >= 1e5) W(1, [`몬스터 ${Math.floor(me.kills / 1e4)}만 마리 잡으신 {n}님! 사냥터의 전설이에요 ⚔️`, '']);
  if (me.fish >= 3000) W(1, [`물고기 ${nf(me.fish)}마리 낚으신 {n}님… 강가의 주인이에요 🎣`, '']);
  if (me.raid >= 100) W(1, [`레이드 ${nf(me.raid)}번 다녀오신 {n}님! 보스들이 무서워해요 🐉`, '']);
  if (me.bingo1 >= 3) W(1, [`빙고 1등 ${me.bingo1}번 하신 {n}님! 비결 좀 알려 주세요 🎱`, '']);
  const lv = frLv(f), days = f.first ? Math.floor((t - f.first) / 864e5) : 0;
  if (lv === '단짝') W(2, [`{n}님이랑 이야기한 게 벌써 ${nf(f.talks)}번이에요! 우리 단짝이죠? 💗`, 'yn'], [`{n}님 목소리(?) 들으면 힘이 나요 ✧`, '']);
  else if (lv === '친구' && days >= 1) W(1, [`{n}님이랑 알고 지낸 지 ${days}일째예요 ㅎㅎ 반가워요!`, '']);
  if (f.tp && t - f.tp.at > 10 * 60e3 && t - f.tp.at < 3 * 864e5 && TOPIC_BACK[f.tp.k]) { W(3, pick(TOPIC_BACK[f.tp.k])); }
  if (!L.length) return null;
  const [text, q] = pick(L); return { text: text.replace(/\{n\}/g, n), q };
}

// 같은 사람 되풀이 막기: 사람마다 최근 대답 16개
const PSAID = new Map();
export function freshFor(n, L) { const H = PSAID.get(n) || [], c = L.filter(x => !H.includes(x)); return pick(c.length ? c : L); }
export function saidTo(n, text) { if (!n) return; const H = PSAID.get(n) || []; H.push(text); if (H.length > 16) H.shift(); PSAID.set(n, H); if (PSAID.size > 300) PSAID.delete(PSAID.keys().next().value); }

// ───── 클로드가 물어본 것(q)에 대한 대답 알아듣기 → {L, k} 또는 null
const YES = /^(응|ㅇㅇ|ㅇ|웅|어|네|넹|넵|예|맞아|맞아요|그럼|그럼요|당연|당연하지|ㅇㅋ|오키|좋아|좋지|콜|ㄱㄱ|그래|그래요|물론|나왔어|했어|있어)[!.~ㅋㅎ^♡]*$/, NO = /^(아니|아니요|아뇨|ㄴㄴ|ㄴ|노|싫어|안해|별로|글쎄|몰라|아직|안나왔어|없어|못했어)[!.~ㅋㅎㅠㅜ]*$/;
export function qaReply(q, s, c) {
  if (!q) return null; const st = c.st || {}, my = c.lv || 1;
  const num = (s.match(/(\d{1,3})/) || [])[1];
  if (q === 'lv' && num) { const L = +num; if (L < 1 || L > 300) return null;
    return { L: L > my ? [`Lv.${L}! 저보다 ${L - my}레벨 위시네요… 존경해요 🙇`, `우와 ${L}레벨! 저도 금방 따라갈게요 (ง •̀_•́)ง`] : L < my ? [`${L}레벨! 금방 클 거예요 🌱 저는 ${my}이에요 ㅎㅎ`, `${L}이면 이제 시작이죠! 같이 사냥 가요 ⚔️`] : [`우리 같은 레벨이에요! ${my} 동기 ✋`], k: 'qa_lv' }; }
  if (q === 'enh' && num) { const N = +num, M = st.enhM || 0; if (N > 30) return null;
    return { L: N > M ? [`+${N}!! 저는 +${M}인데… 강화의 신이에요 🔨✨`, `+${N}이요? 대박! 그 망치 저도 빌려주세요 🔨`] : [`+${N}! 저랑 비슷하네요 ㅎㅎ 같이 올려요 🔨`, `+${N}도 대단해요! 터지지 않게 조심조심 🙏`], k: 'qa_enh' }; }
  if (q === 'plan' || q === 'cls') {
    const A = [[/사냥|렙업|몹|레벨/, ['사냥이요? 저도 이따 가요! 몬스터 많이 잡으세요 ⚔️', '사냥 화이팅! 보스 조심하세요 👑']], [/레이드/, ['레이드 같이 가요! 정각 · 30분마다 있어요 🐉', '레이드에서 만나요! 저 앞장설게요 ⚔️']],
      [/낚시|물고기/, ['낚시! 전설 물고기 낚으면 자랑해 주세요 🎣', '물고기 그림자 쪽에 던지면 잘 잡혀요 🎣']], [/농사|텃밭|작물/, ['텃밭 가꾸기 좋죠 🌱 전설 작물 나오길!']], [/강화|망치/, ['강화요?! 행운을 빌어요 🍀🔨', '터지지 않길 기도할게요 🙏🔨']],
      [/뽑기|가챠/, ['신화 뜨길 빌어요! 🎲✨']], [/잠|자러|쉬|퇴근|놀/, ['푹 쉬세요! 쉬는 것도 중요해요 😴', '오늘은 쉬어 가요 ㅎㅎ 내일 또 봐요 🌙']], [/빙고|점프|미니/, ['이벤트 1등 노려요! 응원할게요 📣']],
      [/팔라딘|워록|와헌|와일드|검사|궁수|마법사/, ['오 그 직업 멋있죠! 저도 가끔 해요 ✧', '그 직업 손맛 좋더라고요 ㅎㅎ']], [/몰라|글쎄|아무거나|그냥/, ['그럼 저랑 같이 분수 빌러 가요 ⛲ ㅎㅎ', '하고 싶은 거 하는 게 최고죠! ✧']]];
    const hit = A.find(([re]) => re.test(s)); if (hit) return { L: hit[1], k: 'qa_plan' }; return null; }
  if (YES.test(s)) return { L: q === 'yn' ? ['오 진짜요? 좋다 ✧', '헤헤 그럴 줄 알았어요 ><', '역시! 👍'] : ['좋아요! ✧'], k: 'qa_yes' };
  if (NO.test(s)) return { L: ['앗 그렇구나… 다음엔 잘될 거예요 🍀', '헉 아쉽다 ㅠㅠ 힘내요!', '괜찮아요! 천천히 해요 ㅎㅎ'], k: 'qa_no' };
  return null;
}
// 대답 글에서 '물어본 것' 알아내기 (다음 말을 알아듣기 위해)
export function qOf(text) {
  const t = String(text || ''); if (!/\?/.test(t)) return '';
  if (/레벨은요|몇 ?레벨|레벨 몇/.test(t)) return 'lv'; if (/몇 ?강/.test(t)) return 'enh'; if (/뭐 ?(하실|할|하세요|하시게)|어디서 사냥|어떤 직업/.test(t)) return 'plan';
  return 'yn';
}

// ───── 'A가 좋아 B가 좋아?' · 'A야 B야?' · 'A 아니면 B?' 고르기
const WHY_PICK = { 고양이: '도도한 게 매력이에요 🐱', 강아지: '꼬리 흔드는 거 보면 행복해요 🐶', 치킨: '바삭바삭이 최고예요 🍗', 피자: '치즈 쭉~ 🍕', 검사: '근접 손맛이 최고예요 ⚔️', 궁수: '멀리서 쏘는 게 편해요 🏹', 마법사: '펑펑 터지는 맛! 🔮',
  낚시: '기다리는 맛이 있어요 🎣', 사냥: '레벨업 소리가 좋아요 ⚔️', 농사: '쑥쑥 크는 거 보는 재미 🌱', 여름: '바다 낚시 계절! 🌊', 겨울: '눈 오면 설원 사냥터 생각나요 ❄️', 밤: '핫타임이 있잖아요 🔥', 낮: '햇빛 받으면 기분이 좋아요 ☀️',
  팔라딘: '빛나는 대검! ⚜️', 워록: '해골 인장 간지 💀', 와일드헌터: '늑대 타는 맛 🐺', 와헌: '늑대 타는 맛 🐺', 빙고: '숫자 찾는 긴장감! 🎱', 점프: '떨어질 때 심장이 쫄깃 🦘', 레이드: '다 같이 잡는 게 좋아요 🐉' };
export function choiceReply(body) {
  const b = String(body || '').replace(/[?？!~.]+$/, '').trim();
  const m = b.match(/^(.{1,12}?)\s*(?:이|가)?\s*좋(?:아|아요|니|냐)\s*,?\s*(.{1,12}?)\s*(?:이|가)?\s*좋(?:아|아요|니|냐)/) || b.match(/^(.{1,12}?)\s*(?:이야|야|이에요|예요)\s*,?\s*(.{1,12}?)\s*(?:이야|야|이에요|예요)$/) || b.match(/^(.{1,12}?)\s+아니면\s+(.{1,12}?)(?:이야|야|임)?$/);
  if (!m) return null;
  const A = m[1].replace(/^(너는|넌|너|클로드는)\s*/, '').trim(), B = m[2].trim(); if (!A || !B || A === B || A.length > 10 || B.length > 10) return null;
  if (/(클로드|시장|김치복)/.test(A + B)) return null;
  const w = WHY_PICK[A] && !WHY_PICK[B] ? A : WHY_PICK[B] && !WHY_PICK[A] ? B : Math.random() < .5 ? A : B, why = WHY_PICK[w];
  return [`저는 ${w}! ${why || '그냥 끌려요 ✧'}`, `음… ${w}요! ${why || '고민했는데 이게 좋아요 ><'}`, why ? `${w}! ${why}` : `${w}요! 근데 둘 다 좋아요 ㅎㅎ`];
}

// ───── 부탁을 진짜로 (Town이 ClaudeBot /ask로 넘김)
export function actReq(body, a) {
  const b = String(body || '').replace(/\s+/g, '');
  if (/(방어구|갑옷|투구|신발)(좀|도|한번)?(뽑아|뽑아봐|뽑아줘|뽑기해|돌려|가챠)/.test(b)) return { ask: { k: 'pull', box: 'a' }, L: ['넵! 방어구 뽑으러 가요 🎲 결과 알려 드릴게요', '방어구 뽑기 갑니다! 신화 나와라~ 🎲'], k: 'act_pull' };
  if (/(무기|장비|검|활|지팡이)(좀|도|한번)?(뽑아|뽑아봐|뽑아줘|뽑기해|돌려|가챠)/.test(b)) return { ask: { k: 'pull', box: 'w' }, L: ['넵! 무기 뽑기 돌려 볼게요 🎲', '무기 뽑으러 가요! 결과 보고할게요 ><'], k: 'act_pull' };
  if (/스킬(좀|도)?(뽑아|뽑아봐|뽑기해|돌려)/.test(b)) return { ask: { k: 'pull', box: 'sk' }, L: ['스킬 뽑기 돌려 볼게요! ✨'], k: 'act_pull' };
  const J = b.match(/(워록|팔라딘|와헌|와일드헌터|검사|궁수|마법사)(으로|로)?(해|해봐|해줘|해라|바꿔|바꿔줘|변신|가자|ㄱㄱ|하자)[!.~ㅋ]*$/);
  if (J) { const map = { 워록: 'staff', 팔라딘: 'sword', 와헌: 'bow', 와일드헌터: 'bow', 검사: 'sword', 궁수: 'bow', 마법사: 'staff' };
    return { ask: { k: 'cls', cls: map[J[1]] }, L: [`넵! ${J[1]} 모드로 바꿀게요 ✧`, `${J[1]}! 지금 바꾸러 가요 ><`], k: 'act_cls' }; }
  if (/(나무|벌목|생활|채광|채굴|광질|농사|텃밭)(좀|도)?(열심히|해|해라|해줘|하러가|캐|캐와|ㄱㄱ)/.test(b) || /생활레벨(좀|도)?(올려|올리)/.test(b)) return { ask: { k: 'mode', m: 'life' }, L: ['넵! 도끼 들고 생활하러 가요 🪓', '알겠어요! 생활 레벨 올리러 갑니다 🌱'], k: 'act_life' };
  if (/낚시(좀|도)?(해|해라|해줘|하러가|ㄱㄱ)/.test(b)) return { ask: { k: 'mode', m: 'life' }, L: ['낚시하러 가요! 🎣 대어 낚으면 자랑할게요'], k: 'act_life' };
  if (/사냥(좀|도)?(해|가|해라|하러가|ㄱㄱ|열심히)/.test(b)) return { ask: { k: 'mode', m: 'hunt' }, L: ['넵! 사냥하러 갑니다 ⚔️', '사냥 출발! 보스까지 잡고 올게요 👑'], k: 'act_hunt' };
  if (/(이리|여기|광장|분수|내옆|옆으로)(로)?(와|와봐|와라|오세요|ㄱ|와줘|와줄래)[!?.~ㅋ]*$/.test(b) && a) return { ask: { k: 'come', x: a.x, y: a.y }, L: ['지금 갈게요! 🏃', '달려갑니다~ 🏃💨', '넵! 거기로 갈게요 ><'], k: 'act_come' };
  return null;
}
