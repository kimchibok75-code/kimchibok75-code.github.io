-- 2026-12-25 건의 게시판: 김치복(관리자) 댓글. 글마다 하나 (고치기 · 지우기), 그 글을 볼 수 있는 사람 모두에게 보임
ALTER TABLE suggestions ADD COLUMN rep TEXT NOT NULL DEFAULT '';
ALTER TABLE suggestions ADD COLUMN rep_at INTEGER NOT NULL DEFAULT 0;
