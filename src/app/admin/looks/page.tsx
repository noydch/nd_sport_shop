'use client';

import React, { useState, useEffect } from 'react';
import { ModelLook, Product } from '@/types';
import { getLooks, createLook, updateLook, deleteLook } from '@/lib/services/looks-service';
import { getProducts } from '@/lib/services/products-service';
import { ImageDropzone } from '@/components/admin/ImageDropzone';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import {
  Sparkles,
  PlusCircle,
  Edit2,
  Trash2,
  X,
  Check,
  Eye,
  Shirt,
  ExternalLink,
  Loader2,
  RefreshCw
} from 'lucide-react';

export default function AdminLooksPage() {
  const [looks, setLooks] = useState<ModelLook[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLook, setEditingLook] = useState<ModelLook | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [formData, setFormData] = useState<{
    code: string;
    modelImage: string;
    productId: string;
    badge: string;
    accentColor: string;
  }>({
    code: 'LOOK 01',
    modelImage: '/images/model-kingkong.png',
    productId: '',
    badge: 'NEW ARRIVAL',
    accentColor: '#0B3B95',
  });

  const loadData = async () => {
    setLoading(true);
    const [looksData, prodsData] = await Promise.all([getLooks(), getProducts()]);
    setLooks(looksData);
    setProducts(prodsData);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAddModal = () => {
    setEditingLook(null);
    const nextNum = (looks.length + 1).toString().padStart(2, '0');
    const defaultProduct = products[0];

    setFormData({
      code: `LOOK ${nextNum}`,
      modelImage: defaultProduct?.imageMockup || '/images/model-kingkong.png',
      productId: defaultProduct?.id || '',
      badge: 'NEW ARRIVAL',
      accentColor: '#0B3B95',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (look: ModelLook) => {
    setEditingLook(look);
    setFormData({
      code: look.code,
      modelImage: look.modelImage,
      productId: look.productId || look.product?.id || products[0]?.id || '',
      badge: look.badge,
      accentColor: look.accentColor,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    setIsDeleting(true);
    try {
      await deleteLook(id);
      await loadData();
    } catch (err) {
      console.error('Delete look error:', err);
    } finally {
      setIsDeleting(false);
      setDeleteConfirmId(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const associatedProduct = products.find((p) => p.id === formData.productId) || products[0];

      if (editingLook) {
        await updateLook(editingLook.id, {
          code: formData.code,
          lookTitleLao: formData.code,
          lookTitleThai: formData.code,
          subtitle: `ລະຫັດ: ${associatedProduct?.code || ''} (${associatedProduct?.collarType || 'ຄໍທຳມະດາ'})`,
          modelImage: formData.modelImage,
          productId: associatedProduct?.id,
          product: associatedProduct,
          badge: formData.badge,
          accentColor: formData.accentColor,
          hotspots: [],
        });
      } else {
        await createLook({
          code: formData.code,
          lookTitleLao: formData.code,
          lookTitleThai: formData.code,
          subtitle: `ລະຫັດ: ${associatedProduct?.code || ''} (${associatedProduct?.collarType || 'ຄໍທຳມະດາ'})`,
          modelImage: formData.modelImage,
          productId: associatedProduct?.id,
          product: associatedProduct,
          badge: formData.badge,
          accentColor: formData.accentColor,
          hotspots: [],
        });
      }

      setIsModalOpen(false);
      await loadData();
    } catch (err) {
      console.error('Submit look error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-brand-blue uppercase tracking-wider mb-1">
            <Sparkles className="w-4 h-4" />
            <span>HERO LOOKBOOK MANAGEMENT</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            ຈັດການໂມເດວ ນາຍແບບ/ນາງແບບ (Model Looks)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            ໃສ່ພຽງລະຫັດໂມເດວ, ເລືອກລາຍເສື້ອ (ລະຫັດ & ປະເພດຄໍ) ແລະ ອັບໂຫຼດຮູບພາບນາຍແບບ ສະແດງໃນໜ້າຫຼັກ.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 text-xs font-bold transition disabled:opacity-50"
            title="ໂຫຼດຂໍ້ມູນຄືນ"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>ຣີເຟຣຊ</span>
          </button>
          <button
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 bg-brand-blue hover:bg-brand-lightBlue text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow-sm transition"
          >
            <PlusCircle className="w-4 h-4" />
            <span>ເພີ່ມໂມເດວໃໝ່ (New Look)</span>
          </button>
        </div>
      </div>

      {/* Looks Grid Display */}
      {loading ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <div className="w-8 h-8 border-4 border-brand-blue border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs font-bold text-slate-500">ກຳລັງໂຫຼດຂໍ້ມູນໂມເດວ...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {looks.map((look) => (
            <div
              key={look.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition"
            >
              {/* Card Image Area */}
              <div className="relative aspect-[3/4] bg-slate-50 flex items-center justify-center p-2 overflow-hidden border-b border-slate-100">
                <img
                  src={look.modelImage}
                  alt={look.code}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/images/product-vectory.jpg';
                  }}
                />

                {/* Badge Overlay */}
                <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                  <span className="font-mono text-[10px] font-black bg-slate-900 text-white px-2 py-0.5 rounded-md">
                    {look.code}
                  </span>
                  <span
                    className="text-[9px] font-black text-white px-2 py-0.5 rounded-md shadow-xs"
                    style={{ backgroundColor: look.accentColor || '#0B3B95' }}
                  >
                    {look.badge}
                  </span>
                </div>

                {/* Collar Type Indicator */}
                <div className="absolute bottom-2.5 right-2.5">
                  <span className="bg-white/95 backdrop-blur-xs text-slate-800 text-[10px] font-bold px-2 py-1 rounded-lg border border-slate-200 flex items-center gap-1 shadow-xs">
                    <Shirt className="w-3 h-3 text-brand-blue" />
                    <span>{look.product?.collarType || 'ຄໍທຳມະດາ'}</span>
                  </span>
                </div>
              </div>

              {/* Card Content Area */}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-black text-slate-900 text-base">
                      {look.code}
                    </h3>
                    <span className="text-[11px] font-bold text-brand-blue bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-md">
                      {look.product?.code || 'NO-CODE'}
                    </span>
                  </div>

                  {/* Collar & Price info */}
                  <div className="mt-2 p-2 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="text-[11px]">ປະເພດຄໍເສື້ອ:</span>
                      <span className="font-bold text-slate-800">{look.product?.collarType || 'ຄໍທຳມະດາ'}</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-600 mt-1">
                      <span className="text-[11px]">ລາຄາປະມານ:</span>
                      <span className="font-black text-brand-blue">{look.product?.priceLabel || '150,000 ກີບ'}</span>
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => openEditModal(look)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs transition"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-slate-500" />
                    <span>ແກ້ໄຂ</span>
                  </button>
                  <button
                    onClick={() => setDeleteConfirmId(look.id)}
                    className="p-2 rounded-xl border border-rose-100 text-rose-600 hover:bg-rose-50 transition"
                    title="ລຶບໂມເດວນີ້"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal (Clean: No hotspot, No Lao/Thai titles) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-slate-100 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-brand-blue/10 text-brand-blue flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-base">
                    {editingLook ? `ແກ້ໄຂໂມເດວ (${editingLook.code})` : 'ເພີ່ມໂມເດວໃໝ່ (New Model Look)'}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    ໃສ່ພຽງລະຫັດໂມເດວ, ເລືອກລາຍເສື້ອ ແລະ ອັບໂຫຼດຮູບພາບ
                  </p>
                </div>
              </div>
              <button
                onClick={() => !isSubmitting && setIsModalOpen(false)}
                disabled={isSubmitting}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
              {/* Row 1: Code & Badge */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">ລະຫັດໂມເດວ (Look Code):</label>
                  <input
                    type="text"
                    required
                    placeholder="LOOK 01"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono text-xs focus:border-brand-blue focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">ປ້າຍ (Badge):</label>
                  <input
                    type="text"
                    placeholder="BEST SELLER, NEW..."
                    value={formData.badge}
                    onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:border-brand-blue focus:outline-none"
                  />
                </div>
              </div>

              {/* Row 2: Associated Product Selector */}
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  ເລືອກລາຍເສື້ອ (Linked Shirt Design):
                </label>
                <select
                  value={formData.productId}
                  onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-brand-blue focus:outline-none bg-white font-medium"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      ລະຫັດ: {p.code} • ປະເພດຄໍ: {p.collarType || 'ຄໍທຳມະດາ'} • {p.priceLabel}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-400 mt-1">
                  * ໂມເດວຈະສະແດງລະຫັດ ແລະ ປະເພດຄໍ (ຄໍທຳມະດາ/ຄໍປົກ) ຂອງລາຍເສື້ອນີ້
                </p>
              </div>

              {/* Row 3: Accent Color */}
              <div>
                <label className="font-bold text-slate-700 block mb-1">ໂທນສີປ້າຍ (Accent Color):</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={formData.accentColor}
                    onChange={(e) => setFormData({ ...formData, accentColor: e.target.value })}
                    className="w-9 h-9 rounded-xl border border-slate-200 cursor-pointer p-0.5 shrink-0"
                  />
                  <input
                    type="text"
                    value={formData.accentColor}
                    onChange={(e) => setFormData({ ...formData, accentColor: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono text-xs focus:border-brand-blue focus:outline-none"
                  />
                </div>
              </div>

              {/* Row 4: Drag & Drop Model Image Upload */}
              <div className="pt-2 border-t border-slate-100">
                <ImageDropzone
                  label="ຮູບພາບໂມເດວນາຍແບບ/ນາງແບບ (Model Full Photo)"
                  sublabel="ແນະນຳຮູບຕັດພື້ນຫຼັງ (PNG Transparent) ຫຼື ຮູບແນວຕັ້ງ"
                  value={formData.modelImage}
                  onChange={(url) => setFormData({ ...formData, modelImage: url })}
                  required
                />
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold disabled:opacity-50"
                >
                  ຍົກເລີກ
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-brand-blue hover:bg-brand-lightBlue disabled:opacity-60 text-white font-bold shadow-sm transition"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>ກຳລັງບັນທຶກ...</span>
                    </>
                  ) : (
                    <span>ບັນທຶກໂມເດວ (Save Model Look)</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Delete Confirmation Popup Modal */}
      <ConfirmModal
        isOpen={!!deleteConfirmId}
        isLoading={isDeleting}
        onClose={() => !isDeleting && setDeleteConfirmId(null)}
        onConfirm={async () => {
          if (deleteConfirmId) {
            await handleDelete(deleteConfirmId);
          }
        }}
        title="ຢືນຢັນການລຶບໂມເດວ (Confirm Delete)"
        message="ທ່ານແນ່ໃຈບໍ່ວ່າຕ້ອງການລຶບໂມເດວ Look ນີ້ອອກຈາກລະບົບ? ການກະທຳນີ້ບໍ່ສາມາດກູ້ຄືນໄດ້."
        confirmText="ແມ່ນແລ້ວ, ລຶບເລີຍ"
        cancelText="ບໍ່, ຍົກເລີກ"
      />
    </div>
  );
}
