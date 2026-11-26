-- ============================================================================
-- Sunil Kirana Store - Turnkey Supabase Setup Script
-- Run this ENTIRE script in your Supabase Project -> SQL Editor
-- It sets up:
--   1. Categories, Products, and Admin Users tables
--   2. Storage Bucket ('product-images') with 5MB upload limit
--   3. Row Level Security (RLS) policies for least-privilege security
--   4. Seed data (15 department aisles + sample kirana inventory)
--   5. Admin grant instructions
-- ============================================================================

-- ============================================================================
-- Sunil Kirana Store - Database Schema & Security Migration
-- Developed for Sunil Kirana Store (Salempur, Uttar Pradesh)
-- Note: Absolutely NO price, MRP, discount, or payment fields are included.
-- ============================================================================

-- 1. Create categories table
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL CHECK (char_length(btrim(name)) > 0),
    slug TEXT NOT NULL UNIQUE CHECK (char_length(btrim(slug)) > 0),
    description TEXT,
    icon_name TEXT DEFAULT 'Wheat',
    image_path TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2. Create products table
-- category_id has ON DELETE RESTRICT to prevent accidental orphan products
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL CHECK (char_length(btrim(name)) > 0),
    slug TEXT NOT NULL UNIQUE CHECK (char_length(btrim(slug)) > 0),
    description TEXT,
    category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
    brand TEXT,
    pack_size TEXT,
    variants TEXT[] NOT NULL DEFAULT '{}',
    subcategory TEXT,
    search_keywords TEXT[] NOT NULL DEFAULT '{}',
    image_path TEXT,
    is_featured BOOLEAN NOT NULL DEFAULT false,
    is_active BOOLEAN NOT NULL DEFAULT false,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. Create admin_users allowlist table
-- Explicitly restricted to authorized store administrators
CREATE TABLE IF NOT EXISTS public.admin_users (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL CHECK (char_length(btrim(email)) > 0),
    role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4. Create Indexes for performant querying
CREATE INDEX IF NOT EXISTS idx_categories_is_active ON public.categories(is_active);
CREATE INDEX IF NOT EXISTS idx_categories_sort_order ON public.categories(sort_order);
CREATE INDEX IF NOT EXISTS idx_categories_slug ON public.categories(slug);
CREATE INDEX IF NOT EXISTS idx_products_category_id ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_is_active ON public.products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_is_featured ON public.products(is_featured);
CREATE INDEX IF NOT EXISTS idx_products_sort_order ON public.products(sort_order);
CREATE INDEX IF NOT EXISTS idx_products_slug ON public.products(slug);
CREATE INDEX IF NOT EXISTS idx_products_active_sort ON public.products(is_active, sort_order, created_at DESC);

-- 5. Updated At Trigger Function
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$;

-- Apply updated_at triggers
DROP TRIGGER IF EXISTS set_categories_updated_at ON public.categories;
CREATE TRIGGER set_categories_updated_at
    BEFORE UPDATE ON public.categories
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_products_updated_at ON public.products;
CREATE TRIGGER set_products_updated_at
    BEFORE UPDATE ON public.products
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- 6. Helper Function: Check if current user is an authorized admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public, pg_temp
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.admin_users
        WHERE user_id = auth.uid()
          AND role = 'admin'
    );
$$;

-- 7. Enable Row Level Security (RLS) on all tables
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Harden table privileges on admin_users so frontend roles can never mutate the allowlist
REVOKE ALL ON public.admin_users FROM PUBLIC;
REVOKE INSERT, UPDATE, DELETE ON public.admin_users FROM anon, authenticated;
GRANT SELECT ON public.admin_users TO authenticated;

-- 8. Row Level Security Policies

-- Categories Policies
-- Public can read active categories; Admins can read all categories
DROP POLICY IF EXISTS "Public and Admin Read Categories" ON public.categories;
CREATE POLICY "Public and Admin Read Categories" ON public.categories
    FOR SELECT USING (
        is_active = true OR public.is_admin()
    );

-- Only admins can insert categories
DROP POLICY IF EXISTS "Admin Insert Categories" ON public.categories;
CREATE POLICY "Admin Insert Categories" ON public.categories
    FOR INSERT TO authenticated
    WITH CHECK (public.is_admin());

-- Only admins can update categories
DROP POLICY IF EXISTS "Admin Update Categories" ON public.categories;
CREATE POLICY "Admin Update Categories" ON public.categories
    FOR UPDATE TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- Only admins can delete categories
DROP POLICY IF EXISTS "Admin Delete Categories" ON public.categories;
CREATE POLICY "Admin Delete Categories" ON public.categories
    FOR DELETE TO authenticated
    USING (public.is_admin());

-- Products Policies
-- Public can read published products; Admins can read all products
DROP POLICY IF EXISTS "Public and Admin Read Products" ON public.products;
CREATE POLICY "Public and Admin Read Products" ON public.products
    FOR SELECT USING (
        is_active = true OR public.is_admin()
    );

-- Only admins can insert products
DROP POLICY IF EXISTS "Admin Insert Products" ON public.products;
CREATE POLICY "Admin Insert Products" ON public.products
    FOR INSERT TO authenticated
    WITH CHECK (public.is_admin());

-- Only admins can update products
DROP POLICY IF EXISTS "Admin Update Products" ON public.products;
CREATE POLICY "Admin Update Products" ON public.products
    FOR UPDATE TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- Only admins can delete products
DROP POLICY IF EXISTS "Admin Delete Products" ON public.products;
CREATE POLICY "Admin Delete Products" ON public.products
    FOR DELETE TO authenticated
    USING (public.is_admin());

-- Admin Users Policies
-- Only authenticated admins can view the allowlist (no INSERT/UPDATE/DELETE policies exist)
DROP POLICY IF EXISTS "Admins View Admin Allowlist" ON public.admin_users;
CREATE POLICY "Admins View Admin Allowlist" ON public.admin_users
    FOR SELECT TO authenticated
    USING (public.is_admin());

-- 9. Storage Bucket Configuration for 'product-images'
-- Create the bucket if it does not already exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'product-images',
    'product-images',
    true,
    5242880, -- 5 MB limit
    ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
    public = true,
    file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- Storage RLS Policies
-- Allow public viewing of product images
DROP POLICY IF EXISTS "Public View Product Images" ON storage.objects;
CREATE POLICY "Public View Product Images" ON storage.objects
    FOR SELECT
    USING (bucket_id = 'product-images');

-- Only authenticated admins can upload product images
DROP POLICY IF EXISTS "Admin Upload Product Images" ON storage.objects;
CREATE POLICY "Admin Upload Product Images" ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (
        bucket_id = 'product-images'
        AND public.is_admin()
    );

-- Only authenticated admins can replace/update product images
DROP POLICY IF EXISTS "Admin Update Product Images" ON storage.objects;
CREATE POLICY "Admin Update Product Images" ON storage.objects
    FOR UPDATE TO authenticated
    USING (
        bucket_id = 'product-images'
        AND public.is_admin()
    )
    WITH CHECK (
        bucket_id = 'product-images'
        AND public.is_admin()
    );

-- Only authenticated admins can delete product images
DROP POLICY IF EXISTS "Admin Delete Product Images" ON storage.objects;
CREATE POLICY "Admin Delete Product Images" ON storage.objects
    FOR DELETE TO authenticated
    USING (
        bucket_id = 'product-images'
        AND public.is_admin()
    );


-- ============================================================================
-- SEED INVENTORY DATA
-- ============================================================================
-- ============================================================================
-- Sunil Kirana Store - Initial Seed Data
-- 15 Department Categories & Authentic Kirana Inventory
-- Zero Price Guarantee: No prices, MRP, or monetary columns.
-- ============================================================================

-- 1. Insert Categories

INSERT INTO public.categories (id, name, slug, description, icon_name, image_path, sort_order, is_active)
VALUES (
    gen_random_uuid(),
    'Rice, Atta & Grains',
    'rice-atta-grains',
    'Premium chakki fresh wheat atta, basmati rice, sona masoori, poha, suji & grains.',
    'Wheat',
    'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80',
    1,
    true
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    icon_name = EXCLUDED.icon_name,
    image_path = EXCLUDED.image_path,
    sort_order = EXCLUDED.sort_order,
    is_active = EXCLUDED.is_active;

INSERT INTO public.categories (id, name, slug, description, icon_name, image_path, sort_order, is_active)
VALUES (
    gen_random_uuid(),
    'Dal & Pulses',
    'dal-pulses',
    'Unpolished toor dal, moong dal, chana dal, urad dal, rajma, and kabuli chana.',
    'CircleDot',
    'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80',
    2,
    true
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    icon_name = EXCLUDED.icon_name,
    image_path = EXCLUDED.image_path,
    sort_order = EXCLUDED.sort_order,
    is_active = EXCLUDED.is_active;

INSERT INTO public.categories (id, name, slug, description, icon_name, image_path, sort_order, is_active)
VALUES (
    gen_random_uuid(),
    'Cooking Oil & Ghee',
    'cooking-oil-ghee',
    'Pure desi cow ghee, mustard oil, refined sunflower oil, groundnut & rice bran oils.',
    'Flame',
    'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=80',
    3,
    true
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    icon_name = EXCLUDED.icon_name,
    image_path = EXCLUDED.image_path,
    sort_order = EXCLUDED.sort_order,
    is_active = EXCLUDED.is_active;

INSERT INTO public.categories (id, name, slug, description, icon_name, image_path, sort_order, is_active)
VALUES (
    gen_random_uuid(),
    'Spices & Masalas',
    'spices-masalas',
    'Aromatic turmeric, Kashmiri chilli, coriander powder, whole garam masalas & blends.',
    'Sparkles',
    'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80',
    4,
    true
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    icon_name = EXCLUDED.icon_name,
    image_path = EXCLUDED.image_path,
    sort_order = EXCLUDED.sort_order,
    is_active = EXCLUDED.is_active;

INSERT INTO public.categories (id, name, slug, description, icon_name, image_path, sort_order, is_active)
VALUES (
    gen_random_uuid(),
    'Salt, Sugar & Sweeteners',
    'salt-sugar-sweeteners',
    'Iodised salt, rock salt (sendha namak), sulfur-free sugar, and organic jaggery (gud).',
    'Cookie',
    'https://images.unsplash.com/photo-1581441363689-1f3c3c414635?auto=format&fit=crop&w=800&q=80',
    5,
    true
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    icon_name = EXCLUDED.icon_name,
    image_path = EXCLUDED.image_path,
    sort_order = EXCLUDED.sort_order,
    is_active = EXCLUDED.is_active;

INSERT INTO public.categories (id, name, slug, description, icon_name, image_path, sort_order, is_active)
VALUES (
    gen_random_uuid(),
    'Biscuits & Bakery',
    'biscuits-bakery',
    'Glucose biscuits, butter cookies, rusk, tea biscuits, cream treats, and crackers.',
    'Coffee',
    'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=800&q=80',
    6,
    true
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    icon_name = EXCLUDED.icon_name,
    image_path = EXCLUDED.image_path,
    sort_order = EXCLUDED.sort_order,
    is_active = EXCLUDED.is_active;

INSERT INTO public.categories (id, name, slug, description, icon_name, image_path, sort_order, is_active)
VALUES (
    gen_random_uuid(),
    'Snacks & Namkeen',
    'snacks-namkeen',
    'Bhujia, khatta meetha mixture, roasted nuts, potato wafers & tea-time snacks.',
    'Utensils',
    'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
    7,
    true
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    icon_name = EXCLUDED.icon_name,
    image_path = EXCLUDED.image_path,
    sort_order = EXCLUDED.sort_order,
    is_active = EXCLUDED.is_active;

INSERT INTO public.categories (id, name, slug, description, icon_name, image_path, sort_order, is_active)
VALUES (
    gen_random_uuid(),
    'Tea, Coffee & Beverages',
    'tea-coffee-beverages',
    'Assam CTC tea, green tea, filter coffee powder, instant coffee, and health drinks.',
    'CupSoda',
    'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
    8,
    true
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    icon_name = EXCLUDED.icon_name,
    image_path = EXCLUDED.image_path,
    sort_order = EXCLUDED.sort_order,
    is_active = EXCLUDED.is_active;

INSERT INTO public.categories (id, name, slug, description, icon_name, image_path, sort_order, is_active)
VALUES (
    gen_random_uuid(),
    'Dairy & Breakfast',
    'dairy-breakfast',
    'Fresh milk, paneer, butter, curd, oats, corn flakes, muesli & breakfast needs.',
    'Milk',
    'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80',
    9,
    true
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    icon_name = EXCLUDED.icon_name,
    image_path = EXCLUDED.image_path,
    sort_order = EXCLUDED.sort_order,
    is_active = EXCLUDED.is_active;

INSERT INTO public.categories (id, name, slug, description, icon_name, image_path, sort_order, is_active)
VALUES (
    gen_random_uuid(),
    'Packaged Foods & Instant Meals',
    'packaged-instant-meals',
    'Instant noodles, pasta, vermicelli (sewaiyan), ready soup mixes, tomato puree & sauces.',
    'Soup',
    'https://images.unsplash.com/photo-1612927601601-6638404737ce?auto=format&fit=crop&w=800&q=80',
    10,
    true
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    icon_name = EXCLUDED.icon_name,
    image_path = EXCLUDED.image_path,
    sort_order = EXCLUDED.sort_order,
    is_active = EXCLUDED.is_active;

INSERT INTO public.categories (id, name, slug, description, icon_name, image_path, sort_order, is_active)
VALUES (
    gen_random_uuid(),
    'Personal Care',
    'personal-care',
    'Bath soaps, herbal shampoo, toothpaste, coconut hair oil, body lotion & grooming.',
    'HeartPulse',
    'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80',
    11,
    true
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    icon_name = EXCLUDED.icon_name,
    image_path = EXCLUDED.image_path,
    sort_order = EXCLUDED.sort_order,
    is_active = EXCLUDED.is_active;

INSERT INTO public.categories (id, name, slug, description, icon_name, image_path, sort_order, is_active)
VALUES (
    gen_random_uuid(),
    'Home Cleaning',
    'home-cleaning',
    'Detergent powder & liquid, dishwashing bar, floor cleaners & surface disinfectants.',
    'SprayCan',
    'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=800&q=80',
    12,
    true
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    icon_name = EXCLUDED.icon_name,
    image_path = EXCLUDED.image_path,
    sort_order = EXCLUDED.sort_order,
    is_active = EXCLUDED.is_active;

INSERT INTO public.categories (id, name, slug, description, icon_name, image_path, sort_order, is_active)
VALUES (
    gen_random_uuid(),
    'Household Essentials',
    'household-essentials',
    'Kitchen tissue rolls, aluminium foil, garbage bags, scrub pads & storage bags.',
    'Home',
    'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80',
    13,
    true
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    icon_name = EXCLUDED.icon_name,
    image_path = EXCLUDED.image_path,
    sort_order = EXCLUDED.sort_order,
    is_active = EXCLUDED.is_active;

INSERT INTO public.categories (id, name, slug, description, icon_name, image_path, sort_order, is_active)
VALUES (
    gen_random_uuid(),
    'Pooja & Festive Essentials',
    'pooja-festive-essentials',
    'Agarbatti (incense sticks), dhoop, pure camphor (kapoor), diya batti & pooja oil.',
    'Sparkle',
    'https://images.unsplash.com/photo-1608889825205-eebdb9fc5806?auto=format&fit=crop&w=800&q=80',
    14,
    true
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    icon_name = EXCLUDED.icon_name,
    image_path = EXCLUDED.image_path,
    sort_order = EXCLUDED.sort_order,
    is_active = EXCLUDED.is_active;

INSERT INTO public.categories (id, name, slug, description, icon_name, image_path, sort_order, is_active)
VALUES (
    gen_random_uuid(),
    'Baby Care',
    'baby-care',
    'Gentle baby soap, baby massage oil, wipes, baby powder, and nutritional cereals.',
    'Baby',
    'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80',
    15,
    true
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    icon_name = EXCLUDED.icon_name,
    image_path = EXCLUDED.image_path,
    sort_order = EXCLUDED.sort_order,
    is_active = EXCLUDED.is_active;

-- 2. Insert Products

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Aashirvaad Shudh Chakki Atta',
    'aashirvaad-shudh-chakki-atta',
    '100% whole wheat flour ground from heavy golden grains. Makes consistently soft and fluffy rotis.',
    (SELECT id FROM public.categories WHERE slug = 'rice-atta-grains' LIMIT 1),
    'Aashirvaad',
    '5 kg',
    ARRAY['1 kg', '5 kg', '10 kg']::text[],
    'Atta & Flours',
    ARRAY['atta', 'wheat flour', 'aashirvaad', 'roti', 'flour', 'chakki', 'grains']::text[],
    'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
    true,
    true, -- Published by default for seed inventory
    1
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Daawat Rozana Basmati Rice',
    'daawat-rozana-basmati-rice',
    'Aromatic long-grain basmati rice, naturally aged for everyday pulao, jeera rice, and steamed meals.',
    (SELECT id FROM public.categories WHERE slug = 'rice-atta-grains' LIMIT 1),
    'Daawat',
    '5 kg',
    ARRAY['1 kg', '5 kg']::text[],
    'Basmati Rice',
    ARRAY['rice', 'basmati', 'daawat', 'rozana', 'chawal', 'biryani', 'pulao']::text[],
    'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80',
    true,
    true, -- Published by default for seed inventory
    2
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'India Gate Feast Rozana Basmati Rice',
    'india-gate-feast-rozana-basmati-rice',
    'Distinct pearly slender grains with classic sweet aroma, suitable for daily family lunches.',
    (SELECT id FROM public.categories WHERE slug = 'rice-atta-grains' LIMIT 1),
    'India Gate',
    '5 kg',
    ARRAY['1 kg', '5 kg']::text[],
    'Basmati Rice',
    ARRAY['india gate', 'rice', 'basmati', 'chawal', 'feast rozana']::text[],
    'https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    3
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Sunil Kirana Select Sona Masoori Raw Rice',
    'sunil-kirana-select-sona-masoori-raw-rice',
    'Lightweight, sweet, and aromatic southern Sona Masoori rice aged for everyday dal-chawal.',
    (SELECT id FROM public.categories WHERE slug = 'rice-atta-grains' LIMIT 1),
    'Sunil Kirana Select',
    '10 kg',
    ARRAY['5 kg', '10 kg', '25 kg']::text[],
    'Everyday Rice',
    ARRAY['sona masoori', 'rice', 'chawal', 'south indian rice', 'daily rice']::text[],
    'https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    4
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Fortune Thick Poha (Flattened Rice)',
    'fortune-thick-poha',
    'Evenly flattened, clean rice flakes that absorb spices evenly for morning kanda batata poha.',
    (SELECT id FROM public.categories WHERE slug = 'rice-atta-grains' LIMIT 1),
    'Fortune',
    '500g',
    ARRAY['500g', '1 kg']::text[],
    'Poha & Suji',
    ARRAY['poha', 'chiwda', 'flattened rice', 'breakfast', 'fortune']::text[],
    'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    5
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Rajdhani Fine Sooji (Rava)',
    'rajdhani-fine-sooji-rava',
    'Uniform granulated durum wheat semolina for roasted suji halwa, crisp upma, and instant idlis.',
    (SELECT id FROM public.categories WHERE slug = 'rice-atta-grains' LIMIT 1),
    'Rajdhani',
    '500g',
    ARRAY['500g', '1 kg']::text[],
    'Poha & Suji',
    ARRAY['sooji', 'suji', 'rava', 'semolina', 'halwa', 'upma']::text[],
    'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    6
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Tata Sampann Unpolished Toor Dal',
    'tata-sampann-unpolished-toor-dal',
    'Unpolished yellow pigeon pea lentils with untouched natural protein and authentic aroma.',
    (SELECT id FROM public.categories WHERE slug = 'dal-pulses' LIMIT 1),
    'Tata Sampann',
    '1 kg',
    ARRAY['500g', '1 kg', '2 kg']::text[],
    'Yellow Dals',
    ARRAY['toor dal', 'arhar dal', 'tata sampann', 'pulses', 'dal', 'sambhar']::text[],
    'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
    true,
    true, -- Published by default for seed inventory
    7
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Tata Sampann Moong Dal (Split & Washed)',
    'tata-sampann-moong-dal-split',
    'Natural unpolished yellow moong dal that cooks quickly into smooth, comforting dal and khichdi.',
    (SELECT id FROM public.categories WHERE slug = 'dal-pulses' LIMIT 1),
    'Tata Sampann',
    '1 kg',
    ARRAY['500g', '1 kg']::text[],
    'Yellow Dals',
    ARRAY['moong dal', 'yellow dal', 'khichdi', 'dal', 'tata']::text[],
    'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    8
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Fortune Unpolished Chana Dal',
    'fortune-unpolished-chana-dal',
    'Rich in plant protein and dietary fiber with distinct nutty taste for tadka and puran poli.',
    (SELECT id FROM public.categories WHERE slug = 'dal-pulses' LIMIT 1),
    'Fortune',
    '1 kg',
    ARRAY['500g', '1 kg']::text[],
    'Chana & Rajma',
    ARRAY['chana dal', 'bengal gram', 'fortune', 'dal', 'tadka']::text[],
    'https://images.unsplash.com/photo-1515543237350-b3eea1ec8082?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    9
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Sunil Kirana Select Rajma Chitra (Red Kidney Beans)',
    'sunil-kirana-rajma-chitra',
    'Creamy, tender Jammu Chitra red kidney beans for hearty authentic Punjabi Rajma-Chawal.',
    (SELECT id FROM public.categories WHERE slug = 'dal-pulses' LIMIT 1),
    'Sunil Kirana Select',
    '1 kg',
    ARRAY['500g', '1 kg']::text[],
    'Chana & Rajma',
    ARRAY['rajma', 'kidney beans', 'chitra', 'punjabi rajma', 'beans']::text[],
    'https://images.unsplash.com/photo-1551462147-ff29053fad3e?auto=format&fit=crop&w=800&q=80',
    true,
    true, -- Published by default for seed inventory
    10
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Sunil Kirana Big Size Kabuli Chana (Chickpeas)',
    'big-size-kabuli-chana',
    'Bold plump white chickpeas that become tender and buttery when pressure-cooked for chhole bhature.',
    (SELECT id FROM public.categories WHERE slug = 'dal-pulses' LIMIT 1),
    'Sunil Kirana Select',
    '1 kg',
    ARRAY['500g', '1 kg', '2 kg']::text[],
    'Chana & Rajma',
    ARRAY['kabuli chana', 'chhole', 'chickpeas', 'safed chana']::text[],
    'https://images.unsplash.com/photo-1543339308-43e59d6b73a6?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    11
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Amul Pure Desi Ghee (Tin / Pouch)',
    'amul-pure-desi-ghee',
    'Rich golden granular cow-milk ghee with traditional aroma, ideal for rotis, sweets, and dal tadka.',
    (SELECT id FROM public.categories WHERE slug = 'cooking-oil-ghee' LIMIT 1),
    'Amul',
    '1 L',
    ARRAY['500 ml', '1 L', '5 L']::text[],
    'Pure Ghee',
    ARRAY['ghee', 'amul ghee', 'desi ghee', 'pure ghee', 'cooking oil']::text[],
    'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80',
    true,
    true, -- Published by default for seed inventory
    12
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Fortune Kachi Ghani Pure Mustard Oil',
    'fortune-kachi-ghani-mustard-oil',
    'Traditional pungent cold-pressed mustard oil that lends authentic flavour to pickles and curries.',
    (SELECT id FROM public.categories WHERE slug = 'cooking-oil-ghee' LIMIT 1),
    'Fortune',
    '1 L',
    ARRAY['1 L', '5 L (Jar)']::text[],
    'Mustard Oil',
    ARRAY['mustard oil', 'sarson ka tel', 'kachi ghani', 'fortune', 'tel']::text[],
    'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=80',
    true,
    true, -- Published by default for seed inventory
    13
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Fortune Sunlite Refined Sunflower Oil',
    'fortune-sunlite-sunflower-oil',
    'Light, healthy cooking oil enriched with Vitamins A & D, perfect for everyday shallow and deep frying.',
    (SELECT id FROM public.categories WHERE slug = 'cooking-oil-ghee' LIMIT 1),
    'Fortune',
    '1 L Pouch',
    ARRAY['1 L Pouch', '5 L Jar']::text[],
    'Refined Oil',
    ARRAY['sunflower oil', 'refined oil', 'cooking oil', 'fortune oil']::text[],
    'https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    14
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Dhara Filtered Groundnut Oil',
    'dhara-filtered-groundnut-oil',
    'Natural peanut aroma with high smoke point for crispy pooris, pakoras, and traditional snacks.',
    (SELECT id FROM public.categories WHERE slug = 'cooking-oil-ghee' LIMIT 1),
    'Dhara',
    '1 L',
    ARRAY['1 L', '5 L']::text[],
    'Groundnut Oil',
    ARRAY['groundnut oil', 'mungfali tel', 'dhara', 'peanut oil']::text[],
    'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    15
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Everest Pure Turmeric (Haldi) Powder',
    'everest-turmeric-haldi-powder',
    'High-curcumin golden yellow turmeric freshly ground from hand-selected Salem turmeric fingers.',
    (SELECT id FROM public.categories WHERE slug = 'spices-masalas' LIMIT 1),
    'Everest',
    '200g',
    ARRAY['100g', '200g', '500g']::text[],
    'Ground Spices',
    ARRAY['haldi', 'turmeric', 'everest', 'masala', 'spices']::text[],
    'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=800&q=80',
    true,
    true, -- Published by default for seed inventory
    16
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Everest Tikhalal Chilli Powder',
    'everest-tikhalal-chilli-powder',
    'Vibrant natural red colour and fiery pungency ground from carefully chosen Indian red chillies.',
    (SELECT id FROM public.categories WHERE slug = 'spices-masalas' LIMIT 1),
    'Everest',
    '200g',
    ARRAY['100g', '200g', '500g']::text[],
    'Ground Spices',
    ARRAY['mirchi', 'chilli powder', 'lal mirch', 'everest', 'tikhalal']::text[],
    'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    17
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Tata Sampann Coriander (Dhaniya) Powder',
    'tata-sampann-coriander-dhaniya-powder',
    'Ground from coriander seeds naturally rich in volatile essential oils, offering refreshing herbaceous aroma.',
    (SELECT id FROM public.categories WHERE slug = 'spices-masalas' LIMIT 1),
    'Tata Sampann',
    '200g',
    ARRAY['100g', '200g', '500g']::text[],
    'Ground Spices',
    ARRAY['dhaniya', 'coriander powder', 'tata sampann', 'masala']::text[],
    'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    18
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'MDH Garam Masala Blend',
    'mdh-garam-masala-blend',
    'Signature aromatic blend of cardamom, cinnamon, cloves, nutmeg, and black pepper for rich gravies.',
    (SELECT id FROM public.categories WHERE slug = 'spices-masalas' LIMIT 1),
    'MDH',
    '100g',
    ARRAY['100g', '200g']::text[],
    'Blended Masalas',
    ARRAY['garam masala', 'mdh', 'spices', 'sabzi masala']::text[],
    'https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=800&q=80',
    true,
    true, -- Published by default for seed inventory
    19
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Sunil Kirana Select Whole Cumin (Jeera)',
    'sunil-kirana-select-whole-cumin-jeera',
    'Cleaned cumin seeds with rich earthy aroma and essential oils, ideal for aromatic ghee tadkas.',
    (SELECT id FROM public.categories WHERE slug = 'spices-masalas' LIMIT 1),
    'Sunil Kirana Select',
    '200g',
    ARRAY['100g', '200g', '500g']::text[],
    'Whole Spices',
    ARRAY['jeera', 'cumin', 'tadka', 'whole spices', 'zeera']::text[],
    'https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    20
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Tata Salt Vacuum Evaporated Iodised Salt',
    'tata-salt-vacuum-evaporated-iodised',
    'Desh Ka Namak. Pure vacuum-evaporated white salt with guaranteed iodine content for family health.',
    (SELECT id FROM public.categories WHERE slug = 'salt-sugar-sweeteners' LIMIT 1),
    'Tata',
    '1 kg',
    ARRAY['1 kg']::text[],
    'Table Salt',
    ARRAY['salt', 'namak', 'tata salt', 'iodised salt']::text[],
    'https://images.unsplash.com/photo-1581441363689-1f3c3c414635?auto=format&fit=crop&w=800&q=80',
    true,
    true, -- Published by default for seed inventory
    21
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Madhur Pure & Hygienic Refined Sugar',
    'madhur-pure-hygienic-sugar',
    'Sulfur-free, sparkling crystal white sugar manufactured using touchless automated processing.',
    (SELECT id FROM public.categories WHERE slug = 'salt-sugar-sweeteners' LIMIT 1),
    'Madhur',
    '1 kg',
    ARRAY['1 kg', '5 kg']::text[],
    'Refined Sugar',
    ARRAY['sugar', 'cheeni', 'madhur sugar', 'sweetener']::text[],
    'https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    22
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Sunil Kirana Organic Desi Jaggery (Gud Cubes)',
    'organic-desi-jaggery-gud-cubes',
    'Traditional unrefined sugarcane jaggery rich in iron, perfect for tea, sweets, and winter snacking.',
    (SELECT id FROM public.categories WHERE slug = 'salt-sugar-sweeteners' LIMIT 1),
    'Sunil Kirana Select',
    '1 kg',
    ARRAY['500g', '1 kg']::text[],
    'Jaggery & Gud',
    ARRAY['jaggery', 'gud', 'gur', 'desi sweetener', 'organic']::text[],
    'https://images.unsplash.com/photo-1590736969955-71cc94801759?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    23
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Parle-G Gold Glucose Biscuits',
    'parle-g-gold-glucose-biscuits',
    'India''s beloved glucose biscuit with golden crunch and milk goodness, perfect for morning chai.',
    (SELECT id FROM public.categories WHERE slug = 'biscuits-bakery' LIMIT 1),
    'Parle',
    '800g Family Pack',
    ARRAY['250g', '800g Family Pack']::text[],
    'Glucose Biscuits',
    ARRAY['parle g', 'biscuit', 'glucose biscuit', 'tea snack', 'parle']::text[],
    'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=800&q=80',
    true,
    true, -- Published by default for seed inventory
    24
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Britannia Good Day Butter Cookies',
    'britannia-good-day-butter-cookies',
    'Rich buttery cookies with baked-in smiles that melt into sweet delight with every crunch.',
    (SELECT id FROM public.categories WHERE slug = 'biscuits-bakery' LIMIT 1),
    'Britannia',
    '600g Multipack',
    ARRAY['200g', '600g Multipack']::text[],
    'Butter Cookies',
    ARRAY['good day', 'britannia', 'butter cookies', 'biscuits']::text[],
    'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    25
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Britannia Toastea Premium Wheat Rusk',
    'britannia-toastea-premium-wheat-rusk',
    'Crispy double-baked wheat toasts infused with cardamom aroma for dunking in hot masala tea.',
    (SELECT id FROM public.categories WHERE slug = 'biscuits-bakery' LIMIT 1),
    'Britannia',
    '400g',
    ARRAY['200g', '400g']::text[],
    'Rusk & Toast',
    ARRAY['rusk', 'toast', 'britannia', 'toastea', 'chai rusk']::text[],
    'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    26
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Haldiram''s Nagpur Aloo Bhujia',
    'haldirams-nagpur-aloo-bhujia',
    'Crisp seasoned potato and moth dal sev with signature mint-masala kick for anytime snacking.',
    (SELECT id FROM public.categories WHERE slug = 'snacks-namkeen' LIMIT 1),
    'Haldiram''s',
    '400g',
    ARRAY['200g', '400g', '1 kg']::text[],
    'Bhujia & Sev',
    ARRAY['aloo bhujia', 'haldiram', 'namkeen', 'sev', 'snacks']::text[],
    'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
    true,
    true, -- Published by default for seed inventory
    27
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Haldiram''s Khatta Meetha Mixture',
    'haldirams-khatta-meetha-mixture',
    'Sweet and tangy assortment of golden sev, sago pearls, green peas, and crunchy peanuts.',
    (SELECT id FROM public.categories WHERE slug = 'snacks-namkeen' LIMIT 1),
    'Haldiram''s',
    '400g',
    ARRAY['200g', '400g']::text[],
    'Mixtures',
    ARRAY['khatta meetha', 'mixture', 'haldiram', 'namkeen', 'snack']::text[],
    'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    28
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Tata Tea Gold Leaf & Dust Blend',
    'tata-tea-gold-leaf-dust-blend',
    'Finest Assam CTC teas combined with gently rolled aromatic long leaves for rich cup color and fragrance.',
    (SELECT id FROM public.categories WHERE slug = 'tea-coffee-beverages' LIMIT 1),
    'Tata Tea',
    '500g',
    ARRAY['250g', '500g', '1 kg']::text[],
    'Tea & Chai',
    ARRAY['tea', 'chai', 'tata tea', 'tata gold', 'assam tea', 'beverages']::text[],
    'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
    true,
    true, -- Published by default for seed inventory
    29
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Brooke Bond Red Label Natural Care Tea',
    'brooke-bond-red-label-tea',
    'Enriched with 5 Ayurvedic ingredients (Tulsi, Ashwagandha, Mulethi, Ginger, Cardamom) to build immunity.',
    (SELECT id FROM public.categories WHERE slug = 'tea-coffee-beverages' LIMIT 1),
    'Brooke Bond',
    '500g',
    ARRAY['250g', '500g', '1 kg']::text[],
    'Tea & Chai',
    ARRAY['red label', 'tea', 'chai', 'natural care', 'beverages']::text[],
    'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    30
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Nescafe Classic 100% Pure Instant Coffee',
    'nescafe-classic-instant-coffee',
    '100% roasted coffee beans delivering bold aroma and full-bodied coffee taste in every morning cup.',
    (SELECT id FROM public.categories WHERE slug = 'tea-coffee-beverages' LIMIT 1),
    'Nescafe',
    '100g Glass Jar',
    ARRAY['50g Pouch', '100g Glass Jar', '200g Glass Jar']::text[],
    'Instant Coffee',
    ARRAY['coffee', 'nescafe', 'instant coffee', 'classic']::text[],
    'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    31
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Amul Pasteurised Salted Butter',
    'amul-pasteurised-salted-butter',
    'The Taste of India. Fresh, wholesome salted butter crafted from pure dairy cream for breads and parathas.',
    (SELECT id FROM public.categories WHERE slug = 'dairy-breakfast' LIMIT 1),
    'Amul',
    '500g',
    ARRAY['100g', '500g']::text[],
    'Butter & Spreads',
    ARRAY['amul', 'butter', 'makhan', 'breakfast', 'dairy']::text[],
    'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=800&q=80',
    true,
    true, -- Published by default for seed inventory
    32
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Quaker Rolled Wholegrain Oats',
    'quaker-rolled-wholegrain-oats',
    '100% natural wholegrain rolled oats rich in dietary fiber and complex carbs for all-day energy.',
    (SELECT id FROM public.categories WHERE slug = 'dairy-breakfast' LIMIT 1),
    'Quaker',
    '1 kg',
    ARRAY['400g', '1 kg']::text[],
    'Cereals & Oats',
    ARRAY['oats', 'quaker', 'breakfast', 'porridge', 'healthy']::text[],
    'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    33
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Maggi 2-Minute Masala Instant Noodles',
    'maggi-2-minute-masala-noodles',
    'India''s favourite 2-minute instant noodles with aromatic blend of 10 roasted Indian spices.',
    (SELECT id FROM public.categories WHERE slug = 'packaged-instant-meals' LIMIT 1),
    'Nestle Maggi',
    'Pack of 12 (840g)',
    ARRAY['Pack of 4', 'Pack of 8', 'Pack of 12']::text[],
    'Noodles & Pasta',
    ARRAY['maggi', 'noodles', 'instant noodles', 'masala noodles', 'nestle']::text[],
    'https://images.unsplash.com/photo-1612927601601-6638404737ce?auto=format&fit=crop&w=800&q=80',
    true,
    true, -- Published by default for seed inventory
    34
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Kissan Fresh Tomato Ketchup Bottle',
    'kissan-fresh-tomato-ketchup',
    'Crafted from 100% real ripe red tomatoes for a smooth, thick, and perfectly sweet-tangy flavour.',
    (SELECT id FROM public.categories WHERE slug = 'packaged-instant-meals' LIMIT 1),
    'Kissan',
    '950g',
    ARRAY['500g', '950g']::text[],
    'Sauces & Condiments',
    ARRAY['ketchup', 'sauce', 'kissan', 'tomato sauce']::text[],
    'https://images.unsplash.com/photo-1589733955941-5eeaf752f6dd?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    35
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Dettol Original Germ Protection Bathing Bar',
    'dettol-original-bathing-bar',
    'Time-tested antibacterial pine fragrance formula protecting families against everyday illness germs.',
    (SELECT id FROM public.categories WHERE slug = 'personal-care' LIMIT 1),
    'Dettol',
    'Pack of 4 (125g each)',
    ARRAY['Pack of 4', 'Pack of 5 Mega Saver']::text[],
    'Soaps & Body Wash',
    ARRAY['dettol', 'soap', 'bathing soap', 'germ protection', 'personal care']::text[],
    'https://images.unsplash.com/photo-1607006314605-77292275f64f?auto=format&fit=crop&w=800&q=80',
    true,
    true, -- Published by default for seed inventory
    36
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Colgate Strong Teeth Anticavity Toothpaste',
    'colgate-strong-teeth-toothpaste',
    'Amino Shakti calcium formula that remineralises and reinforces tooth enamel against cavities.',
    (SELECT id FROM public.categories WHERE slug = 'personal-care' LIMIT 1),
    'Colgate',
    '500g Value Pack',
    ARRAY['150g', '300g', '500g Value Pack']::text[],
    'Oral Care',
    ARRAY['colgate', 'toothpaste', 'oral care', 'brush', 'teeth']::text[],
    'https://images.unsplash.com/photo-1559591937-e1032a13511b?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    37
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Parachute 100% Pure Coconut Hair Oil',
    'parachute-pure-coconut-hair-oil',
    '100% pure edible coconut oil pressed from sun-dried copras with no chemicals or preservatives.',
    (SELECT id FROM public.categories WHERE slug = 'personal-care' LIMIT 1),
    'Parachute',
    '500 ml Bottle',
    ARRAY['200 ml', '500 ml', '1 L']::text[],
    'Hair Care',
    ARRAY['parachute', 'coconut oil', 'hair oil', 'nariyal tel']::text[],
    'https://images.unsplash.com/photo-1608248597359-5b5832a8740c?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    38
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Surf Excel Easy Wash Detergent Powder',
    'surf-excel-easy-wash-detergent',
    'Ultra-fine stain removal particles that dissolve instantly in water to lift tough gravy and oil marks.',
    (SELECT id FROM public.categories WHERE slug = 'home-cleaning' LIMIT 1),
    'Surf Excel',
    '4 kg Pack',
    ARRAY['1 kg', '2 kg', '4 kg']::text[],
    'Laundry Detergents',
    ARRAY['surf excel', 'detergent', 'washing powder', 'laundry', 'cleaner']::text[],
    'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=800&q=80',
    true,
    true, -- Published by default for seed inventory
    39
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Vim Lemon Dishwash Bar with Polycoat',
    'vim-lemon-dishwash-bar',
    'Degreasing power of 100 lemons formulated with waterproof polycoat coating to prevent soggy melting.',
    (SELECT id FROM public.categories WHERE slug = 'home-cleaning' LIMIT 1),
    'Vim',
    'Pack of 3 (300g each)',
    ARRAY['Single 300g', 'Pack of 3']::text[],
    'Dishwashing',
    ARRAY['vim', 'dishwash', 'bartan bar', 'lemon', 'cleaner']::text[],
    'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    40
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Lizol Citrus Disinfectant Surface Cleaner',
    'lizol-citrus-surface-cleaner',
    'Triple-action disinfectant formula killing 99.9% bacteria and viruses while leaving long-lasting fragrance.',
    (SELECT id FROM public.categories WHERE slug = 'home-cleaning' LIMIT 1),
    'Lizol',
    '1 L',
    ARRAY['500 ml', '1 L', '2 L']::text[],
    'Floor Cleaners',
    ARRAY['lizol', 'floor cleaner', 'disinfectant', 'cleaning']::text[],
    'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    41
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Freshwrapp Food Grade Aluminium Foil',
    'freshwrapp-aluminium-foil',
    'BPA-free thick aluminium foil for packing school rotis, tiffins, and preserving leftovers freshly.',
    (SELECT id FROM public.categories WHERE slug = 'household-essentials' LIMIT 1),
    'Freshwrapp',
    '18 Metres',
    ARRAY['9 Metres', '18 Metres', '25 Metres']::text[],
    'Kitchen Storage & Wrap',
    ARRAY['foil', 'aluminium foil', 'freshwrapp', 'kitchen wrap', 'household']::text[],
    'https://images.unsplash.com/photo-1590736969955-71cc94801759?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    42
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Origami 2-Ply Kitchen Tissue Roll',
    'origami-kitchen-tissue-roll',
    'Super-absorbent virgin tissue paper designed to soak extra oil from deep-fried pakoras and clean counters.',
    (SELECT id FROM public.categories WHERE slug = 'household-essentials' LIMIT 1),
    'Origami',
    'Pack of 2 Rolls',
    ARRAY['Pack of 2 Rolls', 'Pack of 4 Rolls']::text[],
    'Paper & Tissues',
    ARRAY['tissue', 'kitchen roll', 'origami', 'paper towel']::text[],
    'https://images.unsplash.com/photo-1584556812952-905ffd0c611a?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    43
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Cycle Pure Agarbatti (Yagna / Jasmine Blend)',
    'cycle-pure-agarbatti',
    'Pure fragrant temple incense sticks hand-rolled with aromatic herbs and resins for serene daily prayers.',
    (SELECT id FROM public.categories WHERE slug = 'pooja-festive-essentials' LIMIT 1),
    'Cycle Pure',
    'Pack of 250 Sticks',
    ARRAY['Pack of 100 Sticks', 'Pack of 250 Sticks']::text[],
    'Incense Sticks',
    ARRAY['agarbatti', 'cycle', 'incense', 'pooja', 'dhoop', 'mandir']::text[],
    'https://images.unsplash.com/photo-1608889825205-eebdb9fc5806?auto=format&fit=crop&w=800&q=80',
    true,
    true, -- Published by default for seed inventory
    44
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'CamPure 100% Pure Camphor (Kapoor Tablets)',
    'campure-pure-camphor-tablets',
    'Leaves zero black ash and diffuses pure spiritual fragrance during daily morning and evening aartis.',
    (SELECT id FROM public.categories WHERE slug = 'pooja-festive-essentials' LIMIT 1),
    'CamPure',
    '100g Jar',
    ARRAY['50g Jar', '100g Jar']::text[],
    'Camphor & Batti',
    ARRAY['camphor', 'kapoor', 'aarti', 'pooja', 'campure']::text[],
    'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    45
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Himalaya Extra Moisturizing Baby Soap',
    'himalaya-extra-moisturizing-baby-soap',
    'Enriched with olive and almond oils to gently nourish infant skin without stripping natural moisture.',
    (SELECT id FROM public.categories WHERE slug = 'baby-care' LIMIT 1),
    'Himalaya',
    'Pack of 4 (75g each)',
    ARRAY['Pack of 2', 'Pack of 4']::text[],
    'Baby Bath',
    ARRAY['baby soap', 'himalaya', 'baby care', 'gentle soap']::text[],
    'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    46
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
    id, name, slug, description, category_id, brand, pack_size, 
    variants, subcategory, search_keywords, image_path, is_featured, is_active, sort_order
)
VALUES (
    gen_random_uuid(),
    'Pampers Gentle Wet Baby Wipes',
    'pampers-gentle-wet-baby-wipes',
    'Ultra-soft aloe-vera infused alcohol-free wipes designed for sensitive newborn skin during diaper changes.',
    (SELECT id FROM public.categories WHERE slug = 'baby-care' LIMIT 1),
    'Pampers',
    'Pack of 72 Wipes',
    ARRAY['Pack of 72', 'Pack of 2 x 72']::text[],
    'Baby Diapering',
    ARRAY['baby wipes', 'wipes', 'pampers', 'baby care']::text[],
    'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?auto=format&fit=crop&w=800&q=80',
    false,
    true, -- Published by default for seed inventory
    47
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    brand = EXCLUDED.brand,
    pack_size = EXCLUDED.pack_size,
    variants = EXCLUDED.variants,
    subcategory = EXCLUDED.subcategory,
    search_keywords = EXCLUDED.search_keywords,
    image_path = EXCLUDED.image_path,
    is_featured = EXCLUDED.is_featured,
    is_active = EXCLUDED.is_active,
    sort_order = EXCLUDED.sort_order;


-- ============================================================================
-- HOW TO CREATE YOUR FIRST STORE ADMINISTRATOR:
-- ============================================================================
-- Step A: In your Supabase Dashboard, go to "Authentication" -> "Users" -> "Add User" -> "Create User"
--         Enter your admin email (e.g. admin@sunilkirana.com) and a strong password.
--         Copy the generated User UUID (e.g. '00000000-0000-0000-0000-000000000000').
--
-- Step B: Run the following SQL query below replacing the UUID and email with your account:
--
-- INSERT INTO public.admin_users (user_id, email, role)
-- VALUES (
--     'REPLACE_WITH_YOUR_COPIED_AUTH_USER_UUID',
--     'admin@sunilkirana.com',
--     'admin'
-- )
-- ON CONFLICT (user_id) DO NOTHING;
--
-- Step C: Go to your website at /admin/login and sign in with those credentials!
-- ============================================================================
