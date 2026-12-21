const express = require('express');
const crypto = require('crypto');
const { query, withTransaction, oracledb } = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');
const { httpError } = require('../middleware/errorHandler');

const router = express.Router();

// POST /api/orders (Atomic TCL Transaction: SAVEPOINT, COMMIT, ROLLBACK)
router.post('/', authenticate, authorize('customer'), async (req, res, next) => {
  try {
    const {
      shipping_address,
      payment_method = 'UPI',
      payment_meta = '',
      notes = '',
    } = req.body;

    const validMethods = ['UPI', 'Credit Card', 'Debit Card', 'Cash on Delivery'];
    if (!validMethods.includes(payment_method)) {
      return next(httpError(400, 'Invalid payment method selected.'));
    }
    if (!shipping_address || String(shipping_address).trim().length < 10) {
      return next(httpError(400, 'Please provide a complete delivery address.'));
    }

    const orderResult = await withTransaction(async ({ exec }) => {
      // Explicit Oracle SAVEPOINT for demonstration of TCL
      await exec('SAVEPOINT sp_checkout_start');

      // 1. Fetch customer's cart items with row-level lock on products (FOR UPDATE)
      const cartRes = await exec(
        `SELECT ci.cart_id, ci.product_id, ci.quantity,
                p.product_name, p.price, p.stock_quantity, p.seller_id, p.is_active
         FROM cart c
         JOIN cart_item ci ON ci.cart_id = c.cart_id
         JOIN product p    ON p.product_id = ci.product_id
         WHERE c.customer_id = :cid
         FOR UPDATE OF p.stock_quantity`,
        { cid: req.user.id }
      );

      const items = cartRes.rows;
      if (!items.length) {
        throw httpError(400, 'Your shopping cart is empty.');
      }

      // 2. Validate stock & calculate authoritative totals on the server
      let subtotal = 0;
      for (const item of items) {
        if (!item.is_active) throw httpError(400, `${item.product_name} is no longer available.`);
        if (item.stock_quantity < item.quantity) {
          throw httpError(400, `Insufficient stock for ${item.product_name}. Only ${item.stock_quantity} left.`);
        }
        subtotal += Number(item.price) * Number(item.quantity);
      }

      const shippingFee = subtotal >= 999 ? 0 : 99;
      const taxAmount = Number((subtotal * 0.18).toFixed(2));
      const totalAmount = Number((subtotal + shippingFee + taxAmount).toFixed(2));

      // 3. Insert ORDERS row
      const tempSuffix = crypto.randomInt(1000, 9999);
      const orderSeqRes = await exec(`SELECT seq_order_id.NEXTVAL AS id FROM dual`);
      const orderId = orderSeqRes.rows[0].id;
      const orderNumber = `NXM-${new Date().getFullYear()}-${orderId}`;
      const orderStatus = payment_method === 'Cash on Delivery' ? 'Pending' : 'Confirmed';

      await exec(
        `INSERT INTO orders (order_id, order_number, customer_id, subtotal_amount, shipping_fee, tax_amount, total_amount, order_status, shipping_address, notes)
         VALUES (:oid, :onum, :cid, :sub, :ship, :tax, :tot, :status, :addr, :notes)`,
        {
          oid: orderId,
          onum: orderNumber,
          cid: req.user.id,
          sub: Number(subtotal.toFixed(2)),
          ship: shippingFee,
          tax: taxAmount,
          tot: totalAmount,
          status: orderStatus,
          addr: shipping_address.trim(),
          notes: notes ? String(notes).trim().slice(0, 300) : null,
        }
      );

      // 4. Insert ORDER_ITEM rows & decrement PRODUCT stock
      for (const item of items) {
        await exec(
          `INSERT INTO order_item (order_item_id, order_id, product_id, seller_id, quantity, unit_price)
           VALUES (seq_order_item_id.NEXTVAL, :oid, :pid, :sid, :qty, :price)`,
          {
            oid: orderId,
            pid: item.product_id,
            sid: item.seller_id,
            qty: item.quantity,
            price: item.price,
          }
        );

        await exec(
          `UPDATE product SET stock_quantity = stock_quantity - :qty WHERE product_id = :pid`,
          { qty: item.quantity, pid: item.product_id }
        );
      }

      // 5. Insert simulated PAYMENT record
      const paymentStatus = payment_method === 'Cash on Delivery' ? 'Pending' : 'Completed';
      const txnRef = `TXN-NXM-${Date.now().toString().slice(-6)}${tempSuffix}`;
      await exec(
        `INSERT INTO payment (payment_id, order_id, transaction_ref, payment_method, payment_amount, payment_status, payment_meta)
         VALUES (seq_payment_id.NEXTVAL, :oid, :ref, :method, :amt, :status, :meta)`,
        {
          oid: orderId,
          ref: txnRef,
          method: payment_method,
          amt: totalAmount,
          status: paymentStatus,
          meta: payment_meta ? String(payment_meta).trim().slice(0, 200) : (payment_method === 'Cash on Delivery' ? 'Pay at doorstep' : 'Simulated Gateway OK'),
        }
      );

      // 6. Insert SHIPMENT record with tracking number
      const trackingNumber = `TRK-NXM-${orderId}${crypto.randomInt(10, 99)}`;
      await exec(
        `INSERT INTO shipment (shipment_id, order_id, tracking_number, estimated_date, shipment_status, current_location)
         VALUES (seq_shipment_id.NEXTVAL, :oid, :trk, SYSDATE + 5, :status, :loc)`,
        {
          oid: orderId,
          trk: trackingNumber,
          status: payment_method === 'Cash on Delivery' ? 'Order Placed' : 'Order Confirmed',
          loc: 'Central Fulfillment Hub',
        }
      );

      // 7. Clear customer's cart items
      await exec(`DELETE FROM cart_item WHERE cart_id = :cart_id`, { cart_id: items[0].cart_id });

      return {
        order_id: orderId,
        order_number: orderNumber,
        tracking_number: trackingNumber,
        transaction_ref: txnRef,
        payment_status: paymentStatus,
        order_status: orderStatus,
        total_amount: totalAmount,
      };
    });

    res.status(201).json({
      message: 'Order placed successfully! Transaction committed.',
      order: orderResult,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/my (Customer order history)
router.get('/my', authenticate, authorize('customer'), async (req, res, next) => {
  try {
    const ordersRes = await query(
      `SELECT * FROM vw_order_summary WHERE customer_id = :cid ORDER BY order_date DESC`,
      { cid: req.user.id }
    );
    res.json({ orders: ordersRes.rows });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/:id (Single order detail with items)
router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const orderId = Number(req.params.id);
    if (Number.isNaN(orderId)) return next(httpError(400, 'Invalid order ID.'));

    const orderRes = await query(`SELECT * FROM vw_order_summary WHERE order_id = :oid`, { oid: orderId });
    const order = orderRes.rows[0];
    if (!order) return next(httpError(404, 'Order not found.'));

    if (req.user.role === 'customer' && order.customer_id !== req.user.id) {
      return next(httpError(403, 'You do not have access to this order.'));
    }

    const itemsRes = await query(
      `SELECT oi.order_item_id, oi.product_id, p.product_name, p.product_image, p.brand,
              s.store_name, oi.quantity, oi.unit_price, oi.line_total
       FROM order_item oi
       JOIN product p ON p.product_id = oi.product_id
       JOIN seller s  ON s.seller_id = oi.seller_id
       WHERE oi.order_id = :oid`,
      { oid: orderId }
    );

    const auditRes = await query(
      `SELECT old_status, new_status, changed_at, remarks
       FROM order_audit_log WHERE order_id = :oid ORDER BY changed_at ASC`,
      { oid: orderId }
    );

    res.json({ order, items: itemsRes.rows, auditLog: auditRes.rows });
  } catch (err) {
    next(err);
  }
});

// POST /api/orders/:id/cancel (Invokes PL/SQL stored procedure sp_cancel_order)
router.post('/:id/cancel', authenticate, async (req, res, next) => {
  try {
    const orderId = Number(req.params.id);
    const reason = (req.body.reason || 'Cancelled by customer').trim().slice(0, 300);

    const checkRes = await query(`SELECT customer_id, order_status FROM orders WHERE order_id = :oid`, { oid: orderId });
    const ord = checkRes.rows[0];
    if (!ord) return next(httpError(404, 'Order not found.'));
    if (req.user.role === 'customer' && ord.customer_id !== req.user.id) {
      return next(httpError(403, 'You can only cancel your own orders.'));
    }

    const procRes = await query(
      `BEGIN sp_cancel_order(:oid, :reason, :msg); END;`,
      {
        oid: orderId,
        reason,
        msg: { dir: oracledb.BIND_OUT, type: oracledb.STRING, maxSize: 400 },
      }
    );

    const msg = procRes.outBinds.msg;
    if (!msg.startsWith('SUCCESS')) {
      return next(httpError(400, msg));
    }
    res.json({ message: msg });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
