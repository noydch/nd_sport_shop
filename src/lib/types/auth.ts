export type UserRole = 'customer' | 'graphic' | 'admin' | 'superadmin';

export interface UserProfile {
  id: string;
  email?: string;
  phone?: string;
  full_name: string;
  role: UserRole;
  store_id?: string;
  created_at: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  ordersCount: number;
  totalSpent: number;
  lastOrderDate: string;
  role: UserRole;
  storeId?: string;
  roleEditable?: boolean;
}
