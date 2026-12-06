import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { randomBytes } from 'crypto';
import { getSupabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase/server';
import { phoneAuthEmail } from '@/lib/auth-phone';

interface OtpRecord {
  code: string;
  expiresAt: number;
  phone: string;
}

const otpStore = new Map<string, OtpRecord>();

function getEnvValue(key: string): string | undefined {
  if (process.env[key]) return process.env[key];
  try {
    const envPath = path.join(process.cwd(), '.env.local');
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, 'utf8');
      const match = content.match(new RegExp(`^${key}=(.*)$`, 'm'));
      if (match) return match[1].trim();
    }
  } catch (e) {
    // ignore
  }
  return undefined;
}

function phoneStorageVariants(cleanPhone: string): string[] {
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

// Helper to auto-send message via WhatsApp API
async function sendWhatsAppAutoMessage(cleanPhone: string, otpCode: string): Promise<{ sent: boolean; provider?: string; error?: string }> {
  const greenInstance = getEnvValue('GREEN_API_ID_INSTANCE');
  const greenToken = getEnvValue('GREEN_API_TOKEN_INSTANCE');

  const metaToken = getEnvValue('WHATSAPP_CLOUD_TOKEN');
  const metaPhoneId = getEnvValue('WHATSAPP_PHONE_NUMBER_ID');

  const textMessage = `[ND Sport Shop] 🇱🇦 ລະຫັດຢືນຢັນ OTP ຂອງທ່ານແມ່ນ: *${otpCode}*\n(ໝົດອາຍຸພາຍໃນ 5 ນາທີ - ຫ້າມບອກລະຫັດນີ້ໃຫ້ຜູ້ອື່ນ)`;

  // 1. Check Green-API (Free Developer instance)
  if (greenInstance && greenToken) {
    try {
      const res = await fetch(`https://api.green-api.com/waInstance${greenInstance}/sendMessage/${greenToken}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chatId: `${cleanPhone}@c.us`,
          message: textMessage,
        }),
      });
      const data = await res.json();
      if (res.ok && data.idMessage) {
        return { sent: true, provider: 'Green-API' };
      }
      return { sent: false, error: data.message || 'Green-API sending failed' };
    } catch (e: any) {
      return { sent: false, error: e.message };
    }
  }

  // 2. Check Meta WhatsApp Cloud API
  if (metaToken && metaPhoneId) {
    try {
      const res = await fetch(`https://graph.facebook.com/v19.0/${metaPhoneId}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${metaToken}`,
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: cleanPhone,
          type: 'text',
          text: { body: textMessage },
        }),
      });
      const data = await res.json();
      if (res.ok && data.messages) {
        return { sent: true, provider: 'Meta Cloud API' };
      }
      return { sent: false, error: data.error?.message || 'Meta API error' };
    } catch (e: any) {
      return { sent: false, error: e.message };
    }
  }

  return { sent: false, error: 'No WhatsApp API credentials configured in .env.local yet' };
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, phone, code } = body;

    if (!phone) {
      return NextResponse.json({ error: 'Phone number is required' }, { status: 400 });
    }

    // Clean phone number format for Laos (+856 20 xxxx xxxx)
    let cleanPhone = phone.replace(/[^0-9]/g, '');
    if (cleanPhone.startsWith('020')) {
      cleanPhone = '85620' + cleanPhone.slice(3);
    } else if (cleanPhone.startsWith('20')) {
      cleanPhone = '85620' + cleanPhone.slice(2);
    } else if (!cleanPhone.startsWith('856') && cleanPhone.length === 8) {
      cleanPhone = '85620' + cleanPhone;
    }

    // ACTION: SEND OTP
    if (action === 'send') {
      const generatedCode = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes

      otpStore.set(cleanPhone, {
        code: generatedCode,
        expiresAt,
        phone: cleanPhone,
      });

      if (isSupabaseAdminConfigured()) {
        const { error } = await getSupabaseAdmin().from('otp_codes').upsert({
          phone: cleanPhone,
          code: generatedCode,
          expires_at: new Date(expiresAt).toISOString(),
        }, { onConflict: 'phone' });
        if (error) {
          console.error('Could not persist OTP:', error);
          const dbDiagnostic = [error.message, error.details, error.hint].filter(Boolean).join(' ');
          const reason = /EACCES|fetch failed|network/i.test(dbDiagnostic)
            ? 'The server cannot reach Supabase because outbound network access is blocked.'
            : error.code === '42P01'
            ? 'The otp_codes table is missing. Run supabase/fix-accounts-and-otp.sql.'
            : error.code === '42501'
              ? 'The service role cannot write to otp_codes. Rerun supabase/fix-accounts-and-otp.sql to apply its grants.'
              : `Supabase rejected the OTP write (${error.code || 'unknown error'}). Check the migration and service role key.`;
          return NextResponse.json({ error: reason, code: error.code || null }, { status: 503 });
        }
      } else {
        return NextResponse.json({ error: 'Supabase service role key is not configured.' }, { status: 503 });
      }

      // Send directly to user's real WhatsApp
      const autoSendResult = await sendWhatsAppAutoMessage(cleanPhone, generatedCode);

      return NextResponse.json({
        success: true,
        message: 'OTP sent to WhatsApp successfully',
        phone: cleanPhone,
        autoSent: autoSendResult.sent,
        autoSendProvider: autoSendResult.provider || null,
        autoSendError: autoSendResult.error || null,
        expiresInSeconds: 300,
      });
    }

    // ACTION: VERIFY OTP
    if (action === 'verify') {
      if (!code) {
        return NextResponse.json({ error: 'ກະລຸນາປ້ອນລະຫັດ OTP 6 ຫຼັກ' }, { status: 400 });
      }

      const { data: otpRecord, error: otpError } = await getSupabaseAdmin()
        .from('otp_codes').select('code, expires_at').eq('phone', cleanPhone).maybeSingle();
      if (otpError) {
        return NextResponse.json({ error: `Could not read OTP from Supabase (${otpError.code || 'unknown error'}). Apply or check supabase/fix-accounts-and-otp.sql.`, code: otpError.code || null }, { status: 503 });
      }
      const isMatchedCode = otpRecord && otpRecord.code === code.trim() && Date.now() <= new Date(otpRecord.expires_at).getTime();

      if (!isMatchedCode) {
        return NextResponse.json({
          error: 'ລະຫັດ OTP ບໍ່ຖືກຕ້ອງ ຫຼື ໝົດອາຍຸແລ້ວ (Invalid or expired OTP)',
        }, { status: 400 });
      }

      // Determine Role based on phone number
      let detectedRole: 'customer' | 'admin' | 'superadmin' = 'customer';
      if (cleanPhone.includes('58872883')) {
        detectedRole = 'superadmin';
      } else if (cleanPhone.includes('55670228')) {
        detectedRole = 'admin';
      }

      const formattedName = detectedRole === 'superadmin'
        ? 'ND Sport Owner (Superadmin)'
        : detectedRole === 'admin'
        ? 'Store Manager (Admin)'
        : `Customer ${cleanPhone.slice(-4)}`;

      // Save or update profile directly in Supabase using service key
      const supabaseUrl = getEnvValue('NEXT_PUBLIC_SUPABASE_URL') || getEnvValue('SUPABASE_URL');
      const supabaseSecret = getEnvValue('SUPABASE_SERVICE_ROLE_KEY') || getEnvValue('SUPABASE_SECRET_KEY');

      let savedProfile: any = null;
      let newlyCreatedAuthUserId: string | null = null;
      let authEmail: string | null = null;
      let failureStage = 'looking up the profile';
      if (supabaseUrl && supabaseSecret && isSupabaseAdminConfigured()) {
        try {
          const admin = getSupabaseAdmin();
          failureStage = 'reading profiles';
          const { data: existingProfile, error: lookupError } = await admin
            .from('profiles').select('*').in('phone', phoneStorageVariants(cleanPhone)).limit(1).maybeSingle();
          if (lookupError) throw lookupError;
          if (existingProfile) {
            failureStage = 'checking the linked Auth account';
            const { data: authUser } = await admin.auth.admin.getUserById(existingProfile.id);
            if (authUser.user) {
              savedProfile = existingProfile;
              authEmail = authUser.user.email || phoneAuthEmail(cleanPhone);
              detectedRole = existingProfile.role || detectedRole;
            } else {
              const { error } = await admin.from('profiles').delete().eq('id', existingProfile.id);
              if (error) throw error;
            }
          }
          if (!savedProfile) {
            failureStage = 'creating the Supabase Auth account';
            const { data: authData, error: authError } = await admin.auth.admin.createUser({
              email: phoneAuthEmail(cleanPhone),
              email_confirm: true,
              password: randomBytes(32).toString('hex'),
              user_metadata: { full_name: formattedName },
            });
            if (authError || !authData.user) throw authError || new Error('Could not create the phone account.');
            newlyCreatedAuthUserId = authData.user.id;
            authEmail = authData.user.email || phoneAuthEmail(cleanPhone);
            failureStage = 'writing profiles';
            const { data, error } = await admin.from('profiles').upsert({
              id: authData.user.id,
              email: null,
              phone: cleanPhone,
              full_name: formattedName,
              role: detectedRole,
            }, { onConflict: 'id' }).select().single();
            if (error) throw error;
            savedProfile = data;
          }
          if (savedProfile.role === 'superadmin') {
            failureStage = 'starting the Supabase session';
            const otpLoginPassword = randomBytes(32).toString('hex');
            authEmail ||= phoneAuthEmail(cleanPhone);
            const { error: passwordError } = await admin.auth.admin.updateUserById(savedProfile.id, {
              email: authEmail,
              email_confirm: true,
              password: otpLoginPassword,
            });
            if (passwordError) throw passwordError;
            const { data: loginData, error: loginError } = await admin.auth.signInWithPassword({
              email: authEmail,
              password: otpLoginPassword,
            });
            if (loginError || !loginData.session) throw loginError || new Error('Could not start the account session.');
            savedProfile.__session = loginData.session;
          }
        } catch (dbErr: any) {
          console.error('Could not save verified OTP profile to Supabase:', dbErr);
          if (newlyCreatedAuthUserId) {
            const admin = getSupabaseAdmin();
            await admin.from('profiles').delete().eq('id', newlyCreatedAuthUserId);
            await admin.auth.admin.deleteUser(newlyCreatedAuthUserId);
          }
          const code = dbErr?.code || dbErr?.status || 'unknown';
          const reason = code === '23505'
            ? 'A profile already uses this phone number in a different format.'
            : code === '23503'
              ? 'The profiles table has a foreign key constraint that rejected the account.'
              : code === '42703'
                ? 'A required column is missing from the profiles table.'
                : code === '42P01'
                  ? 'The profiles table was not found.'
                  : code === '42501'
                    ? 'The Supabase service role cannot write to profiles.'
                    : `Supabase returned code ${code}.`;
          const detail = typeof dbErr?.message === 'string' ? ` Details: ${dbErr.message}` : '';
          return NextResponse.json({ error: `OTP verified, but account saving failed while ${failureStage}. ${reason}${detail}`, code: String(code) }, { status: 503 });
        }
      } else {
        return NextResponse.json({ error: 'Supabase service role key is not configured; verified accounts cannot be saved.' }, { status: 503 });
      }

      otpStore.delete(cleanPhone);
      const { error: clearOtpError } = await getSupabaseAdmin().from('otp_codes').delete().eq('phone', cleanPhone);
      if (clearOtpError) console.error('Could not remove used OTP:', clearOtpError);

      const finalProfile = savedProfile || {
        id: `00000000-0000-0000-0000-${cleanPhone.padEnd(12, '0').slice(-12)}`,
        phone: cleanPhone,
        full_name: formattedName,
        role: detectedRole,
        created_at: new Date().toISOString()
      };

      return NextResponse.json({
        success: true,
        verified: true,
        phone: cleanPhone,
        role: finalProfile.role,
        profile: finalProfile,
        session: savedProfile.__session,
      });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 });
  }
}
