'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Eye, Sparkles, MessageCircle, ArrowRight, Shirt } from 'lucide-react';
import { MODEL_LOOKS } from '../data/looks';
import { getLooks } from '../lib/services/looks-service';
import { ModelLook, Product } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { TRANSLATIONS } from '../i18n/translations';

interface HeroLookbookProps {
  onSelectProduct: (product: Product) => void;
  onScrollToCatalog: () => void;
}

export const HeroLookbook: React.FC<HeroLookbookProps> = ({ onSelectProduct, onScrollToCatalog }) => {
  const [looks, setLooks] = useState<ModelLook[]>(MODEL_LOOKS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const { language } = useLanguage();
  const t = TRANSLATIONS.hero;

  useEffect(() => {
    const fetchLooks = async () => {
      try {
        const data = await getLooks();
        if (data && data.length > 0) {
          setLooks(data);
        }
      } catch (e) {
        console.error(e);
      }
    };
    fetchLooks();
  }, []);

  const safeIndex = Math.min(currentIndex, Math.max(0, looks.length - 1));
  const currentLook = looks[safeIndex] || MODEL_LOOKS[0];

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % looks.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + looks.length) % looks.length);
  };

  // Format collar type cleanly (ຄໍທຳມະດາ: ຄໍມົນ, ຄໍວີ ຫຼື ຄໍປົກ)
  const formatCollar = (collar: string) => {
    if (!collar) return 'ຄໍທຳມະດາ';
    const lower = collar.toLowerCase();
    const isPolo = lower.includes('polo') || collar.includes('ປົກ');
    const isRound = lower.includes('round') || collar.includes('ກົມ') || collar.includes('ມົນ');
    const isV = lower.includes('v') || collar.includes('ວີ');

    if (isPolo) {
      if (language === 'th') return 'คอปก (Polo)';
      if (language === 'zh') return '翻领 (Polo)';
      if (language === 'en') return 'Polo Collar';
      return 'ຄໍປົກ (Polo)';
    }
    if (isRound) {
      if (language === 'th') return 'คอธรรมดา (คอมน)';
      if (language === 'zh') return '标准领 (圆领)';
      if (language === 'en') return 'Standard (Round Neck)';
      return 'ຄໍທຳມະດາ (ຄໍມົນ)';
    }
    if (isV) {
      if (language === 'th') return 'คอธรรมดา (คอวี)';
      if (language === 'zh') return '标准领 (V领)';
      if (language === 'en') return 'Standard (V-Neck)';
      return 'ຄໍທຳມະດາ (ຄໍວີ)';
    }
    return collar;
  };

  return (
    <section id="hero" className="relative bg-gradient-to-b from-white via-slate-50 to-blue-50/30 overflow-hidden border-b border-slate-200">
      
      {/* Background Subtle Athletic Grid Lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0b3b9508_1px,transparent_1px),linear-gradient(to_bottom,#0b3b9508_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

      {/* Decorative Brand Accent Watermark */}
      <div className="absolute -top-10 -right-10 text-[18vw] font-black text-slate-100/70 select-none pointer-events-none leading-none z-0 tracking-tighter">
        ND SPORT
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-10 sm:pb-14 min-w-0">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-iceBlue text-brand-blue text-xs font-bold uppercase tracking-wider mb-2 border border-blue-200">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.badge[language]}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">
              TRY THE LOOK. <span className="text-brand-blue">ND SPORTWEAR</span>
            </h1>
            <p className="mt-1 text-slate-600 text-sm sm:text-base font-medium">
              {t.subtitle[language]}
            </p>
          </div>

          {/* Slider Navigation Arrows & Look Counter */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold tracking-widest text-slate-500 uppercase">
              {currentIndex + 1} / {looks.length}
            </span>
            <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
              <button
                onClick={handlePrev}
                className="p-2 rounded-lg text-slate-700 hover:text-brand-blue hover:bg-slate-100 transition"
                aria-label="Previous Look"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="h-4 w-[1px] bg-slate-200" />
              <button
                onClick={handleNext}
                className="p-2 rounded-lg text-slate-700 hover:text-brand-blue hover:bg-slate-100 transition"
                aria-label="Next Look"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Main Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center min-h-[460px] lg:min-h-[580px]">
          
          {/* Left Stage: Swipeable Clean Model Photo (No hotspots) */}
          <div className="lg:col-span-8 relative flex flex-col items-center justify-center">
            
            {/* Gesture / Drag Container */}
            <motion.div
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={(_, info) => {
                if (info.offset.x < -60) handleNext();
                if (info.offset.x > 60) handlePrev();
              }}
              className="relative w-full max-w-[480px] h-[380px] sm:h-[480px] md:h-[540px] lg:h-[580px] flex items-center justify-center cursor-grab active:cursor-grabbing select-none"
            >
              {/* Studio Stage Shadow / Ground Ring */}
              <div className="absolute bottom-4 w-72 h-8 bg-slate-400/20 rounded-full blur-md" />
              
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentLook.id}
                  initial={{ opacity: 0, scale: 0.95, y: 15 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -15 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className="relative w-full h-full flex items-center justify-center"
                >
                  {/* Model Image with transparent cutout */}
                  <img
                    src={currentLook.modelImage}
                    alt={currentLook.code}
                    className="h-full w-auto object-contain drop-shadow-2xl pointer-events-none select-none"
                  />
                </motion.div>
              </AnimatePresence>

              {/* Swipe Drag Hint on Mobile */}
              <div className="absolute bottom-2 text-xs font-semibold text-slate-500 bg-white/80 backdrop-blur-sm px-3 py-1 rounded-full border border-slate-200 shadow-sm flex items-center gap-1.5 sm:hidden">
                <span>{t.swipeHint[language]}</span>
              </div>
            </motion.div>
          </div>

          {/* Right Stage: In This Look Information Card */}
          <div className="lg:col-span-4">
            <motion.div
              key={currentLook.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-2xl p-6 sm:p-7 shadow-lg border border-slate-200/90 relative"
            >
              {/* Badge & Look Code */}
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold tracking-widest text-brand-blue uppercase bg-brand-iceBlue px-3 py-1 rounded-full border border-blue-200">
                  {currentLook.code}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  {currentLook.badge || 'POPULAR'}
                </span>
              </div>

              {/* Shirt Code Display (Prominent) */}
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                ລະຫັດ: {currentLook.product?.code || 'N/A'}
              </h2>

              {/* Collar Type Badge */}
              <div className="mt-3 inline-flex items-center gap-1.5 bg-blue-50 text-brand-blue border border-blue-200 px-3 py-1.5 rounded-xl text-xs font-bold">
                <Shirt className="w-4 h-4 text-brand-blue shrink-0" />
                <span>ປະເພດຄໍ: {formatCollar(currentLook.product?.collarType)}</span>
              </div>

              <p className="text-[11px] text-slate-500 mt-2.5 pb-4 border-b border-slate-100 leading-relaxed">
                * ລາຄາຂຶ້ນກັບປະເພດຄໍເສື້ອ: ຄໍທຳມະດາ (ຄໍມົນ / ຄໍວີ) ຫຼື ຄໍປົກ
              </p>

              {/* Featured Shirt Preview */}
              <div className="py-4">
                <div 
                  className="flex items-center gap-3.5 p-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-brand-blue/60 transition group cursor-pointer"
                  onClick={() => onSelectProduct(currentLook.product)}
                >
                  <img
                    src={currentLook.product?.imageMockup || currentLook.product?.imageFront}
                    alt={currentLook.product?.code}
                    className="w-16 h-16 object-contain rounded-lg bg-white p-1 border border-slate-200 group-hover:scale-105 transition"
                  />
                  <div className="flex-1 min-w-0">
                    <span className="text-[11px] font-mono font-bold text-brand-blue bg-blue-100/70 px-1.5 py-0.5 rounded">
                      {currentLook.product?.code}
                    </span>
                    <h3 className="text-xs font-bold text-slate-700 truncate mt-1">
                      {formatCollar(currentLook.product?.collarType)}
                    </h3>
                    <p className="text-sm font-black text-slate-900 mt-0.5">
                      {currentLook.product?.priceLabel}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2.5 pt-2">
                <button
                  onClick={() => onSelectProduct(currentLook.product)}
                  className="w-full flex items-center justify-center gap-2 bg-brand-blue hover:bg-brand-lightBlue text-white py-3.5 px-4 rounded-xl font-bold text-sm shadow-md shadow-brand-blue/20 transition-all"
                >
                  <Eye className="w-4 h-4" />
                  <span>{t.viewDetails[language]}</span>
                </button>

                <a
                  href={`https://wa.me/8562058872883?text=${encodeURIComponent(`ສະບາຍດີ ND SPORTWEAR ຂ້ອຍສົນໃຈສັ່ງຜະລິດເສື້ອ ລະຫັດ: ${currentLook.product?.code} (${formatCollar(currentLook.product?.collarType)})`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white py-3 px-4 rounded-xl font-bold text-sm transition"
                >
                  <MessageCircle className="w-4 h-4 fill-current" />
                  <span>{t.orderThisLook[language]}</span>
                </a>
              </div>

              {/* Quick specs pill */}
              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>ປະເພດຄໍ: {formatCollar(currentLook.product?.collarType)}</span>
                <span>{t.sizeRange[language]}</span>
              </div>
            </motion.div>
          </div>

        </div>

        {/* Look Thumbnails Bar */}
        <div className="mt-8 pt-6 border-t border-slate-200/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              {t.chooseLook[language]}
            </span>
            <button
              onClick={onScrollToCatalog}
              className="text-xs font-bold text-brand-blue hover:underline flex items-center gap-1"
            >
              <span>{t.viewAllProducts[language]}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {looks.map((look, idx) => {
              const isSelected = idx === safeIndex;
              return (
                <button
                  key={look.id}
                  onClick={() => setCurrentIndex(idx)}
                  className={`flex items-center gap-3 p-2.5 rounded-xl text-left transition-all ${
                    isSelected
                      ? 'bg-brand-blue text-white shadow-md ring-2 ring-brand-blue ring-offset-2'
                      : 'bg-white hover:bg-slate-100 text-slate-800 border border-slate-200'
                  }`}
                >
                  <div className="w-12 h-14 bg-slate-100 rounded-lg overflow-hidden shrink-0 flex items-center justify-center">
                    <img
                      src={look.modelImage}
                      alt={look.code}
                      className="h-full w-auto object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <span className={`text-[10px] font-black uppercase tracking-wider block ${isSelected ? 'text-blue-200' : 'text-brand-blue'}`}>
                      {look.code}
                    </span>
                    <p className="text-xs font-bold truncate leading-tight mt-0.5">
                      ລະຫັດ: {look.product?.code || 'N/A'}
                    </p>
                    <span className={`text-[10px] block mt-0.5 ${isSelected ? 'text-slate-200' : 'text-slate-400'}`}>
                      {formatCollar(look.product?.collarType)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
};
