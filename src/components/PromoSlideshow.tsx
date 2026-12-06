'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getBanners, PromoBanner } from '@/lib/services/banners-service';
import { useLanguage } from '@/i18n/LanguageContext';

export const PromoSlideshow: React.FC = () => {
  const { language } = useLanguage();
  const [banners, setBanners] = useState<PromoBanner[]>([]);
  const [enabled, setEnabled] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const totalSlides = banners.length + 1;

  useEffect(() => {
    let mounted = true;
    getBanners()
      .then(({ banners: nextBanners, settings }) => {
        if (!mounted) return;
        setBanners(nextBanners);
        setCurrentIndex(0);
        setEnabled(settings.slideshowEnabled);
      })
      .catch((error) => console.error('Could not load promotional banners:', error))
      .finally(() => {
        if (mounted) setLoaded(true);
      });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!enabled || isPaused || totalSlides < 2) return;
    const timer = window.setInterval(() => {
      setCurrentIndex((index) => (index + 1) % totalSlides);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [enabled, isPaused, totalSlides]);

  const goTo = (index: number) => {
    setCurrentIndex((index + totalSlides) % totalSlides);
  };
  const handleTouchStart = (event: React.TouchEvent) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };
  const handleTouchEnd = (event: React.TouchEvent) => {
    if (touchStartX.current === null || totalSlides < 2) return;
    const difference = touchStartX.current - event.changedTouches[0].clientX;
    if (Math.abs(difference) > 40) goTo(currentIndex + (difference > 0 ? 1 : -1));
    touchStartX.current = null;
  };

  if (!loaded || !enabled) return null;

  return (
    <section className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-3 sm:pt-6 pb-2 sm:pb-4 min-w-0 font-sans">
      <div
        className="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-md border border-slate-200/90 bg-white group select-none"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="relative w-full aspect-[2172/724] min-h-[170px] sm:min-h-0 overflow-hidden bg-white">
          <div
            className="flex h-full transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${currentIndex * 100}%)` }}
          >
            {banners.map((banner) => (
              <div key={banner.id} className="w-full h-full shrink-0 flex items-center justify-center bg-white">
                <img
                  src={banner.imageUrl}
                  alt={banner.title || 'ND Sportwear promotion'}
                  className="w-full h-full object-contain"
                  loading={currentIndex === 0 ? 'eager' : 'lazy'}
                />
              </div>
            ))}
            <div className="w-full h-full shrink-0 relative overflow-hidden bg-gradient-to-br from-[#06142e] via-[#0b2452] to-[#143773] text-white">
              <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />
              <div className="absolute -right-16 -top-24 w-72 h-72 rounded-full bg-blue-400/20 blur-3xl pointer-events-none" />
              <div className="absolute -left-12 -bottom-28 w-72 h-72 rounded-full bg-amber-400/15 blur-3xl pointer-events-none" />
              <div className="relative z-10 w-full h-full min-h-[170px] px-5 py-7 sm:px-8 sm:py-8 lg:px-12 lg:py-10 grid grid-cols-1 sm:grid-cols-12 gap-5 sm:gap-7 items-center">
                <div className="sm:col-span-7 flex flex-col justify-center">
                  <span className="w-fit rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] sm:text-xs font-extrabold tracking-wide text-amber-300">{({ lo: '★ ມາດຕະຖານໂຮງງານ ND SPORTWEAR ★', th: '★ มาตรฐานโรงงาน ND SPORTWEAR ★', en: '★ ND SPORTWEAR FACTORY STANDARD ★', zh: '★ ND SPORTWEAR 工厂标准 ★' })[language]}</span>
                  <h2 className="mt-3 text-xl sm:text-2xl lg:text-3xl font-black leading-tight">{({ lo: 'ຮັບຜະລິດເສື້ອພິມລາຍເຕັມຕົວ ບໍ່ຈຳກັດສີ', th: 'รับผลิตเสื้อพิมพ์ลายเต็มตัว ไม่จำกัดสี', en: 'Custom full-print sportswear in any color', zh: '全身印花运动服定制，颜色任您选' })[language]}</h2>
                  <p className="mt-1.5 text-sm sm:text-base font-bold text-amber-300">{({ lo: 'ເສື້ອກິລາ & ເສື້ອທີມ • ອອກແບບຟຣີ', th: 'เสื้อกีฬา & เสื้อทีม • ออกแบบให้ฟรี', en: 'Sportswear & teamwear • Free design', zh: '运动服与队服 • 免费设计' })[language]}</p>
                  <p className="mt-1.5 text-xs sm:text-sm text-blue-100 leading-relaxed">{({ lo: 'ເສື້ອກິລາ ເສື້ອທີມ ເສື້ອກິດຈະກຳ ເລືອກແບບໄດ້ຕາມໃຈ ສີຄົມຊັດທຸກສີ', th: 'เสื้อกีฬา เสื้อทีม เสื้อกิจกรรม เลือกแบบได้ตามใจ สีคมชัดทุกสี', en: 'Custom sports, team and event jerseys with vivid, lasting color.', zh: '适用于运动、团队和活动服，图案色彩鲜明持久。' })[language]}</p>
                  <p className="mt-1 text-[11px] sm:text-xs text-blue-200/80">{({ lo: '✓ ຂັ້ນຕ່ຳພຽງ 5 ໂຕ / ✓ ອອກແບບຟຣີ / ✓ ຄົບຈົບໃນບ່ອນດຽວ', th: '✓ ขั้นต่ำเพียง 7 ตัว / ✓ ออกแบบฟรี / ✓ ครบจบในที่เดียว', en: '✓ Just 7 pieces minimum / ✓ Free design / ✓ One-stop service', zh: '✓ 最低仅需 7 件 / ✓ 免费设计 / ✓ 一站式服务' })[language]}</p>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <a href="https://wa.me/8562058872883" target="_blank" rel="noopener noreferrer" onClick={(event) => event.stopPropagation()} className="inline-flex items-center justify-center rounded-xl bg-[#25D366] hover:bg-[#20ba59] px-4 py-2.5 text-sm font-extrabold text-white shadow-lg transition">WhatsApp</a>
                    <a href="https://www.facebook.com/ND.sportwear13" target="_blank" rel="noopener noreferrer" onClick={(event) => event.stopPropagation()} className="inline-flex items-center justify-center rounded-xl bg-[#1877F2] hover:bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition">Facebook</a>
                  </div>
                </div>
                <div className="sm:col-span-5 flex flex-col gap-2.5 sm:gap-3">
                  {[
                    { number: '01', color: 'bg-blue-600', title: ({ lo: 'ຂັ້ນຕ່ຳພຽງ 5 ໂຕ', th: 'ขั้นต่ำเพียง 7 ตัว', en: 'Low minimum: 7 pieces', zh: '最低订购 7 件' })[language], detail: ({ lo: 'ຄະລະໄຊສ໌ໃນທີມໄດ້', th: 'คละไซซ์ในทีมได้', en: 'Mix sizes for your team', zh: '团队尺码可混搭' })[language] },
                    { number: '02', color: 'bg-amber-500', title: ({ lo: 'ສີສົດ ຄົມຊັດ ທົນທານ', th: 'สีสวย คมชัด ทนทาน', en: 'Vivid, lasting colors', zh: '色彩鲜明，经久耐用' })[language], detail: ({ lo: 'ເທັກໂນໂລຢີ Digital Sublimation ແທ້ 100%', th: 'เทคโนโลยี Digital Sublimation แท้ 100%', en: '100% Digital Sublimation printing', zh: '100% 数码热升华印花' })[language] },
                    { number: '03', color: 'bg-emerald-500', title: ({ lo: 'ອອກແບບໄດ້ຕາມໃຈ', th: 'ออกแบบได้ตามใจ', en: 'Your design, your way', zh: '按您的想法自由设计' })[language], detail: ({ lo: 'ປັບສີ ແລະ ລວດລາຍໄດ້ບໍ່ຈຳກັດ', th: 'ปรับสีและลวดลายได้ไม่จำกัด', en: 'Customize colors and patterns freely', zh: '颜色与图案皆可自由定制' })[language] },
                  ].map((item) => (
                    <div key={item.number} className="flex items-center gap-3.5 rounded-[1.25rem] border border-white/15 bg-white/10 px-3.5 py-3 sm:px-4 sm:py-3.5 shadow-sm backdrop-blur-sm">
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.color} text-base font-black text-white shadow-md`}>{item.number}</span>
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-white">{item.title}</p>
                        <p className="text-xs leading-relaxed text-blue-100/85">{item.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          {totalSlides > 1 && (
            <>
              <button
                type="button"
                onClick={() => goTo(currentIndex - 1)}
                aria-label="Previous banner"
                className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-lg border border-slate-200/70 flex items-center justify-center opacity-80 group-hover:opacity-100 hover:scale-105 transition z-10"
              >
                <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
              <button
                type="button"
                onClick={() => goTo(currentIndex + 1)}
                aria-label="Next banner"
                className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-lg border border-slate-200/70 flex items-center justify-center opacity-80 group-hover:opacity-100 hover:scale-105 transition z-10"
              >
                <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
              <div className="absolute bottom-2 sm:bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10 bg-slate-900/55 backdrop-blur px-3 py-2 rounded-full border border-white/20">
                {Array.from({ length: totalSlides }, (_, index) => (
                  <button
                    key={index === banners.length ? 'contact-slide' : banners[index].id}
                    type="button"
                    onClick={() => goTo(index)}
                    aria-label={`Go to banner ${index + 1}`}
                    aria-current={index === currentIndex}
                    className={`h-2.5 rounded-full transition-all ${index === currentIndex ? 'w-7 bg-white' : 'w-2.5 bg-white/60 hover:bg-white'}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
      </div>
    </section>
  );
};
