UPDATE characters
SET life = json_remove(life, '$.guild'), ver = ver + 1
WHERE json_valid(life) AND json_extract(life, '$.guild.id') IN (
  SELECT id FROM guild_orders WHERE owner IS NULL AND state = 'accepted'
);
UPDATE guild_orders SET state = 'cancelled', due = 0
WHERE owner IS NULL AND state = 'accepted';
