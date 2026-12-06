import React, { useEffect, useState } from 'react';
import { FABRICS, FABRIC_PRICE_INFO, FabricItem } from '../data/fabrics';
import { getFabrics } from '@/lib/services/fabrics-service';
import { Sparkles, CheckCircle2, MessageCircle, Eye, X, Layers, Tag } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { TRANSLATIONS } from '../i18n/translations';

export const FabricSection: React.FC = () => {
  const [fabrics, setFabrics] = useState<FabricItem[]>([]);
  const [isLoadingFabrics, setIsLoadingFabrics] = useState(true);
  const [selectedFabric, setSelectedFabric] = useState<FabricItem | null>(null);
  const { language } = useLanguage();
  const t = TRANSLATIONS.fabric;

  useEffect(() => {
    let mounted = true;
    getFabrics()
      .then((items) => {
        if (mounted) setFabrics(items.length ? items : FABRICS);
      })
      .catch((error) => {
        console.error('Could not load fabrics:', error);
        if (mounted) setFabrics(FABRICS);
      })
      .finally(() => {
        if (mounted) setIsLoadingFabrics(false);
      });

    return () => { mounted = false; };
  }, []);

  return (
    <section id="fabric" className="py-12 sm:py-20 bg-white border-t border-slate-200 scroll-mt-20 w-full overflow-hidden">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-w-0">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-iceBlue text-brand-blue text-xs font-bold uppercase tracking-wider mb-3 border border-blue-200">
              <Layers className="w-4 h-4" />
              <span>{t.badge[language]}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              {t.title[language]}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 font-medium">
              {t.subtitle[language]}
            </p>
          </div>

          {/* Quick Price Reference Badge */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs shrink-0 max-w-sm">
            <span className="font-bold text-slate-800 flex items-center gap-1.5 mb-1.5 text-brand-blue">
              <Tag className="w-3.5 h-3.5" />
              <span>{t.priceStandard[language]}</span>
            </span>
            <div className="space-y-1 text-slate-600 text-[11px]">
              <div className="flex justify-between">
                <span>{t.roundNeck[language]}</span>
                <span className="font-bold text-slate-900">{FABRIC_PRICE_INFO.roundNeck}</span>
              </div>
              <div className="flex justify-between">
                <span>{t.collar[language]}</span>
                <span className="font-bold text-slate-900">{FABRIC_PRICE_INFO.collar}</span>
              </div>
              <div className="flex justify-between">
                <span>{t.collarLongSleeve[language]}</span>
                <span className="font-bold text-slate-900">{FABRIC_PRICE_INFO.collarLongSleeve}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Fabric Cards Grid (7 Fabrics) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" aria-busy={isLoadingFabrics}>
          {isLoadingFabrics ? Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="overflow-hidden rounded-2xl border border-slate-200 bg-white animate-pulse">
              <div className="aspect-square bg-slate-100" />
              <div className="space-y-3 p-5">
                <div className="h-5 w-2/3 rounded bg-slate-100" />
                <div className="h-3 w-1/2 rounded bg-slate-100" />
                <div className="h-3 w-full rounded bg-slate-100" />
                <div className="h-9 w-full rounded-xl bg-slate-100" />
              </div>
            </div>
          )) : fabrics.map((fabric) => {
            const fabricName = language === 'th' ? fabric.nameThai : language === 'en' ? fabric.nameEng : fabric.nameLao;
            const fabricDesc = language === 'th' ? fabric.descriptionThai : fabric.descriptionLao;
            const popularFor = language === 'th' ? fabric.popularForThai : fabric.popularForLao;

            return (
              <div
                key={fabric.id}
                className="group bg-white rounded-2xl border border-slate-200/90 hover:border-brand-blue/60 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden"
              >
                {/* Card Image Thumbnail */}
                <div
                  className="relative aspect-square bg-slate-100 cursor-pointer overflow-hidden flex items-center justify-center p-2"
                  onClick={() => setSelectedFabric(fabric)}
                >
                  <img
                    src={fabric.image}
                    alt={fabric.nameThai}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />

                  {/* Hover overlay hint */}
                  <div className="absolute inset-0 bg-slate-900/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="bg-white/95 text-brand-blue text-xs font-bold px-3 py-1.5 rounded-xl shadow-lg flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5" />
                      <span>{t.viewFull[language]}</span>
                    </span>
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-black text-lg text-slate-900 group-hover:text-brand-blue transition">
                        {fabricName}
                      </h3>
                      <span className="text-[11px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                        {fabric.weight}
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-brand-blue mt-0.5">
                      {fabric.nameLao} <span className="text-slate-400 font-normal">({fabric.nameEng})</span>
                    </p>

                    <p className="text-xs text-slate-600 mt-2.5 leading-relaxed line-clamp-2">
                      {fabricDesc}
                    </p>

                    {/* Highlights Bullet List */}
                    <div className="mt-3.5 space-y-1.5">
                      {fabric.highlights.slice(0, 3).map((item, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-xs text-slate-700">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span className="line-clamp-1">{item}</span>
                        </div>
                      ))}
                    </div>

                    {/* Usage tag */}
                    <div className="mt-4 pt-3 border-t border-slate-100">
                      <span className="text-[11px] text-slate-500 block">
                        {popularFor}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-5 grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setSelectedFabric(fabric)}
                      className="py-2.5 px-3 rounded-xl border border-slate-200 text-slate-700 hover:border-brand-blue hover:text-brand-blue text-xs font-bold transition flex items-center justify-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{t.viewFull[language]}</span>
                    </button>

                    <a
                      href={`https://wa.me/8562058872883?text=${encodeURIComponent(`ສະບາຍດີ ND SPORTWEAR ຂ້ອຍຕ້ອງການສອບຖາມ/ສັ່ງຜະລິດເສື້ອດ້ວຍ: ${fabric.nameLao} (${fabric.nameThai})`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-1 bg-brand-blue hover:bg-brand-lightBlue text-white py-2.5 px-3 rounded-xl text-xs font-bold transition shadow-sm"
                    >
                      <MessageCircle className="w-3.5 h-3.5 fill-current" />
                      <span>{t.selectFabric[language]}</span>
                    </a>
                  </div>
                </div>

              </div>
            );
          })}
        </div>

        {/* Bottom Banner */}
        <div className="mt-12 p-6 rounded-3xl bg-slate-50 border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-brand-blue shadow-sm shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-black text-slate-900 text-base">
                {t.notSureTitle[language]}
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                {t.notSureSub[language]}
              </p>
            </div>
          </div>

          <a
            href="https://wa.me/8562058872883?text=%E0%BA%AA%E0%BA%B0%E0%BA%9A%E0%BA%B2%E0%BA%A2%E0%BA%94%E0%BA%B5%20%E0%BA%82%E0%BA%AD%E0%BB%89%E0%BA%8D%E0%BA%95%E0%BB%89%E0%BA%AD%E0%BA%87%E0%BA%81%E0%BA%B2%E0%BA%99%E0%BA%9B%E0%BA%B6%E0%BA%81%E0%BA%AA%E0%BA%B2%E0%BA%A5%E0%BA%B0%E0%BA%AD%E0%BA%BD%E0%BA%94%E0%BA%9B%E0%BA%B0%E0%BB%80%E0%BA%9E%E0%BA%94%E0%BA%9C%E0%BB%89%E0%BA%B2"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-brand-blue hover:bg-brand-lightBlue text-white px-6 py-3 rounded-xl font-bold text-xs shadow-md shadow-brand-blue/20 transition shrink-0 flex items-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{t.consultBtn[language]}</span>
          </a>
        </div>

      </div>

      {/* Lightbox / Zoom Modal for Fabric Card */}
      {selectedFabric && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm p-4 flex items-center justify-center animate-fadeIn"
          onClick={() => setSelectedFabric(null)}
        >
          <div
            className="relative bg-white rounded-3xl max-w-2xl w-full p-4 sm:p-6 shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <span className="font-black text-lg text-slate-900">
                  {selectedFabric.nameLao}
                </span>
                <span className="text-xs text-brand-blue font-bold">
                  ({selectedFabric.nameThai})
                </span>
              </div>
              <button
                onClick={() => setSelectedFabric(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto py-4 flex-1">
              <div className="aspect-square bg-slate-50 rounded-2xl overflow-hidden border border-slate-200 flex items-center justify-center">
                <img
                  src={selectedFabric.image}
                  alt={selectedFabric.nameThai}
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="mt-4 p-4 rounded-2xl bg-brand-iceBlue border border-blue-200 text-xs text-brand-darkBlue">
                <p className="font-bold mb-1">ຈຸດເດັ່ນຂອງ {selectedFabric.nameLao}:</p>
                <ul className="grid grid-cols-2 gap-1 text-[11px] text-slate-700">
                  {selectedFabric.highlights.map((h, i) => (
                    <li key={i}>✓ {h}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
              <span className="text-xs text-slate-500 font-medium">
                {FABRIC_PRICE_INFO.extraLargeNote}
              </span>
              <a
                href={`https://wa.me/8562058872883?text=${encodeURIComponent(`ສະບາຍດີ ND SPORTWEAR ຂ້ອຍຕ້ອງການສັ່ງຜະລິດເສື້ອດ້ວຍ: ${selectedFabric.nameLao} (${selectedFabric.nameThai})`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-brand-blue hover:bg-brand-lightBlue text-white px-5 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{t.selectFabric[language]}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
