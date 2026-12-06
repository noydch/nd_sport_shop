import { Employee } from '@/types';
import { supabase, isSupabaseConfigured } from '../supabase/client';

const STORAGE_KEY = 'nd_employees_data';

async function adminHeaders(): Promise<Record<string, string>> {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ? { Authorization: `Bearer ${data.session.access_token}` } : {};
}

export async function getEmployees(shopId?: string): Promise<Employee[]> {
  if (isSupabaseConfigured()) {
    try {
      const response = await fetch('/api/admin/accounts', { cache: 'no-store', headers: await adminHeaders() });
      const result = await response.json();
      if (response.ok && Array.isArray(result.employees)) {
        const data = result.employees.filter((row: any) => !shopId || row.store_id === shopId || row.shop_id === shopId);
        return data.map((row: any) => ({
          id: row.id,
          authUserId: row.auth_user_id || undefined,
          shopId: row.store_id || row.shop_id,
          fullName: row.full_name,
          phone: row.phone,
          email: row.email,
          role: row.role,
          isActive: row.is_active ?? true,
          createdAt: row.created_at,
        }));
      }
      console.error('Error loading employees from Supabase:', result.error);
    } catch (e) {
      console.error('Error loading employees from Supabase:', e);
    }
  }

  if (!isSupabaseConfigured() && typeof window !== 'undefined') {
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
  if (!isSupabaseConfigured()) return { employee: null, error: 'Supabase is not configured.' };
  const response = await fetch('/api/admin/accounts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...await adminHeaders() },
    body: JSON.stringify({ ...input, kind: 'employee' }),
  });
  const result = await response.json();
  if (!response.ok) return { employee: null, error: result.error || 'Could not create employee account.' };
  const row = result.employee;
  return {
    employee: {
      id: row.id,
      authUserId: row.auth_user_id || undefined,
      shopId: row.store_id,
      fullName: row.full_name,
      phone: row.phone,
      email: row.email,
      role: row.role,
      isActive: row.is_active,
      createdAt: row.created_at,
    },
    error: null,
  };
}

export async function deleteEmployee(id: string): Promise<{ error: string | null }> {
  const response = await fetch(`/api/admin/accounts?id=${encodeURIComponent(id)}`, { method: 'DELETE', headers: await adminHeaders() });
  const result = await response.json();
  return { error: response.ok ? null : result.error || 'Could not delete employee.' };
}
