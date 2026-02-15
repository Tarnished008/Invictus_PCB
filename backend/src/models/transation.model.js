const pool = require("../config/db");

const TransactionModel = {
  /** Log a stock change */
  async create({ componentId, quantityChanged, stockBefore, stockAfter, orderId, type, notes }, client = pool) {
    const { rows } = await client.query(
      `INSERT INTO inventory_transactions
         (component_id, quantity_changed, stock_before, stock_after, order_id, transaction_type, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING *`,
      [componentId, quantityChanged, stockBefore, stockAfter, orderId || null, type || "deduction", notes || null]
    );
    return rows[0];
  },

  /** Get transactions with optional filters */
  async getAll({ componentId, orderId, type, limit = 100, offset = 0 } = {}) {
    const conditions = [];
    const params     = [];

    if (componentId) { params.push(componentId); conditions.push(`t.component_id = $${params.length}`); }
    if (orderId)     { params.push(orderId);      conditions.push(`t.order_id = $${params.length}`); }
    if (type)        { params.push(type);         conditions.push(`t.transaction_type = $${params.length}`); }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    params.push(limit, offset);

    const { rows } = await pool.query(
      `SELECT t.*, c.name AS component_name
       FROM inventory_transactions t
       JOIN components c ON c.id = t.component_id
       ${where}
       ORDER BY t.created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );
    return rows;
  },

  /** Monthly usage stats per component */
  async getMonthlyUsage(months = 6) {
    const { rows } = await pool.query(
      `SELECT
         component_id,
         DATE_TRUNC('month', created_at) AS month,
         SUM(ABS(quantity_changed)) FILTER (WHERE transaction_type='deduction') AS total_used,
         COUNT(DISTINCT order_id)                                               AS order_count
       FROM inventory_transactions
       WHERE created_at >= NOW() - INTERVAL '${months} months'
       GROUP BY component_id, month
       ORDER BY component_id, month`
    );
    return rows;
  },

  /** Top N most used components */
  async getTopComponents(limit = 10) {
    const { rows } = await pool.query(
      `SELECT
         t.component_id,
         c.name,
         SUM(ABS(t.quantity_changed)) AS total_usage
       FROM inventory_transactions t
       JOIN components c ON c.id = t.component_id
       WHERE t.transaction_type = 'deduction'
       GROUP BY t.component_id, c.name
       ORDER BY total_usage DESC
       LIMIT $1`,
      [limit]
    );
    return rows;
  },

  /** Save an AI score record */
  async saveScore({ componentId, frequencyOfUse, leadTime, criticality, computedScore, aiReasoning }, client = pool) {
    const { rows } = await client.query(
      `INSERT INTO stock_scores (component_id, frequency_of_use, lead_time, criticality, computed_score, ai_reasoning)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [componentId, frequencyOfUse, leadTime, criticality, computedScore, aiReasoning || null]
    );
    return rows[0];
  },

  /** Latest score per component */
  async getLatestScores() {
    const { rows } = await pool.query(
      `SELECT DISTINCT ON (component_id)
         component_id, computed_score, frequency_of_use, criticality, ai_reasoning, scored_at
       FROM stock_scores
       ORDER BY component_id, scored_at DESC`
    );
    return rows;
  },
};

module.exports = TransactionModel;