import { MAT_BY, hash32 } from './game-life.js';

export const GUILD_OPEN_MS = 72 * 3600e3;
export const GUILD_WORK_MS = 24 * 3600e3;
export const GUILD_MAX_QTY = 10000;
export const GUILD_MAX_GOLD = 100000000;
export const GUILD_TITLE_MAX = 42;

const titleTemplates = {
  원물: [n => n + ' 채집 부탁', n => '마을에 필요한 ' + n, n => n + ' 보급 의뢰'],
  전리품: [n => n + ' 회수 의뢰', n => '찾습니다 · ' + n, n => '사냥터 수색 · ' + n],
  '보스 소재': [n => n + ' 확보 의뢰', n => '위험 지역 수색 · ' + n, n => '토벌 전리품 · ' + n],
  가공품: [n => n + ' 제작 요청', n => n + ' 납품 의뢰', n => '공방에 부탁 · ' + n],
};
export function guildDefaultTitle(id, item) {
  const material = guildItem(item);
  if (!material) return '길드 물품 조달 의뢰';
  const titles = titleTemplates[material.type];
  return [...titles[hash32(id) % titles.length](material.n)].slice(0, GUILD_TITLE_MAX).join('');
}

const guildTypes = new Set(['원물', '전리품', '보스 소재', '가공품']);
export const guildItems = Object.values(MAT_BY).filter(m => m.phase === 1 && guildTypes.has(m.type));
export const guildItem = id => Object.hasOwn(MAT_BY, id) && MAT_BY[id].phase === 1 && guildTypes.has(MAT_BY[id].type) ? MAT_BY[id] : null;
export function guildQty(life, id) {
  const bag = id === 'wood' || id === 'stone' ? life?.res : life?.mat;
  return Math.max(0, Math.floor(bag?.[id] || 0));
}
