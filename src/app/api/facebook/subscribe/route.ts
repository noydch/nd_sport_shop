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

    // 1. Subscribe Messenger fields first (messages, messaging_postbacks)
    const msgRes = await fetch(
      `https://graph.facebook.com/v19.0/me/subscribed_apps?subscribed_fields=messages,messaging_postbacks&access_token=${encodeURIComponent(token)}`,
      { method: 'POST' }
    );
    const msgData = await msgRes.json();

    if (!msgRes.ok || !msgData.success) {
      return NextResponse.json(
        { error: msgData?.error?.message || 'ເຊື່ອມຕໍ່ Messenger ບໍ່ສຳເລັດ', details: msgData },
        { status: 400 }
      );
    }

    // 2. Also try subscribing to feed (comments) if pages_manage_metadata is available
    const feedRes = await fetch(
      `https://graph.facebook.com/v19.0/me/subscribed_apps?subscribed_fields=messages,messaging_postbacks,feed&access_token=${encodeURIComponent(token)}`,
      { method: 'POST' }
    );
    const feedData = await feedRes.json();
    const feedConnected = feedRes.ok && feedData.success;

    return NextResponse.json({
      success: true,
      message: feedConnected
        ? 'ເຊື່ອມຕໍ່ເພຈກັບ Messenger + ຄອມເມັ້ນ (feed) ສຳເລັດແລ້ວ!'
        : 'ເຊື່ອມຕໍ່ເພຈກັບ Messenger (messages) ສຳເລັດແລ້ວ! (ຄອມເມັ້ນ feed ຕ້ອງການສິດ pages_manage_metadata)',
      data: { msgData, feedConnected },
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
