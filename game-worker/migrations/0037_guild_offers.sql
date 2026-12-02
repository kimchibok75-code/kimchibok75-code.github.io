CREATE TABLE guild_offers (
  order_id TEXT NOT NULL REFERENCES guild_orders(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  gold INTEGER NOT NULL CHECK (gold > 0),
  at INTEGER NOT NULL,
  PRIMARY KEY (order_id, user_id)
);
CREATE INDEX guild_offer_rank ON guild_offers (order_id, gold DESC, at DESC);
CREATE INDEX guild_history_owner ON guild_orders (owner, done DESC, id DESC) WHERE state IN ('delivered','claimed','cancelled');
CREATE INDEX guild_history_worker ON guild_orders (worker, done DESC, id DESC) WHERE state IN ('delivered','claimed');
