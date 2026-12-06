import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { requireBannerAdmin } from '@/lib/server/require-banner-admin';

export const runtime = 'nodejs';

const extensionByType: Record<string, string> = {
  'image/avif': 'avif',
  'image/gif': 'gif',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export async function POST(request: Request) {
  const { admin, denied } = await requireBannerAdmin(request);
  if (denied || !admin) return denied ?? NextResponse.json({ error: 'Not authorized.' }, { status: 401 });
  try {
    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Choose an image to upload.' }, { status: 400 });
    }
    const extension = extensionByType[file.type];
    if (!extension) {
      return NextResponse.json({ error: 'Upload a PNG, JPEG, WebP, GIF, or AVIF image.' }, { status: 400 });
    }
    if (file.size > 12 * 1024 * 1024) {
      return NextResponse.json({ error: 'The banner image must be 12 MB or smaller.' }, { status: 400 });
    }

    const filePath = `${randomUUID()}.${extension}`;
    const { error } = await admin.storage.from('promo-banners').upload(filePath, Buffer.from(await file.arrayBuffer()), {
      contentType: file.type,
      cacheControl: '3600',
      upsert: false,
    });
    if (error) throw error;
    const { data } = admin.storage.from('promo-banners').getPublicUrl(filePath);
    return NextResponse.json({ url: data.publicUrl });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Could not upload the banner image.' }, { status: 500 });
  }
}
