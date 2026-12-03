CREATE INDEX IF NOT EXISTS mk_listing_sold_item_recent
  ON mk_listing(item, done_at DESC, id DESC)
  WHERE status = 'sold' AND done_at IS NOT NULL AND qty > 0;
