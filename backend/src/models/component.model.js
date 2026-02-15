const pool = require("../config/db");

const ComponentModel = {
  /** Get all components, sorted by stock_score desc */
  async getAll({ category, status } = {}) {
    let q = `SELECT * FROM components`;
    const params = [];
    const conditions = [];

    if (category) {
      params.push(category);
      conditions.push(`category = $${params.length}`);
    }
    if (status === "critical") {
      conditions.push(`current_stock < safety_threshold`);
    } else if (status === "low") {
      conditions.push(`current_stock < safety_threshold * 1.5 AND current_stock >= safety_threshold`);
    } else if (status === "ok") {
      conditions.push(`current_stock >= safety_threshold * 1.5`);
    }

    if (conditions.length) q += ` WHERE ` + conditions.join(" AND ");
    q += ` ORDER BY stock_score DESC, id ASC`;

    const { rows } = await pool.query(q, params);
    return rows;
  },

  /** Get single component by ID */
  async getById(id) {
    const { rows } = await pool.query(
      `SELECT * FROM components WHERE id = $1`,
      [id]
    );
    return rows[0] || null;
  },

  /** Update stock level (used after order deduction or restock) */
  async updateStock(id, newStock, client = pool) {
    const { rows } = await client.query(
      `UPDATE components SET current_stock = $1 WHERE id = $2 RETURNING *`,
      [newStock, id]
    );
    return rows[0];
  },

  /** Update AI stock score */
  async updateScore(id, score, client = pool) {
    const { rows } = await client.query(
      `UPDATE components SET stock_score = $1 WHERE id = $2 RETURNING *`,
      [score, id]
    );
    return rows[0];
  },

  /** Create a new component */
  async create({ id, name, category, current_stock, safety_threshold, lead_time_days, unit }) {
    const { rows } = await pool.query(
      `INSERT INTO components (id, name, category, current_stock, safety_threshold, lead_time_days, unit)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (id) DO UPDATE SET
         name=EXCLUDED.name, category=EXCLUDED.category,
         safety_threshold=EXCLUDED.safety_threshold, lead_time_days=EXCLUDED.lead_time_days
       RETURNING *`,
      [id, name, category || "Other", current_stock || 0, safety_threshold || 0, lead_time_days || 7, unit || "pcs"]
    );
    return rows[0];
  },

  /** Restock: add quantity */
  async restock(id, quantity) {
    const { rows } = await pool.query(
      `UPDATE components
       SET current_stock = current_stock + $1
       WHERE id = $2
       RETURNING *`,
      [quantity, id]
    );
    return rows[0];
  },

  /** Dashboard summary stats */
  async getSummaryStats() {
    const { rows } = await pool.query(`
      SELECT
        COUNT(*)                                              AS total_components,
        COUNT(*) FILTER (WHERE current_stock < safety_threshold)           AS critical_count,
        COUNT(*) FILTER (WHERE current_stock < safety_threshold * 1.5
                          AND  current_stock >= safety_threshold)          AS low_count,
        COUNT(*) FILTER (WHERE current_stock >= safety_threshold * 1.5)    AS ok_count,
        ROUND(AVG(stock_score), 1)                           AS avg_score
      FROM components
    `);
    return rows[0];
  },
};

module.exports = ComponentModel;