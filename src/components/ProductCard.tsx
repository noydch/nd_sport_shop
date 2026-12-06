import React, { useState } from 'react';
import Link from 'next/link';
import { Product } from '../types';
import { Eye, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { TRANSLATIONS } from '../i18n/translations';

const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
  </svg>
);

interface ProductCardProps {
  product: Product;
  onOpenModal: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onOpenModal }) => {
  const [viewMode, setViewMode] = useState<'mockup' | 'model' | 'front' | 'back'>('mockup');
  const { language } = useLanguage();
  const t = TRANSLATIONS.catalog;

  const hasModel = Boolean(product.imageModel || (product.imageBack && product.imageBack !== product.imageMockup));
  const modelImage = product.imageModel || product.imageBack || '';

  const getImageSrc = () => {
    if (viewMode === 'model' && hasModel) return modelImage;
    if (viewMode === 'front') return product.imageFront;
    if (viewMode === 'back') return product.imageBack;
    return product.imageMockup;
  };

  const getProductName = () => {
    if (language === 'th') return product.nameThai;
    if (language === 'en') return `ND Sportswear ${product.code} Sublimation`;
    if (language === 'zh') return `ND 运动定制系列 ${product.code}`;
    return product.nameLao;
  };

  const getProductCategory = () => {
    return t.categories[product.category as 'sports' | 'team'][language];
  };

  // Format collar - only 2 categories: ຄໍທຳມະດາ / ຄໍປົກ
  const formatCollar = (collar: string) => {
    if (!collar) return language === 'th' ? 'คอธรรมดา' : 'ຄໍທຳມະດາ';
    const lower = collar.toLowerCase();
    const isPolo = lower.includes('polo') || collar.includes('ປົກ') || collar.includes('ปก');

    if (isPolo) {
      if (language === 'th') return 'คอปก';
      if (language === 'zh') return '翻领';
      if (language === 'en') return 'Polo Collar';
      return 'ຄໍປົກ';
    }

    if (language === 'th') return 'คอธรรมดา';
    if (language === 'zh') return '标准领';
    if (language === 'en') return 'Standard Collar';
    return 'ຄໍທຳມະດາ';
  };

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/90 hover:border-brand-blue/50 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full">

      {/* Header Bar: Code (Left) & Category Tag (Right) */}
      <div className="px-2.5 sm:px-3 py-2 flex items-center justify-between gap-1.5 border-b border-slate-100 min-w-0">
        <span className="font-mono text-[10px] sm:text-[11px] font-black bg-slate-900 text-white px-1.5 py-0.5 rounded-md tracking-tight shrink-0 whitespace-nowrap">
          {product.code}
        </span>
        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full truncate ${product.category === 'sports'
            ? 'bg-blue-100 text-brand-blue'
            : 'bg-emerald-100 text-emerald-800'
          }`}>
          {getProductCategory()}
        </span>
      </div>

      {/* Image Preview Container */}
      <div
        className="relative aspect-square bg-[#FAFAFA] flex items-center justify-center p-3 overflow-hidden cursor-pointer"
        onClick={() => onOpenModal(product)}
      >
        <img
          src={getImageSrc()}
          alt={product.nameThai}
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />

        {/* View Switcher Overlay (Model / Mockup / Views) */}
        {hasModel ? (
          <div
            className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-white/95 backdrop-blur-md p-1 rounded-xl shadow-md border border-slate-200 z-10 opacity-90 group-hover:opacity-100 transition whitespace-nowrap"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setViewMode('mockup')}
              className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition ${viewMode === 'mockup' ? 'bg-brand-blue text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
                }`}
            >
              ລາຍເສື້ອ
            </button>
            <button
              onClick={() => setViewMode('model')}
              className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition ${viewMode === 'model' ? 'bg-brand-blue text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
                }`}
            >
              ນາຍແບບ
            </button>
          </div>
        ) : (
          product.imageFront && product.imageBack && product.imageFront !== product.imageMockup && product.imageBack !== product.imageMockup && (
            <div
              className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-white/95 backdrop-blur-md p-1 rounded-xl shadow-md border border-slate-200 z-10 opacity-90 group-hover:opacity-100 transition whitespace-nowrap"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setViewMode('mockup')}
                className={`px-2 py-1 text-[10px] font-bold rounded-lg transition ${viewMode === 'mockup' ? 'bg-brand-blue text-white' : 'text-slate-600 hover:bg-slate-100'
                  }`}
              >
                {TRANSLATIONS.modal.mockupFull[language].split(' ')[0]}
              </button>
              <button
                onClick={() => setViewMode('front')}
                className={`px-2 py-1 text-[10px] font-bold rounded-lg transition ${viewMode === 'front' ? 'bg-brand-blue text-white' : 'text-slate-600 hover:bg-slate-100'
                  }`}
              >
                {TRANSLATIONS.modal.frontView[language]}
              </button>
              <button
                onClick={() => setViewMode('back')}
                className={`px-2 py-1 text-[10px] font-bold rounded-lg transition ${viewMode === 'back' ? 'bg-brand-blue text-white' : 'text-slate-600 hover:bg-slate-100'
                  }`}
              >
                {TRANSLATIONS.modal.backView[language]}
              </button>
            </div>
          )
        )}

        {/* Floating Quick View hint */}
        <div className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          <span className="bg-slate-900/80 text-white text-[10px] font-bold px-2 py-1 rounded-lg backdrop-blur-sm flex items-center gap-1 shadow-sm">
            <Eye className="w-3 h-3" />
            <span>{t.viewZoom[language]}</span>
          </span>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-3.5 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          <Link href={`/products/${product.id}`} className="flex items-center justify-between gap-1">
            <h3 className="font-mono font-black text-slate-900 text-xs sm:text-sm leading-tight group-hover:text-brand-blue transition truncate">
              {product.code}
            </h3>
            <span className="text-[10px] font-bold text-brand-blue shrink-0 truncate">
              {formatCollar(product.collarType)}
            </span>
          </Link>
        </div>

        {/* Compact Icon-Only Actions */}
        <div className="mt-2 pt-2 border-t border-slate-100">
          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => onOpenModal(product)}
              title={t.sizeTableBtn[language]}
              className="flex items-center justify-center py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:border-brand-blue hover:text-brand-blue transition"
            >
              <Eye className="w-4 h-4 shrink-0" />
            </button>

            <a
              href={`https://wa.me/8562058872883?text=${encodeURIComponent(`ສະບາຍດີ ND SPORTWEAR ຂ້ອຍຕ້ອງການສັ່ງຜະລິດເສື້ອລາຍ: ${product.nameLao} (ລະຫັດ: ${product.code})`)}`}
              target="_blank"
              rel="noopener noreferrer"
              title={t.orderBtn[language]}
              className="flex items-center justify-center bg-brand-blue hover:bg-brand-lightBlue text-white py-1.5 rounded-lg transition shadow-sm"
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
            </a>
          </div>
        </div>

      </div>

    </div>
  );
};
