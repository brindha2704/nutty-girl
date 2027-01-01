# 🌰 Nutty Girl — Clean E-Commerce Platform

A production-grade, fast, clean, and modern e-commerce storefront for single-origin nuts, raw super seeds, and sun-dried fruits. Built with **Next.js (React + TypeScript + Tailwind CSS)**, a dedicated **Node.js + Express REST API**, **Prisma ORM**, **PostgreSQL (Supabase)**, and **Razorpay** payments.

---

## 🏗️ Architecture Overview

```mermaid
flowchart LR
    A["Next.js Storefront (App Router)"] -->|"REST API (JSON)"| B["Node.js + Express API"]
    B -->|"Prisma ORM"| C["PostgreSQL (14 Core Tables)"]
    B -->|"Webhooks & Checkout"| D["Razorpay Gateway (INR in Paise)"]
    B -->|"Photo Storage"| E["Supabase Object Storage"]
```

- **Frontend:** Next.js (App Router), React 19, TypeScript, Tailwind CSS, Lucide Icons.
- **Backend:** Node.js, Express, TypeScript, Helmet, CORS, Zod validation.
- **Database:** PostgreSQL (Supabase) managed via Prisma ORM.
- **Precision Currency:** All prices stored in `BIGINT` paise (₹1.00 = 100 paise) to prevent float rounding errors.
- **Cart & Checkout:** Supports guest checkout (cookie/UUID tokens) and seamless authenticated user cart merges.
- **Inventory & Batch Tracking:** FSSAI-compliant batch and warehouse tracking with atomic reserve/deduct stock transactions.
- **Payments:** Razorpay checkout integration with secure webhook verification (`HMAC-SHA256`).
- **Testing:** Unit tests using Vitest for financial and inventory math.

---

## 🗄️ Database Schema (14 Core Tables)

1. `users` — Customer accounts with password hashes
2. `addresses` — Customer delivery addresses
3. `categories` — Product categories (Tree Nuts, Super Seeds, Sun-Dried Fruits)
4. `products` — Product details, origin, organic tags, and attributes
5. `product_variants` — Pack sizes (`250g`, `500g`, `1kg`) and prices in paise
6. `product_images` — High-res pack photography
7. `inventory` — Warehouse stock by batch number and expiry date
8. `carts` — Customer or guest carts
9. `cart_items` — Variant quantities in carts
10. `orders` — Customer orders with address and pricing snapshots
11. `order_items` — Purchased items with immutable price & SKU snapshots
12. `payments` — Razorpay transaction records and payment statuses
13. `shipments` — Delivery tracking (Delhivery/BlueDart)
14. `product_reviews` — Verified-purchase ratings and reviews

---

## 🚀 Quick Start Guide

### 1. Install Dependencies

In your terminal, install dependencies for both the backend and frontend:

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment Variables

#### Backend Configuration:
Copy `backend/.env.example` to `backend/.env` and add your database URL & Razorpay keys:
```env
PORT=5000
DATABASE_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres"
JWT_SECRET="your-jwt-secret-key"
RAZORPAY_KEY_ID="rzp_test_your_key_id"
RAZORPAY_KEY_SECRET="your_key_secret"
```

#### Frontend Configuration:
Create `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL="http://localhost:5000/api/v1"
```

### 3. Database Migration & Seeding

Run Prisma migrations to create the 14 tables in your PostgreSQL database, and seed initial products and variants:

```bash
# Inside backend folder:
npx prisma migrate dev --name init
npm run prisma:seed
```

### 4. Run Development Servers

From the root directory:

```bash
# Start Backend REST API (Runs on http://localhost:5000)
npm run dev:backend

# In a second terminal, start Next.js Storefront (Runs on http://localhost:3000)
npm run dev:frontend
```

---

## 🧪 Running Tests

To run the Vitest test suite for cart totals, shipping rules, and inventory reservation logic:

```bash
npm run test:backend
```

---

## 📜 License
Proprietary — Nutty Girl E-Commerce.
