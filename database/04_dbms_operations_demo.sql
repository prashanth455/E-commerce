-- ============================================================================
-- E-Commerce Platform – Database Management System (NexaMart)
-- Script 04: Comprehensive DBMS Operations Demonstration Script
-- Covers: DDL (CREATE, ALTER, DROP), DML (INSERT, UPDATE, DELETE, SELECT),
--         TCL (COMMIT, ROLLBACK, SAVEPOINT), Joins, Subqueries, Aggregates,
--         GROUP BY & HAVING, Views, Sequences, Indexes, Functions & Procedures.
-- ============================================================================
SET DEFINE OFF;
-- ============================================================================
-- 1. DDL OPERATIONS (CREATE, ALTER, DROP)
-- ============================================================================
-- Create a temporary promotional banner table
CREATE TABLE promo_campaign (
    campaign_id   NUMBER(10)     PRIMARY KEY,
    campaign_name VARCHAR2(100)  NOT NULL,
    discount_pct  NUMBER(5, 2)   CHECK (discount_pct BETWEEN 0 AND 50)
);

-- ALTER: Add a new column and modify existing column length
ALTER TABLE promo_campaign ADD (start_date DATE DEFAULT SYSDATE);
ALTER TABLE promo_campaign MODIFY (campaign_name VARCHAR2(150));

-- DROP: Clean up temporary demonstration table
DROP TABLE promo_campaign PURGE;

-- ============================================================================
-- 2. DML & TCL OPERATIONS (INSERT, UPDATE, DELETE, SAVEPOINT, ROLLBACK, COMMIT)
-- ============================================================================
SAVEPOINT sp_demo_start;

INSERT INTO category (category_id, category_name, slug, description, icon_name)
VALUES (seq_category_id.NEXTVAL, 'Stationery Demo', 'stationery-demo', 'Temporary demo category', 'Pen');

UPDATE category
SET description = 'Updated demo description inside transaction'
WHERE slug = 'stationery-demo';

SAVEPOINT sp_after_update;

DELETE FROM category WHERE slug = 'stationery-demo';

-- Roll back only to sp_after_update (row returns)
ROLLBACK TO sp_after_update;

-- Roll back entire demo transaction so live sample data stays clean
ROLLBACK TO sp_demo_start;
COMMIT;

-- ============================================================================
-- 3. JOINS (INNER JOIN, LEFT JOIN, MULTI-TABLE JOIN)
-- ============================================================================
-- List all orders with customer name, payment method, and shipment tracking
SELECT o.order_number, c.customer_name, o.total_amount, o.order_status,
       pay.payment_method, pay.payment_status,
       sh.tracking_number, sh.shipment_status
FROM orders o
INNER JOIN customer c ON o.customer_id = c.customer_id
LEFT JOIN payment pay ON o.order_id = pay.order_id
LEFT JOIN shipment sh ON o.order_id = sh.order_id
ORDER BY o.order_date DESC;

-- ============================================================================
-- 4. AGGREGATE FUNCTIONS, GROUP BY & HAVING
-- ============================================================================
-- High-revenue categories with revenue above Rs. 10,000
SELECT c.category_name,
       COUNT(DISTINCT oi.order_id) AS total_orders,
       SUM(oi.quantity) AS units_sold,
       SUM(oi.line_total) AS total_revenue,
       ROUND(AVG(oi.unit_price), 2) AS avg_item_price
FROM order_item oi
JOIN product p  ON oi.product_id = p.product_id
JOIN category c ON p.category_id = c.category_id
JOIN orders o   ON oi.order_id = o.order_id
WHERE o.order_status <> 'Cancelled'
GROUP BY c.category_name
HAVING SUM(oi.line_total) > 10000
ORDER BY total_revenue DESC;

-- ============================================================================
-- 5. SUBQUERIES (Scalar, IN, Correlated)
-- ============================================================================
-- Products priced higher than the overall average product price
SELECT product_id, product_name, price, stock_quantity
FROM product
WHERE price > (SELECT AVG(price) FROM product)
ORDER BY price DESC;

-- Customers who have spent more than the average customer lifetime value
SELECT c.customer_id, c.customer_name, c.email,
       fn_customer_ltv(c.customer_id) AS total_spent
FROM customer c
WHERE fn_customer_ltv(c.customer_id) > (
    SELECT AVG(cust_total)
    FROM (
        SELECT SUM(total_amount) AS cust_total
        FROM orders
        WHERE order_status <> 'Cancelled'
        GROUP BY customer_id
    )
)
ORDER BY total_spent DESC;

-- ============================================================================
-- 6. VIEWS & FUNCTIONS
-- ============================================================================
SELECT * FROM vw_category_sales ORDER BY total_revenue DESC;
SELECT * FROM vw_seller_performance ORDER BY gross_revenue DESC;
SELECT * FROM vw_monthly_revenue;
SELECT * FROM vw_low_stock_products;
SELECT customer_id, customer_name, fn_calculate_cart_total(customer_id) AS cart_value FROM customer;

-- ============================================================================
-- 7. INDEX & METADATA VERIFICATION (Oracle Data Dictionary)
-- ============================================================================
SELECT table_name, num_rows FROM user_tables ORDER BY table_name;
SELECT index_name, table_name, uniqueness FROM user_indexes ORDER BY table_name, index_name;
SELECT trigger_name, table_name, status FROM user_triggers ORDER BY table_name;
SELECT view_name FROM user_views ORDER BY view_name;
EXIT;
