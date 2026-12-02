-- Match the numeric JSON expression and tie-break order used by the smith ranking.
CREATE INDEX IF NOT EXISTS idx_characters_rank_enh_gold
ON characters (
  COALESCE(CASE WHEN json_valid(life) THEN json_extract(life, '$.cnt.enhG') END, 0) DESC,
  lv DESC,
  user_id ASC
)
WHERE COALESCE(CASE WHEN json_valid(life) THEN json_extract(life, '$.cnt.enhG') END, 0) > 0;
