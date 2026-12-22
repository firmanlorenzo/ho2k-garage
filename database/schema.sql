-- ═══════════════════════════════════════════════════════════════════════════
-- HO2K Garage — Database Schema (PostgreSQL 14+)
-- Sistem E-Commerce Bengkel Sepeda Motor
-- 14 entitas: USERS, VEHICLES, CATEGORIES, PRODUCTS, CARTS, CART_ITEMS,
--             ORDERS, ORDER_ITEMS, SERVICES, BOOKINGS, REVIEWS,
--             SVC_REVIEWS, NOTIFICATIONS, COUPONS
-- ═══════════════════════════════════════════════════════════════════════════

-- Extension untuk UUID generator
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Hapus tabel lama jika ada (urutan terbalik karena foreign key)
DROP TABLE IF EXISTS svc_reviews CASCADE;
DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS cart_items CASCADE;
DROP TABLE IF EXISTS carts CASCADE;
DROP TABLE IF EXISTS coupons CASCADE;
DROP TABLE IF EXISTS services CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS vehicles CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ─────────────────────────────────────────────────────────────────────────
-- 1. USERS — akun customer, admin, mekanik
-- ─────────────────────────────────────────────────────────────────────────
CREATE TABLE users (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name        VARCHAR(120)  NOT NULL,
    email       VARCHAR(160)  NOT NULL UNIQUE,
    password    VARCHAR(255)  NOT NULL,        -- bcrypt hash
    role        VARCHAR(20)   NOT NULL DEFAULT 'customer'
                  CHECK (role IN ('customer','admin','mekanik')),
    phone       VARCHAR(20),
    is_active   BOOLEAN       NOT NULL DEFAULT true,
    created_at  TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ   NOT NULL DEFAULT now()
);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role  ON users(role);

-- ─────────────────────────────────────────────────────────────────────────
-- 2. VEHICLES — kendaraan milik customer (untuk booking servis)
-- ─────────────────────────────────────────────────────────────────────────
CREATE TABLE vehicles (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    brand         VARCHAR(60)  NOT NULL,
    model         VARCHAR(60)  NOT NULL,
    plate_number  VARCHAR(20)  NOT NULL,
    type          VARCHAR(20)  NOT NULL DEFAULT 'motor'
                    CHECK (type IN ('motor','mobil')),
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX idx_vehicles_user ON vehicles(user_id);

-- ─────────────────────────────────────────────────────────────────────────
-- 3. CATEGORIES — kategori spare parts (self-referencing untuk sub-kategori)
-- ─────────────────────────────────────────────────────────────────────────
CREATE TABLE categories (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name        VARCHAR(80)  NOT NULL,
    slug        VARCHAR(80)  NOT NULL UNIQUE,
    parent_id   UUID REFERENCES categories(id) ON DELETE SET NULL,
    is_active   BOOLEAN      NOT NULL DEFAULT true,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX idx_categories_slug   ON categories(slug);
CREATE INDEX idx_categories_parent ON categories(parent_id);

-- ─────────────────────────────────────────────────────────────────────────
-- 4. PRODUCTS — spare parts motor
-- ─────────────────────────────────────────────────────────────────────────
CREATE TABLE products (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id   UUID REFERENCES categories(id) ON DELETE SET NULL,
    name          VARCHAR(200) NOT NULL,
    description   TEXT,
    price         NUMERIC(12,2) NOT NULL CHECK (price >= 0),
    disc_price    NUMERIC(12,2) CHECK (disc_price >= 0),
    stock         INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    brand         VARCHAR(80),
    image_url     VARCHAR(500),
    rating        NUMERIC(3,2) NOT NULL DEFAULT 0,
    review_count  INTEGER NOT NULL DEFAULT 0,
    sold_count    INTEGER NOT NULL DEFAULT 0,
    is_active     BOOLEAN NOT NULL DEFAULT true,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_name     ON products USING gin (to_tsvector('simple', name));
CREATE INDEX idx_products_brand    ON products(brand);

-- ─────────────────────────────────────────────────────────────────────────
-- 5. CARTS — satu cart aktif per user
-- ─────────────────────────────────────────────────────────────────────────
CREATE TABLE carts (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id     UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ─────────────────────────────────────────────────────────────────────────
-- 6. CART_ITEMS — item di dalam cart
-- ─────────────────────────────────────────────────────────────────────────
CREATE TABLE cart_items (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cart_id     UUID NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
    product_id  UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    quantity    INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    price       NUMERIC(12,2) NOT NULL,   -- snapshot harga saat ditambahkan
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (cart_id, product_id)
);
CREATE INDEX idx_cart_items_cart ON cart_items(cart_id);

-- ─────────────────────────────────────────────────────────────────────────
-- 7. ORDERS — pesanan spare parts
-- ─────────────────────────────────────────────────────────────────────────
CREATE TABLE orders (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    order_number  VARCHAR(40) NOT NULL UNIQUE,
    status        VARCHAR(20) NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending','confirmed','processing','shipped','delivered','cancelled')),
    payment_status VARCHAR(20) NOT NULL DEFAULT 'unpaid'
                    CHECK (payment_status IN ('unpaid','paid','refunded')),
    shipping_address TEXT,
    subtotal      NUMERIC(12,2) NOT NULL DEFAULT 0,
    discount      NUMERIC(12,2) NOT NULL DEFAULT 0,
    total         NUMERIC(12,2) NOT NULL DEFAULT 0,
    coupon_code   VARCHAR(40),
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_orders_user   ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_number ON orders(order_number);

-- ─────────────────────────────────────────────────────────────────────────
-- 8. ORDER_ITEMS — detail item per order
-- ─────────────────────────────────────────────────────────────────────────
CREATE TABLE order_items (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id    UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id  UUID REFERENCES products(id) ON DELETE SET NULL,
    product_name VARCHAR(200) NOT NULL,   -- snapshot nama saat order dibuat
    quantity    INTEGER NOT NULL CHECK (quantity > 0),
    price       NUMERIC(12,2) NOT NULL
);
CREATE INDEX idx_order_items_order ON order_items(order_id);

-- ─────────────────────────────────────────────────────────────────────────
-- 9. SERVICES — layanan servis motor
-- ─────────────────────────────────────────────────────────────────────────
CREATE TABLE services (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name            VARCHAR(150) NOT NULL,
    description     TEXT,
    price           NUMERIC(12,2) NOT NULL CHECK (price >= 0),
    duration_minutes INTEGER NOT NULL DEFAULT 30,
    category        VARCHAR(50),
    rating          NUMERIC(3,2) NOT NULL DEFAULT 0,
    review_count    INTEGER NOT NULL DEFAULT 0,
    is_active       BOOLEAN NOT NULL DEFAULT true,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_services_category ON services(category);

-- ─────────────────────────────────────────────────────────────────────────
-- 10. BOOKINGS — booking jadwal servis
-- ─────────────────────────────────────────────────────────────────────────
CREATE TABLE bookings (
    id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    service_id   UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
    vehicle_id   UUID REFERENCES vehicles(id) ON DELETE SET NULL,
    mechanic_id  UUID REFERENCES users(id) ON DELETE SET NULL,
    booking_date DATE NOT NULL,
    booking_time TIME NOT NULL,
    status       VARCHAR(20) NOT NULL DEFAULT 'pending'
                   CHECK (status IN ('pending','confirmed','in_progress','completed','cancelled')),
    notes        TEXT,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_bookings_user    ON bookings(user_id);
CREATE INDEX idx_bookings_service ON bookings(service_id);
CREATE INDEX idx_bookings_date    ON bookings(booking_date);
CREATE INDEX idx_bookings_status  ON bookings(status);

-- ─────────────────────────────────────────────────────────────────────────
-- 11. REVIEWS — ulasan produk
-- ─────────────────────────────────────────────────────────────────────────
CREATE TABLE reviews (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id  UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    order_id    UUID REFERENCES orders(id) ON DELETE SET NULL,
    rating      INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment     TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, product_id, order_id)
);
CREATE INDEX idx_reviews_product ON reviews(product_id);

-- ─────────────────────────────────────────────────────────────────────────
-- 12. SVC_REVIEWS — ulasan layanan servis
-- ─────────────────────────────────────────────────────────────────────────
CREATE TABLE svc_reviews (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    service_id  UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
    booking_id  UUID REFERENCES bookings(id) ON DELETE SET NULL,
    rating      INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment     TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, service_id, booking_id)
);
CREATE INDEX idx_svc_reviews_service ON svc_reviews(service_id);

-- ─────────────────────────────────────────────────────────────────────────
-- 13. NOTIFICATIONS — notifikasi sistem ke user
-- ─────────────────────────────────────────────────────────────────────────
CREATE TABLE notifications (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title       VARCHAR(150) NOT NULL,
    message     TEXT,
    type        VARCHAR(30) NOT NULL DEFAULT 'info'
                  CHECK (type IN ('info','order','booking','promo','system')),
    is_read     BOOLEAN NOT NULL DEFAULT false,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(user_id, is_read);

-- ─────────────────────────────────────────────────────────────────────────
-- 14. COUPONS — kupon diskon
-- ─────────────────────────────────────────────────────────────────────────
CREATE TABLE coupons (
    id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code         VARCHAR(40) NOT NULL UNIQUE,
    type         VARCHAR(20) NOT NULL DEFAULT 'percent'
                   CHECK (type IN ('percent','fixed')),
    value        NUMERIC(12,2) NOT NULL CHECK (value >= 0),
    min_purchase NUMERIC(12,2) NOT NULL DEFAULT 0,
    usage_limit  INTEGER NOT NULL DEFAULT 100,
    used_count   INTEGER NOT NULL DEFAULT 0,
    is_active    BOOLEAN NOT NULL DEFAULT true,
    valid_from   TIMESTAMPTZ NOT NULL DEFAULT now(),
    valid_until  TIMESTAMPTZ,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_coupons_code ON coupons(code);

-- ═══════════════════════════════════════════════════════════════════════════
-- TRIGGERS — auto-update updated_at
-- ═══════════════════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION trigger_set_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_timestamp_users
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

CREATE TRIGGER set_timestamp_products
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

CREATE TRIGGER set_timestamp_orders
  BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

CREATE TRIGGER set_timestamp_services
  BEFORE UPDATE ON services
  FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

CREATE TRIGGER set_timestamp_bookings
  BEFORE UPDATE ON bookings
  FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

-- ═══════════════════════════════════════════════════════════════════════════
-- TRIGGER — auto-update rating produk setiap kali ada review baru
-- ═══════════════════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION update_product_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE products SET
    rating = (SELECT COALESCE(AVG(rating),0) FROM reviews WHERE product_id = NEW.product_id),
    review_count = (SELECT COUNT(*) FROM reviews WHERE product_id = NEW.product_id)
  WHERE id = NEW.product_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_product_rating
  AFTER INSERT OR UPDATE ON reviews
  FOR EACH ROW EXECUTE FUNCTION update_product_rating();

-- ═══════════════════════════════════════════════════════════════════════════
-- TRIGGER — auto-update rating servis setiap kali ada svc_review baru
-- ═══════════════════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION update_service_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE services SET
    rating = (SELECT COALESCE(AVG(rating),0) FROM svc_reviews WHERE service_id = NEW.service_id),
    review_count = (SELECT COUNT(*) FROM svc_reviews WHERE service_id = NEW.service_id)
  WHERE id = NEW.service_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_service_rating
  AFTER INSERT OR UPDATE ON svc_reviews
  FOR EACH ROW EXECUTE FUNCTION update_service_rating();

-- ═══════════════════════════════════════════════════════════════════════════
-- DONE — Jalankan seed.sql setelah ini untuk mengisi data contoh
-- ═══════════════════════════════════════════════════════════════════════════
