-- ============================================================================
-- E-Commerce Platform – Database Management System (NexaMart)
-- Script 02: Views, PL/SQL Functions, Stored Procedures & Triggers
-- Schema: ECOM_DBMS
-- ============================================================================
SET DEFINE OFF;
-- ============================================================================
-- VIEWS (Reporting, Analytics & Simplified Joins)
-- ============================================================================

-- 1. Product Catalog View (Joins Product + Category + Seller)
CREATE OR REPLACE VIEW vw_product_catalog AS
SELECT
    p.product_id,
    p.product_name,
    p.description,
    p.brand,
    p.price,
    p.original_price,
    p.discount_percent,
    p.stock_quantity,
    CASE
        WHEN p.stock_quantity = 0 THEN 'Out of Stock'
        WHEN p.stock_quantity <= 10 THEN 'Low Stock'
        ELSE 'In Stock'
    END AS availability_status,
    p.product_image,
    p.product_rating,
    p.review_count,
    p.is_featured,
    p.is_active,
    p.created_at,
    c.category_id,
    c.category_name,
    c.slug AS category_slug,
    s.seller_id,
    s.seller_name,
    s.store_name
FROM product p
JOIN category c ON p.category_id = c.category_id
JOIN seller   s ON p.seller_id   = s.seller_id;

-- 2. Complete Order Summary View (Joins Orders + Customer + Payment + Shipment)
CREATE OR REPLACE VIEW vw_order_summary AS
SELECT
    o.order_id,
    o.order_number,
    o.order_date,
    o.subtotal_amount,
    o.shipping_fee,
    o.tax_amount,
    o.total_amount,
    o.order_status,
    o.shipping_address,
    c.customer_id,
    c.customer_name,
    c.email AS customer_email,
    c.phone_number AS customer_phone,
    pay.payment_id,
    pay.transaction_ref,
    pay.payment_method,
    pay.payment_status,
    pay.payment_date,
    sh.shipment_id,
    sh.tracking_number,
    sh.carrier_name,
    sh.shipment_status,
    sh.shipping_date,
    sh.estimated_date,
    sh.delivery_date,
    sh.current_location,
    (SELECT NVL(SUM(oi.quantity), 0) FROM order_item oi WHERE oi.order_id = o.order_id) AS total_items
FROM orders o
JOIN customer c ON o.customer_id = c.customer_id
LEFT JOIN (
    SELECT p1.*, ROW_NUMBER() OVER (PARTITION BY p1.order_id ORDER BY p1.payment_id DESC) AS rn
    FROM payment p1
) pay ON pay.order_id = o.order_id AND pay.rn = 1
LEFT JOIN shipment sh ON sh.order_id = o.order_id;

-- 3. Category Sales Analytics View (GROUP BY + Aggregates)
CREATE OR REPLACE VIEW vw_category_sales AS
SELECT
    c.category_id,
    c.category_name,
    c.slug,
    COUNT(DISTINCT p.product_id) AS product_count,
    NVL(SUM(p.stock_quantity), 0) AS total_stock,
    NVL((
        SELECT SUM(oi.quantity)
        FROM order_item oi
        JOIN orders o2 ON o2.order_id = oi.order_id
        JOIN product p2 ON p2.product_id = oi.product_id
        WHERE p2.category_id = c.category_id AND o2.order_status <> 'Cancelled'
    ), 0) AS units_sold,
    NVL((
        SELECT SUM(oi.line_total)
        FROM order_item oi
        JOIN orders o2 ON o2.order_id = oi.order_id
        JOIN product p2 ON p2.product_id = oi.product_id
        WHERE p2.category_id = c.category_id AND o2.order_status <> 'Cancelled'
    ), 0) AS total_revenue
FROM category c
LEFT JOIN product p ON p.category_id = c.category_id AND p.is_active = 1
GROUP BY c.category_id, c.category_name, c.slug;

-- 4. Seller Performance View (Subqueries + Aggregates)
CREATE OR REPLACE VIEW vw_seller_performance AS
SELECT
    s.seller_id,
    s.seller_name,
    s.store_name,
    s.email,
    s.is_verified,
    COUNT(DISTINCT p.product_id) AS total_products,
    NVL((
        SELECT SUM(oi.quantity)
        FROM order_item oi
        JOIN orders o ON o.order_id = oi.order_id
        WHERE oi.seller_id = s.seller_id AND o.order_status <> 'Cancelled'
    ), 0) AS units_sold,
    NVL((
        SELECT SUM(oi.line_total)
        FROM order_item oi
        JOIN orders o ON o.order_id = oi.order_id
        WHERE oi.seller_id = s.seller_id AND o.order_status <> 'Cancelled'
    ), 0) AS gross_revenue,
    NVL((
        SELECT ROUND(AVG(p2.product_rating), 2)
        FROM product p2
        WHERE p2.seller_id = s.seller_id AND p2.review_count > 0
    ), 0) AS avg_store_rating
FROM seller s
LEFT JOIN product p ON p.seller_id = s.seller_id AND p.is_active = 1
GROUP BY s.seller_id, s.seller_name, s.store_name, s.email, s.is_verified;

-- 5. Monthly Revenue Summary View
CREATE OR REPLACE VIEW vw_monthly_revenue AS
SELECT
    TO_CHAR(o.order_date, 'YYYY-MM') AS sales_month,
    TO_CHAR(o.order_date, 'Mon YYYY') AS month_label,
    COUNT(o.order_id) AS order_count,
    SUM(CASE WHEN o.order_status <> 'Cancelled' THEN o.total_amount ELSE 0 END) AS revenue,
    SUM(CASE WHEN o.order_status = 'Cancelled' THEN 1 ELSE 0 END) AS cancelled_count
FROM orders o
GROUP BY TO_CHAR(o.order_date, 'YYYY-MM'), TO_CHAR(o.order_date, 'Mon YYYY')
ORDER BY sales_month;

-- 6. Low Stock Alert View
CREATE OR REPLACE VIEW vw_low_stock_products AS
SELECT
    p.product_id,
    p.product_name,
    c.category_name,
    s.store_name,
    p.stock_quantity,
    p.price
FROM product p
JOIN category c ON p.category_id = c.category_id
JOIN seller   s ON p.seller_id   = s.seller_id
WHERE p.stock_quantity <= 10 AND p.is_active = 1;

-- ============================================================================
-- FUNCTIONS
-- ============================================================================

-- Calculates total active cart value for a given customer
CREATE OR REPLACE FUNCTION fn_calculate_cart_total (
    p_customer_id IN NUMBER
) RETURN NUMBER IS
    v_total NUMBER(12, 2) := 0;
BEGIN
    SELECT NVL(SUM(ci.quantity * p.price), 0)
    INTO v_total
    FROM cart c
    JOIN cart_item ci ON ci.cart_id = c.cart_id
    JOIN product p    ON p.product_id = ci.product_id
    WHERE c.customer_id = p_customer_id;

    RETURN v_total;
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RETURN 0;
END;
/

-- Calculates average customer spending (lifetime value)
CREATE OR REPLACE FUNCTION fn_customer_ltv (
    p_customer_id IN NUMBER
) RETURN NUMBER IS
    v_ltv NUMBER(12, 2) := 0;
BEGIN
    SELECT NVL(SUM(total_amount), 0)
    INTO v_ltv
    FROM orders
    WHERE customer_id = p_customer_id
      AND order_status <> 'Cancelled';

    RETURN v_ltv;
END;
/

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- 1. Trigger: Auto-update PRODUCT.updated_at timestamp
CREATE OR REPLACE TRIGGER trg_product_updated_at
BEFORE UPDATE ON product
FOR EACH ROW
BEGIN
    :NEW.updated_at := CURRENT_TIMESTAMP;
END;
/

-- 2. Trigger: Auto-calculate discount_percent from original_price & price
CREATE OR REPLACE TRIGGER trg_product_discount_calc
BEFORE INSERT OR UPDATE OF price, original_price ON product
FOR EACH ROW
BEGIN
    IF :NEW.original_price IS NOT NULL AND :NEW.original_price > :NEW.price THEN
        :NEW.discount_percent := ROUND(((:NEW.original_price - :NEW.price) / :NEW.original_price) * 100, 2);
    ELSE
        :NEW.discount_percent := 0;
    END IF;
END;
/

-- 3. Trigger: Auto-recalculate PRODUCT rating & review_count on REVIEW changes
--    Uses COMPOUND TRIGGER to avoid mutating table error (ORA-04091)
CREATE OR REPLACE TRIGGER trg_review_rating_sync
FOR INSERT OR UPDATE OR DELETE ON review
COMPOUND TRIGGER
    TYPE t_prod_set IS TABLE OF BOOLEAN INDEX BY PLS_INTEGER;
    g_products t_prod_set;

    AFTER EACH ROW IS
    BEGIN
        IF INSERTING OR UPDATING THEN
            g_products(:NEW.product_id) := TRUE;
        END IF;
        IF DELETING OR UPDATING THEN
            g_products(:OLD.product_id) := TRUE;
        END IF;
    END AFTER EACH ROW;

    AFTER STATEMENT IS
        v_prod_id PLS_INTEGER;
        v_avg     NUMBER(3, 2);
        v_cnt     NUMBER(10);
    BEGIN
        v_prod_id := g_products.FIRST;
        WHILE v_prod_id IS NOT NULL LOOP
            SELECT NVL(ROUND(AVG(rating), 2), 0), COUNT(*)
            INTO v_avg, v_cnt
            FROM review
            WHERE product_id = v_prod_id;

            UPDATE product
            SET product_rating = v_avg,
                review_count   = v_cnt
            WHERE product_id = v_prod_id;

            v_prod_id := g_products.NEXT(v_prod_id);
        END LOOP;
    END AFTER STATEMENT;
END trg_review_rating_sync;
/

-- 4. Trigger: Audit every order creation and status change
CREATE OR REPLACE TRIGGER trg_order_status_audit
AFTER INSERT OR UPDATE OF order_status ON orders
FOR EACH ROW
BEGIN
    IF INSERTING THEN
        INSERT INTO order_audit_log (audit_id, order_id, old_status, new_status, remarks)
        VALUES (seq_audit_id.NEXTVAL, :NEW.order_id, NULL, :NEW.order_status, 'Order created: ' || :NEW.order_number);
    ELSIF :OLD.order_status <> :NEW.order_status THEN
        INSERT INTO order_audit_log (audit_id, order_id, old_status, new_status, remarks)
        VALUES (seq_audit_id.NEXTVAL, :NEW.order_id, :OLD.order_status, :NEW.order_status, 'Status transitioned via DML');
    END IF;
END;
/

-- 5. Trigger: Synchronize SHIPMENT status when an order is cancelled
CREATE OR REPLACE TRIGGER trg_order_cancel_shipment
AFTER UPDATE OF order_status ON orders
FOR EACH ROW
WHEN (NEW.order_status = 'Cancelled' AND OLD.order_status <> 'Cancelled')
BEGIN
    UPDATE shipment
    SET shipment_status = 'Cancelled',
        current_location = 'Order Cancelled'
    WHERE order_id = :NEW.order_id;
END;
/

-- 6. Trigger: Auto-create a shopping cart when a new customer registers
CREATE OR REPLACE TRIGGER trg_customer_create_cart
AFTER INSERT ON customer
FOR EACH ROW
BEGIN
    INSERT INTO cart (cart_id, customer_id)
    VALUES (seq_cart_id.NEXTVAL, :NEW.customer_id);
END;
/

-- ============================================================================
-- STORED PROCEDURES (Business Logic & TCL Transactions)
-- ============================================================================

-- 1. Cancel Order Procedure (Demonstrates SAVEPOINT, ROLLBACK, COMMIT & stock restoration)
CREATE OR REPLACE PROCEDURE sp_cancel_order (
    p_order_id   IN  NUMBER,
    p_reason     IN  VARCHAR2 DEFAULT 'Cancelled by user',
    p_result_msg OUT VARCHAR2
) IS
    v_status     orders.order_status%TYPE;
    v_payment_id payment.payment_id%TYPE;
    v_pay_status payment.payment_status%TYPE;
    v_amount     orders.total_amount%TYPE;
BEGIN
    SAVEPOINT sp_before_cancel;

    SELECT order_status, total_amount
    INTO v_status, v_amount
    FROM orders
    WHERE order_id = p_order_id
    FOR UPDATE;

    IF v_status IN ('Delivered', 'Cancelled') THEN
        p_result_msg := 'Order cannot be cancelled because its status is ' || v_status;
        ROLLBACK TO sp_before_cancel;
        RETURN;
    END IF;

    -- Restore stock for every item in the order
    FOR item IN (
        SELECT product_id, quantity FROM order_item WHERE order_id = p_order_id
    ) LOOP
        UPDATE product
        SET stock_quantity = stock_quantity + item.quantity
        WHERE product_id = item.product_id;
    END LOOP;

    -- Update order status (trigger updates shipment & audit log)
    UPDATE orders
    SET order_status = 'Cancelled',
        notes = SUBSTR(NVL(notes, '') || ' | Cancelled: ' || p_reason, 1, 300)
    WHERE order_id = p_order_id;

    -- Auto-initiate refund if payment was completed
    BEGIN
        SELECT payment_id, payment_status
        INTO v_payment_id, v_pay_status
        FROM payment
        WHERE order_id = p_order_id
        ORDER BY payment_id DESC
        FETCH FIRST 1 ROW ONLY;

        IF v_pay_status = 'Completed' THEN
            UPDATE payment SET payment_status = 'Refunded' WHERE payment_id = v_payment_id;
            INSERT INTO refund (refund_id, order_id, payment_id, refund_amount, refund_reason, refund_status)
            VALUES (seq_refund_id.NEXTVAL, p_order_id, v_payment_id, v_amount, p_reason, 'Approved');
        END IF;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            NULL;
    END;

    COMMIT;
    p_result_msg := 'SUCCESS: Order cancelled and stock restored.';
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        ROLLBACK TO sp_before_cancel;
        p_result_msg := 'ERROR: Order not found.';
    WHEN OTHERS THEN
        ROLLBACK TO sp_before_cancel;
        p_result_msg := 'ERROR: ' || SQLERRM;
END;
/

-- 2. Restock Product Procedure
CREATE OR REPLACE PROCEDURE sp_restock_product (
    p_product_id IN NUMBER,
    p_add_qty    IN NUMBER
) IS
BEGIN
    IF p_add_qty <= 0 THEN
        RAISE_APPLICATION_ERROR(-20001, 'Restock quantity must be positive.');
    END IF;

    UPDATE product
    SET stock_quantity = stock_quantity + p_add_qty
    WHERE product_id = p_product_id;

    IF SQL%ROWCOUNT = 0 THEN
        RAISE_APPLICATION_ERROR(-20002, 'Product ID not found.');
    END IF;

    COMMIT;
END;
/

-- 3. Update Shipment Status Procedure (syncs Order Status automatically)
CREATE OR REPLACE PROCEDURE sp_update_shipment_status (
    p_order_id         IN NUMBER,
    p_shipment_status  IN VARCHAR2,
    p_current_location IN VARCHAR2 DEFAULT NULL
) IS
BEGIN
    UPDATE shipment
    SET shipment_status  = p_shipment_status,
        current_location = NVL(p_current_location, current_location),
        shipping_date    = CASE WHEN p_shipment_status IN ('Shipped','Out for Delivery','Delivered') AND shipping_date IS NULL THEN SYSDATE ELSE shipping_date END,
        delivery_date    = CASE WHEN p_shipment_status = 'Delivered' THEN SYSDATE ELSE delivery_date END
    WHERE order_id = p_order_id;

    UPDATE orders
    SET order_status = CASE p_shipment_status
        WHEN 'Order Placed'     THEN 'Pending'
        WHEN 'Order Confirmed'  THEN 'Confirmed'
        WHEN 'Packed'           THEN 'Processing'
        WHEN 'Shipped'          THEN 'Shipped'
        WHEN 'Out for Delivery' THEN 'Shipped'
        WHEN 'Delivered'        THEN 'Delivered'
        WHEN 'Cancelled'        THEN 'Cancelled'
        ELSE order_status
    END
    WHERE order_id = p_order_id;

    IF p_shipment_status = 'Delivered' THEN
        UPDATE payment
        SET payment_status = 'Completed'
        WHERE order_id = p_order_id AND payment_method = 'Cash on Delivery' AND payment_status = 'Pending';
    END IF;

    COMMIT;
END;
/

PROMPT === Script 02 (Views, Functions, Triggers, Stored Procedures) completed successfully ===
EXIT;
