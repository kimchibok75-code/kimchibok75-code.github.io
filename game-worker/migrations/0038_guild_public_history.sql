CREATE INDEX guild_history_recent ON guild_orders (done DESC, id DESC)
WHERE owner IS NOT NULL AND state IN ('delivered','claimed','cancelled');
