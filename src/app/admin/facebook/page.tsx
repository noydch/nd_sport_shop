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

const DEFAULT_RULES: AutoReplyRule[] = [
  {
    id: 'rule-price',
    keywords: ['ราคา', 'ລາຄາ', 'เท่าไหร่', 'ເທົ່າໃດ'],
    replyText:
      'ສະບາຍດີ ND SPORTWEAR! 👕\nລາຄາຜະລິດຂຶ້ນກັບປະເພດຄໍ (ຄໍທຳມະດາ / ຄໍປົກ) ແລະ ເນື້ອຜ້າທີ່ເລືອກ. ແຈ້ງຈຳນວນທີ່ຕ້ອງການສັ່ງໄດ້ເລີຍ!',
    isActive: true,
  },
  {
    id: 'rule-size',
    keywords: ['ไซส์', 'ໄຊສ໌', 'size', 'ขนาด'],
    replyText:
      '📏 ຕາຕະລາງໄຊສ໌ ND SPORTWEAR:\nXS (34") | S (36") | M (38") | L (40") | XL (42") | 2XL (44") | 3XL (46") | 4XL (48") | 5XL (50") | ++ (52")',
    isActive: true,
  },
  {
    id: 'rule-promo',
    keywords: ['โปร', 'ໂປຣ', 'แถม', 'ແຖມ', '10 แถม 1'],
    replyText: '🔥 ໂປຣໂມຊັ່ນພິເສດ: ສັ່ງ 10 ໂຕ ແຖມຟຣີ 1 ໂຕ! ພິມຊື່-ເບີຟຣີ ອອກແບບໃຫ້ຟຣີ!',
    isActive: true,
  },
];

export default function AdminFacebookPage() {
  const { role } = useAuth();
  const [store, setStore] = useState<Store>(DEFAULT_STORE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [subscribing, setSubscribing] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [fbPageId, setFbPageId] = useState('');
  const [fbToken, setFbToken] = useState('');
  const [fbVerifyToken, setFbVerifyToken] = useState('nd_sportwear_verify_2026');
  const [autoReplyEnabled, setAutoReplyEnabled] = useState(true);
  const [commentAutoReplyEnabled, setCommentAutoReplyEnabled] = useState(true);
  const [commentReplyText, setCommentReplyText] = useState(
    'ສະບາຍດີເຈົ້າ😊 ສົນໃຈເຮັດເສື້ອສາມາດທັກເພຈ ຫຼື ເບີ 020 58872883 ໄດ້ເລີຍເດີເຈົ້າ👕📩'
  );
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
      setFbToken(active.fbPageAccessToken || '');
      setFbVerifyToken(active.fbVerifyToken || 'nd_sportwear_verify_2026');
      setAutoReplyEnabled(active.fbAutoReplyEnabled ?? true);
      setCommentAutoReplyEnabled(active.fbCommentAutoReplyEnabled ?? true);
      if (active.fbCommentReplyText) {
        setCommentReplyText(active.fbCommentReplyText);
      }
      if (active.fbAutoReplyRules && active.fbAutoReplyRules.length > 0) {
        setRules(active.fbAutoReplyRules);
      }

      // Handle OAuth callback params
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const fbError = params.get('fb_error');
        const fbConnected = params.get('fb_connected');
        const pageId = params.get('page_id');
        const pageToken = params.get('page_token');
        const pageName = params.get('page_name');

        if (fbError) {
          setErrorMsg(fbError);
        } else if (fbConnected === '1' && pageId && pageToken) {
          setFbPageId(pageId);
          setFbToken(pageToken);
          await updateStore(active.id, {
            fbPageId: pageId,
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
            <span>1. ຕັ້ງຄ່າການເຊື່ອມຕໍ່ Facebook Page ({store.name})</span>
          </h2>

          <a
            href="/api/facebook/auth"
            className="inline-flex items-center justify-center gap-2 bg-[#1877F2] hover:bg-[#166fe5] text-white px-4 py-2 rounded-xl font-bold text-xs shadow-sm transition shrink-0"
          >
            <span>ເຊື່ອມຕໍ່ດ້ວຍ Facebook (1-Click Connect)</span>
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="font-bold text-slate-700 block mb-1">Facebook Page ID</label>
            <input
              type="text"
              placeholder="ຕົວຢ່າງ: 102938475610293"
              value={fbPageId}
              onChange={(e) => setFbPageId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-mono focus:border-[#1877F2] focus:outline-none"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Webhook Verify Token</label>
            <input
              type="text"
              value={fbVerifyToken}
              onChange={(e) => setFbVerifyToken(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-mono focus:border-[#1877F2] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Page Access Token (ຈາກ Meta App)</label>
          <textarea
            rows={2}
            placeholder="EAAxxxxxxxxxxxxxxxxxxxxxxxx..."
            value={fbToken}
            onChange={(e) => setFbToken(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-mono text-[11px] focus:border-[#1877F2] focus:outline-none"
          />
        </div>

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

          {/* Preset Selector: Default vs Custom */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setCommentReplyText(DEFAULT_COMMENT_REPLY)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition ${
                commentReplyText === DEFAULT_COMMENT_REPLY
                  ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-amber-400'
              }`}
            >
              ໃຊ້ຄ່າເລີ່ມຕົ້ນ (Default)
            </button>
            <span className="text-[11px] text-slate-400">
              ຫຼື ພິມຂໍ້ຄວາມໃໝ່ດ້ານລຸ່ມແລ້ວກົດບັນທຶກ (ເກັບລົງ localStorage)
            </span>
          </div>

          <textarea
            rows={2}
            value={commentReplyText}
            onChange={(e) => setCommentReplyText(e.target.value)}
            placeholder="ຂອບໃຈທີ່ສົນໃຈ ND SPORTWEAR! ກະລຸນາທັກແຊັດ (Inbox)..."
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-amber-500 focus:outline-none"
          />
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
