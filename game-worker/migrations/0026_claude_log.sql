-- 2026-11-25 🌱 클로드 NPC: 불린 질문과 클로드 대답을 모두 기록 (대답을 개선하려고, 사용자 요청)
-- kind: ans 대답함 · fallback 모르는 말이라 기본 대답 · sensitive 민감해서 무대응 · limit 너무 잦아서 넘어감
CREATE TABLE IF NOT EXISTS claude_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at INTEGER NOT NULL,
  user_id INTEGER,
  lv INTEGER,
  q TEXT NOT NULL,
  a TEXT,
  topic TEXT,
  kind TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS claude_log_at ON claude_log (at);
CREATE INDEX IF NOT EXISTS claude_log_kind ON claude_log (kind, at);
