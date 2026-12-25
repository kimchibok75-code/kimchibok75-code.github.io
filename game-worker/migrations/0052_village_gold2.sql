-- 2026-12-26 사용자: 공동 건설 골드 기여도 2배는 앞으로 하는 기부부터. gold2 = 그중 새 점수(2,500골드 = 1점)로 세는 골드 (gold에도 들어 있음, 지난 기부는 5,000 = 1점 그대로)
ALTER TABLE village_give2 ADD COLUMN gold2 INTEGER NOT NULL DEFAULT 0;
