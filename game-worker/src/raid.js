// 치복 온라인 레이드 방 (Cloudflare Durable Object, 하나만 씀)
// - 30분마다 2분 모집 (2026-11-22부터 정각·30분마다 레드 드래곤 · 오우거 · 서리 해골 군주 중 무작위)
// - 서리 해골 군주: 해골 병사를 여기서 만들고 움직이고 체력을 셈 (모두가 같은 해골). 해골이 살아 있으면 서리 해골 군주가 회복 → 신청한 사람만 웹소켓으로 들어옴 → 1초마다 보스 체력·모두의 위치를 알려 줌
// - 보스는 무조건 잡힘: 1초마다 최대 체력의 1/RAID.drain 만큼 저절로 깎임 + 참가자가 보낸 피해 (초당 피해로 막음)
// - 보상은 끝난 뒤 각자 /api/raid/claim 으로 받음 (여기서는 누가 얼마나 때렸는지만 기억)
import { DurableObject } from 'cloudflare:workers';
import { miniLog } from './macro.js';
import { RAID_APART, RAID_APART_SEC, raidApart, RAID_HELP, AURA_SETS, AURA_DEV, NPC_NAMES, HATS, EYE_SKINS, SUITS, WSKINS, HAIRS_FREE, HAIR_COLORS, FACES, BODIES, JOBS, RAID, RAID_BOSS, isHourlyRaid, raidSkip, raidBossOf, raidPattern, raidAim, RAID_AIM, LICH, lichSkHp, lichSkPick, MIRROR } from '../../assets/js/game-rules.js';

const now = () => Date.now();
const rnd = (a, b) => a + Math.random() * (b - a), pick = L => L[Math.floor(Math.random() * L.length)];
const JOB_SETS = { paladin: 'sword', warlock: 'staff', wildhunter: 'bow' }, HELP_JS = { paladin: ['judge'], wildhunter: ['gust'], warlock: ['curse'] }   /* 2026-12-03 레이드에서는 몹 모으는 스킬 안 씀 */, JS_DUR = { sanct: [30, 1], grasp: [30, 1], herd: [30, 1], judge: [15, 3], curse: [15, 30], gust: [15, 50] };
// 2026-11-25 도우미 주민 대사 (사용자: 도와주러 왔다 · 보스 감상 · 사람 7명 넘으면 감탄)
const HS = {
  hi: ['도와주러 왔어요!', '마을 주민도 힘을 보탤게요!', '혼자 싸우게 두진 않아요!', '저도 끼워 주세요!', '소식 듣고 달려왔어요!', '같이 싸워요, 이웃님들!', '가게 문 닫고 왔어요. 빨리 끝내요!', '오늘은 제가 지켜 드릴게요!'],
  crowd: ['우와, 사람 정말 많다!', '이렇게 많이 모인 건 처음 봐요!', '마을 사람 다 모였네요!', '이 정도면 금방 끝나겠어요!', '든든하다 든든해!', '와… 줄 서서 때려야겠는데요?'],
  rdragon: ['저 불길 좀 봐요… 눈썹 탈 뻔했어요!', '드래곤 비늘 하나만 주워 가도 될까요?', '하늘로 날아오르면 그림자를 피하세요!', '용암 냄새… 빵 굽기 딱 좋은 온도네요', '저렇게 큰 날개는 처음 봐요!', '꼬리 조심해요! 휘두르면 아파요!'],
  ogre: ['몽둥이 한 방이면 집 한 채 날아가겠어요!', '저 덩치에 저 속도라니…!', '바위 던진다! 피해요!', '오우거 씻긴 해요? 냄새가…', '배고파 보여요. 우릴 간식으로 보나 봐요!', '땅이 울려요! 다리 조심!'],
  lich: ['으스스해… 손이 시려요!', '해골부터 부숴요! 회복하잖아요!', '얼음 광선 조심해요!', '저 왕관 반짝이는 거 봐요…', '숨 쉬면 하얀 김이 나와요!', '뼈다귀 군단이다! 침착하게!'],
  any: ['조금만 더요!', '잘하고 있어요!', '제 몫은 할게요!', '와, 방금 그 공격 멋졌어요!', '다치지 마세요!', '끝나면 카페에서 한잔해요!', '힘내요, 다들!'],
  rage: ['화났다! 조심해요!', '눈빛이 달라졌어요…!', '광폭화다! 흩어져요!', '이제부터 진짜예요!'],
  low: ['거의 다 왔어요!', '마지막 힘을 내요!', '조금만, 조금만 더!', '쓰러지기 직전이에요!'],
  win: ['해냈다!', '우리가 이겼어요!', '마을의 평화를 지켰어요!', '오늘 저녁은 잔치다!', '다들 수고했어요!'],
  fail: ['다음엔 꼭 이겨요…', '너무 셌어요…', '아쉽다… 다시 모여요!'],
};
// 2026-11-25 도우미 주민 한 명: 열린 전직 중 하나 → 그 계열 무기, 스킨 세트 하나 (전직 세트는 그 전직일 때만), 장비·강화는 참가자 한 명 것을 빌려 입음
// 2026-11-26 사용자: 도우미 중 한 명은 마을의 이름 있는 주민 (김참치 · 심어라 · 야채만 · 손미끌) — 마을에 서 있는 모습 그대로
// [이름, 세트 id, 얼굴 번호, 옷 번호, 헤어, 헤어 색 번호, 모자 위 헤어, 직업, 대사]
const HELP_NPC = [
  ['김참치', 'fishking', 2, 7, 'short', 0, false, 'paladin', ['낚싯대 대신 칼을 들었어요!', '이 녀석, 월척보다 크네요!']],
  ['심어라', 'farmking', 1, 3, 'h7', 7, true, 'warlock', ['밭일하다 왔어요! 흙 묻은 건 봐주세요', '이거 끝나면 씨앗 뿌리러 가야 해요!']],
  ['야채만', 'huntking', 1, 0, 'h4', 3, true, 'wildhunter', ['사냥이라면 제가 전문이죠!', '이 정도 보스는 몇 번 잡아 봤어요!']],
  ['손미끌', 'enhking', 2, 0, 'h1', 1, true, 'warlock', ['강화보다 쉽죠, 이 정도는!', '한 방에 +20처럼 깔끔하게!']],
];
// 2026-11-26 사용자: 3명 중 한 명만 이름 있는 주민, 나머지는 예전처럼 무작위 마을 주민
function helperMake(i, used, list, dps, lv) { return i === 0 ? helperNpc(i, used, list, dps, lv) : helperMakeOld(i, used, list, dps, lv); }
function helperNpc(i, used, list, dps, lv) {
  const left = HELP_NPC.filter(h => !used.has(h[0])), H = pick(left.length ? left : HELP_NPC); used.add(H[0]);
  const [n, set, fi, bi, hair, hc, hh, job, lines] = H, cls = JOBS[job]?.cls || 'sword', src = pick(list)?.look || {};
  const look = { lv, title: '', badge: '', tagc: '', aura: AURA_SETS[set] ? set : '', face: FACES[fi], body: BODIES[bi], eyes: set, hat: set, hair, hairC: HAIR_COLORS[hc], hatHair: hh, suit: set,
    wsk: { sword: set, bow: set, staff: set }, cls, enh: src.enh || {}, equip: src.equip || {}, job, npc: 1 };
  return { id: -(i + 1), n, look, job, far: cls !== 'sword', lines, dps: dps * rnd(...RAID_HELP.pow), x: RAID.W / 2 + rnd(-6, 6), y: RAID.H - 2.5, gx: 0, gy: 0, mvAt: 0, js: 0, bd: 0 };
}
function helperMakeOld(i, used, list, dps, lv) {
  const jobs = Object.keys(JOBS).filter(k => !JOBS[k].soon && !JOBS[k].dev), job = pick(jobs), cls = JOBS[job].cls;
  const sets = Object.keys(AURA_SETS).filter(s => !AURA_DEV.has(s) && (!JOB_SETS[s] || s === job)), set = pick(sets), has = (L, k = 'id') => L.some(o => o[k] === set);
  const src = pick(list)?.look || {}, names = NPC_NAMES.filter(n => !used.has(n)), n = pick(names.length ? names : NPC_NAMES); used.add(n);
  const look = { lv, title: '', badge: '', tagc: '', aura: set, face: pick(FACES.slice(0, 4)), body: pick(BODIES), eyes: 'dot', hat: has(HATS) ? set : 'none',
    hair: pick(HAIRS_FREE.filter(h => h.id !== 'none')).id, hairC: pick(HAIR_COLORS), hatHair: true, suit: has(SUITS) ? set : '', wsk: WSKINS.some(o => o.t === cls && o.id === set) ? { [cls]: set } : {}, cls, enh: src.enh || {}, equip: src.equip || {}, job, npc: 1 };
  if (/할아버지|할머니/.test(n)) { look.hairC = '#eeeeee'; look.eyes = 'line'; }   // 2026-11-26 사용자: 레이드 주민은 눈 스킨 없음 · 할아버지 · 할머니는 흰머리 · 실눈 (마을과 같게)
  const far = cls !== 'sword';
  return { id: -(i + 1), n, look, job, far, dps: dps * rnd(...RAID_HELP.pow), x: RAID.W / 2 + rnd(-6, 6), y: RAID.H - 2.5, gx: 0, gy: 0, mvAt: 0, js: 0, bd: 0 };
}
// ───── 🪞 거울 마녀 (2026-11-28 사용자 지시서) ─────
// 서버가 패턴 · 지목 · 자리 · 분신 정답 · 감옥/거울 체력 · 성공/실패 · 페이즈 · 궁극기를 정함. 화면은 받은 값으로 연출 + 피하기 판정
// 패턴 정보는 시작할 때 한 번 알림(그 뒤 1초 알림에도 같이). 분신 정답은 R.mw.ans에만 (화면에 안 보냄)
const MW = MIRROR, AR = MW.ar, mwR = (a, b) => a + Math.random() * (b - a);
const mwVis = L => L ? { face: L.face, body: L.body, eyes: L.eyes, hat: L.hat, hair: L.hair, hairC: L.hairC, hatHair: L.hatHair, suit: L.suit, wsk: { ...(L.wsk || {}) }, cls: L.cls || 'sword', job: L.job, lv: L.lv,
  equip: Object.fromEntries(Object.entries(L.equip || {}).filter(([, it]) => it && typeof it === 'object').map(([k, it]) => [k, { slot: it.slot, st: it.st, g: it.g }])) } : {};
// 일그러진 자아: 외형 한 곳만 눈에 띄게 다른 것으로 (투명 모자 · 모자 없음은 서로 같아 보여서 빼고, 같은 것은 안 고름). 못 바꾸면 null
function mwLookDiff(look) {
  const L = mwVis(look), noHat = h => !h || h === 'none' || h === 'clear', opts = [];
  const hats = HATS.filter(h => !h.dev && !noHat(h.id) && h.id !== L.hat); if (hats.length) opts.push(['hat', () => { L.hat = pick(hats).id; L.hatHair = true; }]);
  const eyes = EYE_SKINS.filter(e => !e.dev && e.id !== (L.eyes || 'dot') && e.id !== 'dot'); if (eyes.length) opts.push(['eyes', () => { L.eyes = pick(eyes).id; }]);
  const suits = SUITS.filter(s => !s.dev && s.id && s.id !== L.suit); if (suits.length) opts.push(['suit', () => { L.suit = pick(suits).id; }]);
  const ws = WSKINS.filter(w => !w.dev && w.t === L.cls && w.id !== (L.wsk[L.cls] || '')); if (ws.length) opts.push(['wsk', () => { L.wsk[L.cls] = pick(ws).id; }]);
  if (!opts.length) return null; const o = pick(opts); o[1](); return { look: L, slot: o[0] };
}
const mwAlive = R => Object.entries(R.players).filter(([, p]) => !p.dead);
const mwAvg = R => { const L = Object.values(R.players); return L.reduce((a, p) => a + (+p.dps || 0), 0) / Math.max(1, L.length); };
const mwPt = () => [mwR(AR.x0, AR.x1), mwR(AR.y0, AR.y1)];
const mwNear = (ent, h) => { let b = null, bd = 1e9; for (const e of Object.values(ent)) if (e.k === 'u' && e.hp > 0) { const d = Math.hypot(e.x - h.x, e.y - h.y); if (d < bd) { bd = d; b = e; } } return b; };
function mwSafe(S) {   // 2026-11-28 전맵기 안전 구역: 서로 6칸 넘게 떨어진 2~3곳
  const n = Math.round(mwR(S.safeN[0], S.safeN[1] + .99) - .49), out = [];
  for (let i = 0; i < 80 && out.length < n; i++) { const q = [mwR(AR.x0 + 2, AR.x1 - 2), mwR(AR.y0 + 1.6, AR.y1 - 1.4)]; if (out.every(o => Math.hypot(o[0] - q[0], o[1] - q[1]) > 6)) out.push(q.map(v => +v.toFixed(2))); }
  return out;
}
function mwSpan(ph) { const c = MW.cd[ph] || MW.cd[1]; return mwR(c[0], c[1]) * 1000; }
// 일반 패턴 4종
function mwNormal(R, t, k) {
  const M = R.mw, id = ++M.seq;
  if (k === 'beam') {   // 거울 광선: 가장자리 거울 → 맞은편까지 곧은 줄 5~7개, 2번 연달아 (2026-11-28 더 공격적으로). 같은 방향 줄끼리 gap칸 넘게 떨어뜨려 피할 곳을 남김
    const B = MW.beam, mk = () => { const n = Math.round(mwR(B.n[0], B.n[1] + .99) - .49), segs = [], ys = [], xs = [];
      for (let tries = 0; segs.length < n && tries < 80; tries++) {
        const hor = ys.length < 3 && (Math.random() < .45 || xs.length >= 4);
        if (hor) { const y = mwR(AR.y0 + .6, AR.y1 - .4); if (ys.some(v => Math.abs(v - y) < B.gap)) continue; ys.push(y); const L = Math.random() < .5; segs.push(L ? [AR.x0 - 1, y, AR.x1 + 1.2, y] : [AR.x1 + 1, y, AR.x0 - 1.2, y]); }
        else { const x = mwR(AR.x0 + 1, AR.x1 - 1); if (xs.some(v => Math.abs(v - x) < B.gap)) continue; xs.push(x); segs.push([x, AR.y0 - 1.2, x, AR.y1 + .8]); }
      } return segs; };
    const waves = Array.from({ length: B.waves }, (_, i) => ({ at: t + (B.warn + i * B.wgap) * 1000, segs: mk() }));
    return { k, id, at: waves[0].at, warn: B.warn, end: waves[waves.length - 1].at + B.show * 1000, waves, segs: waves[0].segs, w: B.w };
  }
  if (k === 'shat') { const S = MW.shat; return { k, id, at: t + S.warn * 1000, warn: S.warn, end: t + (S.warn + (S.n - 1) * S.gap + S.r / S.v + .2) * 1000, x: M.bx, y: M.by + .6, v: S.v, th: S.th, r: S.r, n: S.n, gap: S.gap, stun: S.stun }; }
  if (k === 'split') { const S = MW.split; return { k, id, at: t + S.warn * 1000, warn: S.warn, end: t + (S.warn + S.show) * 1000, side: Math.random() < .5 ? 0 : 1, mx: (AR.x0 + AR.x1) / 2, line: '거울 속 세상에선 왼쪽이 오른쪽이야. 후후.' }; }   // 2026-11-28 거울 분할: 한쪽 절반에 피해 · 좌우 반전
  if (k === 'refl') {
    const S = MW.refl, al = mwAlive(R).sort(() => Math.random() - .5).slice(0, S.n);
    if (!al.length) return null;
    return { k, id, at: t + S.warn * 1000, warn: S.warn, end: t + (S.warn + .7) * 1000, r: S.r, safe: mwSafe(S), sr: S.safeR, cl: al.map(([uid, p]) => ({ x: +(p.x / 32).toFixed(2), y: +(p.y / 32).toFixed(2), n: p.n, look: mwVis(p.look) })) };
  }
  if (k === 'leap') {   // 2026-11-28 사용자: 거울 여러 개를 띄우고 무작위 자리로 빠르게 연달아 도약
    const S = MW.leap, E = MW.edge, n = Math.round(mwR(S.n[0], S.n[1] + .99) - .49), pts = [[+M.bx.toFixed(2), +M.by.toFixed(2)]];
    // 2026-12-04 사용자: 맵 일부만 돌던 것 → 거울은 맵 바깥쪽 테두리에만 생기고, 매번 다른 변으로 (자주 맞은편) 건너가며 맵 전체를 휘젓음
    const X0 = E.x0 + 1, X1 = E.x1 - 1, Y0 = E.y0 + 2, Y1 = E.y1 - .6, onSide = sd => (sd === 0 ? [mwR(X0, X1), Y0] : sd === 1 ? [X1, mwR(Y0, Y1)] : sd === 2 ? [mwR(X0, X1), Y1] : [X0, mwR(Y0, Y1)]);
    let side = -1;
    for (let i = 0; i < n; i++) { let q, sd; for (let j = 0; j < 40; j++) { sd = side < 0 ? Math.floor(mwR(0, 3.99)) : Math.random() < .6 ? (side + 2) % 4 : (side + (Math.random() < .5 ? 1 : 3)) % 4; q = onSide(sd); const L = pts[pts.length - 1]; if (Math.hypot(q[0] - L[0], q[1] - L[1]) >= S.min) break; } side = sd; pts.push(q.map(v => +v.toFixed(2))); }
    return { k, id, at: t + S.warn * 1000, warn: S.warn, hop: S.hop, end: t + (S.warn + n * S.hop + .6) * 1000, pts, w: S.w };
  }
  return null;
}
// 특수 기믹 3종 (2페이즈부터)
function mwSpecial(R, t, k) {
  const M = R.mw, id = ++M.seq, al = mwAlive(R), n = al.length || 1, avg = mwAvg(R);
  if (k === 'self') {
    if (!al.length) return null;
    const [uid, p] = pick(al), d = mwLookDiff(p.look); if (!d) return null;   // 다르게 보이게 못 바꾸면 이 기믹은 건너뜀 (오류로 피해 주지 않음)
    const pos = MW.self.pos, ans = Math.floor(Math.random() * pos.length), base = mwVis(p.look), S = MW.self;
    const hp = Math.max(1, Math.round(avg * S.hpSec * MW.crowd(n)));
    M.ans = 'c' + ans; M.ent = {}; pos.forEach((q, i) => { M.ent['c' + i] = i === ans ? { k: 'c', x: q[0], y: q[1], hp, max: hp } : { k: 'c', x: q[0], y: q[1], wrong: 1 }; });
    return { k, id, at: t, end: t + (S.intro + S.dur) * 1000, intro: S.intro, tn: p.n, tu: +uid, line: '거울은 모든 것을 비추지만, 언제나 진실을 보여주지는 않지.', cl: pos.map((q, i) => ({ id: 'c' + i, x: q[0], y: q[1], n: p.n, look: i === ans ? d.look : base })) };
  }
  if (k === 'ray') {
    const S = MW.ray, E = MW.edge, cnt = Math.round(mwR(S.n[0], S.n[1] + .99) - .49), pts = [[M.bx, M.by]]; let side = -1;   // 2026-11-28 사용자: 맵 벽에서 벽으로 크게 튕김
    const onSide = s => s === 0 ? [E.x0, mwR(E.y0, E.y1)] : s === 1 ? [E.x1, mwR(E.y0, E.y1)] : s === 2 ? [mwR(E.x0, E.x1), E.y0] : [mwR(E.x0, E.x1), E.y1];
    for (let i = 0; i < cnt; i++) { let s; do s = Math.floor(Math.random() * 4); while (s === side); side = s; pts.push(onSide(s).map(v => +v.toFixed(2))); }
    return { k, id, at: t + S.warn * 1000, warn: S.warn, end: t + (S.warn + S.dur) * 1000, pts, w: S.w, tick: S.tick, safe: mwSafe(S), sr: S.safeR, line: '어디로 도망치든, 빛은 너를 찾아낼 거야.' };
  }
  if (k === 'jail') {
    const c = n < 2 ? 0 : n < 5 ? 1 : 2; if (!c) return null;
    let pool = al.filter(([u]) => !(M.pvJail || []).includes(+u)); if (pool.length < c) pool = al;
    const tg = pool.sort(() => Math.random() - .5).slice(0, Math.min(c, n - 1)); if (!tg.length) return null;   // 모두가 갇히지는 않게
    const hp = Math.max(1, Math.round(avg * MW.jail.hpSec * MW.crowd(n - tg.length)));
    M.ent = {}; for (const [uid, p] of tg) M.ent['p' + uid] = { k: 'p', uid: +uid, x: p.x / 32, y: p.y / 32, hp, max: hp };
    M.pvJail = tg.map(([u]) => +u);
    return { k, id, at: t, end: t + MW.jail.dur * 1000, tg: tg.map(([u]) => +u), line: '그 아름다운 모습을 영원히 간직해 줄게.' };
  }
  return null;
}
function mwUlt(R, t) {   // 마지막 거울: 가운데 거대 거울 속으로 (무적) → 가장자리 거울 6개가 번갈아 광선
  const M = R.mw, id = ++M.seq, U = MW.ult, al = mwAlive(R), n = al.length || 1, hp = Math.max(1, Math.round(mwAvg(R) * U.hpSec * MW.crowd(n)));
  const ms = [[AR.x0 + .6, AR.y0 + .4], [AR.x1 - .6, AR.y0 + .4], [AR.x0 + .2, (AR.y0 + AR.y1) / 2], [AR.x1 - .2, (AR.y0 + AR.y1) / 2], [AR.x0 + 1.4, AR.y1 - .2], [AR.x1 - 1.4, AR.y1 - .2]];
  M.ent = {}; ms.forEach((q, i) => { M.ent['u' + i] = { k: 'u', x: q[0], y: q[1], hp, max: hp }; });
  const shots = []; for (let s = 0; s < U.dur / U.every; s++) { const mi = Math.floor(Math.random() * U.n), q = mwPt(); shots.push([mi, Math.round(t + (U.intro + s * U.every) * 1000), +q[0].toFixed(2), +q[1].toFixed(2)]); }
  M.bx = RAID.W / 2; M.by = (AR.y0 + AR.y1) / 2 - .5; M.ult = 1;
  return { k: 'ult', id, at: t, end: t + (U.intro + U.dur) * 1000, intro: U.intro, ms, shots, w: U.w, warn: U.warn, line: '이 세계가 산산조각 나더라도, 마지막까지 아름다운 것은 나여야 해!' };
}
const J = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
async function sha256(s) {   // index.js 와 같은 방식 (base64url)
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  return btoa(String.fromCharCode(...d)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export class Raid extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.r = undefined; }
  async load() { if (this.r === undefined) this.r = (await this.ctx.storage.get('r')) || null; return this.r; }
  async keep() { await this.ctx.storage.put('r', this.r); }
  // 지금 들어갈 수 있는 레이드의 시작 시각 (매시 정각 + 관리자가 연 것)
  open(r, t) {
    const hourly = Math.floor(t / RAID.every) * RAID.every + RAID.recruit;
    if (r?.forced && !r.done && t < r.start + RAID.max + 10e3) return t < r.start && t >= r.start - RAID.recruit ? r.start : 0;   // 2026-12-29 사용자: 관리자가 연 레이드가 먼저 (모집 · 진행 중이면 정각 레이드가 덮어쓰지 않음)
    if (t < hourly && !raidSkip(hourly) && r?.orig !== hourly && !(r?.done && r.start === hourly)) return hourly;   // 강제 종료한 정각 레이드도 모집 끝   // 2026-11-22 개발자 '바로 시작'으로 먼저 시작한 정각 레이드는 모집 끝
    return 0;
  }

  // 2026-11-22 서버가 꺼졌다 켜지면 1초 타이머(알람)가 사라져 레이드가 멈춘 채(체력 0%, 안 끝남) 남았음 → 누가 물어볼 때 다시 걺
  async wake(R, t) {
    if (!R || R.done || t < R.start - 50) return;
    const al = await this.ctx.storage.getAlarm();
    if (al == null || al < t - 3000) await this.ctx.storage.setAlarm(t + 100);   // 지난 지 오래된 알람도 안 울린 것으로 봄
  }

  async fetch(req) {
    const url = new URL(req.url), p = url.pathname, t = now(); let r = await this.load();
    await this.wake(r, t);
    if (p === '/force') {   // 관리자: 지금부터 모집 (보스를 고를 수 있음)
      // 2026-12-29 사용자: 관리자가 누르면 모집 중이든 진행 중이든 끝내고 바로 새로 엶 (정각 레이드 모집 중이면 그 정각은 이것으로 대신)
      const hourly = Math.floor(t / RAID.every) * RAID.every + RAID.recruit, from = this.open(r, t);
      if (r && !r.done && t >= r.start) { r.done = true; r.fail = 1; r.cut = 1; r.endAt = t; r.sk = []; if (r.mw) { r.mw.ev = null; r.mw.ent = {}; r.mw.inv = 0; } await this.ctx.storage.put('prev', r); this.all({ t: 'end', ...this.pub(r) }); if (this.rl?.size) await this.logAll(r, t).catch(() => {}); }
      let fb = 'rdragon'; try { const q = await req.json(); if (RAID_BOSS[q?.boss]) fb = q.boss; } catch {}
      this.r = { start: t + RAID.recruit, boss: fb, forced: true, ...(t < hourly ? { orig: hourly } : {}), players: {}, hp: 0, max: 0, done: false, endAt: 0, last: 0 };
      await this.keep(); await this.ctx.storage.setAlarm(this.r.start);
      return J({ start: this.r.start, boss: fb, from });
    }
    if (p === '/now') {   // 2026-11-22 개발자(테스트 계정): 모집을 건너뛰고 3초 뒤 바로 시작
      const b = await req.json();
      if (!r || r.done || t >= r.start) return J({ error: '모집 중인 레이드가 없어요' }, 400);
      if (!r.players[b.uid]) return J({ error: '먼저 레이드에 참여해 주세요' }, 400);
      r.orig ||= r.start; r.start = t + 3000; r.forced = true; r.aim = {};
      await this.keep(); await this.ctx.storage.setAlarm(r.start); this.tell(r, t);
      return J({ start: r.start });
    }
    if (p === '/end') {   // 2026-11-22 개발자: 진행 중·모집 중인 레이드 강제 종료 (실패 처리, 보상 없음)
      if (!r || r.done) return J({ error: '진행 중인 레이드가 없어요' }, 400);
      r.done = true; r.fail = 1; r.endAt = t; r.sk = []; if (r.mw) { r.mw.ev = null; r.mw.ent = {}; r.mw.inv = 0; } if (t < r.start) r.orig ||= r.start;
      await this.keep(); await this.ctx.storage.deleteAlarm(); this.all({ t: 'end', ...this.pub(r) });
      if (this.rl?.size) await this.logAll(r, t).catch(() => {}); return J({ ok: true, boss: r.boss });
    }
    if (p === '/join') {
      const b = await req.json(), st = this.open(r, t);
      if (!st || b.start !== st) return J({ error: '레이드 모집 시간이 아니에요' }, 400);
      if (!r || r.start !== st) this.r = { start: st, boss: raidBossOf(st), forced: !isHourlyRaid(st), players: {}, hp: 0, max: 0, done: false, endAt: 0, last: 0 };
      const R = this.r;
      if (!R.players[b.uid] && Object.keys(R.players).length >= RAID.cap) return J({ error: '이번 레이드는 자리가 꽉 찼어요' }, 400);
      if (!R.players[b.uid]) R.rv = (R.rv || 0) + 1;   // 2026-11-20 사람이 늘면 다음 알림에 겉모습까지 보냄 (늦게 온 사람도 보이게)
      R.players[b.uid] = { n: b.nick, look: b.look, dps: b.dps, maxHp: b.maxHp, def: +b.def || 0, mdef: +b.mdef || 0, lv: b.lv, dmg: 0, dead: false, x: (RAID.W / 2 + (Math.random() - .5) * 8) * 32, y: (RAID.H - 3) * 32, at: 0, claimed: false };
      await this.keep(); await this.ctx.storage.setAlarm(st);
      return J({ start: st, n: Object.keys(R.players).length, boss: R.boss });
    }
    if (p === '/bot') {   // 2026-12-04 🤖 클로드AI: 이 참가자는 레이드 방이 대신 움직이고 때림
      const b = await req.json(); if (r?.players?.[b.uid]) { r.players[b.uid].bot = 1; await this.keep(); } return J({ ok: 1 });
    }
    if (p === '/state') {   // 지금 모집 중인 레이드 (화면이 정각 창을 띄울 때 확인)
      const st = this.open(r, t);
      const ob = st ? (r?.start === st ? r.boss : raidBossOf(st)) : '';   // 모집 중인 레이드의 보스
      return J({ open: st, boss: ob, joined: st && r?.start === st ? Object.keys(r.players).length : 0, joined10: st && r?.start === st ? Object.values(r.players).filter(o => (o.lv || 0) >= 10).length : 0, run: r && !r.done ? r.start : 0, rboss: r?.boss || 'rdragon', last: r?.done ? r.start : 0 });   // run = 진행 중인 레이드 (새로고침하면 다시 들어감)
    }
    if (p === '/result') {   // 보상 받기 전 확인 (한 번만)
      const st = Number(url.searchParams.get('start')), uid = Number(url.searchParams.get('uid'));
      const cur = r, old = cur?.start === st ? null : await this.ctx.storage.get('prev'); r = cur?.start === st ? cur : old;   // 관리자가 새로 열어 끝난 판
      if (!r || r.start !== st) { r = cur; return J({ error: '레이드 기록이 없어요' }, 404); }
      if (!r.done) return J({ error: '레이드가 아직 끝나지 않았어요' }, 400);
      const me = r.players[uid]; if (!me) return J({ error: '이 레이드에 참여하지 않았어요' }, 404);
      // 2026-11-20 여기서 '받음'을 적지 않음: 캐릭터 저장이 겹쳐 다시 시도하면 '이미 받았어요'로 보상이 사라졌음. 한 번만 받기는 캐릭터의 life.raidGot(저장할 때 ver 확인)이 지킴
      const list = Object.values(r.players), total = list.reduce((a, b) => a + b.dmg, 0) || 1;
      return J({ dead: me.dead, dmg: Math.round(me.dmg), share: me.dmg / total, n: list.length, n10: list.filter(o => (o.lv || 0) >= 10).length,   /* 2026-11-20 인원 보너스는 10레벨 이상만 셈 */ rank: 1 + list.filter(o => o.dmg > me.dmg).length, boss: r.boss, fail: r.fail ? 1 : 0, cut: r.cut ? 1 : 0 });
    }
    if (p === '/ws') {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
      const [client, server] = Object.values(new WebSocketPair());
      this.ctx.acceptWebSocket(server); server.serializeAttachment({ pending: true, at: t });
      return new Response(null, { status: 101, webSocket: client });
    }
    return J({ error: 'not found' }, 404);
  }

  // 2026-12-26 사용자: 거울 마녀 등 모든 레이드의 한 판 기록 자세히 (메모리에 모아 끝날 때 mini_log로). raw 화면이 보고한 피해 · mx 가장 큰 보고 · ov 한도의 몇 배까지 보고했는지 · ovN 10배 넘은 횟수 · bad 이상한 값 · mv 움직인 칸 · still 가장 오래 가만히 있은 초 · wr 오답 분신 · br 부순 거울
  track(uid) { this.rl ||= new Map(); let q = this.rl.get(uid); if (!q) this.rl.set(uid, q = { n: 0, raw: 0, mx: 0, ov: 0, ovN: 0, bad: 0, mv: 0, still: 0, wr: 0, br: 0, ms: 0, mb: 0, re: [] }); return q; }
  // 2026-12-26 안티치트: 가만히 있다가(0.4초↑) 움직이기 시작한 순간마다 — ms 횟수 · mb 진짜 입력이 없었던 횟수 · re 경고가 뜬 뒤 움직이기까지 ms
  moved(R, uid, x, y, t) { const Q = this.track(uid); if (Q.mx0 === undefined) { Q.mx0 = x; Q.my0 = y; Q.mt = t; return; }
    if (Math.hypot(x - Q.mx0, y - Q.my0) < 3) return; if (t - Q.mt >= 400 && t > R.start) { Q.ms++; Q.st = t; const e = (t - R.start) / 1000, w = this.pat(R).filter(p => e >= p.at - p.warn && e < p.at).map(p => e - (p.at - p.warn)); if (w.length && Q.re.length < 60) Q.re.push(Math.round(Math.min(...w) * 1000)); }
    Q.mx0 = x; Q.my0 = y; Q.mt = t; }
  async logAll(R, t) {
    const L = Object.entries(R.players).filter(([, P]) => !P.bot), tot = L.reduce((a, [, P]) => a + (P.dmg || 0), 0) || 1, sec = Math.max(1, (t - R.start) / 1000);
    const rows = L.map(([id, P]) => { const q = this.rl?.get(+id) || {}, sus = []; if (q.bad) sus.push(`이상한 값 ${q.bad}번 보냄`); if (q.ovN >= 5) sus.push(`한도의 10배 넘는 피해 ${q.ovN}번 보고 (최고 ${Math.round(q.ov)}배)`);
      return [+id, 1 + L.filter(([, o]) => o.dmg > P.dmg).length, sus.join(' · '), { boss: R.boss, sec: Math.round(sec), fail: R.fail ? 1 : 0, dead: P.dead ? 1 : 0, lv: P.lv || 0, dps: Math.round(P.dps || 0), dmg: Math.round(P.dmg || 0), share: +((P.dmg || 0) / tot).toFixed(3), n: q.n || 0, raw: Math.round(q.raw || 0), mx: Math.round(q.mx || 0), ov: +(q.ov || 0).toFixed(1), bad: q.bad || 0, ms: q.ms || 0, mb: q.mb || 0, re: q.re || [], mv: Math.round((q.mv || 0) / 32), still: Math.round(q.still || 0), ...(R.boss === 'mirror' && { wr: q.wr || 0, br: q.br || 0 }) }]; });
    this.rl = new Map(); await miniLog(this.env, 'raid', R.start, rows, t);
  }
  send(ws, o) { try { ws.send(JSON.stringify(o)); } catch {} }
  all(o) { const s = JSON.stringify(o); for (const w of this.ctx.getWebSockets()) { const a = w.deserializeAttachment(); if (a?.uid) try { w.send(s); } catch {} } }
  // 2026-11-21 보스 공격 순서 (시작 시각으로 정해짐, 화면과 같은 계산). 한 번만 만들어 둠
  pat(R) { if (this.patKey !== R.start + R.boss) { this.patKey = R.start + R.boss; this.patL = raidPattern(R.start, R.boss); } return this.patL; }
  // 2026-11-21 사람 많은 곳 노리기: 빨간 표시가 뜨기 RAID.aimLead초 전에 살아 있는 사람 위치로 공격 자리를 정함 (모두에게 같은 값을 보냄)
  aim(R, t) {
    const e = (t - R.start) / 1000, A = R.aim || (R.aim = {}), pts = Object.values(R.players).filter(p => !p.dead).map(p => [p.x / 32, p.y / 32]);
    const L = this.pat(R);   // 2026-11-21 앞뒤 RAID_AIM.gap초 안에 이미 노린 자리는 피함 (한 자리 몰림 방지)
    for (const [i, p] of L.entries()) { if (p.at - p.warn > e + RAID.aimLead || A[i] !== undefined || p.at < e) continue;
      const used = Object.entries(A).filter(([k, v]) => v?.t && Math.abs(L[k].at - p.at) < RAID_AIM.gap).map(([, v]) => v.t); A[i] = raidAim(p, pts, Math.random, used) || 0;
      if (R.boss === 'rdragon' && A[i] && RAID_APART[p.k]) { const f = RAID_APART[p.k][0], q = L.slice(0, i).reverse().find(o => o.k === p.k && p.at - o.at < RAID_APART_SEC); if (q) A[i][f] = raidApart(p.k, A[i][f], (A[L.indexOf(q)] || q)[f] ?? q[f]); } }   // 2026-12-29 연달아 나오는 같은 공격은 겹치지 않게
    for (const i of Object.keys(A)) if (this.pat(R)[i].at < e - 3 - RAID_APART_SEC) delete A[i];   // 지난 것은 지움
  }
  aimOut(R) { return Object.entries(R.aim || {}).filter(([, v]) => v).map(([i, { t, ...v }]) => [+i, v]); }   // t(노린 사람 자리)는 서버만 씀
  pub(R, full) { const H = R.hlp || [], PL = Object.values(R.players), av = PL.length ? [0, 0, 0].map((_, i) => Math.round(PL.reduce((a, p) => a + (+[p.maxHp, p.def, p.mdef][i] || 0), 0) / PL.length)) : null; return { av,   /* 2026-11-25 참가자 평균 [체력, 방어, 마법 방어] (약한 공격 피해) */ start: R.start, boss: R.boss, hp: Math.max(0, Math.round(R.hp)), max: R.max, done: R.done, fail: R.fail ? 1 : 0, rage: R.rage ? 1 : 0, aim: this.aimOut(R), ...(R.boss === 'mirror' && R.mw ? { mw: this.mwPub(R) } : {}), sk: (R.sk || []).map(k => [k.id, k.k, Math.round(k.x * 10), Math.round(k.y * 10), Math.max(1, Math.round(k.hp / k.max * 1000)), k.tg || 0]), ps: Object.entries(R.players).map(([id, p]) => full ? { id: +id, n: p.n, look: p.look, x: Math.round(p.x), y: Math.round(p.y), dead: p.dead, ride: p.ride > now() ? 1 : 0 } : [+id, Math.round(p.x), Math.round(p.y), p.dead ? 1 : 0, Math.round(p.bd || 0), p.ride > now() ? 1 : 0]).concat(H.map(h => full ? { id: h.id, n: h.n, look: h.look, x: Math.round(h.x * 32), y: Math.round(h.y * 32), dead: false, ride: 0 } : [h.id, Math.round(h.x * 32), Math.round(h.y * 32), 0, Math.round(h.bd || 0), 0])) }; }   // 2026-11-25 도우미 주민도 같은 목록에 (id가 음수)   // full: 겉모습까지 (처음 한 번)
  // 모두에게 상황 알림 (2026-11-20): 새 사람이 있으면 겉모습까지(full), 아니면 위치 + 지난 알림 뒤 준 피해(bd → 다른 화면이 공격 효과·숫자를 그림)
  tell(R, t, k = 's') { const full = R.rv && R.rv !== R.rvSent; if (full) R.rvSent = R.rv; this.all({ t: k, ...this.pub(R, full), full: full ? 1 : 0, now: t }); for (const p of Object.values(R.players)) p.bd = 0; for (const h of R.hlp || []) h.bd = 0; R.bAt = t; }

  async webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > 300) return;
    let m; try { m = JSON.parse(msg); } catch { return; }
    const a = ws.deserializeAttachment() || {}, R = await this.load(), t = now();
    await this.wake(R, t);
    if (a.pending) {   // 첫 메시지 {t:'auth', token}: 로그인 확인 + 이 레이드 참가자인지
      if (m.t !== 'auth' || !/^[\w-]{20,}$/.test(String(m.token || ''))) return ws.close(4401, 'auth');
      const u = await this.env.DB.prepare('SELECT u.id FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?').bind(await sha256(m.token), t).first();
      if (!u || !R || !R.players[u.id] || R.done) { this.send(ws, { t: 'gone' }); return ws.close(4403, 'not in raid'); }
      for (const w of this.ctx.getWebSockets()) if (w !== ws && w.deserializeAttachment()?.uid === u.id) try { w.close(4002, 'dup'); } catch {}
      ws.serializeAttachment({ uid: u.id });
      R.rvSent = 0;   // 들어온 사람에게는 hi로 전부, 다른 사람에게도 다음 알림에 겉모습 (새로 온 사람)
      return this.send(ws, { t: 'hi', id: u.id, ...this.pub(R, true), now: t });
    }
    if (!a.uid || !R || R.done) return;
    const P = R.players[a.uid]; if (!P) return;
    if (m.t === 'js') {   // 2026-11-23 전직 스킬을 썼다 → 모두에게 알려 줌 (연출만, 피해는 'p'로). 1초에 한 번까지
      const K = ['sanct', 'grasp', 'herd', 'judge', 'curse', 'gust', 'verdict'];   // 2026-12-14 염라 생사판결
      if (!K.includes(m.k) || (P.jsAt && t - P.jsAt < 1000)) return; P.jsAt = t;
      const num = (v, lo, hi, d) => Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d;
      return this.all({ t: 'js', id: a.uid, k: m.k, x: Math.round(num(m.x, 0, RAID.W * 32, P.x)), y: Math.round(num(m.y, 0, RAID.H * 32, P.y)), d: num(m.d, 1, 40, 15), n: Math.round(num(m.n, 1, 60, 1)) });
    }
    if (m.t === 'm') {   // 2026-12-25 사용자: 자리만 0.1초마다 (피해 보고 'p'는 1초마다 그대로). 1초 15개까지, 모아서 0.06초에 한 번 알림
      { const w = Math.floor(t / 1000); if (P.mw !== w) { P.mw = w; P.mc2 = 0; } if (++P.mc2 > 15) return; }
      if (P.dead || !Number.isFinite(m.x) || !Number.isFinite(m.y)) return;
      P.x = Math.max(0, Math.min(RAID.W * 32, m.x)); P.y = Math.max(0, Math.min(RAID.H * 32, m.y)); P.pa = t; this.moved(R, a.uid, P.x, P.y, t);
      if (t - (R.pAt || 0) >= 60) { R.pAt = t; this.all({ t: 'pos', ps: Object.entries(R.players).filter(([, Q]) => Q.pa && !Q.dead).map(([id, Q]) => [+id, Math.round(Q.x), Math.round(Q.y), Q.pa]), now: t }); }
      return;
    }
    if (m.t === 'p') {   // 내 위치 + 지난번 뒤로 준 피해 + 쓰러짐
      const Q = this.track(a.uid);
      if (t >= R.start && !P.dead) { Q.n++; const big = v => v === Infinity || v === -Infinity || typeof v === 'number' && v < 0; if (big(m.d) || m.s && typeof m.s === 'object' && Object.entries(m.s).some(([k, v]) => !/^(-?\d+|[a-z]\w{0,11})$/.test(k) || k in Object.prototype || big(v))) Q.bad++;
        if (Number.isFinite(m.d) && m.d > 0) { Q.raw += m.d; Q.mx = Math.max(Q.mx, m.d); }
        if (Number.isFinite(m.x) && Number.isFinite(m.y)) { const d = Q.lx === undefined ? 0 : Math.hypot(m.x - Q.lx, m.y - Q.ly); if (d > 6 || Q.lx === undefined) { Q.lx = m.x; Q.ly = m.y; Q.lt = t; Q.mv += d; } else Q.still = Math.max(Q.still, (t - Q.lt) / 1000); } }
      if (Number.isFinite(m.x) && Number.isFinite(m.y)) { P.x = Math.max(0, Math.min(RAID.W * 32, m.x)); P.y = Math.max(0, Math.min(RAID.H * 32, m.y)); }
      if (Q.st) { if (Number.isFinite(m.i) && (m.i < 0 || m.i > t - Q.st + 2500)) Q.mb++; Q.st = 0; }   // m.i = 마지막 진짜 입력 뒤 ms (화면이 1초마다 보냄)
      if (m.dead) P.dead = true;
      if (Number.isFinite(m.r)) P.ride = m.r > 0 && !P.dead ? t + Math.min(16, m.r) * 1000 : 0;   // 2026-11-23 와일드헌터 늑대 질풍: 늑대를 타고 있음 (남은 초)
      // 2026-11-20 화면은 1초마다 보고. 0.7초 안에 또 온 보고는 피해를 안 셈 (예전엔 메시지마다 최소 0.2초어치 한도를 줘서 빨리 보내면 피해가 부풀었음)
      if (P.at && t - P.at < 700) {   // 2026-11-25 버그: 예전엔 이 보고의 딜을 통째로 버렸음 (화면은 이미 0으로 비움) → 모아 뒀다가 다음 보고에 더함
        if (Number.isFinite(m.d) && m.d > 0) P.hold = Math.min((P.hold || 0) + m.d, P.dps * 30);
        if (m.s && typeof m.s === 'object') { P.holdS ||= {}; for (const [id, v] of Object.entries(m.s).slice(0, 10)) if (Number(v) > 0) P.holdS[id] = (P.holdS[id] || 0) + Number(v); }
        return;
      }
      if (P.hold) { m.d = (Number.isFinite(m.d) && m.d > 0 ? m.d : 0) + P.hold; P.hold = 0; }
      if (P.holdS) { m.s = { ...(m.s && typeof m.s === 'object' ? m.s : {}) }; for (const [id, v] of Object.entries(P.holdS)) m.s[id] = (Number(m.s[id]) || 0) + v; P.holdS = null; }
      if (t >= R.start && !P.dead && ((Number.isFinite(m.d) && m.d > 0) || m.s)) {
        const sec = Math.min(3, Math.max(0, (t - (P.at || R.start)) / 1000));
        // 스킬은 한 번에 크게 들어가니까, 안 쓴 한도를 8초어치까지 모아 둠
        let allow = P.dps * 2.5 * sec * (R.rage ? RAID.rage.def : 1) + (P.spare || 0);   /* 2026-11-21 광폭화 중에는 보스가 단단해져서 한도도 줄임 */
        { const r = Number.isFinite(m.d) && m.d > 0 && allow > 0 ? m.d / allow : 0; Q.ov = Math.max(Q.ov, r); if (r > 10) Q.ovN++; }
        let kill = 0;
        if (R.boss === 'mirror' && R.mw) {   // 2026-11-28 거울 마녀: 분신 · 감옥 · 궁극기 거울에 준 피해 (같은 한도 안에서 먼저). 갇힌 사람은 못 때림 · 마녀가 숨어 있으면 보스 피해 없음
          const M = R.mw, heal = []; let ch = 0;
          if (M.ent['p' + a.uid]) { m.d = 0; m.s = null; }
          if (m.s && typeof m.s === 'object') for (const [id, v] of Object.entries(m.s).slice(0, 10)) {
            const E = Object.hasOwn(M.ent, id) ? M.ent[id] : null; if (!E || !(Number(v) > 0)) continue;   /* 2026-12-26 'constructor' 같은 이름을 보내면 피해가 NaN이 되어 순위가 깨지던 것 */
            const d = Math.min(Number(v), allow); allow -= d; if (d <= 0) continue;
            if (E.wrong) { const h = Math.round(d * MIRROR.self.heal); R.hp = Math.min(R.max, R.hp + h); heal.push([id, h]); Q.wr++; }   // 오답 분신: 그 피해만큼 마녀 회복
            else { const dd = Math.min(d, E.hp); E.hp -= dd; P.dmg += dd; if (E.hp <= 0) { delete M.ent[id]; ch = 1; Q.br++; } }
          }
          if (heal.length) this.all({ t: 'mwh', h: heal, hp: Math.round(R.hp), now: t });
          if (M.inv) m.d = 0;
          if (ch) this.mwCheck(R, t);
        }
        if (m.s && typeof m.s === 'object' && R.sk?.length) for (const [id, v] of Object.entries(m.s).slice(0, 10)) {   // 2026-11-22 서리 해골 군주 해골 병사에게 준 피해 (같은 한도 안에서 먼저)
          const k = R.sk.find(o => o.id === +id); if (!k || !(Number(v) > 0)) continue;
          const d = Math.min(Number(v), allow, k.hp); allow -= d; k.hp -= d; P.dmg += d; if (k.hp <= 0) kill = 1;
        }
        if (kill) R.sk = R.sk.filter(o => o.hp > 0);
        const d = Number.isFinite(m.d) && m.d > 0 ? Math.min(m.d, allow) : 0; P.spare = Math.min(P.dps * 8, allow - d); P.dmg += d; R.hp -= d; P.bd = (P.bd || 0) + d;
        if (R.boss === 'mirror' && R.mw && !R.mw.ult) R.hp = Math.max(R.hp, R.max * MIRROR.ult.at);   // 2026-11-28 마지막 거울은 건너뛸 수 없음 (10%에서 멈춤)
        if (kill && t - (R.bAt || 0) > 250) { P.at = t; return this.tell(R, t); }   // 해골이 쓰러지면 바로 알림
      }
      P.at = t;
      if (t < R.start && t - (R.bAt || 0) > 700) this.tell(R, t);   // 모집 중에는 알람이 없으니 위치 보고가 올 때 알림 (0.7초에 한 번까지)
    }
  }
  async webSocketClose(ws) { try { ws.close(); } catch {} }
  // 2026-11-22 서리 해골 군주 해골 병사: 소환 시각이 되면 만들고, 1초마다 가장 가까운 살아 있는 사람에게 다가감 (궁수는 사거리까지만)
  lich(R, t, sec) {
    const e = (t - R.start) / 1000, L = this.pat(R), ps = Object.entries(R.players).filter(([, p]) => !p.dead);
    R.sk ||= []; R.sum ||= [];
    for (const [i, p] of L.entries()) {
      if (p.k !== 'summon' || p.at > e || R.sum.includes(i)) continue;
      R.sum.push(i); const n = Object.keys(R.players).length, avg = Object.values(R.players).reduce((a, o) => a + o.dps, 0) / Math.max(1, n);
      for (const [k, x, y] of lichSkPick(p.sk, n)) { const hp = Math.max(1, lichSkHp(avg, k)); R.sk.push({ id: R.skN = (R.skN || 0) + 1, k, x, y, hp, max: hp }); }
    }
    for (const k of R.sk) {
      let best = null, bd = 1e9; for (const [id, p] of ps) { const d = Math.hypot(p.x / 32 - k.x, p.y / 32 - k.y); if (d < bd) { bd = d; best = [id, p]; } }
      if (!best) { k.tg = 0; continue; }
      const S = LICH.sk[k.k], stop = S.range * .8; k.tg = +best[0];
      if (bd > stop) { const mv = Math.min(bd - stop, S.spd * sec); k.x += (best[1].x / 32 - k.x) / bd * mv; k.y += (best[1].y / 32 - k.y) / bd * mv; }
      k.x = Math.max(1, Math.min(RAID.W - 1, k.x)); k.y = Math.max(10, Math.min(RAID.H - .6, k.y));
    }
  }

  // 🪞 거울 마녀 진행 (1초마다 + 피해로 감옥 · 거울이 깨질 때). 한 번에 한 패턴만, 기믹 중엔 기본 공격도 멈춤, 궁극기가 먼저
  mwPub(R) {
    const M = R.mw, E = Object.entries(M.ent || {}).filter(([, e]) => e.k !== 'c').map(([id, e]) => [id, e.k, Math.round(e.x * 10), Math.round(e.y * 10), Math.max(1, Math.round(e.hp / e.max * 1000)), e.uid || 0]);
    return { ph: M.ph, bx: +M.bx.toFixed(2), by: +M.by.toFixed(2), grog: M.grog, ult: M.ult, ev: M.ev, e: E, cl: M.ev?.k === 'self' ? Object.keys(M.ent).filter(k => k[0] === 'c') : undefined };   // cl = 아직 남은 분신 id (정답 표시 없음)
  }
  mwEnd(R, t, ok, extra = {}) {
    const M = R.mw, ev = M.ev; if (!ev) return;
    const k = ev.k, left = Object.values(M.ent || {}).filter(e => e.k === 'p').map(e => e.uid);
    M.ev = null; M.ent = {}; M.inv = 0; M.ans = '';
    if (k === 'self') { if (ok) M.grog = t + MIRROR.self.grog * 1000; this.all({ t: 'mwr', k, ok: ok ? 1 : 0, dmg: ok ? 0 : MIRROR.self.fail, now: t }); }
    if (k === 'jail') this.all({ t: 'mwr', k, ok: ok ? 1 : 0, tg: ok ? [] : left, dmg: MIRROR.jail.fail, now: t });
    if (k === 'ult') { M.ult = 2; if (ok) M.grog = t + 3600e3;   /* 2026-12-05 사용자: 마지막 거울을 다 깨면 그로기가 안 풀림 → 그대로 끝냄 */ this.all({ t: 'mwr', k, ok: ok ? 1 : 0, dmg: ok ? 0 : MIRROR.ult.fail, now: t }); }
    if (extra.cancel) this.all({ t: 'mwr', k, ok: 0, cancel: 1, now: t });
    M.next = Math.max(M.next, t + 2200);
    this.tell(R, t);
  }
  mwCheck(R, t) {   // 분신 · 감옥 · 거울이 깨졌을 때: 다 깨졌으면 성공
    const M = R.mw, ev = M.ev; if (!ev) return;
    if (ev.k === 'self' && !M.ent[M.ans]) return this.mwEnd(R, t, true);
    if (ev.k === 'jail' && !Object.values(M.ent).some(e => e.k === 'p')) return this.mwEnd(R, t, true);
    if (ev.k === 'ult' && !Object.values(M.ent).some(e => e.k === 'u')) return this.mwEnd(R, t, true);
    if (t - (R.bAt || 0) > 250) this.tell(R, t);
  }
  mirror(R, t) {
    const M = R.mw ||= { ph: 1, bx: MIRROR.home[0], by: MIRROR.home[1], next: t + 3500, spAt: 0, last: '', lastSp: '', ev: null, ent: {}, grog: 0, ult: 0, seq: 0, inv: 0, pvJail: [] };
    const k = R.hp / R.max, ph = k <= MIRROR.ph[1] ? 3 : k <= MIRROR.ph[0] ? 2 : 1;
    if (ph > M.ph) { M.ph = ph; if (!M.spAt || ph === 2) M.spAt = t + MIRROR.spFirst * 1000; this.all({ t: 'mwph', ph, now: t }); }   // 페이즈는 앞으로만
    if (!mwAlive(R).length) { if (M.ev) this.mwEnd(R, t, false, { cancel: 1 }); return; }
    if (!M.ult && R.hp <= R.max * MIRROR.ult.at + 1) {   // 마지막 거울: 지금 패턴을 정리하고 바로
      if (M.ev) { M.ev = null; M.ent = {}; this.all({ t: 'mwr', k: 'cancel', ok: 0, cancel: 1, now: t }); }
      M.grog = 0; M.ev = mwUlt(R, t); M.inv = 1; return this.tell(R, t);
    }
    const ev = M.ev;
    if (ev) {
      if (ev.k === 'leap' && !ev.moved && t >= ev.at + (ev.pts.length - 1) * ev.hop * 1000) { ev.moved = 1; const L = ev.pts[ev.pts.length - 1]; M.bx = L[0]; M.by = L[1]; }
      if (ev.k === 'jail') for (const [id, e] of Object.entries(M.ent)) if (e.k === 'p' && R.players[e.uid]?.dead) delete M.ent[id];   // 갇힌 사람이 쓰러지면 그 감옥은 없어짐
      if (ev.k === 'jail' && !Object.values(M.ent).some(e => e.k === 'p')) return this.mwEnd(R, t, true);
      if (t >= ev.end) {
        if (ev.k === 'self' || ev.k === 'jail' || ev.k === 'ult') return this.mwEnd(R, t, false);
        M.ev = null; M.next = t + mwSpan(M.ph);
      }
      return;
    }
    if (t < M.grog || t < M.next) return;
    let nev = null;
    if (M.ph >= 2 && M.spAt && t >= M.spAt) {   // 특수 기믹 (같은 기믹 연속 없음)
      const ks = ['self', 'ray'].filter(x => x !== M.lastSp && !(x === 'self' && M.selfDone))   /* 2026-12-05 사용자: 일그러진 자아(분신)는 레이드 중 한 번만 */   /* 2026-11-28 사용자: 거울 감옥 삭제 */.sort(() => Math.random() - .5);
      for (const x of ks) { nev = mwSpecial(R, t, x); if (nev) { M.lastSp = x; if (x === 'self') M.selfDone = 1; break; } }
      const sp = MIRROR.sp[M.ph] || MIRROR.sp[2]; M.spAt = t + mwR(sp[0], sp[1]) * 1000;
    }
    if (!nev) { const ks = ['beam', 'shat', 'refl', 'leap', 'split'].filter(x => x !== M.last); for (let i = 0; i < 4 && !nev; i++) { const x = pick(ks); nev = mwNormal(R, t, x); if (nev) M.last = x; } }
    if (!nev) { M.next = t + 1500; return; }
    M.ev = nev; M.inv = nev.k === 'self' || nev.k === 'ult' ? 1 : 0;
    this.tell(R, t);
  }

  // 2026-11-25 도우미 주민: 1초마다 움직이고 실제로 피해를 줌 (해골이 있으면 해골 먼저). 순위(players)에는 없음
  help(R, t, sec) {
    if (!R.hlp?.length) return;
    const k = R.hp / R.max, crowd = Object.keys(R.players).length >= 7;
    const say = (h, key) => { const L = key === 'any' && h.lines?.length && Math.random() < .5 ? h.lines : HS[key]; if (!L?.length) return; R.hsl ||= []; const s = pick(L.filter(x => !R.hsl.includes(x)).length ? L.filter(x => !R.hsl.includes(x)) : L); R.hsl = [...R.hsl, s].slice(-8); this.all({ t: 'hs', id: h.id, s }); };   // 최근 8줄은 다시 안 함
    if (R.rage && !R.hsRage) { R.hsRage = 1; pick(R.hlp).sayAt = t + 400; for (const h of R.hlp) if (h.sayK !== 'hi') h.sayK = 'rage'; }
    if (k < .15 && !R.hsLow) { R.hsLow = 1; const h = pick(R.hlp); h.sayAt = t + 300; h.sayK = 'low'; }
    for (const h of R.hlp) {
      if (h.crowdAt && t >= h.crowdAt) { h.crowdAt = 0; say(h, 'crowd'); h.next = t + rnd(9e3, 15e3); }
      if (h.sayAt && t >= h.sayAt) { say(h, h.sayK || 'any'); h.sayAt = 0; h.sayK = ''; h.next = t + rnd(10e3, 20e3); }
      else if (!h.sayAt && h.next && t >= h.next) {   // 가끔 혼잣말: 보스 감상 > 응원 > (사람 많으면) 감탄
        const r = Math.random(); say(h, r < .55 ? R.boss : crowd && r < .7 ? 'crowd' : 'any'); h.next = t + rnd(14e3, 26e3);
      }
    }
    for (const h of R.hlp) {
      const mev = R.boss === 'mirror' ? R.mw?.ev : null, mc = mev?.k === 'self' && t >= mev.at + (MW.self.intro + MW.self.help) * 1000 ? R.mw.ent[R.mw.ans] : mev?.k === 'ult' && t >= mev.at + MW.ult.intro * 1000 ? mwNear(R.mw.ent, h) : null, mcId = mc && Object.keys(R.mw.ent).find(id => R.mw.ent[id] === mc);   // 마지막 거울: 주민도 가까운 거울을 때림 (2026-11-28 사용자: 혼자면 못 잡음)   // 2026-11-28 사용자: 일그러진 자아 5초 뒤 주민이 진짜 분신을 때리러 감
      if (mc && mev.k === 'self' && !mev.hlpSay) { mev.hlpSay = 1; this.all({ t: 'hs', id: pick(R.hlp).id, s: pick(['저쪽이 진짜예요! 같이 쳐요!', '찾았다! 저 분신이에요!', '모습이 다른 건 저거예요!']) }); }
      const sk = mc || (R.boss === 'lich' && R.sk?.length ? R.sk.reduce((a, k) => !a || Math.hypot(k.x - h.x, k.y - h.y) < Math.hypot(a.x - h.x, a.y - h.y) ? k : a, null) : null);
      if (sk) { const r = h.far ? 4 : 1.1, d = Math.hypot(sk.x - h.x, sk.y - h.y) || 1; h.gx = sk.x - (sk.x - h.x) / d * r; h.gy = sk.y - (sk.y - h.y) / d * r; }
      else if (t >= h.mvAt) { h.mvAt = t + rnd(...RAID_HELP.move); h.gx = RAID.W / 2 + (h.far ? rnd(-7, 7) : rnd(-4, 4)); h.gy = h.far ? rnd(...RAID_HELP.far) : RAID_HELP.melee + rnd(-.4, .8); }
      const dx = h.gx - h.x, dy = h.gy - h.y, d = Math.hypot(dx, dy), mv = Math.min(d, RAID_HELP.spd * sec);
      if (d > .05) { h.x += dx / d * mv; h.y += dy / d * mv; }
      h.x = Math.max(1, Math.min(RAID.W - 1, h.x)); h.y = Math.max(R.boss === 'mirror' ? 6.2 : 10, Math.min(RAID.H - .6, h.y));
      let dmg = h.dps * sec * (R.rage ? RAID.rage.def : 1); if (R.boss === 'mirror' && R.mw?.inv) dmg = 0;   // 2026-11-28 거울 마녀가 숨어 있으면 주민도 못 때림
      if (mc) { const g = Math.min(h.dps * sec * (mev.k === 'ult' ? MW.ult.helpK : MW.self.helpK), mc.hp); mc.hp -= g; h.bd += g; if (mc.hp <= 0) { delete R.mw.ent[mcId]; this.mwCheck(R, t); } }
      else if (sk) { const g = Math.min(dmg, sk.hp); sk.hp -= g; dmg -= g; h.bd += g; if (sk.hp <= 0) R.sk = R.sk.filter(o => o.hp > 0); }
      R.hp -= dmg; h.bd += dmg;
      if (!h.js) h.js = t + rnd(...RAID_HELP.jsFirst);
      else if (t >= h.js) {   // 가끔 전직 스킬 연출 (모두의 화면에, 같은 스킬이 이미 보이면 화면이 안 그림)
        h.js = t + rnd(...RAID_HELP.js); const k = pick(HELP_JS[h.job] || []); if (k) this.all({ t: 'js', id: h.id, k, x: Math.round(h.x * 32), y: Math.round(h.y * 32), d: JS_DUR[k][0], n: JS_DUR[k][1] });
      }
    }
  }

  // 2026-12-04 🤖 클로드AI: 보스 근처를 오가며 피하고, 1초마다 자기 초당 피해만큼 때림 (해골 먼저). 피할 수 없는 큰 공격에 가끔 쓰러짐
  bots(R, t, sec) {
    const e = (t - R.start) / 1000, L = this.pat(R), big = L.some(p => p.at > e - sec && p.at <= e && ['dive', 'doom', 'ramp', 'charge', 'beam'].includes(p.k));
    for (const P of Object.values(R.players)) {
      if (!P.bot || P.dead) continue;
      if (big && Math.random() < .06) { P.dead = true; continue; }
      if (!P.mvAt || t >= P.mvAt) { P.mvAt = t + rnd(1500, 3500); P.gx = (RAID.W / 2 + rnd(-6, 6)) * 32; P.gy = rnd(R.boss === 'mirror' ? 8 : 11, RAID.H - 2) * 32; }
      const dx = (P.gx ?? P.x) - P.x, dy = (P.gy ?? P.y) - P.y, d = Math.hypot(dx, dy), mv = Math.min(d, 170 * sec); if (d > 1) { P.x += dx / d * mv; P.y += dy / d * mv; }
      let dmg = P.dps * sec * (R.rage ? RAID.rage.def : 1); if (R.boss === 'mirror' && R.mw?.inv) dmg = 0;
      const sk = R.boss === 'lich' && R.sk?.length ? R.sk[0] : null;
      if (sk) { const g = Math.min(dmg, sk.hp); sk.hp -= g; dmg -= g; P.dmg += g; if (sk.hp <= 0) R.sk = R.sk.filter(o => o.hp > 0); }
      R.hp -= dmg; P.dmg += dmg; P.bd = (P.bd || 0) + dmg;
    }
  }

  // 시작 시각에 한 번 → 그 뒤 1초마다: 보스 체력 깎기 · 모두에게 상황 알림 · 끝나면 멈춤
  async alarm() {
    const R = await this.load(), t = now(); if (!R || R.done) return;
    if (t < R.start - 50) return this.ctx.storage.setAlarm(R.start);
    if (!R.max) {   // 시작: 보스 체력 = 참가자 초당 피해 합 × hpSec
      const list = Object.values(R.players);
      this.rl = new Map(); if (!list.length) { R.done = true; R.endAt = t; return this.keep(); }
      R.last = t;
      if (RAID_HELP.on) {   // 2026-11-25 마을 주민 3~5명이 도와주러 옴 (세기 = 참가자 평균 초당 피해 · 레벨 = 평균 레벨)
        const n = RAID_HELP.min + Math.floor(Math.random() * (RAID_HELP.max - RAID_HELP.min + 1)), avg = list.reduce((a, p) => a + p.dps, 0) / list.length, lv = 0, used = new Set();
        R.hlp = Array.from({ length: n }, (_, i) => helperMake(i, used, list, avg, lv)); R.rv = (R.rv || 0) + 1;
        R.hlp.forEach((h, i) => { h.sayAt = t + 1200 + i * rnd(700, 1400); h.sayK = 'hi'; });   // 하나씩 인사
        if (list.length >= 7) { const h = pick(R.hlp); h.crowdAt = t + 1200 + n * 1400 + rnd(500, 1500); }   // 사람이 7명 이상이면 감탄
        this.all({ t: 'help', n, ns: R.hlp.map(h => h.n) });
      }
      R.max = R.hp = Math.round((list.reduce((a, p) => a + p.dps, 0) + (R.hlp || []).reduce((a, h) => a + h.dps, 0)) * RAID.hpSec * (R.boss === 'mirror' ? MIRROR.hpMul : 1));   // 2026-11-25 사용자: 보스 체력에 도우미 주민 몫도 넣음 (주민이 와도 잡는 시간은 원래처럼)
    }
    const sec = Math.min(3, (t - R.last) / 1000); R.last = t;
    if (R.boss === 'lich') this.lich(R, t, sec);
    if (R.boss === 'mirror') this.mirror(R, t);
    this.help(R, t, sec);
    this.bots(R, t, sec);
    const alive = Object.values(R.players).some(p => !p.dead); if (!alive && Object.keys(R.players).length) R.hp = Math.max(1, R.hp);   // 2026-11-25 사용자: 주민이 남아 있어도 참가자가 모두 쓰러지면 패배
    if (R.boss === 'lich' && R.sk?.length && !Object.values(R.players).some(p => !p.dead)) R.sk = [];   // 2026-11-22 모두 쓰러지면 해골도 무너짐 (계속 회복하지 않게)
    if (R.boss === 'lich' && R.sk?.length) R.hp = Math.min(R.max, R.hp + R.max * LICH.heal * sec);   // 2026-11-22 해골이 살아 있으면 회복 (저절로 깎이는 것도 멈춤)
    else if (!(R.boss === 'mirror' && R.mw?.inv)) R.hp -= R.max / (RAID.drain * (R.boss === 'mirror' ? MIRROR.drainMul : 1)) * sec;
    if (R.boss === 'mirror' && R.mw && !R.mw.ult) R.hp = Math.max(R.hp, R.max * MIRROR.ult.at);
    if (!R.rage && R.hp > 0 && R.hp <= R.max * RAID.rage.hp) R.rage = t;   // 2026-11-21 체력 30% 아래 → 광폭화 (한 번 켜지면 끝까지)
    this.aim(R, t);
    if (R.hp <= 0 || t >= R.start + RAID.max || !alive) { for (const h of R.hlp || []) if (Math.random() < .7) this.all({ t: 'hs', id: h.id, s: pick(HS[R.hp > 0 ? 'fail' : 'win']) });   /* 2026-11-25 도우미 주민 마지막 한마디 */ if (R.hp > 0) R.fail = 1; else R.hp = 0; R.done = true; R.endAt = t; R.sk = []; if (R.mw) { R.mw.ev = null; R.mw.ent = {}; R.mw.inv = 0; } await this.keep(); this.all({ t: 'end', ...this.pub(R) }); await this.logAll(R, t); return; }   // 2026-11-22 5분 안에 못 잡으면 실패
    this.tell(R, t);
    if ((t - R.start) % 10e3 < 1000) await this.keep();   // 10초마다 저장 (방이 잠깐 내려가도 이어지게)
    await this.ctx.storage.setAlarm(t + 1000);
  }
}
