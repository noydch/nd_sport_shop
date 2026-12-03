-- ============================================================
-- Multi-Tenant SaaS Schema for ND-Sport-Shop
-- Tables: shops, employees, customers, collar_types
-- + shop_id foreign keys on products, orders, fabrics, promotions
-- ============================================================

-- 1. SHOPS (Core tenant table)
CREATE TABLE IF NOT EXISTS public.shops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  logo_url TEXT,
  phone TEXT,
  address TEXT,
  fb_page_id TEXT,
  fb_bot_plan TEXT DEFAULT 'lifetime',
  fb_bot_expires_at TIMESTAMPTZ,
  fb_page_name TEXT,
  fb_page_picture TEXT,
  fb_page_access_token TEXT,
  fb_verify_token TEXT DEFAULT 'nd_sportwear_verify_2026',
  fb_auto_reply_enabled BOOLEAN DEFAULT true,
  fb_auto_reply_rules JSONB DEFAULT '[]'::jsonb,
  fb_default_fallback_text TEXT,
  fb_comment_auto_reply_enabled BOOLEAN DEFAULT true,
  fb_comment_reply_text TEXT,
  fb_comment_templates JSONB DEFAULT '[]'::jsonb,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. EMPLOYEES (Shop Owners & Staff; Superadmin has shop_id = NULL)
CREATE TABLE IF NOT EXISTS public.employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  shop_id UUID REFERENCES public.shops(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  role TEXT NOT NULL CHECK (role IN ('superadmin', 'owner', 'staff')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. CUSTOMERS (Scoped per shop)
CREATE TABLE IF NOT EXISTS public.customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT,
  facebook_psid TEXT,
  address TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. COLLAR TYPES (Scoped per shop)
CREATE TABLE IF NOT EXISTS public.collar_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  extra_price NUMERIC DEFAULT 0,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Add shop_id to existing tables (if they exist)
ALTER TABLE IF EXISTS public.products ADD COLUMN IF NOT EXISTS shop_id UUID REFERENCES public.shops(id) ON DELETE CASCADE;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS shop_id UUID REFERENCES public.shops(id) ON DELETE CASCADE;
ALTER TABLE IF EXISTS public.fabrics ADD COLUMN IF NOT EXISTS shop_id UUID REFERENCES public.shops(id) ON DELETE CASCADE;
ALTER TABLE IF EXISTS public.promotions ADD COLUMN IF NOT EXISTS shop_id UUID REFERENCES public.shops(id) ON DELETE CASCADE;

-- 6. Indexes for fast tenant filtering
CREATE INDEX IF NOT EXISTS idx_employees_shop_id ON public.employees(shop_id);
CREATE INDEX IF NOT EXISTS idx_customers_shop_id ON public.customers(shop_id);
CREATE INDEX IF NOT EXISTS idx_collar_types_shop_id ON public.collar_types(shop_id);
CREATE INDEX IF NOT EXISTS idx_products_shop_id ON public.products(shop_id);
CREATE INDEX IF NOT EXISTS idx_orders_shop_id ON public.orders(shop_id);
