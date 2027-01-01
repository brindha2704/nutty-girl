-- ==============================================================================
-- Nutty Girl — Clean Setup: 10 Products with Indian Rupee Prices (₹ / INR)
-- No origin_country • Clean schema • Full 10 products & 29 variants
-- ==============================================================================

-- 1. DROP EXISTING PRODUCT & INVENTORY TABLES CLEANLY
DROP TABLE IF EXISTS "inventory" CASCADE;
DROP TABLE IF EXISTS "product_images" CASCADE;
DROP TABLE IF EXISTS "product_variants" CASCADE;
DROP TABLE IF EXISTS "products" CASCADE;

-- 2. CREATE CATEGORIES TABLE (IF NOT EXISTS)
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

-- 3. CREATE PRODUCTS TABLE (NO origin_country)
CREATE TABLE "products" (
    "id" BIGSERIAL PRIMARY KEY,
    "category_id" BIGINT NOT NULL REFERENCES "categories"("id") ON DELETE RESTRICT,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL UNIQUE,
    "short_description" TEXT,
    "description" TEXT,
    "brand" TEXT DEFAULT 'Nutty Girl',
    "food_type" TEXT DEFAULT 'Vegetarian',
    "is_organic" BOOLEAN NOT NULL DEFAULT false,
    "attributes" JSONB NOT NULL DEFAULT '{}'::jsonb,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. CREATE PRODUCT VARIANTS TABLE (WITH price_inr & mrp_inr in ₹)
CREATE TABLE "product_variants" (
    "id" BIGSERIAL PRIMARY KEY,
    "product_id" BIGINT NOT NULL REFERENCES "products"("id") ON DELETE CASCADE,
    "sku" TEXT NOT NULL UNIQUE,
    "pack_label" TEXT NOT NULL,
    "pack_size_grams" INTEGER NOT NULL,
    "net_weight_grams" INTEGER,
    "package_type" TEXT,
    "price_inr" INTEGER NOT NULL,
    "mrp_inr" INTEGER NOT NULL,
    "price_cents" BIGINT NOT NULL,
    "mrp_cents" BIGINT NOT NULL,
    "currency" CHAR(3) NOT NULL DEFAULT 'INR',
    "barcode" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5. CREATE PRODUCT IMAGES TABLE
CREATE TABLE "product_images" (
    "id" BIGSERIAL PRIMARY KEY,
    "product_id" BIGINT NOT NULL REFERENCES "products"("id") ON DELETE CASCADE,
    "variant_id" BIGINT REFERENCES "product_variants"("id") ON DELETE SET NULL,
    "url" TEXT NOT NULL,
    "alt_text" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6. CREATE INVENTORY TABLE
CREATE TABLE "inventory" (
    "id" BIGSERIAL PRIMARY KEY,
    "variant_id" BIGINT NOT NULL REFERENCES "product_variants"("id") ON DELETE CASCADE,
    "warehouse_code" TEXT NOT NULL,
    "batch_number" TEXT NOT NULL,
    "available_qty" INTEGER NOT NULL DEFAULT 0,
    "reserved_qty" INTEGER NOT NULL DEFAULT 0,
    "manufactured_date" DATE,
    "expiry_date" DATE,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 7. RE-ATTACH FOREIGN KEYS FOR CART_ITEMS & ORDER_ITEMS IF THEY EXIST
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'cart_items') THEN
        ALTER TABLE "cart_items" DROP CONSTRAINT IF EXISTS "cart_items_variant_id_fkey";
        ALTER TABLE "cart_items" ADD CONSTRAINT "cart_items_variant_id_fkey" FOREIGN KEY ("variant_id") REFERENCES "product_variants"("id") ON DELETE CASCADE;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'order_items') THEN
        ALTER TABLE "order_items" DROP CONSTRAINT IF EXISTS "order_items_product_id_fkey";
        ALTER TABLE "order_items" DROP CONSTRAINT IF EXISTS "order_items_variant_id_fkey";
        ALTER TABLE "order_items" ADD CONSTRAINT "order_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE RESTRICT;
        ALTER TABLE "order_items" ADD CONSTRAINT "order_items_variant_id_fkey" FOREIGN KEY ("variant_id") REFERENCES "product_variants"("id") ON DELETE RESTRICT;
    END IF;
END $$;

-- 8. AUTO-SYNC TRIGGER (price_inr ₹ <-> price_cents paise)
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

-- 9. SEED CATEGORIES
INSERT INTO "categories" ("name", "slug", "description", "image_url")
VALUES 
    ('Artisanal Nuts', 'nuts', 'Single-origin, slow-roasted, and raw unsalted premier tree nuts.', 'assets/prod-almonds.jpg'),
    ('Super Seeds', 'seeds', 'Raw, nutrient-dense super seeds rich in Omega-3 and minerals.', 'assets/prod-chia-seeds.jpg'),
    ('Sun-Dried Fruits', 'dryfruits', 'Zero added sugar, sun-ripened and succulent dried fruits.', 'assets/prod-medjool-dates.jpg')
ON CONFLICT ("slug") DO UPDATE SET 
    "name" = EXCLUDED."name",
    "description" = EXCLUDED."description",
    "image_url" = EXCLUDED."image_url";

-- 10. SEED ALL 10 PRODUCTS (NO origin_country)
INSERT INTO "products" ("category_id", "title", "slug", "short_description", "description", "brand", "food_type", "is_organic")
SELECT c.id, 'Almond Reserve', 'california-almonds', 'Crisp California nonpareil almonds rich in Vitamin E and plant protein.', 'Sourced from the pristine valleys of California. Our nonpareil almonds are hand-graded, naturally sweet, and packed with 21g plant protein and 12g fiber.', 'Nutty Girl', 'Vegetarian', true
FROM "categories" c WHERE c.slug = 'nuts'
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "products" ("category_id", "title", "slug", "short_description", "description", "brand", "food_type", "is_organic")
SELECT c.id, 'Royal Cashews', 'jumbo-cashews', 'Creamy whole king-size W180 cashews gently roasted without oil.', 'Known as the King of Cashews. Giant W180 grade cashews slow-roasted to golden perfection without oil, packed with magnesium and healthy fats.', 'Nutty Girl', 'Vegetarian', false
FROM "categories" c WHERE c.slug = 'nuts'
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "products" ("category_id", "title", "slug", "short_description", "description", "brand", "food_type", "is_organic")
SELECT c.id, 'Walnut Halves', 'kashmiri-walnuts', 'Buttery snow-white & amber walnut halves packed with Omega-3.', 'High-altitude Kashmiri orchard harvest. Naturally sweet, buttery halves loaded with 9g plant Omega-3 ALA and 15g protein per serving.', 'Nutty Girl', 'Vegetarian', true
FROM "categories" c WHERE c.slug = 'nuts'
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "products" ("category_id", "title", "slug", "short_description", "description", "brand", "food_type", "is_organic")
SELECT c.id, 'Green Pistachios', 'green-pistachios', 'Naturally open emerald pistachios kissed with Himalayan sea salt.', 'Sun-ripened, naturally opened emerald green pistachios lightly roasted and dusted with pure mineral-rich Himalayan pink salt.', 'Nutty Girl', 'Vegetarian', false
FROM "categories" c WHERE c.slug = 'nuts'
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "products" ("category_id", "title", "slug", "short_description", "description", "brand", "food_type", "is_organic")
SELECT c.id, 'Pumpkin Pepitas', 'pumpkin-seeds', 'Vibrant green AAA pepitas paired with raw hulled sunflower seeds.', 'Vibrant dark green AAA pumpkin pepitas with crisp sunflower seeds. Rich in elemental zinc, magnesium, and 30g plant protein.', 'Nutty Girl', 'Vegetarian', true
FROM "categories" c WHERE c.slug = 'seeds'
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "products" ("category_id", "title", "slug", "short_description", "description", "brand", "food_type", "is_organic")
SELECT c.id, 'Chia & Flax Blend', 'chia-flax-seeds', 'Raw black chia seeds & golden flax duo for oats and smoothies.', 'Certified organic black chia seeds and nutty golden flaxseeds. Delivers 34g dietary fiber and optimal soluble fiber for digestive health.', 'Nutty Girl', 'Vegetarian', true
FROM "categories" c WHERE c.slug = 'seeds'
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "products" ("category_id", "title", "slug", "short_description", "description", "brand", "food_type", "is_organic")
SELECT c.id, 'Medjool Dates & Figs', 'medjool-dates-figs', 'Caramel-soft jumbo Medjool dates & honey-sweet dried Turkish figs.', 'Caramel-sweet, fleshy jumbo Medjool dates paired with tender Turkish Anjeer (dried figs). Zero added sugar, packed with natural iron and potassium.', 'Nutty Girl', 'Vegetarian', true
FROM "categories" c WHERE c.slug = 'dryfruits'
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "products" ("category_id", "title", "slug", "short_description", "description", "brand", "food_type", "is_organic")
SELECT c.id, 'Apricots & Cranberries', 'apricots-cranberries', 'Sun-dried golden apricots, ruby cranberries, and sweet black raisins.', 'Velvety golden Malatya apricots combined with succulent ruby cranberries and seedless black raisins. High in Vitamin A and cellular antioxidants.', 'Nutty Girl', 'Vegetarian', true
FROM "categories" c WHERE c.slug = 'dryfruits'
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "products" ("category_id", "title", "slug", "short_description", "description", "brand", "food_type", "is_organic")
SELECT c.id, 'Rosemary Trail Trio', 'rosemary-mixed-nuts', 'Almonds, cashews, pecans & hazelnuts slow-roasted with fresh rosemary.', 'Chef signature hearth roast featuring almonds, cashews, pecans, and hazelnuts gently tossed in extra virgin olive oil, sea salt, and fresh garden rosemary.', 'Nutty Girl', 'Vegetarian', false
FROM "categories" c WHERE c.slug = 'nuts'
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "products" ("category_id", "title", "slug", "short_description", "description", "brand", "food_type", "is_organic")
SELECT c.id, 'Ruby Dried Cranberries', 'ruby-cranberries', 'Tart-sweet whole sun-dried cranberries ideal for trail mixes and salads.', 'Whole sun-dried tart ruby cranberries infused with mild apple juice sweetness. Rich in proanthocyanidins and Vitamin C.', 'Nutty Girl', 'Vegetarian', true
FROM "categories" c WHERE c.slug = 'dryfruits'
ON CONFLICT ("slug") DO NOTHING;

-- 11. SEED ALL 29 VARIANTS WITH INDIAN RUPEE PRICES (₹)
-- Almond Reserve (₹450 / ₹850 / ₹1,550)
INSERT INTO "product_variants" ("product_id", "sku", "pack_label", "pack_size_grams", "price_inr", "mrp_inr", "price_cents", "mrp_cents", "currency")
SELECT p.id, 'NG-ALM-250G', '250g Pouch', 250, 450, 520, 45000, 52000, 'INR' FROM "products" p WHERE p.slug = 'california-almonds';
INSERT INTO "product_variants" ("product_id", "sku", "pack_label", "pack_size_grams", "price_inr", "mrp_inr", "price_cents", "mrp_cents", "currency")
SELECT p.id, 'NG-ALM-500G', '500g Jar', 500, 850, 980, 85000, 98000, 'INR' FROM "products" p WHERE p.slug = 'california-almonds';
INSERT INTO "product_variants" ("product_id", "sku", "pack_label", "pack_size_grams", "price_inr", "mrp_inr", "price_cents", "mrp_cents", "currency")
SELECT p.id, 'NG-ALM-1KG', '1kg Family Pack', 1000, 1550, 1800, 155000, 180000, 'INR' FROM "products" p WHERE p.slug = 'california-almonds';

-- Royal Cashews (₹550 / ₹1,050 / ₹1,950)
INSERT INTO "product_variants" ("product_id", "sku", "pack_label", "pack_size_grams", "price_inr", "mrp_inr", "price_cents", "mrp_cents", "currency")
SELECT p.id, 'NG-CSH-250G', '250g Pouch', 250, 550, 650, 55000, 65000, 'INR' FROM "products" p WHERE p.slug = 'jumbo-cashews';
INSERT INTO "product_variants" ("product_id", "sku", "pack_label", "pack_size_grams", "price_inr", "mrp_inr", "price_cents", "mrp_cents", "currency")
SELECT p.id, 'NG-CSH-500G', '500g Jar', 500, 1050, 1250, 105000, 125000, 'INR' FROM "products" p WHERE p.slug = 'jumbo-cashews';
INSERT INTO "product_variants" ("product_id", "sku", "pack_label", "pack_size_grams", "price_inr", "mrp_inr", "price_cents", "mrp_cents", "currency")
SELECT p.id, 'NG-CSH-1KG', '1kg Family Pack', 1000, 1950, 2300, 195000, 230000, 'INR' FROM "products" p WHERE p.slug = 'jumbo-cashews';

-- Walnut Halves (₹580 / ₹1,100 / ₹2,050)
INSERT INTO "product_variants" ("product_id", "sku", "pack_label", "pack_size_grams", "price_inr", "mrp_inr", "price_cents", "mrp_cents", "currency")
SELECT p.id, 'NG-WAL-250G', '250g Pouch', 250, 580, 690, 58000, 69000, 'INR' FROM "products" p WHERE p.slug = 'kashmiri-walnuts';
INSERT INTO "product_variants" ("product_id", "sku", "pack_label", "pack_size_grams", "price_inr", "mrp_inr", "price_cents", "mrp_cents", "currency")
SELECT p.id, 'NG-WAL-500G', '500g Jar', 500, 1100, 1300, 110000, 130000, 'INR' FROM "products" p WHERE p.slug = 'kashmiri-walnuts';
INSERT INTO "product_variants" ("product_id", "sku", "pack_label", "pack_size_grams", "price_inr", "mrp_inr", "price_cents", "mrp_cents", "currency")
SELECT p.id, 'NG-WAL-1KG', '1kg Family Pack', 1000, 2050, 2450, 205000, 245000, 'INR' FROM "products" p WHERE p.slug = 'kashmiri-walnuts';

-- Green Pistachios (₹620 / ₹1,180 / ₹2,200)
INSERT INTO "product_variants" ("product_id", "sku", "pack_label", "pack_size_grams", "price_inr", "mrp_inr", "price_cents", "mrp_cents", "currency")
SELECT p.id, 'NG-PIS-250G', '250g Pouch', 250, 620, 750, 62000, 75000, 'INR' FROM "products" p WHERE p.slug = 'green-pistachios';
INSERT INTO "product_variants" ("product_id", "sku", "pack_label", "pack_size_grams", "price_inr", "mrp_inr", "price_cents", "mrp_cents", "currency")
SELECT p.id, 'NG-PIS-500G', '500g Jar', 500, 1180, 1450, 118000, 145000, 'INR' FROM "products" p WHERE p.slug = 'green-pistachios';
INSERT INTO "product_variants" ("product_id", "sku", "pack_label", "pack_size_grams", "price_inr", "mrp_inr", "price_cents", "mrp_cents", "currency")
SELECT p.id, 'NG-PIS-1KG', '1kg Family Pack', 1000, 2200, 2700, 220000, 270000, 'INR' FROM "products" p WHERE p.slug = 'green-pistachios';

-- Pumpkin Pepitas (₹350 / ₹650 / ₹1,200)
INSERT INTO "product_variants" ("product_id", "sku", "pack_label", "pack_size_grams", "price_inr", "mrp_inr", "price_cents", "mrp_cents", "currency")
SELECT p.id, 'NG-PUM-250G', '250g Pouch', 250, 350, 420, 35000, 42000, 'INR' FROM "products" p WHERE p.slug = 'pumpkin-seeds';
INSERT INTO "product_variants" ("product_id", "sku", "pack_label", "pack_size_grams", "price_inr", "mrp_inr", "price_cents", "mrp_cents", "currency")
SELECT p.id, 'NG-PUM-500G', '500g Jar', 500, 650, 790, 65000, 79000, 'INR' FROM "products" p WHERE p.slug = 'pumpkin-seeds';
INSERT INTO "product_variants" ("product_id", "sku", "pack_label", "pack_size_grams", "price_inr", "mrp_inr", "price_cents", "mrp_cents", "currency")
SELECT p.id, 'NG-PUM-1KG', '1kg Family Pack', 1000, 1200, 1450, 120000, 145000, 'INR' FROM "products" p WHERE p.slug = 'pumpkin-seeds';

-- Chia & Flax Blend (₹320 / ₹590 / ₹1,080)
INSERT INTO "product_variants" ("product_id", "sku", "pack_label", "pack_size_grams", "price_inr", "mrp_inr", "price_cents", "mrp_cents", "currency")
SELECT p.id, 'NG-CHI-250G', '250g Pouch', 250, 320, 390, 32000, 39000, 'INR' FROM "products" p WHERE p.slug = 'chia-flax-seeds';
INSERT INTO "product_variants" ("product_id", "sku", "pack_label", "pack_size_grams", "price_inr", "mrp_inr", "price_cents", "mrp_cents", "currency")
SELECT p.id, 'NG-CHI-500G', '500g Jar', 500, 590, 690, 59000, 69000, 'INR' FROM "products" p WHERE p.slug = 'chia-flax-seeds';
INSERT INTO "product_variants" ("product_id", "sku", "pack_label", "pack_size_grams", "price_inr", "mrp_inr", "price_cents", "mrp_cents", "currency")
SELECT p.id, 'NG-CHI-1KG', '1kg Family Pack', 1000, 1080, 1290, 108000, 129000, 'INR' FROM "products" p WHERE p.slug = 'chia-flax-seeds';

-- Medjool Dates & Figs (₹480 / ₹920 / ₹1,750)
INSERT INTO "product_variants" ("product_id", "sku", "pack_label", "pack_size_grams", "price_inr", "mrp_inr", "price_cents", "mrp_cents", "currency")
SELECT p.id, 'NG-DAT-250G', '250g Pouch', 250, 480, 580, 48000, 58000, 'INR' FROM "products" p WHERE p.slug = 'medjool-dates-figs';
INSERT INTO "product_variants" ("product_id", "sku", "pack_label", "pack_size_grams", "price_inr", "mrp_inr", "price_cents", "mrp_cents", "currency")
SELECT p.id, 'NG-DAT-500G', '500g Jar', 500, 920, 1100, 92000, 110000, 'INR' FROM "products" p WHERE p.slug = 'medjool-dates-figs';
INSERT INTO "product_variants" ("product_id", "sku", "pack_label", "pack_size_grams", "price_inr", "mrp_inr", "price_cents", "mrp_cents", "currency")
SELECT p.id, 'NG-DAT-1KG', '1kg Family Pack', 1000, 1750, 2100, 175000, 210000, 'INR' FROM "products" p WHERE p.slug = 'medjool-dates-figs';

-- Apricots & Cranberries (₹450 / ₹850 / ₹1,550)
INSERT INTO "product_variants" ("product_id", "sku", "pack_label", "pack_size_grams", "price_inr", "mrp_inr", "price_cents", "mrp_cents", "currency")
SELECT p.id, 'NG-APR-250G', '250g Pouch', 250, 450, 550, 45000, 55000, 'INR' FROM "products" p WHERE p.slug = 'apricots-cranberries';
INSERT INTO "product_variants" ("product_id", "sku", "pack_label", "pack_size_grams", "price_inr", "mrp_inr", "price_cents", "mrp_cents", "currency")
SELECT p.id, 'NG-APR-500G', '500g Jar', 500, 850, 1050, 85000, 105000, 'INR' FROM "products" p WHERE p.slug = 'apricots-cranberries';
INSERT INTO "product_variants" ("product_id", "sku", "pack_label", "pack_size_grams", "price_inr", "mrp_inr", "price_cents", "mrp_cents", "currency")
SELECT p.id, 'NG-APR-1KG', '1kg Family Pack', 1000, 1550, 1900, 155000, 190000, 'INR' FROM "products" p WHERE p.slug = 'apricots-cranberries';

-- Rosemary Trail Trio (₹590 / ₹1,100)
INSERT INTO "product_variants" ("product_id", "sku", "pack_label", "pack_size_grams", "price_inr", "mrp_inr", "price_cents", "mrp_cents", "currency")
SELECT p.id, 'NG-ROS-240G', '240g Glass Jar', 240, 590, 720, 59000, 72000, 'INR' FROM "products" p WHERE p.slug = 'rosemary-mixed-nuts';
INSERT INTO "product_variants" ("product_id", "sku", "pack_label", "pack_size_grams", "price_inr", "mrp_inr", "price_cents", "mrp_cents", "currency")
SELECT p.id, 'NG-ROS-480G', '480g Jar', 480, 1100, 1350, 110000, 135000, 'INR' FROM "products" p WHERE p.slug = 'rosemary-mixed-nuts';

-- Ruby Dried Cranberries (₹350 / ₹650 / ₹1,200)
INSERT INTO "product_variants" ("product_id", "sku", "pack_label", "pack_size_grams", "price_inr", "mrp_inr", "price_cents", "mrp_cents", "currency")
SELECT p.id, 'NG-CRN-250G', '250g Pouch', 250, 350, 420, 35000, 42000, 'INR' FROM "products" p WHERE p.slug = 'ruby-cranberries';
INSERT INTO "product_variants" ("product_id", "sku", "pack_label", "pack_size_grams", "price_inr", "mrp_inr", "price_cents", "mrp_cents", "currency")
SELECT p.id, 'NG-CRN-500G', '500g Jar', 500, 650, 790, 65000, 79000, 'INR' FROM "products" p WHERE p.slug = 'ruby-cranberries';
INSERT INTO "product_variants" ("product_id", "sku", "pack_label", "pack_size_grams", "price_inr", "mrp_inr", "price_cents", "mrp_cents", "currency")
SELECT p.id, 'NG-CRN-1KG', '1kg Family Pack', 1000, 1200, 1450, 120000, 145000, 'INR' FROM "products" p WHERE p.slug = 'ruby-cranberries';

-- 12. SEED IMAGES
INSERT INTO "product_images" ("product_id", "url", "alt_text", "sort_order")
SELECT p.id, 'assets/prod-almonds.jpg', 'Almond Reserve', 0 FROM "products" p WHERE p.slug = 'california-almonds';
INSERT INTO "product_images" ("product_id", "url", "alt_text", "sort_order")
SELECT p.id, 'assets/prod-cashews.jpg', 'Royal Cashews', 0 FROM "products" p WHERE p.slug = 'jumbo-cashews';
INSERT INTO "product_images" ("product_id", "url", "alt_text", "sort_order")
SELECT p.id, 'assets/prod-walnuts.jpg', 'Walnut Halves', 0 FROM "products" p WHERE p.slug = 'kashmiri-walnuts';
INSERT INTO "product_images" ("product_id", "url", "alt_text", "sort_order")
SELECT p.id, 'assets/prod-pistachios.jpg', 'Green Pistachios', 0 FROM "products" p WHERE p.slug = 'green-pistachios';
INSERT INTO "product_images" ("product_id", "url", "alt_text", "sort_order")
SELECT p.id, 'assets/prod-pumpkin-seeds.jpg', 'Pumpkin Pepitas', 0 FROM "products" p WHERE p.slug = 'pumpkin-seeds';
INSERT INTO "product_images" ("product_id", "url", "alt_text", "sort_order")
SELECT p.id, 'assets/prod-chia-seeds.jpg', 'Chia & Flax Blend', 0 FROM "products" p WHERE p.slug = 'chia-flax-seeds';
INSERT INTO "product_images" ("product_id", "url", "alt_text", "sort_order")
SELECT p.id, 'assets/prod-medjool-dates.jpg', 'Medjool Dates & Figs', 0 FROM "products" p WHERE p.slug = 'medjool-dates-figs';
INSERT INTO "product_images" ("product_id", "url", "alt_text", "sort_order")
SELECT p.id, 'assets/prod-apricots.jpg', 'Apricots & Cranberries', 0 FROM "products" p WHERE p.slug = 'apricots-cranberries';
INSERT INTO "product_images" ("product_id", "url", "alt_text", "sort_order")
SELECT p.id, 'assets/prod-mixed-nuts.jpg', 'Rosemary Trail Trio', 0 FROM "products" p WHERE p.slug = 'rosemary-mixed-nuts';
INSERT INTO "product_images" ("product_id", "url", "alt_text", "sort_order")
SELECT p.id, 'assets/prod-cranberries.jpg', 'Ruby Dried Cranberries', 0 FROM "products" p WHERE p.slug = 'ruby-cranberries';

-- 13. SEED INVENTORY (100 units for each variant)
INSERT INTO "inventory" ("variant_id", "warehouse_code", "batch_number", "available_qty")
SELECT v.id, 'WH-MUMBAI-01', 'BATCH-2026-001', 100
FROM "product_variants" v;
