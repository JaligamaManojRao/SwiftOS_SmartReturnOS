-- Photos move out of the database into object storage. Old rows keep their inline copy.
ALTER TABLE tickets ADD COLUMN image_key text NOT NULL DEFAULT '';
ALTER TABLE tickets ADD COLUMN image_type text NOT NULL DEFAULT '';
