const express = require('express');
const { query, oracledb } = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');
const { httpError } = require('../middleware/errorHandler');

const router = express.Router();
router.use(authenticate, authorize('customer'));

async function ensureCart(customerId) {
  let res = await query(`SELECT cart_id FROM cart WHERE customer_id = :cid`, { cid: customerId });
  if (res.rows[0]) return res.rows[0].cart_id;
  const ins = await query(
    `INSERT INTO cart (cart_id, customer_id) VALUES (seq_cart_id.NEXTVAL, :cid) RETURNING cart_id INTO :id`,
    { cid: customerId, id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER } },
    { autoCommit: true }
  );
  return ins.outBinds.id[0];
}

async function buildCartResponse(customerId) {
  const cartId = await ensureCart(customerId);
  const itemsRes = await query(
    `SELECT ci.cart_item_id, ci.product_id, ci.quantity, ci.added_at,
            p.product_name, p.brand, p.price, p.original_price, p.discount_percent,
            p.stock_quantity, p.product_image, c.category_name, s.store_name,
            (ci.quantity * p.price) AS line_total
     FROM cart_item ci
     JOIN product p  ON p.product_id = ci.product_id
     JOIN category c ON c.category_id = p.category_id
     JOIN seller s   ON s.seller_id = p.seller_id
     WHERE ci.cart_id = :cart_id
     ORDER BY ci.added_at DESC`,
    { cart_id: cartId }
  );

  // Use Oracle PL/SQL stored function fn_calculate_cart_total
  const totalRes = await query(`SELECT fn_calculate_cart_total(:cid) AS subtotal FROM dual`, { cid: customerId });
  const subtotal = Number(totalRes.rows[0].subtotal || 0);
  const shipping_fee = subtotal === 0 ? 0 : subtotal >= 999 ? 0 : 99;
  const tax_amount = Number((subtotal * 0.18).toFixed(2));
  const total_amount = Number((subtotal + shipping_fee + tax_amount).toFixed(2));
  const item_count = itemsRes.rows.reduce((sum, i) => sum + Number(i.quantity), 0);

  return {
    cart_id: cartId,
    items: itemsRes.rows,
    summary: {
      item_count,
      subtotal: Number(subtotal.toFixed(2)),
      shipping_fee,
      tax_amount,
      total_amount,
      free_shipping_threshold: 999,
    },
  };
}

// GET /api/cart
router.get('/', async (req, res, next) => {
  try {
    res.json(await buildCartResponse(req.user.id));
  } catch (err) {
    next(err);
  }
});

// POST /api/cart/items
router.post('/items', async (req, res, next) => {
  try {
    const productId = Number(req.body.product_id);
    const quantity = Math.max(1, Number(req.body.quantity) || 1);
    if (Number.isNaN(productId)) return next(httpError(400, 'Invalid product ID.'));

    const prodRes = await query(
      `SELECT product_id, product_name, stock_quantity, is_active FROM product WHERE product_id = :pid`,
      { pid: productId }
    );
    const product = prodRes.rows[0];
    if (!product || !product.is_active) return next(httpError(404, 'Product not found.'));
    if (product.stock_quantity < 1) return next(httpError(400, 'This product is currently out of stock.'));

    const cartId = await ensureCart(req.user.id);
    const existing = await query(
      `SELECT cart_item_id, quantity FROM cart_item WHERE cart_id = :cart_id AND product_id = :pid`,
      { cart_id: cartId, pid: productId }
    );

    if (existing.rows[0]) {
      const newQty = existing.rows[0].quantity + quantity;
      if (newQty > product.stock_quantity) {
        return next(httpError(400, `Only ${product.stock_quantity} unit(s) available in stock.`));
      }
      await query(
        `UPDATE cart_item SET quantity = :qty WHERE cart_item_id = :id`,
        { qty: newQty, id: existing.rows[0].cart_item_id },
        { autoCommit: true }
      );
    } else {
      if (quantity > product.stock_quantity) {
        return next(httpError(400, `Only ${product.stock_quantity} unit(s) available in stock.`));
      }
      await query(
        `INSERT INTO cart_item (cart_item_id, cart_id, product_id, quantity)
         VALUES (seq_cart_item_id.NEXTVAL, :cart_id, :pid, :qty)`,
        { cart_id: cartId, pid: productId, qty: quantity },
        { autoCommit: true }
      );
    }

    await query(`UPDATE cart SET updated_at = CURRENT_TIMESTAMP WHERE cart_id = :cart_id`, { cart_id: cartId }, { autoCommit: true });
    res.status(201).json({ message: `${product.product_name} added to cart.`, ...(await buildCartResponse(req.user.id)) });
  } catch (err) {
    next(err);
  }
});

// PUT /api/cart/items/:cartItemId
router.put('/items/:cartItemId', async (req, res, next) => {
  try {
    const cartItemId = Number(req.params.cartItemId);
    const quantity = Number(req.body.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) {
      return next(httpError(400, 'Quantity must be a positive integer.'));
    }

    const itemRes = await query(
      `SELECT ci.cart_item_id, p.stock_quantity, p.product_name
       FROM cart_item ci
       JOIN cart c ON c.cart_id = ci.cart_id
       JOIN product p ON p.product_id = ci.product_id
       WHERE ci.cart_item_id = :id AND c.customer_id = :cid`,
      { id: cartItemId, cid: req.user.id }
    );
    const item = itemRes.rows[0];
    if (!item) return next(httpError(404, 'Cart item not found.'));
    if (quantity > item.stock_quantity) {
      return next(httpError(400, `Only ${item.stock_quantity} unit(s) of ${item.product_name} available.`));
    }

    await query(
      `UPDATE cart_item SET quantity = :qty WHERE cart_item_id = :id`,
      { qty: quantity, id: cartItemId },
      { autoCommit: true }
    );

    res.json({ message: 'Cart quantity updated.', ...(await buildCartResponse(req.user.id)) });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/cart/items/:cartItemId
router.delete('/items/:cartItemId', async (req, res, next) => {
  try {
    await query(
      `DELETE FROM cart_item
       WHERE cart_item_id = :id
         AND cart_id IN (SELECT cart_id FROM cart WHERE customer_id = :cid)`,
      { id: Number(req.params.cartItemId), cid: req.user.id },
      { autoCommit: true }
    );
    res.json({ message: 'Item removed from cart.', ...(await buildCartResponse(req.user.id)) });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/cart
router.delete('/', async (req, res, next) => {
  try {
    await query(
      `DELETE FROM cart_item WHERE cart_id IN (SELECT cart_id FROM cart WHERE customer_id = :cid)`,
      { cid: req.user.id },
      { autoCommit: true }
    );
    res.json({ message: 'Cart cleared.', ...(await buildCartResponse(req.user.id)) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
