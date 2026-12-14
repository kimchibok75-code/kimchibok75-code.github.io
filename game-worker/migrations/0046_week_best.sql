-- 2026-12-14 사용자: 대형 수조 · 작물 순위대는 이번 주(일요일 0시 KST부터) 기록으로
-- kind = 'fish'(제일 큰 물고기 길이) | 'crop'(제일 무거운 작물 무게), wk = 주 번호 (weekNo), v = 비교 값, info = {id, len|g, p}
CREATE TABLE IF NOT EXISTS week_best (
  kind TEXT NOT NULL, wk INTEGER NOT NULL, user_id INTEGER NOT NULL, v REAL NOT NULL, info TEXT NOT NULL, at INTEGER NOT NULL,
  PRIMARY KEY (kind, wk, user_id)
);
CREATE INDEX IF NOT EXISTS week_best_top ON week_best (kind, wk, v DESC);
