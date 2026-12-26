-- 2026-12-26 사용자: 매크로 · 자동 조작을 잡아낼 기록
-- mac_act = 직접 눌러야 하는 행동 하나마다 한 줄 (mi = 마지막 진짜 입력 뒤 흐른 ms, -1 진짜 입력 없음 · -2 표시 없이 온 요청 · -3 게임의 임무 자동 진행 · -9 이 기록을 만들기 전)
CREATE TABLE IF NOT EXISTS mac_act (uid INTEGER NOT NULL, at INTEGER NOT NULL, k TEXT NOT NULL, mi INTEGER NOT NULL DEFAULT -9, PRIMARY KEY (uid, at)) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS mac_act_at ON mac_act(at);
-- mac_hr = 한 시간마다 입력 요약 (inp 진짜 누름 · fake 가짜 입력 · rg 같은 자리 같은 간격 연속 · tele 움직임 없이 순간 이동한 클릭 · wd 자동 조종 브라우저 · x 가짜 입력을 만든 프로그램 이름)
CREATE TABLE IF NOT EXISTS mac_hr (uid INTEGER NOT NULL, hr INTEGER NOT NULL, inp INTEGER NOT NULL DEFAULT 0, fake INTEGER NOT NULL DEFAULT 0, rg INTEGER NOT NULL DEFAULT 0, tele INTEGER NOT NULL DEFAULT 0, wd INTEGER NOT NULL DEFAULT 0, x TEXT NOT NULL DEFAULT '', PRIMARY KEY (uid, hr)) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS mac_case (uid INTEGER PRIMARY KEY, score INTEGER NOT NULL, data TEXT NOT NULL, at INTEGER NOT NULL, first_at INTEGER NOT NULL, ok_until INTEGER NOT NULL DEFAULT 0);
-- mini_log = 점프 레이스 · 레이드(거울 마녀 포함) 한 판 한 사람 기록 (sus = 이상한 점, 없으면 빈 글)
CREATE TABLE IF NOT EXISTS mini_log (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, g TEXT NOT NULL, start INTEGER NOT NULL, uid INTEGER NOT NULL, rank INTEGER NOT NULL DEFAULT 0, sus TEXT NOT NULL DEFAULT '', data TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS mini_log_at ON mini_log(at);
CREATE INDEX IF NOT EXISTS mini_log_uid ON mini_log(uid, at);
ALTER TABLE growth ADD COLUMN kills REAL NOT NULL DEFAULT -1;
-- 지난 7일 기록으로 바로 검사할 수 있게 채움
INSERT OR IGNORE INTO mac_act (uid, at, k, mi) SELECT user_id, at, CASE kind WHEN 'wish' THEN 'wish' WHEN 'raid' THEN 'raid' WHEN 'house-inc' THEN 'inc' ELSE 'npc' END, -9 FROM activity WHERE at > (CAST(strftime('%s','now') AS INTEGER) - 604800) * 1000 AND kind IN ('wish', 'raid', 'house-inc', 'npc-take');
