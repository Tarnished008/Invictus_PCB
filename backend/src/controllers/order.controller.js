const path             = require("path");
const fs               = require("fs");
const pool             = require("../config/db");
const OrderModel       = require("../models/order.model");
const ComponentModel   = require("../models/component.model");
const TransactionModel = require("../models/transaction.model");
const { parseBOM }     = require("../utils/bomParser");
const { scoreComponent } = require("../utils/aiScoring");

/**
 * POST /api/orders
 * Steps 1-7 of the architecture pipeline.
 */
const createOrder = async (req, res) => {
  const gerberFile = req.files?.gerber?.[0];
  const bomFile    = req.files?.bom?.[0];

  if (!gerberFile || !bomFile) {
    return res.status(400).json({
      success: false,
      message: "Both gerber and bom files are required",
    });
  }

  // ── STEP 1: Generate order ID and persist order record
  const orderId = await OrderModel.generateId();
  await OrderModel.create({
    orderId,
    gerberFile: gerberFile.filename,
    bomFile:    bomFile.filename,
    notes:      req.body.notes || null,
    createdBy:  req.user?.id   || null,
  });

  // ── STEP 2: Parse BOM
  await OrderModel.updateStatus(orderId, "parsing");
  let extractedComponents;
  try {
    extractedComponents = await parseBOM(bomFile.path);
    if (!extractedComponents.length) {
      await OrderModel.updateStatus(orderId, "failed", "BOM file contained no valid component rows");
      return res.status(400).json({ success: false, orderId, message: "No valid components found in BOM file" });
    }
  } catch (err) {
    await OrderModel.updateStatus(orderId, "failed", `BOM parse error: ${err.message}`);
    return res.status(400).json({ success: false, orderId, message: `BOM parse failed: ${err.message}` });
  }

  // ── STEP 3: Validate each component against master DB
  await OrderModel.updateStatus(orderId, "validated");
  const validationResults = [];
  for (const ec of extractedComponents) {
    const comp = await ComponentModel.getById(ec.component_id);
    validationResults.push({
      ...ec,
      name:       comp?.name        || "Unknown",
      in_stock:   comp?.current_stock ?? 0,
      available:  comp !== null,
      sufficient: comp ? comp.current_stock >= ec.quantity_required : false,
    });
  }

  const missingComponents    = validationResults.filter(v => !v.available);
  const insufficientComponents = validationResults.filter(v => v.available && !v.sufficient);

  // Return preview for front-end review step
  if (req.body.preview === "true" || req.query.preview === "true") {
    return res.json({
      success:    true,
      orderId,
      preview:    true,
      components: validationResults,
      warnings: {
        missing:     missingComponents.map(c => c.component_id),
        insufficient: insufficientComponents.map(c => ({
          id:       c.component_id,
          required: c.quantity_required,
          inStock:  c.in_stock,
        })),
      },
    });
  }

  // Hard-stop if any component is missing from master DB
  if (missingComponents.length) {
    await OrderModel.updateStatus(orderId, "failed",
      `Unknown components: ${missingComponents.map(c => c.component_id).join(", ")}`);
    return res.status(422).json({
      success: false,
      orderId,
      message: "Some BOM components not found in master database",
      missing: missingComponents.map(c => c.component_id),
    });
  }

  // ── STEPS 4-7: Transactional deduction + score update
  await OrderModel.updateStatus(orderId, "processing");

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Save order components
    await OrderModel.saveComponents(orderId, validationResults, client);

    const processedComponents = [];

    for (const vc of validationResults) {
      const comp       = await ComponentModel.getById(vc.component_id);
      const stockBefore = comp.current_stock;
      const stockAfter  = Math.max(0, stockBefore - vc.quantity_required);

      // ── STEP 4: Deduct stock
      await ComponentModel.updateStock(vc.component_id, stockAfter, client);

      // ── STEP 4b: Log transaction
      await TransactionModel.create({
        componentId:     vc.component_id,
        quantityChanged: -vc.quantity_required,
        stockBefore,
        stockAfter,
        orderId,
        type:            "deduction",
      }, client);

      processedComponents.push({ ...vc, stock_before: stockBefore, stock_after: stockAfter });
    }

    await OrderModel.updateStatus(orderId, "completed", null, client);
    await client.query("COMMIT");

    // ── STEP 5: Async AI Score Update (after commit, non-blocking)
    updateScoresAsync(validationResults.map(v => v.component_id));

    return res.status(201).json({
      success:    true,
      orderId,
      message:    "Order processed successfully",
      components: processedComponents,
    });

  } catch (err) {
    await client.query("ROLLBACK");
    await OrderModel.updateStatus(orderId, "failed", err.message);
    console.error("Order processing error:", err);
    return res.status(500).json({ success: false, orderId, message: "Order processing failed: " + err.message });
  } finally {
    client.release();
  }
};

/** Background AI score update — non-blocking */
async function updateScoresAsync(componentIds) {
  for (const cid of componentIds) {
    try {
      const component = await ComponentModel.getById(cid);
      if (!component) continue;

      const { rows } = await pool.query(
        `SELECT COUNT(*) AS cnt FROM inventory_transactions
         WHERE component_id=$1 AND transaction_type='deduction'
           AND created_at >= NOW() - INTERVAL '30 days'`,
        [cid]
      );
      const freq    = parseInt(rows[0]?.cnt || 0);
      const history = await TransactionModel.getAll({ componentId: cid, limit: 5 });
      const result  = await scoreComponent({ component, frequencyPerMonth: freq, transactionHistory: history });

      const cl = await pool.connect();
      try {
        await TransactionModel.saveScore({
          componentId:    cid,
          frequencyOfUse: freq,
          leadTime:       component.lead_time_days,
          criticality:    result.criticality,
          computedScore:  result.computedScore,
          aiReasoning:    result.reasoning,
        }, cl);
        await ComponentModel.updateScore(cid, result.computedScore, cl);
      } finally {
        cl.release();
      }
    } catch (err) {
      console.warn(`Score update failed for ${cid}:`, err.message);
    }
  }
}

/** GET /api/orders */
const getOrders = async (req, res) => {
  try {
    const orders = await OrderModel.getAll({
      limit:  parseInt(req.query.limit  || 50),
      offset: parseInt(req.query.offset || 0),
      status: req.query.status,
    });
    return res.json({ success: true, data: orders });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

/** GET /api/orders/:id */
const getOrder = async (req, res) => {
  try {
    const order = await OrderModel.getById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });
    return res.json({ success: true, data: order });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { createOrder, getOrders, getOrder };