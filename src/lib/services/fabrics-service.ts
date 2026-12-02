import { FabricItem } from '@/data/fabrics';
import { FABRICS as INITIAL_FABRICS } from '@/data/fabrics';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';

const STORAGE_KEY = 'nd_fabrics_data';

export const getFabrics = async (): Promise<FabricItem[]> => {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('fabrics')
        .select('*')
        .order('name_lao', { ascending: true });

      if (data && !error && data.length > 0) {
        return data.map((item: any) => ({
          id: item.id,
          nameLao: item.name_lao,
          nameThai: item.name_thai,
          nameEng: item.name_eng,
          image: item.image,
          weight: item.weight || '155 - 160 ກຣາມ',
          highlights: Array.isArray(item.highlights) ? item.highlights : [
            'ດູດຊຶມຄວາມຮ້ອນຈາກຮ່າງກາຍ',
            'ລະບາຍອາກາດໄດ້ດີຢ້ຽມ',
            'ແຫ້ງໄວ ແລະ ບໍ່ເໝັນອັບ',
            'ສີບໍ່ລອກ ໃຊ້ງານໄດ້ດົນ',
            'ສີສົດໃສ ບໍ່ມີຕາຍສີ'
          ],
          descriptionLao: item.description_lao || '',
          descriptionThai: item.description_thai || '',
          popularForLao: item.popular_for_lao || 'ນິຍົມໃຊ້ເຮັດ: ເສື້ອກິລາ ແລະ ເສື້ອທີມງານ',
          popularForThai: item.popular_for_thai || 'นิยมใช้ทำ: เสื้อกีฬา และ เสื้อทีมงาน'
        }));
      }
    } catch (err) {
      console.warn('Supabase fabrics fetch failed, using fallback', err);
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
  }

  return INITIAL_FABRICS;
};

export const createFabric = async (fabric: Omit<FabricItem, 'id'> & { id?: string }): Promise<FabricItem> => {
  const newId = fabric.id || `fabric-${Date.now()}`;
  const fullFabric: FabricItem = { ...fabric, id: newId };

  if (isSupabaseConfigured()) {
    try {
      await supabase.from('fabrics').insert({
        id: fullFabric.id,
        name_lao: fullFabric.nameLao,
        name_thai: fullFabric.nameThai,
        name_eng: fullFabric.nameEng,
        image: fullFabric.image,
        weight: fullFabric.weight,
        highlights: fullFabric.highlights,
        description_lao: fullFabric.descriptionLao,
        description_thai: fullFabric.descriptionThai,
        popular_for_lao: fullFabric.popularForLao,
        popular_for_thai: fullFabric.popularForThai,
      });
    } catch (err) {
      console.error('Error inserting fabric into Supabase', err);
    }
  }

  if (typeof window !== 'undefined') {
    const current = await getFabrics();
    const updated = [fullFabric, ...current.filter((f) => f.id !== fullFabric.id)];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }

  return fullFabric;
};

export const updateFabric = async (id: string, updates: Partial<FabricItem>): Promise<FabricItem | null> => {
  if (isSupabaseConfigured()) {
    try {
      const payload: any = {};
      if (updates.nameLao) payload.name_lao = updates.nameLao;
      if (updates.nameThai) payload.name_thai = updates.nameThai;
      if (updates.nameEng) payload.name_eng = updates.nameEng;
      if (updates.weight) payload.weight = updates.weight;
      if (updates.image) payload.image = updates.image;
      if (updates.descriptionLao) payload.description_lao = updates.descriptionLao;
      if (updates.descriptionThai) payload.description_thai = updates.descriptionThai;

      await supabase.from('fabrics').update(payload).eq('id', id);
    } catch (err) {
      console.error('Error updating fabric in Supabase', err);
    }
  }

  if (typeof window !== 'undefined') {
    const current = await getFabrics();
    const idx = current.findIndex((f) => f.id === id);
    if (idx !== -1) {
      current[idx] = { ...current[idx], ...updates };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
      return current[idx];
    }
  }

  return null;
};

export const deleteFabric = async (id: string): Promise<boolean> => {
  if (isSupabaseConfigured()) {
    try {
      await supabase.from('fabrics').delete().eq('id', id);
    } catch (err) {
      console.error('Error deleting fabric from Supabase', err);
    }
  }

  if (typeof window !== 'undefined') {
    const current = await getFabrics();
    const filtered = current.filter((f) => f.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  }

  return true;
};
