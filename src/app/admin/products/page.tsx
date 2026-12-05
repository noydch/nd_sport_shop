'use client';

import React, { useState, useEffect } from 'react';
import { Product, CollarOption } from '@/types';
import { getCollarOptions, normalizeCollar } from '@/lib/services/collars-service';
import { COLLAR_OPTIONS } from '@/data/collars';
import { getProducts, createProduct, updateProduct, deleteProduct } from '@/lib/services/products-service';
import { PlusCircle, Edit2, Trash2, X, Check, Eye, Shirt, Image as ImageIcon, Loader2, RefreshCw, AlertCircle, Sparkles } from 'lucide-react';
import { ImageDropzone } from '@/components/admin/ImageDropzone';
import { ConfirmModal } from '@/components/admin/ConfirmModal';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [extraMockups, setExtraMockups] = useState<string[]>([]);
  const [extraModels, setExtraModels] = useState<string[]>([]);
  const [autoCodeFromFile, setAutoCodeFromFile] = useState(true);

  const [formData, setFormData] = useState({
    code: '',
    nameLao: '',
    nameThai: '',
    category: 'sports' as 'sports' | 'team',
    price: 0,
    priceLabel: '',
    descriptionLao: '',
    descriptionThai: '',
    collarType: '',
    imageMockup: '',
    imageFront: '',
    imageBack: '',
    imageModel: '',
  });
  const [collarOptions, setCollarOptions] = useState<CollarOption[]>(COLLAR_OPTIONS);

  const loadData = async () => {
    setLoading(true);
    const [data, collars] = await Promise.all([
      getProducts(),
      getCollarOptions(),
    ]);
    setProducts(data);
    if (collars && collars.length > 0) {
      setCollarOptions(collars);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAddModal = () => {
    setEditingProduct(null);
    setSubmitError(null);
    let nextNum = products.length + 1;
    while (products.some((p) => p.code === '')) {
      nextNum++;
    }
    setFormData({
      code: '',
      nameLao: '',
      nameThai: '',
      category: 'sports',
      price: 150000,
      priceLabel: '150,000 ກີບ',
      descriptionLao: '',
      descriptionThai: '',
      collarType: 'ຄໍທຳມະດາ',
      imageMockup: '',
      imageFront: '/images/shirt-vectory.jpg',
      imageBack: '/images/back-vectory.jpg',
      imageModel: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setSubmitError(null);
    const modelPhoto = p.imageModel || (p.imageBack && p.imageBack !== p.imageMockup ? p.imageBack : '');
    setFormData({
      code: p.code,
      nameLao: p.nameLao,
      nameThai: p.nameThai,
      category: p.category as 'sports' | 'team',
      price: p.price,
      priceLabel: p.priceLabel,
      descriptionLao: p.descriptionLao,
      descriptionThai: p.descriptionThai,
      collarType: normalizeCollar(p.collarType),
      imageMockup: p.imageMockup,
      imageFront: p.imageFront,
      imageBack: p.imageBack,
      imageModel: modelPhoto,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setIsSubmitting(true);

    const mockupUrl = formData.imageMockup || '';
    const modelUrl = formData.imageModel || '';
    const frontUrl = mockupUrl;
    const backUrl = modelUrl || mockupUrl;

    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, {
          code: formData.code,
          nameLao: formData.code,
          nameThai: formData.code,
          category: formData.category,
          categoryLabelLao: formData.category === 'sports' ? 'ເສື້ອກິລາ' : 'ເສື້ອທີມງານ',
          categoryLabelThai: formData.category === 'sports' ? 'เสื้อกีฬา' : 'เสื้อทีมงาน',
          price: 0,
          priceLabel: '',
          extraImages: [...extraMockups, ...extraModels],
          collarType: formData.collarType,
          imageMockup: mockupUrl,
          imageFront: frontUrl,
          imageBack: backUrl,
          imageModel: modelUrl,
        });
      } else {
        await createProduct({
          code: formData.code,
          nameLao: formData.code,
          nameThai: formData.code,
          category: formData.category,
          categoryLabelLao: formData.category === 'sports' ? 'ເສື້ອກິລາ' : 'ເສື້ອທີມງານ',
          categoryLabelThai: formData.category === 'sports' ? 'เสื้อกีฬา' : 'เสื้อทีมงาน',
          price: 0,
          priceLabel: '',
          extraImages: [...extraMockups, ...extraModels],
          descriptionLao: formData.descriptionLao || '',
          descriptionThai: formData.descriptionThai || '',
          features: ['ເນື້ອຜ້າ Micro Polyester 100%', 'ພິມ Sublimation ສີສົດ ບໍ່ລອກ'],
          imageMockup: mockupUrl,
          imageFront: frontUrl,
          imageBack: backUrl,
          imageModel: modelUrl,
          collarType: formData.collarType,
          sizes: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', '++'],
          inStock: true,
          featured: false,
          themeColor: '#0B3B95',
        });
      }

      setIsModalOpen(false);
      await loadData();
    } catch (err: any) {
      console.error('Submit product error:', err);
      let msg = err?.message || 'ເກີດຂໍ້ຜິດພາດໃນການບັນທຶກສິນຄ້າ';
      if (msg.includes('unique constraint') || msg.includes('already exists') || msg.includes('23505')) {
        msg = `ລະຫັດສິນຄ້າ "${formData.code}" ມີຢູ່ໃນລະບົບແລ້ວ ກະລຸນາປ່ຽນລະຫັດໃໝ່`;
      }
      setSubmitError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setIsDeleting(true);
    try {
      await deleteProduct(id);
      await loadData();
    } catch (err: any) {
      console.error('Delete product error:', err);
    } finally {
      setIsDeleting(false);
      setDeleteConfirmId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
        <div>
          <h1 className="text-xl font-black text-slate-900">
            ຈັດການແບບເສື້ອພິມລາຍ (Shirt Designs CRUD)
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            ເພີ່ມ, ແກ້ໄຂ ແລະ ລຶບຂໍ້ມູນແບບເສື້ອ ໂດຍບັນທຶກລົງຖານຂໍ້ມູນ Supabase
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => loadData()}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
            title="ໂຫຼດຂໍ້ມູນຄືນໃໝ່ (Refresh)"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-brand-blue' : ''}`} />
          </button>

          <button
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-1.5 bg-brand-blue hover:bg-brand-lightBlue text-white px-4 py-2.5 rounded-xl text-xs font-bold transition shadow-sm shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span>ເພີ່ມແບບເສື້ອໃໝ່</span>
          </button>
        </div>
      </div>

      {/* Table & Loading State */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-16 text-center">
            <div className="w-9 h-9 border-4 border-brand-blue border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs font-bold text-slate-700">ກຳລັງໂຫຼດຂໍ້ມູນແບບເສື້ອຈາກຖານຂໍ້ມູນ Supabase...</p>
            <p className="text-[11px] text-slate-400 mt-0.5">ກະລຸນາລໍຖ້າຈັກໜ່ອຍ</p>
          </div>
        ) : products.length === 0 ? (
          <div className="p-16 text-center text-slate-400 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
              <Shirt className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-700">ຍັງບໍ່ມີລາຍການແບບເສື້ອ</p>
              <p className="text-xs text-slate-400 mt-0.5">ກົດປຸ່ມ "ເພີ່ມແບບເສື້ອໃໝ່" ເພື່ອເລີ່ມຕົ້ນບັນທຶກ</p>
            </div>
            <button
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 bg-brand-blue text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-brand-lightBlue transition shadow-xs"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>ເພີ່ມແບບເສື້ອໃໝ່</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3.5 px-4">ຮູບພາບ (Mockup)</th>
                  <th className="py-3.5 px-4">ລະຫັດເສື້ອ (Code)</th>
                  <th className="py-3.5 px-4">ປະເພດຄໍ (Collar Type)</th>
                  <th className="py-3.5 px-4">ໝວດໝູ່</th>
                  <th className="py-3.5 px-4 text-right">ຈັດການ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <img
                          src={p.imageMockup || p.imageFront}
                          alt={p.code}
                          className="w-12 h-12 object-contain bg-slate-50 rounded-lg border border-slate-200 p-0.5"
                          title="ຮູບລາຍເສື້ອ"
                        />
                        {(p.imageModel || (p.imageBack && p.imageBack !== p.imageMockup)) && (
                          <img
                            src={p.imageModel || p.imageBack}
                            alt={`${p.code} model`}
                            className="w-12 h-12 object-contain bg-blue-50/50 rounded-lg border border-blue-200 p-0.5"
                            title="ຮູບນາຍແບບ"
                          />
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-mono font-black text-slate-900 bg-slate-100 px-2.5 py-1 rounded-md text-xs border border-slate-200">
                        {p.code}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 font-bold text-slate-800 bg-blue-50/80 text-brand-blue border border-blue-200/80 px-2 py-0.5 rounded-lg text-xs">
                        <Shirt className="w-3.5 h-3.5" />
                        <span>{normalizeCollar(p.collarType)}</span>
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${p.category === 'sports' ? 'bg-blue-100 text-brand-blue' : 'bg-emerald-100 text-emerald-800'
                        }`}>
                        {p.category === 'sports' ? 'ເສື້ອກິລາ' : 'ເສື້ອທີມງານ'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(p)}
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-brand-blue hover:bg-white"
                        title="ແກ້ໄຂ"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(p.id)}
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-rose-600 hover:bg-white"
                        title="ລຶບ"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal (No Thai/Lao Names - Just Code & Collar Type) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h3 className="font-black text-base text-slate-900">
                  {editingProduct ? `ແກ້ໄຂແບບເສື້ອ (${editingProduct.code})` : 'ເພີ່ມແບບເສື້ອໃໝ່ (New Shirt)'}
                </h3>
                <p className="text-[11px] text-slate-400">
                  ກຳນົດລະຫັດ, ປະເພດຄໍເສື້ອ ແລະ ອັບໂຫຼດຮູບມັອກອັບ
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
              {submitError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  <span className="font-bold">{submitError}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">ລະຫັດສິນຄ້າ (Code):</label>
                  <input
                    type="text"
                    required
                    placeholder="ຕົວຢ່າງ: N2026-11-N05"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono font-bold focus:border-brand-blue focus:outline-none"
                  />
                  <label className="inline-flex items-center gap-1.5 mt-1.5 cursor-pointer text-[11px] text-slate-600 font-medium">
                    <input
                      type="checkbox"
                      checked={autoCodeFromFile}
                      onChange={(e) => setAutoCodeFromFile(e.target.checked)}
                      className="w-3.5 h-3.5 text-brand-blue rounded"
                    />
                    <span>ດຶງລະຫັດຈາກຊື່ຮູບອັດຕະໂນມັດ</span>
                  </label>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">ໝວດໝູ່ (Category):</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-brand-blue focus:outline-none bg-white font-medium"
                  >
                    <option value="sports">ເສື້ອກິລາ (Sports)</option>
                    <option value="team">ເສື້ອທີມງານ (Teamwear)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">ປະເພດຄໍ (Collar Type):</label>
                <select
                  value={formData.collarType}
                  onChange={(e) => setFormData({ ...formData, collarType: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-brand-blue focus:outline-none bg-white font-bold text-slate-800"
                >
                  {collarOptions.map((c) => (
                    <option key={c.id} value={c.nameLao}>
                      {c.nameLao} ({c.nameThai})
                    </option>
                  ))}
                </select>
              </div>

              {/* 2 Image Upload Dropzones: 1. Shirt Mockup, 2. Model Look */}
              <div className="pt-3 border-t border-slate-100 space-y-4">
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-slate-800 text-xs mb-1">
                    <Shirt className="w-4 h-4 text-brand-blue" />
                    <span>1. ຮູບພາບລາຍເສື້ອ / ມັອກອັບ (Shirt Mockup Image) *</span>
                  </div>
                  <ImageDropzone
                    label="ຮູບມັອກອັບລາຍເສື້ອ (Shirt Mockup)"
                    sublabel="ຮູບມັອກອັບເສື້ອທີ່ເຫັນລາຍລະອຽດໜ້າ-ຫຼັງຊັດເຈນ (ບັງຄັບ)"
                    value={formData.imageMockup}
                    onChange={(url) => {
                      let extractedCode = formData.code;
                      if (autoCodeFromFile && url) {
                        const rawName = url.split('/').pop()?.split('?')[0] || '';
                        const cleaned = rawName
                          .replace(/^product_\d+_/, '')
                          .replace(/\.[^.]+$/, '');
                        if (cleaned) extractedCode = cleaned;
                      }
                      setFormData({
                        ...formData,
                        code: extractedCode,
                        imageMockup: url,
                        imageFront: url,
                      });
                    }}
                    required
                  />
                  <div className="mt-2 space-y-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold cursor-pointer transition">
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>+ ເພີ່ມຮູບມັອກອັບເພີ່ມເຕີມ (ເລືອກໄດ້ຫຼາຍຮູບ)</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={async (e) => {
                          const files = Array.from(e.target.files || []);
                          for (const file of files) {
                            const fd = new FormData();
                            fd.append('file', file);
                            const res = await fetch('/api/upload', { method: 'POST', body: fd });
                            const data = await res.json();
                            if (data.url) setExtraMockups((prev) => [...prev, data.url]);
                          }
                        }}
                      />
                    </label>
                    {extraMockups.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {extraMockups.map((url, idx) => (
                          <div key={idx} className="relative w-14 h-14 rounded-lg overflow-hidden border border-slate-200">
                            <img src={url} alt="" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => setExtraMockups((prev) => prev.filter((_, i) => i !== idx))}
                              className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] flex items-center justify-center"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5 font-bold text-slate-800 text-xs">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <span>2. ຮູບນາຍແບບ/ນາງແບບ (Model Look Photo)</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-normal">ຖ້າມີຈະສະແດງໃຫ້ກົດເບິ່ງໄດ້</span>
                  </div>
                  <ImageDropzone
                    label="ຮູບນາຍແບບ/ນາງແບບໃສ່ເສື້ອ (Model Photo)"
                    sublabel="ຮູບນາຍແບບຕົວຈິງ ໃສ່ເສື້ອລາຍນີ້ (ແນະນຳຕັດພື້ນຫຼັງ ຫຼື ຮູບແນວຕັ້ງ)"
                    value={formData.imageModel}
                    onChange={(url) => {
                      setFormData({
                        ...formData,
                        imageModel: url,
                      });
                    }}
                  />
                  <div className="mt-2 space-y-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold cursor-pointer transition">
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>+ ເພີ່ມຮູບນາຍແບບເພີ່ມເຕີມ (ເລືອກໄດ້ຫຼາຍຮູບ)</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={async (e) => {
                          const files = Array.from(e.target.files || []);
                          for (const file of files) {
                            const fd = new FormData();
                            fd.append('file', file);
                            const res = await fetch('/api/upload', { method: 'POST', body: fd });
                            const data = await res.json();
                            if (data.url) setExtraModels((prev) => [...prev, data.url]);
                          }
                        }}
                      />
                    </label>
                    {extraModels.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {extraModels.map((url, idx) => (
                          <div key={idx} className="relative w-14 h-14 rounded-lg overflow-hidden border border-slate-200">
                            <img src={url} alt="" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => setExtraModels((prev) => prev.filter((_, i) => i !== idx))}
                              className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] flex items-center justify-center"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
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
                  className="px-5 py-2.5 rounded-xl bg-brand-blue hover:bg-brand-lightBlue text-white font-bold shadow-sm flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed transition"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>ກຳລັງບັນທຶກລົງ DB...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>ບັນທຶກ (Save)</span>
                    </>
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
        title="ຢືນຢັນການລຶບແບບເສື້ອ (Confirm Delete)"
        message="ທ່ານແນ່ໃຈບໍ່ວ່າຕ້ອງການລຶບແບບເສື້ອນີ້ອອກຈາກລະບົບ? ການກະທຳນີ້ບໍ່ສາມາດກູ້ຄືນໄດ້."
        confirmText="ແມ່ນແລ້ວ, ລຶບເລີຍ"
        cancelText="ບໍ່, ຍົກເລີກ"
      />
    </div>
  );
}
