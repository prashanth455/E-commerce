const express = require('express');
const { query } = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate, authorize('admin'));

// Safe curated DBMS demo queries for the live Admin DBMS Explorer
const DEMO_QUERIES = {
  joins: {
    title: 'Multi-Table INNER & LEFT JOIN',
    description: 'Joins ORDERS, CUSTOMER, PAYMENT, and SHIPMENT to show complete order lifecycle.',
    sql: `SELECT o.order_number, c.customer_name, o.total_amount, o.order_status,
       pay.payment_method, pay.payment_status, sh.tracking_number, sh.shipment_status
FROM orders o
INNER JOIN customer c ON o.customer_id = c.customer_id
LEFT JOIN payment pay ON pay.order_id = o.order_id
LEFT JOIN shipment sh ON sh.order_id = o.order_id
ORDER BY o.order_date DESC`,
  },
  group_having: {
    title: 'GROUP BY, Aggregates & HAVING',
    description: 'Finds product categories generating over Rs. 10,000 in non-cancelled revenue.',
    sql: `SELECT c.category_name,
       COUNT(DISTINCT oi.order_id) AS total_orders,
       SUM(oi.quantity) AS units_sold,
       SUM(oi.line_total) AS total_revenue,
       ROUND(AVG(oi.unit_price), 2) AS avg_item_price
FROM order_item oi
JOIN product p  ON oi.product_id = p.product_id
JOIN category c ON p.category_id = c.category_id
JOIN orders o   ON oi.order_id = o.order_id
WHERE o.order_status <> 'Cancelled'
GROUP BY c.category_name
HAVING SUM(oi.line_total) > 10000
ORDER BY total_revenue DESC`,
  },
  subquery: {
    title: 'Scalar Subquery — Above Average Priced Products',
    description: 'Selects products priced higher than the overall catalog average.',
    sql: `SELECT product_id, product_name, brand, price, stock_quantity
FROM product
WHERE price > (SELECT AVG(price) FROM product)
ORDER BY price DESC`,
  },
  customer_ltv: {
    title: 'PL/SQL Function — Top Spending Customers',
    description: 'Calls stored function fn_customer_ltv() inside a SELECT query with subquery filter.',
    sql: `SELECT c.customer_id, c.customer_name, c.email,
       fn_customer_ltv(c.customer_id) AS lifetime_value
FROM customer c
WHERE fn_customer_ltv(c.customer_id) > 0
ORDER BY lifetime_value DESC`,
  },
  low_stock: {
    title: 'View — Low Stock Alert (vw_low_stock_products)',
    description: 'Queries database view listing active products with 10 or fewer units remaining.',
    sql: `SELECT * FROM vw_low_stock_products ORDER BY stock_quantity ASC`,
  },
  audit_log: {
    title: 'Trigger Audit Log (ORDER_AUDIT_LOG)',
    description: 'Rows automatically captured by AFTER INSERT / UPDATE trigger trg_order_status_audit.',
    sql: `SELECT audit_id, order_id, old_status, new_status, changed_at, remarks
FROM order_audit_log
ORDER BY audit_id DESC
FETCH FIRST 20 ROWS ONLY`,
  },
};

// GET /api/dbms/overview (Live Oracle Data Dictionary metadata)
router.get('/overview', async (_req, res, next) => {
  try {
    const [tablesRes, viewsRes, indexesRes, triggersRes, procsRes, seqsRes, constraintsRes] = await Promise.all([
      query(`SELECT table_name FROM user_tables ORDER BY table_name`),
      query(`SELECT view_name FROM user_views ORDER BY view_name`),
      query(`SELECT index_name, table_name, uniqueness, index_type FROM user_indexes ORDER BY table_name, index_name`),
      query(`SELECT trigger_name, table_name, trigger_type, triggering_event, status FROM user_triggers ORDER BY table_name`),
      query(`SELECT object_name, object_type, status FROM user_objects WHERE object_type IN ('PROCEDURE','FUNCTION') ORDER BY object_type, object_name`),
      query(`SELECT sequence_name, last_number, increment_by FROM user_sequences ORDER BY sequence_name`),
      query(`
        SELECT constraint_type, COUNT(*) AS cnt
        FROM user_constraints
        WHERE constraint_type IN ('P','R','U','C')
        GROUP BY constraint_type
      `),
    ]);

    // Fetch live exact row count for every table
    const tableCounts = await Promise.all(
      tablesRes.rows.map(async (t) => {
        const c = await query(`SELECT COUNT(*) AS cnt FROM ${t.table_name}`);
        return { table_name: t.table_name, row_count: c.rows[0].cnt };
      })
    );

    res.json({
      tables: tableCounts,
      views: viewsRes.rows,
      indexes: indexesRes.rows,
      triggers: triggersRes.rows,
      routines: procsRes.rows,
      sequences: seqsRes.rows,
      constraints: constraintsRes.rows,
      demoQueries: Object.entries(DEMO_QUERIES).map(([key, q]) => ({ key, ...q })),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/dbms/demo/:key
router.get('/demo/:key', async (req, res, next) => {
  try {
    const item = DEMO_QUERIES[req.params.key];
    if (!item) return res.status(404).json({ error: 'Unknown demo query.' });
    const start = Date.now();
    const result = await query(item.sql);
    const durationMs = Date.now() - start;
    res.json({
      title: item.title,
      description: item.description,
      sql: item.sql,
      durationMs,
      rowCount: result.rows.length,
      rows: result.rows,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
