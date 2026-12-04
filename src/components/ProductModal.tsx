'use client';

import React, { useState } from 'react';
import { Product } from '../types';
import { SIZE_CHART } from '../data/products';
import { X, Ruler, ShieldCheck, Shirt, Sparkles } from 'lucide-react';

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

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({ product, onClose }) => {
  if (!product) return null;

  const [selectedSize, setSelectedSize] = useState<string>('L');
  const [activeImageTab, setActiveImageTab] = useState<'mockup' | 'model' | string>('mockup');

  const selectedSizeInfo = SIZE_CHART.find((s) => s.size === selectedSize);

  const hasModel = Boolean(product.imageModel || (product.imageBack && product.imageBack !== product.imageMockup));
  const modelImage = product.imageModel || product.imageBack || '';

  const getActiveImage = () => {
    if (activeImageTab === 'model' && hasModel) return modelImage;
    if (activeImageTab === 'mockup') return product.imageMockup;
    return activeImageTab;
  };

  const cleanCollar = (c: string) => {
    if (!c) return 'ຄໍທຳມະດາ';
    const lower = c.toLowerCase();
    if (lower.includes('polo') || c.includes('ປົກ') || c.includes('ปก')) return 'ຄໍປົກ';
    return 'ຄໍທຳມະດາ';
  };

  const getWhatsAppLink = () => {
    const text = `ສະບາຍດີ ND SPORTWEAR ຂ້ອຍຕ້ອງການສັ່ງຜະລິດເສື້ອ:
- ລະຫັດສິນຄ້າ: ${product.code}
- ປະເພດຄໍເສື້ອ: ${cleanCollar(product.collarType)}
- ໄຊສ໌ທີ່ເລືອກ: ${selectedSize} (ຮອບອົກ ${selectedSizeInfo?.chestInch || ''}")`;

    return `https://wa.me/8562058872883?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-fadeIn font-sans">

      {/* Modal Container */}
      <div
        className="relative bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden border border-slate-200 my-auto flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-black bg-brand-blue text-white px-3 py-1 rounded-md">
              {product.code}
            </span>
            <span className="text-xs font-bold text-slate-600 bg-white border border-slate-200 px-2.5 py-1 rounded-md">
              {product.categoryLabelLao}
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="overflow-y-auto p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8">

          {/* Left Column: Image Viewer & Side-by-side Thumbnails */}
          <div className="md:col-span-6 flex flex-col">
            <div className="relative aspect-square bg-[#F8FAFC] rounded-2xl border border-slate-200 flex items-center justify-center p-4 overflow-hidden group">
              <img
                src={getActiveImage()}
                alt={product.nameThai}
                className="w-full h-full object-contain transition-all duration-300"
              />
              {hasModel && (
                <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md text-white text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-lg flex items-center gap-1.5 shadow-sm">
                  {activeImageTab === 'model' ? (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <span>ຮູບນາຍແບບ (Model Look)</span>
                    </>
                  ) : (
                    <>
                      <Shirt className="w-3.5 h-3.5 text-blue-400" />
                      <span>ຮູບລາຍເສື້ອ (Shirt Mockup)</span>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Side-by-side square thumbnails below main image */}
            <div className="flex items-center gap-2.5 mt-3.5 overflow-x-auto pb-1">
              {/* Thumbnail 1: Shirt Mockup */}
              <button
                type="button"
                onClick={() => setActiveImageTab('mockup')}
                className={`flex-1 relative aspect-square max-w-[110px] sm:max-w-[130px] rounded-xl overflow-hidden border-2 transition-all p-1.5 flex flex-col items-center justify-center bg-white ${activeImageTab === 'mockup'
                    ? 'border-brand-blue ring-2 ring-brand-blue/30 shadow-md'
                    : 'border-slate-200 hover:border-slate-300 opacity-75 hover:opacity-100'
                  }`}
              >
                <div className="w-full h-full flex items-center justify-center overflow-hidden">
                  <img
                    src={product.imageMockup}
                    alt="Shirt Mockup"
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
                <span className={`text-[11px] font-bold mt-1 block truncate ${activeImageTab === 'mockup' ? 'text-brand-blue' : 'text-slate-600'
                  }`}>
                  ຮູບລາຍເສື້ອ
                </span>
              </button>

              {/* Thumbnail 2: Model Photo (Shown if model exists) */}
              {hasModel && (
                <button
                  type="button"
                  onClick={() => setActiveImageTab('model')}
                  className={`flex-1 relative aspect-square max-w-[110px] sm:max-w-[130px] rounded-xl overflow-hidden border-2 transition-all p-1.5 flex flex-col items-center justify-center bg-white ${activeImageTab === 'model'
                      ? 'border-brand-blue ring-2 ring-brand-blue/30 shadow-md'
                      : 'border-slate-200 hover:border-slate-300 opacity-75 hover:opacity-100'
                    }`}
                >
                  <div className="w-full h-full flex items-center justify-center overflow-hidden">
                    <img
                      src={modelImage}
                      alt="Model Look"
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                  <span className={`text-[11px] font-bold mt-1 block truncate ${activeImageTab === 'model' ? 'text-brand-blue' : 'text-slate-600'
                    }`}>
                    ຮູບນາຍແບບ
                  </span>
                </button>
              )}

              {/* Extra Uploaded Images */}
              {Array.isArray(product.extraImages) &&
                product.extraImages.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageTab(imgUrl)}
                    className={`shrink-0 relative aspect-square w-[88px] sm:w-[100px] rounded-xl overflow-hidden border-2 transition-all p-1.5 flex flex-col items-center justify-center bg-white ${
                      activeImageTab === imgUrl
                        ? 'border-brand-blue ring-2 ring-brand-blue/30 shadow-md'
                        : 'border-slate-200 hover:border-slate-300 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`Extra ${idx + 1}`}
                      className="max-w-full max-h-full object-contain"
                    />
                  </button>
                ))}
            </div>
          </div>

          {/* Right Column: Details, Size Chart, Factory Standard & Contact Buttons */}
          <div className="md:col-span-6 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-2xl sm:text-3xl font-mono font-black text-slate-900 leading-tight">
                  {product.code}
                </h2>
                <span className="font-bold text-xs bg-blue-100 text-brand-blue px-2.5 py-1 rounded-lg">
                  {cleanCollar(product.collarType)}
                </span>
              </div>

              {/* Feature Badges (Replaces Price) */}
              <div className="mt-2.5 flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-emerald-700 bg-emerald-100/80 px-2.5 py-0.5 rounded-full">
                  ພິມຊື່-ເບີຟຣີ
                </span>
                <span className="text-xs font-bold text-brand-blue bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
                  ອອກແບບໄດ້ຕາມໃຈ
                </span>
              </div>

              {/* Size Chart Table */}
              <div className="mt-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-black uppercase text-slate-800 flex items-center gap-1">
                    <Ruler className="w-3.5 h-3.5 text-brand-blue" />
                    <span>ຕາຕະລາງໄຊສ໌ (SIZE CHART - ນິ້ວ):</span>
                  </span>
                  <span className="text-[11px] text-slate-500">
                    ເລືອກໄຊສ໌ທີ່ຕ້ອງການ
                  </span>
                </div>

                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-center text-xs">
                    <thead className="bg-slate-900 text-white font-bold">
                      <tr>
                        {SIZE_CHART.map((item) => (
                          <th key={item.size} className="py-2 px-1 border-r border-slate-800 last:border-none">
                            {item.size}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="bg-white text-slate-800 font-semibold">
                      <tr className="border-t border-slate-200">
                        {SIZE_CHART.map((item) => (
                          <td key={item.size} className="py-2 px-1 border-r border-slate-100 last:border-none">
                            {item.chestInch}"
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Size Selection Buttons */}
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {SIZE_CHART.map((item) => {
                    const isSelected = selectedSize === item.size;
                    return (
                      <button
                        key={item.size}
                        onClick={() => setSelectedSize(item.size)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition border ${isSelected
                            ? 'bg-brand-blue text-white border-brand-blue shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-brand-blue'
                          }`}
                      >
                        {item.size} ({item.chestInch}")
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quality Guarantee Box (Moved to directly below the sizes) */}
              <div className="mt-4 p-3.5 rounded-2xl bg-brand-iceBlue border border-blue-200 text-xs text-brand-darkBlue space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-brand-blue">
                  <ShieldCheck className="w-4 h-4" />
                  <span>ມາດຕະຖານໂຮງງານ ND SPORTWEAR</span>
                </div>
                <p className="text-[11px] text-slate-600">
                  • ຮັບອອກແບບ ແລະ ຜະລິດເສື້ອພິມລາຍເຕັມໂຕ ບໍ່ຈຳກັດສີ
                  <br />
                  • ເນື້ອຜ້າຄຸນນະພາບດີ ແລະ ລະບາຍອາກາດໄດ້ດີຢ້ຽມ
                </p>
              </div>

            </div>

            {/* Direct Contact Actions: WhatsApp & Facebook */}
            <div className="mt-6 pt-4 border-t border-slate-200 space-y-2.5">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                ຊ່ອງທາງຕິດຕໍ່ສັ່ງຜະລິດ (Contact to Order):
              </span>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                {/* WhatsApp Button (Green) - label: ສັ່ງຜະລິດ */}
                <a
                  href={getWhatsAppLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white py-3 px-3 rounded-xl font-bold text-xs sm:text-sm shadow-md shadow-emerald-500/20 hover:shadow-lg transition-all"
                >
                  <WhatsAppIcon className="w-4 h-4 sm:w-5 sm:h-5 fill-current shrink-0" />
                  <span className="truncate">ສັ່ງຜະລິດ</span>
                </a>

                {/* Facebook Button (Blue) - label: ND SPORTWEAR */}
                <a
                  href="https://www.facebook.com/ND.sportwear13"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 bg-[#1877F2] hover:bg-[#166fe5] text-white py-3 px-3 rounded-xl font-bold text-xs sm:text-sm shadow-md shadow-blue-500/20 hover:shadow-lg transition-all"
                >
                  <FacebookIcon className="w-4 h-4 sm:w-5 sm:h-5 fill-current shrink-0" />
                  <span className="truncate">ND SPORTWEAR</span>
                </a>
              </div>

              <div className="flex items-center justify-center gap-3 sm:gap-4 text-[10px] sm:text-[11px] text-slate-500 pt-0.5">
                <span>✓ ພິມຊື່&ເບີຟຣີ</span>
                <span>•</span>
                <span>✓ ອອກແບບໄດ້ຕາມໃຈ</span>
                <span>•</span>
                <span>✓ ຜ້າຄຸນນະພາບສູງ</span>
              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
