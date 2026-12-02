'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getProductById } from '@/lib/services/products-service';
import { Product } from '@/types';
import { SIZE_CHART } from '@/data/products';
import { useLanguage } from '@/i18n/LanguageContext';
import { ArrowLeft, Ruler, ShieldCheck, Shirt, Sparkles } from 'lucide-react';
import Link from 'next/link';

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

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('L');
  const [activeTab, setActiveTab] = useState<'mockup' | 'model'>('mockup');
  const { language } = useLanguage();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const data = await getProductById(id);
      setProduct(data);
      setLoading(false);
    };
    if (id) load();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-brand-blue border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="py-20 text-center">
        <h2 className="text-xl font-bold text-slate-800">ບໍ່ພົບຂໍ້ມູນສິນຄ້າ</h2>
        <Link href="/products" className="mt-4 inline-block text-xs font-bold text-brand-blue underline">
          ກັບໄປໜ້າລາຍການສິນຄ້າ
        </Link>
      </div>
    );
  }

  const selectedSizeInfo = SIZE_CHART.find((s) => s.size === selectedSize);

  const hasModel = Boolean(product.imageModel || (product.imageBack && product.imageBack !== product.imageMockup));
  const modelImage = product.imageModel || product.imageBack || '';

  const getActiveImage = () => {
    if (activeTab === 'model' && hasModel) return modelImage;
    return product.imageMockup;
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
    <div className="py-8 sm:py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 font-sans">
      {/* Back button */}
      <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-brand-blue transition mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>ກັບຄືນ (Back)</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 bg-white p-5 sm:p-8 lg:p-10 rounded-3xl border border-slate-200 shadow-sm">
        {/* Left Column: Image Viewer & Side-by-side Thumbnails */}
        <div className="lg:col-span-6 flex flex-col">
          <div className="relative aspect-square bg-[#F8FAFC] rounded-2xl border border-slate-200 flex items-center justify-center p-4 sm:p-6 overflow-hidden">
            <img
              src={getActiveImage()}
              alt={product.nameLao}
              className="w-full h-full object-contain transition-all duration-300"
            />
            {hasModel && (
              <div className="absolute top-4 left-4 bg-slate-900/80 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5 shadow-sm">
                {activeTab === 'model' ? (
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
          <div className="flex items-center gap-3.5 mt-4">
            {/* Thumbnail 1: Shirt Mockup */}
            <button
              type="button"
              onClick={() => setActiveTab('mockup')}
              className={`flex-1 relative aspect-square max-w-[120px] sm:max-w-[140px] rounded-xl overflow-hidden border-2 transition-all p-2 flex flex-col items-center justify-center bg-white ${activeTab === 'mockup'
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
              <span className={`text-xs font-bold mt-1.5 block truncate ${activeTab === 'mockup' ? 'text-brand-blue' : 'text-slate-600'
                }`}>
                ຮູບລາຍເສື້ອ
              </span>
            </button>

            {/* Thumbnail 2: Model Photo (Shown if model exists) */}
            {hasModel && (
              <button
                type="button"
                onClick={() => setActiveTab('model')}
                className={`flex-1 relative aspect-square max-w-[120px] sm:max-w-[140px] rounded-xl overflow-hidden border-2 transition-all p-2 flex flex-col items-center justify-center bg-white ${activeTab === 'model'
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
                <span className={`text-xs font-bold mt-1.5 block truncate ${activeTab === 'model' ? 'text-brand-blue' : 'text-slate-600'
                  }`}>
                  ຮູບນາຍແບບ
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Right Column: Customizer, Factory Standard & Contact Buttons */}
        <div className="lg:col-span-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-mono font-black text-slate-900">
                {product.code}
              </h1>
              <span className="text-xs font-bold bg-blue-100 text-brand-blue px-3 py-1 rounded-lg">
                {cleanCollar(product.collarType)}
              </span>
            </div>

            {/* Feature Badges (Replaces Price) */}
            <div className="mt-3 flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                ພິມຊື່-ເບີຟຣີ
              </span>
              <span className="text-xs font-bold text-brand-blue bg-blue-50 border border-blue-200 px-3 py-1 rounded-full">
                ອອກແບບໄດ້ຕາມໃຈ
              </span>
            </div>

            {/* Size Chart Table */}
            <div className="mt-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-black uppercase text-slate-800 flex items-center gap-1">
                  <Ruler className="w-3.5 h-3.5 text-brand-blue" />
                  <span>ຕາຕະລາງໄຊສ໌ (SIZE CHART - ນິ້ວ):</span>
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

              <div className="mt-3 flex flex-wrap gap-1.5">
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
            <div className="mt-5 p-4 rounded-2xl bg-brand-iceBlue border border-blue-200 text-xs text-brand-darkBlue space-y-1">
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

          {/* Contact Action Buttons: WhatsApp & Facebook */}
          <div className="mt-8 pt-5 border-t border-slate-200 space-y-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
              ຊ່ອງທາງຕິດຕໍ່ສັ່ງຜະລິດ (Contact to Order):
            </span>

            <div className="grid grid-cols-2 gap-3">
              {/* WhatsApp Button - label: ສັ່ງຜະລິດ */}
              <a
                href={getWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white py-3.5 px-3 rounded-xl font-bold text-xs sm:text-sm shadow-md shadow-emerald-500/20 hover:shadow-lg transition-all"
              >
                <WhatsAppIcon className="w-5 h-5 fill-current shrink-0" />
                <span className="truncate">ສັ່ງຜະລິດ</span>
              </a>

              {/* Facebook Button - label: ND SPORTWEAR */}
              <a
                href="https://www.facebook.com/ND.sportwear13"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-[#1877F2] hover:bg-[#166fe5] text-white py-3.5 px-3 rounded-xl font-bold text-xs sm:text-sm shadow-md shadow-blue-500/20 hover:shadow-lg transition-all"
              >
                <FacebookIcon className="w-5 h-5 fill-current shrink-0" />
                <span className="truncate">ND SPORTWEAR</span>
              </a>
            </div>

            <div className="flex items-center justify-center gap-4 text-[11px] text-slate-500 pt-1">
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
  );
}
