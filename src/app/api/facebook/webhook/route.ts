import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const DEFAULT_VERIFY_TOKEN = process.env.FB_VERIFY_TOKEN || 'nd_sportwear_verify_2026';
const FALLBACK_COOLDOWN_MS = 6 * 60 * 60 * 1000; // 6 hours per user
const fallbackCooldownMap = new Map<string, number>();

const getSupabaseAdmin = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
};

async function sendTypingIndicator(recipientId: string, pageAccessToken: string) {
  await fetch(
    `https://graph.facebook.com/v19.0/me/messages?access_token=${encodeURIComponent(pageAccessToken)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        recipient: { id: recipientId },
        sender_action: 'typing_on',
      }),
    }
  ).catch(() => { });
}

async function sendMessengerReply(
  recipientId: string,
  text: string,
  pageAccessToken: string,
  quickReplies?: Array<{ content_type: string; title: string; payload: string }>
) {
  const messagePayload: any = { text };
  if (quickReplies && quickReplies.length > 0) {
    messagePayload.quick_replies = quickReplies;
  }

  const res = await fetch(
    `https://graph.facebook.com/v19.0/me/messages?access_token=${encodeURIComponent(pageAccessToken)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        recipient: { id: recipientId },
        message: messagePayload,
      }),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    console.error('Facebook Messenger send error:', errText);
  }
}

async function likeComment(commentId: string, pageAccessToken: string) {
  const res = await fetch(
    `https://graph.facebook.com/v19.0/${commentId}/reactions?type=LOVE&access_token=${encodeURIComponent(pageAccessToken)}`,
    { method: 'POST' }
  );
  if (!res.ok) {
    // Meta Graph API only supports POST /likes for Page tokens on comments
    const fallbackRes = await fetch(
      `https://graph.facebook.com/v19.0/${commentId}/likes?access_token=${encodeURIComponent(pageAccessToken)}`,
      { method: 'POST' }
    );
    if (!fallbackRes.ok) {
      const errText = await fallbackRes.text();
      console.error('Facebook Comment like error:', errText);
    }
  }
}

async function sendCommentReply(commentId: string, message: string, pageAccessToken: string) {
  const res = await fetch(
    `https://graph.facebook.com/v19.0/${commentId}/comments?access_token=${encodeURIComponent(pageAccessToken)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    console.error('Facebook Comment reply error:', errText);
  }
}

const DEFAULT_RULES: { keywords: string[]; replyText: string }[] = [];

// GET: Meta Webhook Verification
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  if (mode === 'subscribe' && token === DEFAULT_VERIFY_TOKEN) {
    return new Response(challenge || '', { status: 200 });
  }

  return NextResponse.json({ error: 'Forbidden: Invalid verify token' }, { status: 403 });
}

// POST: Incoming Messenger Messages & Page Comments
export async function POST(req: Request) {
  try {
    const body = await req.json();
    console.log('[FB Webhook] Received:', JSON.stringify(body));

    if (body.object !== 'page') {
      return NextResponse.json({ status: 'ignored' }, { status: 200 });
    }

    const supabase = getSupabaseAdmin();

    for (const entry of body.entry || []) {
      const pageId = entry.id;
      let accessToken = process.env.FB_PAGE_ACCESS_TOKEN || '';
      let autoReplyEnabled = true;
      let firstMessageEnabled = true;
      let quickRepliesEnabled = true;
      let commentAutoReplyEnabled = true;
      let commentReplyText =
        process.env.FB_COMMENT_REPLY_TEXT ||
        'ສະບາຍດີເຈົ້າ😊 ສົນໃຈເຮັດເສື້ອສາມາດທັກເພຈ ຫຼື ເບີ 020 58872883 ໄດ້ເລີຍເດີເຈົ້າ👕📩';
      let defaultFallbackText =
        'ສະບາຍດີເຈົ້າ ກະລຸນາລໍຖ້າແອັດມິນຈະຕອບກັບໄວໆນີ້ ຂໍຂອບໃຈ❤🙏';
      let quickReplies: { content_type: 'text'; title: string; payload: string }[] | undefined = undefined;
      let rules = DEFAULT_RULES;

      // Load store-specific Facebook config if Supabase is configured
      if (supabase && pageId) {
        try {
          const { data: store } = await supabase
            .from('stores')
            .select(
              'fb_page_access_token, fb_auto_reply_enabled, fb_auto_reply_rules, fb_comment_auto_reply_enabled, fb_comment_reply_text, fb_default_fallback_text, fb_first_message_enabled, fb_quick_replies, fb_quick_replies_enabled, fb_bot_expires_at'
            )
            .eq('fb_page_id', pageId)
            .single();

          if (store) {
            if (store.fb_bot_expires_at && new Date(store.fb_bot_expires_at) < new Date()) {
              console.log('[FB Webhook] Subscription expired for page:', pageId);
              continue;
            }
            if (store.fb_page_access_token) accessToken = store.fb_page_access_token;
            if (typeof store.fb_auto_reply_enabled === 'boolean') {
              autoReplyEnabled = store.fb_auto_reply_enabled;
            }
            if (typeof store.fb_first_message_enabled === 'boolean') {
              firstMessageEnabled = store.fb_first_message_enabled;
            }
            if (typeof store.fb_quick_replies_enabled === 'boolean') {
              quickRepliesEnabled = store.fb_quick_replies_enabled;
            }
            if (typeof store.fb_comment_auto_reply_enabled === 'boolean') {
              commentAutoReplyEnabled = store.fb_comment_auto_reply_enabled;
            }
            if (store.fb_comment_reply_text) {
              commentReplyText = store.fb_comment_reply_text;
            }
            if (store.fb_default_fallback_text) {
              defaultFallbackText = store.fb_default_fallback_text;
            }
            if (Array.isArray(store.fb_auto_reply_rules)) {
              rules = store.fb_auto_reply_rules.filter((r: any) => r.isActive !== false);
            }
            if (Array.isArray(store.fb_quick_replies) && store.fb_quick_replies.length > 0) {
              quickReplies = store.fb_quick_replies.map((q: any) => ({
                content_type: 'text' as const,
                title: q.title,
                payload: q.payload || q.title,
              }));
            }
          }
        } catch (dbErr) {
          console.warn('Supabase store lookup skipped:', dbErr);
        }
      }

      if (!accessToken) {
        console.warn('[FB Webhook] Skipped reply: missing accessToken for page:', pageId);
        continue;
      }

      // 1. Handle Messenger DMs (only if autoReplyEnabled)
      for (const event of autoReplyEnabled ? entry.messaging || [] : []) {
        const senderId = event.sender?.id;
        const messageText = (event.message?.text || event.postback?.payload || '').trim();
        const hasAttachments =
          Array.isArray(event.message?.attachments) && event.message.attachments.length > 0;
        if (!senderId || (!messageText && !hasAttachments) || event.message?.is_echo) continue;

        const lower = messageText.toLowerCase();
        console.log('[FB Webhook] Matching:', { messageText, rulesCount: rules.length });
        const matchedRule = messageText
          ? rules.find((r) => r.keywords.some((kw: string) => lower.includes(kw.toLowerCase())))
          : undefined;
        if (!matchedRule) {
          if (!firstMessageEnabled) continue;
          const cooldownKey = `${pageId}:${senderId}`;
          const lastSentAt = fallbackCooldownMap.get(cooldownKey) || 0;
          if (Date.now() - lastSentAt < FALLBACK_COOLDOWN_MS) {
            console.log('[FB Webhook] Fallback cooldown active (6h), skipping for:', senderId);
            continue;
          }
          fallbackCooldownMap.set(cooldownKey, Date.now());
        }

        const replyText = matchedRule ? matchedRule.replyText : defaultFallbackText;

        // Show "typing..." indicator and wait 1.5s for natural response timing
        await sendTypingIndicator(senderId, accessToken);
        await new Promise((resolve) => setTimeout(resolve, 1500));

        await sendMessengerReply(
          senderId,
          replyText,
          accessToken,
          quickRepliesEnabled ? quickReplies : undefined
        );
      }

      // 2. Handle Page Post Comments (Auto-Reply to every new comment with single configured message)
      if (commentAutoReplyEnabled && commentReplyText) {
        for (const change of entry.changes || []) {
          if (change.field === 'feed' && change.value?.item === 'comment' && change.value?.verb === 'add') {
            const commentId = change.value.comment_id;
            const commenterId = change.value.from?.id;
            if (!commentId || commenterId === pageId) continue;

            await likeComment(commentId, accessToken);
            await sendCommentReply(commentId, commentReplyText, accessToken);
          }
        }
      }
    }

    return NextResponse.json({ status: 'ok' }, { status: 200 });
  } catch (err) {
    console.error('Facebook webhook error:', err);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}
