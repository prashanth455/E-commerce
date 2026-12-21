require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initPool, closePool, query } = require('./config/db');
const { errorHandler } = require('./middleware/errorHandler');

// Route modules
const authRoutes = require('./routes/auth.routes');
const catalogRoutes = require('./routes/catalog.routes');
const customerRoutes = require('./routes/customer.routes');
const sellerRoutes = require('./routes/seller.routes');
const cartRoutes = require('./routes/cart.routes');
const orderRoutes = require('./routes/order.routes');
const paymentRoutes = require('./routes/payment.routes');
const shipmentRoutes = require('./routes/shipment.routes');
const reviewRoutes = require('./routes/review.routes');
const refundRoutes = require('./routes/refund.routes');
const adminRoutes = require('./routes/admin.routes');
const dbmsRoutes = require('./routes/dbms.routes');

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors({
  origin: process.env.CLIENT_URL
    ? [process.env.CLIENT_URL, 'http://localhost:5173', 'http://localhost:5174', 'http://127.0.0.1:5173', 'http://127.0.0.1:5174']
    : '*',
  credentials: true,
}));
app.use(express.json({ limit: '2mb' }));

// Health check with live Oracle DB ping
app.get('/api/health', async (_req, res, next) => {
  try {
    const result = await query('SELECT SYSTIMESTAMP AS server_time, USER AS db_user FROM dual');
    res.json({
      status: 'ok',
      service: 'NexaMart E-Commerce DBMS API',
      database: 'Oracle SQL',
      ...result.rows[0],
    });
  } catch (err) {
    next(err);
  }
});

// Mount REST API routes
app.use('/api/auth', authRoutes);
app.use('/api/catalog', catalogRoutes);
app.use('/api/customer', customerRoutes);
app.use('/api/seller', sellerRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/shipments', shipmentRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/refunds', refundRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/dbms', dbmsRoutes);

// 404 fallback
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use(errorHandler);

async function start() {
  try {
    await initPool();
    const check = await query('SELECT COUNT(*) AS tables_count FROM user_tables');
    console.log(`Connected to Oracle DB (${process.env.DB_CONNECT_STRING}) — ${check.rows[0].tables_count} tables ready.`);
    app.listen(PORT, () => {
      console.log(`NexaMart API Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

process.on('SIGINT', async () => {
  await closePool();
  process.exit(0);
});
process.on('SIGTERM', async () => {
  await closePool();
  process.exit(0);
});

start();
