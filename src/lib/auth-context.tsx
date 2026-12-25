'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from './supabase/client';
import { normalizeLaosPhone, phoneAuthEmail } from './auth-phone';
import { UserProfile, UserRole } from './types/auth';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  role: UserRole;
  isLoading: boolean;
  isConfigured: boolean;
  sendOtp: (identifier: string, isPhone: boolean) => Promise<{
    error: string | null;
    demoOtp?: string;
    whatsappUrl?: string;
    autoSent?: boolean;
    autoSendProvider?: string;
    autoSendError?: string;
  }>;
  verifyOtp: (identifier: string, token: string, isPhone: boolean) => Promise<{ error: string | null }>;
  loginWithPassword: (identifier: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  switchRoleDemo: (newRole: UserRole) => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  role: 'customer',
  isLoading: true,
  isConfigured: false,
  sendOtp: async () => ({ error: null }),
  verifyOtp: async () => ({ error: null }),
  loginWithPassword: async () => ({ error: null }),
  signOut: async () => {},
  switchRoleDemo: () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [role, setRole] = useState<UserRole>('customer');
  const [isLoading, setIsLoading] = useState(true);
  const isConfigured = isSupabaseConfigured();

  // Load session & profile on mount
  useEffect(() => {
    const initAuth = async () => {
      setIsLoading(true);

      // 1. Check local session first
      const savedSession = typeof window !== 'undefined' ? localStorage.getItem('nd_auth_user') : null;
      if (savedSession) {
        try {
          const parsed = JSON.parse(savedSession);
          setUser(parsed.user);
          setProfile(parsed.profile);
          setRole(parsed.profile?.role || 'customer');
        } catch (e) {
          console.error('Error parsing stored session', e);
        }
      }

      // 2. Check Supabase session if configured
      if (isConfigured) {
        try {
          const { data: { session }, error } = await supabase.auth.getSession();
          if (session?.user && !error) {
            setUser(session.user);
            await fetchProfile(session.user.id, session.user.email, session.user.phone);
          } else {
            // Session expired or not signed in: clear stale local session
            setUser(null);
            setProfile(null);
            setRole('customer');
            if (typeof window !== 'undefined') {
              localStorage.removeItem('nd_auth_user');
              if (window.location.pathname.startsWith('/admin')) {
                window.location.href = '/login';
              }
            }
          }
        } catch (err) {
          console.error('Error fetching Supabase session:', err);
        }
      }

      setIsLoading(false);
    };

    initAuth();

    if (isConfigured) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (session?.user) {
          setUser(session.user);
          await fetchProfile(session.user.id, session.user.email, session.user.phone);
        } else if (event === 'SIGNED_OUT' || !session) {
          setUser(null);
          setProfile(null);
          setRole('customer');
          if (typeof window !== 'undefined') {
            localStorage.removeItem('nd_auth_user');
            if (window.location.pathname.startsWith('/admin')) {
              window.location.href = '/login';
            }
          }
        }
      });

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [isConfigured]);

  const fetchProfile = async (userId: string, email?: string, phone?: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (data && !error) {
        setProfile(data as UserProfile);
        setRole(data.role as UserRole);
      } else {
        const defaultProf: UserProfile = {
          id: userId,
          email: email || '',
          phone: phone || '',
          full_name: email ? email.split('@')[0] : (phone || 'Customer'),
          role: 'customer',
          created_at: new Date().toISOString(),
        };
        setProfile(defaultProf);
        setRole('customer');
      }
    } catch (err) {
      console.error('Error in fetchProfile:', err);
    }
  };

  const sendOtp = async (identifier: string, isPhone: boolean) => {
    try {
      if (isPhone) {
        // Use our Free OTP engine supporting Lao phone numbers (+856 / 020)
        const res = await fetch('/api/auth/otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'send', phone: identifier }),
        });

        const data = await res.json();
        if (!res.ok || data.error) {
          return { error: data.error || 'Failed to send OTP' };
        }

        if (typeof window !== 'undefined') {
          sessionStorage.setItem('pending_otp_identifier', identifier);
        }

        return {
          error: null,
          autoSent: data.autoSent,
          autoSendProvider: data.autoSendProvider,
          autoSendError: data.autoSendError,
        };
      } else {
        // Email OTP via Supabase
        if (isConfigured) {
          const { error } = await supabase.auth.signInWithOtp({
            email: identifier,
            options: { shouldCreateUser: true },
          });
          return { error: error ? error.message : null };
        } else {
          const demoCode = '123456';
          if (typeof window !== 'undefined') {
            sessionStorage.setItem('pending_otp_identifier', identifier);
            sessionStorage.setItem('pending_otp_code', demoCode);
          }
          return { error: null, demoOtp: demoCode };
        }
      }
    } catch (err: any) {
      return { error: err.message || 'Failed to send OTP' };
    }
  };

  const verifyOtp = async (identifier: string, token: string, isPhone: boolean) => {
    try {
      if (isPhone) {
        // 1. Verify via our Free OTP API
        const res = await fetch('/api/auth/otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'verify', phone: identifier, code: token }),
        });

        const data = await res.json();
        if (!res.ok || data.error) {
          return { error: data.error || 'Invalid or expired OTP code' };
        }

        // Determine Role
        let detectedRole: UserRole = 'customer';
        const cleanDigits = identifier.replace(/[^0-9]/g, '');
        if (cleanDigits.includes('58872883') || identifier.includes('superadmin')) {
          detectedRole = 'superadmin';
        } else if (cleanDigits.includes('55670228') || identifier.includes('admin')) {
          detectedRole = 'admin';
        }

        const formattedId = `00000000-0000-0000-0000-${cleanDigits.padEnd(12, '0').slice(-12)}`;

        if (data.session?.access_token && data.session?.refresh_token) {
          const { error: sessionError } = await supabase.auth.setSession({
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token,
          });
          if (sessionError) return { error: sessionError.message };
        } else {
          await supabase.auth.signOut();
        }

        const loggedInUser: User = data.session?.user || {
          id: data.profile?.id || formattedId,
          app_metadata: {},
          user_metadata: {},
          aud: 'authenticated',
          created_at: new Date().toISOString(),
          phone: identifier,
        };

        const serverProfile = data.profile;
        const finalRole = (data.role || serverProfile?.role || detectedRole) as UserRole;
        const finalProfile: UserProfile = {
          id: serverProfile?.id || formattedId,
          phone: identifier,
          full_name: serverProfile?.full_name || (finalRole === 'superadmin' ? 'ND Sport Owner (Superadmin)' : finalRole === 'admin' ? 'Store Manager (Admin)' : `Customer ${cleanDigits.slice(-4)}`),
          role: finalRole,
          created_at: serverProfile?.created_at || new Date().toISOString(),
        };

        setUser(loggedInUser);
        setProfile(finalProfile);
        setRole(finalRole);

        if (typeof window !== 'undefined') {
          localStorage.setItem('nd_auth_user', JSON.stringify({ user: loggedInUser, profile: finalProfile }));
          sessionStorage.removeItem('pending_otp_code');
        }

        return { error: null };
      } else {
        // Email verification via Supabase
        if (isConfigured) {
          const { data, error } = await supabase.auth.verifyOtp({
            email: identifier,
            token,
            type: 'email',
          });
          if (error) return { error: error.message };
          if (data.user) {
            setUser(data.user);
            await fetchProfile(data.user.id, data.user.email, data.user.phone);
          }
          return { error: null };
        } else {
          if (token === '123456') {
            const demoUserId = '00000000-0000-0000-0000-999999999999';
            const mockUser: User = {
              id: demoUserId,
              app_metadata: {},
              user_metadata: {},
              aud: 'authenticated',
              created_at: new Date().toISOString(),
              email: identifier,
            };
            const mockProf: UserProfile = {
              id: demoUserId,
              email: identifier,
              full_name: identifier.split('@')[0],
              role: 'customer',
              created_at: new Date().toISOString(),
            };
            setUser(mockUser);
            setProfile(mockProf);
            setRole('customer');
            if (typeof window !== 'undefined') {
              localStorage.setItem('nd_auth_user', JSON.stringify({ user: mockUser, profile: mockProf }));
            }
            return { error: null };
          }
          return { error: 'Invalid verification code' };
        }
      }
    } catch (err: any) {
      return { error: err.message || 'OTP verification failed' };
    }
  };

  const signOut = async () => {
    if (isConfigured) {
      try {
        await supabase.auth.signOut();
      } catch (e) {
        console.error('Sign out error:', e);
      }
    }
    setUser(null);
    setProfile(null);
    setRole('customer');
    if (typeof window !== 'undefined') {
      localStorage.removeItem('nd_auth_user');
      sessionStorage.clear();
    }
  };

  const loginWithPassword = async (identifier: string, password: string): Promise<{ error: string | null }> => {
    const cleanId = identifier.trim();
    if (!cleanId || !password) {
      return { error: 'ກະລຸນາປ້ອນເບີໂທ/Username ແລະ ລະຫັດຜ່ານ' };
    }

    if (isConfigured) {
      const digits = normalizeLaosPhone(cleanId);
      const credentials = cleanId.includes('@')
        ? { email: cleanId, password }
        : digits.length >= 10
          ? { email: phoneAuthEmail(digits), password }
          : null;
      if (!credentials) return { error: 'Enter a valid phone number or email.' };
      const { data, error } = await supabase.auth.signInWithPassword(credentials);
      if (error || !data.user) return { error: error?.message || 'Invalid phone/email or password.' };
      const { data: employee } = await supabase.from('employees').select('store_id, is_active')
        .eq('auth_user_id', data.user.id).maybeSingle();
      if (employee && employee.is_active === false) {
        await supabase.auth.signOut();
        return { error: 'This employee account is inactive.' };
      }
      setUser(data.user);
      await fetchProfile(data.user.id, data.user.email, data.user.phone);
      if (employee?.store_id && typeof window !== 'undefined') localStorage.setItem('nd_active_shop_id', employee.store_id);
      return { error: null };
    }

    // Check employees in localStorage first (demo mode only)
    let matchedEmp: any = null;
    if (typeof window !== 'undefined') {
      const raw = localStorage.getItem('nd_employees_data');
      if (raw) {
        try {
          const list = JSON.parse(raw);
          matchedEmp = list.find(
            (e: any) =>
              (e.phone === cleanId || e.email === cleanId || e.fullName === cleanId) &&
              (!e.password || e.password === password)
          );
        } catch {
          // ignore
        }
      }
    }

    if (!matchedEmp && isConfigured) {
      try {
        const { data } = await supabase
          .from('employees')
          .select('*')
          .or(`phone.eq.${cleanId},email.eq.${cleanId}`)
          .eq('is_active', true)
          .single();
        if (data) matchedEmp = data;
      } catch {
        // ignore
      }
    }

    if (!matchedEmp) {
      return { error: 'ບໍ່ພົບບັນຊີພະນັກງານ ຫຼື ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ' };
    }

    const mappedRole: UserRole =
      matchedEmp.role === 'owner' ? 'admin' : matchedEmp.role === 'superadmin' ? 'superadmin' : 'admin';

    const empProfile: UserProfile = {
      id: matchedEmp.id,
      full_name: matchedEmp.fullName || matchedEmp.full_name,
      phone: matchedEmp.phone,
      role: mappedRole,
      created_at: matchedEmp.createdAt || matchedEmp.created_at || new Date().toISOString(),
    };
    const fakeUser = { id: matchedEmp.id, phone: matchedEmp.phone } as User;

    setUser(fakeUser);
    setProfile(empProfile);
    setRole(mappedRole);

    if (typeof window !== 'undefined') {
      localStorage.setItem('nd_auth_user', JSON.stringify({ user: fakeUser, profile: empProfile }));
      if (matchedEmp.shopId || matchedEmp.shop_id) {
        localStorage.setItem('nd_active_shop_id', matchedEmp.shopId || matchedEmp.shop_id);
      }
    }

    return { error: null };
  };

  const switchRoleDemo = (newRole: UserRole) => {
    setRole(newRole);
    if (profile) {
      const updated = { ...profile, role: newRole };
      setProfile(updated);
      if (typeof window !== 'undefined') {
        localStorage.setItem('nd_auth_user', JSON.stringify({ user, profile: updated }));
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        role,
        isLoading,
        isConfigured,
        sendOtp,
        verifyOtp,
        loginWithPassword,
        signOut,
        switchRoleDemo,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
