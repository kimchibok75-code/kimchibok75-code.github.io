-- 2026-11-23 마을 금고: 장비·스킬 뽑기와 강화에 쓴 골드의 1%가 마을회관에 모임 (쓸 곳은 나중에)
ALTER TABLE village ADD COLUMN fund REAL NOT NULL DEFAULT 0;
