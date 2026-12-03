'use client';

import React, { useState, useEffect } from 'react';
import { CollarType } from '@/types';
import { getCollars, addCollar, deleteCollar } from '@/lib/services/collars-service';
import { Shirt, PlusCircle, Trash2, Check } from 'lucide-react';

export default function AdminCollarsPage() {
  const [collars, setCollars] = useState<CollarType[]>([]);
  const [name, setName] = useState('');
  const [extraPrice, setExtraPrice] = useState('0');
  const [description, setDescription] = useState('');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    getCollars().then(setCollars);
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const created = await addCollar({
      name: name.trim(),
      extraPrice: Number(extraPrice) || 0,
      description: description.trim(),
      isActive: true,
    });
    setCollars((prev) => [...prev, created]);
    setName('');
    setExtraPrice('0');
    setDescription('');
    setSavedMsg('ເພີ່ມປະເພດຄໍເສື້ອສຳເລັດ!');
    setTimeout(() => setSavedMsg(null), 2500);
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
        onSubmit={handleAdd}
        className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3"
      >
        <h2 className="font-bold text-sm text-slate-800">+ ເພີ່ມປະເພດຄໍເສື້ອໃໝ່</h2>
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
            type="text"
            placeholder="ລາຍລະອຽດເພີ່ມເຕີມ"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs focus:border-brand-blue focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 bg-brand-blue hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition"
        >
          <PlusCircle className="w-4 h-4" />
          <span>ບັນທຶກປະເພດຄໍເສື້ອ</span>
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
              <span className="inline-block mt-2 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-bold">
                +{(c.extraPrice || 0).toLocaleString()} ກີບ
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(c.id)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
