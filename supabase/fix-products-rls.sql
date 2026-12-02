-- =======================================================
-- ND SPORTWEAR - FIX PRODUCTS RLS PERMISSION
-- Run this in Supabase SQL Editor if you want to allow direct client inserts/updates:
-- https://supabase.com/dashboard/project/_/sql
-- =======================================================

-- 1. Drop the restrictive admin-only policy if it blocks unauthenticated/demo admin sessions
DROP POLICY IF EXISTS "Products editable only by admin or superadmin" ON public.products;
DROP POLICY IF EXISTS "Products are editable by everyone" ON public.products;

-- 2. Create an open editable policy for products table
CREATE POLICY "Products are editable by everyone"
  ON public.products
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- (Optional) If you prefer to disable RLS on products table completely:
-- ALTER TABLE public.products DISABLE ROW LEVEL SECURITY;
