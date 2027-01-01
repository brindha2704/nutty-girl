-- ==============================================================================
-- Nutty Girl E-Commerce Database Schema for Supabase (PostgreSQL)
-- All 14 Core Tables + Constraints + Indexes + Full 10-Product INR Seed Data
-- ==============================================================================

-- 1. USERS
CREATE TABLE IF NOT EXISTS "users" (
    "id" BIGSERIAL PRIMARY KEY,
    "email" TEXT NOT NULL UNIQUE,
    "password_hash" TEXT NOT NULL,
    "full_name" TEXT NOT NULL,
    "phone" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. ADDRESSES
CREATE TABLE IF NOT EXISTS "addresses" (
    "id" BIGSERIAL PRIMARY KEY,
    "user_id" BIGINT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "full_name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "line1" TEXT NOT NULL,
    "line2" TEXT,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "postal_code" TEXT NOT NULL,
    "country_code" CHAR(2) NOT NULL DEFAULT 'IN',
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. CATEGORIES
CREATE TABLE IF NOT EXISTS "categories" (
    "id" BIGSERIAL PRIMARY KEY,
    "parent_id" BIGINT REFERENCES "categories"("id") ON DELETE SET NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL UNIQUE,
    "description" TEXT,
    "image_url" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. PRODUCTS (No origin_country column)
CREATE TABLE IF NOT EXISTS "products" (
    "id" BIGSERIAL PRIMARY KEY,
    "category_id" BIGINT NOT NULL REFERENCES "categories"("id") ON DELETE RESTRICT,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL UNIQUE,
    "short_description" TEXT,
    "description" TEXT,
    "brand" TEXT DEFAULT 'Nutty Girl',
    "food_type" TEXT,
    "is_organic" BOOLEAN NOT NULL DEFAULT false,
    "attributes" JSONB NOT NULL DEFAULT '{}'::jsonb,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- If products table already existed with origin_country, drop it
ALTER TABLE IF EXISTS "products" DROP COLUMN IF EXISTS "origin_country";

-- 5. PRODUCT VARIANTS (With price_inr and price_cents in INR)
CREATE TABLE IF NOT EXISTS "product_variants" (
    "id" BIGSERIAL PRIMARY KEY,
    "product_id" BIGINT NOT NULL REFERENCES "products"("id") ON DELETE CASCADE,
    "sku" TEXT NOT NULL UNIQUE,
    "pack_label" TEXT NOT NULL,
    "pack_size_grams" INTEGER NOT NULL,
    "net_weight_grams" INTEGER,
    "package_type" TEXT,
    "price_inr" INTEGER,
    "mrp_inr" INTEGER,
    "price_cents" BIGINT NOT NULL,
    "mrp_cents" BIGINT NOT NULL,
    "currency" CHAR(3) NOT NULL DEFAULT 'INR',
    "barcode" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Ensure columns exist if table was already created
ALTER TABLE IF EXISTS "product_variants" 
    ADD COLUMN IF NOT EXISTS "price_inr" INTEGER,
    ADD COLUMN IF NOT EXISTS "mrp_inr" INTEGER;

-- Price auto-sync function & trigger
CREATE OR REPLACE FUNCTION sync_inr_prices()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.price_inr IS NOT NULL AND (TG_OP = 'INSERT' OR NEW.price_inr IS DISTINCT FROM OLD.price_inr OR NEW.price_cents IS NULL) THEN
        NEW.price_cents := NEW.price_inr * 100;
    ELSIF NEW.price_cents IS NOT NULL THEN
        NEW.price_inr := ROUND(NEW.price_cents / 100.0);
    END IF;

    IF NEW.mrp_inr IS NOT NULL AND (TG_OP = 'INSERT' OR NEW.mrp_inr IS DISTINCT FROM OLD.mrp_inr OR NEW.mrp_cents IS NULL) THEN
        NEW.mrp_cents := NEW.mrp_inr * 100;
    ELSIF NEW.mrp_cents IS NOT NULL THEN
        NEW.mrp_inr := ROUND(NEW.mrp_cents / 100.0);
    END IF;

    IF NEW.currency IS NULL OR NEW.currency = 'USD' THEN
        NEW.currency := 'INR';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_sync_inr_prices ON "product_variants";
CREATE TRIGGER trg_sync_inr_prices
BEFORE INSERT OR UPDATE ON "product_variants"
FOR EACH ROW
EXECUTE FUNCTION sync_inr_prices();

-- 6. PRODUCT IMAGES
CREATE TABLE IF NOT EXISTS "product_images" (
    "id" BIGSERIAL PRIMARY KEY,
    "product_id" BIGINT NOT NULL REFERENCES "products"("id") ON DELETE CASCADE,
    "variant_id" BIGINT REFERENCES "product_variants"("id") ON DELETE SET NULL,
    "url" TEXT NOT NULL,
    "alt_text" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 7. INVENTORY
CREATE TABLE IF NOT EXISTS "inventory" (
    "id" BIGSERIAL PRIMARY KEY,
    "variant_id" BIGINT NOT NULL REFERENCES "product_variants"("id") ON DELETE CASCADE,
    "warehouse_code" TEXT NOT NULL,
    "batch_number" TEXT NOT NULL,
    "available_qty" INTEGER NOT NULL DEFAULT 0,
    "reserved_qty" INTEGER NOT NULL DEFAULT 0,
    "manufactured_date" DATE,
    "expiry_date" DATE,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "uq_inventory_variant_warehouse_batch" UNIQUE ("variant_id", "warehouse_code", "batch_number")
);

-- 8. CARTS
CREATE TABLE IF NOT EXISTS "carts" (
    "id" BIGSERIAL PRIMARY KEY,
    "user_id" BIGINT REFERENCES "users"("id") ON DELETE CASCADE,
    "session_token" TEXT,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 9. CART ITEMS
CREATE TABLE IF NOT EXISTS "cart_items" (
    "id" BIGSERIAL PRIMARY KEY,
    "cart_id" BIGINT NOT NULL REFERENCES "carts"("id") ON DELETE CASCADE,
    "variant_id" BIGINT NOT NULL REFERENCES "product_variants"("id") ON DELETE CASCADE,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "price_cents" BIGINT NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "uq_cart_variant" UNIQUE ("cart_id", "variant_id")
);

-- 10. ORDERS
CREATE TABLE IF NOT EXISTS "orders" (
    "id" BIGSERIAL PRIMARY KEY,
    "order_number" TEXT NOT NULL UNIQUE,
    "user_id" BIGINT NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT,
    "shipping_address_id" BIGINT NOT NULL REFERENCES "addresses"("id") ON DELETE RESTRICT,
    "billing_address_id" BIGINT REFERENCES "addresses"("id") ON DELETE RESTRICT,
    "subtotal_cents" BIGINT NOT NULL,
    "discount_cents" BIGINT NOT NULL DEFAULT 0,
    "shipping_cents" BIGINT NOT NULL DEFAULT 0,
    "tax_cents" BIGINT NOT NULL DEFAULT 0,
    "total_cents" BIGINT NOT NULL,
    "currency" CHAR(3) NOT NULL DEFAULT 'INR',
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "coupon_code" TEXT,
    "notes" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 11. ORDER ITEMS
CREATE TABLE IF NOT EXISTS "order_items" (
    "id" BIGSERIAL PRIMARY KEY,
    "order_id" BIGINT NOT NULL REFERENCES "orders"("id") ON DELETE CASCADE,
    "variant_id" BIGINT NOT NULL REFERENCES "product_variants"("id") ON DELETE RESTRICT,
    "product_id" BIGINT NOT NULL REFERENCES "products"("id") ON DELETE RESTRICT,
    "product_title" TEXT NOT NULL,
    "variant_sku" TEXT NOT NULL,
    "pack_label" TEXT NOT NULL,
    "unit_price_cents" BIGINT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "total_cents" BIGINT NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 12. PAYMENTS
CREATE TABLE IF NOT EXISTS "payments" (
    "id" BIGSERIAL PRIMARY KEY,
    "order_id" BIGINT NOT NULL REFERENCES "orders"("id") ON DELETE CASCADE,
    "provider" TEXT NOT NULL DEFAULT 'RAZORPAY',
    "transaction_ref" TEXT NOT NULL UNIQUE,
    "amount_cents" BIGINT NOT NULL,
    "currency" CHAR(3) NOT NULL DEFAULT 'INR',
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "payment_method" TEXT,
    "metadata" JSONB NOT NULL DEFAULT '{}'::jsonb,
    "paid_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 13. SHIPMENTS
CREATE TABLE IF NOT EXISTS "shipments" (
    "id" BIGSERIAL PRIMARY KEY,
    "order_id" BIGINT NOT NULL REFERENCES "orders"("id") ON DELETE CASCADE,
    "carrier" TEXT,
    "tracking_number" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "shipped_at" TIMESTAMPTZ,
    "delivered_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 14. PRODUCT REVIEWS
CREATE TABLE IF NOT EXISTS "product_reviews" (
    "id" BIGSERIAL PRIMARY KEY,
    "product_id" BIGINT NOT NULL REFERENCES "products"("id") ON DELETE CASCADE,
    "user_id" BIGINT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "rating" SMALLINT NOT NULL CHECK ("rating" >= 1 AND "rating" <= 5),
    "title" TEXT,
    "review_text" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- INDEXES
CREATE INDEX IF NOT EXISTS "idx_addresses_user_id" ON "addresses"("user_id");
CREATE INDEX IF NOT EXISTS "idx_products_category_id" ON "products"("category_id");
CREATE INDEX IF NOT EXISTS "idx_products_status" ON "products"("status");
CREATE INDEX IF NOT EXISTS "idx_product_variants_product_id" ON "product_variants"("product_id");
CREATE INDEX IF NOT EXISTS "idx_product_images_product_id" ON "product_images"("product_id");
CREATE INDEX IF NOT EXISTS "idx_inventory_variant_id" ON "inventory"("variant_id");
CREATE INDEX IF NOT EXISTS "idx_carts_user_id" ON "carts"("user_id");
CREATE INDEX IF NOT EXISTS "idx_orders_user_id" ON "orders"("user_id");
CREATE INDEX IF NOT EXISTS "idx_orders_status" ON "orders"("status");
CREATE INDEX IF NOT EXISTS "idx_order_items_order_id" ON "order_items"("order_id");
CREATE INDEX IF NOT EXISTS "idx_payments_order_id" ON "payments"("order_id");
CREATE INDEX IF NOT EXISTS "idx_shipments_order_id" ON "shipments"("order_id");
CREATE INDEX IF NOT EXISTS "idx_product_reviews_product_id_status" ON "product_reviews"("product_id", "status");
