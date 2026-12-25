import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase/server';
import { Product } from '@/types';

// Map database row to Product interface
const mapRowToProduct = (item: any): Product => {
  const mockup = item.image_mockup || '/images/product-vectory.jpg';
  const model = item.image_model || (item.image_back && item.image_back !== mockup ? item.image_back : '');

  return {
    id: item.id,
    code: item.code,
    nameLao: item.name_lao || item.code,
    nameThai: item.name_thai || item.code,
    category: item.category,
    categoryLabelLao: item.category_label_lao || (item.category === 'sports' ? 'ເສື້ອກິລາ' : 'ເສື້ອທີມງານ'),
    categoryLabelThai: item.category_label_thai || (item.category === 'sports' ? 'เสื้อกีฬา' : 'เสื้อทีมงาน'),
    price: Number(item.price) || 150000,
    priceLabel: item.price_label || `${Number(item.price || 150000).toLocaleString('en-US')} ກີບ`,
    descriptionLao: item.description_lao || '',
    descriptionThai: item.description_thai || '',
    features: Array.isArray(item.features) ? item.features : [],
    imageMockup: mockup,
    imageFront: item.image_front || mockup,
    imageBack: item.image_back || mockup,
    imageModel: model,
    collarType: item.collar_type || 'ຄໍວີ',
    sizes: Array.isArray(item.sizes) ? item.sizes : ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', '++'],
    inStock: item.in_stock ?? true,
    featured: item.featured ?? false,
    themeColor: item.theme_color || '#0B3B95',
  };
};

// GET /api/products
export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase fetch products error:', error);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      data: (data || []).map(mapRowToProduct),
    });
  } catch (err: any) {
    console.error('API GET products error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

// POST /api/products (Insert new product)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const supabase = getSupabaseAdmin();

    const productId = body.id || `product-${Date.now()}`;
    const code = body.code || `ND-${Date.now()}`;
    const mockup = body.imageMockup || '/images/product-vectory.jpg';
    const model = body.imageModel || body.imageBack || '';
    const front = body.imageFront || mockup;
    const back = model || mockup;
    const price = Number(body.price) || 150000;

    const dbPayload = {
      id: productId,
      code,
      name_lao: body.nameLao || code,
      name_thai: body.nameThai || code,
      category: body.category || 'sports',
      category_label_lao: body.categoryLabelLao || (body.category === 'team' ? 'ເສື້ອທີມງານ' : 'ເສື້ອກິລາ'),
      category_label_thai: body.categoryLabelThai || (body.category === 'team' ? 'เสื้อทีมงาน' : 'เสื้อกีฬา'),
      price,
      price_label: body.priceLabel || `${price.toLocaleString('en-US')} ກີບ`,
      description_lao: body.descriptionLao || '',
      description_thai: body.descriptionThai || '',
      features: Array.isArray(body.features) ? body.features : ['ເນື້ອຜ້າ Micro Polyester 100%'],
      image_mockup: mockup,
      image_front: front,
      image_back: back,
      collar_type: body.collarType || 'ຄໍວີ',
      sizes: Array.isArray(body.sizes) ? body.sizes : ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', '++'],
      in_stock: body.inStock ?? true,
      featured: body.featured ?? false,
      theme_color: body.themeColor || '#0B3B95',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('products')
      .insert(dbPayload)
      .select()
      .single();

    if (error) {
      console.error('Supabase insert product error:', error);
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      data: mapRowToProduct(data),
    });
  } catch (err: any) {
    console.error('API POST products error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

// PUT /api/products (Update product)
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: 'Product ID is required' }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();
    const dbPayload: any = {
      updated_at: new Date().toISOString(),
    };

    if (updates.code) dbPayload.code = updates.code;
    if (updates.nameLao) dbPayload.name_lao = updates.nameLao;
    if (updates.nameThai) dbPayload.name_thai = updates.nameThai;
    if (updates.category) dbPayload.category = updates.category;
    if (updates.categoryLabelLao) dbPayload.category_label_lao = updates.categoryLabelLao;
    if (updates.categoryLabelThai) dbPayload.category_label_thai = updates.categoryLabelThai;
    if (updates.price !== undefined) {
      dbPayload.price = Number(updates.price);
      dbPayload.price_label = `${Number(updates.price).toLocaleString('en-US')} ກີບ`;
    }
    if (updates.priceLabel) dbPayload.price_label = updates.priceLabel;
    if (updates.descriptionLao !== undefined) dbPayload.description_lao = updates.descriptionLao;
    if (updates.descriptionThai !== undefined) dbPayload.description_thai = updates.descriptionThai;
    if (updates.features) dbPayload.features = updates.features;
    if (updates.imageMockup) {
      dbPayload.image_mockup = updates.imageMockup;
      dbPayload.image_front = updates.imageMockup;
    }
    if (updates.imageFront && !updates.imageMockup) dbPayload.image_front = updates.imageFront;
    if (updates.imageModel !== undefined) {
      dbPayload.image_back = updates.imageModel || updates.imageMockup || '';
    } else if (updates.imageBack) {
      dbPayload.image_back = updates.imageBack;
    }
    if (updates.collarType) dbPayload.collar_type = updates.collarType;
    if (updates.sizes) dbPayload.sizes = updates.sizes;
    if (updates.inStock !== undefined) dbPayload.in_stock = updates.inStock;
    if (updates.featured !== undefined) dbPayload.featured = updates.featured;
    if (updates.themeColor) dbPayload.theme_color = updates.themeColor;

    const { data, error } = await supabase
      .from('products')
      .update(dbPayload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Supabase update product error:', error);
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      data: mapRowToProduct(data),
    });
  } catch (err: any) {
    console.error('API PUT products error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

// DELETE /api/products?id=...
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, error: 'Product ID is required' }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from('products').delete().eq('id', id);

    if (error) {
      console.error('Supabase delete product error:', error);
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('API DELETE products error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
