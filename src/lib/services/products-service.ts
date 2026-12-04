import { Product } from '@/types';
import { PRODUCTS as INITIAL_PRODUCTS } from '@/data/products';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';

const STORAGE_KEY = 'nd_products_data';

export const getProducts = async (): Promise<Product[]> => {
  // 1. Try server API route in browser
  if (typeof window !== 'undefined') {
    try {
      const res = await fetch('/api/products', { cache: 'no-store' });
      const result = await res.json();
      if (result.success && Array.isArray(result.data) && result.data.length > 0) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(result.data));
        return result.data;
      }
    } catch (err) {
      console.warn('API /api/products fetch failed, trying direct or local', err);
    }
  }

  // 2. Direct Supabase select fallback
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (data && !error && data.length > 0) {
        return data.map((item: any) => ({
          id: item.id,
          code: item.code,
          nameLao: item.name_lao,
          nameThai: item.name_thai,
          category: item.category,
          categoryLabelLao: item.category_label_lao,
          categoryLabelThai: item.category_label_thai,
          price: Number(item.price),
          priceLabel: item.price_label,
          descriptionLao: item.description_lao || '',
          descriptionThai: item.description_thai || '',
          features: Array.isArray(item.features) ? item.features : [],
          imageMockup: item.image_mockup,
          extraImages: Array.isArray(item.extra_images) ? item.extra_images : [],
          imageFront: item.image_front,
          imageBack: item.image_back,
          collarType: item.collar_type,
          sizes: Array.isArray(item.sizes) ? item.sizes : ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', '++'],
          inStock: item.in_stock ?? true,
          featured: item.featured ?? false,
          themeColor: item.theme_color || '#0B3B95',
        }));
      }
    } catch (err) {
      console.warn('Supabase fetch failed, falling back to local store', err);
    }
  }

  // 3. Fallback to localStorage
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
  }

  return INITIAL_PRODUCTS;
};

export const getProductById = async (id: string): Promise<Product | null> => {
  const products = await getProducts();
  return products.find((p) => p.id === id) || null;
};

export const createProduct = async (product: Omit<Product, 'id'> & { id?: string }): Promise<Product> => {
  const newId = product.id || `product-${Date.now()}`;
  const fullProduct: Product = { ...product, id: newId };

  // 1. Send via server API route which uses Supabase Service Role (bypasses RLS)
  if (typeof window !== 'undefined') {
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fullProduct),
    });

    const json = await res.json();
    if (json.success && json.data) {
      // Update local storage cache
      const current = await getProducts();
      const updated = [json.data, ...current.filter((p) => p.id !== json.data.id)];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return json.data;
    } else {
      console.error('API /api/products create error:', json.error);
      throw new Error(json.error || 'Failed to create product in database');
    }
  }

  // 2. Direct Supabase fallback
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('products')
        .insert({
          id: fullProduct.id,
          code: fullProduct.code,
          name_lao: fullProduct.nameLao,
          name_thai: fullProduct.nameThai,
          category: fullProduct.category,
          category_label_lao: fullProduct.categoryLabelLao,
          category_label_thai: fullProduct.categoryLabelThai,
          price: fullProduct.price,
          price_label: fullProduct.priceLabel,
          description_lao: fullProduct.descriptionLao,
          description_thai: fullProduct.descriptionThai,
          features: fullProduct.features,
          image_mockup: fullProduct.imageMockup,
          extra_images: fullProduct.extraImages || [],
          image_front: fullProduct.imageFront,
          image_back: fullProduct.imageBack,
          collar_type: fullProduct.collarType,
          sizes: fullProduct.sizes,
          in_stock: fullProduct.inStock,
          featured: fullProduct.featured,
          theme_color: fullProduct.themeColor,
        })
        .select()
        .single();

      if (error) {
        console.error('Direct Supabase insert error:', error.message);
      } else if (data) {
        return data;
      }
    } catch (err) {
      console.error('Error inserting product into Supabase', err);
    }
  }

  // 3. Update local storage
  if (typeof window !== 'undefined') {
    const current = await getProducts();
    const updated = [fullProduct, ...current.filter((p) => p.id !== fullProduct.id)];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }

  return fullProduct;
};

export const updateProduct = async (id: string, updates: Partial<Product>): Promise<Product | null> => {
  // 1. Try server API route
  if (typeof window !== 'undefined') {
    const res = await fetch('/api/products', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...updates }),
    });
    const json = await res.json();
    if (json.success && json.data) {
      const current = await getProducts();
      const idx = current.findIndex((p) => p.id === id);
      if (idx !== -1) {
        current[idx] = json.data;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
      }
      return json.data;
    } else {
      throw new Error(json.error || 'Failed to update product in database');
    }
  }

  // 2. Direct Supabase update
  if (isSupabaseConfigured()) {
    try {
      const dbPayload: any = {};
      if (updates.code) dbPayload.code = updates.code;
      if (updates.nameLao) dbPayload.name_lao = updates.nameLao;
      if (updates.nameThai) dbPayload.name_thai = updates.nameThai;
      if (updates.category) dbPayload.category = updates.category;
      if (updates.price) dbPayload.price = updates.price;
      if (updates.priceLabel) dbPayload.price_label = updates.priceLabel;
      if (updates.descriptionLao) dbPayload.description_lao = updates.descriptionLao;
      if (updates.descriptionThai) dbPayload.description_thai = updates.descriptionThai;
      if (updates.imageMockup) dbPayload.image_mockup = updates.imageMockup;
      if (updates.extraImages !== undefined) dbPayload.extra_images = updates.extraImages;
      if (updates.imageFront) dbPayload.image_front = updates.imageFront;
      if (updates.imageBack) dbPayload.image_back = updates.imageBack;
      if (updates.collarType) dbPayload.collar_type = updates.collarType;
      if (updates.inStock !== undefined) dbPayload.in_stock = updates.inStock;

      const { data, error } = await supabase.from('products').update(dbPayload).eq('id', id).select().single();
      if (error) {
        console.error('Direct Supabase update error:', error.message);
      } else if (data) {
        return data;
      }
    } catch (err) {
      console.error('Error updating Supabase product', err);
    }
  }

  // 3. Fallback to localStorage
  if (typeof window !== 'undefined') {
    const current = await getProducts();
    const idx = current.findIndex((p) => p.id === id);
    if (idx !== -1) {
      current[idx] = { ...current[idx], ...updates };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
      return current[idx];
    }
  }

  return null;
};

export const deleteProduct = async (id: string): Promise<boolean> => {
  // 1. Try server API route
  if (typeof window !== 'undefined') {
    const res = await fetch(`/api/products?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    const json = await res.json();
    if (json.success) {
      const current = await getProducts();
      const filtered = current.filter((p) => p.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
      return true;
    } else {
      throw new Error(json.error || 'Failed to delete product from database');
    }
  }

  // 2. Direct Supabase delete
  if (isSupabaseConfigured()) {
    try {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) {
        console.error('Direct Supabase delete error:', error.message);
      } else {
        return true;
      }
    } catch (err) {
      console.error('Error deleting product from Supabase', err);
    }
  }

  if (typeof window !== 'undefined') {
    const current = await getProducts();
    const filtered = current.filter((p) => p.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    return true;
  }

  return false;
};
