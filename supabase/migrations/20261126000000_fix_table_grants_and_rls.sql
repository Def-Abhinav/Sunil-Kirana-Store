-- ============================================================================
-- Sunil Kirana Store - Corrective Migration: PostgreSQL Grants & RLS Policies
-- Fixes SQLSTATE 42501 ("permission denied for table categories" / "products")
-- without deleting existing data, recreating tables, or weakening RLS.
-- Note: categories, products, and admin_users all use UUID primary keys
--       (gen_random_uuid() or auth.users FK) with no SERIAL/IDENTITY sequences.
-- ============================================================================

BEGIN;

-- 1. Ensure schema usage privileges
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- 2. Harden public.is_admin() with an empty search_path and fully qualified objects
--    (SECURITY DEFINER avoids recursive RLS on admin_users and checks auth.uid() strictly)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.admin_users
        WHERE user_id = auth.uid()
          AND role = 'admin'
    );
$$;

-- Explicitly revoke EXECUTE from PUBLIC before granting only to required roles
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated, service_role;

-- 3. Fix table-level PostgreSQL GRANT privileges on categories, products, and admin_users
--    (GRANT allows attempting the operation; RLS still enforces row-level authorization)
REVOKE ALL ON TABLE public.categories FROM PUBLIC;
REVOKE ALL ON TABLE public.products FROM PUBLIC;

REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.categories FROM anon;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.products FROM anon;
REVOKE TRUNCATE ON TABLE public.categories, public.products FROM authenticated;

GRANT SELECT ON TABLE public.categories TO anon;
GRANT SELECT ON TABLE public.products TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.categories TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.products TO authenticated;

GRANT ALL ON TABLE public.categories, public.products, public.admin_users TO service_role;

-- Keep admin_users allowlist strictly non-writable from client roles
REVOKE ALL ON TABLE public.admin_users FROM PUBLIC;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.admin_users FROM anon, authenticated;
GRANT SELECT ON TABLE public.admin_users TO authenticated;

-- 4. Ensure Row Level Security remains enabled on all exposed tables
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- 5. Remove ALL existing RLS policies on categories, products, and admin_users
--    (eliminates any obsolete, manually created, or conflicting permissive policies)
DO $$
DECLARE
    pol RECORD;
BEGIN
    FOR pol IN
        SELECT schemaname, tablename, policyname
        FROM pg_policies
        WHERE schemaname = 'public'
          AND tablename IN ('categories', 'products', 'admin_users')
    LOOP
        EXECUTE format(
            'DROP POLICY IF EXISTS %I ON %I.%I;',
            pol.policyname,
            pol.schemaname,
            pol.tablename
        );
    END LOOP;
END
$$;

-- 6. Recreate least-privilege RLS policies on public.categories
CREATE POLICY "Public and Admin Read Categories" ON public.categories
    FOR SELECT TO anon, authenticated
    USING (
        is_active = true OR public.is_admin()
    );

CREATE POLICY "Admin Insert Categories" ON public.categories
    FOR INSERT TO authenticated
    WITH CHECK (public.is_admin());

CREATE POLICY "Admin Update Categories" ON public.categories
    FOR UPDATE TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

CREATE POLICY "Admin Delete Categories" ON public.categories
    FOR DELETE TO authenticated
    USING (public.is_admin());

-- 7. Recreate least-privilege RLS policies on public.products
CREATE POLICY "Public and Admin Read Products" ON public.products
    FOR SELECT TO anon, authenticated
    USING (
        is_active = true OR public.is_admin()
    );

CREATE POLICY "Admin Insert Products" ON public.products
    FOR INSERT TO authenticated
    WITH CHECK (public.is_admin());

CREATE POLICY "Admin Update Products" ON public.products
    FOR UPDATE TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

CREATE POLICY "Admin Delete Products" ON public.products
    FOR DELETE TO authenticated
    USING (public.is_admin());

-- 8. Recreate least-privilege RLS policy on public.admin_users
--    (no INSERT/UPDATE/DELETE policies exist; client writes are blocked)
CREATE POLICY "Admins View Admin Allowlist" ON public.admin_users
    FOR SELECT TO authenticated
    USING (public.is_admin());

COMMIT;
