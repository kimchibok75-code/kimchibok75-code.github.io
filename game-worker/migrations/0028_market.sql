-- 2026-11-25 생활 대개편 3단계: 경매장 (개발 환경에서만, 운영 적용은 별도 승인)
-- 거래 안전 구조: 모든 거래는 캐릭터 저장 + 아래 표 변경을 한 batch로, 각 단계 뒤 가드 표에 '0줄이면 넣기' → 가드가 실패하면 batch 전체 되돌림
--   (D1 사전 시험: plan/생활개편-진행/03_D1사전시험_결과.json)
CREATE TABLE IF NOT EXISTS mk_listing (
  id TEXT PRIMARY KEY, seller INTEGER NOT NULL, npc INTEGER NOT NULL DEFAULT 0, kind TEXT NOT NULL, item TEXT NOT NULL, qty INTEGER NOT NULL DEFAULT 1,
  inst TEXT, data TEXT NOT NULL DEFAULT '{}', cat TEXT NOT NULL, v INTEGER NOT NULL, margin INTEGER NOT NULL, price INTEGER NOT NULL CHECK (price > 0),
  status TEXT NOT NULL DEFAULT 'open', buyer INTEGER, at INTEGER NOT NULL, exp INTEGER NOT NULL, done_at INTEGER, rid TEXT, src TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS mk_listing_open ON mk_listing (status, cat, item);
CREATE INDEX IF NOT EXISTS mk_listing_seller ON mk_listing (seller, status);
CREATE INDEX IF NOT EXISTS mk_listing_done ON mk_listing (status, done_at);
-- 정산함: 판매 대금 · 산 물건 · 돌려받는 물건. claimed가 NULL이면 아직 안 받음 (가방이 꽉 차도 여기 그대로)
CREATE TABLE IF NOT EXISTS mk_mail (
  id INTEGER PRIMARY KEY AUTOINCREMENT, uid INTEGER NOT NULL, kind TEXT NOT NULL, item TEXT, qty INTEGER NOT NULL DEFAULT 0, inst TEXT, data TEXT NOT NULL DEFAULT '{}',
  gold INTEGER NOT NULL DEFAULT 0 CHECK (gold >= 0), why TEXT NOT NULL, lid TEXT, at INTEGER NOT NULL, claimed INTEGER
);
CREATE INDEX IF NOT EXISTS mk_mail_uid ON mk_mail (uid, claimed);
-- 개별 아이템 (장신구 · 가구, 전역 고유 id). 주인은 여기 한 곳만: state bag(가방) · listed(매물) · mail(정산함)
CREATE TABLE IF NOT EXISTS mk_items (uuid TEXT PRIMARY KEY, owner INTEGER NOT NULL, state TEXT NOT NULL, tpl TEXT NOT NULL, data TEXT NOT NULL DEFAULT '{}', at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS mk_items_owner ON mk_items (owner, state);
-- 같은 요청 두 번 막기 (요청 id). 두 번째는 batch 전체 실패 → 처음 결과를 돌려줌
CREATE TABLE IF NOT EXISTS mk_req (rid TEXT PRIMARY KEY, uid INTEGER NOT NULL, res TEXT NOT NULL, at INTEGER NOT NULL);
-- 원장: 거래 · 수수료 · 금고 · 소각 · NPC를 따로 (골드 생성이 아니라 이전으로 기록)
CREATE TABLE IF NOT EXISTS mk_ledger (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, kind TEXT NOT NULL, uid INTEGER NOT NULL DEFAULT 0, lid TEXT, item TEXT, qty INTEGER NOT NULL DEFAULT 0, gold INTEGER NOT NULL DEFAULT 0, note TEXT);
CREATE INDEX IF NOT EXISTS mk_ledger_uid ON mk_ledger (uid, at);
CREATE INDEX IF NOT EXISTS mk_ledger_kind ON mk_ledger (kind, at);
-- NPC 하루 기록 (예산 · 1인 · 부위군 · 공급 수)
CREATE TABLE IF NOT EXISTS mk_npc (day TEXT NOT NULL, k TEXT NOT NULL, v INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, k));
-- 가드 표 (값이 들어가면 그 이름으로 오류 → 어느 단계에서 멈췄는지 알 수 있음)
CREATE TABLE IF NOT EXISTS mk_g_char (x INTEGER, CONSTRAINT mk_g_char CHECK (x IS NULL));
CREATE TABLE IF NOT EXISTS mk_g_list (x INTEGER, CONSTRAINT mk_g_list CHECK (x IS NULL));
CREATE TABLE IF NOT EXISTS mk_g_slot (x INTEGER, CONSTRAINT mk_g_slot CHECK (x IS NULL));
CREATE TABLE IF NOT EXISTS mk_g_mail (x INTEGER, CONSTRAINT mk_g_mail CHECK (x IS NULL));
CREATE TABLE IF NOT EXISTS mk_g_item (x INTEGER, CONSTRAINT mk_g_item CHECK (x IS NULL));
CREATE TABLE IF NOT EXISTS mk_g_npc (x INTEGER, CONSTRAINT mk_g_npc CHECK (x IS NULL));
