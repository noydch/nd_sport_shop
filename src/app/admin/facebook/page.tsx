'use client';

import React, { useState, useEffect } from 'react';
import { Store, AutoReplyRule } from '@/types';
import { getStores, updateStore, DEFAULT_STORE } from '@/lib/services/stores-service';
import { useAuth } from '@/lib/auth-context';
import {
  MessageSquare,
  Bot,
  Key,
  Check,
  PlusCircle,
  Trash2,
  Copy,
  Loader2,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';

const DEFAULT_COMMENT_REPLY =
  'ຂອບໃຈທີ່ສົນໃຈ ND SPORTWEAR! 👕 ກະລຸນາທັກແຊັດ (Inbox) ເພື່ອສອບຖາມລາຍລະອຽດ ແລະ ສັ່ງຜະລິດໄດ້ເລີຍເດີ້ 📩';

const DEFAULT_RULES: AutoReplyRule[] = [];

export default function AdminFacebookPage() {
  const { role } = useAuth();
  const [store, setStore] = useState<Store>(DEFAULT_STORE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [subscribing, setSubscribing] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [fbPageId, setFbPageId] = useState('');
  const [fbPageName, setFbPageName] = useState('');
  const [fbPagePicture, setFbPagePicture] = useState('');
  const [fbToken, setFbToken] = useState('');
  const [fbVerifyToken, setFbVerifyToken] = useState('nd_sportwear_verify_2026');
  const [autoReplyEnabled, setAutoReplyEnabled] = useState(true);
  const [firstMessageEnabled, setFirstMessageEnabled] = useState(true);
  const [quickRepliesEnabled, setQuickRepliesEnabled] = useState(true);
  const [commentAutoReplyEnabled, setCommentAutoReplyEnabled] = useState(true);
  const [commentReplyText, setCommentReplyText] = useState(
    'ສະບາຍດີເຈົ້າ😊 ສົນໃຈເຮັດເສື້ອສາມາດທັກເພຈ ຫຼື ເບີ 020 58872883 ໄດ້ເລີຍເດີເຈົ້າ👕📩'
  );
  const [defaultFallbackText, setDefaultFallbackText] = useState(
    'ສະບາຍດີເຈົ້າ ກະລຸນາລໍຖ້າແອັດມິນຈະຕອບກັບໄວໆນີ້ ຂໍຂອບໃຈ❤🙏'
  );
  const [commentTemplates, setCommentTemplates] = useState<
    { id: string; title: string; text: string }[]
  >([
    {
      id: 'tpl-default',
      title: 'ຄ່າເລີ່ມຕົ້ນ (Default)',
      text: 'ສະບາຍດີເຈົ້າ😊 ສົນໃຈເຮັດເສື້ອສາມາດທັກເພຈ ຫຼື ເບີ 020 58872883 ໄດ້ເລີຍເດີເຈົ້າ👕📩',
    },
    {
      id: 'tpl-promo',
      title: 'ໂປຣໂມຊັ່ນ 10 ແຖມ 1',
      text: '🔥 ໂປຣພິເສດ ສັ່ງ 10 ໂຕ ແຖມຟຣີ 1 ໂຕ! ກະລຸນາທັກແຊັດ (Inbox) ເພື່ອອອກແບບຟຣີເລີຍເຈົ້າ 👕📩',
    },
  ]);
  const [newTemplateTitle, setNewTemplateTitle] = useState('');
  const [newTemplateText, setNewTemplateText] = useState('');
  const [quickReplies, setQuickReplies] = useState<{ title: string; payload: string }[]>([]);
  const [newQuickTitle, setNewQuickTitle] = useState('');
  const [newQuickPayload, setNewQuickPayload] = useState('');
  const [rules, setRules] = useState<AutoReplyRule[]>(DEFAULT_RULES);

  const [newKeywords, setNewKeywords] = useState('');
  const [newReply, setNewReply] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const stores = await getStores();
      const active = stores[0] || DEFAULT_STORE;
      setStore(active);
      setFbPageId(active.fbPageId || '');
      setFbPageName(active.fbPageName || '');
      setFbPagePicture(active.fbPagePicture || '');
      setFbToken(active.fbPageAccessToken || '');
      setFbVerifyToken(active.fbVerifyToken || 'nd_sportwear_verify_2026');
      setAutoReplyEnabled(active.fbAutoReplyEnabled ?? true);
      setFirstMessageEnabled(active.fbFirstMessageEnabled ?? true);
      setQuickRepliesEnabled(active.fbQuickRepliesEnabled ?? true);
      setCommentAutoReplyEnabled(active.fbCommentAutoReplyEnabled ?? true);
      if (active.fbCommentReplyText) {
        setCommentReplyText(active.fbCommentReplyText);
      }
      if (active.fbDefaultFallbackText) {
        setDefaultFallbackText(active.fbDefaultFallbackText);
      }
      if (active.fbCommentTemplates && active.fbCommentTemplates.length > 0) {
        setCommentTemplates(active.fbCommentTemplates);
      }
      if (Array.isArray(active.fbAutoReplyRules)) {
        setRules(active.fbAutoReplyRules);
      }
      if (Array.isArray(active.fbQuickReplies)) {
        setQuickReplies(active.fbQuickReplies);
      }

      // Handle OAuth callback params
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const fbError = params.get('fb_error');
        const fbConnected = params.get('fb_connected');
        const pageId = params.get('page_id');
        const pageToken = params.get('page_token');
        const pageName = params.get('page_name') || '';
        const pagePicture = params.get('page_picture') || '';

        if (fbError) {
          setErrorMsg(fbError);
        } else if (fbConnected === '1' && pageId && pageToken) {
          setFbPageId(pageId);
          setFbPageName(pageName);
          setFbPagePicture(pagePicture);
          setFbToken(pageToken);
          await updateStore(active.id, {
            fbPageId: pageId,
            fbPageName: pageName,
            fbPagePicture: pagePicture,
            fbPageAccessToken: pageToken,
            fbAutoReplyEnabled: true,
          });
          setSavedMsg(`ເຊື່ອມຕໍ່ເພຈ "${pageName || pageId}" ແລະ Subscribe Webhook ສຳເລັດແລ້ວ!`);
          window.history.replaceState({}, '', '/admin/facebook');
        }
      }

      setLoading(false);
    };
    load();
  }, []);

  if (role !== 'admin' && role !== 'superadmin') {
    return (
      <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center">
        <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-slate-800">ສະຫງວນໄວ້ສະເພາະ Admin / Superadmin</h2>
      </div>
    );
  }

  const webhookUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/api/facebook/webhook`
      : 'https://yourdomain.com/api/facebook/webhook';

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateStore(store.id, {
        fbPageId,
        fbPageAccessToken: fbToken,
        fbVerifyToken,
        fbAutoReplyEnabled: autoReplyEnabled,
        fbAutoReplyRules: rules,
        fbCommentAutoReplyEnabled: commentAutoReplyEnabled,
        fbCommentReplyText: commentReplyText,
        fbDefaultFallbackText: defaultFallbackText,
        fbFirstMessageEnabled: firstMessageEnabled,
        fbCommentTemplates: commentTemplates,
        fbQuickReplies: quickReplies,
        fbQuickRepliesEnabled: quickRepliesEnabled,
      });
      setSavedMsg('ບັນທຶກການຕັ້ງຄ່າ Facebook API & Chatbot ສຳເລັດແລ້ວ!');
      setTimeout(() => setSavedMsg(null), 3500);
    } finally {
      setSaving(false);
    }
  };

  const handleSubscribePage = async () => {
    setSubscribing(true);
    setErrorMsg(null);
    setSavedMsg(null);
    try {
      const res = await fetch('/api/facebook/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pageAccessToken: fbToken }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'ເຊື່ອມຕໍ່ບໍ່ສຳເລັດ');
      } else {
        setSavedMsg(data.message);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'ເກີດຂໍ້ຜິດພາດ');
    } finally {
      setSubscribing(false);
    }
  };

  const handleAddRule = async () => {
    if (!newKeywords.trim() || !newReply.trim()) return;
    const rule: AutoReplyRule = {
      id: `rule-${Date.now()}`,
      keywords: newKeywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      replyText: newReply.trim(),
      isActive: true,
    };
    const updatedRules = [...rules, rule];
    setRules(updatedRules);
    setNewKeywords('');
    setNewReply('');
    await updateStore(store.id, { fbAutoReplyRules: updatedRules });
  };

  const handleDeleteRule = async (id: string) => {
    const updatedRules = rules.filter((r) => r.id !== id);
    setRules(updatedRules);
    await updateStore(store.id, { fbAutoReplyRules: updatedRules });
  };

  if (loading) {
    return (
      <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center">
        <Loader2 className="w-8 h-8 animate-spin text-brand-blue mx-auto mb-2" />
        <p className="text-xs font-bold text-slate-600">ກຳລັງໂຫຼດການຕັ້ງຄ່າ Facebook...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-[#1877F2] text-white flex items-center justify-center shadow-sm">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-black text-slate-900">
                Facebook API • Auto-Reply & Messenger Chatbot
              </h1>
              <p className="text-xs text-slate-500">
                ເຊື່ອມຕໍ່ເພຈ Facebook ເພື່ອຕອບແຊັດ Messenger ແລະ ຄອມເມັ້ນອັດຕະໂນມັດ
              </p>
            </div>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl cursor-pointer">
          <input
            type="checkbox"
            checked={autoReplyEnabled}
            onChange={(e) => setAutoReplyEnabled(e.target.checked)}
            className="w-4 h-4 text-[#1877F2] rounded"
          />
          <span className="text-xs font-bold text-slate-800">
            {autoReplyEnabled ? '🟢 ເປີດໃຊ້ງານ Chatbot' : '⚪ ປິດ Chatbot'}
          </span>
        </label>
      </div>

      {savedMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>{savedMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Webhook Info Box */}
      <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-4 sm:p-5 space-y-2.5 text-xs">
        <div className="font-black text-brand-blue flex items-center gap-1.5">
          <Sparkles className="w-4 h-4" />
          <span>ຂໍ້ມູນສຳລັບນຳໄປໃສ່ໃນ Meta Developer Console (Webhooks):</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="bg-white p-3 rounded-xl border border-blue-100 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[10px] font-bold text-slate-400 block">Callback URL:</span>
              <code className="text-[11px] font-mono font-bold text-slate-800 break-all">
                {webhookUrl}
              </code>
            </div>
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(webhookUrl)}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-500 shrink-0"
              title="Copy URL"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="bg-white p-3 rounded-xl border border-blue-100 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[10px] font-bold text-slate-400 block">Verify Token:</span>
              <code className="text-[11px] font-mono font-bold text-slate-800 break-all">
                {fbVerifyToken}
              </code>
            </div>
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(fbVerifyToken)}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-500 shrink-0"
              title="Copy Token"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* API Credentials Form */}
      <form onSubmit={handleSave} className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <h2 className="font-black text-sm text-slate-900 flex items-center gap-2">
            <Key className="w-4 h-4 text-[#1877F2]" />
            <span>1. ການເຊື່ອມຕໍ່ Facebook Page ({store.name})</span>
          </h2>

          {fbPageId ? (
            <button
              type="button"
              onClick={async () => {
                setFbPageId('');
                setFbPageName('');
                setFbPagePicture('');
                setFbToken('');
                await updateStore(store.id, {
                  fbPageId: '',
                  fbPageName: '',
                  fbPagePicture: '',
                  fbPageAccessToken: '',
                });
                setSavedMsg('ຍົກເລີກການເຊື່ອມຕໍ່ເພຈ Facebook ສຳເລັດແລ້ວ!');
                setTimeout(() => setSavedMsg(null), 3000);
              }}
              className="inline-flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-500 text-white px-4 py-2 rounded-xl font-bold text-xs shadow-sm transition shrink-0"
            >
              <span>ຍົກເລີກການເຊື່ອມຕໍ່ (Disconnect)</span>
            </button>
          ) : (
            <a
              href="/api/facebook/auth"
              className="inline-flex items-center justify-center gap-2 bg-[#1877F2] hover:bg-[#166fe5] text-white px-4 py-2 rounded-xl font-bold text-xs shadow-sm transition shrink-0"
            >
              <span>ເຊື່ອມຕໍ່ດ້ວຍ Facebook (1-Click Connect)</span>
            </a>
          )}
        </div>

        {fbPageId ? (
          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {fbPagePicture ? (
                <img
                  src={fbPagePicture}
                  alt={fbPageName || 'Facebook Page'}
                  className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-[#1877F2] text-white flex items-center justify-center font-black text-base shrink-0">
                  FB
                </div>
              )}
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-black text-sm text-slate-900 truncate">
                    {fbPageName || 'ND SPORTWEAR'}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                    ✓ ເຊື່ອມຕໍ່ແລ້ວ
                  </span>
                </div>
                <span className="text-[11px] font-mono text-slate-500 block mt-0.5">
                  Page ID: {fbPageId}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-slate-50 border border-dashed border-slate-300 text-center text-slate-500">
            ຍັງບໍ່ໄດ້ເຊື່ອມຕໍ່ເພຈ Facebook — ກົດປຸ່ມສີຟ້າ <strong>"ເຊື່ອມຕໍ່ດ້ວຍ Facebook"</strong> ດ້ານເທິງເພື່ອເຊື່ອມຕໍ່ອັດຕະໂນມັດ
          </div>
        )}

        {/* Auto-Reply Rules Section */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <h2 className="font-black text-sm text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-emerald-600" />
            <span>2. ກົດການຕອບກັບອັດຕະໂນມັດ (Auto-Reply Keywords)</span>
          </h2>

          <div className="space-y-2.5">
            {rules.map((r) => (
              <div
                key={r.id}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap gap-1.5">
                    {r.keywords.map((kw, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-md bg-blue-100 text-brand-blue font-bold text-[10px]"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                  <p className="text-slate-700 whitespace-pre-line text-xs leading-relaxed">
                    {r.replyText}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteRule(r.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Add New Rule */}
          <div className="p-4 rounded-xl border border-dashed border-slate-300 bg-white space-y-2.5">
            <span className="font-bold text-slate-700 block">ເພີ່ມຄีย์ເວີດໃໝ່ (Add Rule):</span>
            <input
              type="text"
              placeholder="ຄีย์ເວີດ (ຂັ້ນດ້ວຍຈຸດ ,) ເຊັ່ນ: ສັ່ງຜະລິດ, สั่งเสื้อ, ອອກແບບ"
              value={newKeywords}
              onChange={(e) => setNewKeywords(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-brand-blue focus:outline-none"
            />
            <textarea
              rows={2}
              placeholder="ຂໍ້ຄວາມທີ່ໃຫ້ Chatbot ຕອບກັບອັດຕະໂນມັດ..."
              value={newReply}
              onChange={(e) => setNewReply(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-brand-blue focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddRule}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>ເພີ່ມກົດຕອບກັບ</span>
            </button>
          </div>

          {/* Default Fallback Greeting (when no keyword matches) */}
          <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="font-bold text-emerald-900 text-xs block">
                ຂໍ້ຄວາມຕ້ອນຮັບເລີ່ມຕົ້ນ (Default Fallback — ເມື່ອລູກຄ້າທັກມາຄັ້ງທຳອິດ ຫຼື ບໍ່ກົງຄีย์ເວີດ):
              </label>
              <label className="inline-flex items-center gap-1.5 bg-white border border-emerald-200 px-2.5 py-1 rounded-lg cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={firstMessageEnabled}
                  onChange={(e) => setFirstMessageEnabled(e.target.checked)}
                  className="w-3.5 h-3.5 text-emerald-600 rounded"
                />
                <span className="text-[11px] font-bold text-emerald-800">
                  {firstMessageEnabled ? '🟢 ເປີດ' : '⚪ ປິດ'}
                </span>
              </label>
            </div>
            <textarea
              rows={2}
              value={defaultFallbackText}
              onChange={(e) => setDefaultFallbackText(e.target.value)}
              placeholder="ສະບາຍດີເຈົ້າ ກະລຸນາລໍຖ້າແອັດມິນຈະຕອບກັບໄວໆນີ້..."
              className="w-full px-3 py-2 rounded-xl border border-emerald-200 bg-white focus:border-emerald-500 focus:outline-none text-xs"
            />
          </div>

          {/* Quick Replies Manager (Buttons above Messenger keyboard) */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-slate-800 text-xs block">
                ປຸ່ມກົດດ່ວນໃນ Messenger (Quick Replies — ຈະສະແດງເທິງແປ້ນພິມລູກຄ້າ):
              </span>
              <label className="inline-flex items-center gap-1.5 bg-white border border-slate-200 px-2.5 py-1 rounded-lg cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={quickRepliesEnabled}
                  onChange={(e) => setQuickRepliesEnabled(e.target.checked)}
                  className="w-3.5 h-3.5 text-brand-blue rounded"
                />
                <span className="text-[11px] font-bold text-slate-700">
                  {quickRepliesEnabled ? '🟢 ເປີດ' : '⚪ ປິດ'}
                </span>
              </label>
            </div>
            {quickReplies.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {quickReplies.map((q, idx) => (
                  <div
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-300 text-xs font-bold text-slate-700"
                  >
                    <span>{q.title}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuickReplies((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-slate-400 hover:text-rose-600"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="ຊື່ປຸ່ມ (ເຊັ່ນ: 💰 ສອບຖາມລາຄາ)"
                value={newQuickTitle}
                onChange={(e) => setNewQuickTitle(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs focus:border-brand-blue focus:outline-none"
              />
              <input
                type="text"
                placeholder="ຄຳທີ່ສົ່ງເຂົ້າບັອດ (ເຊັ່ນ: ລາຄາ)"
                value={newQuickPayload}
                onChange={(e) => setNewQuickPayload(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs focus:border-brand-blue focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newQuickTitle.trim()) return;
                  setQuickReplies((prev) => [
                    ...prev,
                    {
                      title: newQuickTitle.trim(),
                      payload: newQuickPayload.trim() || newQuickTitle.trim(),
                    },
                  ]);
                  setNewQuickTitle('');
                  setNewQuickPayload('');
                }}
                className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>ເພີ່ມປຸ່ມກົດດ່ວນ</span>
              </button>
            </div>
          </div>
        </div>

        {/* 3. Comment Auto-Reply Section (Separate from Messenger Chatbot) */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="font-black text-sm text-slate-900 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-amber-500" />
              <span>3. ຕອບກັບຄອມເມັ້ນໃຕ້ໂພສອັດຕະໂນມັດ (Comment Auto-Reply)</span>
            </h2>

            <label className="inline-flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl cursor-pointer w-fit">
              <input
                type="checkbox"
                checked={commentAutoReplyEnabled}
                onChange={(e) => setCommentAutoReplyEnabled(e.target.checked)}
                className="w-4 h-4 text-amber-500 rounded"
              />
              <span className="text-xs font-bold text-slate-700">
                {commentAutoReplyEnabled ? '🟢 ເປີດຕອບຄອມເມັ້ນ' : '⚪ ປິດຕອບຄອມເມັ້ນ'}
              </span>
            </label>
          </div>

          <p className="text-[11px] text-slate-500">
            ເມື່ອມີລູກຄ້າຄອມເມັ້ນໃຕ້ໂພສ ລະບົບຈະຕອບກັບດ້ວຍຂໍ້ຄວາມດຽວກັນທຸກຄອມເມັ້ນ ເພື່ອແຈ້ງໃຫ້ລູກຄ້າທັກແຊັດ:
          </p>

          {/* Saved Comment Templates */}
          <div className="space-y-2">
            <span className="font-bold text-slate-700 text-xs block">
              ຮູບແບບຂໍ້ຄວາມທີ່ບັນທຶກໄວ້ (ເລືອກຕົວໃດເປັນ Default ໄດ້):
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {commentTemplates.map((tpl) => {
                const isSelected = commentReplyText === tpl.text;
                return (
                  <div
                    key={tpl.id}
                    className={`p-3 rounded-xl border transition flex flex-col justify-between gap-2 ${isSelected
                        ? 'bg-amber-50 border-amber-400 shadow-xs'
                        : 'bg-slate-50 border-slate-200'
                      }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-xs text-slate-800">{tpl.title}</span>
                        {commentTemplates.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setCommentTemplates((prev) => prev.filter((t) => t.id !== tpl.id))
                            }
                            className="p-1 rounded text-slate-400 hover:text-rose-600 transition"
                            title="ລົບຮູບແບບນີ້"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-600 line-clamp-2">{tpl.text}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCommentReplyText(tpl.text)}
                      className={`w-full py-1.5 rounded-lg text-[11px] font-bold transition ${isSelected
                          ? 'bg-amber-500 text-white'
                          : 'bg-white text-slate-700 border border-slate-200 hover:border-amber-400'
                        }`}
                    >
                      {isSelected ? '✓ ກຳລັງໃຊ້ເປັນ Default' : 'ເລືອກໃຊ້ເປັນ Default'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Add New Comment Template */}
          <div className="p-3.5 rounded-xl border border-dashed border-slate-300 bg-white space-y-2">
            <span className="font-bold text-slate-700 text-xs block">
              + ເພີ່ມຮູບແບບຂໍ້ຄວາມຄອມເມັ້ນໃໝ່:
            </span>
            <input
              type="text"
              placeholder="ຊື່ຮູບແບບ (ເຊັ່ນ: ຕອບຊ່ວງໂປຣ, ຕອບທົ່ວໄປ)"
              value={newTemplateTitle}
              onChange={(e) => setNewTemplateTitle(e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-200 focus:border-amber-500 focus:outline-none text-xs"
            />
            <textarea
              rows={2}
              placeholder="ຂໍ້ຄວາມຕອບຄອມເມັ້ນ..."
              value={newTemplateText}
              onChange={(e) => setNewTemplateText(e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-200 focus:border-amber-500 focus:outline-none text-xs"
            />
            <button
              type="button"
              onClick={() => {
                if (!newTemplateTitle.trim() || !newTemplateText.trim()) return;
                const tpl = {
                  id: `tpl-${Date.now()}`,
                  title: newTemplateTitle.trim(),
                  text: newTemplateText.trim(),
                };
                setCommentTemplates((prev) => [...prev, tpl]);
                setNewTemplateTitle('');
                setNewTemplateText('');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-[11px] transition"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>ບັນທຶກຮູບແບບນີ້</span>
            </button>
          </div>

          <div className="space-y-1">
            <span className="font-bold text-slate-700 text-xs block">
              ຂໍ້ຄວາມ Default ທີ່ກຳລັງໃຊ້ງານ:
            </span>
            <textarea
              rows={2}
              value={commentReplyText}
              onChange={(e) => setCommentReplyText(e.target.value)}
              placeholder="ຂອບໃຈທີ່ສົນໃຈ ND SPORTWEAR! ກະລຸນາທັກແຊັດ (Inbox)..."
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-amber-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleSubscribePage}
            disabled={subscribing || !fbToken}
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow-sm transition disabled:opacity-50"
          >
            {subscribing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Bot className="w-4 h-4" />}
            <span>ເຊື່ອມຕໍ່ເພຈກັບ Webhook (Subscribe API)</span>
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-[#1877F2] hover:bg-[#166fe5] text-white px-6 py-2.5 rounded-xl font-bold text-xs shadow-sm transition disabled:opacity-60"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            <span>ບັນທຶກການຕັ້ງຄ່າ Facebook</span>
          </button>
        </div>
      </form>
    </div>
  );
}
