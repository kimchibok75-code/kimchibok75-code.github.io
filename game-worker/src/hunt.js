// 자동 사냥 계산 (기획서 4장). 화면의 전투는 보여 주기용이고, 실제 결과는 여기서 정해짐.
// 흐른 시간만큼 몬스터를 한 마리씩 잡는 과정을 빠르게 흉내 냄.
import { ldgPool, ldgFieldOf, LOOTDG, ldgMon, LV_CAP, spHit, MSHIELD, JOBS, jobOf, CRIT_MAX, critExp, INCENSE, incLv, FREEZE, CHAIN, FIELDS, MONS, HUNT, POTS, FAR, derive, expPenalty, addExp, pick, biteDmg, cntAdd, gimOf, gimDmg, potPick, offlineAway, awayFx, OFF_XP, HUNT_RATE, HUNT_TIX, gdgTix, critHit } from '../../assets/js/game-rules.js';
import { lifeGainAll, huntDrops, killDrops } from '../../assets/js/game-life.js';

const MAX_STEPS = 300000;   // 한 번 계산할 때 최대 반복 (안전장치)

// 몬스터 한 마리와 싸우기. 체력·물약은 st에 바로 반영. 쓰러지면 dead=true
// 스킬: 쿨타임(st.cd)은 몬스터 사이를 걸을 때도 줄어듦. 다 차면 싸우는 중에 바로 씀 (마나 없음)
function fight(st, D, mon, boss) {
  let t = boss ? 0 : (1 + Math.random()) / D.spd * (D.far ? FAR.walk : 1) * (D.walkM || 1) * (st.ag > 0 ? st.agw : 1);  // 다음 몬스터까지 걸어가는 시간 (민첩이 높으면 빠름, 원거리는 멀리서 쏘니 덜 걸음). 2026-11-23 전직 광역 어그로 중엔 몬스터가 몰려와서 덜 걸음
  let hp = mon.hp, nextHit = .4, nextBite = 1.2 + (D.far ? FAR.lead : 0), steps = 0, healed = 0;   // 원거리: 몬스터가 다가오는 동안 먼저 공격
  const bite = boss ? 1.3 : 1.6, regen = D.maxHp * D.regen, sk = D.skills || [];
  const gm = gimOf(mon, boss);   // 기믹: 쿨타임마다 큰 공격 (첫 번째는 조금 뒤에)
  let nextGim = gm ? (D.far ? FAR.lead : 0) + 1.5 + Math.random() * gm.cd * .6 : Infinity;
  const cd = st.cd ||= {};
  const tick = dt => { for (const k of sk) cd[k.s.id] = (cd[k.s.id] || 0) - dt; if (st.bt > 0) st.bt -= dt; if (st.spb > 0) st.spb -= dt; if (st.ag > 0) st.ag -= dt; if (st.aw > 0) st.aw -= dt; if (st.fy > 0) { st.fy -= dt; st.fn -= dt; } };
  tick(t);
  if (st.fy > 0 && st.fn < .15) st.fn = .15;   // 2026-11-22 요정: 걷는 동안엔 못 때림 → 새 몬스터를 찾자마자 다시 공격
  if (!boss && st.pre > 0) hp -= Math.min(st.pre, mon.hp);   // 2026-11-20 검사 다수 타격: 앞 싸움에서 주변 몬스터가 이미 맞은 피해
  st.pre = 0;
  if (!boss && st.mapN > 0) { hp -= Math.min(st.mapD, hp); st.mapN--; }   // 2026-11-23 전직 전 맵 광역 공격: 사냥터의 다른 몬스터들도 이미 맞음 (사냥터 몬스터 수만큼)
  const heal =() => { st.hp = Math.min(D.maxHp, st.hp + (t - healed) * regen); healed = t; };   // 사냥 중에도 체력이 천천히 참
  let wave = false;   // 2026-11-21 검기 날리기: 길 위 몬스터들도 맞음 (주변 피해 비율 .8)
  const roll = (m = 1, side) => {   // 피해 한 번 (스킬은 m 배). side: 번개 사슬이 옆 몬스터로 튐 → 다음 몬스터에 미리 들어감
    let dmg = D.hit * m * (.9 + Math.random() * .2) * (1 + ((st.bt > 0 ? st.batk : 0) + (st.aw > 0 ? st.awA : 0)) / 100);   // 2026-11-23 전직 각성 공격력
    const sp = m === 1 && spHit(D, st.spb > 0); if (sp) dmg *= D.spMul;   // 2026-11-23 마법사 마법 보호막: 켜진 동안 필살 +10%p
    if (!sp) /* 2026-11-23 사용자: 필살기가 터지면 치명타는 안 굴림 (둘이 같이 안 뜸) */ { const cm = critHit(D, (st.bt > 0 ? st.bcrit : 0) + (st.aw > 0 ? st.awC : 0)); if (cm) dmg *= cm; }
    if (boss) dmg *= 1 + D.bossP / 100;
    dmg = Math.max(1, Math.round(dmg));
    if (side) { st.pre = (st.pre || 0) + dmg * (side === true ? CHAIN.k : side); return; }   // 2026-11-24 강화 스킬(side = 1): 다른 몬스터에게 그대로
    hp -= dmg;
    if (D.fx?.frz && Math.random() * 100 < D.fx.frz) { const f = FREEZE.sec * (boss ? .5 : 1); nextBite += f; nextGim += f; }   // 2026-11-22 서리 해골 군주 세트 빙결: 맞은 몬스터가 잠깐 얼어 공격이 늦어짐 (보스는 절반)
    if (!boss && D.cleave) st.pre = (st.pre || 0) + dmg * (m === 1 ? D.cleave : wave ? .8 : D.cleaveSk);   // 주변 몬스터도 같이 맞음
    else if (!boss && D.pierce) st.pre = (st.pre || 0) + dmg * D.pierce;   // 궁수: 화살이 뒤 몬스터까지 뚫음
    if (D.steal) st.hp = Math.min(D.maxHp, st.hp + dmg * D.steal / 100);   // 흡혈
  };
  while (hp > 0 && steps++ < 20000) {
    // 쿨타임이 다 찬 스킬이 있으면 먼저 씀
    let ready = null; for (const k of sk) if ((cd[k.s.id] || 0) <= 0 && (!ready || k.p.cd > ready.p.cd)) ready = k;
    if (ready) {
      const { s: S, p: P } = ready; cd[S.id] = P.cd; st.casts = (st.casts || 0) + 1;
      if (S.k === 'hit') { wave = !!P.wave; for (let i = 0; i < P.n; i++) { if (P.chain && i > 0 && !boss) roll(P.m, true); else if (P.spread && i > 0 && i < P.spread && !boss) roll(P.m, 1); else if (hp > 0) roll(P.m); } if (!boss) for (let i = 0; i < (P.spin ? P.spin - 1 : P.boom || 0); i++) roll(P.boom ? P.m * (P.bk || 1) : P.m, 1);   /* 2026-11-24 전직 Lv.120 강화 스킬: 회전 베기 둘레 · 연속 사격 다른 몬스터 · 불덩이 폭발 → 다음 몬스터에 미리 */ if (P.dot && hp > 0) hp -= Math.round(D.hit * P.dot); if (P.stun) { nextBite += P.stun; nextGim += P.stun; } wave = false; }
      else if (S.k === 'summon') { st.fy = P.dur; st.fn = .3; st.fm = P.m; st.fr = P.fr; }   // 2026-11-22 요정 소환: dur초 동안 fr초마다 공격
      // 2026-11-23 전직 스킬 (직업이 달라도 같은 계산)
      else if (S.k === 'aggro') { st.ag = P.dur; st.agw = P.walk; }   // 광역 어그로: 몬스터가 몰려옴 → 걷는 시간 줄어듦
      else if (S.k === 'awake') { st.aw = P.dur; st.awA = P.atk; st.awS = P.aspd; st.awC = P.crit; }   // 전투 각성
      else if (S.k === 'storm') {   // 전 맵 광역 공격: 총피해를 한 번에 (치명타는 기대값) → 타수가 달라도 총피해 같음
        const ce = critExp(D, (st.bt > 0 ? st.bcrit : 0) + (st.aw > 0 ? st.awC : 0)), ab = (1 + ((st.bt > 0 ? st.batk : 0) + (st.aw > 0 ? st.awA : 0)) / 100) * (1 + (D.fx?.['jsk_' + P.job] || 0) / 100);   // 2026-11-23 직업 스킨(팔라딘·워록): 그 직업 스킬 공격력
        let tot = D.hit * P.m * ce * ab;
        if (P.judge || P.curse || P.gust || P.barr || P.smash || P.verdict) {   /* 2026-12-14 스트랭스 낙하 강타도 타격마다 */   /* 2026-12-03 래피드슈터 무한 탄막도 늑대 질풍과 같음 */   // 2026-11-23 워록 죽음의 저주도 같음. 사용자: 팔라딘 심판의 빛은 타격마다 치명타만 따로 굴림 (평균값 아님, 필살기는 없음)
          tot = 0; const per = D.hit * P.m / P.n * ab, bc = (st.bt > 0 ? st.bcrit : 0) + (st.aw > 0 ? st.awC : 0);
          for (let i = 0; i < P.n; i++) { let d = per; if (spHit(D, st.spb > 0)) d *= D.spMul; else { const cm = critHit(D, bc); if (cm) d *= cm; } tot += d; }   // 2026-11-23 사용자: 전직 광역 스킬도 필살기 먼저, 안 터지면 치명타
        }
        if (boss) tot *= 1 + D.bossP / 100; else { st.mapD = Math.round(tot); st.mapN = Math.max(0, (st.mapCnt || 8) - 1); }
        hp -= Math.round(tot);
      }
      else if (S.k === 'heal') { heal(); st.hp = Math.min(D.maxHp, st.hp + D.maxHp * P.v / 100); }
      else if (S.k === 'shield') { st.sh = Math.max(st.sh || 0, P.sh); if (D.magic) st.spb = MSHIELD.sec; }   // 2026-11-23 마법 보호막: 필살 +10%p
      else { st.bt = P.dur; st.batk = P.atk; st.bcrit = P.crit; }
      continue;
    }
    let nextSk = Infinity; for (const k of sk) nextSk = Math.min(nextSk, cd[k.s.id]);
    const nextFy = st.fy > 0 && st.fn <= st.fy ? Math.max(0, st.fn) : Infinity;   // 요정의 다음 공격
    if (nextFy <= nextSk && nextFy < nextHit && nextFy < nextBite && nextFy < nextGim) { const dt = nextFy; t += dt; nextHit -= dt; nextBite -= dt; nextGim -= dt; tick(dt); st.fn += st.fr; roll(st.fm); continue; }
    if (nextSk < nextHit && nextSk < nextBite && nextSk < nextGim) { t += nextSk; nextHit -= nextSk; nextBite -= nextSk; nextGim -= nextSk; tick(nextSk); continue; }
    if (nextGim < nextHit && nextGim <= nextBite) {   // 기믹 큰 공격 (막기·회피는 보통 공격과 같음)
      const dt = nextGim; t += dt; nextHit -= dt; nextBite = bite; nextGim = gm.cd; tick(dt); heal();
      if (st.sh > 0) { st.sh--; continue; }
      if (Math.random() * 100 >= D.eva) { st.hp -= gimDmg(mon, D, gm); if (gm.slow) nextHit += gm.slow; }   // 거미줄·점액: 맞으면 내 공격이 늦어짐
      if (st.hp <= D.maxHp * st.potAt / 100) drink(st, D);
      if (st.hp <= D.maxHp * st.potAt / 100) drink(st, D);   // 크게 맞으면 한 번 더 마실 수 있음
      if (st.hp <= 0) return { t, dead: true };
      continue;
    }
    if (nextHit <= nextBite) {
      const dt = nextHit; t += dt; nextBite -= dt; nextGim -= dt; nextHit = D.gap / (st.aw > 0 ? 1 + st.awS / 100 : 1); tick(dt);   // 전직 각성: 공격 속도
      roll(1);   // 지팡이는 마력, 나머지는 공격력
    } else {
      const dt = nextBite; t += dt; nextHit -= dt; nextGim -= dt; nextBite = bite; tick(dt); heal();
      // 원거리(궁수·마법사): 거리를 유지하며 싸움 → 몬스터가 다시 붙을 때까지 한 번 더 쏠 시간이 생김
      if (D.far && Math.random() < Math.min(FAR.kiteMax, FAR.kite + D.dex * .0008)) nextBite += FAR.back;
      if (st.sh > 0) { st.sh--; continue; }   // 방패·구르기·보호막
      if (Math.random() * 100 >= D.eva) st.hp -= biteDmg(mon, D);   // 물리/마법 방어력
      if (st.hp <= D.maxHp * st.potAt / 100) drink(st, D);
      if (st.hp <= 0) return { t, dead: true };
    }
  }
  heal();
  return { t, dead: hp > 0 };
}
function drink(st, D) {
  const p = st.pots, k = potPick(p, D.maxHp, st.hp);   // 화면(usePotion)과 같은 규칙
  if (!k) return;
  p[k]--; st.used++; st.hp = Math.min(D.maxHp, st.hp + POTS[k].heal(D.maxHp) * (1 + D.potP / 100));
}

// 사냥 시작
export function startHunt(c, fi, at) {
  c.hunt = { f: fi, start: at, last: at, t: 0, boss: HUNT.bossEvery, kills: 0, exp: 0, gold: 0, pots: 0, drops: 0, sold: 0, bosses: 0, best: [] };
  // 2026-11-23 나갔다 다시 들어와도 스킬 쿨타임 이어짐: 나갈 때 적어 둔 life.hcd = {at, cd} 에서 흐른 시간만큼 뺌
  const H = c.life?.hcd; if (H?.cd && H.at) { const gone = (at - H.at) / 1000, cd = {}; for (const [k, v] of Object.entries(H.cd)) if (v - gone > 0) cd[k] = +(v - gone).toFixed(2); if (Object.keys(cd).length) c.hunt.cd = cd; }
}

// 마지막 정산 뒤 흐른 시간만큼 계산. 결과(이번에 늘어난 것)를 돌려줌
// 2026-11-24 사용자: 화면을 켜고 사냥하는 동안은 화면에서 실제로 쓰러뜨린 몬스터만큼 경험치·골드·처치 수 (서버 가상 계산 안 함)
//   hk = 화면이 요청마다 같이 보내는 '지난 보고 뒤 쓰러뜨린 몬스터' {k: {몬스터 종류: 마리}}. hk가 왔거나 마지막 보고가 onlineGap 안이면 화면 모드
//   화면 보호기 · 화면을 닫은 시간(offline)은 예전처럼 가상 계산. 보스는 예전처럼 서버가 보스 시간에 계산
const HUNT_CATCH = 3700;   // 화면이 따라잡는 최대 1시간 + 여유
export function settle(c, at, onGap = HUNT.onlineGap, pu, hk) {   // onGap: 100%로 쳐 주는 시간 (화면 보호기 중이면 더 김) · pu: 화면에서 마신 물약 {종류: 개수}
  const h = c.hunt; if (!h) return null;
  if (hk?.id && h.reportId === hk.id) return null;
  if (!hk && onGap === HUNT.onlineGap && h.scr > 0 && at - h.scr > HUNT.onlineGap * 1000 && at - h.scr < HUNT_CATCH * 1000) return null;   // 2026-12-14 화면이 보고하던 사냥인데 잠깐 멈췄던 것(휴대폰 · 숨은 창) → 화면이 돌아와 따라잡은 처치를 보고할 때까지 이 시간은 정산하지 않음 (자리 비움을 겹쳐 주면 두 번 받음, 1시간 넘으면 예전처럼 자리 비움)
  if (hk?.id) h.reportId = hk.id;
  const p0 = { ...(c.pots || {}) };   // 2026-11-22 정산 전 물약 (아래에서 화면에서 마신 개수와 맞춤)
  const gap = Math.max(0, (at - h.last) / 1000);
  const cov = hk && typeof hk === 'object' ? Math.max(0, Math.min(3600, +hk.cov || 0)) : 0;   // 2026-12-14 화면이 숨김 · 보호기 중에도 실제로 계산한 사냥 초 → 그만큼은 화면 사냥으로 침 (자리 비움을 겹쳐 주지 않음)
  const online = Math.min(gap, Math.max(onGap, cov)), offline = Math.min(gap - online, HUNT.offlineMax);
  const rep = hk && typeof hk === 'object' ? hk : null, scr = !!rep || (onGap === HUNT.onlineGap && h.scr > 0 && at - h.scr <= HUNT.onlineGap * 1000);
  const repFrom = h.scr || h.start || h.last;   // 2026-11-25 보안: 지난 보고(없으면 사냥 시작) 뒤 서버 기준 흐른 시간
  if (rep) h.scr = at;
  // 화면을 닫은 시간은 50% 효율(경험치만 10%), 최대 4시간. 그중 절반(offlineHunt)은 사냥, 나머지는 마을 일(offlineLife: 생활 경험치·골드·자원)
  // debt: 지난번에 미리 당겨 쓴 시간 (자주 불러도 빨라지지 않게)
  // 2026-11-25 사용자: 화면을 닫은 시간은 더 가상 사냥하지 않음 → 아래 offlineAway(최근 사냥 속도 50%, 버프 뺌, 최대 8시간)
  let sec = (scr ? 0 : online) - (h.debt || 0), offLeft = 0;   // offLeft: 화면을 닫은 몫을 먼저 계산 (그동안 경험치는 OFF_XP배)
  h.last = at;
  const f = FIELDS[h.f], out = { sec: gap, offline, kills: 0, exp: 0, gold: 0, drops: [], sold: 0, up: 0, pots: 0, bosses: [], bossSkip: [], died: false };
  let D = derive(c);
  const st = { hp: Math.min(c.hp, D.maxHp), pots: c.pots, potAt: c.potAt, used: 0, cd: h.cd || {}, sh: 0, bt: 0, fy: h.fy?.[0] || 0, fn: h.fy?.[1] || 0, fm: h.fy?.[2] || 0, fr: h.fy?.[3] || .5, mapCnt: INCENSE.base + incLv(c) };   // fy: 요정 남은 초 (정산 사이에도 이어짐) · mapCnt: 사냥터 몬스터 수 (화면과 같음, 전직 광역 공격용)
  let steps = 0, onG = 0, onE = 0, onT = 0, scrK = 0, dropT = 0, bossOn = 0, dropK = 0; const ldK = {}, ldB = {}, KK = {}, BB = {};   /* KK · BB: 2026-12-02 화면에서 쓰러뜨린 몬스터 · 보스 (쓰러진 순간 굴림 = killDrops) */   /* dropK: 2026-12-02 전리품 = 몬스터마다 확률 (잡은 일반 몬스터 수) */   // scrK: 화면에서 실제로 잡은 마리 수 (life.hkr) · dropT · bossOn: 2026-11-25 생활 전리품 (화면에서 실제로 잡은 시간 · 화면 사냥 중 보스)   // 화면을 켜 둔 몫(offLeft가 다 쓰인 뒤)의 골드·경험치·시간 → life.hgr
  if (scr) {   // 화면에서 쓰러뜨린 몬스터 (이 사냥터 몬스터만 · 고장 막기로 요청 한 번에 종류마다 2,000마리까지)
    const pool = h.ld ? ldgPool(h.ld.lv) : null, allowedMons = pool?.mons || f.mons;
    const K = rep?.k && typeof rep.k === 'object' && D.hit > 0 ? rep.k : {};   // 2026-11-25 무기가 없으면 처치 보상 없음
    // 2026-11-25 보안: 처치 수 상한 = 그 시간 동안 사냥터에 나올 수 있는 몬스터 수 (화면은 몬스터가 쓰러지고 3초 뒤에 새로 나옴 → 한 자리에서 3초에 1마리가 최대)
    //   자리 수 = 향로까지 더한 사냥터 몬스터 수. 넉넉하게 2.5초에 1마리 + 처음 자리 수 + 여유 10 (네트워크 지연 · 재시도 · 광역 · 필살 모두 이 안). 능력치와 상관없이 정상 플레이는 절대 못 넘음
    const slots = INCENSE.base + incLv(c), el = Math.max(Math.max(0, (at - repFrom) / 1000), Math.max(0, Math.min(3600, +rep?.cov || 0))) + Math.max(0, +rep?.ex || 0)   /* 2026-12-14 cov: 휴대폰이 멈췄다 따라잡으며 한꺼번에 보고해도 화면이 계산한 시간만큼 인정 (누락 없게) */, allow0 = Math.ceil(slots * (el + 6) / 2.5) + slots + 10;
    // 2026-12-26 보안: 위 여유분(처음 자리 수 + 10 …)을 요청마다 새로 줘서, 보고를 잘게 나눠 보내거나 cov(화면이 계산한 초)를 부풀리면 처치가 공짜로 늘었음 → 서버 시계로 채워지는 통 하나(life.hkb, 사냥터를 나갔다 와도 이어짐)에서 꺼내 씀 (최대 1시간어치, 멈췄다 따라잡는 정상 플레이는 그대로)
    const KL = c.life ||= {}; { const kb = Array.isArray(KL.hkb) ? KL.hkb : [0, h.start || at]; KL.hkb = [Math.min(3610, kb[0] + Math.max(0, (at - kb[1]) / 1000) + Math.max(0, +rep?.ex || 0)), at]; }
    const allow = Math.max(0, Math.min(allow0, Math.ceil(slots * (KL.hkb[0] + 6) / 2.5) + slots + 10));
    let req = 0; for (const [k, v] of Object.entries(K)) if (Object.hasOwn(MONS, k) && allowedMons.includes(k)) req += Math.max(0, Math.min(20000, Math.floor(+v || 0)));
    let got = 0, left = Math.min(req, allow); if (req > allow) out.cheat = { req, allow, sec: Math.round(el), f: f.n };   // 넘친 몫은 안 줌 → index.js가 의심 기록
    for (const [k, v] of Object.entries(K)) {
      if (!Object.hasOwn(MONS, k) || !allowedMons.includes(k)) continue;
      const n = Math.min(left, Math.max(0, Math.min(20000, Math.floor(+v || 0)))); left -= n; scrK += n; if (n) KK[k] = (KK[k] || 0) + n;
      const mk = h.ld ? ldgMon(h.f, h.ld.lv, MONS[k], false) : MONS[k];   /* 2026-12-02 전리품 던전: 내 레벨에 맞춘 몬스터 */
      for (let i = 0; i < n; i++) { const lv0 = c.lv, [g, e] = reward(c, h, out, f, mk, D, false, 1); onG += g; onE += e; if (c.lv !== lv0) D = derive(c); }
      got += n;
    }
    if (got > 0) KL.hkb[0] = +(KL.hkb[0] - got * 2.5 / slots).toFixed(2);
    if (h.ld && rep?.b > 0) {   // 2026-12-02 전리품 던전 보스: 화면에서 잡은 수 (나온 웨이브 × 3까지만)
      const el = (at - h.ld.at) / 1000 + (h.ld.ex || 0) + Math.max(0, +rep?.ex || 0) + 5, due = LOOTDG.waves.filter(w => el >= w).length * LOOTDG.bossN, nb = Math.max(0, Math.min(Math.floor(+rep.b || 0), due - (h.ld.bk || 0)));
      const hasBossReport = rep.bk && typeof rep.bk === 'object', BK = []; if (hasBossReport) for (const [k, v] of Object.entries(rep.bk)) { const B = pool.bosses.find(x => x.k === k); if (B) for (let i = 0; i < Math.min(12, Math.floor(+v || 0)); i++) BK.push(B); }   /* 2026-12-02 어느 사냥터 보스였는지 (없으면 무작위) */
      for (let i = 0; i < nb && (!hasBossReport || i < BK.length); i++) { const B0 = hasBossReport ? BK[i] : pick(pool.bosses), bm = ldgMon(h.f, h.ld.lv, B0, true); const [g, e] = reward(c, h, out, f, bm, D, true, 1); onG += g; onE += e; out.bosses.push(B0.n); BB[B0.k] = (BB[B0.k] || 0) + 1; h.ld.bk = (h.ld.bk || 0) + 1; }
      if (nb) D = derive(c);
    }
    const exT = Math.max(0, Math.min(online * 9 + 5, +rep?.ex || 0));   // ex = 개발자 배속으로 더 흐른 게임 시간 (테스트 서버만, index.js가 거름)
    if (got > 0 || Object.keys(BB).length) { const fo = (k, boss) => h.ld ? FIELDS[ldgFieldOf(boss ? pool.bosses.find(x => x.k === k) : MONS[k], boss)]?.id : f.id; const m = killDrops(c, h, KK, BB, fo, at, h.ld ? LOOTDG.mul : 1, D.fx?.lootP || 0); if (m) { out.mats = { ...(out.mats || {}) }; out.matsK = { ...(out.matsK || {}) }; for (const [k, q] of Object.entries(m)) { out.mats[k] = (out.mats[k] || 0) + q; out.matsK[k] = (out.matsK[k] || 0) + q; if (h.ld) { const T = h.ld.m ||= {}; T[k] = (T[k] || 0) + q; } } } }
    if (got > 0 && rep) { dropT += Math.min(150, Math.max(0, (at - (h.dropAt || repFrom)) / 1000)) + exT; h.dropAt = at; }   /* 2026-11-26 지난번 전리품 시간을 센 뒤 흐른 시간 (보고 없는 요청 · 처치 0인 요청 사이 시간도 다음 처치 보고 때 같이 셈, 최대 150초) */   // 그 사이 실제로 잡은 몬스터가 있을 때만 전리품 시간 (2026-11-26 배속이면 전리품 시간도 빨리)
    h.t += online + exT; onT += online; if (h.ld && exT) h.ld.ex = (h.ld.ex || 0) + exT;   /* 2026-12-02 테스트 배속이면 전리품 던전 시계도 빠르게 */   // ex = 개발자 3배속으로 더 흐른 게임 시간 (테스트 서버만, index.js가 거름) → 보스 시계도 3배
  }
  // 2026-11-26 제보 (민대21: 갱신하면 분당 처치 100 → 60): 화면 보호기(창이 가려지거나 내려감) 동안은 서버가 가상 전투로 계산해서 실제 화면보다 느렸음
  //   → 화면에서 실제로 잡던 분당 처치 수(life.hkr, 최근 30분 무게 평균)가 1분 넘게 쌓여 있으면 그 속도로 이 사냥터 몬스터를 잡은 것으로 침. 보스는 예전처럼 아래에서
  const svOn = !scr && onGap !== HUNT.onlineGap;   // 2026-12-01 사용자: 화면 보호기 사냥도 전리품 (시간 · 보스 모두, 시간당 상한은 huntDrops가 그대로)
  if (h.ld) { sec = 0; h.boss = h.t + 1e9; }   // 2026-12-02 전리품 던전: 가상 사냥 · 서버 보스 없음 (화면에서 잡은 것만)
  const svk = !h.ld && svOn && Array.isArray(c.life?.hkr) && c.life.hkr[1] >= 60 && c.life.hkr[0] > 0 ? c.life.hkr[0] : 0;
  if (svk && sec > 0) {
    const want = sec * svk / 60 + (h.kfr || 0), n = Math.min(5000, Math.floor(want)); h.kfr = want - n;
    for (let i = 0; i < n; i++) { const lv0 = c.lv, [g, e] = reward(c, h, out, f, MONS[pick(f.mons)], D, false, 1); onG += g; onE += e; if (c.lv !== lv0) D = derive(c); }
    h.t += sec; onT += sec; dropT += sec; dropK += n; sec = 0;
  }
  // 2026-11-21 보스 시간이 됐으면 남은 시간이 없어도 바로 보스전 (화면이 보스 시간에 맞춰 정산을 부름. 쓴 시간은 debt로 넘어감)
  if (D.hit <= 0) sec = 0;   // 2026-11-25 무기가 없으면 공격 못 함 → 아무것도 못 잡음 (보스도)
  while (D.hit > 0 && (sec > 0 || (h.t >= h.boss && !out.died)) && steps++ < MAX_STEPS) {
    const lv0 = c.lv, isBoss = h.t >= h.boss;
    if (isBoss) {
      h.boss += HUNT.bossEvery;
      // 보스: 이길 수 있을 때만 싸움 (질 것 같으면 피해서 손해 없음). 2026-11-21 보스전은 늘 풀 컨디션(체력 가득·스킬 쿨타임 0)으로 계산 → 이기고 지는 게 들쭉날쭉하지 않게
      // life.bossF(사냥 현황판 '강한 보스도 싸우기' 체크)면 질 것 같아도 싸움 → 지면 쓰러짐
      const test = { ...st, hp: D.maxHp, sh: 0, bt: 0, fy: 0, pots: { ...st.pots }, cd: {}, used: 0 }, r = fight(test, D, f.boss, true);
      if (r.dead && !c.life?.bossF) { out.bossSkip.push(f.boss.n); h.boss = h.t + HUNT.bossEvery; continue; }
      Object.assign(st, { ...test, cd: { ...st.cd }, fy: 0, used: st.used + test.used }); c.pots = st.pots;
      if (r.dead) { sec -= r.t; h.t += r.t; out.died = true; out.bossDied = f.boss.n; break; }
      sec -= r.t; h.t += r.t; h.boss = h.t + HUNT.bossEvery;   // 2026-11-21 다음 보스는 보스를 잡은 때부터 5분
      const on = offLeft <= 0, [g, e] = reward(c, h, out, f, f.boss, D, true, on ? 1 : OFF_XP()); offLeft -= r.t; if (on) { onG += g; onE += e; onT += r.t; }
      out.bosses.push(f.boss.n); if (on && (scr || svOn)) bossOn++;
    } else {
      const mon = MONS[pick(f.mons)], r = fight(st, D, mon, false);
      sec -= r.t; h.t += r.t;
      if (r.dead) { out.died = true; break; }
      const on = offLeft <= 0, [g, e] = reward(c, h, out, f, mon, D, false, on ? 1 : OFF_XP()); offLeft -= r.t; if (on) { onG += g; onE += e; onT += r.t; if (svOn) { dropT += r.t; dropK++; } }
    }
    if (c.lv !== lv0) { D = derive(c); st.hp = D.maxHp; }   // 레벨업하면 체력 가득
  }
  h.debt = sec < 0 ? -sec : 0; h.fy = st.fy > 0 ? [+st.fy.toFixed(2), +st.fn.toFixed(2), st.fm, st.fr] : undefined; h.cd = Object.fromEntries(Object.entries(st.cd).map(([k, v]) => [k, Math.max(0, +v.toFixed(2))]));
  // 2026-11-22 물약이 줄었다가 다시 차 보이던 것 고침 (사용자 결정 A): 종류마다 '서버 계산에서 마신 수'와 '화면에서 실제로 마신 수' 중 큰 쪽을 뺌
  // → 화면 숫자보다 늘어나는 일이 없음. 화면이 0이라고 보내도 서버 계산만큼은 빠져서 공짜 물약은 안 생김
  let used = 0;
  for (const k of Object.keys(POTS)) {
    const had = Math.max(0, p0[k] || 0), sim = Math.max(0, had - (c.pots?.[k] || 0)), scr = Math.max(0, Math.min(200, Math.floor(+(pu?.[k]) || 0)));
    const n = Math.min(had, Math.max(sim, scr)); if (c.pots) c.pots[k] = had - n; used += n;
  }
  c.hp = Math.max(0, Math.round(st.hp)); out.pots = used; h.pots += used;
  // 2026-11-21 내 실제 사냥 속도 (1분당 골드·경험치): 최근 30분(HUNT_RATE.keep)쯤을 무게로 한 평균
  if (c.life && !h.ld && scr && online >= 5 && D.hit > 0) { const [k0, w0] = Array.isArray(c.life.hkr) ? c.life.hkr : [0, 0], w = Math.min(HUNT_RATE.keep, w0 + online), k = online / (Math.min(HUNT_RATE.keep, w0) + online); c.life.hkr = [Math.round((k0 + (scrK / online * 60 - k0) * k) * 10) / 10, Math.round(w)]; }   // 2026-11-26 화면에서 잡은 분당 처치 수 (화면 보호기 계산용)
  if (c.life && !h.ld && onT >= 10) {
    const [g0, e0, w0] = Array.isArray(c.life.hgr) ? c.life.hgr : [0, 0, 0], w = Math.min(HUNT_RATE.keep, w0 + onT), k = onT / (Math.min(HUNT_RATE.keep, w0) + onT);
    const P = derive(c, { fx: awayFx(c) }), pg = (100 + (P.goldB || 0)) / (100 + (D.goldB || 0)), pe = (100 + (P.expB || 0)) / (100 + (D.expB || 0));   // 2026-11-25 버프 뺀 몫도 따로 (방치 보상용)
    const g3 = c.life.hgr?.[3] ?? g0 * pg, e3 = c.life.hgr?.[4] ?? e0 * pe;
    c.life.hgr = [Math.round(g0 + (onG / onT * 60 - g0) * k), Math.round(e0 + (onE / onT * 60 - e0) * k), Math.round(w), Math.round(g3 + (onG * pg / onT * 60 - g3) * k), Math.round(e3 + (onE * pe / onT * 60 - e3) * k)];
  }
  // 2026-11-22 황금 던전 티켓 드랍 (아주 드묾): 화면을 켜 둔 사냥 시간(onT)으로만, 5시간에 1장꼴. 화면을 닫은 몫은 안 침
  if (c.life && onT > 0 && Math.random() < 1 - Math.exp(-onT / HUNT_TIX.sec)) {
    const g = c.life.gdg = { ...(c.life.gdg || {}) }, t = gdgTix(g, at);
    if (t.n < HUNT_TIX.max) { g.n = t.n + 1; g.day = t.day; delete g.used; out.tix = 1; cntAdd(c, 'huntTix'); }
  }
  if (c.life && !h.ld && onT > 0 && Math.random() < 1 - Math.exp(-onT / HUNT_TIX.sec)) {   // 전리품 던전 안에서는 같은 던전 티켓이 떨어지지 않음
    const g = c.life.ldg = { ...(c.life.ldg || {}) }, t = gdgTix(g, at);
    if (t.n < HUNT_TIX.max) { g.n = t.n + 1; g.day = t.day; out.ltix = 1; cntAdd(c, 'huntLtix'); }
  }
  cntAdd(c, 'kills', out.kills); if (out.bosses.length) cntAdd(c, 'boss', out.bosses.length);
  if (out.gold > 0) cntAdd(c, 'huntG', out.gold); if (onT > 0) cntAdd(c, 'huntSec', Math.round(onT));   // 2026-11-23 세부 기록
  if (dropT > 0 || bossOn > 0 || dropK > 0) { const m = h.ld ? ldDrops(c, f, h, dropT, bossOn, dropK, ldK, ldB, at, D) : huntDrops(c, f.id, dropT, bossOn, at, Math.random, { kills: dropK, loot: D.fx?.lootP || 0, mul: 1 }); if (h.ld && m) { const T = h.ld.m ||= {}; for (const [k, q] of Object.entries(m)) if (k !== '_lsk') T[k] = (T[k] || 0) + q; } if (m?._lsk) { out.lsk = m._lsk; delete m._lsk; } if (m && Object.keys(m).length) { const T = out.mats = { ...(out.mats || {}) }; for (const [k, q] of Object.entries(m)) T[k] = (T[k] || 0) + q; } }   // 2026-11-25 사냥 전리품 (오프라인 몫 · 황금 던전 · 레이드는 없음)
  if (!h.ld && out.mats) {
    const totals = h.m ||= {};
    for (const [id, qty] of Object.entries(out.mats)) totals[id] = (totals[id] || 0) + qty;
  }
  if (offline >= 60 && !out.died && !h.ld) out.away = offlineAway(c, offline);   // 2026-11-25 방치 보상 (생활 보상은 없앰)
  if (out.died) {
    cntAdd(c, 'died');
    const lost = Math.floor(h.gold * HUNT.deathLoss);
    const lg = Math.min(c.gold, lost); c.gold -= lg; cntAdd(c, 'lostG', lg); out.lost = lost; out.summary = summary(h, at);   // 2026-11-30 회계: 쓰러짐 손해 = 소각 lostG
    keepCd(c, at); c.hunt = null; c.hp = Math.round(derive(c).maxHp * .3); c.hpAt = at;
  }
  return out;
}
function reward(c, h, out, f, mon, D, boss, xm = 1) {
  const e = Math.max(1, Math.round(mon.exp * expPenalty(c.lv, mon.lv) * (1 + D.expB / 100) * xm));
  const g = Math.max(1, Math.round(mon.gold * HUNT.goldMul * (1 + D.goldB / 100) * (.8 + Math.random() * .4)));
  out.up += addExp(c, e);
  c.gold += g; out.kills++; out.exp += e; out.gold += g; h.kills++; h.exp += e; h.gold += g;
  if (boss) h.bosses++;
  if (mon.k) cntAdd(c, 'mk_' + mon.k);   // 2026-11-21 몬스터 뱃지: 종류별 처치 수
  if (mon.k && c.lv >= LV_CAP) cntAdd(c, 'm2_' + mon.k);   // 2026-11-28 사용자: 200레벨(최고 레벨) 이후 잡은 몬스터 종류별 수 (내 정보 맨 아래)
  cntAdd(c, 'kw_' + (D.cls || 'sword'));   // 2026-11-23 전직 조건: 무기(클래스)별 처치 수 (서버 정산에서 한 마리에 한 번만 셈)
  { const j = jobOf(c); if (j && JOBS[j].cls === D.cls) cntAdd(c, 'kj_' + j); }   // 2026-11-23 전직 뒤 그 직업으로 잡은 수 (Lv.110·120 스킬 해금 조건)
  return [g, e];
}
export function summary(h, at) {
  return { f: h.f, sec: Math.round((at - h.start) / 1000), kills: h.kills, exp: h.exp, gold: h.gold, pots: h.pots, drops: h.drops, sold: h.sold, bosses: h.bosses, best: h.best, m: h.m || {}, ...(h.ld && { ld: { m: h.ld.m || {}, bk: h.ld.bk || 0 } }) };
}

// 사냥터를 떠날 때 부름: 남은 스킬 쿨타임 기억 (2026-11-23)
export function keepCd(c, at) { const cd = c.hunt?.cd; if (c.life) c.life.hcd = cd && Object.keys(cd).length ? { at, cd } : undefined; }

// 2026-12-02 전리품 던전: 잡은 몬스터가 원래 나오는 사냥터의 전리품으로 (사냥터마다 나눠 굴림)
function ldDrops(c, f, h, dropT, bossOn, dropK, ldK, ldB, at, D) {
  const own = FIELDS.indexOf(f), K = { ...ldK }, B = { ...ldB };
  const restK = dropK - Object.values(K).reduce((a, n) => a + n, 0), restB = bossOn - Object.values(B).reduce((a, n) => a + n, 0);
  if (restK > 0) K[own] = (K[own] || 0) + restK; if (restB > 0) B[own] = (B[own] || 0) + restB;
  const ids = [...new Set([...Object.keys(K), ...Object.keys(B)].map(Number))].filter(i => i >= 0 && FIELDS[i]); if (!ids.includes(own)) ids.unshift(own);
  const got = {}; let first = true;
  for (const i of ids) { const m = huntDrops(c, FIELDS[i].id, first ? dropT : 0, B[i] || 0, at, Math.random, { kills: K[i] || 0, loot: D.fx?.lootP || 0, mul: LOOTDG.mul }); first = false; if (!m) continue;
    for (const [k, q] of Object.entries(m)) { if (k === '_lsk') (got._lsk ||= []).push(...q); else got[k] = (got[k] || 0) + q; } }
  return Object.keys(got).length ? got : null;
}
