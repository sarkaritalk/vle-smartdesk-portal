PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS studio_templates (
 id TEXT PRIMARY KEY,
 name TEXT NOT NULL,
 category TEXT NOT NULL,
 width_mm REAL NOT NULL CHECK(width_mm >= 40 AND width_mm <= 500),
 height_mm REAL NOT NULL CHECK(height_mm >= 40 AND height_mm <= 500),
 theme TEXT NOT NULL,
 fields_json TEXT NOT NULL,
 background_front TEXT,
 background_back TEXT,
 positions_front_json TEXT NOT NULL DEFAULT '{}',
 positions_back_json TEXT NOT NULL DEFAULT '{}',
 active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)),
 updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_studio_templates_active_updated
 ON studio_templates(active, updated_at DESC);
