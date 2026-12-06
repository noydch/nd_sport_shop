'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { PromoSlideshow } from '@/components/PromoSlideshow';
import { ProductCard } from '@/components/ProductCard';
import { ProductModal } from '@/components/ProductModal';
import { Product } from '@/types';
import { getProducts } from '@/lib/services/products-service';
import { getFabrics } from '@/lib/services/fabrics-service';
import { FabricItem } from '@/data/fabrics';
import { useLanguage } from '@/i18n/LanguageContext';
import { TRANSLATIONS } from '@/i18n/translations';
import { ArrowRight, Layers, Sparkles, Eye, ShieldCheck, Search, LoaderCircle } from 'lucide-react';

const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
  </svg>
);

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [fabrics, setFabrics] = useState<FabricItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchCode, setSearchCode] = useState('');
  const { language } = useLanguage();
  const t = TRANSLATIONS;

  useEffect(() => {
    const loadData = async () => {
      try {
        const [prodList, fabList] = await Promise.all([getProducts(), getFabrics()]);
        setProducts(prodList);
        setFabrics(fabList);
      } catch (error) {
        console.error('Could not load homepage products and fabrics:', error);
      } finally {
        setProductsLoading(false);
      }
    };
    loadData();
  }, []);

  return (
    <div className="flex flex-col">
      {/* 1. Promotion Slideshow Carousel */}
      <PromoSlideshow />

      {/* 2. Featured Products Section */}
      <section id="featured-products" className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4 pb-4 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-blue mb-1">
              <Sparkles className="w-4 h-4" />
              <span>{t.catalog.badge[language]}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {t.catalog.title[language]}
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="ຄົ້ນຫາດ້ວຍລະຫັດ (ເຊັ່ນ: N26)..."
                value={searchCode}
                onChange={(e) => setSearchCode(e.target.value)}
                className="pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:border-brand-blue focus:outline-none w-full sm:w-56 bg-white"
              />
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 text-sm font-bold text-brand-blue hover:text-brand-darkBlue transition group whitespace-nowrap"
            >
              <span>{t.hero.viewAllProducts[language]}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Product Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-6 gap-2.5 sm:gap-3" aria-busy={productsLoading}>
          {productsLoading ? (
            Array.from({ length: 12 }, (_, index) => (
              <div key={index} className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm animate-pulse">
                <div className="flex items-center justify-between border-b border-slate-100 px-2.5 py-2">
                  <div className="h-4 w-12 rounded-md bg-slate-200" />
                  <div className="h-4 w-16 rounded-full bg-slate-100" />
                </div>
                <div className="aspect-square bg-slate-100" />
                <div className="space-y-2 p-3">
                  <div className="h-3 w-3/4 rounded bg-slate-100" />
                  <div className="h-3 w-1/2 rounded bg-slate-100" />
                  <div className="mt-3 h-8 rounded-xl bg-slate-100" />
                </div>
              </div>
            ))
          ) : (searchCode.trim()
            ? products.filter((p) =>
                p.code.toLowerCase().includes(searchCode.trim().toLowerCase()) ||
                p.nameLao?.toLowerCase().includes(searchCode.trim().toLowerCase())
              )
            : products.slice(0, 12)
          ).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onOpenModal={(prod) => setSelectedProduct(prod)}
            />
          ))}
        </div>

        {/* View All CTA Button */}
        <div className="mt-10 text-center">
          <Link
            href="/products"
            className="inline-flex items-center gap-2.5 bg-brand-blue hover:bg-brand-lightBlue text-white px-8 py-3.5 rounded-2xl font-bold text-sm shadow-md shadow-brand-blue/20 transition-all"
          >
            <span>{t.hero.viewAllProducts[language]}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* 3. Fabric Preview Section */}
      <section className="py-16 bg-white border-y border-slate-200 w-full overflow-hidden">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-blue mb-1">
                <Layers className="w-4 h-4" />
                <span>{t.fabric.badge[language]}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {t.fabric.title[language]}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {t.fabric.subtitle[language]}
              </p>
            </div>

            <Link
              href="/fabrics"
              className="inline-flex items-center gap-2 text-sm font-bold text-brand-blue hover:text-brand-darkBlue transition group shrink-0"
            >
              <span>ເບິ່ງເນື້ອຜ້າທັງໝົດ 7 ຊະນິດ</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {fabrics.slice(0, 4).map((f) => (
              <Link
                key={f.id}
                href="/fabrics"
                className="group bg-slate-50 hover:bg-white rounded-2xl p-4 border border-slate-200 hover:border-brand-blue/50 hover:shadow-lg transition-all text-center flex flex-col items-center"
              >
                <div className="w-full aspect-square bg-white rounded-xl overflow-hidden p-2 border border-slate-200 group-hover:scale-105 transition-transform">
                  <img src={f.image} alt={f.nameLao} className="w-full h-full object-contain" />
                </div>
                <h3 className="font-black text-sm text-slate-900 mt-3 group-hover:text-brand-blue transition">
                  {language === 'th' ? f.nameThai : f.nameLao}
                </h3>
                <span className="text-[11px] text-slate-400 mt-0.5">{f.weight}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Custom Sublimation Callout Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
        <div className="p-8 sm:p-12 rounded-3xl bg-brand-darkBlue text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl relative overflow-hidden">
          <div className="relative z-10 max-w-2xl">
            <span className="text-xs font-bold tracking-widest text-blue-300 uppercase">
              CUSTOM SPORTSWEAR & TEAMWEAR
            </span>
            <h3 className="text-2xl sm:text-3xl font-black mt-2 leading-tight">
              {t.catalog.customBannerTitle[language]}
            </h3>
            <p className="text-slate-300 text-sm mt-3 leading-relaxed">
              {t.catalog.customBannerSub[language]}
            </p>
          </div>

          <a
            href="https://wa.me/8562058872883"
            target="_blank"
            rel="noopener noreferrer"
            className="relative z-10 bg-brand-lightBlue hover:bg-blue-600 text-white px-7 py-3.5 rounded-xl font-bold text-sm shadow-md transition shrink-0 flex items-center gap-2"
          >
            <WhatsAppIcon className="w-5 h-5 fill-current" />
            <span>{t.catalog.customBannerBtn[language]}</span>
          </a>
        </div>
      </section>

      {/* Product Detail Modal */}
      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />

      {/* Floating Fast WhatsApp Order Icon */}
      <a
        href="https://wa.me/8562058872883"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-40 bg-[#25D366] hover:bg-[#20ba59] text-white w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-transform hover:scale-110 active:scale-95 shadow-emerald-500/30"
        aria-label="Contact WhatsApp 020 5887 2883"
      >
        <WhatsAppIcon className="w-7 h-7 fill-current" />
      </a>
    </div>
  );
}
