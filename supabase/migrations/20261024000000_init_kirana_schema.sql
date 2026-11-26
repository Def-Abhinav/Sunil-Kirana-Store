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
