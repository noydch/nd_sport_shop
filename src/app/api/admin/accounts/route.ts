import { NextResponse } from 'next/server';
import { getSupabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/server';
import { phoneAuthEmail } from '@/lib/auth-phone';

export const runtime = 'nodejs';

async function requireRoles(request: Request, allowedRoles: string[] = ['superadmin']) {
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token || !isSupabaseAdminConfigured()) return NextResponse.json({ error: 'Sign in as a superadmin to manage accounts.' }, { status: 401 });
  const admin = getSupabaseAdmin();
  const { data: authData, error: authError } = await admin.auth.getUser(token);
  if (authError || !authData.user) return NextResponse.json({ error: 'Your session has expired. Please sign in again.' }, { status: 401 });
  const { data: profile, error } = await admin.from('profiles').select('role').eq('id', authData.user.id).single();
  if (error || !allowedRoles.includes(profile?.role)) return NextResponse.json({ error: 'You do not have permission to manage accounts.' }, { status: 403 });
  return null;
}

function normalizePhone(value: string) {
  let digits = value.replace(/\D/g, '');
  if (digits.startsWith('020')) digits = `85620${digits.slice(3)}`;
  else if (digits.startsWith('20')) digits = `85620${digits.slice(2)}`;
  else if (!digits.startsWith('856') && digits.length === 8) digits = `85620${digits}`;
  return digits;
}

function phoneVariants(cleanPhone: string) {
  const variants = new Set([cleanPhone, `+${cleanPhone}`]);
  if (cleanPhone.startsWith('85620')) {
    const subscriber = cleanPhone.slice(5);
    const grouped = `${subscriber.slice(0, 4)} ${subscriber.slice(4)}`;
    variants.add(`020${subscriber}`);
    variants.add(`020 ${grouped}`);
    variants.add(`85620 ${grouped}`);
    variants.add(`+856 20 ${grouped}`);
  }
  return [...variants];
}

export async function GET(request: Request) {
  const denied = await requireRoles(request, ['admin', 'superadmin']);
  if (denied) return denied;
  if (!isSupabaseAdminConfigured()) return NextResponse.json({ error: 'Supabase service role key is not configured.' }, { status: 503 });
  try {
    const admin = getSupabaseAdmin();
    const [{ data, error }, { data: profiles, error: profileError }] = await Promise.all([
      admin.from('employees').select('*').order('created_at', { ascending: false }),
      admin.from('profiles').select('*').order('created_at', { ascending: false }),
    ]);
    if (profileError) throw profileError;
    if (error) throw error;
    return NextResponse.json({ employees: data || [], profiles: profiles || [] });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Could not load employees.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const denied = await requireRoles(request);
  if (denied) return denied;
  if (!isSupabaseAdminConfigured()) return NextResponse.json({ error: 'Supabase service role key is not configured.' }, { status: 503 });
  try {
    const body = await request.json();
    const kind = body.kind === 'customer' ? 'customer' : 'employee';
    const fullName = String(body.fullName || '').trim();
    const phone = normalizePhone(String(body.phone || ''));
    const password = String(body.password || '');
    if (!fullName || phone.length < 10 || password.length < 6) {
      return NextResponse.json({ error: 'Enter a name, a valid phone number, and a password of at least 6 characters.' }, { status: 400 });
    }
    if (kind === 'employee' && (!body.shopId || !['owner', 'staff'].includes(body.role))) {
      return NextResponse.json({ error: 'Choose a store and a valid employee role.' }, { status: 400 });
    }

    const admin = getSupabaseAdmin();
    const { data: existing, error: lookupError } = await admin.from('profiles').select('id').in('phone', phoneVariants(phone)).limit(1).maybeSingle();
    if (lookupError) throw lookupError;
    if (existing) return NextResponse.json({ error: 'An account with this phone number already exists.' }, { status: 409 });

    const { data: authData, error: authError } = await admin.auth.admin.createUser({
      email: phoneAuthEmail(phone),
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });
    if (authError || !authData.user) throw authError || new Error('Could not create the authentication user.');

    const profileRole = kind === 'customer' ? 'customer' : 'admin';
    const { error: profileError } = await admin.from('profiles').upsert({
      id: authData.user.id,
      email: null,
      phone,
      full_name: fullName,
      role: profileRole,
    }, { onConflict: 'id' });
    if (profileError) {
      await admin.auth.admin.deleteUser(authData.user.id);
      throw profileError;
    }

    if (kind === 'customer') return NextResponse.json({ customer: { id: authData.user.id, phone, full_name: fullName, role: 'customer' } });

    const { data: employee, error: employeeError } = await admin.from('employees').insert({
      auth_user_id: authData.user.id,
      store_id: String(body.shopId),
      full_name: fullName,
      phone,
      role: body.role,
      is_active: true,
    }).select().single();
    if (employeeError) {
      await admin.auth.admin.deleteUser(authData.user.id);
      throw employeeError;
    }
    return NextResponse.json({ employee });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Could not create account.' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const denied = await requireRoles(request);
  if (denied) return denied;
  if (!isSupabaseAdminConfigured()) return NextResponse.json({ error: 'Supabase service role key is not configured.' }, { status: 503 });
  try {
    const id = new URL(request.url).searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Employee id is required.' }, { status: 400 });
    const admin = getSupabaseAdmin();
    const { data, error } = await admin.from('employees').select('auth_user_id').eq('id', id).single();
    if (error) throw error;
    const { error: deleteError } = await admin.from('employees').delete().eq('id', id);
    if (deleteError) throw deleteError;
    if (data.auth_user_id) await admin.auth.admin.deleteUser(data.auth_user_id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Could not delete employee.' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const denied = await requireRoles(request);
  if (denied) return denied;
  if (!isSupabaseAdminConfigured()) return NextResponse.json({ error: 'Supabase service role key is not configured.' }, { status: 503 });
  try {
    const { id, role } = await request.json();
    if (!id || !['customer', 'graphic', 'admin', 'superadmin'].includes(role)) {
      return NextResponse.json({ error: 'A valid account id and role are required.' }, { status: 400 });
    }
    const { data, error } = await getSupabaseAdmin().from('profiles')
      .update({ role }).eq('id', id).select().single();
    if (error) throw error;
    return NextResponse.json({ profile: data });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Could not update account role.' }, { status: 500 });
  }
}
