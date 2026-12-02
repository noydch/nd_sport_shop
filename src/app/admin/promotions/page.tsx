'use client';

import React, { useState, useEffect } from 'react';
import { Promotion } from '@/types';
import {
  getPromotions,
  createPromotion,
  updatePromotion,
  deletePromotion,
  calculateBonusShirts,
  getPromotionTimeStatus,
  isPromotionValid,
} from '@/lib/services/promotions-service';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import {
  Gift,
  PlusCircle,
  Edit2,
  Trash2,
  Check,
  X,
  Sparkles,
  Globe,
  Power,
  Calculator,
  ArrowRight,
  Flame,
  Layers,
  HelpCircle,
  Clock,
  Calendar,
  AlertCircle,
  Loader2,
  RefreshCw
} from 'lucide-react';

export default function AdminPromotionsPage() {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState<Promotion | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState<{
    name: string;
    description: string;
    buyQuantity: number;
    freeQuantity: number;
    isStepMultiplier: boolean;
    isActive: boolean;
    showOnWebsite: boolean;
    badgeText: string;
    startDate: string;
    endDate: string;
  }>({
    name: '',
    description: '',
    buyQuantity: 15,
    freeQuantity: 2,
    isStepMultiplier: true,
    isActive: true,
    showOnWebsite: true,
    badgeText: 'HOT PROMO 🔥',
    startDate: '',
    endDate: '',
  });

  const loadData = async () => {
    setLoading(true);
    const data = await getPromotions();
    setPromotions(data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAddModal = () => {
    setEditingPromo(null);
    setSubmitError(null);
    setFormData({
      name: 'ໂປຣໂມຊັ່ນ 15 ແຖມ 2 (ຍິ່ງສັ່ງຫຼາຍ ຍິ່ງແຖມຫຼາຍ)',
      description: 'ສັ່ງຄົບ 15 ໂຕ ແຖມຟຣີ 2 ໂຕ! ສັ່ງ 30 ໂຕ ແຖມ 4 ໂຕ, ສັ່ງ 45 ໂຕ ແຖມ 6 ໂຕ',
      buyQuantity: 15,
      freeQuantity: 2,
      isStepMultiplier: true,
      isActive: true,
      showOnWebsite: true,
      badgeText: 'HOT PROMO 🔥',
      startDate: new Date().toISOString().slice(0, 10),
      endDate: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (promo: Promotion) => {
    setEditingPromo(promo);
    setSubmitError(null);
    setFormData({
      name: promo.name,
      description: promo.description || '',
      buyQuantity: promo.buyQuantity,
      freeQuantity: promo.freeQuantity,
      isStepMultiplier: promo.isStepMultiplier,
      isActive: promo.isActive,
      showOnWebsite: promo.showOnWebsite,
      badgeText: promo.badgeText || '',
      startDate: promo.startDate || '',
      endDate: promo.endDate || '',
    });
    setIsModalOpen(true);
  };

  const handleToggleActive = async (promo: Promotion) => {
    try {
      await updatePromotion(promo.id, { isActive: !promo.isActive });
      await loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleWebsite = async (promo: Promotion) => {
    try {
      await updatePromotion(promo.id, { showOnWebsite: !promo.showOnWebsite });
      await loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    setIsDeleting(true);
    try {
      await deletePromotion(id);
      await loadData();
    } catch (err) {
      console.error('Delete promotion error:', err);
    } finally {
      setIsDeleting(false);
      setDeleteConfirmId(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      if (editingPromo) {
        await updatePromotion(editingPromo.id, formData);
      } else {
        await createPromotion(formData);
      }
      setIsModalOpen(false);
      await loadData();
    } catch (err: any) {
      console.error('Submit promo error:', err);
      setSubmitError(err?.message || 'ເກີດຂໍ້ຜິດພາດໃນການບັນທຶກໂປຣໂມຊັ່ນ');
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeCount = promotions.filter((p) => p.isActive).length;
  const websiteCount = promotions.filter((p) => p.isActive && p.showOnWebsite).length;

  return (
    <div className="lg:col-span-9 space-y-6">
      {/* Top Header Card */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 mb-1">
            <Gift className="w-4 h-4" />
            <span>PROMOTIONS MANAGEMENT</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            ຈັດການໂປຣໂມຊັ່ນ & ເສື້ອແຖມ (Promotions & Free Bonus)
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
            ກຳນົດເງື່ອນໄຂໂປຣໂມຊັ່ນ ເຊັ່ນ "15 ແຖມ 2", "10 ແຖມ 1" ແລະ ຕັ້ງຄ່າໃຫ້ຄູນຕາມຈຳນວນສັ່ງຊື້ອັດຕະໂນມັດ (30 ແຖມ 4, 45 ແຖມ 6) ພ້ອມສະແດງປ້າຍເທິງໜ້າເວັບ
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => loadData()}
            disabled={loading}
            className="p-3 rounded-2xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
            title="ໂຫຼດຂໍ້ມູນຄືນໃໝ່ (Refresh)"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-500' : ''}`} />
          </button>

          <button
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-5 py-3 rounded-2xl font-black text-xs transition shadow-md shadow-amber-500/20 shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span>ສ້າງໂປຣໂມຊັ່ນໃໝ່</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 block uppercase">ໂປຣໂມຊັ່ນທັງໝົດ</span>
            <span className="text-2xl font-black text-slate-900">{promotions.length}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-emerald-600 block uppercase">ກຳລັງເປີດໃຊ້ງານ</span>
            <span className="text-2xl font-black text-emerald-700">{activeCount}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Power className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-blue-600 block uppercase">ສະແດງເທິງໜ້າເວັບ</span>
            <span className="text-2xl font-black text-blue-700">{websiteCount}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Globe className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Promotions List */}
      <div className="space-y-4">
        {loading ? (
          <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center">
            <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs text-slate-500">ກຳລັງໂຫຼດຂໍ້ມູນໂປຣໂມຊັ່ນ...</p>
          </div>
        ) : promotions.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center text-slate-400 space-y-3">
            <Gift className="w-12 h-12 mx-auto text-slate-300" />
            <p className="text-sm font-bold text-slate-700">ຍັງບໍ່ມີໂປຣໂມຊັ່ນໃນລະບົບ</p>
            <p className="text-xs text-slate-400">ກົດປຸ່ມ "ສ້າງໂປຣໂມຊັ່ນໃໝ່" ເພື່ອເລີ່ມຕົ້ນກຳນົດໂປຣ 15 ແຖມ 2 ຫຼື 10 ແຖມ 1</p>
          </div>
        ) : (
          promotions.map((promo) => {
            // Live Simulation preview calculations
            const sim1 = calculateBonusShirts(promo.buyQuantity, promo);
            const sim2 = calculateBonusShirts(promo.buyQuantity * 2, promo);
            const sim3 = calculateBonusShirts(promo.buyQuantity * 3, promo);

            return (
              <div
                key={promo.id}
                className={`bg-white rounded-3xl p-5 border transition shadow-sm ${
                  promo.isActive
                    ? 'border-amber-200 shadow-amber-500/5'
                    : 'border-slate-200 opacity-75 bg-slate-50/50'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Left: Info */}
                  <div className="space-y-2 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-black text-base text-slate-900">{promo.name}</h3>
                      {promo.badgeText && (
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                          {promo.badgeText}
                        </span>
                      )}

                      {/* Time & Active Status Badges */}
                      {(() => {
                        const timeStatus = getPromotionTimeStatus(promo);
                        if (!promo.isActive) {
                          return (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-600">
                              ປິດໃຊ້ງານ
                            </span>
                          );
                        }
                        if (timeStatus.status === 'expired') {
                          return (
                            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200 flex items-center gap-1">
                              <AlertCircle className="w-3 h-3 text-rose-600" />
                              <span>ໝົດອາຍຸແລ້ວ</span>
                            </span>
                          );
                        }
                        if (timeStatus.status === 'upcoming') {
                          return (
                            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200 flex items-center gap-1">
                              <Clock className="w-3 h-3 text-blue-600" />
                              <span>ເລີ່ມ: {promo.startDate}</span>
                            </span>
                          );
                        }
                        return (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                            <span>ກຳລັງເປີດໃຊ້</span>
                            {promo.endDate && (
                              <span className="text-[9px] text-emerald-700 ml-0.5">
                                (ໝົດກຳນົດ: {promo.endDate})
                              </span>
                            )}
                          </span>
                        );
                      })()}

                      {promo.showOnWebsite && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 flex items-center gap-1">
                          <Globe className="w-3 h-3" />
                          <span>ສະແດງໜ້າເວັບ</span>
                        </span>
                      )}
                    </div>

                    {promo.description && (
                      <p className="text-xs text-slate-600 leading-relaxed">{promo.description}</p>
                    )}

                    {/* Formula & Rule Details */}
                    <div className="flex items-center gap-2 flex-wrap pt-1 text-xs">
                      <span className="font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-xl">
                        ເງື່ອນໄຂ: ສັ່ງຄົບ <strong className="text-amber-600">{promo.buyQuantity}</strong> ໂຕ ແຖມຟຣີ{' '}
                        <strong className="text-emerald-600">{promo.freeQuantity}</strong> ໂຕ
                      </span>
                      {promo.isStepMultiplier ? (
                        <span className="font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-xl flex items-center gap-1">
                          <Calculator className="w-3.5 h-3.5 text-blue-600" />
                          <span>ຄູນຕາມຈຳນວນຂັ້ນ (Step Multiplier)</span>
                        </span>
                      ) : (
                        <span className="font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-xl">
                          ແຖມຄັ້ງດຽວ (Fixed)
                        </span>
                      )}
                    </div>

                    {/* Step multiplier preview row */}
                    {promo.isStepMultiplier && (
                      <div className="mt-2 p-2.5 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-3 text-[11px] text-slate-600 flex-wrap">
                        <span className="font-bold text-slate-500">ຕົວຢ່າງການຄຳນວນ:</span>
                        <span className="bg-white px-2 py-0.5 rounded border border-slate-200">
                          ສັ່ງ {promo.buyQuantity} ໂຕ → ແຖມ <strong>+{sim1}</strong> ໂຕ (ລວມ {promo.buyQuantity + sim1})
                        </span>
                        <span className="bg-white px-2 py-0.5 rounded border border-slate-200">
                          ສັ່ງ {promo.buyQuantity * 2} ໂຕ → ແຖມ <strong>+{sim2}</strong> ໂຕ (ລວມ {promo.buyQuantity * 2 + sim2})
                        </span>
                        <span className="bg-white px-2 py-0.5 rounded border border-slate-200">
                          ສັ່ງ {promo.buyQuantity * 3} ໂຕ → ແຖມ <strong>+{sim3}</strong> ໂຕ (ລວມ {promo.buyQuantity * 3 + sim3})
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center gap-2 self-end lg:self-center shrink-0">
                    {/* Toggle Active Button */}
                    <button
                      onClick={() => handleToggleActive(promo)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
                        promo.isActive
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                          : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                      }`}
                      title={promo.isActive ? 'ກົດເພື່ອປິດໃຊ້ງານ' : 'ກົດເພື່ອເປີດໃຊ້ງານ'}
                    >
                      <Power className="w-3.5 h-3.5" />
                      <span>{promo.isActive ? 'ກຳລັງເປີດ' : 'ປິດຢູ່'}</span>
                    </button>

                    {/* Toggle Website Button */}
                    <button
                      onClick={() => handleToggleWebsite(promo)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
                        promo.showOnWebsite
                          ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                          : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                      }`}
                      title="ສະແດງປ້າຍເທິງໜ້າເວັບ ຫຼື ບໍ່"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span>{promo.showOnWebsite ? 'ໂຊໜ້າເວັບ' : 'ເຊື່ອງໜ້າເວັບ'}</span>
                    </button>

                    {/* Edit Button */}
                    <button
                      onClick={() => openEditModal(promo)}
                      className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:text-amber-600 hover:bg-amber-50 transition"
                      title="ແກ້ໄຂໂປຣໂມຊັ່ນ"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>

                    {/* Delete Button */}
                    <button
                      onClick={() => setDeleteConfirmId(promo.id)}
                      className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                      title="ລຶບໂປຣໂມຊັ່ນ"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="font-black text-base text-slate-900 flex items-center gap-2">
                <Gift className="w-5 h-5 text-amber-500" />
                <span>{editingPromo ? 'ແກ້ໄຂໂປຣໂມຊັ່ນ' : 'ສ້າງໂປຣໂມຊັ່ນໃໝ່ (New Promotion)'}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
              {/* Promotion Name */}
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  ຊື່ໂປຣໂມຊັ່ນ (Promotion Name): <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="ຕົວຢ່າງ: ໂປຣ 15 ແຖມ 2 (ຍິ່ງສັ່ງຫຼາຍ ຍິ່ງແຖມຫຼາຍ)"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-bold focus:border-amber-500 focus:outline-none"
                />
              </div>

              {/* Buy Qty & Free Qty */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                  <label className="font-bold text-slate-700 block mb-1">
                    ຈຳນວນສັ່ງຊື້ຂັ້ນຕ່ຳ (Buy): <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      required
                      min="1"
                      value={formData.buyQuantity}
                      onChange={(e) =>
                        setFormData({ ...formData, buyQuantity: Math.max(1, Number(e.target.value)) })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 font-black text-base text-center bg-white focus:border-amber-500 focus:outline-none"
                    />
                    <span className="font-bold text-slate-600">ໂຕ</span>
                  </div>
                  <span className="text-[10px] text-slate-400 block mt-1">ເຊັ່ນ: 15 ຫຼື 10 ໂຕ</span>
                </div>

                <div className="bg-amber-50/60 p-3 rounded-2xl border border-amber-200/80">
                  <label className="font-bold text-amber-900 block mb-1">
                    ຈຳນວນແຖມຟຣີ (Get Free): <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      required
                      min="1"
                      value={formData.freeQuantity}
                      onChange={(e) =>
                        setFormData({ ...formData, freeQuantity: Math.max(1, Number(e.target.value)) })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-amber-300 font-black text-base text-center bg-white text-amber-700 focus:border-amber-500 focus:outline-none"
                    />
                    <span className="font-bold text-slate-600">ໂຕ</span>
                  </div>
                  <span className="text-[10px] text-amber-700/70 block mt-1">ເຊັ່ນ: 2 ຫຼື 1 ໂຕ</span>
                </div>
              </div>

              {/* Step Multiplier Toggle (Auto calculate 15->2, 30->4, 45->6) */}
              <div className="p-3.5 bg-blue-50/70 rounded-2xl border border-blue-200/80">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isStepMultiplier}
                    onChange={(e) => setFormData({ ...formData, isStepMultiplier: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 mt-0.5"
                  />
                  <div>
                    <span className="font-black text-slate-800 text-xs block">
                      ເປີດໂໝດຄູນຕາມຈຳນວນຂັ້ນ (Step Multiplier)
                    </span>
                    <span className="text-[11px] text-slate-500 block mt-0.5">
                      ເມື່ອລູກຄ້າສັ່ງທະວີຄູນ ລະບົບຈະແຖມເພີ່ມໃຫ້ອັດຕະໂນມັດ (ເຊັ່ນ 15 ແຖມ 2, 30 ແຖມ 4, 45 ແຖມ 6)
                    </span>
                  </div>
                </label>

                {/* Live Preview Box */}
                {formData.isStepMultiplier && (
                  <div className="mt-3 pt-3 border-t border-blue-200/60 text-[11px] text-blue-900 space-y-1">
                    <span className="font-bold block">✨ ຕົວຢ່າງການຄຳນວນຈິງ:</span>
                    <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                      <div className="bg-white p-2 rounded-xl border border-blue-200">
                        ສັ່ງ {formData.buyQuantity} ໂຕ → ແຖມ <strong>+{formData.freeQuantity}</strong> (ລວມ {formData.buyQuantity + formData.freeQuantity})
                      </div>
                      <div className="bg-white p-2 rounded-xl border border-blue-200">
                        ສັ່ງ {formData.buyQuantity * 2} ໂຕ → ແຖມ <strong>+{formData.freeQuantity * 2}</strong> (ລວມ {formData.buyQuantity * 2 + formData.freeQuantity * 2})
                      </div>
                      <div className="bg-white p-2 rounded-xl border border-blue-200">
                        ສັ່ງ {formData.buyQuantity * 3} ໂຕ → ແຖມ <strong>+{formData.freeQuantity * 3}</strong> (ລວມ {formData.buyQuantity * 3 + formData.freeQuantity * 3})
                      </div>
                      <div className="bg-white p-2 rounded-xl border border-blue-200">
                        ສັ່ງ {formData.buyQuantity * 4} ໂຕ → ແຖມ <strong>+{formData.freeQuantity * 4}</strong> (ລວມ {formData.buyQuantity * 4 + formData.freeQuantity * 4})
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  ຄຳອະທິບາຍໂປຣໂມຊັ່ນ (Description):
                </label>
                <textarea
                  rows={2}
                  placeholder="ຕົວຢ່າງ: ສັ່ງຄົບ 15 ໂຕ ແຖມຟຣີ 2 ໂຕ! ສັ່ງ 30 ໂຕ ແຖມ 4 ໂຕ..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-amber-500 focus:outline-none"
                />
              </div>

              {/* Badge Text */}
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  ປ້າຍກຳກັບ (Badge Text):
                </label>
                <input
                  type="text"
                  placeholder="HOT PROMO 🔥, ແຖມຟຣີ, ຍອດນິຍົມ"
                  value={formData.badgeText}
                  onChange={(e) => setFormData({ ...formData, badgeText: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-amber-500 focus:outline-none"
                />
              </div>

              {/* Validity & Auto-Expiry Date Range */}
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2.5">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-amber-600" />
                  <span className="font-bold text-slate-800 text-xs">
                    ໄລຍະເວລາກິດຈະກຳ & ວັນທີໝົດອາຍຸ (Validity & Auto-Expiry):
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-600 block mb-1 text-[11px]">
                      ວັນທີເລີ່ມຕົ້ນ (Start Date):
                    </label>
                    <input
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-medium focus:border-amber-500 focus:outline-none text-xs"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-600 block mb-1 text-[11px] flex items-center justify-between">
                      <span>ວັນທີສິ້ນສຸດ (Auto-Expire Date):</span>
                      {formData.endDate && (
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, endDate: '' })}
                          className="text-[10px] text-rose-500 hover:underline font-bold"
                        >
                          ລ້າງວັນທີ (ບໍ່ໝົດອາຍຸ)
                        </button>
                      )}
                    </label>
                    <input
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-medium focus:border-amber-500 focus:outline-none text-xs"
                    />
                  </div>
                </div>

                <p className="text-[10px] text-slate-500 leading-relaxed">
                  💡 <strong>ລະບົບຍົກເລີກອັດຕະໂນມັດ:</strong> ເມື່ອກາຍເວລາທ່ຽງຄືນ (23:59:59) ຂອງວັນທີສິ້ນສຸດ ລະບົບຈະຍົກເລີກໂປຣໂມຊັ່ນ ແລະ ປິດແບນເນີໜ້າເວັບໃຫ້ເອງໂດຍອັດຕະໂນມັດ.
                </p>
              </div>

              {/* Active & Show on Website Toggles */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <label className="flex items-center gap-2 p-3 rounded-2xl border border-slate-200 bg-slate-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300"
                  />
                  <div>
                    <span className="font-bold text-slate-800 block">ເປີດໃຊ້ງານ (Active)</span>
                    <span className="text-[10px] text-slate-400 block">ໃຫ້ເລືອກໃນໜ້າສ້າງອໍເດີ</span>
                  </div>
                </label>

                <label className="flex items-center gap-2 p-3 rounded-2xl border border-slate-200 bg-slate-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.showOnWebsite}
                    onChange={(e) => setFormData({ ...formData, showOnWebsite: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
                  />
                  <div>
                    <span className="font-bold text-slate-800 block">ສະແດງເທິງໜ້າເວັບ</span>
                    <span className="text-[10px] text-slate-400 block">ໂຊປ້າຍແຈ້ງລູກຄ້າ</span>
                  </div>
                </label>
              </div>

              {/* Modal Buttons */}
              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition"
                >
                  ຍົກເລີກ
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-black shadow-md shadow-amber-500/20 transition flex items-center gap-1.5 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>ກຳລັງບັນທຶກ...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>{editingPromo ? 'ບັນທຶກການແກ້ໄຂ' : 'ສ້າງໂປຣໂມຊັ່ນ'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom Confirmation Popup Modal for deletion */}
      <ConfirmModal
        isOpen={deleteConfirmId !== null}
        isLoading={isDeleting}
        onClose={() => !isDeleting && setDeleteConfirmId(null)}
        title="ຢືນຢັນການລຶບໂປຣໂມຊັ່ນ"
        message="ທ່ານແນ່ໃຈບໍ່ວ່າຕ້ອງການລຶບໂປຣໂມຊັ່ນນີ້ອອກຈາກລະບົບ? ການກະທຳນີ້ບໍ່ສາມາດຍົກເລີກໄດ້."
        confirmText="ແມ່ນແລ້ວ, ລຶບໂປຣໂມຊັ່ນ"
        cancelText="ຍົກເລີກ"
        onConfirm={async () => {
          if (deleteConfirmId) {
            await handleDelete(deleteConfirmId);
          }
        }}
      />
    </div>
  );
}
