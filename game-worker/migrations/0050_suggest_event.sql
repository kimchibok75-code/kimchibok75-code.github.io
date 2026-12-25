-- 2026-12-25 연말 건의 이벤트: 쪽지에 이벤트 코인 붙이기 (got_at = 받은 시각, 기한 없음) · 건의 승인 시각 (한 글에 한 번)
ALTER TABLE letters ADD COLUMN coin INTEGER NOT NULL DEFAULT 0;
ALTER TABLE letters ADD COLUMN got_at INTEGER NOT NULL DEFAULT 0;
ALTER TABLE suggestions ADD COLUMN ok_at INTEGER NOT NULL DEFAULT 0;
