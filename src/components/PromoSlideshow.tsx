'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
  </svg>
);

const FacebookIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

export const PromoSlideshow: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const totalSlides = 2;

  // Auto-slide every 6 seconds
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % totalSlides);
    }, 6000);
    return () => clearInterval(timer);
  }, [isPaused]);

  const handlePrev = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const handleNext = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX;

    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
    touchStartX.current = null;
  };

  return (
    <section className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-3 sm:pt-6 pb-2 sm:pb-4 min-w-0 font-sans">
      <div 
        className="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-md hover:shadow-xl border border-slate-200/90 bg-slate-900 group select-none transition-all"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Slides Track - 3:1 Banner Aspect Ratio */}
        <div className="relative w-full aspect-[2172/724] min-h-[190px] sm:min-h-[250px] overflow-hidden">
          <div 
            className="flex h-full transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${currentIndex * 100}%)` }}
          >
            {/* SLIDE 1: User's Official Graphic Banner (promotion1.png) */}
            <div 
              className="w-full h-full shrink-0 relative cursor-pointer bg-white"
              onClick={() => {
                window.open(
                  `https://wa.me/8562058872883?text=${encodeURIComponent('ສະບາຍດີ ND SPORTWEAR ຂ້ອຍສົນໃຈໂປຣໂມຊັ່ນ 10 ແຖມ 1 ທີ່ເຫັນໃນໜ້າເວັບ')}`,
                  '_blank'
                );
              }}
            >
              <img
                src="/images/promotion/promotion1.png"
                alt="ໂປຣໂມຊັ່ນ 10 ແຖມ 1 ND SPORTWEAR"
                className="w-full h-full object-cover sm:object-contain bg-white"
                loading="eager"
              />
            </div>

            {/* SLIDE 2: Interactive Rich Noto Sans Lao Banner with Dedicated Facebook & WhatsApp Buttons */}
            <div className="w-full h-full shrink-0 relative bg-gradient-to-br from-[#06142e] via-[#0b2452] to-[#143773] text-white overflow-hidden p-4 sm:p-7 md:p-10 flex flex-col justify-between">
              {/* Background ambient lighting */}
              <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />
              <div className="absolute -right-20 -top-20 w-96 h-96 rounded-full bg-blue-600/20 blur-3xl pointer-events-none" />
              <div className="absolute -left-20 -bottom-20 w-80 h-80 rounded-full bg-amber-500/15 blur-3xl pointer-events-none" />

              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-center h-full">
                
                {/* Left Side: Headlines, Details & Separate Contact Buttons */}
                <div className="lg:col-span-7 flex flex-col justify-center h-full">
                  {/* Top Badge */}
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 w-fit mb-1.5 sm:mb-2.5">
                    <span className="text-[10px] sm:text-xs font-bold text-amber-300 tracking-wider">
                      ★ ມາດຕະຖານໂຮງງານ ND SPORTWEAR ★
                    </span>
                  </div>

                  {/* Headlines in Noto Sans Lao */}
                  <h2 className="text-sm sm:text-lg md:text-xl lg:text-2xl font-black text-white leading-tight tracking-tight drop-shadow-sm">
                    ຮັບຜະລິດເສື້ອພິມລາຍເຕັມໂຕ ບໍ່ຈຳກັດສີ
                  </h2>
                  <p className="text-xs sm:text-sm md:text-base font-bold bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 bg-clip-text text-transparent mt-0.5">
                    ພິມຊື່ & ເບີຟຣີ • ອອກແບບໃຫ້ຟຣີ
                  </p>

                  {/* Subtitle / Details */}
                  <p className="hidden sm:block text-[11px] sm:text-xs text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                    ເສື້ອກິລາ, ເສື້ອທີມງານ, ເສື້ອອົງກອນ ເນື້ອຜ້າຄຸນນະພາບສູງ ລະບາຍອາກາດໄດ້ດີຢ້ຽມ
                  </p>
                  <p className="hidden md:block text-[10px] lg:text-[11px] text-slate-400 mt-0.5">
                    ✓ ຜ້າຄຸນນະພາບ 7 ຊະນິດ • ✓ ອອກແບບໄດ້ຕາມໃຈ • ✓ ຕອບແຊັດໄວ
                  </p>

                  {/* Dedicated Action Buttons (WhatsApp, Facebook) */}
                  <div className="flex items-center gap-2 sm:gap-2.5 mt-2.5 sm:mt-3 md:mt-4 flex-wrap">
                    {/* 1. WhatsApp Button */}
                    <a
                      href={`https://wa.me/8562058872883?text=${encodeURIComponent('ສະບາຍດີ ND SPORTWEAR ຂ້ອຍຕ້ອງການສັ່ງຜະລິດເສື້ອພິມລາຍ')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-bold shadow-md shadow-emerald-500/20 hover:scale-105 active:scale-95 transition-all"
                    >
                      <WhatsAppIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current shrink-0" />
                      <span>WhatsApp</span>
                    </a>

                    {/* 2. Facebook Button */}
                    <a
                      href="https://www.facebook.com/ND.sportwear13"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-[#1877F2] hover:bg-[#166fe5] text-white text-xs font-bold shadow-md shadow-blue-500/20 hover:scale-105 active:scale-95 transition-all"
                    >
                      <FacebookIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current shrink-0" />
                      <span>Facebook</span>
                    </a>
                  </div>
                </div>

                {/* Right Side: 3 Modern Glass Feature Cards (Hidden on tiny screens, beautiful on tablet & desktop) */}
                <div className="hidden lg:flex lg:col-span-5 flex-col justify-center gap-2.5">
                  {/* Card 1 */}
                  <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 flex items-center gap-3 shadow-sm hover:bg-white/15 transition">
                    <div className="w-9 h-9 rounded-xl bg-blue-600 text-white font-black text-sm flex items-center justify-center shrink-0 shadow-inner">
                      01
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-xs text-white">ຜ້າຄຸນນະພາບ 7 ຊະນິດ</h4>
                      <p className="text-[11px] text-slate-300 truncate">ເລືອກເນື້ອຜ້າໃຫ້ເໝາະສົມກັບປະເພດກິລາ</p>
                    </div>
                  </div>

                  {/* Card 2 */}
                  <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 flex items-center gap-3 shadow-sm hover:bg-white/15 transition">
                    <div className="w-9 h-9 rounded-xl bg-amber-500 text-white font-black text-sm flex items-center justify-center shrink-0 shadow-inner">
                      02
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-xs text-white">ສີສົດ ຄົມຊັດ ບໍ່ຫຼຸດລອກ</h4>
                      <p className="text-[11px] text-slate-300 truncate">ເທັກໂນໂລຢີ Digital Sublimation ແທ້ 100%</p>
                    </div>
                  </div>

                  {/* Card 3 */}
                  <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 flex items-center gap-3 shadow-sm hover:bg-white/15 transition">
                    <div className="w-9 h-9 rounded-xl bg-emerald-500 text-white font-black text-sm flex items-center justify-center shrink-0 shadow-inner">
                      03
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-xs text-white">ອອກແບບໄດ້ຕາມໃຈ</h4>
                      <p className="text-[11px] text-slate-300 truncate">ປັບແຕ່ງສີ ແລະ ລວດລາຍຕາມໃຈ ບໍ່ຈຳກັດໄອເດຍ</p>
                    </div>
                  </div>
                </div>

              </div>
            </div>

          </div>

          {/* Previous Slide Button */}
          <button
            onClick={handlePrev}
            aria-label="Previous Slide"
            className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-white/85 hover:bg-white text-slate-800 backdrop-blur-md shadow-lg border border-slate-200/60 flex items-center justify-center transition-all opacity-80 group-hover:opacity-100 hover:scale-110 active:scale-95 z-20"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          {/* Next Slide Button */}
          <button
            onClick={handleNext}
            aria-label="Next Slide"
            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-white/85 hover:bg-white text-slate-800 backdrop-blur-md shadow-lg border border-slate-200/60 flex items-center justify-center transition-all opacity-80 group-hover:opacity-100 hover:scale-110 active:scale-95 z-20"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          {/* Slide Indicator Dots / Pills */}
          <div className="absolute bottom-2 sm:bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 sm:gap-2 z-20 bg-slate-900/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20">
            {Array.from({ length: totalSlides }).map((_, index) => {
              const isActive = index === currentIndex;
              return (
                <button
                  key={index}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentIndex(index);
                  }}
                  aria-label={`Go to slide ${index + 1}`}
                  className={`h-2 sm:h-2.5 rounded-full transition-all duration-300 ${
                    isActive
                      ? 'w-6 sm:w-8 bg-brand-blue ring-2 ring-white/80'
                      : 'w-2 sm:w-2.5 bg-white/70 hover:bg-white'
                  }`}
                />
              );
            })}
          </div>

        </div>
      </div>
    </section>
  );
};
