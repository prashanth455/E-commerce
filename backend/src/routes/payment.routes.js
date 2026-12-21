const express = require('express');
const { query } = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');
const { httpError } = require('../middleware/errorHandler');

const router = express.Router();

// GET /api/payments/my (Customer payment history)
router.get('/my', authenticate, authorize('customer'), async (req, res, next) => {
  try {
    const result = await query(
      `SELECT p.*, o.order_number, o.order_status, o.order_date
       FROM payment p
       JOIN orders o ON o.order_id = p.order_id
       WHERE o.customer_id = :cid
       ORDER BY p.payment_date DESC`,
      { cid: req.user.id }
    );
    res.json({ payments: result.rows });
  } catch (err) {
    next(err);
  }
});

// POST /api/payments/simulate (Complete payment for a pending order)
router.post('/simulate', authenticate, authorize('customer'), async (req, res, next) => {
  try {
    const { order_id, payment_method = 'UPI', payment_meta = 'Simulated Payment' } = req.body;
    const orderId = Number(order_id);
    if (Number.isNaN(orderId)) return next(httpError(400, 'Invalid order ID.'));

    const orderRes = await query(
      `SELECT order_id, customer_id, total_amount, order_status FROM orders WHERE order_id = :oid`,
      { oid: orderId }
    );
    const order = orderRes.rows[0];
    if (!order || order.customer_id !== req.user.id) return next(httpError(404, 'Order not found.'));
    if (order.order_status === 'Cancelled') return next(httpError(400, 'Cannot pay for a cancelled order.'));

    const existing = await query(`SELECT payment_id FROM payment WHERE order_id = :oid`, { oid: orderId });
    if (existing.rows[0]) {
      await query(
        `UPDATE payment
         SET payment_method = :method, payment_status = 'Completed', payment_meta = :meta, payment_date = CURRENT_TIMESTAMP
         WHERE payment_id = :pid`,
        { method: payment_method, meta: payment_meta, pid: existing.rows[0].payment_id },
        { autoCommit: true }
      );
    } else {
      await query(
        `INSERT INTO payment (payment_id, order_id, transaction_ref, payment_method, payment_amount, payment_status, payment_meta)
         VALUES (seq_payment_id.NEXTVAL, :oid, :ref, :method, :amt, 'Completed', :meta)`,
        { oid: orderId, ref: `TXN-NXM-${Date.now()}`, method: payment_method, amt: order.total_amount, meta: payment_meta },
        { autoCommit: true }
      );
    }

    if (order.order_status === 'Pending') {
      await query(`UPDATE orders SET order_status = 'Confirmed' WHERE order_id = :oid`, { oid: orderId }, { autoCommit: true });
      await query(`UPDATE shipment SET shipment_status = 'Order Confirmed' WHERE order_id = :oid`, { oid: orderId }, { autoCommit: true });
    }

    res.json({ message: 'Simulated payment completed successfully.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
