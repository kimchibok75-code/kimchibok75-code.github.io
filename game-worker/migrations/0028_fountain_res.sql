-- 2026-11-26 역대 잭팟 당첨자에 도둑 사건 결과 (honest 정직 · escape 도주 · bribe 매수 · acc 공범 · solo 단독 노역, 예전 당첨은 '')
ALTER TABLE fountain_win ADD COLUMN res TEXT NOT NULL DEFAULT '';
