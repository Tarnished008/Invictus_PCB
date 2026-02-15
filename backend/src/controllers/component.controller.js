const ComponentModel  = require("../models/component.model");
const TransactionModel = require("../models/transaction.model");
const pool             = require("../config/db");
const { scoreComponent } = require("../utils/aiScoring");

/** GET /api/components */
const getAll = async (req, res) => {
  try {
    const { category, status } = req.query;
    const components = await ComponentModel.getAll({ category, status });
    return res.json({ success: true, data: components, count: components.length });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

/** GET /api/components/stats */
const getStats = async (req, res) => {
  try {
    const stats = await ComponentModel.getSummaryStats();
    return res.json({ success: true, data: stats });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

/** GET /api/components/:id */
const getOne = async (req, res) => {
  try {
    const component = await ComponentModel.getById(req.params.id);
    if (!component) {
      return res.status(404).json({ success: false, message: "Component not found" });
    }
    return res.json({ success: true, data: component });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

/** POST /api/components */
const create = async (req, res) => {
  try {
    const component = await ComponentModel.create(req.body);
    return res.status(201).json({ success: true, data: component });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

/** PATCH /api/components/:id/restock  { quantity } */
const restock = async (req, res) => {
  const { quantity } = req.body;
  if (!quantity || quantity <= 0) {
    return res.status(400).json({ success: false, message: "Quantity must be positive" });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const before = await ComponentModel.getById(req.params.id);
    if (!before) {
      await client.query("ROLLBACK");
      return res.status(404).json({ success: false, message: "Component not found" });
    }

    const updated = await ComponentModel.restock(req.params.id, quantity);

    await TransactionModel.create({
      componentId:     req.params.id,
      quantityChanged: quantity,
      stockBefore:     before.current_stock,
      stockAfter:      updated.current_stock,
      orderId:         null,
      type:            "restock",
      notes:           req.body.notes || null,
    }, client);

    await client.query("COMMIT");
    return res.json({ success: true, data: updated });

  } catch (err) {
    await client.query("ROLLBACK");
    return res.status(500).json({ success: false, message: err.message });
  } finally {
    client.release();
  }
};

/** POST /api/components/:id/rescore  — trigger AI re-scoring for one component */
const rescore = async (req, res) => {
  try {
    const component = await ComponentModel.getById(req.params.id);
    if (!component) {
      return res.status(404).json({ success: false, message: "Component not found" });
    }

    // Frequency = how many times used in last 30 days
    const { rows: txRows } = await pool.query(
      `SELECT COUNT(*) AS cnt FROM inventory_transactions
       WHERE component_id=$1 AND transaction_type='deduction'
         AND created_at >= NOW() - INTERVAL '30 days'`,
      [component.id]
    );
    const frequencyPerMonth = parseInt(txRows[0]?.cnt || 0);

    // Recent transaction history for AI context
    const history = await TransactionModel.getAll({ componentId: component.id, limit: 5 });

    const result = await scoreComponent({ component, frequencyPerMonth, transactionHistory: history });

    // Save score to DB
    const client = await pool.connect();
    try {
      await TransactionModel.saveScore({
        componentId:    component.id,
        frequencyOfUse: frequencyPerMonth,
        leadTime:       component.lead_time_days,
        criticality:    result.criticality,
        computedScore:  result.computedScore,
        aiReasoning:    result.reasoning,
      }, client);

      await ComponentModel.updateScore(component.id, result.computedScore, client);
    } finally {
      client.release();
    }

    return res.json({ success: true, score: result });

  } catch (err) {
    console.error("Rescore error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAll, getStats, getOne, create, restock, rescore };