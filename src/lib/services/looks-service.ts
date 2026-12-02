import { ModelLook, Product } from '@/types';
import { MODEL_LOOKS } from '@/data/looks';
import { getProducts } from '@/lib/services/products-service';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';

const STORAGE_KEY = 'nd_looks_data';

export const getLooks = async (): Promise<ModelLook[]> => {
  const allProducts = await getProducts();

  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('model_looks')
        .select('*')
        .order('created_at', { ascending: true });

      if (data && !error && data.length > 0) {
        return data.map((item: any) => {
          const associatedProduct =
            allProducts.find((p) => p.id === item.product_id) || allProducts[0];

          return {
            id: item.id,
            code: item.code,
            lookTitleLao: item.look_title_lao,
            lookTitleThai: item.look_title_thai,
            subtitle: item.subtitle || '',
            modelImage: item.model_image,
            productId: item.product_id,
            product: associatedProduct,
            badge: item.badge || 'POPULAR',
            accentColor: item.accent_color || '#0B3B95',
            hotspots: Array.isArray(item.hotspots) ? item.hotspots : [],
            createdAt: item.created_at,
          };
        });
      }
    } catch (err) {
      console.warn('Supabase fetch failed for model_looks, using local store', err);
    }
  }

  // Fallback to localStorage or default
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed: ModelLook[] = JSON.parse(saved);
        // Re-attach fresh product data if needed
        return parsed.map((l) => ({
          ...l,
          product: allProducts.find((p) => p.id === l.productId || p.id === l.product?.id) || l.product || allProducts[0],
        }));
      } catch (e) {
        console.error(e);
      }
    }
  }

  return MODEL_LOOKS;
};

export const getLookById = async (id: string): Promise<ModelLook | null> => {
  const looks = await getLooks();
  return looks.find((l) => l.id === id) || null;
};

export const createLook = async (lookData: Omit<ModelLook, 'id' | 'createdAt'>): Promise<ModelLook> => {
  const allProducts = await getProducts();
  const id = `look-${Date.now()}`;
  const now = new Date().toISOString();

  const associatedProduct =
    allProducts.find((p) => p.id === lookData.productId || p.id === lookData.product?.id) ||
    lookData.product ||
    allProducts[0];

  const newLook: ModelLook = {
    ...lookData,
    id,
    productId: associatedProduct.id,
    product: associatedProduct,
    createdAt: now,
  };

  if (isSupabaseConfigured()) {
    try {
      await supabase.from('model_looks').insert({
        id: newLook.id,
        code: newLook.code,
        look_title_lao: newLook.lookTitleLao,
        look_title_thai: newLook.lookTitleThai,
        subtitle: newLook.subtitle,
        model_image: newLook.modelImage,
        product_id: associatedProduct.id,
        badge: newLook.badge,
        accent_color: newLook.accentColor,
        hotspots: newLook.hotspots,
      });
    } catch (err) {
      console.error('Error inserting model look into Supabase', err);
    }
  }

  if (typeof window !== 'undefined') {
    const current = await getLooks();
    const updated = [...current, newLook];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }

  return newLook;
};

export const updateLook = async (id: string, updates: Partial<ModelLook>): Promise<ModelLook | null> => {
  const currentLooks = await getLooks();
  const existing = currentLooks.find((l) => l.id === id);
  if (!existing) return null;

  const allProducts = await getProducts();
  const productId = updates.productId || updates.product?.id || existing.productId || existing.product?.id;
  const product = allProducts.find((p) => p.id === productId) || existing.product;

  const updatedLook: ModelLook = {
    ...existing,
    ...updates,
    productId: product.id,
    product,
  };

  if (isSupabaseConfigured()) {
    try {
      const dbPayload: any = {};
      if (updates.code) dbPayload.code = updates.code;
      if (updates.lookTitleLao) dbPayload.look_title_lao = updates.lookTitleLao;
      if (updates.lookTitleThai) dbPayload.look_title_thai = updates.lookTitleThai;
      if (updates.subtitle !== undefined) dbPayload.subtitle = updates.subtitle;
      if (updates.modelImage) dbPayload.model_image = updates.modelImage;
      if (productId) dbPayload.product_id = productId;
      if (updates.badge) dbPayload.badge = updates.badge;
      if (updates.accentColor) dbPayload.accent_color = updates.accentColor;
      if (updates.hotspots) dbPayload.hotspots = updates.hotspots;

      await supabase.from('model_looks').update(dbPayload).eq('id', id);
    } catch (err) {
      console.error('Error updating model look in Supabase', err);
    }
  }

  if (typeof window !== 'undefined') {
    const updatedList = currentLooks.map((l) => (l.id === id ? updatedLook : l));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
  }

  return updatedLook;
};

export const deleteLook = async (id: string): Promise<boolean> => {
  if (isSupabaseConfigured()) {
    try {
      await supabase.from('model_looks').delete().eq('id', id);
    } catch (err) {
      console.error('Error deleting model look in Supabase', err);
    }
  }

  if (typeof window !== 'undefined') {
    const current = await getLooks();
    const updated = current.filter((l) => l.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }

  return true;
};
