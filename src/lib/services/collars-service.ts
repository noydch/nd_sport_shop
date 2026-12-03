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
  if (typeof window !== 'undefined') {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed: CollarType[] = JSON.parse(raw);
        return shopId ? parsed.filter((c) => !c.shopId || c.shopId === shopId) : parsed;
      } catch {
        // fallback
      }
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_COLLARS));
  }

  if (isSupabaseConfigured()) {
    try {
      let query = supabase.from('collar_types').select('*').order('created_at', { ascending: true });
      if (shopId) query = query.eq('shop_id', shopId);
      const { data } = await query;
      if (data && data.length > 0) {
        return data.map((row: any) => ({
          id: row.id,
          shopId: row.shop_id,
          name: row.name,
          extraPrice: Number(row.extra_price || 0),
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
  const newCollar: CollarType = {
    ...collar,
    id: `collar-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };

  const current = await getCollars();
  await saveCollars([...current, newCollar]);

  if (isSupabaseConfigured() && collar.shopId) {
    try {
      await supabase.from('collar_types').insert({
        shop_id: collar.shopId,
        name: collar.name,
        extra_price: collar.extraPrice || 0,
        description: collar.description || '',
        is_active: collar.isActive,
      });
    } catch (e) {
      console.error('Error inserting collar_type:', e);
    }
  }

  return newCollar;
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

