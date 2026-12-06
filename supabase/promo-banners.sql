-- Managed homepage banners and slideshow visibility.
-- Run this migration once in the Supabase SQL Editor.

CREATE TABLE IF NOT EXISTS public.promo_banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT,
  image_url TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS promo_banners_display_order_idx
  ON public.promo_banners (sort_order, created_at DESC);

ALTER TABLE public.promo_banners ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Promo banners are viewable by everyone" ON public.promo_banners;
CREATE POLICY "Promo banners are viewable by everyone"
  ON public.promo_banners FOR SELECT USING (is_active = TRUE);

CREATE TABLE IF NOT EXISTS public.promo_banner_settings (
  id BOOLEAN PRIMARY KEY DEFAULT TRUE CHECK (id = TRUE),
  slideshow_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.promo_banner_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Promo banner settings are viewable by everyone" ON public.promo_banner_settings;
CREATE POLICY "Promo banner settings are viewable by everyone"
  ON public.promo_banner_settings FOR SELECT USING (TRUE);

INSERT INTO public.promo_banner_settings (id, slideshow_enabled)
VALUES (TRUE, TRUE)
ON CONFLICT (id) DO NOTHING;

-- Uploads are stored in Supabase Storage so they remain available to visitors
-- on every device and after deployment restarts.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'promo-banners',
  'promo-banners',
  TRUE,
  12582912,
  ARRAY['image/avif', 'image/gif', 'image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Promo banner images are publicly viewable" ON storage.objects;
CREATE POLICY "Promo banner images are publicly viewable"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'promo-banners');

-- Preserve the current official banner as the first managed slide.
INSERT INTO public.promo_banners (title, image_url, sort_order)
SELECT 'ND Sportwear promotion', '/images/promotion/promotion1.png', 0
WHERE to_regclass('public.promo_banners') IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM public.promo_banners WHERE image_url = '/images/promotion/promotion1.png'
  );
