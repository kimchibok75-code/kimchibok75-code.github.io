-- 2026-12-26 사용자: 공동 건설 골드 기여도 2배 (골드 5,000 → 2,500 = 1점). 기부왕 · 랭킹 점수를 공사별 기부 기록으로 다시 계산 (값은 game-rules.js VILLAGE_SCORE와 같게)
UPDATE village_give SET score = (SELECT SUM(g.wood) * 1.0 + SUM(g.stone) * 1.2 + SUM(g.gold) / 2500.0 FROM village_give2 g WHERE g.user_id = village_give.user_id)
WHERE EXISTS (SELECT 1 FROM village_give2 g WHERE g.user_id = village_give.user_id);
