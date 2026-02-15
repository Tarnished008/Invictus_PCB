const fs   = require("fs");
const path = require("path");
const csv  = require("csv-parser");
const XLSX = require("xlsx");

/**
 * Normalise a BOM row — handles varied column naming conventions.
 * Returns null if the row is clearly not a component.
 */
function normaliseRow(row) {
  // Flatten keys to lowercase, strip whitespace
  const r = {};
  for (const [k, v] of Object.entries(row)) {
    r[k.toLowerCase().trim().replace(/\s+/g, "_")] = String(v || "").trim();
  }

  // ── Component ID: try common column names
  const id =
    r.component_id  ||
    r.part_id       ||
    r.part_number   ||
    r.mpn           ||
    r.reference_id  ||
    r.id            ||
    null;

  // ── Quantity
  const qty = parseInt(
    r.quantity || r.qty || r.count || r.amount || "1"
  );

  // ── Reference designators
  const refs =
    r.reference_designators ||
    r.ref_designator         ||
    r.reference              ||
    r.refs                   ||
    r.designator             ||
    "";

  if (!id || isNaN(qty) || qty <= 0) return null;

  return {
    component_id:          id.toUpperCase(),
    quantity_required:     qty,
    reference_designators: refs,
  };
}

/** Parse a CSV file — returns Promise<Array> */
function parseCSV(filePath) {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on("data", (row) => {
        const norm = normaliseRow(row);
        if (norm) results.push(norm);
      })
      .on("end",   () => resolve(results))
      .on("error", reject);
  });
}

/** Parse an XLSX/XLS file — returns Array synchronously then wrapped in Promise */
function parseXLSX(filePath) {
  const workbook  = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const sheet     = workbook.Sheets[sheetName];
  const rows      = XLSX.utils.sheet_to_json(sheet, { defval: "" });
  const results   = rows.map(normaliseRow).filter(Boolean);
  return Promise.resolve(results);
}

/**
 * Main entry point.
 * Detects file type and dispatches to the right parser.
 * Returns Array<{ component_id, quantity_required, reference_designators }>
 */
async function parseBOM(filePath) {
  const ext = path.extname(filePath).toLowerCase();

  if (ext === ".csv") {
    return parseCSV(filePath);
  }
  if (ext === ".xlsx" || ext === ".xls") {
    return parseXLSX(filePath);
  }
  throw new Error(`Unsupported BOM format: ${ext}`);
}

module.exports = { parseBOM };