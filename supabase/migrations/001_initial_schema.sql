-- ============================================================
-- MiQ TECH — Supabase Database Schema
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- Enable UUID extension (usually already on)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── Profiles ─────────────────────────────────────────────────
-- Extends Supabase auth.users with customer data
CREATE TABLE IF NOT EXISTS profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name   TEXT,
  phone       TEXT,
  role        TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-create a profile row whenever a new user signs up
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, full_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ── Products ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          TEXT NOT NULL,
  category      TEXT NOT NULL,
  specs         TEXT,
  price         NUMERIC(10,2) NOT NULL,
  original_price NUMERIC(10,2),
  badge         TEXT CHECK (badge IN ('PROMO', 'HOT', 'DEAL', 'NEW', NULL)),
  in_stock      BOOLEAN NOT NULL DEFAULT TRUE,
  stock_qty     INTEGER DEFAULT NULL,  -- NULL = unlimited/untracked
  sort_order    INTEGER DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Loyalty Points ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS loyalty_accounts (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
  points      INTEGER NOT NULL DEFAULT 0,
  tier        TEXT NOT NULL DEFAULT 'Bronze' CHECK (tier IN ('Bronze', 'Silver', 'Gold', 'Diamond')),
  total_earned INTEGER NOT NULL DEFAULT 0,  -- lifetime points earned (for tier calculation)
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-create loyalty account when profile is created
CREATE OR REPLACE FUNCTION handle_new_profile()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO loyalty_accounts (user_id) VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_profile_created ON profiles;
CREATE TRIGGER on_profile_created
  AFTER INSERT ON profiles
  FOR EACH ROW EXECUTE FUNCTION handle_new_profile();

-- Points transaction ledger
CREATE TABLE IF NOT EXISTS points_transactions (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type        TEXT NOT NULL CHECK (type IN ('earn', 'redeem', 'adjustment', 'bonus')),
  points      INTEGER NOT NULL,  -- positive = earn, negative = redeem/spend
  description TEXT,
  order_ref   TEXT,  -- WhatsApp order reference or manual note
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Function to update tier based on total_earned
CREATE OR REPLACE FUNCTION refresh_loyalty_tier(p_user_id UUID)
RETURNS VOID AS $$
DECLARE
  total INTEGER;
BEGIN
  SELECT total_earned INTO total FROM loyalty_accounts WHERE user_id = p_user_id;
  UPDATE loyalty_accounts
  SET tier = CASE
    WHEN total >= 10000 THEN 'Diamond'
    WHEN total >= 5000  THEN 'Gold'
    WHEN total >= 1000  THEN 'Silver'
    ELSE 'Bronze'
  END,
  updated_at = NOW()
  WHERE user_id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to add points (called by admin or order confirmation)
CREATE OR REPLACE FUNCTION add_points(
  p_user_id    UUID,
  p_points     INTEGER,
  p_type       TEXT,
  p_description TEXT DEFAULT NULL,
  p_order_ref  TEXT DEFAULT NULL
)
RETURNS VOID AS $$
BEGIN
  -- Insert transaction record
  INSERT INTO points_transactions (user_id, type, points, description, order_ref)
  VALUES (p_user_id, p_type, p_points, p_description, p_order_ref);

  -- Update balance and total_earned
  UPDATE loyalty_accounts
  SET
    points       = points + p_points,
    total_earned = CASE WHEN p_points > 0 THEN total_earned + p_points ELSE total_earned END,
    updated_at   = NOW()
  WHERE user_id = p_user_id;

  -- Recalculate tier
  PERFORM refresh_loyalty_tier(p_user_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ── Orders (lightweight log for point attribution) ───────────
CREATE TABLE IF NOT EXISTS orders (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID REFERENCES profiles(id) ON DELETE SET NULL,
  order_ref     TEXT,   -- e.g. "WA-20240815-001"
  total_usd     NUMERIC(10,2),
  points_earned INTEGER DEFAULT 0,
  points_redeemed INTEGER DEFAULT 0,
  status        TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'delivered', 'cancelled')),
  notes         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Row Level Security ────────────────────────────────────────

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE loyalty_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE points_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Profiles: users see/edit only their own row; admins see all
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Products: everyone can read in-stock products; only admins write
CREATE POLICY "Anyone can view in-stock products"
  ON products FOR SELECT USING (in_stock = TRUE);

CREATE POLICY "Admins can manage products"
  ON products FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Loyalty: users see their own account
CREATE POLICY "Users can view own loyalty account"
  ON loyalty_accounts FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Admins can view all loyalty accounts"
  ON loyalty_accounts FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Points transactions: users see their own history
CREATE POLICY "Users can view own points history"
  ON points_transactions FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Admins can manage points"
  ON points_transactions FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Orders: users see their own orders
CREATE POLICY "Users can view own orders"
  ON orders FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Admins can manage orders"
  ON orders FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ── Seed: initial product catalogue ──────────────────────────
INSERT INTO products (name, category, specs, price, original_price, badge, sort_order) VALUES
-- Laptops
('Lenovo Yoga 11E',       'Laptops', 'Dual Core • 4GB RAM • 128GB SSD',                                          129.99, NULL, 'PROMO', 1),
('Dell 3189 (4GB)',        'Laptops', 'Touchscreen 360° • 4GB RAM • 128GB SSD',                                  149.99, NULL, 'HOT',   2),
('Dell 3189 (8GB)',        'Laptops', 'Touchscreen 360° • 8GB RAM • 128GB SSD',                                  169.99, NULL, 'HOT',   3),
('HP 11G6EE',             'Laptops', 'Core i3 • 8GB RAM • 256GB SSD • 10th Gen • Touchscreen',                  190.00, NULL, NULL,    4),
('Dell 7480',             'Laptops', 'Core i5 • 8GB RAM • 256GB SSD • 6th/7th Gen • Backlit KB',                200.00, NULL, 'PROMO', 5),
('HP 640 G4/G5',          'Laptops', 'Core i5 • 8GB RAM • 256GB SSD • 8th Gen • Backlit KB',                    235.00, NULL, NULL,    6),
('Dell 7390 2-in-1',      'Laptops', 'Core i5 • 8GB RAM • 256GB SSD • 360° • Backlit KB • USB-C',               235.00, 280.00, 'PROMO', 7),
('Dell 5300',             'Laptops', 'Core i7 • 8GB RAM • 256GB SSD • 8th Gen • Fingerprint',                   260.00, NULL, NULL,    8),
('Dell 5400 (i7)',        'Laptops', 'Core i7 • 8GB RAM • 256GB SSD • 8th Gen • Fingerprint',                   280.00, NULL, NULL,    9),
('Dell 5410',             'Laptops', 'Core i5 • 8GB RAM • 256GB SSD • 10th Gen',                                299.99, NULL, NULL,    10),
('HP EliteBook G7 13"',  'Laptops', 'Core i5 • 8GB RAM • 256GB SSD • 10th Gen • 128MB GPU',                    350.00, NULL, NULL,    11),
('HP EliteBook G7 14"',  'Laptops', 'Core i5 • 8GB RAM • 256GB SSD • 10th Gen • 128MB GPU',                    370.00, NULL, NULL,    12),
-- Clearance
('Lenovo IdeaPad',        'Clearance', 'Core i5 • 8GB RAM • 1TB HDD • 10th Gen • 15.6"',                       220.00, NULL, 'DEAL',  1),
('Dell 5400 (i5)',        'Clearance', 'Core i5 • 8GB RAM • 256GB SSD • 8th Gen',                               180.00, NULL, 'DEAL',  2),
('Dell 7390 2-in-1 (C)', 'Clearance', 'Core i5 • 8GB RAM • 256GB SSD • 360° • USB-C',                          210.00, NULL, 'DEAL',  3),
('Dell 7270',             'Clearance', 'Core i7 • 8GB RAM • No SSD • 6th Gen • Backlit KB',                     160.00, NULL, NULL,    4),
('Dell E6320',            'Clearance', 'Core i5 • 4GB RAM • 256GB HDD • No Battery/Charger',                     60.00, NULL, NULL,    5),
-- Desktops
('Dell OptiPlex 3050 AIO','Desktops', 'Touchscreen AIO • Core i3 • 8GB RAM • 500GB HDD • 6th Gen',              225.00, 260.00, 'PROMO', 1),
-- TVs
('Smart TV 55"',          'TVs',      'Android Smart TV • Full HD',                                              190.00, NULL, 'HOT',   1),
-- Accessories
('Mini Projector',        'Accessories', 'Portable & compact',                                                    45.00, NULL, NULL,    1),
('320GB External HDD',    'Accessories', 'USB 3.0',                                                              25.00, NULL, NULL,    2),
('500GB External HDD',    'Accessories', 'USB 3.0',                                                              30.00, NULL, NULL,    3),
('5M LED Strip Lights',   'Accessories', 'RGB colour changing',                                                    9.99, NULL, NULL,    4),
('Laptop Charger',        'Accessories', 'Various models available',                                              15.00, NULL, NULL,    5),
('Laptop Bag',            'Accessories', 'Various sizes',                                                         12.00, NULL, NULL,    6),
('Wired Headphones w/ Mic','Accessories','Clear audio with microphone',                                           10.00, NULL, NULL,    7),
('Wireless Headphones P47','Accessories','Bluetooth',                                                              6.00, NULL, NULL,    8),
('Wireless Headphones P9', 'Accessories','Bluetooth premium',                                                      8.00, NULL, 'HOT',   9),
('Airpods i12 WTS',        'Accessories','Wireless earphones',                                                     5.00, NULL, 'HOT',   10),
('USB-C Cable',            'Accessories','Charge & data transfer',                                                  2.00, NULL, NULL,    11),
('Classic Data Cable',     'Accessories','Universal',                                                               1.00, NULL, NULL,    12),
('Flash Drive 8GB',        'Accessories','USB 3.0',                                                               8.00, NULL, NULL,    13),
('Flash Drive 32GB',       'Accessories','USB 3.0',                                                              12.00, NULL, NULL,    14),
('Phone Charger Head',     'Accessories','Universal fit',                                                          3.00, NULL, NULL,    15),
('Fast Charger 45W',       'Accessories','USB-C compatible',                                                       5.00, NULL, NULL,    16),
('HDD External Casing',    'Accessories','2.5" SATA',                                                             6.00, NULL, NULL,    17)
ON CONFLICT DO NOTHING;
