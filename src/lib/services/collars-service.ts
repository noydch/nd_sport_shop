import { CollarOption } from '@/types';
import { COLLAR_OPTIONS } from '@/data/collars';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';

export const getCollarOptions = async (): Promise<CollarOption[]> => {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('collar_types')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (data && !error && data.length > 0) {
        return data.map((item: any) => ({
          id: item.id,
          nameLao: item.name_lao,
          nameThai: item.name_thai || item.name_lao,
          description: item.description || '',
          sortOrder: item.sort_order || 1,
        }));
      }
    } catch (err) {
      console.warn('Failed to fetch collar_types from Supabase, using defaults:', err);
    }
  }

  return COLLAR_OPTIONS;
};

/**
 * Normalizes collar string from DB to either 'ຄໍທຳມະດາ' or 'ຄໍປົກ'
 */
export const normalizeCollar = (collar?: string): 'ຄໍທຳມະດາ' | 'ຄໍປົກ' => {
  if (!collar) return 'ຄໍທຳມະດາ';
  const lower = collar.toLowerCase();
  if (lower.includes('polo') || collar.includes('ປົກ') || collar.includes('ปก')) {
    return 'ຄໍປົກ';
  }
  return 'ຄໍທຳມະດາ';
};
