import { Employee } from '@/types';
import { supabase, isSupabaseConfigured } from '../supabase/client';

const STORAGE_KEY = 'nd_employees_data';

export async function getEmployees(shopId?: string): Promise<Employee[]> {
  if (isSupabaseConfigured()) {
    try {
      let query = supabase.from('employees').select('*').order('created_at', { ascending: false });
      if (shopId) query = query.eq('shop_id', shopId);
      const { data, error } = await query;
      if (!error && data) {
        return data.map((row: any) => ({
          id: row.id,
          shopId: row.shop_id,
          fullName: row.full_name,
          phone: row.phone,
          email: row.email,
          role: row.role,
          isActive: row.is_active ?? true,
          createdAt: row.created_at,
        }));
      }
    } catch (e) {
      console.error('Error loading employees from Supabase:', e);
    }
  }

  if (typeof window !== 'undefined') {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed: Employee[] = JSON.parse(raw);
        return shopId ? parsed.filter((e) => e.shopId === shopId) : parsed;
      } catch {
        return [];
      }
    }
  }
  return [];
}

export async function createEmployee(input: {
  shopId: string;
  fullName: string;
  phone: string;
  password?: string;
  role: 'owner' | 'staff';
}): Promise<{ employee: Employee | null; error: string | null }> {
  const newEmp: Employee = {
    id: `emp-${Date.now()}`,
    shopId: input.shopId,
    fullName: input.fullName,
    phone: input.phone,
    role: input.role,
    isActive: true,
    createdAt: new Date().toISOString(),
  };

  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('employees')
        .insert({
          shop_id: input.shopId,
          full_name: input.fullName,
          phone: input.phone,
          role: input.role,
          is_active: true,
        })
        .select()
        .single();

      if (error) {
        console.error('Supabase createEmployee error:', error);
      } else if (data) {
        newEmp.id = data.id;
      }
    } catch (e: any) {
      console.error('createEmployee exception:', e);
    }
  }

  if (typeof window !== 'undefined') {
    const raw = localStorage.getItem(STORAGE_KEY);
    const current: Employee[] = raw ? JSON.parse(raw) : [];
    localStorage.setItem(STORAGE_KEY, JSON.stringify([newEmp, ...current]));
  }

  return { employee: newEmp, error: null };
}

export async function deleteEmployee(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    try {
      await supabase.from('employees').delete().eq('id', id);
    } catch {
      // ignore
    }
  }
  if (typeof window !== 'undefined') {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const current: Employee[] = JSON.parse(raw);
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(current.filter((e) => e.id !== id))
      );
    }
  }
}
