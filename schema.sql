-- PRICE HUNTER AI — Cloudflare D1 (SQLite) Reference Schema
-- Stage 1 Prototype Blueprint: Ready for Stage 2 Cloudflare Workers + D1 deployment.
-- Run with: wrangler d1 execute price_hunter_db --file=./schema.sql

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  telegram_username TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  tier TEXT NOT NULL CHECK (tier IN ('Free', 'Premium')),
  registration_date TEXT NOT NULL,
  account_status TEXT NOT NULL CHECK (account_status IN ('Active', 'Suspended', 'Pending Verification')),
  referred_by_code TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS strategies (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  subtitle TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  indicators_json TEXT NOT NULL,
  supported_markets TEXT NOT NULL CHECK (supported_markets IN ('Forex', 'OTC', 'Both')),
  default_timeframe TEXT NOT NULL,
  default_expiry TEXT NOT NULL,
  min_confidence INTEGER NOT NULL DEFAULT 70,
  status TEXT NOT NULL CHECK (status IN ('Active', 'Paused')),
  parameters_json TEXT NOT NULL,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS signals (
  id TEXT PRIMARY KEY,
  asset TEXT NOT NULL,
  market_type TEXT NOT NULL CHECK (market_type IN ('Forex', 'OTC')),
  direction TEXT NOT NULL CHECK (direction IN ('BUY', 'SELL', 'NO TRADE')),
  strategy_name TEXT NOT NULL,
  timeframe TEXT NOT NULL,
  expiry_duration TEXT NOT NULL,
  indicator_summary TEXT NOT NULL,
  indicator_details_json TEXT NOT NULL,
  timestamp_utc TEXT NOT NULL,
  result TEXT NOT NULL CHECK (result IN ('Win', 'Loss', 'Pending', 'Skipped')),
  notes TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS markets (
  id TEXT PRIMARY KEY,
  pair TEXT NOT NULL UNIQUE,
  market_type TEXT NOT NULL CHECK (market_type IN ('Forex', 'OTC')),
  session_schedule TEXT NOT NULL,
  data_source TEXT NOT NULL,
  data_source_status TEXT NOT NULL CHECK (data_source_status IN ('Not Connected', 'Standby', 'Maintenance')),
  availability TEXT NOT NULL CHECK (availability IN ('Available', 'Maintenance', 'Closed')),
  default_timeframes TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS memberships (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  telegram_username TEXT NOT NULL,
  plan TEXT NOT NULL CHECK (plan IN ('Free', 'Premium')),
  status TEXT NOT NULL CHECK (status IN ('Active', 'Expiring Soon', 'Expired', 'Cancelled')),
  start_date TEXT NOT NULL,
  expiry_date TEXT,
  billing_source TEXT NOT NULL DEFAULT 'Manual Record',
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS referral_codes (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  partner_handle TEXT NOT NULL,
  partner_name TEXT NOT NULL,
  commission_rate REAL NOT NULL DEFAULT 20.0,
  registrations INTEGER NOT NULL DEFAULT 0,
  verified_conversions INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('Active', 'Paused')),
  created_date TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS commission_records (
  id TEXT PRIMARY KEY,
  referral_code TEXT NOT NULL,
  partner_handle TEXT NOT NULL,
  referred_user_id TEXT NOT NULL,
  referred_username TEXT NOT NULL,
  plan_converted TEXT NOT NULL,
  commission_amount REAL NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Pending Review', 'Approved', 'Paid (Demo)', 'Rejected')),
  recorded_date TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS platform_settings (
  key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS activity_logs (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  action TEXT NOT NULL,
  detail TEXT NOT NULL,
  actor TEXT NOT NULL DEFAULT 'Admin (Local)',
  timestamp_utc TEXT NOT NULL
);
