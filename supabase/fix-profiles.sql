-- =========================================================================
-- FIX: ປົດລັອກ Foreign Key ໃນຕາຕະລາງ profiles ເພື່ອໃຫ້ບັນທຶກເບີໂທ ແລະ Role ໄດ້
-- ກະລຸນານຳໄປວາງ ແລະ ກົດ Run ໃນ Supabase SQL Editor:
-- https://supabase.com/dashboard/project/soaydcekgflywpyixlso/sql
-- =========================================================================

-- 1. ປົດລັອກ Foreign Key ທີ່ເຊື່ອມກັບ auth.users (ເພື່ອຮອງຮັບ WhatsApp & Phone OTP)
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_id_fkey;

-- 2. ຕັ້ງຄ່າໃຫ້ສ້າງ UUID ອັດຕະໂນມັດ ຖ້າບໍ່ໄດ້ສົ່ງຄ່າ id ມາ
ALTER TABLE public.profiles ALTER COLUMN id SET DEFAULT gen_random_uuid();

-- 3. ເປີດສິດອ່ານ/ຂຽນ (RLS) ເພື່ອໃຫ້ສາມາດບັນທຶກ ແລະ ອັບເດດ Role ໄດ້
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;

-- 4. ສ້າງ Unique index ເທິງເບີໂທລະສັບ ເພື່ອປ້ອງກັນຂໍ້ມູນຊ້ຳຊ້ອນ
CREATE UNIQUE INDEX IF NOT EXISTS profiles_phone_idx ON public.profiles (phone);

-- 5. ເພີ່ມບັນຊີ Superadmin ຂອງເຈົ້າຂອງຮ້ານລົງຖານຂໍ້ມູນທັນທີ
INSERT INTO public.profiles (id, phone, full_name, role)
VALUES ('00000000-0000-0000-0000-856205887288', '8562058872883', 'ND Sport Owner (Superadmin)', 'superadmin')
ON CONFLICT (id) DO UPDATE SET role = 'superadmin';
