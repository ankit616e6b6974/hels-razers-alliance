CREATE TABLE media (
  id TEXT PRIMARY KEY NOT NULL,
  content_type TEXT NOT NULL,
  body BLOB NOT NULL
);
--> statement-breakpoint
CREATE TABLE local_admin (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  password TEXT NOT NULL
);
