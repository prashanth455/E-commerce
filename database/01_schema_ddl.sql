-- ============================================================================
-- E-Commerce Platform – Database Management System (NexaMart)
-- Script 01: Relational Schema DDL (1NF, 2NF, 3NF Normalized)
-- Database: Oracle SQL (21c / 23ai / 26ai Free - PDB: FREEPDB1)
-- Schema:   ECOM_DBMS
--
-- Core Required Tables (12):
--   1. CUSTOMER       2. SELLER       3. CATEGORY     4. PRODUCT
--   5. ORDERS         6. ORDER_ITEM   7. PAYMENT      8. REVIEW
--   9. CART          10. CART_ITEM   11. SHIPMENT    12. REFUND
-- Supporting Normalized Tables (4):
--  13. ADMIN_USER    14. CUSTOMER_ADDRESS
--  15. WISHLIST      16. ORDER_AUDIT_LOG
-- ============================================================================

-- Safe cleanup in reverse dependency order (for clean re-runs)
BEGIN
    FOR t IN (
        SELECT table_name FROM user_tables
        WHERE table_name IN (
            'ORDER_AUDIT_LOG','WISHLIST','REFUND','SHIPMENT','REVIEW',
            'PAYMENT','ORDER_ITEM','ORDERS','CART_ITEM','CART',
            'PRODUCT','CUSTOMER_ADDRESS','CATEGORY','SELLER',
            'CUSTOMER','ADMIN_USER'
        )
    ) LOOP
        EXECUTE IMMEDIATE 'DROP TABLE ' || t.table_name || ' CASCADE CONSTRAINTS PURGE';
    END LOOP;

    FOR s IN (
        SELECT sequence_name FROM user_sequences
        WHERE sequence_name LIKE 'SEQ_%'
    ) LOOP
        EXECUTE IMMEDIATE 'DROP SEQUENCE ' || s.sequence_name;
    END LOOP;
END;
/

-- ============================================================================
-- SEQUENCES (Auto-increment IDs for Oracle SQL)
-- ============================================================================
CREATE SEQUENCE seq_admin_id      START WITH 1001 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE seq_customer_id   START WITH 1001 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE seq_address_id    START WITH 2001 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE seq_seller_id     START WITH 3001 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE seq_category_id   START WITH 4001 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE seq_product_id    START WITH 5001 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE seq_cart_id       START WITH 6001 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE seq_cart_item_id  START WITH 6501 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE seq_order_id      START WITH 7001 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE seq_order_item_id START WITH 7501 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE seq_payment_id    START WITH 8001 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE seq_shipment_id   START WITH 8501 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE seq_review_id     START WITH 9001 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE seq_refund_id     START WITH 9501 INCREMENT BY 1 NOCACHE;
CREATE SEQUENCE seq_audit_id      START WITH 1    INCREMENT BY 1 NOCACHE;

-- ============================================================================
-- 1. ADMIN_USER (Separate administrator accounts)
-- ============================================================================
CREATE TABLE admin_user (
    admin_id       NUMBER(10)     PRIMARY KEY,
    full_name      VARCHAR2(120)  NOT NULL,
    email          VARCHAR2(150)  NOT NULL UNIQUE,
    password_hash  VARCHAR2(255)  NOT NULL,
    role_title     VARCHAR2(60)   DEFAULT 'Super Admin' NOT NULL,
    is_active      NUMBER(1)      DEFAULT 1 NOT NULL CHECK (is_active IN (0, 1)),
    created_at     TIMESTAMP      DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- ============================================================================
-- 2. CUSTOMER
-- ============================================================================
CREATE TABLE customer (
    customer_id        NUMBER(10)     PRIMARY KEY,
    customer_name      VARCHAR2(120)  NOT NULL,
    email              VARCHAR2(150)  NOT NULL UNIQUE,
    password_hash      VARCHAR2(255)  NOT NULL,
    phone_number       VARCHAR2(20)   NOT NULL,
    address            VARCHAR2(350)  NOT NULL,
    date_of_birth      DATE,
    registration_date  DATE           DEFAULT SYSDATE NOT NULL,
    is_active          NUMBER(1)      DEFAULT 1 NOT NULL CHECK (is_active IN (0, 1)),
    CONSTRAINT chk_customer_email CHECK (email LIKE '%_@__%.__%'),
    CONSTRAINT chk_customer_phone CHECK (REGEXP_LIKE(phone_number, '^[0-9+\-\s()]{7,20}$'))
);

-- ============================================================================
-- 3. CUSTOMER_ADDRESS (3NF multi-address support for deliveries)
-- ============================================================================
CREATE TABLE customer_address (
    address_id      NUMBER(10)     PRIMARY KEY,
    customer_id     NUMBER(10)     NOT NULL,
    label           VARCHAR2(40)   DEFAULT 'Home' NOT NULL,
    recipient_name  VARCHAR2(120)  NOT NULL,
    phone_number    VARCHAR2(20)   NOT NULL,
    street_address  VARCHAR2(250)  NOT NULL,
    city            VARCHAR2(80)   NOT NULL,
    state           VARCHAR2(80)   NOT NULL,
    postal_code     VARCHAR2(20)   NOT NULL,
    is_default      NUMBER(1)      DEFAULT 0 NOT NULL CHECK (is_default IN (0, 1)),
    CONSTRAINT fk_addr_customer FOREIGN KEY (customer_id)
        REFERENCES customer(customer_id) ON DELETE CASCADE
);

-- ============================================================================
-- 4. SELLER
-- ============================================================================
CREATE TABLE seller (
    seller_id          NUMBER(10)     PRIMARY KEY,
    seller_name        VARCHAR2(120)  NOT NULL,
    store_name         VARCHAR2(150)  NOT NULL UNIQUE,
    email              VARCHAR2(150)  NOT NULL UNIQUE,
    password_hash      VARCHAR2(255)  NOT NULL,
    phone_number       VARCHAR2(20)   NOT NULL,
    business_address   VARCHAR2(350)  NOT NULL,
    gst_number         VARCHAR2(30),
    is_verified        NUMBER(1)      DEFAULT 1 NOT NULL CHECK (is_verified IN (0, 1)),
    registration_date  DATE           DEFAULT SYSDATE NOT NULL,
    CONSTRAINT chk_seller_email CHECK (email LIKE '%_@__%.__%')
);

-- ============================================================================
-- 5. CATEGORY
-- ============================================================================
CREATE TABLE category (
    category_id    NUMBER(10)     PRIMARY KEY,
    category_name  VARCHAR2(80)   NOT NULL UNIQUE,
    slug           VARCHAR2(80)   NOT NULL UNIQUE,
    description    VARCHAR2(300),
    icon_name      VARCHAR2(40)   DEFAULT 'Tag',
    created_at     TIMESTAMP      DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- ============================================================================
-- 6. PRODUCT
-- ============================================================================
CREATE TABLE product (
    product_id        NUMBER(10)      PRIMARY KEY,
    product_name      VARCHAR2(200)   NOT NULL,
    description       VARCHAR2(2000)  NOT NULL,
    brand             VARCHAR2(80)    DEFAULT 'NexaMart',
    price             NUMBER(12, 2)   NOT NULL CHECK (price > 0),
    original_price    NUMBER(12, 2),
    discount_percent  NUMBER(5, 2)    DEFAULT 0 NOT NULL CHECK (discount_percent BETWEEN 0 AND 90),
    stock_quantity    NUMBER(10)      DEFAULT 0 NOT NULL CHECK (stock_quantity >= 0),
    category_id       NUMBER(10)      NOT NULL,
    seller_id         NUMBER(10)      NOT NULL,
    product_image     VARCHAR2(500)   NOT NULL,
    product_rating    NUMBER(3, 2)    DEFAULT 0 NOT NULL CHECK (product_rating BETWEEN 0 AND 5),
    review_count      NUMBER(10)      DEFAULT 0 NOT NULL CHECK (review_count >= 0),
    is_featured       NUMBER(1)       DEFAULT 0 NOT NULL CHECK (is_featured IN (0, 1)),
    is_active         NUMBER(1)       DEFAULT 1 NOT NULL CHECK (is_active IN (0, 1)),
    created_at        TIMESTAMP       DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at        TIMESTAMP       DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_product_orig_price CHECK (original_price IS NULL OR original_price >= price),
    CONSTRAINT fk_product_category FOREIGN KEY (category_id)
        REFERENCES category(category_id),
    CONSTRAINT fk_product_seller FOREIGN KEY (seller_id)
        REFERENCES seller(seller_id)
);

-- ============================================================================
-- 7. WISHLIST (Many-to-Many Junction Table: Customer <-> Product)
-- ============================================================================
CREATE TABLE wishlist (
    customer_id  NUMBER(10)  NOT NULL,
    product_id   NUMBER(10)  NOT NULL,
    added_at     TIMESTAMP   DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT pk_wishlist PRIMARY KEY (customer_id, product_id),
    CONSTRAINT fk_wishlist_customer FOREIGN KEY (customer_id)
        REFERENCES customer(customer_id) ON DELETE CASCADE,
    CONSTRAINT fk_wishlist_product FOREIGN KEY (product_id)
        REFERENCES product(product_id) ON DELETE CASCADE
);

-- ============================================================================
-- 8. CART (1:1 Active Cart per Customer)
-- ============================================================================
CREATE TABLE cart (
    cart_id      NUMBER(10)  PRIMARY KEY,
    customer_id  NUMBER(10)  NOT NULL UNIQUE,
    created_at   TIMESTAMP   DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at   TIMESTAMP   DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT fk_cart_customer FOREIGN KEY (customer_id)
        REFERENCES customer(customer_id) ON DELETE CASCADE
);

-- ============================================================================
-- 9. CART_ITEM (Many-to-Many Junction Table: Cart <-> Product)
-- ============================================================================
CREATE TABLE cart_item (
    cart_item_id  NUMBER(10)  PRIMARY KEY,
    cart_id       NUMBER(10)  NOT NULL,
    product_id    NUMBER(10)  NOT NULL,
    quantity      NUMBER(6)   NOT NULL CHECK (quantity > 0),
    added_at      TIMESTAMP   DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT uk_cart_product UNIQUE (cart_id, product_id),
    CONSTRAINT fk_cartitem_cart FOREIGN KEY (cart_id)
        REFERENCES cart(cart_id) ON DELETE CASCADE,
    CONSTRAINT fk_cartitem_product FOREIGN KEY (product_id)
        REFERENCES product(product_id) ON DELETE CASCADE
);

-- ============================================================================
-- 10. ORDERS
-- ============================================================================
CREATE TABLE orders (
    order_id          NUMBER(10)     PRIMARY KEY,
    order_number      VARCHAR2(32)   NOT NULL UNIQUE,
    customer_id       NUMBER(10)     NOT NULL,
    order_date        TIMESTAMP      DEFAULT CURRENT_TIMESTAMP NOT NULL,
    subtotal_amount   NUMBER(12, 2)  NOT NULL CHECK (subtotal_amount >= 0),
    shipping_fee      NUMBER(10, 2)  DEFAULT 0 NOT NULL CHECK (shipping_fee >= 0),
    tax_amount        NUMBER(10, 2)  DEFAULT 0 NOT NULL CHECK (tax_amount >= 0),
    total_amount      NUMBER(12, 2)  NOT NULL CHECK (total_amount >= 0),
    order_status      VARCHAR2(25)   DEFAULT 'Pending' NOT NULL
        CHECK (order_status IN ('Pending','Confirmed','Processing','Shipped','Delivered','Cancelled')),
    shipping_address  VARCHAR2(400)  NOT NULL,
    notes             VARCHAR2(300),
    CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id)
        REFERENCES customer(customer_id)
);

-- ============================================================================
-- 11. ORDER_ITEM (Many-to-Many Junction Table: Orders <-> Product)
-- ============================================================================
CREATE TABLE order_item (
    order_item_id  NUMBER(10)     PRIMARY KEY,
    order_id       NUMBER(10)     NOT NULL,
    product_id     NUMBER(10)     NOT NULL,
    seller_id      NUMBER(10)     NOT NULL,
    quantity       NUMBER(6)      NOT NULL CHECK (quantity > 0),
    unit_price     NUMBER(12, 2)  NOT NULL CHECK (unit_price > 0),
    line_total     NUMBER(12, 2)  GENERATED ALWAYS AS (quantity * unit_price) VIRTUAL,
    CONSTRAINT fk_orderitem_order FOREIGN KEY (order_id)
        REFERENCES orders(order_id) ON DELETE CASCADE,
    CONSTRAINT fk_orderitem_product FOREIGN KEY (product_id)
        REFERENCES product(product_id),
    CONSTRAINT fk_orderitem_seller FOREIGN KEY (seller_id)
        REFERENCES seller(seller_id)
);

-- ============================================================================
-- 12. PAYMENT
-- ============================================================================
CREATE TABLE payment (
    payment_id       NUMBER(10)     PRIMARY KEY,
    order_id         NUMBER(10)     NOT NULL,
    transaction_ref  VARCHAR2(60)   NOT NULL UNIQUE,
    payment_method   VARCHAR2(30)   NOT NULL
        CHECK (payment_method IN ('UPI','Credit Card','Debit Card','Cash on Delivery')),
    payment_amount   NUMBER(12, 2)  NOT NULL CHECK (payment_amount >= 0),
    payment_date     TIMESTAMP      DEFAULT CURRENT_TIMESTAMP NOT NULL,
    payment_status   VARCHAR2(25)   DEFAULT 'Pending' NOT NULL
        CHECK (payment_status IN ('Pending','Completed','Failed','Refunded')),
    payment_meta     VARCHAR2(200),
    CONSTRAINT fk_payment_order FOREIGN KEY (order_id)
        REFERENCES orders(order_id)
);

-- ============================================================================
-- 13. SHIPMENT
-- ============================================================================
CREATE TABLE shipment (
    shipment_id      NUMBER(10)     PRIMARY KEY,
    order_id         NUMBER(10)     NOT NULL UNIQUE,
    tracking_number  VARCHAR2(40)   NOT NULL UNIQUE,
    carrier_name     VARCHAR2(80)   DEFAULT 'NexaExpress Logistics' NOT NULL,
    shipping_date    DATE,
    estimated_date   DATE,
    delivery_date    DATE,
    shipment_status  VARCHAR2(30)   DEFAULT 'Order Placed' NOT NULL
        CHECK (shipment_status IN (
            'Order Placed','Order Confirmed','Packed',
            'Shipped','Out for Delivery','Delivered','Cancelled'
        )),
    current_location VARCHAR2(150)  DEFAULT 'Central Fulfillment Hub',
    CONSTRAINT fk_shipment_order FOREIGN KEY (order_id)
        REFERENCES orders(order_id) ON DELETE CASCADE
);

-- ============================================================================
-- 14. REVIEW
-- ============================================================================
CREATE TABLE review (
    review_id        NUMBER(10)      PRIMARY KEY,
    customer_id      NUMBER(10)      NOT NULL,
    product_id       NUMBER(10)      NOT NULL,
    rating           NUMBER(1)       NOT NULL CHECK (rating BETWEEN 1 AND 5),
    review_title     VARCHAR2(120),
    review_comments  VARCHAR2(1000)  NOT NULL,
    review_date      DATE            DEFAULT SYSDATE NOT NULL,
    CONSTRAINT uk_review_cust_prod UNIQUE (customer_id, product_id),
    CONSTRAINT fk_review_customer FOREIGN KEY (customer_id)
        REFERENCES customer(customer_id) ON DELETE CASCADE,
    CONSTRAINT fk_review_product FOREIGN KEY (product_id)
        REFERENCES product(product_id) ON DELETE CASCADE
);

-- ============================================================================
-- 15. REFUND
-- ============================================================================
CREATE TABLE refund (
    refund_id      NUMBER(10)     PRIMARY KEY,
    order_id       NUMBER(10)     NOT NULL,
    payment_id     NUMBER(10),
    refund_amount  NUMBER(12, 2)  NOT NULL CHECK (refund_amount > 0),
    refund_reason  VARCHAR2(400)  NOT NULL,
    refund_status  VARCHAR2(25)   DEFAULT 'Requested' NOT NULL
        CHECK (refund_status IN ('Requested','Approved','Processed','Rejected')),
    requested_at   TIMESTAMP      DEFAULT CURRENT_TIMESTAMP NOT NULL,
    processed_at   TIMESTAMP,
    CONSTRAINT fk_refund_order FOREIGN KEY (order_id)
        REFERENCES orders(order_id),
    CONSTRAINT fk_refund_payment FOREIGN KEY (payment_id)
        REFERENCES payment(payment_id)
);

-- ============================================================================
-- 16. ORDER_AUDIT_LOG (Populated automatically by Triggers)
-- ============================================================================
CREATE TABLE order_audit_log (
    audit_id    NUMBER(10)     PRIMARY KEY,
    order_id    NUMBER(10)     NOT NULL,
    old_status  VARCHAR2(30),
    new_status  VARCHAR2(30)   NOT NULL,
    changed_at  TIMESTAMP      DEFAULT CURRENT_TIMESTAMP NOT NULL,
    remarks     VARCHAR2(300)
);

-- ============================================================================
-- INDEXES (Query Optimization on frequently searched/filtered/joined columns)
-- ============================================================================
CREATE INDEX idx_product_category   ON product(category_id);
CREATE INDEX idx_product_seller     ON product(seller_id);
CREATE INDEX idx_product_price      ON product(price);
CREATE INDEX idx_product_name_lower ON product(LOWER(product_name));
CREATE INDEX idx_orders_customer    ON orders(customer_id);
CREATE INDEX idx_orders_status      ON orders(order_status);
CREATE INDEX idx_orders_date        ON orders(order_date);
CREATE INDEX idx_order_item_order   ON order_item(order_id);
CREATE INDEX idx_order_item_product ON order_item(product_id);
CREATE INDEX idx_order_item_seller  ON order_item(seller_id);
CREATE INDEX idx_payment_order      ON payment(order_id);
CREATE INDEX idx_payment_status     ON payment(payment_status);
CREATE INDEX idx_shipment_status    ON shipment(shipment_status);
CREATE INDEX idx_review_product     ON review(product_id);
CREATE INDEX idx_refund_order       ON refund(order_id);
CREATE INDEX idx_addr_customer      ON customer_address(customer_id);

PROMPT === Script 01 (Schema DDL + Sequences + Indexes) completed successfully ===
EXIT;
