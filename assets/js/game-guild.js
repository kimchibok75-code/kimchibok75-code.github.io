import { MAT_BY, hash32 } from './game-life.js';
import { FOOD_BY } from './game-rules.js';

export const GUILD_OPEN_MS = 72 * 3600e3;
export const GUILD_WORK_MS = 24 * 3600e3;
export const GUILD_MAX_QTY = 10000;
export const GUILD_MAX_GOLD = 100000000;
export const GUILD_TITLE_MAX = 42;

const titleTemplates = {
  요리: [
    n => n + ' 먹으려고 점심을 안 먹었어요',
    n => '길드 회식 메뉴 · ' + n,
    n => '냄비는 제가 씻을게요 · ' + n,
    n => '모험은 배부른 다음에 · ' + n,
  ],
  원물: [
    n => n + ' 한 짐만 부탁해요',
    n => '창고가 텅 비었어요 · ' + n,
    n => '길 떠나는 김에 ' + n + ' 어때요?',
    n => n + ', 제가 캐려다 삽만 부러졌어요',
    n => '오늘도 재료가 모자라요 · ' + n,
    n => '창고지기가 찾습니다 · ' + n,
    n => '장바구니에 ' + n + ' 담아 주세요',
    n => '비 오기 전에 ' + n + ' 좀 구해 주세요',
  ],
  전리품: [
    n => '사냥 다녀오는 길에 · ' + n,
    n => '장비는 챙겼고 ' + n + '만 없어요',
    n => '오늘의 수색 목록 1번 · ' + n,
    n => '배낭에 남는 ' + n + ' 있나요?',
    n => '몹한테 물었더니 대답이 없네요 · ' + n,
    n => '용감한 모험가를 찾습니다 · ' + n,
    n => '전리품 자루 확인 부탁 · ' + n,
    n => '발자국을 따라가면 · ' + n,
  ],
  '보스 소재': [
    n => '대장한테 빌려 올 것 · ' + n,
    n => '보스 방에 두고 온 물건 · ' + n,
    n => '길드장이 직접 붙인 쪽지 · ' + n,
    n => '소문이 사실이라면 · ' + n,
    n => '가실 분? 저는 길드에서 기다릴게요 · ' + n,
    n => '보스에게는 비밀 · ' + n,
    n => '멀쩡히 돌아오는 게 첫째 · ' + n,
    n => '이걸 구하면 한턱낼게요 · ' + n,
  ],
  가공품: [
    n => '공방 불 켜신 분 계세요? · ' + n,
    n => '오늘 마감인데 ' + n + '이 모자라요',
    n => '망치 잘 쓰는 분께 · ' + n,
    n => '작업대 한 칸만 빌려 주세요 · ' + n,
    n => '견습생의 첫 부탁 · ' + n,
    n => '잘 만든 ' + n + ' 환영!',
    n => '손재주 좋은 모험가를 찾습니다 · ' + n,
    n => '공방 문 닫기 전에 · ' + n,
  ],
};
export function guildDefaultTitle(id, item) {
  const material = guildItem(item);
  if (!material) return '길드 물품 조달 의뢰';
  const titles = titleTemplates[material.type];
  return [...titles[hash32(id) % titles.length](material.n)].slice(0, GUILD_TITLE_MAX).join('');
}

const guildTypes = new Set(['원물', '전리품', '보스 소재', '가공품']);
export const guildItem = id => {
  if (!Object.hasOwn(MAT_BY, id)) return null;
  const m = MAT_BY[id];
  const food = FOOD_BY[id];
  return (m.phase === 1 && guildTypes.has(m.type)) || (m.type === '요리' && food && !food.legend) ? m : null;
};
export const guildItems = () => Object.values(MAT_BY).filter(m => guildItem(m.id));
export function guildQty(life, id) {
  const bag = id === 'wood' || id === 'stone' ? life?.res : life?.mat;
  return Math.max(0, Math.floor(bag?.[id] || 0));
}
