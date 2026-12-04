-- 2026-12-04 사용자: 최초 동의 (팬 게임 · 언제든 사라질 수 있음). 동의한 판(TERMS_VER)을 적음. 빈 값 = 아직 동의 안 함 → 게임 이용 막힘
ALTER TABLE users ADD COLUMN terms TEXT NOT NULL DEFAULT '';
