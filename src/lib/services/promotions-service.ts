import { Promotion } from '@/types';
import { INITIAL_PROMOTIONS } from '@/data/promotions';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';

const STORAGE_KEY = 'nd_promotions_data';

// Helper to check if a promotion is currently valid and not expired
export function isPromotionValid(promo?: Promotion | null): boolean {
  if (!promo || !promo.isActive) return false;
  const now = new Date();

  // Check start date if specified
  if (promo.startDate) {
    const start = new Date(promo.startDate);
    if (now < start) return false;
  }

  // Check end date if specified
  if (promo.endDate) {
    const end = new Date(promo.endDate);
    if (promo.endDate.length === 10) {
      end.setHours(23, 59, 59, 999);
    }
    if (now > end) return false;
  }

  return true;
}

// Helper to get remaining time details for countdown and admin UI badges
export function getPromotionTimeStatus(promo: Promotion): {
  status: 'active' | 'expired' | 'upcoming' | 'inactive';
  remainingMs: number;
  label: string;
} {
  if (!promo.isActive) {
    return { status: 'inactive', remainingMs: 0, label: 'ປິດໃຊ້ງານ' };
  }
  const now = new Date().getTime();

  if (promo.startDate) {
    const start = new Date(promo.startDate).getTime();
    if (now < start) {
      return { status: 'upcoming', remainingMs: start - now, label: 'ຍັງບໍ່ຮອດກຳນົດເລີ່ມ' };
    }
  }

  if (promo.endDate) {
    const end = new Date(promo.endDate);
    if (promo.endDate.length === 10) {
      end.setHours(23, 59, 59, 999);
    }
    const endMs = end.getTime();
    if (now > endMs) {
      return { status: 'expired', remainingMs: 0, label: 'ໝົດອາຍຸແລ້ວ' };
    }
    return { status: 'active', remainingMs: endMs - now, label: 'ກຳລັງເປີດໃຊ້' };
  }

  return { status: 'active', remainingMs: Infinity, label: 'ບໍ່ມີກຳນົດໝົດອາຍຸ' };
}

// Helper to calculate bonus shirts based on order paid quantity and promotion rules
export function calculateBonusShirts(paidQuantity: number, promo?: Promotion | null): number {
  if (!promo || !isPromotionValid(promo)) return 0;
  if (!promo.buyQuantity || promo.buyQuantity <= 0) return 0;
  if (paidQuantity < promo.buyQuantity) return 0;

  if (promo.isStepMultiplier) {
    const steps = Math.floor(paidQuantity / promo.buyQuantity);
    return steps * (promo.freeQuantity || 0);
  }

  return promo.freeQuantity || 0;
}

const mapFromDb = (row: any): Promotion => ({
  id: row.id,
  name: row.name,
  description: row.description || '',
  buyQuantity: Number(row.buy_quantity) || 15,
  freeQuantity: Number(row.free_quantity) || 2,
  isStepMultiplier: row.is_step_multiplier ?? true,
  isActive: row.is_active ?? true,
  showOnWebsite: row.show_on_website ?? false,
  badgeText: row.badge_text || '',
  startDate: row.start_date || undefined,
  endDate: row.end_date || undefined,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const mapToDb = (promo: Partial<Promotion>) => {
  const payload: any = {};
  if (promo.name !== undefined) payload.name = promo.name;
  if (promo.description !== undefined) payload.description = promo.description;
  if (promo.buyQuantity !== undefined) payload.buy_quantity = Number(promo.buyQuantity);
  if (promo.freeQuantity !== undefined) payload.free_quantity = Number(promo.freeQuantity);
  if (promo.isStepMultiplier !== undefined) payload.is_step_multiplier = Boolean(promo.isStepMultiplier);
  if (promo.isActive !== undefined) payload.is_active = Boolean(promo.isActive);
  if (promo.showOnWebsite !== undefined) payload.show_on_website = Boolean(promo.showOnWebsite);
  if (promo.badgeText !== undefined) payload.badge_text = promo.badgeText;
  if (promo.startDate !== undefined) payload.start_date = promo.startDate || null;
  if (promo.endDate !== undefined) payload.end_date = promo.endDate || null;
  payload.updated_at = new Date().toISOString();
  return payload;
};

export const getPromotions = async (): Promise<Promotion[]> => {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('promotions')
        .select('*')
        .order('created_at', { ascending: false });

      if (data && !error && data.length > 0) {
        return data.map(mapFromDb);
      }
    } catch (err) {
      console.warn('Supabase promotions fetch failed, fallback to local', err);
    }
  }

  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_PROMOTIONS));
  }

  return INITIAL_PROMOTIONS;
};

export const getActivePromotions = async (): Promise<Promotion[]> => {
  const all = await getPromotions();
  return all.filter((p) => isPromotionValid(p));
};

export const getWebsitePromotions = async (): Promise<Promotion[]> => {
  const all = await getPromotions();
  return all.filter((p) => isPromotionValid(p) && p.showOnWebsite);
};

export const createPromotion = async (
  promoData: Omit<Promotion, 'id' | 'createdAt' | 'updatedAt'>
): Promise<Promotion> => {
  const now = new Date().toISOString();
  const id = `promo-${Date.now()}`;
  const newPromo: Promotion = {
    ...promoData,
    id,
    createdAt: now,
    updatedAt: now,
  };

  if (isSupabaseConfigured()) {
    try {
      const dbPayload = {
        id,
        ...mapToDb(newPromo),
        created_at: now,
      };
      const { data, error } = await supabase
        .from('promotions')
        .insert(dbPayload)
        .select()
        .single();

      if (data && !error) {
        return mapFromDb(data);
      }
    } catch (err) {
      console.warn('Supabase create promotion failed, saving locally', err);
    }
  }

  if (typeof window !== 'undefined') {
    const current = await getPromotions();
    const updated = [newPromo, ...current];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }

  return newPromo;
};

export const updatePromotion = async (
  id: string,
  updates: Partial<Promotion>
): Promise<Promotion | null> => {
  if (isSupabaseConfigured()) {
    try {
      const dbPayload = mapToDb(updates);
      const { data, error } = await supabase
        .from('promotions')
        .update(dbPayload)
        .eq('id', id)
        .select()
        .single();

      if (data && !error) {
        return mapFromDb(data);
      }
    } catch (err) {
      console.warn('Supabase update promotion failed, updating locally', err);
    }
  }

  if (typeof window !== 'undefined') {
    const current = await getPromotions();
    const index = current.findIndex((p) => p.id === id);
    if (index !== -1) {
      const updatedItem = {
        ...current[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      current[index] = updatedItem;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
      return updatedItem;
    }
  }

  return null;
};

export const deletePromotion = async (id: string): Promise<boolean> => {
  if (isSupabaseConfigured()) {
    try {
      const { error } = await supabase.from('promotions').delete().eq('id', id);
      if (!error) return true;
    } catch (err) {
      console.warn('Supabase delete promotion failed, deleting locally', err);
    }
  }

  if (typeof window !== 'undefined') {
    const current = await getPromotions();
    const filtered = current.filter((p) => p.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    return true;
  }

  return false;
};
