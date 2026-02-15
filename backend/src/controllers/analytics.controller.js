const pool             = require("../config/db");
const TransactionModel = require("../models/transaction.model");
const ComponentModel   = require("../models/component.model");

/** GET /api/analytics/dashboard  — all KPIs in one call */
const getDashboard = async (req, res) => {
  try {
    const [stats, recentOrders, topComponents, recentTx, latestScores] = await Promise.all([
      ComponentModel.getSummaryStats(),
      pool.query(`SELECT * FROM orders ORDER BY upload_timestamp DESC LIMIT 6`),
      TransactionModel.getTopComponents(5),
      TransactionModel.getAll({ limit: 10 }),
      TransactionModel.getLatestScores(),
    ]);

    // Build activity feed items from recent transactions + orders
    const activity = recentTx.map(t => ({
      time:   t.created_at,
      event:  t.transaction_type === "deduction"
                ? `Stock deduction: ${t.component_id}`
                : `Restock received: ${t.component_id}`,
      detail: `${t.quantity_changed > 0 ? "+" : ""}${t.quantity_changed} units`,
      status: t.transaction_type === "deduction" ? "deduction" : "success",
      orderId: t.order_id,
    }));

    return res.json({
      success: true,
      data: {
        stats,
        recentOrders:   recentOrders.rows,
        topComponents,
        activity,
        aiScores:       latestScores,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

/** GET /api/analytics/consumption?months=6  — monthly usage per component */
const getConsumption = async (req, res) => {
  try {
    const months = parseInt(req.query.months || 6);
    const data   = await TransactionModel.getMonthlyUsage(months);
    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

/** GET /api/analytics/top-components?limit=10 */
const getTopComponents = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit || 10);
    const data  = await TransactionModel.getTopComponents(limit);
    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

/** GET /api/analytics/scores  — latest AI score per component */
const getScores = async (req, res) => {
  try {
    const data = await TransactionModel.getLatestScores();
    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

/** GET /api/analytics/monthly-summary  — order + deduction counts per month */
const getMonthlySummary = async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT
        TO_CHAR(DATE_TRUNC('month', upload_timestamp), 'Mon YYYY') AS month,
        DATE_TRUNC('month', upload_timestamp)                        AS month_date,
        COUNT(*)                                                     AS total_orders,
        COUNT(*) FILTER (WHERE status='completed')                   AS completed_orders,
        COUNT(*) FILTER (WHERE status='failed')                      AS failed_orders
      FROM orders
      WHERE upload_timestamp >= NOW() - INTERVAL '6 months'
      GROUP BY month_date
      ORDER BY month_date DESC
    `);
    return res.json({ success: true, data: rows });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getDashboard, getConsumption, getTopComponents, getScores, getMonthlySummary };