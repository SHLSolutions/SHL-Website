-- Napoli Crusto POS Schema for Cloudflare D1 (Free Tier safe, properly indexed)

CREATE TABLE IF NOT EXISTS pos_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  dine_in_enabled INTEGER NOT NULL DEFAULT 1,
  pickup_enabled INTEGER NOT NULL DEFAULT 1,
  delivery_enabled INTEGER NOT NULL DEFAULT 0,
  require_pickup_otp INTEGER NOT NULL DEFAULT 1,
  require_admin_open_table INTEGER NOT NULL DEFAULT 0,
  tax_mode TEXT NOT NULL DEFAULT 'inclusive',
  upi_id TEXT NOT NULL DEFAULT 'napolicrusto.virar@okaxis',
  shop_phone TEXT NOT NULL DEFAULT '+91 98200 45120',
  next_seq INTEGER NOT NULL DEFAULT 102,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS table_sessions (
  session_id TEXT PRIMARY KEY,
  table_no INTEGER NOT NULL,
  guest_name TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  opened_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  revoked_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_table_sessions_lookup
  ON table_sessions (table_no, status);

CREATE TABLE IF NOT EXISTS pos_orders (
  id TEXT PRIMARY KEY,
  bill_no TEXT NOT NULL,
  mode TEXT NOT NULL,
  table_no INTEGER,
  table_session_id TEXT,
  customer_name TEXT NOT NULL,
  customer_phone TEXT,
  pickup_otp_verified INTEGER NOT NULL DEFAULT 0,
  delivery_address TEXT,
  items_json TEXT NOT NULL,
  subtotal REAL NOT NULL,
  cgst REAL NOT NULL,
  sgst REAL NOT NULL,
  round_off REAL NOT NULL,
  grand_total REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending_accept',
  tax_mode TEXT NOT NULL DEFAULT 'inclusive',
  note TEXT,
  created_at TEXT NOT NULL,
  kot_printed_at TEXT,
  settled_at TEXT,
  payment_method TEXT
);

CREATE INDEX IF NOT EXISTS idx_pos_orders_status_created
  ON pos_orders (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_pos_orders_table_status
  ON pos_orders (table_no, status);
