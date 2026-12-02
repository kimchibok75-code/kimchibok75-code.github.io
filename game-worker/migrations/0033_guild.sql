CREATE TABLE guild_orders (
  id TEXT PRIMARY KEY,
  owner INTEGER REFERENCES users(id) ON DELETE CASCADE,
  npc TEXT,
  worker INTEGER REFERENCES users(id) ON DELETE SET NULL,
  item TEXT NOT NULL,
  qty INTEGER NOT NULL CHECK (qty BETWEEN 1 AND 10000),
  gold INTEGER NOT NULL CHECK (gold > 0),
  npc_qty INTEGER NOT NULL DEFAULT 0,
  state TEXT NOT NULL CHECK (state IN ('open','accepted','delivered','claimed','cancelled')),
  created INTEGER NOT NULL,
  expires INTEGER NOT NULL,
  due INTEGER NOT NULL DEFAULT 0,
  done INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX guild_board ON guild_orders (state, expires, created) WHERE owner IS NOT NULL;
CREATE INDEX guild_owner ON guild_orders (owner, created DESC);
CREATE INDEX guild_worker ON guild_orders (worker, state, due);
CREATE TABLE guild_guard (x INTEGER, CONSTRAINT guild_guard CHECK (x IS NULL));
