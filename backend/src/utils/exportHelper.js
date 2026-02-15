const XLSX = require("xlsx");

/**
 * Build an Excel workbook buffer from an array of objects.
 * Each key in `sheetDefs` becomes one sheet.
 */
function buildWorkbook(sheetDefs) {
  const wb = XLSX.utils.book_new();

  for (const [sheetName, rows] of Object.entries(sheetDefs)) {
    const ws = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
  }

  return XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
}

/** Inventory snapshot: all components */
function buildInventoryExport(components) {
  const rows = components.map((c) => ({
    "Part ID":             c.id,
    "Component Name":      c.name,
    "Category":            c.category,
    "Current Stock":       c.current_stock,
    "Safety Threshold":    c.safety_threshold,
    "AI Stock Score":      parseFloat(c.stock_score),
    "Lead Time (days)":    c.lead_time_days,
    "Status":              getStatus(c),
    "Last Updated":        c.updated_at,
  }));
  return buildWorkbook({ "Inventory Snapshot": rows });
}

/** Transaction log export */
function buildTransactionExport(transactions) {
  const rows = transactions.map((t) => ({
    "TXN ID":          t.id,
    "Order ID":        t.order_id || "MANUAL",
    "Component ID":    t.component_id,
    "Component Name":  t.component_name,
    "Type":            t.transaction_type,
    "Quantity Change": t.quantity_changed,
    "Stock Before":    t.stock_before,
    "Stock After":     t.stock_after,
    "Timestamp":       t.created_at,
    "Notes":           t.notes || "",
  }));
  return buildWorkbook({ "Transaction Log": rows });
}

function getStatus(c) {
  if (c.current_stock < c.safety_threshold)         return "CRITICAL";
  if (c.current_stock < c.safety_threshold * 1.5)   return "LOW";
  return "OK";
}

module.exports = { buildInventoryExport, buildTransactionExport };