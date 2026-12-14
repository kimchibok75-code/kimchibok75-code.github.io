-- 2026-12-14 사용자: 순위권 10명 사냥 중 기기 속도 기록 (화면 장면 수 · 처치 수, 5분 단위). 처치 차이가 기기 때문인지 확인용
CREATE TABLE IF NOT EXISTS perf_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  at INTEGER NOT NULL,
  sec REAL NOT NULL,      -- 사냥 화면을 켜 둔 초
  frames INTEGER NOT NULL,-- 그 동안 그린 장면 수 (평균 장면 = frames / sec)
  slow REAL NOT NULL,     -- 1초 20장면 아래로 떨어진 시간 (초)
  kills INTEGER NOT NULL, -- 그 동안 화면에서 쓰러뜨린 몬스터
  field INTEGER,          -- 사냥터 번호
  phone INTEGER,          -- 1 = 휴대폰(터치) 화면
  lv INTEGER
);
CREATE INDEX IF NOT EXISTS perf_log_at ON perf_log (at);
CREATE INDEX IF NOT EXISTS perf_log_user ON perf_log (user_id, at);
