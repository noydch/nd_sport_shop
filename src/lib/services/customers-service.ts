import { Customer, UserRole } from '@/lib/types/auth';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';

const STORAGE_KEY = 'nd_customers_data';

const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'cust-1',
    name: 'Somphone Vongsa',
    phone: '020 5887 2883',
    email: 'somphone@ndsport.com',
    ordersCount: 8,
    totalSpent: 4500000,
    lastOrderDate: '2026-11-20',
    role: 'superadmin',
  },
  {
    id: 'cust-2',
    name: 'Keo Phommavong',
    phone: '020 5567 0228',
    email: 'keo.manager@ndsport.com',
    ordersCount: 5,
    totalSpent: 2800000,
    lastOrderDate: '2026-11-18',
    role: 'admin',
  },
  {
    id: 'cust-3',
    name: 'Vannasack Sayasane',
    phone: '020 9988 7766',
    email: 'vannasack@gmail.com',
    ordersCount: 3,
    totalSpent: 1200000,
    lastOrderDate: '2026-11-22',
    role: 'customer',
  },
  {
    id: 'cust-4',
    name: 'Bounmy Inthavong',
    phone: '020 7711 2233',
    email: 'bounmy.fc@gmail.com',
    ordersCount: 2,
    totalSpent: 850000,
    lastOrderDate: '2026-11-15',
    role: 'customer',
  },
  {
    id: 'cust-5',
    name: 'Noy Davanh',
    phone: '020 5432 1098',
    email: 'noy.runner@gmail.com',
    ordersCount: 4,
    totalSpent: 1950000,
    lastOrderDate: '2026-11-23',
    role: 'customer',
  },
];

export const getCustomers = async (): Promise<Customer[]> => {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (data && !error && data.length > 0) {
        return data.map((item: any) => ({
          id: item.id,
          name: item.full_name || 'Customer',
          phone: item.phone || 'N/A',
          email: item.email || undefined,
          ordersCount: 1,
          totalSpent: 300000,
          lastOrderDate: new Date(item.created_at).toISOString().split('T')[0],
          role: item.role as UserRole,
        }));
      }
    } catch (err) {
      console.warn('Error fetching customers from Supabase', err);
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

  return INITIAL_CUSTOMERS;
};

export const updateCustomerRole = async (id: string, newRole: UserRole): Promise<boolean> => {
  if (isSupabaseConfigured()) {
    try {
      await supabase.from('profiles').update({ role: newRole }).eq('id', id);
    } catch (err) {
      console.error('Error updating profile role in Supabase', err);
    }
  }

  if (typeof window !== 'undefined') {
    const current = await getCustomers();
    const updated = current.map((c) => (c.id === id ? { ...c, role: newRole } : c));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }

  return true;
};
