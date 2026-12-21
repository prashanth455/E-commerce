const express = require('express');
const { query } = require('../config/db');
const { httpError } = require('../middleware/errorHandler');

const router = express.Router();

const TRACKING_STEPS = [
  'Order Placed',
  'Order Confirmed',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

// GET /api/shipments/track/:query (Public lookup by Tracking Number or Order Number)
router.get('/track/:query', async (req, res, next) => {
  try {
    const q = req.params.query.trim();
    if (!q) return next(httpError(400, 'Please enter a tracking number or order number.'));

    const result = await query(
      `SELECT sh.shipment_id, sh.order_id, sh.tracking_number, sh.carrier_name,
              sh.shipping_date, sh.estimated_date, sh.delivery_date,
              sh.shipment_status, sh.current_location,
              o.order_number, o.order_date, o.order_status, o.total_amount,
              o.shipping_address, c.customer_name
       FROM shipment sh
       JOIN orders o ON o.order_id = sh.order_id
       JOIN customer c ON c.customer_id = o.customer_id
       WHERE UPPER(sh.tracking_number) = UPPER(:q)
          OR UPPER(o.order_number) = UPPER(:q)
          OR TO_CHAR(o.order_id) = :q`,
      { q }
    );

    const shipment = result.rows[0];
    if (!shipment) {
      return next(httpError(404, 'No shipment found for that tracking number or order ID.'));
    }

    const itemsRes = await query(
      `SELECT oi.product_id, p.product_name, p.product_image, oi.quantity, oi.unit_price
       FROM order_item oi
       JOIN product p ON p.product_id = oi.product_id
       WHERE oi.order_id = :oid`,
      { oid: shipment.order_id }
    );

    const currentIndex = TRACKING_STEPS.indexOf(shipment.shipment_status);

    res.json({
      shipment,
      items: itemsRes.rows,
      steps: TRACKING_STEPS,
      currentStepIndex: currentIndex,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
