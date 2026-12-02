-- =======================================================
-- ND SPORTWEAR - PROMOTIONS TABLE & ORDERS INTEGRATION
-- Run this in Supabase SQL Editor: https://supabase.com/dashboard/project/_/sql
-- =======================================================

-- 1. Create Promotions Table
CREATE TABLE IF NOT EXISTS public.promotions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  buy_quantity INTEGER NOT NULL DEFAULT 15,
  free_quantity INTEGER NOT NULL DEFAULT 2,
  is_step_multiplier BOOLEAN NOT NULL DEFAULT true,
  is_active BOOLEAN NOT NULL DEFAULT true,
  show_on_website BOOLEAN NOT NULL DEFAULT false,
  badge_text TEXT DEFAULT 'HOT PROMO 🔥',
  start_date DATE,
  end_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Ensure RLS on promotions
ALTER TABLE public.promotions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Promotions viewable by everyone"
  ON public.promotions FOR SELECT USING (true);

CREATE POLICY "Promotions editable only by admin or superadmin"
  ON public.promotions FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('admin', 'superadmin')
    )
  );

-- 2. Add promotion references to orders table
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'promotion_id') THEN
    ALTER TABLE public.orders ADD COLUMN promotion_id TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'promotion_name') THEN
    ALTER TABLE public.orders ADD COLUMN promotion_name TEXT;
  END IF;
END $$;

-- 3. Seed Initial Promotions
INSERT INTO public.promotions (id, name, description, buy_quantity, free_quantity, is_step_multiplier, is_active, show_on_website, badge_text)
VALUES
(
  'promo-15-2',
  'ໂປຣໂມຊັ່ນ 15 ແຖມ 2 (ຄູນຕາມຍອດສັ່ງ)',
  'ສັ່ງຄົບ 15 ໂຕ ແຖມຟຣີ 2 ໂຕ! ສັ່ງ 30 ໂຕ ແຖມ 4 ໂຕ, ສັ່ງ 45 ໂຕ ແຖມ 6 ໂຕ (ຍິ່ງສັ່ງຫຼາຍ ຍິ່ງແຖມຫຼາຍ)',
  15,
  2,
  true,
  true,
  true,
  'HOT PROMO 🔥'
),
(
  'promo-10-1',
  'ໂປຣໂມຊັ່ນ 10 ແຖມ 1 (ມາດຕະຖານ)',
  'ສັ່ງຄົບ 10 ໂຕ ແຖມຟຣີ 1 ໂຕ! ສັ່ງ 20 ໂຕ ແຖມ 2 ໂຕ, ສັ່ງ 30 ໂຕ ແຖມ 3 ໂຕ',
  10,
  1,
  true,
  false,
  false,
  'ຍອດນິຍົມ ✨'
)
ON CONFLICT (id) DO NOTHING;
