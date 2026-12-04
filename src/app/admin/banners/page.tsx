'use client';

import React, { useState, useEffect } from 'react';
import { PromoBanner, getBanners, addBanner, deleteBanner } from '@/lib/services/banners-service';
import { Image as ImageIcon, PlusCircle, Trash2, Check, Loader2 } from 'lucide-react';

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<PromoBanner[]>([]);
  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    setBanners(getBanners());
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.url) {
        setImageUrl(data.url);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl.trim()) return;
    const created = addBanner({
      imageUrl: imageUrl.trim(),
      title: title.trim() || undefined,
    });
    setBanners((prev) => [created, ...prev]);
    setTitle('');
    setImageUrl('');
    setSavedMsg('ເພີ່ມຮູບໂປຣໂມຊັ່ນ Slide Show ສຳເລັດ!');
    setTimeout(() => setSavedMsg(null), 2500);
  };

  const handleDelete = (id: string) => {
    deleteBanner(id);
    setBanners((prev) => prev.filter((b) => b.id !== id));
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2.5">
          <ImageIcon className="w-6 h-6 text-brand-blue" />
          <span>ຈັດການຮູບໂປຣໂມຊັ່ນ Slide Show (Banners)</span>
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          ອັບໂຫຼດຮູບໂປຣໂມຊັ່ນເພື່ອສະແດງໃນ Slide Show ໜ້າຫຼັກຂອງເວັບໄຊ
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
        <h2 className="font-bold text-sm text-slate-800">+ ເພີ່ມຮູບ Slide Show ໃໝ່</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="ຊື່ໂປຣໂມຊັ່ນ (ບໍ່ໃສ່ກໍໄດ້)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs focus:border-brand-blue focus:outline-none"
          />
          <div className="flex items-center gap-2">
            <input
              type="text"
              required
              placeholder="URL ຮູບພາບ ຫຼື ກົດອັບໂຫຼດ..."
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs focus:border-brand-blue focus:outline-none"
            />
            <label className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer shrink-0 transition">
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'ອັບໂຫຼດ'}
              <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
            </label>
          </div>
        </div>
        {imageUrl && (
          <img
            src={imageUrl}
            alt="Preview"
            className="w-full max-h-48 object-cover rounded-xl border border-slate-200"
          />
        )}
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 bg-brand-blue hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition"
        >
          <PlusCircle className="w-4 h-4" />
          <span>ເພີ່ມຮູບ Slide Show</span>
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {banners.map((b) => (
          <div
            key={b.id}
            className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs"
          >
            <img src={b.imageUrl} alt={b.title || 'Banner'} className="w-full h-40 object-cover" />
            <div className="p-3 flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-800 truncate">
                {b.title || 'ຮູບໂປຣໂມຊັ່ນ'}
              </span>
              <button
                type="button"
                onClick={() => handleDelete(b.id)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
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
