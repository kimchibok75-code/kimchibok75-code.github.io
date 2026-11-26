-- 2026-11-27 공동 건설 기여도 순위: 공사(lv)마다 사람이 실제로 보낸 목재 · 석재 · 골드 양
-- 점수는 저장하지 않고 읽을 때 VILLAGE_SCORE(game-rules.js)로 계산 → 계수를 바꾸면 바로 반영
CREATE TABLE IF NOT EXISTS village_give2 (user_id INTEGER NOT NULL, lv INTEGER NOT NULL, wood INTEGER NOT NULL DEFAULT 0, stone INTEGER NOT NULL DEFAULT 0, gold INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (user_id, lv));
CREATE INDEX IF NOT EXISTS village_give2_lv ON village_give2(lv);
-- 예전 기부 기록(activity 'give' = 처음부터 남아 있음)으로 채움. 그 기부가 몇 번째 공사였는지 = 그때까지 완공된 수(chronicle 'village').
-- 계정을 초기화한 사람은 초기화 뒤 기부만 (초기화 때 기여도도 지웠으므로)
INSERT OR REPLACE INTO village_give2 (user_id, lv, wood, stone, gold, at)
SELECT a.user_id,
  (SELECT COUNT(*) FROM chronicle c WHERE c.kind = 'village' AND c.at < a.at) AS lv,
  SUM(COALESCE(json_extract(a.detail, '$.wood'), 0)), SUM(COALESCE(json_extract(a.detail, '$.stone'), 0)), SUM(COALESCE(json_extract(a.detail, '$.gold'), 0)), MAX(a.at)
FROM activity a
WHERE a.kind = 'give' AND json_valid(a.detail)
  AND a.at > COALESCE((SELECT MAX(r.at) FROM activity r WHERE r.user_id = a.user_id AND r.kind = 'reset'), 0)
GROUP BY a.user_id, lv;
-- 역대 누적 점수(기부왕 · 랭킹이 씀)도 새 계수로 다시 계산 (목재 1 · 석재 1.2 · 골드 1/5000점)
UPDATE village_give SET score = COALESCE((SELECT SUM(wood * 1.0 + stone * 1.2 + gold / 5000.0) FROM village_give2 g WHERE g.user_id = village_give.user_id), score);
