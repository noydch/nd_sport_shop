'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Store } from '@/types';
import { getStores } from '@/lib/services/stores-service';
import { Loader2, Store as StoreIcon, MessageCircle, ArrowRight } from 'lucide-react';

export default function ShopStorefrontPage() {
  const params = useParams();
  const slug = typeof params?.slug === 'string' ? params.slug : '';
  const [store, setStore] = useState<Store | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const stores = await getStores();
      const found = stores.find((s) => s.slug === slug) || null;
      setStore(found);
      if (found && typeof window !== 'undefined') {
        localStorage.setItem('nd_active_shop_id', found.id);
        localStorage.setItem('nd_active_shop_slug', found.slug);
        localStorage.setItem('nd_active_shop_logo', found.logoUrl || '/images/nd-logo.png');
        localStorage.setItem('nd_active_shop_name', found.name);
      }
      setLoading(false);
    };
    if (slug) load();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-brand-blue" />
      </div>
    );
  }

  if (!store) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <StoreIcon className="w-12 h-12 text-slate-300 mb-3" />
        <h1 className="text-xl font-black text-slate-800">ບໍ່ພົບຮ້ານຄ້ານີ້ ({slug})</h1>
        <p className="text-xs text-slate-500 mt-1 mb-4">ກະລຸນາກວດສອບລິ້ງຮ້ານຄ້າອີກຄັ້ງ</p>
        <Link
          href="/"
          className="px-4 py-2 rounded-xl bg-brand-blue text-white text-xs font-bold"
        >
          ກັບໄປໜ້າຫຼັກ ND SPORTWEAR
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-8">
      {/* Shop Header */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-center gap-6">
        <img
          src={store.logoUrl || '/images/nd-logo.png'}
          alt={store.name}
          className="w-24 h-24 rounded-2xl object-cover border border-slate-200 shadow-xs"
        />
        <div className="flex-1 text-center sm:text-left space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">{store.name}</h1>
          <p className="text-xs text-slate-500 font-mono">
            Store URL: /shop/{store.slug}
          </p>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 pt-2">
            {store.whatsapp && (
              <a
                href={`https://wa.me/${store.whatsapp.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>ສັ່ງຜະລິດຜ່ານ WhatsApp</span>
              </a>
            )}
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-blue hover:bg-blue-700 text-white text-xs font-bold transition"
            >
              <span>ເຂົ້າສູ່ລະບົບ / ສະໝັກສະມາຊິກຮ້ານນີ້</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Powered by ND SPORTWEAR */}
      <div className="text-center text-[11px] text-slate-400 pt-6">
        Powered by <span className="font-bold text-slate-600">ND SPORTWEAR</span> SaaS Platform
      </div>
    </div>
  );
}
