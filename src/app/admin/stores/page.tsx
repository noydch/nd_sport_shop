'use client';

import React, { useState, useEffect } from 'react';
import { Store as StoreType } from '@/types';
import { getStores, createStore, updateStore, deleteStore } from '@/lib/services/stores-service';
import { useAuth } from '@/lib/auth-context';
import {
  Store,
  PlusCircle,
  Edit2,
  Trash2,
  X,
  Check,
  ShieldAlert,
  RefreshCw,
  Loader2,
  Globe,
  Phone,
  Palette,
} from 'lucide-react';

export default function AdminStoresPage() {
  const { role: myRole } = useAuth();
  const [stores, setStores] = useState<StoreType[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStore, setEditingStore] = useState<StoreType | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    whatsapp: '',
    facebookUrl: '',
    tiktokUrl: '',
    themeColor: '#0B3B95',
    isActive: true,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getStores();
      setStores(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAddModal = () => {
    setEditingStore(null);
    setFormData({
      name: '',
      slug: '',
      whatsapp: '85620',
      facebookUrl: '',
      tiktokUrl: '',
      themeColor: '#0B3B95',
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (s: StoreType) => {
    setEditingStore(s);
    setFormData({
      name: s.name,
      slug: s.slug,
      whatsapp: s.whatsapp || '',
      facebookUrl: s.facebookUrl || '',
      tiktokUrl: s.tiktokUrl || '',
      themeColor: s.themeColor || '#0B3B95',
      isActive: s.isActive,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingStore) {
        await updateStore(editingStore.id, formData);
      } else {
        await createStore({
          ...formData,
          logoUrl: '/images/nd-logo.png',
        });
      }
      setIsModalOpen(false);
      await loadData();
    } catch (err) {
      console.error('Save store error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (id === 'nd-sportwear') return;
    if (!confirm('ຕ້ອງການລຶບຮ້ານຄ້ານີ້ແທ້ບໍ່?')) return;
    await deleteStore(id);
    await loadData();
  };

  if (myRole !== 'superadmin') {
    return (
      <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center">
        <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-slate-800">ສະຫງວນໄວ້ສະເພາະ Superadmin</h2>
        <p className="text-xs text-slate-500 mt-1">
          ທ່ານບໍ່ມີສິດໃນການສ້າງ ຫຼື ຈັດການບັນຊີຮ້ານຄ້າອື່ນ
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl font-black text-slate-900">
              ຈັດການບັນຊີຮ້ານຄ້າ (Multi-Store SaaS)
            </h1>
            <span className="text-[10px] font-black uppercase bg-rose-600 text-white px-2 py-0.5 rounded">
              Superadmin Only
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            ສ້າງ ແລະ ຈັດການຮ້ານເສື້ອພິມລາຍແຍກຕາມບັນຊີ ເພື່ອຂາຍຕໍ່ໃຫ້ຮ້ານອື່ນໃນອະນາຄົດ
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
            title="ໂຫຼດຂໍ້ມູນຄືນ"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-brand-blue' : ''}`} />
          </button>

          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 bg-brand-blue hover:bg-brand-lightBlue text-white px-4 py-2.5 rounded-xl text-xs font-bold transition shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            <span>ສ້າງຮ້ານໃໝ່ (New Store)</span>
          </button>
        </div>
      </div>

      {/* Stores Grid */}
      {loading ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-brand-blue mx-auto mb-2" />
          <p className="text-xs font-bold text-slate-600">ກຳລັງໂຫຼດຂໍ້ມູນຮ້ານຄ້າ...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {stores.map((s) => (
            <div
              key={s.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-black shadow-sm shrink-0"
                      style={{ backgroundColor: s.themeColor || '#0B3B95' }}
                    >
                      <Store className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-black text-slate-900 text-sm">{s.name}</h3>
                      <span className="text-[11px] font-mono text-slate-400">/{s.slug}</span>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      s.isActive
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {s.isActive ? 'ເປີດໃຊ້ງານ' : 'ປິດຊົ່ວຄາວ'}
                  </span>
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="truncate">WhatsApp: {s.whatsapp || '-'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Globe className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span className="truncate">FB: {s.facebookUrl || '-'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Palette className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>ສີຫຼັກ: {s.themeColor || '#0B3B95'}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  onClick={() => openEditModal(s)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:border-brand-blue hover:text-brand-blue text-xs font-bold transition"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>ແກ້ໄຂ</span>
                </button>
                {s.id !== 'nd-sportwear' && (
                  <button
                    onClick={() => handleDelete(s.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50 text-xs font-bold transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>ລຶບ</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Store Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="font-black text-base text-slate-900">
                {editingStore ? `ແກ້ໄຂຮ້ານ (${editingStore.name})` : 'ສ້າງຮ້ານຄ້າໃໝ່ (New Store)'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">ຊື່ຮ້ານ (Store Name) *</label>
                <input
                  type="text"
                  required
                  placeholder="ຕົວຢ່າງ: ABC SPORTWEAR"
                  value={formData.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setFormData({
                      ...formData,
                      name,
                      slug: editingStore
                        ? formData.slug
                        : name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
                    });
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-brand-blue focus:outline-none font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">ລະຫັດ URL ຮ້ານ (Slug) *</label>
                <input
                  type="text"
                  required
                  disabled={!!editingStore}
                  placeholder="abc-sportwear"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono bg-slate-50 focus:border-brand-blue focus:outline-none disabled:opacity-60"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">ເບີ WhatsApp ຮ້ານ</label>
                <input
                  type="text"
                  placeholder="8562058872883"
                  value={formData.whatsapp}
                  onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-brand-blue focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">ລິ້ງ Facebook Page</label>
                <input
                  type="text"
                  placeholder="https://www.facebook.com/..."
                  value={formData.facebookUrl}
                  onChange={(e) => setFormData({ ...formData, facebookUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-brand-blue focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 items-center">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">ສີຫຼັກຂອງຮ້ານ</label>
                  <input
                    type="color"
                    value={formData.themeColor}
                    onChange={(e) => setFormData({ ...formData, themeColor: e.target.value })}
                    className="w-full h-9 rounded-xl border border-slate-200 cursor-pointer p-0.5"
                  />
                </div>
                <label className="flex items-center gap-2 pt-4 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-4 h-4 text-brand-blue rounded"
                  />
                  <span className="font-bold text-slate-700">ເປີດໃຊ້ງານຮ້ານ</span>
                </label>
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold"
                >
                  ຍົກເລີກ
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-brand-blue hover:bg-brand-lightBlue text-white font-bold shadow-sm flex items-center gap-1.5 disabled:opacity-60"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  <span>ບັນທຶກ (Save)</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
