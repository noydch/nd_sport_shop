-- =======================================================
-- ND SPORTWEAR - SUPABASE DATABASE SCHEMA
-- Roles: customer, admin, superadmin
-- =======================================================

-- 1. Create User Roles Enum (customer, graphic, admin, superadmin)
CREATE TYPE user_role AS ENUM ('customer', 'graphic', 'admin', 'superadmin');

-- 1.5 Create Stores Table (Multi-tenant / SaaS)
CREATE TABLE IF NOT EXISTS public.stores (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  logo_url TEXT DEFAULT '/images/nd-logo.png',
  whatsapp TEXT DEFAULT '8562058872883',
  facebook_url TEXT DEFAULT 'https://www.facebook.com/ND.sportwear13',
  tiktok_url TEXT DEFAULT 'https://www.tiktok.com/@nd_sportwear04',
  theme_color TEXT DEFAULT '#0B3B95',
  is_active BOOLEAN DEFAULT TRUE NOT NULL,
  fb_page_id TEXT,
  fb_page_access_token TEXT,
  fb_verify_token TEXT DEFAULT 'nd_sportwear_verify_2026',
  fb_auto_reply_enabled BOOLEAN DEFAULT FALSE,
  fb_auto_reply_rules JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.stores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Stores viewable by everyone"
  ON public.stores FOR SELECT USING (true);

CREATE POLICY "Stores editable only by superadmin"
  ON public.stores FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'superadmin'
    )
  );

-- Seed default store
INSERT INTO public.stores (id, slug, name)
VALUES ('nd-sportwear', 'nd-sportwear', 'ND SPORTWEAR')
ON CONFLICT (id) DO NOTHING;

-- 2. Create Profiles Table (Linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT,
  phone TEXT,
  full_name TEXT,
  role user_role DEFAULT 'customer' NOT NULL,
  store_id TEXT REFERENCES public.stores(id) ON DELETE SET NULL DEFAULT 'nd-sportwear',
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Public profiles are viewable by everyone" 
  ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile" 
  ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile" 
  ON public.profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins and Superadmins can update any profile" 
  ON public.profiles FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role IN ('admin', 'superadmin')
    )
  );

-- Trigger to create profile automatically on auth.user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, phone, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.phone,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Customer'),
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'customer')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 3. Products Table (Shirt Designs / Mockups)
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  store_id TEXT REFERENCES public.stores(id) ON DELETE CASCADE DEFAULT 'nd-sportwear',
  code TEXT NOT NULL UNIQUE,
  name_lao TEXT NOT NULL,
  name_thai TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('sports', 'team')),
  category_label_lao TEXT NOT NULL,
  category_label_thai TEXT NOT NULL,
  price NUMERIC NOT NULL DEFAULT 150000,
  price_label TEXT NOT NULL,
  description_lao TEXT,
  description_thai TEXT,
  features JSONB DEFAULT '[]'::jsonb,
  image_mockup TEXT NOT NULL,
  image_front TEXT NOT NULL,
  image_back TEXT NOT NULL,
  collar_type TEXT NOT NULL DEFAULT 'V-Neck (ຄໍວີ)',
  sizes JSONB DEFAULT '["XS","S","M","L","XL","2XL","3XL","4XL","5XL","++"]'::jsonb,
  in_stock BOOLEAN DEFAULT TRUE,
  featured BOOLEAN DEFAULT FALSE,
  theme_color TEXT DEFAULT '#0B3B95',
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Enable RLS on products
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Products viewable by everyone" 
  ON public.products FOR SELECT USING (true);

CREATE POLICY "Products editable only by admin or superadmin" 
  ON public.products FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role IN ('admin', 'superadmin')
    )
  );

-- 4. Fabrics Table (Fabric Types & Prices)
CREATE TABLE IF NOT EXISTS public.fabrics (
  id TEXT PRIMARY KEY,
  name_lao TEXT NOT NULL,
  name_thai TEXT NOT NULL,
  name_eng TEXT NOT NULL,
  image TEXT NOT NULL,
  weight TEXT NOT NULL DEFAULT '155 - 160 ກຣາມ',
  highlights JSONB DEFAULT '[]'::jsonb,
  description_lao TEXT,
  description_thai TEXT,
  popular_for_lao TEXT,
  popular_for_thai TEXT,
  price_round_neck NUMERIC DEFAULT 110000,
  price_collar NUMERIC DEFAULT 130000,
  price_collar_long_sleeve NUMERIC DEFAULT 145000,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Enable RLS on fabrics
ALTER TABLE public.fabrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Fabrics viewable by everyone" 
  ON public.fabrics FOR SELECT USING (true);

CREATE POLICY "Fabrics editable only by admin or superadmin" 
  ON public.fabrics FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role IN ('admin', 'superadmin')
    )
  );

-- 4.5 Collar Types Table (ຄໍທຳມະດາ / ຄໍປົກ)
CREATE TABLE IF NOT EXISTS public.collar_types (
  id TEXT PRIMARY KEY,
  name_lao TEXT NOT NULL,
  name_thai TEXT NOT NULL,
  sort_order INTEGER DEFAULT 1,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.collar_types ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Collar types viewable by everyone" 
  ON public.collar_types FOR SELECT USING (true);

CREATE POLICY "Collar types editable only by admin or superadmin" 
  ON public.collar_types FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role IN ('admin', 'superadmin')
    )
  );

-- 5. Orders / Inquiries Table (Customer Orders)
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  product_id TEXT REFERENCES public.products(id) ON DELETE SET NULL,
  fabric_id TEXT REFERENCES public.fabrics(id) ON DELETE SET NULL,
  size TEXT NOT NULL,
  custom_name TEXT,
  custom_number TEXT,
  quantity INTEGER NOT NULL DEFAULT 1,
  collar_type TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'in_production', 'delivered', 'cancelled')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Enable RLS on orders
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customers can view their own orders" 
  ON public.orders FOR SELECT USING (
    auth.uid() = customer_id OR customer_id IS NULL
  );

CREATE POLICY "Anyone can insert order" 
  ON public.orders FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins and Superadmins can manage all orders" 
  ON public.orders FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role IN ('admin', 'superadmin')
    )
  );

-- 6. Insert Default Seed Data (4 Shirts & 7 Fabrics)
INSERT INTO public.products (id, code, name_lao, name_thai, category, category_label_lao, category_label_thai, price, price_label, description_lao, description_thai, image_mockup, image_front, image_back, collar_type, theme_color, featured)
VALUES
('kingkong-fc-018', 'N2026-11-N018', 'ເສື້ອກິລາ ທີມງາມຊາມິມ KINGKONG FOOTBALL CLUB', 'เสื้อกีฬาฟุตบอล KINGKONG FOOTBALL CLUB (ทีมงามซามิม)', 'sports', 'ເສື້ອກິລາ', 'เสื้อกีฬา', 150000, '150,000 ກີບ (~250 ฿)', 'ເສື້ອກິລາບານເຕະພິມລາຍຄຸນນະພາບສູງ ໂທນສີບົວ-ຂາວ-ດຳ ຄໍວີສະປອດ', 'เสื้อกีฬาฟุตบอลพิมพ์ลายระดับพรีเมียม โทนสีชมพู-ขาว-ดำ คอวีสปอร์ต', '/images/product-kingkong.jpg', '/images/shirt-kingkong.jpg', '/images/back-kingkong.jpg', 'V-Neck (ຄໍວີ)', '#D91B79', true),
('vectory-eagles-009', 'N2026-11-N009', 'ເສື້ອກິລາ Vectory ND SPORTWEAR - EAGLES PLAYER 25', 'เสื้อกีฬา Vectory ND SPORTWEAR - EAGLES PLAYER 25', 'sports', 'ເສື້ອກິລາ', 'เสื้อกีฬา', 150000, '150,000 ກີບ (~250 ฿)', 'ເສື້ອກິລາໂທນສີຂາວຕັດນ້ຳເງິນລວດລາຍ Eagle Vector ທັນສະໄໝ', 'เสื้อกีฬาพิมพ์ลายโทนสีขาวตัดน้ำเงิน ลายกราฟิกอินทรีสุดพรีเมียม', '/images/product-vectory.jpg', '/images/shirt-vectory.jpg', '/images/back-vectory.jpg', 'V-Neck (ຄໍວີ)', '#0B3B95', true),
('bear-siatong-041', 'N26-11-041', 'ເສື້ອທີມງານ ພິມລາຍ "ເສ່ຍຕ້ອງຈັດໃຫ້ - ເຈັບເມື່ອໃດກໍ່ໂທມາ"', 'เสื้อทีมงานพิมพ์ลาย "เสี่ยต้องจัดให้ - เจ็บเมื่อไหร่ก็โทรมา" ลายหมี Street Art', 'team', 'ເສື້ອທີມງານ', 'เสื้อทีมงาน', 160000, '160,000 ກີບ (~260 ฿)', 'ເສື້ອທີມງານພິມລາຍເຕັມໂຕ ລາຍຫມີ Street Art ສຸດເທ່', 'เสื้อทีมงานพิมพ์ลายเต็มตัว กราฟิกหมี Street Art', '/images/product-bear.jpg', '/images/shirt-bear.jpg', '/images/back-bear.jpg', 'Round-Neck (ຄໍກົມ)', '#E63946', true),
('truck-pa-thai-039', 'N26-11-039', 'ເສື້ອທີມງານ ພິມລາຍ "ທີເດັດປ່າໄທ #ຂອງຫຼິ້ນໄວລຸ້ນ"', 'เสื้อทีมงานพิมพ์ลาย "ทีเด็ดป่าไทย #ของเล่นวัยรุ่น" สายรถขุด-รถบรรทุก', 'team', 'ເສື້ອທີມງານ', 'เสื้อทีมงาน', 160000, '160,000 ກີບ (~260 ฿)', 'ເສື້ອທີມງານສາຍລົດຂຸດ-ລົດບັນທຸກ ທີເດັດປ່າໄທ', 'เสื้อทีมงานสายลุย รถขุด รถบรรทุก รับขุดสระ ถมที่', '/images/product-truck.jpg', '/images/shirt-truck.jpg', '/images/back-truck.jpg', 'Round-Neck (ຄໍກົມ)', '#00A896', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.fabrics (id, name_lao, name_thai, name_eng, image, weight, price_round_neck, price_collar, price_collar_long_sleeve)
VALUES
('fabric-mait-sali', 'ຜ້າເມັດສາລີ', 'ผ้าเม็ดสาลี', 'Corn Grain Knit (Pique)', '/images/fabric/fabric-02-mait-sali.jpg', '155 - 160 ກຣາມ', 110000, 130000, 145000),
('fabric-hang-phueng', 'ຜ້າຮັງເຜິ້ງ', 'ผ้ารังผึ้ง', 'Honeycomb Mesh', '/images/fabric/fabric-03-hang-phueng.jpg', '155 - 160 ກຣາມ', 110000, 130000, 145000),
('fabric-dao-krajai', 'ຜ້າດາວກະຈາຍ', 'ผ้าดาวกระจาย', 'Starburst Eyelet Mesh', '/images/fabric/fabric-04-dao-krajai.jpg', '155 - 160 ກຣາມ', 110000, 130000, 145000),
('fabric-micro', 'ຜ້າໄມໂຄຣ', 'ผ้าไมโคร', 'Micro Polyester Smooth', '/images/fabric/fabric-05-micro.jpg', '155 - 160 ກຣາມ', 110000, 130000, 145000),
('fabric-nike', 'ຜ້າໄນກີ້', 'ผ้าไนกี้', 'Pro Athletic Weave (Nike Style)', '/images/fabric/fabric-06-nike.jpg', '155 - 160 ກຣາມ', 110000, 130000, 145000),
('fabric-leow-khuang', 'ຜ້າລີ້ວຂວາງ', 'ผ้าลิ้วขวาง', 'Horizontal Rib Weave', '/images/fabric/fabric-07-leow-khuang.jpg', '155 - 160 ກຣາມ', 110000, 130000, 145000),
('fabric-khao-san', 'ຜ້າເມັດເຂົ້າສານ', 'ผ้าเม็ดข้าวสาร', 'Rice Grain Texture', '/images/fabric/fabric-08-khao-san.jpg', '155 - 160 ກຣາມ', 110000, 130000, 145000)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.collar_types (id, name_lao, name_thai, sort_order)
VALUES
('regular', 'ຄໍທຳມະດາ', 'คอธรรมดา', 1),
('polo', 'ຄໍປົກ', 'คอปก', 2)
ON CONFLICT (id) DO NOTHING;
