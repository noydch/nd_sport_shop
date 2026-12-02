'use client';

import React, { useState, useEffect } from 'react';
import { FabricItem } from '@/data/fabrics';
import { getFabrics, createFabric, updateFabric, deleteFabric } from '@/lib/services/fabrics-service';
import { PlusCircle, Edit2, Trash2, X, Layers, Loader2, RefreshCw } from 'lucide-react';
import { ConfirmModal } from '@/components/admin/ConfirmModal';

export default function AdminFabricsPage() {
  const [fabrics, setFabrics] = useState<FabricItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFabric, setEditingFabric] = useState<FabricItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    nameLao: '',
    nameThai: '',
    nameEng: '',
    weight: '155 - 160 ກຣາມ',
    image: '/images/fabric/fabric-02-mait-sali.jpg',
    descriptionLao: '',
    descriptionThai: '',
  });

  const loadData = async () => {
    setLoading(true);
    const data = await getFabrics();
    setFabrics(data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAddModal = () => {
    setEditingFabric(null);
    setFormData({
      nameLao: '',
      nameThai: '',
      nameEng: '',
      weight: '155 - 160 ກຣາມ',
      image: '/images/fabric/fabric-05-micro.jpg',
      descriptionLao: '',
      descriptionThai: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (f: FabricItem) => {
    setEditingFabric(f);
    setFormData({
      nameLao: f.nameLao,
      nameThai: f.nameThai,
      nameEng: f.nameEng,
      weight: f.weight,
      image: f.image,
      descriptionLao: f.descriptionLao,
      descriptionThai: f.descriptionThai,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingFabric) {
        await updateFabric(editingFabric.id, {
          nameLao: formData.nameLao,
          nameThai: formData.nameThai,
          nameEng: formData.nameEng,
          weight: formData.weight,
          image: formData.image,
          descriptionLao: formData.descriptionLao,
          descriptionThai: formData.descriptionThai,
        });
      } else {
        await createFabric({
          nameLao: formData.nameLao,
          nameThai: formData.nameThai,
          nameEng: formData.nameEng,
          weight: formData.weight,
          image: formData.image,
          highlights: [
            'ດູດຊຶມຄວາມຮ້ອນຈາກຮ່າງກາຍ',
            'ລະບາຍອາກາດໄດ້ດີຢ້ຽມ',
            'ແຫ້ງໄວ ແລະ ບໍ່ເໝັນອັບ',
            'ສີບໍ່ລອກ ໃຊ້ງານໄດ້ດົນ',
            'ສີສົດໃສ ບໍ່ມີຕາຍສີ'
          ],
          descriptionLao: formData.descriptionLao,
          descriptionThai: formData.descriptionThai,
          popularForLao: 'ນິຍົມໃຊ້ເຮັດ: ເສື້ອກິລາ ແລະ ເສື້ອທີມງານ',
          popularForThai: 'นิยมใช้ทำ: เสื้อกีฬา และ เสื้อทีมงาน'
        });
      }

      setIsModalOpen(false);
      await loadData();
    } catch (err) {
      console.error('Submit fabric error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setIsDeleting(true);
    try {
      await deleteFabric(id);
      await loadData();
    } catch (err) {
      console.error('Delete fabric error:', err);
    } finally {
      setIsDeleting(false);
      setDeleteConfirmId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
        <div>
          <h1 className="text-xl font-black text-slate-900">
            ຈັດການປະເພດຜ້າ (Fabric Types CRUD)
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            ເພີ່ມ, ແກ້ໄຂ ແລະ ລຶບຂໍ້ມູນເນື້ອຜ້າທີ່ໃຊ້ໃນການຜະລິດເສື້ອພິມລາຍ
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
            className="inline-flex items-center justify-center gap-1.5 bg-brand-blue hover:bg-brand-lightBlue text-white px-4 py-2.5 rounded-xl text-xs font-bold transition shadow-sm shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span>ເພີ່ມປະເພດຜ້າໃໝ່</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="w-8 h-8 border-4 border-brand-blue border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs font-bold text-slate-500">ກຳລັງໂຫຼດຂໍ້ມູນປະເພດຜ້າ...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3.5 px-4">ຮູບພາບລາຍຜ້າ</th>
                  <th className="py-3.5 px-4">ຊື່ຜ້າ (ລາວ)</th>
                  <th className="py-3.5 px-4">ຊື່ຜ້າ (ໄທ)</th>
                  <th className="py-3.5 px-4">ຊື່ສາກົນ (English)</th>
                  <th className="py-3.5 px-4">ຄວາມໜາ (GSM)</th>
                  <th className="py-3.5 px-4 text-right">ຈັດການ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {fabrics.map((f) => (
                  <tr key={f.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4">
                      <img
                        src={f.image}
                        alt={f.nameLao}
                        className="w-12 h-12 object-contain bg-slate-50 rounded-lg border border-slate-200 p-0.5"
                      />
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {f.nameLao}
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      {f.nameThai}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {f.nameEng}
                    </td>
                    <td className="py-3 px-4">
                      <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[10px] font-bold">
                        {f.weight}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(f)}
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-brand-blue hover:bg-white"
                        title="ແກ້ໄຂ"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(f.id)}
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

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="font-black text-base text-slate-900">
                {editingFabric ? 'ແກ້ໄຂຂໍ້ມູນຜ້າ (Edit Fabric)' : 'ເພີ່ມປະເພດຜ້າໃໝ່ (New Fabric)'}
              </h3>
              <button
                disabled={isSubmitting}
                onClick={() => !isSubmitting && setIsModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-800 disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">ຊື່ຜ້າ (ພາສາລາວ):</label>
                <input
                  type="text"
                  required
                  placeholder="ຕົວຢ່າງ: ຜ້າເມັດສາລີ"
                  value={formData.nameLao}
                  onChange={(e) => setFormData({ ...formData, nameLao: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-brand-blue focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">ชื่อผ้า (ภาษาไทย):</label>
                  <input
                    type="text"
                    required
                    placeholder="ตัวอย่าง: ผ้าเม็ดสาลี"
                    value={formData.nameThai}
                    onChange={(e) => setFormData({ ...formData, nameThai: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-brand-blue focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">English Name:</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Corn Grain Knit"
                    value={formData.nameEng}
                    onChange={(e) => setFormData({ ...formData, nameEng: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-brand-blue focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">ຄວາມໜາ (Weight):</label>
                <input
                  type="text"
                  value={formData.weight}
                  onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-brand-blue focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Image Path / URL:</label>
                <input
                  type="text"
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-brand-blue focus:outline-none"
                />
              </div>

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
                    <span>ບັນທຶກ (Save)</span>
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
        title="ຢືນຢັນການລຶບປະເພດຜ້າ (Confirm Delete)"
        message="ທ່ານແນ່ໃຈບໍ່ວ່າຕ້ອງການລຶບປະເພດຜ້ານີ້ອອກຈາກລະບົບ? ການກະທຳນີ້ບໍ່ສາມາດກູ້ຄືນໄດ້."
        confirmText="ແມ່ນແລ້ວ, ລຶບເລີຍ"
        cancelText="ບໍ່, ຍົກເລີກ"
      />
    </div>
  );
}
