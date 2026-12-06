import { Customer, UserRole } from '@/lib/types/auth';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';

export const getCustomers = async (): Promise<Customer[]> => {
  if (isSupabaseConfigured()) {
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const response = await fetch('/api/admin/accounts', {
        cache: 'no-store',
        headers: sessionData.session?.access_token
          ? { Authorization: `Bearer ${sessionData.session.access_token}` }
          : {},
      });
      const result = await response.json();
      if (response.ok && Array.isArray(result.profiles)) {
        const profiles = result.profiles.map((item: any) => ({
          id: item.id,
          name: item.full_name || 'Customer',
          phone: item.phone || 'N/A',
          email: item.email || undefined,
          ordersCount: 1,
          totalSpent: 300000,
          lastOrderDate: new Date(item.created_at).toISOString().split('T')[0],
          role: item.role as UserRole,
          roleEditable: true,
        }));
        const profileIds = new Set(result.profiles.map((item: any) => item.id));
        const employeePhones = new Set<string>(profiles.map((profile: Customer) => profile.phone.replace(/\D/g, '')));
        const unlinkedEmployees = (Array.isArray(result.employees) ? result.employees : [])
          .filter((employee: any) => !profileIds.has(employee.auth_user_id) && !employeePhones.has(String(employee.phone || '').replace(/\D/g, '')))
          .map((employee: any) => ({
            id: employee.auth_user_id || employee.id,
            name: employee.full_name || 'Employee',
            phone: employee.phone || 'N/A',
            email: employee.email || undefined,
            ordersCount: 0,
            totalSpent: 0,
            lastOrderDate: new Date(employee.created_at || Date.now()).toISOString().slice(0, 10),
            role: (employee.role === 'owner' ? 'admin' : 'graphic') as UserRole,
            roleEditable: false,
          }));
        return [...profiles, ...unlinkedEmployees];
      }
      console.error('Error loading real accounts:', result.error);
      return [];
    } catch (err) {
      console.warn('Error fetching customers from Supabase', err);
      return [];
    }
  }
  return [];
};

export const updateCustomerRole = async (id: string, newRole: UserRole): Promise<boolean> => {
  if (isSupabaseConfigured()) {
    const { data: sessionData } = await supabase.auth.getSession();
    const response = await fetch('/api/admin/accounts', {
      method: 'PATCH', headers: {
        'Content-Type': 'application/json',
        ...(sessionData.session?.access_token
          ? { Authorization: `Bearer ${sessionData.session.access_token}` }
          : {}),
      },
      body: JSON.stringify({ id, role: newRole }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Could not update account role.');
    return true;
  }

  return true;
};
