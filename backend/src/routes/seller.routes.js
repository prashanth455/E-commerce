const express = require('express');
const { query, oracledb } = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');
const { httpError } = require('../middleware/errorHandler');
const { isPositiveNumber, isNonNegativeInt, requireFields } = require('../utils/validators');

const router = express.Router();
router.use(authenticate, authorize('seller'));

// GET /api/seller/dashboard
router.get('/dashboard', async (req, res, next) => {
  try {
    const sellerId = req.user.id;
    const statsRes = await query(`SELECT * FROM vw_seller_performance WHERE seller_id = :sid`, { sid: sellerId });
    const lowStockRes = await query(
      `SELECT product_id, product_name, stock_quantity, price
       FROM product WHERE seller_id = :sid AND is_active = 1 AND stock_quantity <= 10
       ORDER BY stock_quantity ASC`,
      { sid: sellerId }
    );
    const monthlyRes = await query(
      `SELECT TO_CHAR(o.order_date, 'YYYY-MM') AS sales_month,
              TO_CHAR(o.order_date, 'Mon YYYY') AS month_label,
              SUM(oi.line_total) AS revenue,
              SUM(oi.quantity) AS units_sold
       FROM order_item oi
       JOIN orders o ON o.order_id = oi.order_id
       WHERE oi.seller_id = :sid AND o.order_status <> 'Cancelled'
       GROUP BY TO_CHAR(o.order_date, 'YYYY-MM'), TO_CHAR(o.order_date, 'Mon YYYY')
       ORDER BY sales_month`,
      { sid: sellerId }
    );
    const topProductsRes = await query(
      `SELECT p.product_id, p.product_name, p.price, p.stock_quantity,
              NVL(SUM(oi.quantity), 0) AS units_sold,
              NVL(SUM(oi.line_total), 0) AS revenue
       FROM product p
       LEFT JOIN order_item oi ON oi.product_id = p.product_id
       LEFT JOIN orders o ON o.order_id = oi.order_id AND o.order_status <> 'Cancelled'
       WHERE p.seller_id = :sid AND p.is_active = 1
       GROUP BY p.product_id, p.product_name, p.price, p.stock_quantity
       ORDER BY revenue DESC
       FETCH FIRST 5 ROWS ONLY`,
      { sid: sellerId }
    );

    res.json({
      stats: statsRes.rows[0] || { total_products: 0, units_sold: 0, gross_revenue: 0, avg_store_rating: 0 },
      lowStock: lowStockRes.rows,
      monthlySales: monthlyRes.rows,
      topProducts: topProductsRes.rows,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/seller/products
router.get('/products', async (req, res, next) => {
  try {
    const result = await query(
      `SELECT * FROM vw_product_catalog WHERE seller_id = :sid ORDER BY created_at DESC, product_id DESC`,
      { sid: req.user.id }
    );
    res.json({ products: result.rows });
  } catch (err) {
    next(err);
  }
});

// POST /api/seller/products
router.post('/products', async (req, res, next) => {
  try {
    const missing = requireFields(req.body, ['product_name', 'description', 'price', 'stock_quantity', 'category_id']);
    if (missing.length) return next(httpError(400, `Missing required fields: ${missing.join(', ')}`));
    const { product_name, description, brand = 'NexaMart Partner', price, original_price, stock_quantity, category_id, product_image, is_featured } = req.body;

    if (!isPositiveNumber(price)) return next(httpError(400, 'Price must be greater than 0.'));
    if (!isNonNegativeInt(stock_quantity)) return next(httpError(400, 'Stock quantity must be a non-negative integer.'));

    const numPrice = Number(price);
    const numOrig = original_price ? Math.max(numPrice, Number(original_price)) : numPrice;

    const result = await query(
      `INSERT INTO product (product_id, product_name, description, brand, price, original_price, stock_quantity, category_id, seller_id, product_image, is_featured)
       VALUES (seq_product_id.NEXTVAL, :name, :descr, :brand, :price, :orig_price, :stock, :cat_id, :seller_id, :img, :feat)
       RETURNING product_id INTO :id`,
      {
        name: product_name.trim(),
        descr: description.trim(),
        brand: brand.trim(),
        price: numPrice,
        orig_price: numOrig,
        stock: Number(stock_quantity),
        cat_id: Number(category_id),
        seller_id: req.user.id,
        img: product_image?.trim() || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
        feat: is_featured ? 1 : 0,
        id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      },
      { autoCommit: true }
    );
    res.status(201).json({ message: 'Product added successfully.', product_id: result.outBinds.id[0] });
  } catch (err) {
    next(err);
  }
});

// PUT /api/seller/products/:id
router.put('/products/:id', async (req, res, next) => {
  try {
    const productId = Number(req.params.id);
    const { product_name, description, brand, price, original_price, stock_quantity, category_id, product_image } = req.body;
    if (!isPositiveNumber(price)) return next(httpError(400, 'Price must be greater than 0.'));
    if (!isNonNegativeInt(stock_quantity)) return next(httpError(400, 'Stock quantity must be a non-negative integer.'));

    const numPrice = Number(price);
    const numOrig = original_price ? Math.max(numPrice, Number(original_price)) : numPrice;

    const result = await query(
      `UPDATE product
       SET product_name = :name, description = :descr, brand = :brand,
           price = :price, original_price = :orig_price, stock_quantity = :stock,
           category_id = :cat_id, product_image = :img
       WHERE product_id = :pid AND seller_id = :sid`,
      {
        name: product_name.trim(),
        descr: description.trim(),
        brand: (brand || 'NexaMart Partner').trim(),
        price: numPrice,
        orig_price: numOrig,
        stock: Number(stock_quantity),
        cat_id: Number(category_id),
        img: product_image?.trim() || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
        pid: productId,
        sid: req.user.id,
      },
      { autoCommit: true }
    );
    if (!result.rowsAffected) return next(httpError(404, 'Product not found or not owned by your store.'));
    res.json({ message: 'Product updated successfully.' });
  } catch (err) {
    next(err);
  }
});

// POST /api/seller/products/:id/restock (Uses PL/SQL procedure sp_restock_product)
router.post('/products/:id/restock', async (req, res, next) => {
  try {
    const productId = Number(req.params.id);
    const addQty = Number(req.body.add_qty);
    if (!Number.isInteger(addQty) || addQty <= 0) {
      return next(httpError(400, 'Restock quantity must be a positive integer.'));
    }
    const own = await query(`SELECT 1 AS ok FROM product WHERE product_id = :pid AND seller_id = :sid`, { pid: productId, sid: req.user.id });
    if (!own.rows[0]) return next(httpError(404, 'Product not found in your store.'));

    await query(`BEGIN sp_restock_product(:pid, :qty); END;`, { pid: productId, qty: addQty });
    res.json({ message: `Added ${addQty} unit(s) to stock via sp_restock_product.` });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/seller/products/:id
router.delete('/products/:id', async (req, res, next) => {
  try {
    const productId = Number(req.params.id);
    const own = await query(`SELECT 1 AS ok FROM product WHERE product_id = :pid AND seller_id = :sid`, { pid: productId, sid: req.user.id });
    if (!own.rows[0]) return next(httpError(404, 'Product not found in your store.'));

    const usedInOrder = await query(`SELECT COUNT(*) AS cnt FROM order_item WHERE product_id = :pid`, { pid: productId });
    if (usedInOrder.rows[0].cnt > 0) {
      // Soft-delete preserves referential integrity with past orders
      await query(`UPDATE product SET is_active = 0 WHERE product_id = :pid AND seller_id = :sid`, { pid: productId, sid: req.user.id }, { autoCommit: true });
      return res.json({ message: 'Product archived (has historical order records).' });
    }
    await query(`DELETE FROM product WHERE product_id = :pid AND seller_id = :sid`, { pid: productId, sid: req.user.id }, { autoCommit: true });
    res.json({ message: 'Product deleted permanently.' });
  } catch (err) {
    next(err);
  }
});

// GET /api/seller/orders (Received orders containing this seller's items)
router.get('/orders', async (req, res, next) => {
  try {
    const result = await query(
      `SELECT o.order_id, o.order_number, o.order_date, o.order_status, o.shipping_address,
              c.customer_name, c.email AS customer_email,
              p.product_id, p.product_name, oi.quantity, oi.unit_price, oi.line_total,
              sh.tracking_number, sh.shipment_status
       FROM order_item oi
       JOIN orders o ON o.order_id = oi.order_id
       JOIN customer c ON c.customer_id = o.customer_id
       JOIN product p ON p.product_id = oi.product_id
       LEFT JOIN shipment sh ON sh.order_id = o.order_id
       WHERE oi.seller_id = :sid
       ORDER BY o.order_date DESC`,
      { sid: req.user.id }
    );
    res.json({ orders: result.rows });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
