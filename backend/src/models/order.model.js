const pool = require("../config/db");

const OrderModel = {
  /** Generate next order ID: ORD-XXXX */
  async generateId() {
    const { rows } = await pool.query(
      `SELECT order_id FROM orders ORDER BY upload_timestamp DESC LIMIT 1`
    );
    if (!rows.length) return "ORD-1000";
    const last = parseInt(rows[0].order_id.split("-")[1]) || 999;
    return `ORD-${last + 1}`;
  },

  /** Create a new order record */
  async create({ orderId, gerberFile, bomFile, notes, createdBy }) {
    const { rows } = await pool.query(
      `INSERT INTO orders (order_id, gerber_file, bom_file, notes, created_by, status)
       VALUES ($1,$2,$3,$4,$5,'pending')
       RETURNING *`,
      [orderId, gerberFile, bomFile, notes || null, createdBy || null]
    );
    return rows[0];
  },

  /** Update order status */
  async updateStatus(orderId, status, errorMessage = null, client = pool) {
    const { rows } = await client.query(
      `UPDATE orders SET status=$1, error_message=$2 WHERE order_id=$3 RETURNING *`,
      [status, errorMessage, orderId]
    );
    return rows[0];
  },

  /** Get order by ID with its components */
  async getById(orderId) {
    const { rows: [order] } = await pool.query(
      `SELECT * FROM orders WHERE order_id=$1`,
      [orderId]
    );
    if (!order) return null;

    const { rows: components } = await pool.query(
      `SELECT oc.*, c.name, c.current_stock, c.stock_score
       FROM order_components oc
       JOIN components c ON c.id = oc.component_id
       WHERE oc.order_id = $1`,
      [orderId]
    );
    return { ...order, components };
  },

  /** Get all orders paginated */
  async getAll({ limit = 50, offset = 0, status } = {}) {
    let q = `SELECT * FROM orders`;
    const params = [];
    if (status) {
      params.push(status);
      q += ` WHERE status = $1`;
    }
    params.push(limit, offset);
    q += ` ORDER BY upload_timestamp DESC LIMIT $${params.length - 1} OFFSET $${params.length}`;
    const { rows } = await pool.query(q, params);
    return rows;
  },

  /** Save extracted BOM rows to order_components */
  async saveComponents(orderId, components, client = pool) {
    for (const c of components) {
      await client.query(
        `INSERT INTO order_components (order_id, component_id, quantity_required, reference_designators)
         VALUES ($1,$2,$3,$4)
         ON CONFLICT (order_id, component_id) DO UPDATE SET
           quantity_required=EXCLUDED.quantity_required,
           reference_designators=EXCLUDED.reference_designators`,
        [orderId, c.component_id, c.quantity_required, c.reference_designators || null]
      );
    }
  },

  /** Recent orders for dashboard activity feed */
  async getRecent(limit = 10) {
    const { rows } = await pool.query(
      `SELECT * FROM orders ORDER BY upload_timestamp DESC LIMIT $1`,
      [limit]
    );
    return rows;
  },
};

module.exports = OrderModel;