/**
 * seed.js
 * Run with:  npm run seed
 * Inserts demo components + a default admin user.
 */

require("dotenv").config();
const bcrypt = require("bcryptjs");
const pool   = require("./db");

const COMPONENTS = [
  { id: "R-10K-0402",  name: "10kΩ Resistor 0402",     category: "Passive",   current_stock: 240,  safety_threshold: 500,  stock_score: 89, lead_time_days: 7  },
  { id: "R-100R-0402", name: "100Ω Resistor 0402",      category: "Passive",   current_stock: 1850, safety_threshold: 600,  stock_score: 28, lead_time_days: 5  },
  { id: "C-100N-0603", name: "100nF Capacitor 0603",    category: "Passive",   current_stock: 1200, safety_threshold: 800,  stock_score: 42, lead_time_days: 4  },
  { id: "C-10U-0805",  name: "10µF Capacitor 0805",     category: "Passive",   current_stock: 380,  safety_threshold: 300,  stock_score: 55, lead_time_days: 4  },
  { id: "IC-STM32F4",  name: "STM32F4 MCU",             category: "IC",        current_stock: 18,   safety_threshold: 50,   stock_score: 95, lead_time_days: 21 },
  { id: "IC-ESP32",    name: "ESP32 SoC",                category: "IC",        current_stock: 75,   safety_threshold: 60,   stock_score: 67, lead_time_days: 14 },
  { id: "IC-LM358",    name: "LM358 Op-Amp",            category: "IC",        current_stock: 420,  safety_threshold: 200,  stock_score: 22, lead_time_days: 6  },
  { id: "REG-AMS1117", name: "AMS1117 3.3V Regulator",  category: "Power",     current_stock: 630,  safety_threshold: 300,  stock_score: 30, lead_time_days: 5  },
  { id: "LED-RGB-0603",name: "RGB LED 0603",             category: "LED",       current_stock: 2100, safety_threshold: 1000, stock_score: 18, lead_time_days: 3  },
  { id: "CONN-USB-C",  name: "USB-C Connector",          category: "Connector", current_stock: 95,   safety_threshold: 100,  stock_score: 74, lead_time_days: 12 },
];

async function seed() {
  const client = await pool.connect();
  try {
    console.log("⏳  Seeding database...");

    // Components
    for (const c of COMPONENTS) {
      await client.query(
        `INSERT INTO components (id, name, category, current_stock, safety_threshold, stock_score, lead_time_days)
         VALUES ($1,$2,$3,$4,$5,$6,$7)
         ON CONFLICT (id) DO UPDATE SET
           name=EXCLUDED.name, category=EXCLUDED.category,
           current_stock=EXCLUDED.current_stock, safety_threshold=EXCLUDED.safety_threshold,
           stock_score=EXCLUDED.stock_score, lead_time_days=EXCLUDED.lead_time_days`,
        [c.id, c.name, c.category, c.current_stock, c.safety_threshold, c.stock_score, c.lead_time_days]
      );
    }
    console.log(`✅  ${COMPONENTS.length} components seeded.`);

    // Default admin user
    const hash = await bcrypt.hash("admin123", 12);
    await client.query(
      `INSERT INTO users (email, password_hash, name, role)
       VALUES ($1,$2,$3,$4)
       ON CONFLICT (email) DO NOTHING`,
      ["admin@tarnished.io", hash, "Store Manager", "manager"]
    );
    console.log("✅  Default user: admin@tarnished.io / admin123");
    console.log("⚠️   Change the password after first login!");

  } catch (err) {
    console.error("❌  Seed failed:", err.message);
    process.exit(1);
  } finally {
    client.release();
    pool.end();
  }
}

seed();