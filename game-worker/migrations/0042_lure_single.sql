-- 2026-12-03 사용자: 특수 미끼 · 비료 = 1개 1번 (예전 1개 = 미끼 30번 · 비료 20번). 경매장 매물 · 정산함의 개수를 낱개로 (값 합계는 그대로)
UPDATE mk_listing SET qty = qty * 30, v = MAX(1, v / 30) WHERE item IN ('lure_bait', 'lure_bait_gold');
UPDATE mk_listing SET qty = qty * 20, v = MAX(1, v / 20) WHERE item IN ('lure_fert', 'lure_fert_gold');
UPDATE mk_mail SET qty = qty * 30 WHERE item IN ('lure_bait', 'lure_bait_gold') AND claimed IS NULL;
UPDATE mk_mail SET qty = qty * 20 WHERE item IN ('lure_fert', 'lure_fert_gold') AND claimed IS NULL;
