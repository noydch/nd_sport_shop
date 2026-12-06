'use client';

import React, { useState, useEffect } from 'react';
import { ProductCard } from '@/components/ProductCard';
import { ProductModal } from '@/components/ProductModal';
import { CategoryFilter } from '@/components/CategoryFilter';
import { CategoryId, Product } from '@/types';
import { getProducts } from '@/lib/services/products-service';
import { normalizeCollar } from '@/lib/services/collars-service';
import { LoaderCircle, Search, Shirt } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { TRANSLATIONS } from '@/i18n/translations';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [activeCollar, setActiveCollar] = useState<'all' | 'regular' | 'polo'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const { language } = useLanguage();
  const t = TRANSLATIONS.catalog;

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await getProducts();
        setProducts(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = products.filter((p) => {
    const matchesCategory = activeCategory === 'all' || p.category === activeCategory;
    const collarNorm = normalizeCollar(p.collarType);
    const matchesCollar =
      activeCollar === 'all' ||
      (activeCollar === 'regular' && collarNorm === 'ຄໍທຳມະດາ') ||
      (activeCollar === 'polo' && collarNorm === 'ຄໍປົກ');
    const matchesSearch =
      searchQuery.trim() === '' ||
      p.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.nameLao.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.nameThai.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesCollar && matchesSearch;
  });

  return (
    <div className="py-8 sm:py-12 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-hidden min-w-0">
      {/* Category Filter Component */}
      <CategoryFilter
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
      />

      {/* Collar Filter Tabs (ຄໍທຳມະດາ / ຄໍປົກ) */}
      <div className="mt-4 flex items-center justify-center gap-2 flex-wrap">
        <span className="text-xs font-bold text-slate-400 mr-1 flex items-center gap-1">
          <Shirt className="w-3.5 h-3.5 text-brand-blue" />
          <span>{language === 'th' ? 'ประเภทคอ:' : 'ປະເພດຄໍເສື້ອ:'}</span>
        </span>
        <button
          onClick={() => setActiveCollar('all')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition border ${activeCollar === 'all'
              ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
              : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
            }`}
        >
          {language === 'th' ? 'ทุกประเภทคอ' : 'ທຸກປະເພດຄໍ'}
        </button>
        <button
          onClick={() => setActiveCollar('regular')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition border ${activeCollar === 'regular'
              ? 'bg-brand-blue text-white border-brand-blue shadow-sm'
              : 'bg-white text-slate-700 border-slate-200 hover:border-brand-blue'
            }`}
        >
          {language === 'th' ? 'คอธรรมดา' : 'ຄໍທຳມະດາ'}
        </button>
        <button
          onClick={() => setActiveCollar('polo')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition border ${activeCollar === 'polo'
              ? 'bg-brand-blue text-white border-brand-blue shadow-sm'
              : 'bg-white text-slate-700 border-slate-200 hover:border-brand-blue'
            }`}
        >
          {language === 'th' ? 'คอปก' : 'ຄໍປົກ'}
        </button>
      </div>

      {/* Search Bar */}
      <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative max-w-md w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="ຄົ້ນຫາຕາມລະຫັດ (ເຊັ່ນ N2026) ຫຼື ຊື່ລາຍເສື້ອ..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-brand-blue shadow-sm"
          />
        </div>
        <span className="text-xs font-bold text-slate-500 shrink-0" aria-live="polite">
          {loading ? (
            <span className="inline-flex items-center gap-1.5 text-brand-blue">
              <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              {({ lo: 'ກຳລັງໂຫຼດເສື້ອ...', th: 'กำลังโหลดเสื้อ...', en: 'Loading jerseys...', zh: '正在加载球衣...' })[language]}
            </span>
          ) : (
            ({ lo: `ພົບ ${filtered.length} ລາຍການ`, th: `พบ ${filtered.length} รายการ`, en: `${filtered.length} items found`, zh: `找到 ${filtered.length} 件商品` })[language]
          )}
        </span>
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-6 gap-2.5 sm:gap-3" aria-busy="true">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden animate-pulse flex flex-col"
            >
              <div className="aspect-square bg-slate-100" />
              <div className="p-4 space-y-3">
                <div className="h-4 bg-slate-100 rounded-md w-3/4" />
                <div className="h-3 bg-slate-100 rounded-md w-1/2" />
                <div className="h-8 bg-slate-100 rounded-xl mt-4" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-6 gap-2.5 sm:gap-3">
            {filtered.map((prod) => (
              <ProductCard
                key={prod.id}
                product={prod}
                onOpenModal={(p) => setSelectedProduct(p)}
              />
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-20 text-slate-400">
              <p className="text-base font-bold">ບໍ່ພົບລາຍການເສື້ອທີ່ຄົ້ນຫາ</p>
              <p className="text-xs mt-1">ລອງປ່ຽນຄຳຄົ້ນຫາ ຫຼື ເລືອກໝວດໝູ່ "ທັງໝົດ"</p>
            </div>
          )}
        </>
      )}

      {/* Modal */}
      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}
