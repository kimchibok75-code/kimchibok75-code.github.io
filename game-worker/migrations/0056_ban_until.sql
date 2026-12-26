-- 2026-12-26 기간을 정한 이용 정지: banned = 1 + ban_until(끝나는 때, 0이면 계속) · ban_msg(로그인하려고 할 때 보여 줄 글)
ALTER TABLE users ADD COLUMN ban_until INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN ban_msg TEXT NOT NULL DEFAULT '';
