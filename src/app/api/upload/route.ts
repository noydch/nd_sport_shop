import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import fs from 'fs/promises';
import path from 'path';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    const lowerName = file.name.toLowerCase();
    if (!allowedTypes.includes(file.type) || lowerName.endsWith('.tif') || lowerName.endsWith('.tiff')) {
      return NextResponse.json(
        { error: 'ຮອງຮັບສະເພາະໄຟລ໌ຮູບພາບ JPG, PNG, WebP ເທົ່ານັ້ນ (ບໍ່ຮອງຮັບ .tif/.tiff)' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const ext = path.extname(file.name) || '.jpg';
    const baseName = path.basename(file.name, ext).replace(/[^a-zA-Z0-9_-]/g, '');
    const uniqueName = `product_${Date.now()}_${baseName}${ext}`;

    // Upload to Supabase Storage ('products' bucket) if configured
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (supabaseUrl && supabaseKey) {
      const supabase = createClient(supabaseUrl, supabaseKey);
      const { error: uploadError } = await supabase.storage
        .from('products')
        .upload(uniqueName, buffer, {
          contentType: file.type,
          upsert: true,
        });

      if (!uploadError) {
        const { data: urlData } = supabase.storage.from('products').getPublicUrl(uniqueName);
        return NextResponse.json({
          success: true,
          url: urlData.publicUrl,
          fileName: uniqueName,
        });
      }
      console.warn('Supabase Storage upload failed, falling back to local fs:', uploadError);
    }

    // Local filesystem fallback (for local dev)
    const uploadDir = path.join(process.cwd(), 'public', 'images', 'uploads');
    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(path.join(uploadDir, uniqueName), buffer);

    return NextResponse.json({
      success: true,
      url: `/images/uploads/${uniqueName}`,
      fileName: uniqueName,
    });
  } catch (error: any) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to upload image' },
      { status: 500 }
    );
  }
}
