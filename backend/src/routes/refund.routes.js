const express = require('express');
const { query, oracledb } = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');
const { httpError } = require('../middleware/errorHandler');

const router = express.Router();

// GET /api/refunds/my (Customer)
router.get('/my', authenticate, authorize('customer'), async (req, res, next) => {
  try {
    const result = await query(
      `SELECT r.*, o.order_number, o.order_status
       FROM refund r
       JOIN orders o ON o.order_id = r.order_id
       WHERE o.customer_id = :cid
       ORDER BY r.requested_at DESC`,
      { cid: req.user.id }
    );
    res.json({ refunds: result.rows });
  } catch (err) {
    next(err);
  }
});

// POST /api/refunds (Customer request refund)
router.post('/', authenticate, authorize('customer'), async (req, res, next) => {
  try {
    const orderId = Number(req.body.order_id);
    const reason = (req.body.refund_reason || '').trim();
    if (Number.isNaN(orderId)) return next(httpError(400, 'Invalid order ID.'));
    if (reason.length < 5) return next(httpError(400, 'Please provide a brief reason for your refund request.'));

    const orderRes = await query(
      `SELECT o.order_id, o.customer_id, o.total_amount, o.order_status, p.payment_id, p.payment_status
       FROM orders o
       LEFT JOIN payment p ON p.order_id = o.order_id
       WHERE o.order_id = :oid
       ORDER BY p.payment_id DESC FETCH FIRST 1 ROW ONLY`,
      { oid: orderId }
    );
    const ord = orderRes.rows[0];
    if (!ord || ord.customer_id !== req.user.id) return next(httpError(404, 'Order not found.'));

    const dup = await query(`SELECT 1 AS found FROM refund WHERE order_id = :oid`, { oid: orderId });
    if (dup.rows[0]) return next(httpError(409, 'A refund request already exists for this order.'));

    const ins = await query(
      `INSERT INTO refund (refund_id, order_id, payment_id, refund_amount, refund_reason, refund_status)
       VALUES (seq_refund_id.NEXTVAL, :oid, :pid, :amt, :reason, 'Requested')
       RETURNING refund_id INTO :id`,
      {
        oid: orderId,
        pid: ord.payment_id || null,
        amt: ord.total_amount,
        reason,
        id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      },
      { autoCommit: true }
    );
    res.status(201).json({ message: 'Refund request submitted successfully.', refund_id: ins.outBinds.id[0] });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
