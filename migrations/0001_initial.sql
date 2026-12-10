PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS users (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE COLLATE NOCASE,
 mobile TEXT, password_hash TEXT NOT NULL, password_salt TEXT NOT NULL,
 role TEXT NOT NULL CHECK(role IN ('admin','operator','staff')),
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('active','pending','suspended')),
 created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_users_role_status ON users(role,status);
CREATE TABLE IF NOT EXISTS wallets (
 user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 balance_paise INTEGER NOT NULL DEFAULT 0 CHECK(balance_paise >= 0),
 updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS services (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
 customer_price INTEGER NOT NULL DEFAULT 0 CHECK(customer_price >= 0),
 operator_price INTEGER NOT NULL DEFAULT 0 CHECK(operator_price >= 0),
 status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','inactive')),
 sort_order INTEGER NOT NULL DEFAULT 0, updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS orders (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id),
 order_number TEXT NOT NULL UNIQUE, customer_name TEXT NOT NULL,
 service_id TEXT NOT NULL REFERENCES services(id), service_name TEXT NOT NULL,
 amount_paise INTEGER NOT NULL CHECK(amount_paise >= 0),
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','in_progress','completed','rejected','cancelled')),
 created_at TEXT NOT NULL, updated_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_orders_user_created ON orders(user_id,created_at DESC);
CREATE TABLE IF NOT EXISTS transactions (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id),
 kind TEXT NOT NULL CHECK(kind IN ('credit','debit','refund','adjustment')),
 amount_paise INTEGER NOT NULL CHECK(amount_paise > 0),
 reference TEXT NOT NULL, description TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','completed','failed','reversed')),
 created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_transactions_user_created ON transactions(user_id,created_at DESC);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY,value TEXT NOT NULL,updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS support_tickets (
 id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id),
 subject TEXT NOT NULL,message TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'open',
 created_at TEXT NOT NULL
);
