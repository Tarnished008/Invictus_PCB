/**
 * migrate.js
 * Run with:  npm run migrate
 * Creates all tables defined in the TARNISHED architecture.
 */

require("dotenv").config();
const pool = require("./db");

const SQL = `
-- ─────────────────────────────────────────────────────────
-- 1. components
-- ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS components (
  id                VARCHAR(50)     PRIMARY KEY,          -- e.g. "R-10K-0402"
  name              VARCHAR(200)    NOT NULL,
  category          VARCHAR(80),
  current_stock     INTEGER         NOT NULL DEFAULT 0,
  safety_threshold  INTEGER         NOT NULL DEFAULT 0,
  stock_score       NUMERIC(5,2)    NOT NULL DEFAULT 0,   -- AI-computed 0-100
  lead_time_days    INTEGER         NOT NULL DEFAULT 7,
  unit              VARCHAR(20)     NOT NULL DEFAULT 'pcs',
  created_at        TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────
-- 2. orders
-- ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
  order_id          VARCHAR(20)     PRIMARY KEY,          -- e.g. "ORD-1143"
  upload_timestamp  TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
  status            VARCHAR(30)     NOT NULL DEFAULT 'pending',
  -- status: pending | parsing | validated | processing | completed | failed
  gerber_file       VARCHAR(300),
  bom_file          VARCHAR(300),
  notes             TEXT,
  created_by        INTEGER,                              -- FK to users (optional)
  error_message     TEXT
);

-- ─────────────────────────────────────────────────────────
-- 3. order_components  (junction / BOM extraction result)
-- ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS order_components (
  id                SERIAL          PRIMARY KEY,
  order_id          VARCHAR(20)     NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
  component_id      VARCHAR(50)     NOT NULL REFERENCES components(id),
  quantity_required INTEGER         NOT NULL DEFAULT 1,
  reference_designators TEXT,                            -- e.g. "R1, R2, R3"
  UNIQUE(order_id, component_id)
);

-- ─────────────────────────────────────────────────────────
-- 4. inventory_transactions
-- ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS inventory_transactions (
  id                SERIAL          PRIMARY KEY,
  component_id      VARCHAR(50)     NOT NULL REFERENCES components(id),
  quantity_changed  INTEGER         NOT NULL,             -- negative = deduction, positive = restock
  stock_before      INTEGER         NOT NULL,
  stock_after       INTEGER         NOT NULL,
  order_id          VARCHAR(20)     REFERENCES orders(order_id),
  transaction_type  VARCHAR(20)     NOT NULL DEFAULT 'deduction', -- deduction | restock | adjustment
  notes             TEXT,
  created_at        TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────
-- 5. stock_scores  (AI scoring history per component)
-- ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS stock_scores (
  id                SERIAL          PRIMARY KEY,
  component_id      VARCHAR(50)     NOT NULL REFERENCES components(id),
  frequency_of_use  NUMERIC(8,2)    NOT NULL DEFAULT 0,   -- times used / month
  lead_time         INTEGER         NOT NULL DEFAULT 7,
  criticality       NUMERIC(4,2)    NOT NULL DEFAULT 0,   -- 0-10 scale
  computed_score    NUMERIC(5,2)    NOT NULL DEFAULT 0,   -- 0-100
  ai_reasoning      TEXT,
  scored_at         TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────
-- 6. users  (store managers)
-- ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id                SERIAL          PRIMARY KEY,
  email             VARCHAR(200)    NOT NULL UNIQUE,
  password_hash     VARCHAR(200)    NOT NULL,
  name              VARCHAR(100),
  role              VARCHAR(30)     NOT NULL DEFAULT 'manager',
  created_at        TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────
-- Indexes for performance
-- ─────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_inv_tx_component   ON inventory_transactions(component_id);
CREATE INDEX IF NOT EXISTS idx_inv_tx_order        ON inventory_transactions(order_id);
CREATE INDEX IF NOT EXISTS idx_inv_tx_created      ON inventory_transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_comp_order    ON order_components(order_id);
CREATE INDEX IF NOT EXISTS idx_stock_scores_comp   ON stock_scores(component_id);
CREATE INDEX IF NOT EXISTS idx_components_score    ON components(stock_score DESC);

-- ─────────────────────────────────────────────────────────
-- Auto-update updated_at on components
-- ─────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_updated_at ON components;
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON components
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
`;

async function migrate() {
  const client = await pool.connect();
  try {
    console.log("⏳  Running migrations...");
    await client.query(SQL);
    console.log("✅  All tables created / verified.");
  } catch (err) {
    console.error("❌  Migration failed:", err.message);
    process.exit(1);
  } finally {
    client.release();
    pool.end();
  }
}

migrate();