import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { pageAccessToken } = await req.json();
    const token = pageAccessToken || process.env.FB_PAGE_ACCESS_TOKEN;

    if (!token) {
      return NextResponse.json(
        { error: 'ກະລຸນາໃສ່ Page Access Token ກ່ອນ' },
        { status: 400 }
      );
    }

    const res = await fetch(
      `https://graph.facebook.com/v19.0/me/subscribed_apps?subscribed_fields=messages,messaging_postbacks,feed&access_token=${encodeURIComponent(token)}`,
      { method: 'POST' }
    );

    const data = await res.json();

    if (!res.ok || !data.success) {
      return NextResponse.json(
        { error: data?.error?.message || 'ເຊື່ອມຕໍ່ບໍ່ສຳເລັດ', details: data },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'ເຊື່ອມຕໍ່ເພຈກັບ Webhook (messages, messaging_postbacks, feed) ສຳເລັດແລ້ວ!',
      data,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
