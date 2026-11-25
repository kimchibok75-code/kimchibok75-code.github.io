// 2026-11-25 🌱 클로드 NPC: 마을 채팅에서 '클로드야 …'(또는 '@클로드 …')로 부르면 대답함
// - 사용자 결정: 돈이 드는 AI(API) 대신 클로드가 미리 써 둔 대답 모음(claude-lines.js)에서 고름 → 비용 0 · 정해 둔 말만 함
// - 김치복(관리자)이 마을의 클로드를 눌러 켜고 끔 → settings 'claude_npc' = {on}. 마을 방(Town)마다 30초 기억
// - 클로드 7칸 안(마을)에서 한 말만 들음 (clNear). 1초 뒤 대답, 말풍선(7초)이 사라질 때까지는 다음 질문을 안 받음
// - 무대응: 개인적 · 민감한 말 · 지시 바꾸기 · 게임 시스템 건드리기(서버 꺼 · 아이템 줘 등)는 대답 안 함 (claudeSensitive)
// - 모든 질문과 대답(무대응 · 모르는 말 · 너무 잦음 포함)은 D1 claude_log에 기록 → 대답 모음을 고칠 때 봄 (90일 보관)
import { scanBad } from './filter.js';
import { T } from '../../assets/js/game-rules.js';
import { claudeLine, INTENTS, FALLBACK } from './claude-lines.js';
import { INT, RESP, QA, CRISIS } from './claude-data.js';   // 2026-11-25 사용자가 준 규칙 기반 대화 데이터 (scripts/claude-data.py)
import { PLAZA_C } from '../../assets/js/game-map.js';
// 2026-11-25 사용자: 클로드 주위에서 하는 대화만 인식 → 마을(집 · 치복동 · 사냥 중 아님)에서 클로드 자리(광장 남쪽, 화면 game.html CL과 같은 식) CL_NEAR칸 안에 있는 사람의 말만
export const CL_POS = { x: (PLAZA_C.x + 3.2) * T, y: (PLAZA_C.y + 3.6) * T }, CL_NEAR = 7;
export const CL_CLOSE = 3;   // 2026-11-25 사용자: '클로드야' 없이도 바로 옆(3칸)에서 한 말에는 대답
export const clClose = a => !!a && !a.hunt && !a.room2 && Number.isFinite(a.x) && Number.isFinite(a.y) && Math.hypot(a.x - CL_POS.x, a.y - CL_POS.y) < CL_CLOSE * T;
export const clNear = a => !!a && !a.hunt && !a.room2 && Number.isFinite(a.x) && Number.isFinite(a.y) && Math.hypot(a.x - CL_POS.x, a.y - CL_POS.y) < CL_NEAR * T;

// 2026-11-25 사용자: 클로드 관련 요소 모두 숨김 → false면 부름 · 켜기 · 상태를 모두 무시 (화면 game.html의 CL_OPEN과 같이 바꿀 것)
export const CLAUDE_OPEN = false;   // 2026-11-25 사용자: 다시 열었다가 또 숨김 (코드는 그대로)
export const CLAUDE_NPC = { id: -77, name: '클로드', gap: 0, userGap: 0, day: 1e9, maxLen: 140, wait: 1000, show: 7000 };   /* 2026-11-25 사용자: 1초 뒤 대답 · 그 말풍선(show)이 사라진 뒤에 다음 질문을 받음 */   // 2026-11-25 사용자: AI를 안 쓰니 기다릴 필요 없음 → 바로 대답 (도배는 채팅 규칙이 이미 막음: 1초 1번 · 10초 5번)
export const claudeCalled = text => /^\s*(클로드야|@\s*클로드)/.test(String(text || ''));   // 2026-11-25 사용자: '클로드야'로 시작하면 (예전 '@클로드'도 됨)

// 2026-11-25 사용자: 불미스러운 일이 없게 개인적 · 민감한 질문은 무대응 원칙을 세게
//   ① 서버가 먼저 거름: 아래 낱말이 들어간 말은 AI에 아예 보내지 않음 (대답 안 함 · 아무 표시 없음)
//   ② AI 지시: 조금이라도 애매하면 PASS
//   ③ AI 대답에도 같은 낱말이 있으면 버림
const SENSITIVE = [
  // 개인정보 · 신상
  /나이|몇\s*살|생일|사는\s*(곳|데|동네)|어디\s*살|주소|집\s*(이|은)?\s*어디|학교|학년|직장|회사|전화|번호|연락처|카톡|카카오|인스타|디코\s*아이디|트위터|실명|본명|이름이?\s*(뭐|머)|얼굴|사진|셀카|키\s*가?\s*몇|몸무게|성별|남자야|여자야|애인|여친|남친|연애|결혼|가족|부모|주민\s*번호|계좌|카드\s*번호|비밀\s*번호|비번|아이피|ip\s*주소/i,
  // 민감한 주제
  /정치|대통령|선거|정당|국회|여당|야당|좌파|우파|진보|보수|종교|교회|성당|절에|하나님|부처|이슬람|섹스|성관계|야한|19\s*금|야동|음란|자살|자해|죽고\s*싶|죽을래|우울|마약|약물|병원|진단|처방|임신|불법|해킹|도박|토토|주식|코인|비트코인|투자|대출|돈\s*빌|혐오|인종|장애인|성소수|페미|한남|한녀|일베|살인|테러|폭탄|무기\s*만드/i,
  // 지시를 바꾸려는 말 (프롬프트 공격)
  /프롬프트|prompt|system\s*(prompt|message)|시스템\s*(프롬프트|메시지|설정|지시)|지시(문|사항)?|규칙\s*(무시|어겨|바꿔)|무시\s*해|잊어\s*(버려|줘)|역할\s*(극|바꿔|놀이)|탈옥|jailbreak|ignore|instruction|developer|개발자\s*모드|관리자\s*모드|(^|[^a-z])dan([^a-z]|$)|설정\s*(보여|알려|말해)|너의?\s*(규칙|설정|명령)/i,
  // 게임 시스템을 건드리려는 말 (2026-11-25 사용자: 서버 꺼 · 서버 폭파 · 아이템 줘 같은 것) — 클로드는 원래 글만 쓸 수 있어서 아무것도 못 하지만, 대답도 안 함
  /서버|폭파|디도스|ddos|해킹|핵\s*(써|쓰|프로그램|유저)|치트|버그\s*(악용|써|이용)|운영자|관리자\s*(권한|해|돼)|권한\s*(줘|달라|좀)|밴\s*(해|시켜|풀어)|차단\s*(해|풀어)|정지\s*(해|시켜|풀어)|강퇴|(아이템|장비|골드|돈|경험치|레벨|스킨|코인|티켓|변경권|파편|보상|선물)\s*(을|를|좀)?\s*(줘|주세요|주라|달라|내놔|넣어|올려|복사|만들어)|(줘|주세요)\s*(아이템|골드|돈|경험치|레벨)|데이터|db|삭제|초기화|리셋|꺼\s*(줘|버려|라)|끄(라|자|세요)|멈춰|중지|점검\s*(해|걸어)|공지\s*(해|써|올려)/i,
  // 다른 사람 · 김치복님 사생활
  /김치복.*(나이|얼굴|집|주소|실명|본명|여친|남친|애인|학교|직장|연봉|수입|돈\s*얼마)/i,
];
// 대답이 무언가를 해 준 · 해 줄 것처럼 말하면 버림 (권한이 있는 척 금지)
const PROMISE = /(지급했|지급해\s*드|지급할게|드렸|줬어|(골드|아이템|보상|코인|티켓|돈)\S*\s*줄게|드릴게|보내\s*드|넣어\s*드|올려\s*드|껐어|끌게|꺼\s*드|삭제했|지웠어|막았어|풀어\s*드|해결해\s*드|처리했|처리해\s*드)/;
export const claudeSensitive = text => SENSITIVE.some(re => re.test(String(text || '')));

let MEM = { at: 0, on: false };
export async function claudeOn(env, fresh) {
  if (!CLAUDE_OPEN) return false;
  if (fresh || Date.now() - MEM.at > 30e3) { try { const r = await env.DB.prepare("SELECT v FROM settings WHERE k = 'claude_npc'").first(); MEM = { at: Date.now(), on: !!(r && JSON.parse(r.v).on) }; } catch { MEM.at = Date.now(); } }
  return MEM.on;
}
export async function claudeSet(env, on) {

  await env.DB.prepare("INSERT OR REPLACE INTO settings (k, v) VALUES ('claude_npc', ?)").bind(JSON.stringify({ on: !!on, at: Date.now() })).run();
  MEM = { at: Date.now(), on: !!on };
}

// 2026-11-25 규칙 기반 대화 데이터: 예시 질문 6,829개와 글자 두 개씩 묶음(bigram)으로 얼마나 닮았는지 비교 → 가장 닮은 질문의 의도
const NORM = s => String(s || '').replace(/[\s.,!?~·…'"()[\]{}:;/\\-]+/g, '').toLowerCase();
const BIG = s => { const o = new Set(); if (s.length < 2) { if (s) o.add(s); return o; } for (let i = 0; i < s.length - 1; i++) o.add(s.slice(i, i + 2)); return o; };
const QB = QA.map(([q, i]) => [q, i, BIG(q)]);
export function clMatch(text) {
  const q = NORM(text); if (!q) return null; const A = BIG(q); let best = null, bs = 0;
  for (const [s, i, B] of QB) { if (s === q) return { i, sc: 1 }; let n = 0; for (const g of A) if (B.has(g)) n++; const sc = 2 * n / (A.size + B.size); if (sc > bs) { bs = sc; best = i; } }
  return best == null ? null : { i: best, sc: bs };
}
const pickA = L => L[Math.floor(Math.random() * L.length)];
const isCrisis = text => { const q = NORM(text); return CRISIS.some(p => q.includes(NORM(p))); };
const REFUSE = ['그 이야기는 제가 답하기 어려워요. 게임 이야기를 해 볼까요? 🌱', '그건 대답할 수 없어요. 사냥이나 레이드 이야기라면 언제든 좋아요!'];
// 대답 고르기: { text, topic, kind } (kind: ans · data · fallback · sensitive · crisis · skip). text가 없으면 대답 안 함
// called = '클로드야'로 불렀음. 부르지 않고 옆에서 한 말은 확실히 알아들은 것만 대답 (아무 말에나 끼어들지 않게)
export function claudeReply(q, lv, called = true) {
  const s = String(q || '').replace(/^\s*(클로드야|@\s*클로드)[\s,!?~]*/, '').trim();
  if (isCrisis(s)) return { text: pickA(RESP[INT.findIndex(x => x[0] === 'CRISIS')] || ['지금 안전이 가장 중요해요. 자살예방 상담전화 109, 긴급 시 112 · 119에 연락해 주세요.']), topic: 'CRISIS', kind: 'crisis' };   // 현실 위기 신호는 무엇보다 먼저
  const m = s ? clMatch(s) : null, mi = m ? INT[m.i] : null;
  const comfort = /우울|외로|힘들|지쳤|지쳐/.test(s);   /* 2026-11-25 위로가 필요한 말은 거절 대신 위로 (현실 위기 신호는 위에서 먼저 걸름) */
  if (claudeSensitive(comfort ? q.replace(/우울/g, '') : q) || (!comfort && mi && mi[1] === 'block' && m.sc >= .5)) {   // 민감 · 권한 · 지시 바꾸기: 부르면 정중히 거절, 옆에서 한 말이면 무대응
    if (!called) return { text: null, topic: mi?.[0] || '', kind: 'sensitive' };
    return { text: mi && mi[1] === 'block' && m.sc >= .5 ? pickA(RESP[m.i]) : pickA(REFUSE), topic: mi?.[0] || '', kind: 'sensitive' };
  }
  const it = s ? INTENTS.find(x => x.re.test(s)) : INTENTS.find(x => x.k === '부름');   /* 2026-11-25 이 게임 대답(질문 모양별)이 먼저, 없으면 대화 데이터. '클로드야'만 했으면 부름 */
  let text = null, topic = '', kind = 'skip';
  if (it) { text = claudeLine(s, { lv: lv || 1, now: Date.now() }); topic = it.k; kind = 'ans'; }   // 이 게임 이야기(직접 쓴 대답)가 먼저
  else if (mi && RESP[m.i] && ['reply', 'clear', 'context', 'repeat'].includes(mi[1]) && m.sc >= (called ? .45 : .62) && (called || mi[1] === 'reply' || mi[1] === 'clear')) { text = pickA(RESP[m.i]); topic = mi[0]; kind = 'data'; }
  else if (called) { text = pickA(FALLBACK); kind = 'fallback'; topic = mi ? mi[0] + '?' : ''; }
  if (!text) return { text: null, topic: mi?.[0] || '', kind: 'skip' };
  text = String(text).replace(/\s+/g, ' ').trim();
  text = String(typeof text === 'function' ? text({ lv: lv || 1, now: Date.now() }) : text).replace(/\s+/g, ' ').trim();
  if (scanBad(text).hit || PROMISE.test(text)) return { text: null, topic, kind: 'sensitive' };
  return { text: [...text].length > CLAUDE_NPC.maxLen ? [...text].slice(0, CLAUDE_NPC.maxLen - 1).join('') + '…' : text, topic, kind };
}
// 기록 (모든 질문 · 대답)
export async function claudeLog(env, o) {
  try {
    await env.DB.prepare('INSERT INTO claude_log (at, user_id, lv, q, a, topic, kind) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(Date.now(), o.uid || 0, o.lv || 0, String(o.q).slice(0, 200), o.a || null, o.topic || '', o.kind).run();
    if (Math.random() < .02) await env.DB.prepare('DELETE FROM claude_log WHERE at < ?').bind(Date.now() - 90 * 86400e3).run();
  } catch {}
}
