-- 2026-12-25 쪽지: 관리자가 한 사람에게 보냄 (답장 없음). read_at = 받은 사람이 연 시각
CREATE TABLE IF NOT EXISTS letters (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  uid INTEGER NOT NULL,
  from_id INTEGER NOT NULL,
  body TEXT NOT NULL,
  at INTEGER NOT NULL,
  read_at INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS letters_uid ON letters (uid, id DESC);
