import { NextResponse } from 'next/server';
import { getSupabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function shapeBanner(row: any) {
  return {
    id: row.id,
    title: row.title || '',
    imageUrl: row.image_url,
    createdAt: row.created_at,
    sortOrder: row.sort_order,
    isActive: row.is_active,
  };
}

export async function GET() {
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: 'Banner service is not configured.' }, { status: 503 });
  }
  try {
    const admin = getSupabaseAdmin();
    const [{ data: banners, error: bannersError }, { data: settings, error: settingsError }] = await Promise.all([
      admin.from('promo_banners').select('*').eq('is_active', true).order('sort_order').order('created_at', { ascending: false }),
      admin.from('promo_banner_settings').select('slideshow_enabled').eq('id', true).single(),
    ]);
    if (bannersError) throw bannersError;
    if (settingsError) throw settingsError;
    return NextResponse.json({
      banners: (banners || []).map(shapeBanner),
      settings: { slideshowEnabled: Boolean(settings.slideshow_enabled) },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Could not load banners.' }, { status: 500 });
  }
}
