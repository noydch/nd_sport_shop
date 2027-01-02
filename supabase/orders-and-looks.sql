-- =======================================================
-- ND SPORTWEAR - ORDERS & MODEL LOOKS MIGRATION
-- Run this in Supabase SQL Editor: https://supabase.com/dashboard/project/_/sql
-- =======================================================

-- 1. Create Model Looks Table (For Model Lookbook Section)
CREATE TABLE IF NOT EXISTS public.model_looks (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  look_title_lao TEXT NOT NULL,
  look_title_thai TEXT NOT NULL,
  subtitle TEXT DEFAULT '',
  model_image TEXT NOT NULL,
  product_id TEXT REFERENCES public.products(id) ON DELETE SET NULL,
  badge TEXT DEFAULT 'BEST SELLER',
  accent_color TEXT DEFAULT '#0B3B95',
  hotspots JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Enable RLS on model_looks
ALTER TABLE public.model_looks ENABLE ROW LEVEL SECURITY;

-- Model looks policies
CREATE POLICY "Model looks viewable by everyone"
  ON public.model_looks FOR SELECT USING (true);

CREATE POLICY "Model looks editable only by admin or superadmin"
  ON public.model_looks FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('admin', 'superadmin')
    )
  );

-- 2. Enhance or Create Orders Table (With Production, Delivery Dates & Financials)
CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY,
  order_number TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  customer_facebook TEXT,
  customer_phone TEXT NOT NULL,
  customer_whatsapp TEXT,
  customer_address TEXT,
  product_id TEXT REFERENCES public.products(id) ON DELETE SET NULL,
  product_code TEXT DEFAULT '',
  product_name TEXT DEFAULT '',
  collar_type TEXT DEFAULT 'ຄໍມົນ',
  fabric_type TEXT DEFAULT '',
  sizes JSONB DEFAULT '[]'::jsonb,
  paid_quantity INTEGER DEFAULT 1 NOT NULL,
  free_quantity INTEGER DEFAULT 0 NOT NULL,
  total_quantity INTEGER DEFAULT 1 NOT NULL,
  custom_details TEXT,
  unit_price NUMERIC DEFAULT 0 NOT NULL,
  cost_price NUMERIC DEFAULT 0 NOT NULL,
  total_amount NUMERIC DEFAULT 0 NOT NULL,
  deposit_amount NUMERIC DEFAULT 0 NOT NULL,
  remaining_amount NUMERIC DEFAULT 0 NOT NULL,
  payment_status TEXT DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'partial', 'paid')),
  order_date DATE DEFAULT CURRENT_DATE,
  production_date DATE,
  delivery_date DATE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_production', 'ready', 'delivered', 'cancelled')),
  notes TEXT,
  images JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Ensure columns exist if table was previously created with fewer columns
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'order_number') THEN
    ALTER TABLE public.orders ADD COLUMN order_number TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'customer_facebook') THEN
    ALTER TABLE public.orders ADD COLUMN customer_facebook TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'production_date') THEN
    ALTER TABLE public.orders ADD COLUMN production_date DATE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'delivery_date') THEN
    ALTER TABLE public.orders ADD COLUMN delivery_date DATE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'deposit_amount') THEN
    ALTER TABLE public.orders ADD COLUMN deposit_amount NUMERIC DEFAULT 0;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'remaining_amount') THEN
    ALTER TABLE public.orders ADD COLUMN remaining_amount NUMERIC DEFAULT 0;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'payment_status') THEN
    ALTER TABLE public.orders ADD COLUMN payment_status TEXT DEFAULT 'unpaid';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'sizes') THEN
    ALTER TABLE public.orders ADD COLUMN sizes JSONB DEFAULT '[]'::jsonb;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'paid_quantity') THEN
    ALTER TABLE public.orders ADD COLUMN paid_quantity INTEGER DEFAULT 1;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'free_quantity') THEN
    ALTER TABLE public.orders ADD COLUMN free_quantity INTEGER DEFAULT 0;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'total_quantity') THEN
    ALTER TABLE public.orders ADD COLUMN total_quantity INTEGER DEFAULT 1;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'total_amount') THEN
    ALTER TABLE public.orders ADD COLUMN total_amount NUMERIC DEFAULT 0;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'cost_price') THEN
    ALTER TABLE public.orders ADD COLUMN cost_price NUMERIC DEFAULT 0;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'price_items') THEN
    ALTER TABLE public.orders ADD COLUMN price_items JSONB DEFAULT '[]'::jsonb;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'plus_size_fee') THEN
    ALTER TABLE public.orders ADD COLUMN plus_size_fee NUMERIC DEFAULT 22000;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'sleeve_type') THEN
    ALTER TABLE public.orders ADD COLUMN sleeve_type TEXT DEFAULT 'short';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'free_items') THEN
    ALTER TABLE public.orders ADD COLUMN free_items JSONB DEFAULT '[]'::jsonb;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'collar_types') THEN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'collar_types' AND column_name = 'cost_price') THEN
      ALTER TABLE public.collar_types ADD COLUMN cost_price NUMERIC DEFAULT 0;
    END IF;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'images') THEN
    ALTER TABLE public.orders ADD COLUMN images JSONB DEFAULT '[]'::jsonb;
  END IF;
END $$;

-- Enable RLS on orders
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Orders policies
CREATE POLICY "Orders viewable by admin or creator"
  ON public.orders FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('admin', 'superadmin')
    ) OR true
  );

CREATE POLICY "Orders editable by admin or superadmin"
  ON public.orders FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('admin', 'superadmin')
    )
  );

-- 3. Seed Initial Model Looks
INSERT INTO public.model_looks (id, code, look_title_lao, look_title_thai, subtitle, model_image, product_id, badge, accent_color, hotspots)
VALUES
(
  'look-01-kingkong',
  'LOOK 01',
  'KINGKONG FC Matchday',
  'KINGKONG FC Matchday',
  'ເສື້ອກິລານາມເຕະຄໍວີ + ໂສ້ງຂາສັ້ນ ND Sport',
  '/images/model-kingkong.png',
  'kingkong-fc-018',
  'BEST SELLER',
  '#D91B79',
  '[
    {"x": 48, "y": 32, "labelLao": "ເສື້ອກິລາ ພິມລາຍ KINGKONG", "labelThai": "เสื้อกีฬาพิมพ์ลาย KINGKONG", "priceLao": "150,000 ກີບ", "priceThai": "250 ฿", "type": "shirt"},
    {"x": 45, "y": 58, "labelLao": "ໂສ້ງຂາສັ້ນ ND Sport Pro", "labelThai": "กางเกงขาสั้น ND Sport Pro", "priceLao": "85,000 ກີບ", "priceThai": "140 ฿", "type": "shorts"},
    {"x": 43, "y": 88, "labelLao": "ຖົງຕີນເຕະບານຍາວ ND Pro", "labelThai": "ถุงเท้าฟุตบอลยาว ND Pro", "priceLao": "35,000 ກີບ", "priceThai": "60 ฿", "type": "socks"},
    {"x": 40, "y": 96, "labelLao": "ເກີບສະຕັດເຕະບານ Professional", "labelThai": "รองเท้าสตั๊ดฟุตบอล Professional", "priceLao": "490,000 ກີບ", "priceThai": "820 ฿", "type": "shoes"}
  ]'::jsonb
),
(
  'look-02-vectory',
  'LOOK 02',
  'ND Eagles Player 25',
  'ND Eagles Player 25',
  'ເສື້ອກິລາກຣາຟິກອິນຊີສີຟ້າຂາວ + ໂສ້ງກິລາຜ້າໄມໂຄຣ',
  '/images/model-vectory.png',
  'vectory-eagles-009',
  'HOT DESIGN',
  '#0B3B95',
  '[
    {"x": 50, "y": 34, "labelLao": "ເສື້ອກິລາ ND EAGLES PLAYER 25", "labelThai": "เสื้อกีฬา ND EAGLES PLAYER 25", "priceLao": "150,000 ກີບ", "priceThai": "250 ฿", "type": "shirt"},
    {"x": 48, "y": 60, "labelLao": "ໂສ້ງກິລາ ND Pro Player", "labelThai": "กางเกงกีฬา ND Pro Player", "priceLao": "85,000 ກີບ", "priceThai": "140 ฿", "type": "shorts"}
  ]'::jsonb
)
ON CONFLICT (id) DO NOTHING;
