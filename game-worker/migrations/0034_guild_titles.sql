WITH completed AS (
  SELECT worker AS uid, done AS at,
    CASE WHEN npc IS NULL THEN 'guildWork' ELSE 'guildNpc' END AS kind
  FROM guild_orders
  WHERE worker IS NOT NULL AND state IN ('delivered', 'claimed')
  UNION ALL
  SELECT owner, done, 'guildClaim'
  FROM guild_orders
  WHERE owner IS NOT NULL AND state = 'claimed'
), totals AS (
  SELECT uid,
    SUM(kind = 'guildWork') AS work,
    SUM(kind = 'guildNpc') AS npc,
    SUM(kind = 'guildClaim') AS claims
  FROM completed
  WHERE completed.at > COALESCE((
    SELECT MAX(activity.at) FROM activity
    WHERE activity.user_id = completed.uid AND activity.kind = 'reset'
  ), 0)
  GROUP BY uid
)
UPDATE characters
SET life = json_set(life,
  '$.cnt.guildWork', MAX(totals.work, COALESCE(json_extract(life, '$.cnt.guildWork'), 0)),
  '$.cnt.guildNpc', MAX(totals.npc, COALESCE(json_extract(life, '$.cnt.guildNpc'), 0)),
  '$.cnt.guildClaim', MAX(totals.claims, COALESCE(json_extract(life, '$.cnt.guildClaim'), 0))),
  ver = ver + 1
FROM totals
WHERE characters.user_id = totals.uid AND json_valid(life);
