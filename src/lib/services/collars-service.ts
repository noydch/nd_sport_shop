import { CollarType, CollarOption } from '@/types';
import { supabase, isSupabaseConfigured } from '../supabase/client';

const STORAGE_KEY = 'nd_collars_data';

export const DEFAULT_COLLARS: CollarType[] = [
  {
    id: 'collar-round',
    name: 'ຄໍມົນ (Round Neck)',
    extraPrice: 0,
    description: 'ຄໍມົນມາດຕະຖານ ໃສ່ສະບາຍ',
    isActive: true,
  },
  {
    id: 'collar-v',
    name: 'ຄໍວີ (V-Neck)',
    extraPrice: 0,
    description: 'ຄໍວີສະປອດ ຍອດນິຍົມ',
    isActive: true,
  },
  {
    id: 'collar-polo',
    name: 'ຄໍປົກ (Polo Collar)',
    extraPrice: 15000,
    description: 'ຄໍປົກແບບສຸພາບ ມີກະດຸມ',
    isActive: true,
  },
];

export async function getCollars(shopId?: string): Promise<CollarType[]> {
  if (isSupabaseConfigured()) {
    try {
      let query = supabase.from('collar_types').select('*').order('created_at', { ascending: true });
      if (shopId) query = query.eq('shop_id', shopId);
      const { data, error } = await query;
      if (data && !error) {
        return data.map((row: any) => ({
          id: row.id,
          shopId: row.shop_id,
          name: row.name,
          extraPrice: Number(row.extra_price || 0),
          costPrice: Number(row.cost_price || 0),
          description: row.description,
          isActive: row.is_active ?? true,
          createdAt: row.created_at,
        }));
      }
    } catch (e) {
      console.error('Error loading collar_types from Supabase:', e);
    }
  }

  return DEFAULT_COLLARS;
}

export async function saveCollars(collars: CollarType[]): Promise<void> {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(collars));
  }
}

export async function addCollar(collar: Omit<CollarType, 'id'>): Promise<CollarType> {
  const uuid =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `collar-${Date.now()}`;
  const newCollar: CollarType = {
    ...collar,
    id: uuid,
    createdAt: new Date().toISOString(),
  };

  if (isSupabaseConfigured()) {
    try {
      let resolvedShopId = collar.shopId;
      if (!resolvedShopId) {
        const { data: shopData } = await supabase.from('shops').select('id').limit(1).maybeSingle();
        if (shopData?.id) resolvedShopId = shopData.id;
      }

      const payload: Record<string, any> = {
        id: newCollar.id,
        name: collar.name,
        extra_price: collar.extraPrice || 0,
        cost_price: collar.costPrice || 0,
        description: collar.description || '',
        is_active: collar.isActive,
      };
      if (resolvedShopId) payload.shop_id = resolvedShopId;
      const { error } = await supabase.from('collar_types').insert(payload);
      if (error) {
        console.error('Supabase insert collar_types error:', error.message, error.details, error.hint);
      }
    } catch (e) {
      console.error('Error inserting collar_type:', e);
    }
  }

  return newCollar;
}

export async function updateCollar(
  id: string,
  updates: Partial<Omit<CollarType, 'id'>>
): Promise<CollarType | null> {
  const current = await getCollars();
  let updatedItem: CollarType | null = null;
  const next = current.map((c) => {
    if (c.id === id) {
      updatedItem = { ...c, ...updates };
      return updatedItem;
    }
    return c;
  });
  await saveCollars(next);

  if (isSupabaseConfigured()) {
    try {
      const payload: Record<string, any> = {};
      if (updates.name !== undefined) payload.name = updates.name;
      if (updates.extraPrice !== undefined) payload.extra_price = updates.extraPrice;
      if (updates.costPrice !== undefined) payload.cost_price = updates.costPrice;
      if (updates.description !== undefined) payload.description = updates.description;
      if (updates.isActive !== undefined) payload.is_active = updates.isActive;
      await supabase.from('collar_types').update(payload).eq('id', id);
    } catch {
      // ignore if local-only id
    }
  }

  return updatedItem;
}

export async function deleteCollar(id: string): Promise<void> {
  const current = await getCollars();
  await saveCollars(current.filter((c) => c.id !== id));

  if (isSupabaseConfigured()) {
    try {
      await supabase.from('collar_types').delete().eq('id', id);
    } catch {
      // ignore if local-only id
    }
  }
}

export async function getCollarOptions(shopId?: string): Promise<CollarOption[]> {
  const collars = await getCollars(shopId);
  return collars
    .filter((c) => c.isActive)
    .map((c) => ({
      id: c.id,
      name: c.name,
      nameLao: c.name,
      nameThai: c.name,
      description: c.description || '',
      extraPrice: c.extraPrice || 0,
    }));
}

export function normalizeCollar(collar?: string): string {
  if (!collar || !collar.trim()) return 'ຄໍມົນ (Round Neck)';
  return collar.trim();
}

