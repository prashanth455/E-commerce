const express = require('express');
const { query, oracledb } = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');
const { httpError } = require('../middleware/errorHandler');
const { requireFields, isPositiveNumber, isNonNegativeInt } = require('../utils/validators');

const router = express.Router();
router.use(authenticate, authorize('admin'));

// GET /api/admin/dashboard (Real-time KPIs + Chart.js analytics from Oracle views & aggregates)
router.get('/dashboard', async (_req, res, next) => {
  try {
    const [kpiRes, monthlyRes, catRes, statusRes, paymentRes, lowStockRes, recentOrdersRes] = await Promise.all([
      query(`
        SELECT
          (SELECT COUNT(*) FROM customer) AS total_customers,
          (SELECT COUNT(*) FROM product WHERE is_active = 1) AS total_products,
          (SELECT COUNT(*) FROM seller) AS total_sellers,
          (SELECT COUNT(*) FROM orders) AS total_orders,
          (SELECT NVL(SUM(total_amount), 0) FROM orders WHERE order_status <> 'Cancelled') AS total_revenue,
          (SELECT COUNT(*) FROM orders WHERE order_status = 'Pending') AS pending_orders,
          (SELECT COUNT(*) FROM review) AS total_reviews,
          (SELECT COUNT(*) FROM refund WHERE refund_status = 'Requested') AS pending_refunds
        FROM dual
      `),
      query(`SELECT * FROM vw_monthly_revenue ORDER BY sales_month`),
      query(`SELECT * FROM vw_category_sales ORDER BY total_revenue DESC`),
      query(`SELECT order_status, COUNT(*) AS cnt FROM orders GROUP BY order_status ORDER BY cnt DESC`),
      query(`SELECT payment_method, COUNT(*) AS cnt, NVL(SUM(payment_amount), 0) AS total_amt FROM payment GROUP BY payment_method ORDER BY total_amt DESC`),
      query(`SELECT * FROM vw_low_stock_products ORDER BY stock_quantity ASC FETCH FIRST 8 ROWS ONLY`),
      query(`SELECT * FROM vw_order_summary ORDER BY order_date DESC FETCH FIRST 6 ROWS ONLY`),
    ]);

    res.json({
      kpis: kpiRes.rows[0],
      monthlySales: monthlyRes.rows,
      categorySales: catRes.rows,
      orderStatusStats: statusRes.rows,
      paymentMethodStats: paymentRes.rows,
      lowStock: lowStockRes.rows,
      recentOrders: recentOrdersRes.rows,
    });
  } catch (err) {
    next(err);
  }
});

// ---- CUSTOMERS ----
router.get('/customers', async (_req, res, next) => {
  try {
    const result = await query(
      `SELECT c.customer_id, c.customer_name, c.email, c.phone_number, c.address,
              c.date_of_birth, c.registration_date, c.is_active,
              COUNT(o.order_id) AS total_orders,
              fn_customer_ltv(c.customer_id) AS total_spent
       FROM customer c
       LEFT JOIN orders o ON o.customer_id = c.customer_id
       GROUP BY c.customer_id, c.customer_name, c.email, c.phone_number, c.address,
                c.date_of_birth, c.registration_date, c.is_active
       ORDER BY c.customer_id DESC`
    );
    res.json({ customers: result.rows });
  } catch (err) { next(err); }
});

router.put('/customers/:id/toggle-active', async (req, res, next) => {
  try {
    await query(
      `UPDATE customer SET is_active = CASE WHEN is_active = 1 THEN 0 ELSE 1 END WHERE customer_id = :id`,
      { id: Number(req.params.id) },
      { autoCommit: true }
    );
    res.json({ message: 'Customer status toggled.' });
  } catch (err) { next(err); }
});

// ---- SELLERS ----
router.get('/sellers', async (_req, res, next) => {
  try {
    const result = await query(`SELECT * FROM vw_seller_performance ORDER BY seller_id DESC`);
    res.json({ sellers: result.rows });
  } catch (err) { next(err); }
});

router.put('/sellers/:id/toggle-verify', async (req, res, next) => {
  try {
    await query(
      `UPDATE seller SET is_verified = CASE WHEN is_verified = 1 THEN 0 ELSE 1 END WHERE seller_id = :id`,
      { id: Number(req.params.id) },
      { autoCommit: true }
    );
    res.json({ message: 'Seller verification updated.' });
  } catch (err) { next(err); }
});

// ---- CATEGORIES ----
router.get('/categories', async (_req, res, next) => {
  try {
    const result = await query(`SELECT * FROM vw_category_sales ORDER BY category_id`);
    res.json({ categories: result.rows });
  } catch (err) { next(err); }
});

router.post('/categories', async (req, res, next) => {
  try {
    const missing = requireFields(req.body, ['category_name']);
    if (missing.length) return next(httpError(400, 'Category name is required.'));
    const name = req.body.category_name.trim();
    const slug = (req.body.slug || name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const description = (req.body.description || '').trim();
    const iconName = (req.body.icon_name || 'Tag').trim();

    const r = await query(
      `INSERT INTO category (category_id, category_name, slug, description, icon_name)
       VALUES (seq_category_id.NEXTVAL, :name, :slug, :descr, :icon)
       RETURNING category_id INTO :id`,
      { name, slug, descr: description, icon: iconName, id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER } },
      { autoCommit: true }
    );
    res.status(201).json({ message: 'Category created.', category_id: r.outBinds.id[0] });
  } catch (err) { next(err); }
});

router.put('/categories/:id', async (req, res, next) => {
  try {
    const { category_name, description } = req.body;
    const slug = category_name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    await query(
      `UPDATE category SET category_name = :name, slug = :slug, description = :descr WHERE category_id = :id`,
      { name: category_name.trim(), slug, descr: (description || '').trim(), id: Number(req.params.id) },
      { autoCommit: true }
    );
    res.json({ message: 'Category updated.' });
  } catch (err) { next(err); }
});

router.delete('/categories/:id', async (req, res, next) => {
  try {
    await query(`DELETE FROM category WHERE category_id = :id`, { id: Number(req.params.id) }, { autoCommit: true });
    res.json({ message: 'Category deleted.' });
  } catch (err) { next(err); }
});

// ---- PRODUCTS ----
router.get('/products', async (_req, res, next) => {
  try {
    const result = await query(`SELECT * FROM vw_product_catalog ORDER BY product_id DESC`);
    res.json({ products: result.rows });
  } catch (err) { next(err); }
});

router.post('/products', async (req, res, next) => {
  try {
    const missing = requireFields(req.body, ['product_name', 'description', 'price', 'stock_quantity', 'category_id', 'seller_id']);
    if (missing.length) return next(httpError(400, `Missing fields: ${missing.join(', ')}`));
    const { product_name, description, brand = 'NexaMart', price, original_price, stock_quantity, category_id, seller_id, product_image, is_featured } = req.body;
    if (!isPositiveNumber(price)) return next(httpError(400, 'Price must be positive.'));
    if (!isNonNegativeInt(stock_quantity)) return next(httpError(400, 'Stock must be a non-negative integer.'));

    const p = Number(price);
    const orig = original_price ? Math.max(p, Number(original_price)) : p;
    const r = await query(
      `INSERT INTO product (product_id, product_name, description, brand, price, original_price, stock_quantity, category_id, seller_id, product_image, is_featured)
       VALUES (seq_product_id.NEXTVAL, :name, :descr, :brand, :price, :orig, :stock, :cid, :sid, :img, :feat)
       RETURNING product_id INTO :id`,
      {
        name: product_name.trim(), descr: description.trim(), brand: brand.trim(),
        price: p, orig, stock: Number(stock_quantity), cid: Number(category_id), sid: Number(seller_id),
        img: product_image?.trim() || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
        feat: is_featured ? 1 : 0, id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      },
      { autoCommit: true }
    );
    res.status(201).json({ message: 'Product created.', product_id: r.outBinds.id[0] });
  } catch (err) { next(err); }
});

router.put('/products/:id', async (req, res, next) => {
  try {
    const { product_name, description, brand, price, original_price, stock_quantity, category_id, seller_id, product_image, is_featured, is_active } = req.body;
    const p = Number(price);
    const orig = original_price ? Math.max(p, Number(original_price)) : p;
    await query(
      `UPDATE product
       SET product_name = :name, description = :descr, brand = :brand, price = :price, original_price = :orig,
           stock_quantity = :stock, category_id = :cid, seller_id = :sid, product_image = :img,
           is_featured = :feat, is_active = :active
       WHERE product_id = :id`,
      {
        name: product_name.trim(), descr: description.trim(), brand: (brand || 'NexaMart').trim(),
        price: p, orig, stock: Number(stock_quantity), cid: Number(category_id), sid: Number(seller_id),
        img: product_image.trim(), feat: is_featured ? 1 : 0, active: is_active === undefined ? 1 : Number(is_active),
        id: Number(req.params.id),
      },
      { autoCommit: true }
    );
    res.json({ message: 'Product updated.' });
  } catch (err) { next(err); }
});

router.delete('/products/:id', async (req, res, next) => {
  try {
    const pid = Number(req.params.id);
    const used = await query(`SELECT COUNT(*) AS cnt FROM order_item WHERE product_id = :pid`, { pid });
    if (used.rows[0].cnt > 0) {
      await query(`UPDATE product SET is_active = 0 WHERE product_id = :pid`, { pid }, { autoCommit: true });
      return res.json({ message: 'Product deactivated (referenced in historical orders).' });
    }
    await query(`DELETE FROM product WHERE product_id = :pid`, { pid }, { autoCommit: true });
    res.json({ message: 'Product deleted.' });
  } catch (err) { next(err); }
});

// ---- ORDERS ----
router.get('/orders', async (_req, res, next) => {
  try {
    const result = await query(`SELECT * FROM vw_order_summary ORDER BY order_date DESC`);
    res.json({ orders: result.rows });
  } catch (err) { next(err); }
});

router.put('/orders/:id/status', async (req, res, next) => {
  try {
    const oid = Number(req.params.id);
    const { order_status } = req.body;
    const allowed = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!allowed.includes(order_status)) return next(httpError(400, 'Invalid order status.'));

    if (order_status === 'Cancelled') {
      const proc = await query(
        `BEGIN sp_cancel_order(:oid, 'Cancelled by Admin', :msg); END;`,
        { oid, msg: { dir: oracledb.BIND_OUT, type: oracledb.STRING, maxSize: 300 } }
      );
      return res.json({ message: proc.outBinds.msg });
    }

    await query(`UPDATE orders SET order_status = :status WHERE order_id = :oid`, { status: order_status, oid }, { autoCommit: true });
    res.json({ message: `Order status updated to ${order_status}.` });
  } catch (err) { next(err); }
});

// ---- PAYMENTS ----
router.get('/payments', async (_req, res, next) => {
  try {
    const result = await query(
      `SELECT p.*, o.order_number, c.customer_name, c.email AS customer_email
       FROM payment p
       JOIN orders o ON o.order_id = p.order_id
       JOIN customer c ON c.customer_id = o.customer_id
       ORDER BY p.payment_date DESC`
    );
    res.json({ payments: result.rows });
  } catch (err) { next(err); }
});

router.put('/payments/:id/status', async (req, res, next) => {
  try {
    const { payment_status } = req.body;
    await query(
      `UPDATE payment SET payment_status = :status WHERE payment_id = :id`,
      { status: payment_status, id: Number(req.params.id) },
      { autoCommit: true }
    );
    res.json({ message: `Payment status updated to ${payment_status}.` });
  } catch (err) { next(err); }
});

// ---- SHIPMENTS ----
router.get('/shipments', async (_req, res, next) => {
  try {
    const result = await query(
      `SELECT sh.*, o.order_number, o.order_status, c.customer_name
       FROM shipment sh
       JOIN orders o ON o.order_id = sh.order_id
       JOIN customer c ON c.customer_id = o.customer_id
       ORDER BY sh.shipment_id DESC`
    );
    res.json({ shipments: result.rows });
  } catch (err) { next(err); }
});

router.put('/shipments/:orderId', async (req, res, next) => {
  try {
    const orderId = Number(req.params.orderId);
    const { shipment_status, current_location } = req.body;
    await query(
      `BEGIN sp_update_shipment_status(:oid, :status, :loc); END;`,
      { oid: orderId, status: shipment_status, loc: current_location || null }
    );
    res.json({ message: `Shipment updated to ${shipment_status} (synced with Orders via sp_update_shipment_status).` });
  } catch (err) { next(err); }
});

// ---- REVIEWS ----
router.get('/reviews', async (_req, res, next) => {
  try {
    const result = await query(
      `SELECT r.*, c.customer_name, p.product_name
       FROM review r
       JOIN customer c ON c.customer_id = r.customer_id
       JOIN product p ON p.product_id = r.product_id
       ORDER BY r.review_date DESC, r.review_id DESC`
    );
    res.json({ reviews: result.rows });
  } catch (err) { next(err); }
});

router.delete('/reviews/:id', async (req, res, next) => {
  try {
    await query(`DELETE FROM review WHERE review_id = :id`, { id: Number(req.params.id) }, { autoCommit: true });
    res.json({ message: 'Review deleted; product rating recalculated by trigger.' });
  } catch (err) { next(err); }
});

// ---- REFUNDS ----
router.get('/refunds', async (_req, res, next) => {
  try {
    const result = await query(
      `SELECT rf.*, o.order_number, c.customer_name, pay.transaction_ref
       FROM refund rf
       JOIN orders o ON o.order_id = rf.order_id
       JOIN customer c ON c.customer_id = o.customer_id
       LEFT JOIN payment pay ON pay.payment_id = rf.payment_id
       ORDER BY rf.requested_at DESC`
    );
    res.json({ refunds: result.rows });
  } catch (err) { next(err); }
});

router.put('/refunds/:id/status', async (req, res, next) => {
  try {
    const { refund_status } = req.body;
    await query(
      `UPDATE refund
       SET refund_status = :status,
           processed_at = CASE WHEN :status IN ('Processed','Rejected') THEN CURRENT_TIMESTAMP ELSE processed_at END
       WHERE refund_id = :id`,
      { status: refund_status, id: Number(req.params.id) },
      { autoCommit: true }
    );
    if (refund_status === 'Processed') {
      await query(
        `UPDATE payment SET payment_status = 'Refunded'
         WHERE payment_id = (SELECT payment_id FROM refund WHERE refund_id = :id)`,
        { id: Number(req.params.id) },
        { autoCommit: true }
      );
    }
    res.json({ message: `Refund updated to ${refund_status}.` });
  } catch (err) { next(err); }
});

module.exports = router;
