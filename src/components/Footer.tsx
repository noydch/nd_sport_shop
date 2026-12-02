'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUp } from 'lucide-react';

const FacebookIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const TikTokIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
  </svg>
);

const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
  </svg>
);

export const Footer: React.FC = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-900 text-slate-400 text-xs border-t border-slate-800 w-full overflow-hidden">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-slate-800">
          
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl overflow-hidden bg-white flex items-center justify-center p-0.5 shadow-sm shrink-0">
                <img
                  src="/images/nd-logo.png"
                  alt="ND SPORT"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="text-xl font-black text-white tracking-tight">
                ND SPORTWEAR
              </span>
            </div>
            <p className="text-xs text-slate-400 max-w-md leading-relaxed">
              ຮັບອອກແບບ ແລະ ຜະລິດເສື້ອພິມລາຍທຸກຊະນິດ ເສື້ອກິລາ ເສື້ອທີມງານ ເສື້ອອົງກອນ ເນື້ອຜ້າຄຸນນະພາບດີ ແລະ ລະບາຍອາກາດໄດ້ດີຢ້ຽມ
            </p>
            <div className="pt-2 text-slate-300 flex items-center gap-4">
              <span>📞 020 5887 2883</span>
              <span>•</span>
              <span>020 5567 0228</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
              ໝວດໝູ່ສິນຄ້າ
            </h4>
            <ul className="space-y-2">
              <li><Link href="/products" className="hover:text-white transition">ເສື້ອກິລາ (Sports Jersey)</Link></li>
              <li><Link href="/products" className="hover:text-white transition">ເສື້ອທີມງານ (Teamwear)</Link></li>
              <li><Link href="/fabrics" className="hover:text-white transition">ປະເພດຜ້າ (Fabric Selection)</Link></li>
              <li><Link href="/about" className="hover:text-white transition">ມາດຕະຖານການຜະລິດ (About)</Link></li>
            </ul>
          </div>

          {/* Contact Col */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
              ຕິດຕາມເຮົາ
            </h4>
            <ul className="space-y-2.5 text-slate-300">
              <li>
                <a
                  href="https://www.facebook.com/ND.sportwear13"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-white transition group"
                >
                  <span className="w-5 h-5 rounded-md bg-[#1877F2] text-white flex items-center justify-center p-0.5 shadow-sm group-hover:scale-105 transition-transform">
                    <FacebookIcon className="w-3.5 h-3.5" />
                  </span>
                  <span>ND SPORTWEAR</span>
                </a>
              </li>
              <li>
                <a
                  href="https://www.tiktok.com/@nd_sportwear04?_r=1&_t=ZS-9BqFFdtyxTV"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-white transition group"
                >
                  <span className="w-5 h-5 rounded-md bg-black text-white flex items-center justify-center p-0.5 border border-slate-700 shadow-sm group-hover:scale-105 transition-transform">
                    <TikTokIcon className="w-3 h-3" />
                  </span>
                  <span>@nd_sportwear04</span>
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/8562058872883"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-white transition group"
                >
                  <span className="w-5 h-5 rounded-md bg-[#25D366] text-white flex items-center justify-center p-0.5 shadow-sm group-hover:scale-105 transition-transform">
                    <WhatsAppIcon className="w-3.5 h-3.5" />
                  </span>
                  <span>+856 20 5887 2883</span>
                </a>
              </li>
              <li className="flex items-center gap-2 text-slate-400 text-[11px] pt-1">
                <span>✨ ອອກແບບ:</span>
                <span className="text-white">ອອກແບບໄດ້ຕາມໃຈ</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500 text-[11px]">
          <div className="flex items-center gap-2 flex-wrap justify-center sm:justify-start">
            <p>© {new Date().getFullYear()} ND SPORTWEAR. All rights reserved. ອອກແບບແລະຜະລິດເສື້ອພິມລາຍ.</p>
            <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 font-mono text-[10px] border border-slate-700">
              v1.0.1
            </span>
          </div>
          
          <button
            onClick={scrollToTop}
            className="flex items-center gap-1.5 text-slate-400 hover:text-white transition bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg"
          >
            <span>ກັບຂຶ້ນເທິງສຸດ</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
