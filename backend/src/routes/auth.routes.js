const express = require('express');
const bcrypt = require('bcryptjs');
const { query, oracledb } = require('../config/db');
const { signToken, authenticate } = require('../middleware/auth');
const { httpError } = require('../middleware/errorHandler');
const { isValidEmail, isValidPhone, requireFields } = require('../utils/validators');

const router = express.Router();

// POST /api/auth/customer/register
router.post('/customer/register', async (req, res, next) => {
  try {
    const missing = requireFields(req.body, ['customer_name', 'email', 'password', 'phone_number', 'address']);
    if (missing.length) return next(httpError(400, `Missing required fields: ${missing.join(', ')}`));
    const { customer_name, email, password, phone_number, address, date_of_birth } = req.body;

    if (!isValidEmail(email)) return next(httpError(400, 'Please enter a valid email address.'));
    if (!isValidPhone(phone_number)) return next(httpError(400, 'Please enter a valid phone number.'));
    if (String(password).length < 6) return next(httpError(400, 'Password must be at least 6 characters.'));

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await query(
      `INSERT INTO customer (customer_id, customer_name, email, password_hash, phone_number, address, date_of_birth)
       VALUES (seq_customer_id.NEXTVAL, :name, :email, :hash, :phone, :address, :dob)
       RETURNING customer_id INTO :id`,
      {
        name: customer_name.trim(),
        email: email.trim().toLowerCase(),
        hash: passwordHash,
        phone: phone_number.trim(),
        address: address.trim(),
        dob: date_of_birth ? new Date(date_of_birth) : null,
        id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      },
      { autoCommit: true }
    );

    const customerId = result.outBinds.id[0];
    const token = signToken({ id: customerId, role: 'customer', email: email.trim().toLowerCase(), name: customer_name.trim() });

    res.status(201).json({
      message: 'Customer account created successfully.',
      token,
      user: {
        id: customerId,
        customer_id: customerId,
        name: customer_name.trim(),
        email: email.trim().toLowerCase(),
        phone_number: phone_number.trim(),
        address: address.trim(),
        role: 'customer',
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/customer/login
router.post('/customer/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return next(httpError(400, 'Email and password are required.'));

    const result = await query(
      `SELECT customer_id, customer_name, email, password_hash, phone_number, address, is_active
       FROM customer WHERE LOWER(email) = LOWER(:email)`,
      { email: email.trim() }
    );
    const user = result.rows[0];
    if (!user || !user.is_active) return next(httpError(401, 'Invalid email or password.'));

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return next(httpError(401, 'Invalid email or password.'));

    const token = signToken({ id: user.customer_id, role: 'customer', email: user.email, name: user.customer_name });
    res.json({
      token,
      user: {
        id: user.customer_id,
        customer_id: user.customer_id,
        name: user.customer_name,
        email: user.email,
        phone_number: user.phone_number,
        address: user.address,
        role: 'customer',
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/seller/register
router.post('/seller/register', async (req, res, next) => {
  try {
    const missing = requireFields(req.body, ['seller_name', 'store_name', 'email', 'password', 'phone_number', 'business_address']);
    if (missing.length) return next(httpError(400, `Missing required fields: ${missing.join(', ')}`));
    const { seller_name, store_name, email, password, phone_number, business_address, gst_number } = req.body;

    if (!isValidEmail(email)) return next(httpError(400, 'Please enter a valid email address.'));
    if (String(password).length < 6) return next(httpError(400, 'Password must be at least 6 characters.'));

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await query(
      `INSERT INTO seller (seller_id, seller_name, store_name, email, password_hash, phone_number, business_address, gst_number)
       VALUES (seq_seller_id.NEXTVAL, :name, :store, :email, :hash, :phone, :address, :gst)
       RETURNING seller_id INTO :id`,
      {
        name: seller_name.trim(),
        store: store_name.trim(),
        email: email.trim().toLowerCase(),
        hash: passwordHash,
        phone: phone_number.trim(),
        address: business_address.trim(),
        gst: gst_number ? gst_number.trim() : null,
        id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      },
      { autoCommit: true }
    );

    const sellerId = result.outBinds.id[0];
    const token = signToken({ id: sellerId, role: 'seller', email: email.trim().toLowerCase(), name: seller_name.trim(), store_name: store_name.trim() });

    res.status(201).json({
      message: 'Seller account registered successfully.',
      token,
      user: {
        id: sellerId,
        seller_id: sellerId,
        name: seller_name.trim(),
        store_name: store_name.trim(),
        email: email.trim().toLowerCase(),
        role: 'seller',
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/seller/login
router.post('/seller/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return next(httpError(400, 'Email and password are required.'));

    const result = await query(
      `SELECT seller_id, seller_name, store_name, email, password_hash, phone_number, business_address, gst_number, is_verified
       FROM seller WHERE LOWER(email) = LOWER(:email)`,
      { email: email.trim() }
    );
    const seller = result.rows[0];
    if (!seller) return next(httpError(401, 'Invalid seller credentials.'));

    const match = await bcrypt.compare(password, seller.password_hash);
    if (!match) return next(httpError(401, 'Invalid seller credentials.'));

    const token = signToken({ id: seller.seller_id, role: 'seller', email: seller.email, name: seller.seller_name, store_name: seller.store_name });
    res.json({
      token,
      user: {
        id: seller.seller_id,
        seller_id: seller.seller_id,
        name: seller.seller_name,
        store_name: seller.store_name,
        email: seller.email,
        phone_number: seller.phone_number,
        business_address: seller.business_address,
        gst_number: seller.gst_number,
        is_verified: seller.is_verified,
        role: 'seller',
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/admin/login
router.post('/admin/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return next(httpError(400, 'Email and password are required.'));

    const result = await query(
      `SELECT admin_id, full_name, email, password_hash, role_title, is_active
       FROM admin_user WHERE LOWER(email) = LOWER(:email)`,
      { email: email.trim() }
    );
    const admin = result.rows[0];
    if (!admin || !admin.is_active) return next(httpError(401, 'Invalid administrator credentials.'));

    const match = await bcrypt.compare(password, admin.password_hash);
    if (!match) return next(httpError(401, 'Invalid administrator credentials.'));

    const token = signToken({ id: admin.admin_id, role: 'admin', email: admin.email, name: admin.full_name, role_title: admin.role_title });
    res.json({
      token,
      user: {
        id: admin.admin_id,
        admin_id: admin.admin_id,
        name: admin.full_name,
        email: admin.email,
        role_title: admin.role_title,
        role: 'admin',
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get('/me', authenticate, async (req, res, next) => {
  try {
    const { id, role } = req.user;
    if (role === 'customer') {
      const r = await query(
        `SELECT customer_id, customer_name, email, phone_number, address, date_of_birth, registration_date
         FROM customer WHERE customer_id = :id`,
        { id }
      );
      if (!r.rows[0]) return next(httpError(404, 'Customer not found.'));
      return res.json({ user: { ...r.rows[0], id: r.rows[0].customer_id, name: r.rows[0].customer_name, role: 'customer' } });
    }
    if (role === 'seller') {
      const r = await query(
        `SELECT seller_id, seller_name, store_name, email, phone_number, business_address, gst_number, is_verified, registration_date
         FROM seller WHERE seller_id = :id`,
        { id }
      );
      if (!r.rows[0]) return next(httpError(404, 'Seller not found.'));
      return res.json({ user: { ...r.rows[0], id: r.rows[0].seller_id, name: r.rows[0].seller_name, role: 'seller' } });
    }
    const r = await query(
      `SELECT admin_id, full_name, email, role_title, created_at FROM admin_user WHERE admin_id = :id`,
      { id }
    );
    if (!r.rows[0]) return next(httpError(404, 'Admin not found.'));
    return res.json({ user: { ...r.rows[0], id: r.rows[0].admin_id, name: r.rows[0].full_name, role: 'admin' } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
