import { GATHER_AREAS } from '../../assets/js/game-map.js';
import { GATHER_DAILY_MS } from '../../assets/js/game-life.js';

const DAY = 864e5, KST = 9 * 3600e3, GRACE = 45000, GRACE_BG = 600e3;   // 2026-12-03 화면 보호기(숨은 탭) 중엔 브라우저가 타이머를 1분에 한 번으로 늦춰서 10분까지 기다림
const dayOf = at => Math.floor((at + KST) / DAY);

function advanceUsage(usage, at, day) {
  if (usage.day !== day) {
    usage.day = day;
    usage.used = 0;
  }
  if (!usage.lease) return;
  const start = Math.max(usage.last, day * DAY - KST), gr = usage.bg ? GRACE_BG : GRACE;
  usage.used = Math.min(GATHER_DAILY_MS, usage.used + Math.max(0, Math.min(at, usage.last + gr) - start));
  if (at > usage.last + gr || usage.used >= GATHER_DAILY_MS) delete usage.lease;
  else usage.last = at;
}

// 2026-12-04 사용자 제보: 바위 골짜기에서 채굴하면서 카페 알바가 됨 → 채집 구역 안(입장 정보가 살아 있음)이면 알바 막기
export const gatherAreaLeaveAll = (c, at) => { const A = c.life?.gatherArea; if (!A || A.area) return; const day = dayOf(at); for (const u of Object.values(A)) if (u && u.lease) { advanceUsage(u, at, day); delete u.lease; } };   // 2026-12-09 마을에서 카페 알바를 시작하면 남은 입장 정보 끝내기
export const inGatherArea = (c, at) => Object.values(c.life?.gatherArea || {}).some(u => u && u.lease && at <= (u.last || 0) + (u.bg ? GRACE_BG : GRACE));
export function gatherAreaTime(c, at, action, areaId, lease, bg) {
  const day = dayOf(at);
  const valid = typeof lease === 'string' && /^[a-f0-9-]{36}$/.test(lease);
  if (!valid || !['enter', 'tick', 'leave'].includes(action) || !GATHER_AREAS.some(a => a.id === areaId)) {
    return { left: GATHER_DAILY_MS, active: false };
  }
  const timers = c.life.gatherArea ||= {};
  if (timers.area) {
    // Attribute the old shared timer to the last visited area.
    const { area, day, used, lease, last } = timers;
    c.life.gatherArea = { [area]: { day, used, lease, last } };
  }
  const areas = c.life.gatherArea;
  const usage = areas[areaId] ||= {};
  if (action !== 'enter' && usage.lease !== lease) {
    return { left: usage.day === day ? GATHER_DAILY_MS - (usage.used || 0) : GATHER_DAILY_MS, active: false };
  }
  advanceUsage(usage, at, day);
  if (action === 'tick' && usage.lease === lease) { if (bg) usage.bg = 1; else delete usage.bg; }   // 2026-12-03 화면이 숨었다는 표시 (다음 신호까지 10분)
  if (action === 'enter') delete usage.bg;
  const left = GATHER_DAILY_MS - usage.used;
  if (action === 'enter' && left) {
    for (const [key, other] of Object.entries(areas)) {
      if (key === areaId || !other.lease) continue;
      advanceUsage(other, at, day);
      delete other.lease;
    }
    Object.assign(usage, { lease, last: at });
  }
  const active = usage.lease === lease;
  if (active && action === 'leave') delete usage.lease;
  return { left, active: active && action !== 'leave' };
}
