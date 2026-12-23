# E-Commerce Platform – Database Management System (**NexaMart**)

A full-stack, responsive **E-Commerce Platform** built to demonstrate real-world **Database Management System (DBMS)** concepts using **Oracle SQL (3NF relational schema)**, **Node.js + Express.js REST API**, **React.js + Tailwind CSS**, **JWT + bcrypt authentication**, and **Chart.js** analytics dashboards.

---

## ✨ Key Features

- **Customer Storefront**: Responsive Navy Blue, White & Orange UI with search bar, 6 category menus, hero banner, featured deals, wishlist, discount badges, ratings, and product availability status.
- **Shopping Cart (DB-Backed)**: Add/remove/update quantities persisted directly in Oracle `CART` & `CART_ITEM` tables with totals calculated via PL/SQL function `fn_calculate_cart_total()`.
- **Checkout & Simulated Payment Gateway**: Atomic order placement using Oracle **TCL transactions** (`SAVEPOINT`, `COMMIT`, `ROLLBACK`) with row-level locks (`FOR UPDATE`) supporting UPI, Credit Card, Debit Card, and Cash on Delivery *(academic simulation — no real payments)*.
- **Order Management & Cancellation**: Unique order numbers (`NXM-YYYY-ID`), status transitions, audit trail (`ORDER_AUDIT_LOG`), refund requests, and PL/SQL cancellation procedure `sp_cancel_order` that restores stock and auto-initiates refunds.
- **Shipment Tracking Timeline**: Public lookup by Tracking Number or Order ID displaying a visual 6-step progress tracker (*Order Placed → Order Confirmed → Packed → Shipped → Out for Delivery → Delivered*).
- **Product Reviews & Ratings**: Submit/update ratings and comments; compound trigger `trg_review_rating_sync` recalculates `PRODUCT.product_rating` and `review_count` automatically.
- **Seller Portal**: Manage products (CRUD), restock inventory via `sp_restock_product`, inspect received orders, and view Chart.js monthly sales reports.
- **Admin Dashboard & Live DBMS Explorer**: KPI cards, 4 interactive Chart.js analytics charts (Monthly Revenue, Category Revenue, Order Status Distribution, Payment Method Revenue), full management tabs for all entities, and a **live SQL Demonstration Runner** displaying tables, views, triggers, indexes, constraints, JOINs, GROUP BY/HAVING, subqueries, and trigger audit logs.

---

## 🗂️ Project Structure

```text
micro project/
├── database/
│   ├── 00_create_user.sql                 # Creates isolated Oracle schema ECOM_DBMS in FREEPDB1
│   ├── 01_schema_ddl.sql                  # 16 normalized 3NF tables + PK/FK/UK/CHECK/NOT NULL + Sequences + Indexes
│   ├── 02_views_procedures_triggers.sql   # 6 Views, 2 Functions, 6 Triggers, 3 Stored Procedures
│   ├── 03_seed_dml.sql                    # Sample data (2 admins, 12 customers, 6 sellers, 6 categories, 24 products, 12 orders, etc.)
│   └── 04_dbms_operations_demo.sql        # DDL, DML, TCL, JOIN, Subquery, GROUP BY/HAVING reference script
├── backend/
│   ├── package.json
│   ├── .env.example
│   ├── .env
│   └── src/
│       ├── server.js                      # Express API entrypoint
│       ├── config/db.js                   # Oracle Thin-mode pool + TCL transaction helper
│       ├── middleware/
│       │   ├── auth.js                    # JWT verify + role authorization guards
│       │   └── errorHandler.js            # Oracle constraint error mapper (ORA-00001, ORA-02290, ORA-02291, ORA-02292)
│       ├── utils/validators.js
│       └── routes/
│           ├── auth.routes.js             # Customer / Seller / Admin auth
│           ├── catalog.routes.js          # Categories & products search/filter/sort
│           ├── customer.routes.js         # Profile, addresses, wishlist
│           ├── seller.routes.js           # Seller CRUD, restock SP, sales analytics
│           ├── cart.routes.js             # DB-backed Cart & Cart_Item CRUD
│           ├── order.routes.js            # Atomic order placement & cancellation
│           ├── payment.routes.js          # Simulated payment gateway
│           ├── shipment.routes.js         # Public tracking timeline
│           ├── review.routes.js           # Product reviews (trigger sync)
│           ├── refund.routes.js           # Refund requests
│           ├── admin.routes.js            # Admin KPIs, charts & CRUD endpoints
│           └── dbms.routes.js             # Live Oracle Data Dictionary & demo query runner
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── index.html
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       ├── api/client.js
│       ├── context/ (AuthContext, CartContext, ToastContext)
│       ├── components/ (Navbar, Footer, ProductCard, RatingStars, StatusBadge, Modal, ProtectedRoute)
│       └── pages/ (Home, Products, ProductDetail, Cart, Checkout, Orders, TrackShipment, Profile, Auth, SellerDashboard, AdminDashboard, InfoPages)
└── README.md
```

---

## 🗄️ Database Schema (3NF — 16 Tables)

Core required tables (12): `CUSTOMER`, `SELLER`, `CATEGORY`, `PRODUCT`, `ORDERS`, `ORDER_ITEM`, `PAYMENT`, `REVIEW`, `CART`, `CART_ITEM`, `SHIPMENT`, `REFUND`.

Supporting normalized tables (4): `ADMIN_USER`, `CUSTOMER_ADDRESS`, `WISHLIST` (M:N junction), `ORDER_AUDIT_LOG` (trigger-populated audit trail).

```mermaid
erDiagram
    CUSTOMER ||--o{ CUSTOMER_ADDRESS : has
    CUSTOMER ||--|| CART : owns
    CUSTOMER ||--o{ ORDERS : places
    CUSTOMER ||--o{ REVIEW : writes
    CUSTOMER ||--o{ WISHLIST : saves
    CART ||--o{ CART_ITEM : contains
    CATEGORY ||--o{ PRODUCT : classifies
    SELLER ||--o{ PRODUCT : sells
    PRODUCT ||--o{ CART_ITEM : added_to
    PRODUCT ||--o{ ORDER_ITEM : ordered_in
    PRODUCT ||--o{ REVIEW : receives
    PRODUCT ||--o{ WISHLIST : wishlisted_in
    ORDERS ||--o{ ORDER_ITEM : includes
    ORDERS ||--o{ PAYMENT : paid_by
    ORDERS ||--|| SHIPMENT : tracked_by
    ORDERS ||--o{ REFUND : may_have
    ORDERS ||--o{ ORDER_AUDIT_LOG : audited_in
    SELLER ||--o{ ORDER_ITEM : fulfills
    PAYMENT ||--o{ REFUND : refunded_via
```

### Oracle PL/SQL Objects
- **Views (6)**: `vw_product_catalog`, `vw_order_summary`, `vw_category_sales`, `vw_seller_performance`, `vw_monthly_revenue`, `vw_low_stock_products`
- **Functions (2)**: `fn_calculate_cart_total(customer_id)`, `fn_customer_ltv(customer_id)`
- **Procedures (3)**: `sp_cancel_order`, `sp_restock_product`, `sp_update_shipment_status`
- **Triggers (6)**: `trg_product_updated_at`, `trg_product_discount_calc`, `trg_review_rating_sync` *(compound trigger)*, `trg_order_status_audit`, `trg_order_cancel_shipment`, `trg_customer_create_cart`
- **Indexes (16)** & **Sequences (15)**

---

## 🔐 Demo Login Credentials

All passwords are stored as salted `bcryptjs` (cost 10) hashes in Oracle SQL.

| Role | Email | Password |
| :--- | :--- | :--- |
| **Customer** | `aarav.sharma@example.com` | `Customer@123` |
| **Customer 2** | `priya.nair@example.com` | `Customer@123` |
| **Seller** | `techzone@nexamart.com` | `Seller@123` |
| **Admin** | `admin@nexamart.com` | `Admin@123` |

Sample tracking numbers for `/track`: `TRK-NXM-100007` (Out for Delivery), `TRK-NXM-100008` (Shipped), `TRK-NXM-100009` (Packed), `TRK-NXM-100001` (Delivered).

---

## 🚀 Setup & Running Instructions

### Prerequisites
- Oracle Database 21c / 23ai / 26ai Free running (`FREEPDB1` on `localhost:1521`)
- Node.js v18+ and npm

### 1. Initialize Oracle Database
```powershell
sqlplus / as sysdba @"database/00_create_user.sql"
sqlplus 'ecom_dbms/"EcomDbms#2026"@localhost:1521/FREEPDB1' @"database/01_schema_ddl.sql"
sqlplus 'ecom_dbms/"EcomDbms#2026"@localhost:1521/FREEPDB1' @"database/02_views_procedures_triggers.sql"
sqlplus 'ecom_dbms/"EcomDbms#2026"@localhost:1521/FREEPDB1' @"database/03_seed_dml.sql"
```

### 2. Start Backend API (`http://localhost:5000`)
```powershell
cd backend
npm install
# Copy .env.example to .env and verify DB_PASSWORD is quoted if it contains '#'
npm start
```

### 3. Start Frontend (`http://localhost:5173`)
```powershell
cd frontend
npm install
npm run dev
```

*(Vite automatically proxies `/api` requests to `http://localhost:5000`.)*

---

## 📡 REST API Summary

| Module | Base Endpoint | Highlights |
| :--- | :--- | :--- |
| Health | `GET /api/health` | Live Oracle DB ping |
| Auth | `/api/auth/{customer\|seller\|admin}/{register\|login}` + `/me` | JWT + bcrypt |
| Catalog | `GET /api/catalog/categories`, `/products`, `/products/:id` | Search, filter, sort, views |
| Customer | `/api/customer/profile`, `/addresses`, `/wishlist` | Profile & M:N wishlist CRUD |
| Cart | `GET/POST/PUT/DELETE /api/cart` | Oracle `CART` + `fn_calculate_cart_total` |
| Orders | `POST /api/orders`, `GET /api/orders/my`, `POST /:id/cancel` | Atomic TCL checkout & `sp_cancel_order` |
| Payments | `GET /api/payments/my`, `POST /api/payments/simulate` | Academic simulated gateway |
| Shipments | `GET /api/shipments/track/:query` | 6-step tracking timeline |
| Reviews | `GET /api/reviews/product/:id`, `POST /api/reviews` | Auto-rating via compound trigger |
| Refunds | `GET /api/refunds/my`, `POST /api/refunds` | Refund request & status tracking |
| Seller | `/api/seller/dashboard`, `/products`, `/:id/restock`, `/orders` | Sales report & inventory SP |
| Admin | `/api/admin/dashboard`, `/customers`, `/sellers`, `/products`, `/categories`, `/orders`, `/payments`, `/shipments`, `/reviews`, `/refunds` | Full CRUD + Chart.js analytics |
| DBMS Explorer | `GET /api/dbms/overview`, `GET /api/dbms/demo/:key` | Live metadata & curated SQL demos |

---

## 👥 Team

- [prashanth455](https://github.com/prashanth455)
- [NitharsanaMuthukumarasamy](https://github.com/NitharsanaMuthukumarasamy)

---

## ⚠️ Academic Disclaimer
Payments are **simulated** for educational purposes. Do not enter real bank or card numbers.
