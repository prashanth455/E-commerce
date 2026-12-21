const express = require('express');
const { query, oracledb } = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');
const { httpError } = require('../middleware/errorHandler');

const router = express.Router();

// GET /api/reviews/product/:productId
router.get('/product/:productId', async (req, res, next) => {
  try {
    const productId = Number(req.params.productId);
    const result = await query(
      `SELECT r.review_id, r.customer_id, c.customer_name, r.product_id,
              r.rating, r.review_title, r.review_comments, r.review_date
       FROM review r
       JOIN customer c ON c.customer_id = r.customer_id
       WHERE r.product_id = :pid
       ORDER BY r.review_date DESC, r.review_id DESC`,
      { pid: productId }
    );
    const statsRes = await query(
      `SELECT NVL(ROUND(AVG(rating), 2), 0) AS avg_rating, COUNT(*) AS review_count
       FROM review WHERE product_id = :pid`,
      { pid: productId }
    );
    res.json({ reviews: result.rows, stats: statsRes.rows[0] });
  } catch (err) {
    next(err);
  }
});

// POST /api/reviews (Trigger trg_review_rating_sync auto-recalculates product rating)
router.post('/', authenticate, authorize('customer'), async (req, res, next) => {
  try {
    const productId = Number(req.body.product_id);
    const rating = Number(req.body.rating);
    const reviewTitle = (req.body.review_title || '').trim().slice(0, 120);
    const reviewComments = (req.body.review_comments || '').trim();

    if (Number.isNaN(productId)) return next(httpError(400, 'Invalid product ID.'));
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return next(httpError(400, 'Rating must be an integer between 1 and 5.'));
    }
    if (reviewComments.length < 5) {
      return next(httpError(400, 'Please write at least 5 characters in your review comment.'));
    }

    // Check if customer already reviewed — update if exists, else insert
    const existing = await query(
      `SELECT review_id FROM review WHERE customer_id = :cid AND product_id = :pid`,
      { cid: req.user.id, pid: productId }
    );

    if (existing.rows[0]) {
      await query(
        `UPDATE review
         SET rating = :rating, review_title = :title, review_comments = :comments, review_date = SYSDATE
         WHERE review_id = :rid`,
        { rating, title: reviewTitle || null, comments: reviewComments, rid: existing.rows[0].review_id },
        { autoCommit: true }
      );
      return res.json({ message: 'Your review has been updated and product rating recalculated.' });
    }

    const ins = await query(
      `INSERT INTO review (review_id, customer_id, product_id, rating, review_title, review_comments)
       VALUES (seq_review_id.NEXTVAL, :cid, :pid, :rating, :title, :comments)
       RETURNING review_id INTO :id`,
      {
        cid: req.user.id,
        pid: productId,
        rating,
        title: reviewTitle || null,
        comments: reviewComments,
        id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      },
      { autoCommit: true }
    );
    res.status(201).json({
      message: 'Review submitted! Average rating updated automatically by DB trigger.',
      review_id: ins.outBinds.id[0],
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/reviews/:id
router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    const rid = Number(req.params.id);
    if (req.user.role === 'admin') {
      await query(`DELETE FROM review WHERE review_id = :rid`, { rid }, { autoCommit: true });
    } else {
      const result = await query(
        `DELETE FROM review WHERE review_id = :rid AND customer_id = :cid`,
        { rid, cid: req.user.id },
        { autoCommit: true }
      );
      if (!result.rowsAffected) return next(httpError(404, 'Review not found.'));
    }
    res.json({ message: 'Review deleted.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
