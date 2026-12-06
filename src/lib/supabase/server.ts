import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  process.env.SUPABASE_URL ||
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  'https://soaydcekgflywpyixlso.supabase.co';

const supabaseSecret =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_SECRET_KEY ||
  '';

export const isSupabaseAdminConfigured = () => Boolean(supabaseUrl && supabaseSecret);

export const getSupabaseAdmin = () => {
  if (!isSupabaseAdminConfigured()) {
    throw new Error('Supabase service role key is not configured');
  }
  return createClient(supabaseUrl, supabaseSecret, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
};
