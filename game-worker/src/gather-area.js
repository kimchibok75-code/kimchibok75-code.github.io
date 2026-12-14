import { GATHER_AREAS } from '../../assets/js/game-map.js';
import { GATHER_DAILY_MS } from '../../assets/js/game-life.js';

const DAY = 864e5, KST = 9 * 3600e3, GRACE = 45000, GRACE_BG = 600e3;   // 2026-12-03 화면 보호기(숨은 탭) 중엔 브라우저가 타이머를 1분에 한 번으로 늦춰서 10분까지 기다림
const dayOf = at => Math.floor((at + KST) / DAY);
// 2026-12-11 사용자: 채집 구역 하나를 하루 한 번 3시간 연장 (life.gaExt = {d: 한국 날짜, a: 구역 id})
export const GATHER_EXT_MS = 3 * 3600e3;
const extOf = (c, day) => { const e = c.life?.gaExt; return e && e.d === day ? e.a : ''; };
// 2026-12-14 보상 (제보: 창을 내리면 채집 구역 자동 진행이 거의 멈췄음, 12-03 ~ 12-14): 정한 한국 날짜 동안 모든 구역 하루 이용 시간 +ms. ms 0이면 꺼짐
export const GA_BONUS = { ms: 2 * 3600e3, from: '2026-12-15', to: '2026-12-21' };
const kday = s => dayOf(Date.parse(s + 'T00:00:00+09:00'));
export const gaBonusOf = day => (GA_BONUS.ms && day >= kday(GA_BONUS.from) && day <= kday(GA_BONUS.to) ? GA_BONUS.ms : 0);
const capOf = (c, areaId, day) => GATHER_DAILY_MS + gaBonusOf(day) + (extOf(c, day) === areaId ? GATHER_EXT_MS : 0);

function advanceUsage(usage, at, day, cap = GATHER_DAILY_MS) {
  if (usage.day !== day) {
    usage.day = day;
    usage.used = 0;
  }
  if (!usage.lease) return;
  const start = Math.max(usage.last, day * DAY - KST), gr = usage.bg ? GRACE_BG : GRACE;
  usage.used = Math.min(cap, usage.used + Math.max(0, Math.min(at, usage.last + gr) - start));
  if (at > usage.last + gr || usage.used >= cap) delete usage.lease;
  else usage.last = at;
}

// 2026-12-04 사용자 제보: 바위 골짜기에서 채굴하면서 카페 알바가 됨 → 채집 구역 안(입장 정보가 살아 있음)이면 알바 막기
export const gatherAreaLeaveAll = (c, at) => { const A = c.life?.gatherArea; if (!A || A.area) return; const day = dayOf(at); for (const [k, u] of Object.entries(A)) if (u && u.lease) { advanceUsage(u, at, day, capOf(c, k, day)); delete u.lease; } };   // 2026-12-09 마을에서 카페 알바를 시작하면 남은 입장 정보 끝내기
export const inGatherArea = (c, at) => Object.values(c.life?.gatherArea || {}).some(u => u && u.lease && at <= (u.last || 0) + (u.bg ? GRACE_BG : GRACE));
export function gatherAreaTime(c, at, action, areaId, lease, bg) {
  const day = dayOf(at);
  const valid = typeof lease === 'string' && /^[a-f0-9-]{36}$/.test(lease);
  if (!valid || !['enter', 'tick', 'leave'].includes(action) || !GATHER_AREAS.some(a => a.id === areaId)) {
    return { left: GATHER_DAILY_MS, active: false };
  }
  const cap = capOf(c, areaId, day), ext = extOf(c, day);
  const timers = c.life.gatherArea ||= {};
  if (timers.area) {
    // Attribute the old shared timer to the last visited area.
    const { area, day, used, lease, last } = timers;
    c.life.gatherArea = { [area]: { day, used, lease, last } };
  }
  const areas = c.life.gatherArea;
  const usage = areas[areaId] ||= {};
  if (action !== 'enter' && usage.lease !== lease) {
    return { left: usage.day === day ? Math.max(0, cap - (usage.used || 0)) : cap, active: false, cap, ext };
  }
  advanceUsage(usage, at, day, cap);
  if (action === 'tick' && usage.lease === lease && bg !== undefined) { if (bg) usage.bg = 1; else delete usage.bg; }   // 2026-12-08 제보: 낚시 · 밭 · 채집 요청(bg 없음)이 숨은 탭 표시를 지워서 45초 만에 입장이 끊겼음 → 확인 신호만 바꿈   // 2026-12-03 화면이 숨었다는 표시 (다음 신호까지 10분)
  if (action === 'enter') delete usage.bg;
  const left = Math.max(0, cap - usage.used);
  if (action === 'enter' && left) {
    for (const [key, other] of Object.entries(areas)) {
      if (key === areaId || !other.lease) continue;
      advanceUsage(other, at, day, capOf(c, key, day));
      delete other.lease;
    }
    Object.assign(usage, { lease, last: at });
  }
  const active = usage.lease === lease;
  if (active && action === 'leave') delete usage.lease;
  return { left, active: active && action !== 'leave', cap, ext };
}
export function gatherExtend(c, at, areaId, lease) {
  const day = dayOf(at), A = GATHER_AREAS.find(a => a.id === areaId);
  if (!A) return { err: '없는 채집 구역이에요' };
  const done = extOf(c, day);
  if (done) return { err: done === areaId ? '오늘은 이미 이 구역을 연장했어요' : `오늘은 이미 ${GATHER_AREAS.find(a => a.id === done)?.name || '다른 구역'}을(를) 연장했어요` };
  c.life.gaExt = { d: day, a: areaId };
  return { gatherArea: gatherAreaTime(c, at, 'tick', areaId, lease) };
}
