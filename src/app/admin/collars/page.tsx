'use client';

import React, { useState, useEffect } from 'react';
import { CollarType } from '@/types';
import { getCollars, addCollar, updateCollar, deleteCollar } from '@/lib/services/collars-service';
import { Shirt, PlusCircle, Trash2, Check, Edit2, X } from 'lucide-react';

export default function AdminCollarsPage() {
  const [collars, setCollars] = useState<CollarType[]>([]);
  const [name, setName] = useState('');
  const [extraPrice, setExtraPrice] = useState('0');
  const [costPrice, setCostPrice] = useState('0');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    getCollars().then(setCollars);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingId) {
      const updated = await updateCollar(editingId, {
        name: name.trim(),
        extraPrice: Number(extraPrice) || 0,
        costPrice: Number(costPrice) || 0,
      });
      if (updated) {
        setCollars((prev) => prev.map((c) => (c.id === editingId ? updated : c)));
      }
      setEditingId(null);
      setSavedMsg('ອັບເດດປະເພດຄໍເສື້ອສຳເລັດ!');
    } else {
      const created = await addCollar({
        name: name.trim(),
        extraPrice: Number(extraPrice) || 0,
        costPrice: Number(costPrice) || 0,
        isActive: true,
      });
      setCollars((prev) => [...prev, created]);
      setSavedMsg('ເພີ່ມປະເພດຄໍເສື້ອສຳເລັດ!');
    }

    setName('');
    setExtraPrice('0');
    setCostPrice('0');
    setTimeout(() => setSavedMsg(null), 2500);
  };

  const handleEdit = (collar: CollarType) => {
    setEditingId(collar.id);
    setName(collar.name);
    setExtraPrice(String(collar.extraPrice || 0));
    setCostPrice(String(collar.costPrice || 0));
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setName('');
    setExtraPrice('0');
    setCostPrice('0');
  };

  const handleDelete = async (id: string) => {
    await deleteCollar(id);
    setCollars((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2.5">
          <Shirt className="w-6 h-6 text-brand-blue" />
          <span>ຈັດການປະເພດຄໍເສື້ອ (Collar Types)</span>
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          ເພີ່ມ ຫຼື ແກ້ໄຂປະເພດຄໍເສື້ອ ເພື່ອໃຊ້ເລືອກໃນໜ້າສ້າງອໍເດີ
        </p>
      </div>

      {savedMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{savedMsg}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-sm text-slate-800">
            {editingId ? '✏️ ແກ້ໄຂປະເພດຄໍເສື້ອ' : '+ ເພີ່ມປະເພດຄໍເສື້ອໃໝ່'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-800"
            >
              <X className="w-3.5 h-3.5" />
              <span>ຍົກເລີກ</span>
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            placeholder="ຊື່ຄໍເສື້ອ (ເຊັ່ນ: ຄໍຈີນ, ຄໍປົກ)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs focus:border-brand-blue focus:outline-none"
          />
          <input
            type="number"
            placeholder="ລາຄາບວກເພີ່ມ (ກີບ)"
            value={extraPrice}
            onChange={(e) => setExtraPrice(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs focus:border-brand-blue focus:outline-none"
          />
          <input
            type="number"
            placeholder="ລາຄາຕົ້ນທຶນ (ກີບ)"
            value={costPrice}
            onChange={(e) => setCostPrice(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs focus:border-brand-blue focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 bg-brand-blue hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition"
        >
          {editingId ? <Check className="w-4 h-4" /> : <PlusCircle className="w-4 h-4" />}
          <span>{editingId ? 'ບັນທຶກການແກ້ໄຂ' : 'ບັນທຶກປະເພດຄໍເສື້ອ'}</span>
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {collars.map((c) => (
          <div
            key={c.id}
            className="bg-white rounded-2xl border border-slate-200 p-4 flex items-start justify-between gap-3"
          >
            <div>
              <div className="font-bold text-sm text-slate-900">{c.name}</div>
              {c.description && <p className="text-xs text-slate-500 mt-0.5">{c.description}</p>}
              <div className="flex items-center gap-2 mt-2">
                <span className="inline-block px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-bold">
                  ຂາຍ +{(c.extraPrice || 0).toLocaleString('en-US')} ກີບ
                </span>
                <span className="inline-block px-2 py-0.5 rounded-md bg-rose-50 text-rose-600 text-[11px] font-bold">
                  ຕົ້ນທຶນ {(c.costPrice || 0).toLocaleString('en-US')} ກີບ
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleEdit(c)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-brand-blue hover:bg-blue-50 transition"
                title="ແກ້ໄຂ"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(c.id)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                title="ລຶບ"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
