const express = require('express');
const { query } = require('../config/db');
const { httpError } = require('../middleware/errorHandler');

const router = express.Router();

// GET /api/catalog/categories
router.get('/categories', async (_req, res, next) => {
  try {
    const result = await query(
      `SELECT c.category_id, c.category_name, c.slug, c.description, c.icon_name,
              COUNT(p.product_id) AS product_count
       FROM category c
       LEFT JOIN product p ON p.category_id = c.category_id AND p.is_active = 1
       GROUP BY c.category_id, c.category_name, c.slug, c.description, c.icon_name
       ORDER BY c.category_id`
    );
    res.json({ categories: result.rows });
  } catch (err) {
    next(err);
  }
});

// GET /api/catalog/products
router.get('/products', async (req, res, next) => {
  try {
    const {
      search,
      category,
      category_id,
      min_price,
      max_price,
      in_stock,
      featured,
      sort = 'featured',
      page = 1,
      limit = 24,
    } = req.query;

    const conditions = ['is_active = 1'];
    const binds = {};

    if (search && search.trim()) {
      conditions.push('(LOWER(product_name) LIKE :search OR LOWER(description) LIKE :search OR LOWER(brand) LIKE :search OR LOWER(category_name) LIKE :search)');
      binds.search = `%${search.trim().toLowerCase()}%`;
    }
    if (category && category.trim() && category !== 'all') {
      conditions.push('LOWER(category_slug) = LOWER(:category)');
      binds.category = category.trim();
    }
    if (category_id && !Number.isNaN(Number(category_id))) {
      conditions.push('category_id = :category_id');
      binds.category_id = Number(category_id);
    }
    if (min_price !== undefined && min_price !== '' && !Number.isNaN(Number(min_price))) {
      conditions.push('price >= :min_price');
      binds.min_price = Number(min_price);
    }
    if (max_price !== undefined && max_price !== '' && !Number.isNaN(Number(max_price))) {
      conditions.push('price <= :max_price');
      binds.max_price = Number(max_price);
    }
    if (in_stock === 'true' || in_stock === '1') {
      conditions.push('stock_quantity > 0');
    }
    if (featured === 'true' || featured === '1') {
      conditions.push('is_featured = 1');
    }

    const sortMap = {
      featured: 'is_featured DESC, product_rating DESC, product_id ASC',
      price_asc: 'price ASC',
      price_desc: 'price DESC',
      rating: 'product_rating DESC, review_count DESC',
      newest: 'created_at DESC',
      discount: 'discount_percent DESC',
    };
    const orderBy = sortMap[sort] || sortMap.featured;

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 24));
    const offset = (pageNum - 1) * limitNum;

    const whereSql = conditions.join(' AND ');

    const countRes = await query(`SELECT COUNT(*) AS total FROM vw_product_catalog WHERE ${whereSql}`, binds);
    const total = countRes.rows[0].total;

    const result = await query(
      `SELECT * FROM vw_product_catalog
       WHERE ${whereSql}
       ORDER BY ${orderBy}
       OFFSET :offset ROWS FETCH NEXT :limit ROWS ONLY`,
      { ...binds, offset, limit: limitNum }
    );

    res.json({
      products: result.rows,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/catalog/products/:id
router.get('/products/:id', async (req, res, next) => {
  try {
    const productId = Number(req.params.id);
    if (Number.isNaN(productId)) return next(httpError(400, 'Invalid product ID.'));

    const prodRes = await query(`SELECT * FROM vw_product_catalog WHERE product_id = :id`, { id: productId });
    const product = prodRes.rows[0];
    if (!product) return next(httpError(404, 'Product not found.'));

    const reviewsRes = await query(
      `SELECT r.review_id, r.customer_id, c.customer_name, r.product_id, r.rating,
              r.review_title, r.review_comments, r.review_date
       FROM review r
       JOIN customer c ON r.customer_id = c.customer_id
       WHERE r.product_id = :id
       ORDER BY r.review_date DESC, r.review_id DESC`,
      { id: productId }
    );

    const relatedRes = await query(
      `SELECT * FROM vw_product_catalog
       WHERE category_id = :cat_id AND product_id <> :id AND is_active = 1
       ORDER BY product_rating DESC
       FETCH FIRST 4 ROWS ONLY`,
      { cat_id: product.category_id, id: productId }
    );

    res.json({
      product,
      reviews: reviewsRes.rows,
      relatedProducts: relatedRes.rows,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
