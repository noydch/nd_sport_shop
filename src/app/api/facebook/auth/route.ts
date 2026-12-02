import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  const { origin } = new URL(req.url);
  const appId = process.env.FB_APP_ID;

  if (!appId) {
    return NextResponse.redirect(
      `${origin}/admin/facebook?fb_error=${encodeURIComponent('ຍັງບໍ່ໄດ້ຕັ້ງຄ່າ FB_APP_ID ໃນ Environment Variables')}`
    );
  }

  const redirectUri = `${origin}/api/facebook/callback`;
  const scope = [
    'pages_show_list',
    'pages_messaging',
    'pages_manage_metadata',
    'pages_read_engagement',
    'pages_manage_engagement',
  ].join(',');

  const oauthUrl =
    `https://www.facebook.com/v19.0/dialog/oauth` +
    `?client_id=${encodeURIComponent(appId)}` +
    `&redirect_uri=${encodeURIComponent(redirectUri)}` +
    `&scope=${encodeURIComponent(scope)}` +
    `&response_type=code`;

  return NextResponse.redirect(oauthUrl);
}
