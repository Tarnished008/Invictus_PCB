const TransactionModel = require("../models/transaction.model");
const ComponentModel   = require("../models/component.model");
const { buildInventoryExport, buildTransactionExport } = require("../utils/exportHelper");

/** GET /api/reports/transactions */
const getTransactions = async (req, res) => {
  try {
    const { componentId, orderId, type, limit, offset } = req.query;
    const data = await TransactionModel.getAll({
      componentId, orderId, type,
      limit:  parseInt(limit  || 100),
      offset: parseInt(offset || 0),
    });
    return res.json({ success: true, data, count: data.length });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

/** GET /api/reports/export/inventory  → downloads .xlsx */
const exportInventory = async (req, res) => {
  try {
    const components = await ComponentModel.getAll();
    const buffer     = buildInventoryExport(components);

    res.setHeader("Content-Disposition", `attachment; filename="tarnished_inventory_${Date.now()}.xlsx"`);
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    return res.send(buffer);
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

/** GET /api/reports/export/transactions  → downloads .xlsx */
const exportTransactions = async (req, res) => {
  try {
    const transactions = await TransactionModel.getAll({ limit: 10000 });
    const buffer       = buildTransactionExport(transactions);

    res.setHeader("Content-Disposition", `attachment; filename="tarnished_transactions_${Date.now()}.xlsx"`);
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    return res.send(buffer);
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getTransactions, exportInventory, exportTransactions };