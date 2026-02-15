const { Pool } = require("pg");
require("dotenv").config();

const rawPassword = process.env.DB_PASSWORD;
const password =
  rawPassword !== undefined && rawPassword !== ""
    ? String(rawPassword)
    : null;

const pool = new Pool({
  host:     String(process.env.DB_HOST  || "localhost"),
  port:     parseInt(process.env.DB_PORT || "5432", 10),
  database: String(process.env.DB_NAME  || "tarnished_db"),
  user:     String(process.env.DB_USER  || "postgres"),
  password,
  ssl:
    process.env.DB_SSL === "true"
      ? { rejectUnauthorized: false }
      : false,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

// Test connection - but NEVER throw, just log
pool.connect((err, client, release) => {
  if (err) {
    console.error("PostgreSQL connection failed:", err.message);
    console.error("Check .env: DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD");
  } else {
    console.log("PostgreSQL connected ->", process.env.DB_NAME + "@" + process.env.DB_HOST);
    release();
  }
});

pool.on("error", (err) => {
  console.error("PostgreSQL pool error:", err.message);
});

module.exports = pool;