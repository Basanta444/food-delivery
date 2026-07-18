/*
# Food Delivery App Schema

## Overview
Single-tenant food delivery app. No sign-in required — users browse restaurants,
add items to cart, and place orders. All data is intentionally public/shared.

## New Tables

### restaurants
- `id` (uuid, pk)
- `name` (text) — restaurant name
- `description` (text) — short tagline
- `cuisine` (text) — cuisine type e.g. "Italian"
- `rating` (numeric) — average rating 0-5
- `review_count` (int) — number of reviews
- `delivery_fee` (numeric) — flat delivery fee in dollars
- `delivery_time_min` (int) — min delivery minutes
- `delivery_time_max` (int) — max delivery minutes
- `price_level` (int) — 1-3 ($ to $$$)
- `image_url` (text) — hero image URL
- `is_featured` (boolean) — show on home featured row
- `is_popular` (boolean) — show in popular row
- `created_at` (timestamptz)

### categories
- `id` (uuid, pk)
- `name` (text) — category name e.g. "Burgers"
- `icon` (text) — emoji or icon name
- `image_url` (text) — category image
- `sort_order` (int) — display order

### menu_items
- `id` (uuid, pk)
- `restaurant_id` (uuid, fk -> restaurants)
- `name` (text)
- `description` (text)
- `price` (numeric) — price in dollars
- `image_url` (text)
- `category` (text) — section within menu e.g. "Mains"
- `is_popular` (boolean) — chef's recommendation flag
- `created_at` (timestamptz)

### orders
- `id` (uuid, pk)
- `restaurant_id` (uuid, fk -> restaurants)
- `restaurant_name` (text) — denormalized for display
- `status` (text) — pending, preparing, delivering, delivered
- `subtotal` (numeric)
- `delivery_fee` (numeric)
- `total` (numeric)
- `delivery_address` (text)
- `customer_name` (text)
- `customer_phone` (text)
- `notes` (text)
- `items_count` (int)
- `created_at` (timestamptz)

### order_items
- `id` (uuid, pk)
- `order_id` (uuid, fk -> orders on delete cascade)
- `menu_item_id` (uuid)
- `name` (text) — denormalized
- `price` (numeric) — denormalized
- `quantity` (int)
- `image_url` (text)

## Security
- RLS enabled on all tables.
- All tables use `TO anon, authenticated` with `USING (true)` / `WITH CHECK (true)`
  because this is a single-tenant public app with no sign-in.
*/

-- Restaurants
CREATE TABLE IF NOT EXISTS restaurants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  cuisine text NOT NULL DEFAULT '',
  rating numeric(2,1) NOT NULL DEFAULT 0,
  review_count integer NOT NULL DEFAULT 0,
  delivery_fee numeric(6,2) NOT NULL DEFAULT 0,
  delivery_time_min integer NOT NULL DEFAULT 15,
  delivery_time_max integer NOT NULL DEFAULT 30,
  price_level integer NOT NULL DEFAULT 1,
  image_url text NOT NULL DEFAULT '',
  is_featured boolean NOT NULL DEFAULT false,
  is_popular boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_restaurants" ON restaurants;
CREATE POLICY "anon_select_restaurants" ON restaurants FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_restaurants" ON restaurants;
CREATE POLICY "anon_insert_restaurants" ON restaurants FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_restaurants" ON restaurants;
CREATE POLICY "anon_update_restaurants" ON restaurants FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_restaurants" ON restaurants;
CREATE POLICY "anon_delete_restaurants" ON restaurants FOR DELETE
  TO anon, authenticated USING (true);

-- Categories
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  icon text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0
);
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_categories" ON categories;
CREATE POLICY "anon_select_categories" ON categories FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_categories" ON categories;
CREATE POLICY "anon_insert_categories" ON categories FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_categories" ON categories;
CREATE POLICY "anon_update_categories" ON categories FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_categories" ON categories;
CREATE POLICY "anon_delete_categories" ON categories FOR DELETE
  TO anon, authenticated USING (true);

-- Menu items
CREATE TABLE IF NOT EXISTS menu_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  price numeric(6,2) NOT NULL DEFAULT 0,
  image_url text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'Mains',
  is_popular boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_menu_items" ON menu_items;
CREATE POLICY "anon_select_menu_items" ON menu_items FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_menu_items" ON menu_items;
CREATE POLICY "anon_insert_menu_items" ON menu_items FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_menu_items" ON menu_items;
CREATE POLICY "anon_update_menu_items" ON menu_items FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_menu_items" ON menu_items;
CREATE POLICY "anon_delete_menu_items" ON menu_items FOR DELETE
  TO anon, authenticated USING (true);

-- Orders
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  restaurant_name text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending',
  subtotal numeric(8,2) NOT NULL DEFAULT 0,
  delivery_fee numeric(6,2) NOT NULL DEFAULT 0,
  total numeric(8,2) NOT NULL DEFAULT 0,
  delivery_address text NOT NULL DEFAULT '',
  customer_name text NOT NULL DEFAULT '',
  customer_phone text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  items_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_orders" ON orders;
CREATE POLICY "anon_select_orders" ON orders FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_orders" ON orders;
CREATE POLICY "anon_insert_orders" ON orders FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_orders" ON orders;
CREATE POLICY "anon_update_orders" ON orders FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_orders" ON orders;
CREATE POLICY "anon_delete_orders" ON orders FOR DELETE
  TO anon, authenticated USING (true);

-- Order items
CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  menu_item_id uuid,
  name text NOT NULL DEFAULT '',
  price numeric(6,2) NOT NULL DEFAULT 0,
  quantity integer NOT NULL DEFAULT 1,
  image_url text NOT NULL DEFAULT ''
);
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_order_items" ON order_items;
CREATE POLICY "anon_select_order_items" ON order_items FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_order_items" ON order_items;
CREATE POLICY "anon_insert_order_items" ON order_items FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_order_items" ON order_items;
CREATE POLICY "anon_update_order_items" ON order_items FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_order_items" ON order_items;
CREATE POLICY "anon_delete_order_items" ON order_items FOR DELETE
  TO anon, authenticated USING (true);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_menu_items_restaurant ON menu_items(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
