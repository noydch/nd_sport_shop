import { NextResponse } from 'next/server';
import { requireBannerAdmin } from '@/lib/server/require-banner-admin';

export const runtime = 'nodejs';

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

export async function GET(request: Request) {
  const { admin, denied } = await requireBannerAdmin(request);
  if (denied || !admin) return denied ?? NextResponse.json({ error: 'Not authorized.' }, { status: 401 });
  try {
    const [{ data: banners, error: bannersError }, { data: settings, error: settingsError }] = await Promise.all([
      admin.from('promo_banners').select('*').order('sort_order').order('created_at', { ascending: false }),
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

export async function POST(request: Request) {
  const { admin, denied } = await requireBannerAdmin(request);
  if (denied || !admin) return denied ?? NextResponse.json({ error: 'Not authorized.' }, { status: 401 });
  try {
    const body = await request.json();
    const imageUrl = String(body.imageUrl || '').trim();
    const title = String(body.title || '').trim();
    if (!imageUrl || imageUrl.length > 2048) {
      return NextResponse.json({ error: 'Choose a valid banner image.' }, { status: 400 });
    }
    const { data, error } = await admin.from('promo_banners').insert({
      image_url: imageUrl,
      title: title || null,
      is_active: true,
    }).select().single();
    if (error) throw error;
    return NextResponse.json({ banner: shapeBanner(data) }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Could not save the banner.' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const { admin, denied } = await requireBannerAdmin(request);
  if (denied || !admin) return denied ?? NextResponse.json({ error: 'Not authorized.' }, { status: 401 });
  try {
    const body = await request.json();
    if (typeof body.id === 'string' && body.id) {
      if (typeof body.isActive === 'boolean') {
        const { data, error } = await admin.from('promo_banners').update({
          is_active: body.isActive,
        }).eq('id', body.id).select().single();
        if (error) throw error;
        return NextResponse.json({ banner: shapeBanner(data) });
      }
      const title = String(body.title || '').trim();
      const imageUrl = String(body.imageUrl || '').trim();
      if (!imageUrl || imageUrl.length > 2048) {
        return NextResponse.json({ error: 'Choose a valid banner image.' }, { status: 400 });
      }
      const { data, error } = await admin.from('promo_banners').update({
        title: title || null,
        image_url: imageUrl,
      }).eq('id', body.id).select().single();
      if (error) throw error;
      return NextResponse.json({ banner: {
        id: data.id,
        title: data.title || '',
        imageUrl: data.image_url,
        createdAt: data.created_at,
        sortOrder: data.sort_order,
        isActive: data.is_active,
      } });
    }
    if (typeof body.slideshowEnabled !== 'boolean') {
      return NextResponse.json({ error: 'A slideshow setting is required.' }, { status: 400 });
    }
    const { error } = await admin.from('promo_banner_settings')
      .upsert({ id: true, slideshow_enabled: body.slideshowEnabled, updated_at: new Date().toISOString() }, { onConflict: 'id' });
    if (error) throw error;
    return NextResponse.json({ settings: { slideshowEnabled: body.slideshowEnabled } });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Could not update slideshow settings.' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const { admin, denied } = await requireBannerAdmin(request);
  if (denied || !admin) return denied ?? NextResponse.json({ error: 'Not authorized.' }, { status: 401 });
  try {
    const id = new URL(request.url).searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Banner id is required.' }, { status: 400 });
    const { error } = await admin.from('promo_banners').delete().eq('id', id);
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Could not delete the banner.' }, { status: 500 });
  }
}
