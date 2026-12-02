ALTER TABLE guild_orders ADD COLUMN title TEXT NOT NULL DEFAULT '' CHECK (length(title) <= 42);
