-- 2026-12-06 🎮 치복 서바이버즈 (미니 게임, 본게임과 따로): 프로필 한 줄 JSON + 맵 · 난이도별 최고 기록(랭킹)
CREATE TABLE IF NOT EXISTS surv (user_id INTEGER PRIMARY KEY, data TEXT NOT NULL, ver INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS surv_best (user_id INTEGER NOT NULL, map TEXT NOT NULL, diff TEXT NOT NULL, clear INTEGER NOT NULL, boss REAL NOT NULL, t INTEGER NOT NULL, kills INTEGER NOT NULL, lv INTEGER NOT NULL, ch TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (user_id, map, diff));
CREATE INDEX IF NOT EXISTS surv_best_rank ON surv_best (map, diff, clear DESC, boss, t DESC, kills DESC);
