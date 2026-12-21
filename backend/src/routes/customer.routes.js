const express = require('express');
const { query, oracledb } = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');
const { httpError } = require('../middleware/errorHandler');
const { isValidPhone, requireFields } = require('../utils/validators');

const router = express.Router();
router.use(authenticate, authorize('customer'));

// GET /api/customer/profile
router.get('/profile', async (req, res, next) => {
  try {
    const profileRes = await query(
      `SELECT customer_id, customer_name, email, phone_number, address, date_of_birth, registration_date,
              fn_customer_ltv(customer_id) AS lifetime_value,
              (SELECT COUNT(*) FROM orders WHERE customer_id = c.customer_id) AS total_orders,
              (SELECT COUNT(*) FROM wishlist WHERE customer_id = c.customer_id) AS wishlist_count
       FROM customer c WHERE customer_id = :id`,
      { id: req.user.id }
    );
    if (!profileRes.rows[0]) return next(httpError(404, 'Customer not found.'));
    res.json({ profile: profileRes.rows[0] });
  } catch (err) {
    next(err);
  }
});

// PUT /api/customer/profile
router.put('/profile', async (req, res, next) => {
  try {
    const { customer_name, phone_number, address, date_of_birth } = req.body;
    const missing = requireFields(req.body, ['customer_name', 'phone_number', 'address']);
    if (missing.length) return next(httpError(400, `Missing required fields: ${missing.join(', ')}`));
    if (!isValidPhone(phone_number)) return next(httpError(400, 'Please enter a valid phone number.'));

    await query(
      `UPDATE customer
       SET customer_name = :name, phone_number = :phone, address = :address, date_of_birth = :dob
       WHERE customer_id = :id`,
      {
        name: customer_name.trim(),
        phone: phone_number.trim(),
        address: address.trim(),
        dob: date_of_birth ? new Date(date_of_birth) : null,
        id: req.user.id,
      },
      { autoCommit: true }
    );

    const updated = await query(
      `SELECT customer_id, customer_name, email, phone_number, address, date_of_birth, registration_date
       FROM customer WHERE customer_id = :id`,
      { id: req.user.id }
    );
    res.json({ message: 'Profile updated successfully.', profile: updated.rows[0] });
  } catch (err) {
    next(err);
  }
});

// GET /api/customer/addresses
router.get('/addresses', async (req, res, next) => {
  try {
    const result = await query(
      `SELECT * FROM customer_address WHERE customer_id = :id ORDER BY is_default DESC, address_id DESC`,
      { id: req.user.id }
    );
    res.json({ addresses: result.rows });
  } catch (err) {
    next(err);
  }
});

// POST /api/customer/addresses
router.post('/addresses', async (req, res, next) => {
  try {
    const missing = requireFields(req.body, ['recipient_name', 'phone_number', 'street_address', 'city', 'state', 'postal_code']);
    if (missing.length) return next(httpError(400, `Missing required fields: ${missing.join(', ')}`));

    const { label = 'Home', recipient_name, phone_number, street_address, city, state, postal_code, is_default } = req.body;
    if (is_default) {
      await query(`UPDATE customer_address SET is_default = 0 WHERE customer_id = :id`, { id: req.user.id }, { autoCommit: true });
    }

    const result = await query(
      `INSERT INTO customer_address (address_id, customer_id, label, recipient_name, phone_number, street_address, city, state, postal_code, is_default)
       VALUES (seq_address_id.NEXTVAL, :cid, :label, :rname, :phone, :street, :city, :state, :postal, :def)
       RETURNING address_id INTO :id`,
      {
        cid: req.user.id,
        label: label.trim(),
        rname: recipient_name.trim(),
        phone: phone_number.trim(),
        street: street_address.trim(),
        city: city.trim(),
        state: state.trim(),
        postal: postal_code.trim(),
        def: is_default ? 1 : 0,
        id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      },
      { autoCommit: true }
    );
    res.status(201).json({ message: 'Address added successfully.', address_id: result.outBinds.id[0] });
  } catch (err) {
    next(err);
  }
});

// PUT /api/customer/addresses/:id/default
router.put('/addresses/:id/default', async (req, res, next) => {
  try {
    const addrId = Number(req.params.id);
    await query(`UPDATE customer_address SET is_default = 0 WHERE customer_id = :cid`, { cid: req.user.id }, { autoCommit: true });
    await query(
      `UPDATE customer_address SET is_default = 1 WHERE address_id = :aid AND customer_id = :cid`,
      { aid: addrId, cid: req.user.id },
      { autoCommit: true }
    );
    res.json({ message: 'Default address updated.' });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/customer/addresses/:id
router.delete('/addresses/:id', async (req, res, next) => {
  try {
    await query(
      `DELETE FROM customer_address WHERE address_id = :aid AND customer_id = :cid`,
      { aid: Number(req.params.id), cid: req.user.id },
      { autoCommit: true }
    );
    res.json({ message: 'Address deleted.' });
  } catch (err) {
    next(err);
  }
});

// GET /api/customer/wishlist
router.get('/wishlist', async (req, res, next) => {
  try {
    const result = await query(
      `SELECT v.*, w.added_at
       FROM wishlist w
       JOIN vw_product_catalog v ON v.product_id = w.product_id
       WHERE w.customer_id = :cid
       ORDER BY w.added_at DESC`,
      { cid: req.user.id }
    );
    res.json({ wishlist: result.rows });
  } catch (err) {
    next(err);
  }
});

// POST /api/customer/wishlist/:productId (Toggle add)
router.post('/wishlist/:productId', async (req, res, next) => {
  try {
    const productId = Number(req.params.productId);
    const exists = await query(
      `SELECT 1 AS found FROM wishlist WHERE customer_id = :cid AND product_id = :pid`,
      { cid: req.user.id, pid: productId }
    );
    if (exists.rows.length > 0) {
      await query(
        `DELETE FROM wishlist WHERE customer_id = :cid AND product_id = :pid`,
        { cid: req.user.id, pid: productId },
        { autoCommit: true }
      );
      return res.json({ message: 'Removed from wishlist.', wishlisted: false });
    }
    await query(
      `INSERT INTO wishlist (customer_id, product_id) VALUES (:cid, :pid)`,
      { cid: req.user.id, pid: productId },
      { autoCommit: true }
    );
    return res.status(201).json({ message: 'Added to wishlist.', wishlisted: true });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/customer/wishlist/:productId
router.delete('/wishlist/:productId', async (req, res, next) => {
  try {
    await query(
      `DELETE FROM wishlist WHERE customer_id = :cid AND product_id = :pid`,
      { cid: req.user.id, pid: Number(req.params.productId) },
      { autoCommit: true }
    );
    res.json({ message: 'Removed from wishlist.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
