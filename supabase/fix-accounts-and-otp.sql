-- Run once in the Supabase SQL Editor.
-- The app's store selector uses text ids. In some deployments public.stores is
-- a view, so store_id intentionally has no foreign key constraint.
ALTER TABLE public.employees
  ADD COLUMN IF NOT EXISTS store_id TEXT;

CREATE INDEX IF NOT EXISTS idx_employees_store_id ON public.employees(store_id);

-- OTPs are short lived and must survive separate serverless requests.
CREATE TABLE IF NOT EXISTS public.otp_codes (
  phone TEXT PRIMARY KEY,
  code TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.otp_codes ENABLE ROW LEVEL SECURITY;

-- The service role key is used only by server routes and bypasses RLS.
REVOKE ALL ON TABLE public.otp_codes FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.otp_codes TO service_role;

-- Do not let the auth.users trigger fail signup when an older profile already
-- contains the same phone number with different punctuation/spacing.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.phone IS NOT NULL AND EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE regexp_replace(COALESCE(p.phone, ''), '\D', '', 'g') =
          regexp_replace(NEW.phone, '\D', '', 'g')
  ) THEN
    RETURN NEW;
  END IF;

  INSERT INTO public.profiles (id, email, phone, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.phone,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Customer'),
    'customer'
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
EXCEPTION WHEN unique_violation THEN
  -- A concurrent signup may have inserted the profile after the EXISTS check.
  RETURN NEW;
END;
$$;
