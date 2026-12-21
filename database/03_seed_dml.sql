-- ============================================================================
-- E-Commerce Platform – Database Management System (NexaMart)
-- Script 03: Realistic Sample Data (DML)
-- Password hashes are real bcryptjs (cost 10) hashes:
--   Admin demo accounts   : Admin@123
--   Seller demo accounts  : Seller@123
--   Customer demo accounts: Customer@123
-- ============================================================================

SET DEFINE OFF;

-- ============================================================================
-- 1. ADMIN USERS (2)
-- ============================================================================
INSERT INTO admin_user (admin_id, full_name, email, password_hash, role_title)
VALUES (seq_admin_id.NEXTVAL, 'Vikram Malhotra', 'admin@nexamart.com',
        '$2a$10$1fp3HL18.5L8MHGOg.cjx.FiIhsGVOAe.Bi02qnCpkcfdxsm61ZHa', 'Super Admin');

INSERT INTO admin_user (admin_id, full_name, email, password_hash, role_title)
VALUES (seq_admin_id.NEXTVAL, 'Meera Krishnan', 'ops.admin@nexamart.com',
        '$2a$10$1fp3HL18.5L8MHGOg.cjx.FiIhsGVOAe.Bi02qnCpkcfdxsm61ZHa', 'Operations Manager');

-- ============================================================================
-- 2. CUSTOMERS (12) — Note: trigger trg_customer_create_cart creates a Cart for each
-- ============================================================================
INSERT INTO customer (customer_id, customer_name, email, password_hash, phone_number, address, date_of_birth, registration_date)
VALUES (1001, 'Aarav Sharma', 'aarav.sharma@example.com', '$2a$10$FH403pSq3/p2xH1BI4t4uO1WLKzSGMqe0VqLdDKFI.SQElBD6V6vW', '9876543210', '42 MG Road, Indiranagar, Bengaluru, KA 560038', DATE '1997-04-12', ADD_MONTHS(SYSDATE, -6));
INSERT INTO customer (customer_id, customer_name, email, password_hash, phone_number, address, date_of_birth, registration_date)
VALUES (1002, 'Priya Nair', 'priya.nair@example.com', '$2a$10$FH403pSq3/p2xH1BI4t4uO1WLKzSGMqe0VqLdDKFI.SQElBD6V6vW', '9845012345', '18 Marine Drive, Ernakulam, Kochi, KL 682031', DATE '1999-08-23', ADD_MONTHS(SYSDATE, -5));
INSERT INTO customer (customer_id, customer_name, email, password_hash, phone_number, address, date_of_birth, registration_date)
VALUES (1003, 'Rohan Deshmukh', 'rohan.d@example.com', '$2a$10$FH403pSq3/p2xH1BI4t4uO1WLKzSGMqe0VqLdDKFI.SQElBD6V6vW', '9822098765', '7 FC Road, Shivajinagar, Pune, MH 411004', DATE '1995-11-05', ADD_MONTHS(SYSDATE, -5));
INSERT INTO customer (customer_id, customer_name, email, password_hash, phone_number, address, date_of_birth, registration_date)
VALUES (1004, 'Ananya Iyer', 'ananya.iyer@example.com', '$2a$10$FH403pSq3/p2xH1BI4t4uO1WLKzSGMqe0VqLdDKFI.SQElBD6V6vW', '9840112233', '25 Besant Nagar, Adyar, Chennai, TN 600090', DATE '2000-01-19', ADD_MONTHS(SYSDATE, -4));
INSERT INTO customer (customer_id, customer_name, email, password_hash, phone_number, address, date_of_birth, registration_date)
VALUES (1005, 'Kabir Verma', 'kabir.verma@example.com', '$2a$10$FH403pSq3/p2xH1BI4t4uO1WLKzSGMqe0VqLdDKFI.SQElBD6V6vW', '9811223344', '104 Hauz Khas Enclave, New Delhi, DL 110016', DATE '1994-06-30', ADD_MONTHS(SYSDATE, -4));
INSERT INTO customer (customer_id, customer_name, email, password_hash, phone_number, address, date_of_birth, registration_date)
VALUES (1006, 'Sneha Kulkarni', 'sneha.k@example.com', '$2a$10$FH403pSq3/p2xH1BI4t4uO1WLKzSGMqe0VqLdDKFI.SQElBD6V6vW', '9765432198', '12 Bandra West, Mumbai, MH 400050', DATE '1998-03-14', ADD_MONTHS(SYSDATE, -3));
INSERT INTO customer (customer_id, customer_name, email, password_hash, phone_number, address, date_of_birth, registration_date)
VALUES (1007, 'Arjun Reddy', 'arjun.reddy@example.com', '$2a$10$FH403pSq3/p2xH1BI4t4uO1WLKzSGMqe0VqLdDKFI.SQElBD6V6vW', '9848054321', '88 Jubilee Hills, Hyderabad, TS 500033', DATE '1996-09-09', ADD_MONTHS(SYSDATE, -3));
INSERT INTO customer (customer_id, customer_name, email, password_hash, phone_number, address, date_of_birth, registration_date)
VALUES (1008, 'Diya Chatterjee', 'diya.c@example.com', '$2a$10$FH403pSq3/p2xH1BI4t4uO1WLKzSGMqe0VqLdDKFI.SQElBD6V6vW', '9830011229', '54 Park Street, Kolkata, WB 700016', DATE '2001-05-27', ADD_MONTHS(SYSDATE, -2));
INSERT INTO customer (customer_id, customer_name, email, password_hash, phone_number, address, date_of_birth, registration_date)
VALUES (1009, 'Siddharth Menon', 'siddharth.m@example.com', '$2a$10$FH403pSq3/p2xH1BI4t4uO1WLKzSGMqe0VqLdDKFI.SQElBD6V6vW', '9745123456', '15 Race Course Road, Coimbatore, TN 641018', DATE '1993-12-01', ADD_MONTHS(SYSDATE, -2));
INSERT INTO customer (customer_id, customer_name, email, password_hash, phone_number, address, date_of_birth, registration_date)
VALUES (1010, 'Neha Gupta', 'neha.gupta@example.com', '$2a$10$FH403pSq3/p2xH1BI4t4uO1WLKzSGMqe0VqLdDKFI.SQElBD6V6vW', '9910099887', '302 Sector 62, Noida, UP 201309', DATE '1998-07-17', ADD_MONTHS(SYSDATE, -1));
INSERT INTO customer (customer_id, customer_name, email, password_hash, phone_number, address, date_of_birth, registration_date)
VALUES (1011, 'Karan Patel', 'karan.patel@example.com', '$2a$10$FH403pSq3/p2xH1BI4t4uO1WLKzSGMqe0VqLdDKFI.SQElBD6V6vW', '9898012345', '9 SG Highway, Ahmedabad, GJ 380054', DATE '1995-02-22', SYSDATE - 20);
INSERT INTO customer (customer_id, customer_name, email, password_hash, phone_number, address, date_of_birth, registration_date)
VALUES (1012, 'Ishita Joshi', 'ishita.joshi@example.com', '$2a$10$FH403pSq3/p2xH1BI4t4uO1WLKzSGMqe0VqLdDKFI.SQElBD6V6vW', '9829011223', '22 Malviya Nagar, Jaipur, RJ 302017', DATE '2000-10-08', SYSDATE - 10);

-- Advance sequence past explicit IDs
ALTER SEQUENCE seq_customer_id INCREMENT BY 12;
SELECT seq_customer_id.NEXTVAL FROM dual;
ALTER SEQUENCE seq_customer_id INCREMENT BY 1;

-- ============================================================================
-- 3. CUSTOMER ADDRESSES (12)
-- ============================================================================
INSERT INTO customer_address (address_id, customer_id, label, recipient_name, phone_number, street_address, city, state, postal_code, is_default)
VALUES (seq_address_id.NEXTVAL, 1001, 'Home', 'Aarav Sharma', '9876543210', '42 MG Road, Indiranagar', 'Bengaluru', 'Karnataka', '560038', 1);
INSERT INTO customer_address (address_id, customer_id, label, recipient_name, phone_number, street_address, city, state, postal_code, is_default)
VALUES (seq_address_id.NEXTVAL, 1001, 'Work', 'Aarav Sharma', '9876543210', 'Tower B, Outer Ring Road, Bellandur', 'Bengaluru', 'Karnataka', '560103', 0);
INSERT INTO customer_address (address_id, customer_id, label, recipient_name, phone_number, street_address, city, state, postal_code, is_default)
VALUES (seq_address_id.NEXTVAL, 1002, 'Home', 'Priya Nair', '9845012345', '18 Marine Drive, Ernakulam', 'Kochi', 'Kerala', '682031', 1);
INSERT INTO customer_address (address_id, customer_id, label, recipient_name, phone_number, street_address, city, state, postal_code, is_default)
VALUES (seq_address_id.NEXTVAL, 1003, 'Home', 'Rohan Deshmukh', '9822098765', '7 FC Road, Shivajinagar', 'Pune', 'Maharashtra', '411004', 1);
INSERT INTO customer_address (address_id, customer_id, label, recipient_name, phone_number, street_address, city, state, postal_code, is_default)
VALUES (seq_address_id.NEXTVAL, 1004, 'Home', 'Ananya Iyer', '9840112233', '25 Besant Nagar, Adyar', 'Chennai', 'Tamil Nadu', '600090', 1);
INSERT INTO customer_address (address_id, customer_id, label, recipient_name, phone_number, street_address, city, state, postal_code, is_default)
VALUES (seq_address_id.NEXTVAL, 1005, 'Home', 'Kabir Verma', '9811223344', '104 Hauz Khas Enclave', 'New Delhi', 'Delhi', '110016', 1);
INSERT INTO customer_address (address_id, customer_id, label, recipient_name, phone_number, street_address, city, state, postal_code, is_default)
VALUES (seq_address_id.NEXTVAL, 1006, 'Home', 'Sneha Kulkarni', '9765432198', '12 Bandra West', 'Mumbai', 'Maharashtra', '400050', 1);
INSERT INTO customer_address (address_id, customer_id, label, recipient_name, phone_number, street_address, city, state, postal_code, is_default)
VALUES (seq_address_id.NEXTVAL, 1007, 'Home', 'Arjun Reddy', '9848054321', '88 Jubilee Hills', 'Hyderabad', 'Telangana', '500033', 1);
INSERT INTO customer_address (address_id, customer_id, label, recipient_name, phone_number, street_address, city, state, postal_code, is_default)
VALUES (seq_address_id.NEXTVAL, 1008, 'Home', 'Diya Chatterjee', '9830011229', '54 Park Street', 'Kolkata', 'West Bengal', '700016', 1);
INSERT INTO customer_address (address_id, customer_id, label, recipient_name, phone_number, street_address, city, state, postal_code, is_default)
VALUES (seq_address_id.NEXTVAL, 1009, 'Home', 'Siddharth Menon', '9745123456', '15 Race Course Road', 'Coimbatore', 'Tamil Nadu', '641018', 1);
INSERT INTO customer_address (address_id, customer_id, label, recipient_name, phone_number, street_address, city, state, postal_code, is_default)
VALUES (seq_address_id.NEXTVAL, 1010, 'Home', 'Neha Gupta', '9910099887', '302 Sector 62', 'Noida', 'Uttar Pradesh', '201309', 1);
INSERT INTO customer_address (address_id, customer_id, label, recipient_name, phone_number, street_address, city, state, postal_code, is_default)
VALUES (seq_address_id.NEXTVAL, 1011, 'Home', 'Karan Patel', '9898012345', '9 SG Highway', 'Ahmedabad', 'Gujarat', '380054', 1);

-- ============================================================================
-- 4. SELLERS (6)
-- ============================================================================
INSERT INTO seller (seller_id, seller_name, store_name, email, password_hash, phone_number, business_address, gst_number)
VALUES (3001, 'Rajesh Kapoor', 'TechZone Electronics', 'techzone@nexamart.com', '$2a$10$KUNRnpLxNnVeXqzu3Odt2e6C..HRBVgEr0I3pRraGiYY6eXk1uEEe', '9810011111', 'SP Road, Bengaluru, KA', '29AABCT1234F1Z5');
INSERT INTO seller (seller_id, seller_name, store_name, email, password_hash, phone_number, business_address, gst_number)
VALUES (3002, 'Kavita Singh', 'UrbanThread Apparel', 'urbanthread@nexamart.com', '$2a$10$KUNRnpLxNnVeXqzu3Odt2e6C..HRBVgEr0I3pRraGiYY6eXk1uEEe', '9820022222', 'Lower Parel, Mumbai, MH', '27AABCU5678G1Z2');
INSERT INTO seller (seller_id, seller_name, store_name, email, password_hash, phone_number, business_address, gst_number)
VALUES (3003, 'Manoj Agarwal', 'HomeNest Appliances', 'homenest@nexamart.com', '$2a$10$KUNRnpLxNnVeXqzu3Odt2e6C..HRBVgEr0I3pRraGiYY6eXk1uEEe', '9830033333', 'Okhla Phase II, New Delhi, DL', '07AABCH9012H1Z8');
INSERT INTO seller (seller_id, seller_name, store_name, email, password_hash, phone_number, business_address, gst_number)
VALUES (3004, 'Sunita Rao', 'PageTurner Books', 'pageturner@nexamart.com', '$2a$10$KUNRnpLxNnVeXqzu3Odt2e6C..HRBVgEr0I3pRraGiYY6eXk1uEEe', '9840044444', 'T Nagar, Chennai, TN', '33AABCP3456J1Z1');
INSERT INTO seller (seller_id, seller_name, store_name, email, password_hash, phone_number, business_address, gst_number)
VALUES (3005, 'Pooja Mehta', 'GlowCraft Beauty', 'glowcraft@nexamart.com', '$2a$10$KUNRnpLxNnVeXqzu3Odt2e6C..HRBVgEr0I3pRraGiYY6eXk1uEEe', '9850055555', 'Viman Nagar, Pune, MH', '27AABCG7890K1Z4');
INSERT INTO seller (seller_id, seller_name, store_name, email, password_hash, phone_number, business_address, gst_number)
VALUES (3006, 'Deepak Gill', 'ProPeak Sports', 'propeak@nexamart.com', '$2a$10$KUNRnpLxNnVeXqzu3Odt2e6C..HRBVgEr0I3pRraGiYY6eXk1uEEe', '9860066666', 'Model Town, Ludhiana, PB', '03AABCP1122L1Z9');

ALTER SEQUENCE seq_seller_id INCREMENT BY 6;
SELECT seq_seller_id.NEXTVAL FROM dual;
ALTER SEQUENCE seq_seller_id INCREMENT BY 1;

-- ============================================================================
-- 5. CATEGORIES (6)
-- ============================================================================
INSERT INTO category (category_id, category_name, slug, description, icon_name)
VALUES (4001, 'Electronics', 'electronics', 'Smartphones, laptops, audio gear, wearables and smart gadgets.', 'Cpu');
INSERT INTO category (category_id, category_name, slug, description, icon_name)
VALUES (4002, 'Fashion', 'fashion', 'Trendy apparel, footwear, jackets, bags and accessories.', 'Shirt');
INSERT INTO category (category_id, category_name, slug, description, icon_name)
VALUES (4003, 'Home Appliances', 'home-appliances', 'Kitchen essentials, air purifiers, vacuums and smart home devices.', 'Home');
INSERT INTO category (category_id, category_name, slug, description, icon_name)
VALUES (4004, 'Books', 'books', 'Computer science classics, fiction bestsellers and business guides.', 'BookOpen');
INSERT INTO category (category_id, category_name, slug, description, icon_name)
VALUES (4005, 'Beauty Products', 'beauty-products', 'Skincare serums, fragrances, haircare and personal grooming.', 'Sparkles');
INSERT INTO category (category_id, category_name, slug, description, icon_name)
VALUES (4006, 'Sports', 'sports', 'Fitness gear, running shoes, yoga essentials and outdoor sports equipment.', 'Dumbbell');

ALTER SEQUENCE seq_category_id INCREMENT BY 6;
SELECT seq_category_id.NEXTVAL FROM dual;
ALTER SEQUENCE seq_category_id INCREMENT BY 1;

-- ============================================================================
-- 6. PRODUCTS (24 — 4 per category; discount_percent auto-computed by trigger!)
-- ============================================================================
-- Electronics (4001, Seller 3001)
INSERT INTO product (product_id, product_name, description, brand, price, original_price, stock_quantity, category_id, seller_id, product_image, is_featured)
VALUES (5001, 'ApexBook Pro 14 Laptop', '14-inch 2.8K OLED ultrabook with 16GB RAM, 512GB NVMe SSD, aluminum chassis, and 14-hour battery life built for developers and creators.', 'ApexTech', 64999, 79999, 18, 4001, 3001, 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80', 1);
INSERT INTO product (product_id, product_name, description, brand, price, original_price, stock_quantity, category_id, seller_id, product_image, is_featured)
VALUES (5002, 'SoundPulse ANC Wireless Headphones', 'Over-ear hybrid active noise-cancelling headphones with 40mm neodymium drivers, 45-hour playtime, spatial audio, and multipoint Bluetooth 5.4.', 'SoundPulse', 8999, 12999, 42, 4001, 3001, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80', 1);
INSERT INTO product (product_id, product_name, description, brand, price, original_price, stock_quantity, category_id, seller_id, product_image, is_featured)
VALUES (5003, 'ChronoFit Ultra Smartwatch', 'AMOLED GPS smartwatch with SpO2 tracking, 100+ workout modes, Bluetooth calling, 5ATM water resistance, and 10-day battery life.', 'ChronoFit', 5499, 7999, 30, 4001, 3001, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80', 1);
INSERT INTO product (product_id, product_name, description, brand, price, original_price, stock_quantity, category_id, seller_id, product_image, is_featured)
VALUES (5004, 'VisionX Mirrorless Camera 24MP', 'Compact 24.2MP APS-C mirrorless camera with 4K 60fps video, fast eye-autofocus, articulating LCD screen, and 18-55mm kit lens.', 'VisionX', 52990, 62990, 7, 4001, 3001, 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80', 0);

-- Fashion (4002, Seller 3002)
INSERT INTO product (product_id, product_name, description, brand, price, original_price, stock_quantity, category_id, seller_id, product_image, is_featured)
VALUES (5005, 'Urban Classic Denim Jacket', 'Structured mid-wash cotton denim jacket with brushed brass buttons, dual chest pockets, and relaxed everyday tailoring.', 'UrbanThread', 2499, 3999, 35, 4002, 3002, 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80', 1);
INSERT INTO product (product_id, product_name, description, brand, price, original_price, stock_quantity, category_id, seller_id, product_image, is_featured)
VALUES (5006, 'CloudStride Leather Sneakers', 'Minimalist full-grain leather sneakers engineered with cushioned EVA midsoles and breathable mesh lining for all-day city comfort.', 'StrideLab', 3299, 4999, 28, 4002, 3002, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80', 1);
INSERT INTO product (product_id, product_name, description, brand, price, original_price, stock_quantity, category_id, seller_id, product_image, is_featured)
VALUES (5007, 'Merino Slim-Fit Knit Sweater', 'Lightweight merino wool blend crewneck sweater ideal for layering in office and evening settings. Soft touch and pill-resistant finish.', 'UrbanThread', 1999, 2999, 50, 4002, 3002, 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=800&q=80', 0);
INSERT INTO product (product_id, product_name, description, brand, price, original_price, stock_quantity, category_id, seller_id, product_image, is_featured)
VALUES (5008, 'Voyager Leather Messenger Bag', 'Handcrafted vegetable-tanned leather crossbody laptop bag fitting up to 15-inch laptops with padded compartments and brass hardware.', 'Voyager', 4499, 6499, 9, 4002, 3002, 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80', 0);

-- Home Appliances (4003, Seller 3003)
INSERT INTO product (product_id, product_name, description, brand, price, original_price, stock_quantity, category_id, seller_id, product_image, is_featured)
VALUES (5009, 'AeroBrew Espresso Coffee Maker', '15-bar pressure espresso machine with stainless steel steam wand, removable 1.5L water tank, and programmable cup sizing.', 'HomeNest', 12499, 16999, 16, 4003, 3003, 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=800&q=80', 1);
INSERT INTO product (product_id, product_name, description, brand, price, original_price, stock_quantity, category_id, seller_id, product_image, is_featured)
VALUES (5010, 'PureAir HEPA H13 Air Purifier', 'True HEPA H13 filtration removes 99.97% of dust, pollen, and PM2.5 particles. Whisper-quiet sleep mode covering up to 500 sq ft.', 'PureAir', 9499, 13499, 22, 4003, 3003, 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=800&q=80', 0);
INSERT INTO product (product_id, product_name, description, brand, price, original_price, stock_quantity, category_id, seller_id, product_image, is_featured)
VALUES (5011, 'CrispMaster Digital Air Fryer 5.5L', 'Touchscreen rapid-air convection fryer with 8 preset cooking programs, non-stick dishwasher-safe basket, and up to 85% less oil.', 'CrispMaster', 5999, 8999, 34, 4003, 3003, 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=800&q=80', 1);
INSERT INTO product (product_id, product_name, description, brand, price, original_price, stock_quantity, category_id, seller_id, product_image, is_featured)
VALUES (5012, 'RoboGlide Smart Vacuum Cleaner', 'LiDAR-guided robotic vacuum and mop with automatic docking, app scheduling, 3000Pa suction, and obstacle avoidance sensors.', 'RoboGlide', 21999, 28999, 6, 4003, 3003, 'https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=800&q=80', 0);

-- Books (4004, Seller 3004)
INSERT INTO product (product_id, product_name, description, brand, price, original_price, stock_quantity, category_id, seller_id, product_image, is_featured)
VALUES (5013, 'Database System Concepts (7th Ed)', 'Comprehensive academic textbook covering relational algebra, SQL, normalization (1NF–BCNF), indexing, transactions, and query optimization.', 'McGraw Academic', 899, 1299, 65, 4004, 3004, 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80', 1);
INSERT INTO product (product_id, product_name, description, brand, price, original_price, stock_quantity, category_id, seller_id, product_image, is_featured)
VALUES (5014, 'Designing Data-Intensive Applications', 'Deep dive into scalable, reliable, and maintainable database engines, replication, partitioning, and distributed consensus.', 'TechPress', 1499, 1999, 40, 4004, 3004, 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80', 0);
INSERT INTO product (product_id, product_name, description, brand, price, original_price, stock_quantity, category_id, seller_id, product_image, is_featured)
VALUES (5015, 'Atomic Habits Hardcover Edition', 'International bestseller presenting a proven framework for building productive daily habits and breaking bad patterns.', 'PageTurner', 499, 799, 80, 4004, 3004, 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=800&q=80', 1);
INSERT INTO product (product_id, product_name, description, brand, price, original_price, stock_quantity, category_id, seller_id, product_image, is_featured)
VALUES (5016, 'Clean Code: Agile Craftsmanship', 'Essential software engineering handbook explaining readable code principles, refactoring strategies, and maintainable architecture.', 'TechPress', 1199, 1599, 32, 4004, 3004, 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=800&q=80', 0);

-- Beauty Products (4005, Seller 3005)
INSERT INTO product (product_id, product_name, description, brand, price, original_price, stock_quantity, category_id, seller_id, product_image, is_featured)
VALUES (5017, 'Radiance Vitamin C Glow Serum', 'Dermatologist-tested 15% Vitamin C + Hyaluronic Acid brightening serum for even skin tone, hydration, and daily UV defense boost.', 'GlowCraft', 799, 1199, 55, 4005, 3005, 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80', 1);
INSERT INTO product (product_id, product_name, description, brand, price, original_price, stock_quantity, category_id, seller_id, product_image, is_featured)
VALUES (5018, 'Noir Oud Eau de Parfum 100ml', 'Long-lasting luxury fragrance blending crisp bergamot, smoked cedarwood, warm amber, and velvety oud notes.', 'Maison Glow', 2299, 3499, 25, 4005, 3005, 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80', 0);
INSERT INTO product (product_id, product_name, description, brand, price, original_price, stock_quantity, category_id, seller_id, product_image, is_featured)
VALUES (5019, 'HydraSilk Daily Moisturizer Cream', 'Non-greasy ceramide and niacinamide barrier repair moisturizer crafted for sensitive and combination skin types.', 'GlowCraft', 649, 899, 60, 4005, 3005, 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=800&q=80', 0);
INSERT INTO product (product_id, product_name, description, brand, price, original_price, stock_quantity, category_id, seller_id, product_image, is_featured)
VALUES (5020, 'Velvet Matte Lipstick Trio', 'Cruelty-free pigmented matte lipstick collection in rose, terracotta, and deep berry shades infused with shea butter.', 'GlowCraft', 1099, 1599, 44, 4005, 3005, 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=800&q=80', 0);

-- Sports (4006, Seller 3006)
INSERT INTO product (product_id, product_name, description, brand, price, original_price, stock_quantity, category_id, seller_id, product_image, is_featured)
VALUES (5021, 'ProFlex Adjustable Dumbbell Set', 'Space-saving dial-adjustable dumbbells (2.5kg to 24kg each) with anti-slip knurled grip and heavy-duty molded storage trays.', 'ProPeak', 7499, 10999, 14, 4006, 3006, 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80', 1);
INSERT INTO product (product_id, product_name, description, brand, price, original_price, stock_quantity, category_id, seller_id, product_image, is_featured)
VALUES (5022, 'ZenGrip Cork Yoga Mat 6mm', 'Eco-friendly natural cork top surface with high-density TPE cushioning for superior sweat-proof grip during intense flows.', 'ProPeak', 1499, 2199, 48, 4006, 3006, 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=800&q=80', 0);
INSERT INTO product (product_id, product_name, description, brand, price, original_price, stock_quantity, category_id, seller_id, product_image, is_featured)
VALUES (5023, 'CarbonStrike Badminton Racket', 'Ultralight full-graphite frame (82g) with isometric head shape and high-tension string support built for explosive smashes.', 'ProPeak', 2799, 3999, 26, 4006, 3006, 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=800&q=80', 0);
INSERT INTO product (product_id, product_name, description, brand, price, original_price, stock_quantity, category_id, seller_id, product_image, is_featured)
VALUES (5024, 'HydroFlow Insulated Steel Bottle', 'Double-wall vacuum insulated 1L stainless steel sports flask keeps beverages cold for 24 hours and hot for 12 hours.', 'ProPeak', 799, 1199, 75, 4006, 3006, 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80', 0);

ALTER SEQUENCE seq_product_id INCREMENT BY 24;
SELECT seq_product_id.NEXTVAL FROM dual;
ALTER SEQUENCE seq_product_id INCREMENT BY 1;

-- ============================================================================
-- 7. ORDERS (12 across the last 6 months for rich Chart.js analytics)
-- ============================================================================
INSERT INTO orders (order_id, order_number, customer_id, order_date, subtotal_amount, shipping_fee, tax_amount, total_amount, order_status, shipping_address)
VALUES (7001, 'NXM-2026-7001', 1001, ADD_MONTHS(SYSTIMESTAMP, -5), 64999, 0, 11699.82, 76698.82, 'Delivered', '42 MG Road, Indiranagar, Bengaluru, KA 560038');
INSERT INTO orders (order_id, order_number, customer_id, order_date, subtotal_amount, shipping_fee, tax_amount, total_amount, order_status, shipping_address)
VALUES (7002, 'NXM-2026-7002', 1002, ADD_MONTHS(SYSTIMESTAMP, -4), 12499, 0, 2249.82, 14748.82, 'Delivered', '18 Marine Drive, Ernakulam, Kochi, KL 682031');
INSERT INTO orders (order_id, order_number, customer_id, order_date, subtotal_amount, shipping_fee, tax_amount, total_amount, order_status, shipping_address)
VALUES (7003, 'NXM-2026-7003', 1003, ADD_MONTHS(SYSTIMESTAMP, -4) + 5, 11498, 0, 2069.64, 13567.64, 'Delivered', '7 FC Road, Shivajinagar, Pune, MH 411004');
INSERT INTO orders (order_id, order_number, customer_id, order_date, subtotal_amount, shipping_fee, tax_amount, total_amount, order_status, shipping_address)
VALUES (7004, 'NXM-2026-7004', 1004, ADD_MONTHS(SYSTIMESTAMP, -3), 4796, 0, 863.28, 5659.28, 'Delivered', '25 Besant Nagar, Adyar, Chennai, TN 600090');
INSERT INTO orders (order_id, order_number, customer_id, order_date, subtotal_amount, shipping_fee, tax_amount, total_amount, order_status, shipping_address)
VALUES (7005, 'NXM-2026-7005', 1005, ADD_MONTHS(SYSTIMESTAMP, -3) + 8, 52990, 0, 9538.20, 62528.20, 'Delivered', '104 Hauz Khas Enclave, New Delhi, DL 110016');
INSERT INTO orders (order_id, order_number, customer_id, order_date, subtotal_amount, shipping_fee, tax_amount, total_amount, order_status, shipping_address)
VALUES (7006, 'NXM-2026-7006', 1006, ADD_MONTHS(SYSTIMESTAMP, -2), 13797, 0, 2483.46, 16280.46, 'Delivered', '12 Bandra West, Mumbai, MH 400050');
INSERT INTO orders (order_id, order_number, customer_id, order_date, subtotal_amount, shipping_fee, tax_amount, total_amount, order_status, shipping_address)
VALUES (7007, 'NXM-2026-7007', 1007, ADD_MONTHS(SYSTIMESTAMP, -2) + 10, 21999, 0, 3959.82, 25958.82, 'Shipped', '88 Jubilee Hills, Hyderabad, TS 500033');
INSERT INTO orders (order_id, order_number, customer_id, order_date, subtotal_amount, shipping_fee, tax_amount, total_amount, order_status, shipping_address)
VALUES (7008, 'NXM-2026-7008', 1008, ADD_MONTHS(SYSTIMESTAMP, -1), 5499, 0, 989.82, 6488.82, 'Shipped', '54 Park Street, Kolkata, WB 700016');
INSERT INTO orders (order_id, order_number, customer_id, order_date, subtotal_amount, shipping_fee, tax_amount, total_amount, order_status, shipping_address)
VALUES (7009, 'NXM-2026-7009', 1009, ADD_MONTHS(SYSTIMESTAMP, -1) + 7, 10298, 0, 1853.64, 12151.64, 'Processing', '15 Race Course Road, Coimbatore, TN 641018');
INSERT INTO orders (order_id, order_number, customer_id, order_date, subtotal_amount, shipping_fee, tax_amount, total_amount, order_status, shipping_address)
VALUES (7010, 'NXM-2026-7010', 1010, SYSTIMESTAMP - 6, 4297, 0, 773.46, 5070.46, 'Confirmed', '302 Sector 62, Noida, UP 201309');
INSERT INTO orders (order_id, order_number, customer_id, order_date, subtotal_amount, shipping_fee, tax_amount, total_amount, order_status, shipping_address)
VALUES (7011, 'NXM-2026-7011', 1011, SYSTIMESTAMP - 2, 8999, 0, 1619.82, 10618.82, 'Pending', '9 SG Highway, Ahmedabad, GJ 380054');
INSERT INTO orders (order_id, order_number, customer_id, order_date, subtotal_amount, shipping_fee, tax_amount, total_amount, order_status, shipping_address)
VALUES (7012, 'NXM-2026-7012', 1012, SYSTIMESTAMP - 15, 5999, 0, 1079.82, 7078.82, 'Cancelled', '22 Malviya Nagar, Jaipur, RJ 302017');

ALTER SEQUENCE seq_order_id INCREMENT BY 12;
SELECT seq_order_id.NEXTVAL FROM dual;
ALTER SEQUENCE seq_order_id INCREMENT BY 1;

-- ============================================================================
-- 8. ORDER ITEMS (18)
-- ============================================================================
INSERT INTO order_item (order_item_id, order_id, product_id, seller_id, quantity, unit_price) VALUES (seq_order_item_id.NEXTVAL, 7001, 5001, 3001, 1, 64999);
INSERT INTO order_item (order_item_id, order_id, product_id, seller_id, quantity, unit_price) VALUES (seq_order_item_id.NEXTVAL, 7002, 5009, 3003, 1, 12499);
INSERT INTO order_item (order_item_id, order_id, product_id, seller_id, quantity, unit_price) VALUES (seq_order_item_id.NEXTVAL, 7003, 5002, 3001, 1, 8999);
INSERT INTO order_item (order_item_id, order_id, product_id, seller_id, quantity, unit_price) VALUES (seq_order_item_id.NEXTVAL, 7003, 5005, 3002, 1, 2499);
INSERT INTO order_item (order_item_id, order_id, product_id, seller_id, quantity, unit_price) VALUES (seq_order_item_id.NEXTVAL, 7004, 5013, 3004, 1, 899);
INSERT INTO order_item (order_item_id, order_id, product_id, seller_id, quantity, unit_price) VALUES (seq_order_item_id.NEXTVAL, 7004, 5014, 3004, 1, 1499);
INSERT INTO order_item (order_item_id, order_id, product_id, seller_id, quantity, unit_price) VALUES (seq_order_item_id.NEXTVAL, 7004, 5017, 3005, 2, 799);
INSERT INTO order_item (order_item_id, order_id, product_id, seller_id, quantity, unit_price) VALUES (seq_order_item_id.NEXTVAL, 7004, 5024, 3006, 1, 800);
INSERT INTO order_item (order_item_id, order_id, product_id, seller_id, quantity, unit_price) VALUES (seq_order_item_id.NEXTVAL, 7005, 5004, 3001, 1, 52990);
INSERT INTO order_item (order_item_id, order_id, product_id, seller_id, quantity, unit_price) VALUES (seq_order_item_id.NEXTVAL, 7006, 5006, 3002, 1, 3299);
INSERT INTO order_item (order_item_id, order_id, product_id, seller_id, quantity, unit_price) VALUES (seq_order_item_id.NEXTVAL, 7006, 5010, 3003, 1, 9499);
INSERT INTO order_item (order_item_id, order_id, product_id, seller_id, quantity, unit_price) VALUES (seq_order_item_id.NEXTVAL, 7006, 5015, 3004, 2, 499.50);
INSERT INTO order_item (order_item_id, order_id, product_id, seller_id, quantity, unit_price) VALUES (seq_order_item_id.NEXTVAL, 7007, 5012, 3003, 1, 21999);
INSERT INTO order_item (order_item_id, order_id, product_id, seller_id, quantity, unit_price) VALUES (seq_order_item_id.NEXTVAL, 7008, 5003, 3001, 1, 5499);
INSERT INTO order_item (order_item_id, order_id, product_id, seller_id, quantity, unit_price) VALUES (seq_order_item_id.NEXTVAL, 7009, 5021, 3006, 1, 7499);
INSERT INTO order_item (order_item_id, order_id, product_id, seller_id, quantity, unit_price) VALUES (seq_order_item_id.NEXTVAL, 7009, 5023, 3006, 1, 2799);
INSERT INTO order_item (order_item_id, order_id, product_id, seller_id, quantity, unit_price) VALUES (seq_order_item_id.NEXTVAL, 7010, 5018, 3005, 1, 2299);
INSERT INTO order_item (order_item_id, order_id, product_id, seller_id, quantity, unit_price) VALUES (seq_order_item_id.NEXTVAL, 7010, 5007, 3002, 1, 1998);
INSERT INTO order_item (order_item_id, order_id, product_id, seller_id, quantity, unit_price) VALUES (seq_order_item_id.NEXTVAL, 7011, 5002, 3001, 1, 8999);
INSERT INTO order_item (order_item_id, order_id, product_id, seller_id, quantity, unit_price) VALUES (seq_order_item_id.NEXTVAL, 7012, 5011, 3003, 1, 5999);

-- ============================================================================
-- 9. PAYMENTS (12)
-- ============================================================================
INSERT INTO payment (payment_id, order_id, transaction_ref, payment_method, payment_amount, payment_date, payment_status, payment_meta)
VALUES (seq_payment_id.NEXTVAL, 7001, 'TXN-NXM-900101', 'Credit Card', 76698.82, ADD_MONTHS(SYSTIMESTAMP, -5), 'Completed', 'VISA **** 4242');
INSERT INTO payment (payment_id, order_id, transaction_ref, payment_method, payment_amount, payment_date, payment_status, payment_meta)
VALUES (seq_payment_id.NEXTVAL, 7002, 'TXN-NXM-900102', 'UPI', 14748.82, ADD_MONTHS(SYSTIMESTAMP, -4), 'Completed', 'priya@okicici');
INSERT INTO payment (payment_id, order_id, transaction_ref, payment_method, payment_amount, payment_date, payment_status, payment_meta)
VALUES (seq_payment_id.NEXTVAL, 7003, 'TXN-NXM-900103', 'Debit Card', 13567.64, ADD_MONTHS(SYSTIMESTAMP, -4) + 5, 'Completed', 'RuPay **** 7811');
INSERT INTO payment (payment_id, order_id, transaction_ref, payment_method, payment_amount, payment_date, payment_status, payment_meta)
VALUES (seq_payment_id.NEXTVAL, 7004, 'TXN-NXM-900104', 'UPI', 5659.28, ADD_MONTHS(SYSTIMESTAMP, -3), 'Completed', 'ananya@ybl');
INSERT INTO payment (payment_id, order_id, transaction_ref, payment_method, payment_amount, payment_date, payment_status, payment_meta)
VALUES (seq_payment_id.NEXTVAL, 7005, 'TXN-NXM-900105', 'Credit Card', 62528.20, ADD_MONTHS(SYSTIMESTAMP, -3) + 8, 'Completed', 'MasterCard **** 8899');
INSERT INTO payment (payment_id, order_id, transaction_ref, payment_method, payment_amount, payment_date, payment_status, payment_meta)
VALUES (seq_payment_id.NEXTVAL, 7006, 'TXN-NXM-900106', 'UPI', 16280.46, ADD_MONTHS(SYSTIMESTAMP, -2), 'Completed', 'sneha@oksbi');
INSERT INTO payment (payment_id, order_id, transaction_ref, payment_method, payment_amount, payment_date, payment_status, payment_meta)
VALUES (seq_payment_id.NEXTVAL, 7007, 'TXN-NXM-900107', 'Credit Card', 25958.82, ADD_MONTHS(SYSTIMESTAMP, -2) + 10, 'Completed', 'VISA **** 1102');
INSERT INTO payment (payment_id, order_id, transaction_ref, payment_method, payment_amount, payment_date, payment_status, payment_meta)
VALUES (seq_payment_id.NEXTVAL, 7008, 'TXN-NXM-900108', 'Debit Card', 6488.82, ADD_MONTHS(SYSTIMESTAMP, -1), 'Completed', 'VISA **** 6634');
INSERT INTO payment (payment_id, order_id, transaction_ref, payment_method, payment_amount, payment_date, payment_status, payment_meta)
VALUES (seq_payment_id.NEXTVAL, 7009, 'TXN-NXM-900109', 'UPI', 12151.64, ADD_MONTHS(SYSTIMESTAMP, -1) + 7, 'Completed', 'siddharth@okaxis');
INSERT INTO payment (payment_id, order_id, transaction_ref, payment_method, payment_amount, payment_date, payment_status, payment_meta)
VALUES (seq_payment_id.NEXTVAL, 7010, 'TXN-NXM-900110', 'Cash on Delivery', 5070.46, SYSTIMESTAMP - 6, 'Pending', 'Pay at doorstep');
INSERT INTO payment (payment_id, order_id, transaction_ref, payment_method, payment_amount, payment_date, payment_status, payment_meta)
VALUES (seq_payment_id.NEXTVAL, 7011, 'TXN-NXM-900111', 'Cash on Delivery', 10618.82, SYSTIMESTAMP - 2, 'Pending', 'Pay at doorstep');
INSERT INTO payment (payment_id, order_id, transaction_ref, payment_method, payment_amount, payment_date, payment_status, payment_meta)
VALUES (seq_payment_id.NEXTVAL, 7012, 'TXN-NXM-900112', 'UPI', 7078.82, SYSTIMESTAMP - 15, 'Refunded', 'ishita@okhdfcbank');

-- ============================================================================
-- 10. SHIPMENTS (12)
-- ============================================================================
INSERT INTO shipment (shipment_id, order_id, tracking_number, shipping_date, estimated_date, delivery_date, shipment_status, current_location)
VALUES (seq_shipment_id.NEXTVAL, 7001, 'TRK-NXM-100001', ADD_MONTHS(SYSDATE, -5) + 1, ADD_MONTHS(SYSDATE, -5) + 5, ADD_MONTHS(SYSDATE, -5) + 4, 'Delivered', 'Indiranagar, Bengaluru');
INSERT INTO shipment (shipment_id, order_id, tracking_number, shipping_date, estimated_date, delivery_date, shipment_status, current_location)
VALUES (seq_shipment_id.NEXTVAL, 7002, 'TRK-NXM-100002', ADD_MONTHS(SYSDATE, -4) + 1, ADD_MONTHS(SYSDATE, -4) + 5, ADD_MONTHS(SYSDATE, -4) + 5, 'Delivered', 'Ernakulam, Kochi');
INSERT INTO shipment (shipment_id, order_id, tracking_number, shipping_date, estimated_date, delivery_date, shipment_status, current_location)
VALUES (seq_shipment_id.NEXTVAL, 7003, 'TRK-NXM-100003', ADD_MONTHS(SYSDATE, -4) + 6, ADD_MONTHS(SYSDATE, -4) + 10, ADD_MONTHS(SYSDATE, -4) + 9, 'Delivered', 'Shivajinagar, Pune');
INSERT INTO shipment (shipment_id, order_id, tracking_number, shipping_date, estimated_date, delivery_date, shipment_status, current_location)
VALUES (seq_shipment_id.NEXTVAL, 7004, 'TRK-NXM-100004', ADD_MONTHS(SYSDATE, -3) + 1, ADD_MONTHS(SYSDATE, -3) + 5, ADD_MONTHS(SYSDATE, -3) + 4, 'Delivered', 'Adyar, Chennai');
INSERT INTO shipment (shipment_id, order_id, tracking_number, shipping_date, estimated_date, delivery_date, shipment_status, current_location)
VALUES (seq_shipment_id.NEXTVAL, 7005, 'TRK-NXM-100005', ADD_MONTHS(SYSDATE, -3) + 9, ADD_MONTHS(SYSDATE, -3) + 13, ADD_MONTHS(SYSDATE, -3) + 12, 'Delivered', 'Hauz Khas, New Delhi');
INSERT INTO shipment (shipment_id, order_id, tracking_number, shipping_date, estimated_date, delivery_date, shipment_status, current_location)
VALUES (seq_shipment_id.NEXTVAL, 7006, 'TRK-NXM-100006', ADD_MONTHS(SYSDATE, -2) + 1, ADD_MONTHS(SYSDATE, -2) + 5, ADD_MONTHS(SYSDATE, -2) + 4, 'Delivered', 'Bandra West, Mumbai');
INSERT INTO shipment (shipment_id, order_id, tracking_number, shipping_date, estimated_date, delivery_date, shipment_status, current_location)
VALUES (seq_shipment_id.NEXTVAL, 7007, 'TRK-NXM-100007', SYSDATE - 3, SYSDATE + 1, NULL, 'Out for Delivery', 'Jubilee Hills Hub, Hyderabad');
INSERT INTO shipment (shipment_id, order_id, tracking_number, shipping_date, estimated_date, delivery_date, shipment_status, current_location)
VALUES (seq_shipment_id.NEXTVAL, 7008, 'TRK-NXM-100008', SYSDATE - 4, SYSDATE + 2, NULL, 'Shipped', 'Eastern Transit Facility, Kolkata');
INSERT INTO shipment (shipment_id, order_id, tracking_number, shipping_date, estimated_date, delivery_date, shipment_status, current_location)
VALUES (seq_shipment_id.NEXTVAL, 7009, 'TRK-NXM-100009', NULL, SYSDATE + 4, NULL, 'Packed', 'Southern Fulfillment Center, Chennai');
INSERT INTO shipment (shipment_id, order_id, tracking_number, shipping_date, estimated_date, delivery_date, shipment_status, current_location)
VALUES (seq_shipment_id.NEXTVAL, 7010, 'TRK-NXM-100010', NULL, SYSDATE + 5, NULL, 'Order Confirmed', 'North Distribution Hub, Noida');
INSERT INTO shipment (shipment_id, order_id, tracking_number, shipping_date, estimated_date, delivery_date, shipment_status, current_location)
VALUES (seq_shipment_id.NEXTVAL, 7011, 'TRK-NXM-100011', NULL, SYSDATE + 6, NULL, 'Order Placed', 'Central Fulfillment Hub');
INSERT INTO shipment (shipment_id, order_id, tracking_number, shipping_date, estimated_date, delivery_date, shipment_status, current_location)
VALUES (seq_shipment_id.NEXTVAL, 7012, 'TRK-NXM-100012', NULL, NULL, NULL, 'Cancelled', 'Order Cancelled');

-- ============================================================================
-- 11. REVIEWS (14 — Trigger trg_review_rating_sync updates PRODUCT ratings!)
-- ============================================================================
INSERT INTO review (review_id, customer_id, product_id, rating, review_title, review_comments, review_date)
VALUES (seq_review_id.NEXTVAL, 1001, 5001, 5, 'Blazing fast OLED laptop', 'Display quality is astonishing and compiling code on this ultrabook feels effortless. Battery easily lasts a full college day.', SYSDATE - 45);
INSERT INTO review (review_id, customer_id, product_id, rating, review_title, review_comments, review_date)
VALUES (seq_review_id.NEXTVAL, 1005, 5001, 4, 'Great value ultrabook', 'Keyboard feel and build quality are top notch. Speakers could be slightly louder, otherwise fantastic.', SYSDATE - 30);
INSERT INTO review (review_id, customer_id, product_id, rating, review_title, review_comments, review_date)
VALUES (seq_review_id.NEXTVAL, 1003, 5002, 5, 'Best noise cancellation under 10k', 'Used these on a flight and barely heard engine rumble. Super plush ear cushions.', SYSDATE - 40);
INSERT INTO review (review_id, customer_id, product_id, rating, review_title, review_comments, review_date)
VALUES (seq_review_id.NEXTVAL, 1007, 5002, 4, 'Rich balanced audio', 'Sound signature is punchy without muddy bass. Multipoint switching works smoothly between phone and laptop.', SYSDATE - 22);
INSERT INTO review (review_id, customer_id, product_id, rating, review_title, review_comments, review_date)
VALUES (seq_review_id.NEXTVAL, 1008, 5003, 5, 'Accurate GPS & battery beast', 'Still at 35% battery after a whole week with daily running workouts logged.', SYSDATE - 18);
INSERT INTO review (review_id, customer_id, product_id, rating, review_title, review_comments, review_date)
VALUES (seq_review_id.NEXTVAL, 1005, 5004, 5, 'Sharp stills and smooth 4K', 'Compact enough to travel anywhere and autofocus locks onto subjects instantly.', SYSDATE - 32);
INSERT INTO review (review_id, customer_id, product_id, rating, review_title, review_comments, review_date)
VALUES (seq_review_id.NEXTVAL, 1003, 5005, 4, 'Solid heavy denim', 'Stitching is clean and color matches the pictures perfectly. Fits true to size.', SYSDATE - 38);
INSERT INTO review (review_id, customer_id, product_id, rating, review_title, review_comments, review_date)
VALUES (seq_review_id.NEXTVAL, 1006, 5006, 5, 'Cloud-like cushioning', 'Wore them for an entire weekend city walk with zero fatigue. Leather cleans easily.', SYSDATE - 25);
INSERT INTO review (review_id, customer_id, product_id, rating, review_title, review_comments, review_date)
VALUES (seq_review_id.NEXTVAL, 1002, 5009, 5, 'Cafe-style espresso at home', 'Heats up in under a minute and produces thick crema. Milk frother wand is super sturdy.', SYSDATE - 35);
INSERT INTO review (review_id, customer_id, product_id, rating, review_title, review_comments, review_date)
VALUES (seq_review_id.NEXTVAL, 1006, 5010, 4, 'Noticeably cleaner air', 'Sleep mode is almost completely silent and AQI sensor responds quickly when cooking.', SYSDATE - 24);
INSERT INTO review (review_id, customer_id, product_id, rating, review_title, review_comments, review_date)
VALUES (seq_review_id.NEXTVAL, 1004, 5013, 5, 'Must-have for MCA students', 'Best reference book for normalization, indexing, SQL transactions and query optimization.', SYSDATE - 28);
INSERT INTO review (review_id, customer_id, product_id, rating, review_title, review_comments, review_date)
VALUES (seq_review_id.NEXTVAL, 1004, 5014, 5, 'Eye-opening architecture book', 'Clearly explains LSM trees, B-trees, replication lag and consensus algorithms.', SYSDATE - 26);
INSERT INTO review (review_id, customer_id, product_id, rating, review_title, review_comments, review_date)
VALUES (seq_review_id.NEXTVAL, 1004, 5017, 5, 'Instant healthy glow', 'Absorbs cleanly without stickiness. Reduced dullness within two weeks of morning use.', SYSDATE - 27);
INSERT INTO review (review_id, customer_id, product_id, rating, review_title, review_comments, review_date)
VALUES (seq_review_id.NEXTVAL, 1009, 5021, 5, 'Replaced an entire dumbbell rack', 'Dial clicks firmly into place and saves tons of room in my home gym setup.', SYSDATE - 12);

-- ============================================================================
-- 12. CART ITEMS (Sample active items in auto-created carts)
-- ============================================================================
INSERT INTO cart_item (cart_item_id, cart_id, product_id, quantity)
SELECT seq_cart_item_id.NEXTVAL, c.cart_id, 5003, 1 FROM cart c WHERE c.customer_id = 1001;
INSERT INTO cart_item (cart_item_id, cart_id, product_id, quantity)
SELECT seq_cart_item_id.NEXTVAL, c.cart_id, 5015, 2 FROM cart c WHERE c.customer_id = 1001;
INSERT INTO cart_item (cart_item_id, cart_id, product_id, quantity)
SELECT seq_cart_item_id.NEXTVAL, c.cart_id, 5017, 1 FROM cart c WHERE c.customer_id = 1002;
INSERT INTO cart_item (cart_item_id, cart_id, product_id, quantity)
SELECT seq_cart_item_id.NEXTVAL, c.cart_id, 5022, 1 FROM cart c WHERE c.customer_id = 1003;

-- ============================================================================
-- 13. WISHLIST ITEMS (M:N Junction)
-- ============================================================================
INSERT INTO wishlist (customer_id, product_id) VALUES (1001, 5002);
INSERT INTO wishlist (customer_id, product_id) VALUES (1001, 5009);
INSERT INTO wishlist (customer_id, product_id) VALUES (1002, 5006);
INSERT INTO wishlist (customer_id, product_id) VALUES (1003, 5001);
INSERT INTO wishlist (customer_id, product_id) VALUES (1004, 5018);

-- ============================================================================
-- 14. REFUNDS (2)
-- ============================================================================
INSERT INTO refund (refund_id, order_id, payment_id, refund_amount, refund_reason, refund_status, requested_at, processed_at)
VALUES (seq_refund_id.NEXTVAL, 7012, (SELECT payment_id FROM payment WHERE order_id = 7012), 7078.82, 'Customer cancelled order before dispatch', 'Processed', SYSTIMESTAMP - 14, SYSTIMESTAMP - 12);

COMMIT;

PROMPT === Script 03 (Seed Sample Data) completed successfully ===
SELECT 'CUSTOMER' AS tbl, COUNT(*) AS cnt FROM customer UNION ALL
SELECT 'SELLER', COUNT(*) FROM seller UNION ALL
SELECT 'CATEGORY', COUNT(*) FROM category UNION ALL
SELECT 'PRODUCT', COUNT(*) FROM product UNION ALL
SELECT 'ORDERS', COUNT(*) FROM orders UNION ALL
SELECT 'ORDER_ITEM', COUNT(*) FROM order_item UNION ALL
SELECT 'PAYMENT', COUNT(*) FROM payment UNION ALL
SELECT 'SHIPMENT', COUNT(*) FROM shipment UNION ALL
SELECT 'REVIEW', COUNT(*) FROM review UNION ALL
SELECT 'CART', COUNT(*) FROM cart UNION ALL
SELECT 'CART_ITEM', COUNT(*) FROM cart_item UNION ALL
SELECT 'REFUND', COUNT(*) FROM refund UNION ALL
SELECT 'WISHLIST', COUNT(*) FROM wishlist;

EXIT;
