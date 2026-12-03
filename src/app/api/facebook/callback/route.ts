import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET(req: Request) {
  const { searchParams, origin } = new URL(req.url);
  const code = searchParams.get('code');
  const error = searchParams.get('error_description') || searchParams.get('error');

  if (error) {
    return NextResponse.redirect(
      `${origin}/admin/facebook?fb_error=${encodeURIComponent(error)}`
    );
  }

  const appId = process.env.FB_APP_ID;
  const appSecret = process.env.FB_APP_SECRET;

  if (!code || !appId || !appSecret) {
    return NextResponse.redirect(
      `${origin}/admin/facebook?fb_error=${encodeURIComponent('ຂາດ FB_APP_ID ຫຼື FB_APP_SECRET ໃນ Environment Variables')}`
    );
  }

  try {
    const redirectUri = `${origin}/api/facebook/callback`;

    // 1. Exchange code for User Access Token
    const tokenRes = await fetch(
      `https://graph.facebook.com/v19.0/oauth/access_token` +
        `?client_id=${encodeURIComponent(appId)}` +
        `&redirect_uri=${encodeURIComponent(redirectUri)}` +
        `&client_secret=${encodeURIComponent(appSecret)}` +
        `&code=${encodeURIComponent(code)}`
    );
    const tokenData = await tokenRes.json();

    if (!tokenData.access_token) {
      return NextResponse.redirect(
        `${origin}/admin/facebook?fb_error=${encodeURIComponent(tokenData?.error?.message || 'ບໍ່ສາມາດດຶງ Token ໄດ້')}`
      );
    }

    // 2. Fetch Pages managed by the user (with profile picture)
    const pagesRes = await fetch(
      `https://graph.facebook.com/v19.0/me/accounts?fields=id,name,access_token,picture{url}&access_token=${encodeURIComponent(tokenData.access_token)}`
    );
    const pagesData = await pagesRes.json();
    const firstPage = pagesData?.data?.[0];

    if (!firstPage || !firstPage.access_token) {
      return NextResponse.redirect(
        `${origin}/admin/facebook?fb_error=${encodeURIComponent('ບໍ່ພົບເພຈ Facebook ໃນບັນຊີນີ້')}`
      );
    }

    // 3. Subscribe the Page to Webhook automatically
    await fetch(
      `https://graph.facebook.com/v19.0/${firstPage.id}/subscribed_apps?subscribed_fields=messages,messaging_postbacks,feed&access_token=${encodeURIComponent(firstPage.access_token)}`,
      { method: 'POST' }
    );

    // 4. Save Page ID & Access Token directly to Supabase on the server
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (supabaseUrl && supabaseKey) {
      const supabase = createClient(supabaseUrl, supabaseKey);
      await supabase
        .from('stores')
        .update({
          fb_page_id: firstPage.id,
          fb_page_name: firstPage.name || '',
          fb_page_picture: firstPage.picture?.data?.url || '',
          fb_page_access_token: firstPage.access_token,
          fb_auto_reply_enabled: true,
        })
        .eq('slug', 'nd-sportwear');
    }

    const params = new URLSearchParams({
      fb_connected: '1',
      page_id: firstPage.id,
      page_name: firstPage.name || '',
      page_picture: firstPage.picture?.data?.url || '',
      page_token: firstPage.access_token,
    });

    return NextResponse.redirect(`${origin}/admin/facebook?${params.toString()}`);
  } catch (err: any) {
    return NextResponse.redirect(
      `${origin}/admin/facebook?fb_error=${encodeURIComponent(err?.message || 'OAuth failed')}`
    );
  }
}
