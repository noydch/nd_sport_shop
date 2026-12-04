import React, { useState } from 'react';
import Link from 'next/link';
import { Product } from '../types';
import { Eye, MessageCircle, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { TRANSLATIONS } from '../i18n/translations';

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

      {/* Header Bar: Code, Category Tag & Collar (Responsive & Safe from text wrap) */}
      <div className="px-3 sm:px-4 py-2.5 flex items-center justify-between gap-1.5 border-b border-slate-100 min-w-0">
        <div className="flex items-center gap-1.5 min-w-0 shrink-0">
          <span className="font-mono text-[11px] sm:text-xs font-black bg-slate-900 text-white px-2 py-0.5 rounded-md tracking-tight shrink-0 whitespace-nowrap">
            {product.code}
          </span>
          <span className={`text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap ${product.category === 'sports'
              ? 'bg-blue-100 text-brand-blue'
              : 'bg-emerald-100 text-emerald-800'
            }`}>
            {getProductCategory()}
          </span>
        </div>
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
              <MessageCircle className="w-4 h-4 fill-current shrink-0" />
            </a>
          </div>
        </div>

      </div>

    </div>
  );
};
