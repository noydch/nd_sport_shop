import { NextResponse } from 'next/server';
import { getSupabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/server';

export async function requireBannerAdmin(request: Request) {
  if (!isSupabaseAdminConfigured()) {
    return { admin: null, denied: NextResponse.json({ error: 'Supabase service role key is not configured.' }, { status: 503 }) };
  }

  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) {
    return { admin: null, denied: NextResponse.json({ error: 'Sign in with an admin account to manage banners.' }, { status: 401 }) };
  }

  const admin = getSupabaseAdmin();
  const { data: authData, error: authError } = await admin.auth.getUser(token);
  if (authError || !authData.user) {
    return { admin: null, denied: NextResponse.json({ error: 'Your session has expired. Please sign in again.' }, { status: 401 }) };
  }

  const { data: profile, error } = await admin.from('profiles').select('role').eq('id', authData.user.id).single();
  if (error || !['graphic', 'admin', 'superadmin'].includes(profile?.role)) {
    return { admin: null, denied: NextResponse.json({ error: 'You do not have permission to manage banners.' }, { status: 403 }) };
  }

  return { admin, denied: null };
}
