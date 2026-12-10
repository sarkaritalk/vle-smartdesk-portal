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

INSERT OR IGNORE INTO services(id,name,category,description,customer_price,operator_price,status,sort_order,updated_at) VALUES
('pan-basic','PAN Card Services','Identity','New PAN and correction assistance',6500,3500,'active',1,CURRENT_TIMESTAMP),
('aadhaar-help','Aadhaar Assistance','Identity','Guidance for authorised Aadhaar services',5000,2500,'active',2,CURRENT_TIMESTAMP),
('voter-help','Voter ID Services','Identity','Voter registration and correction assistance',5500,3000,'active',3,CURRENT_TIMESTAMP),
('bihar-rtps','Bihar RTPS Certificates','Certificates','Caste, income and residence application support',7000,4000,'active',4,CURRENT_TIMESTAMP),
('ration-help','Ration Card Services','State Services','Application and document assistance',6000,3000,'active',5,CURRENT_TIMESTAMP),
('farmer-help','Farmer Services','Government','Farmer scheme application assistance',6500,3500,'active',6,CURRENT_TIMESTAMP),
('student-help','Education & Scholarship','Education','Student forms and scholarship assistance',7500,4500,'active',7,CURRENT_TIMESTAMP),
('photo-studio','Photo & Print Studio','Studio','Photo preparation and print layouts',3500,1500,'active',8,CURRENT_TIMESTAMP),
('pdf-tools','PDF & Document Tools','Tools','Resize, organise and prepare documents',2500,1000,'active',9,CURRENT_TIMESTAMP);
