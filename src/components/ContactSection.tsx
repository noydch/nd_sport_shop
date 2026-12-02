'use client';

import React, { useState } from 'react';
import { Phone, MessageCircle, Send, Clock } from 'lucide-react';

const FacebookIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const TikTokIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
  </svg>
);

const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
  </svg>
);

export const ContactSection: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    teamType: 'ເສື້ອກິລາ (เสื้อกีฬา)',
    quantity: '10-20',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = `ສະບາຍດີ ND SPORTWEAR!
ຊື່ຜູ້ຕິດຕໍ່: ${formData.name}
ເບີໂທ: ${formData.phone}
ປະເພດເສື້ອ: ${formData.teamType}
ຈຳນວນທີ່ຕ້ອງການ: ${formData.quantity} ໂຕ
ລາຍລະອຽດເພີ່ມເຕີມ: ${formData.message || 'ບໍ່ມີ'}`;

    window.open(`https://wa.me/8562058872883?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <section id="contact" className="py-12 sm:py-20 bg-slate-50 border-t border-slate-200 w-full overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full min-w-0">
        
        {/* Title */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14 px-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-iceBlue text-brand-blue text-xs font-bold uppercase tracking-wider mb-3 border border-blue-200">
            <MessageCircle className="w-4 h-4" />
            <span>ຕິດຕໍ່ສັ່ງຜະລິດ • ติดต่อเรา</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight break-words">
            ພ້ອມໃຫ້ບໍລິການ ແລະ ໃຫ້ຄຳປຶກສາ
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-600 font-medium break-words">
            ສັ່ງຜະລິດເສື້ອກິລາ, ເສື້ອທີມງານ, ເສື້ອພິມລາຍ ຕິດຕໍ່ໄດ້ທຸກຊ່ອງທາງ
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start w-full min-w-0">
          
          {/* Left Cards: Contact Channels */}
          <div className="lg:col-span-5 space-y-3.5 sm:space-y-4 w-full min-w-0">
            
            {/* WhatsApp & Call */}
            <a
              href="https://wa.me/8562058872883"
              target="_blank"
              rel="noopener noreferrer"
              className="group block p-4 sm:p-6 rounded-2xl bg-white border border-slate-200 hover:border-[#25D366] hover:shadow-lg transition-all w-full min-w-0"
            >
              <div className="flex items-start gap-3 sm:gap-4 min-w-0">
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-emerald-50 text-[#25D366] flex items-center justify-center shrink-0 border border-emerald-200 group-hover:scale-105 transition">
                  <WhatsAppIcon className="w-6 h-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] sm:text-[11px] font-bold uppercase text-emerald-600 tracking-wider block truncate">
                    WhatsApp (ແນະນຳ ຕອບໄວທີ່ສຸດ)
                  </span>
                  <h3 className="text-lg sm:text-xl font-black text-slate-900 mt-0.5 truncate">
                    020 5887 2883
                  </h3>
                  <p className="text-[11px] sm:text-xs text-slate-500 mt-1 break-words">
                    ກົດເພື່ອເປີດແຊັດ WhatsApp ທັນທີ (+856 20 5887 2883)
                  </p>
                </div>
              </div>
            </a>

            {/* Second Phone Number */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 w-full min-w-0">
              <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-brand-blue flex items-center justify-center shrink-0 border border-blue-200">
                  <Phone className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 block">ເບີໂທຕິດຕໍ່ສຳຮອງ:</span>
                  <p className="text-base font-bold text-slate-800">
                    020 5567 0228
                  </p>
                </div>
              </div>
            </div>

            {/* Social Media channels with official icons */}
            <div className="p-4 sm:p-6 rounded-2xl bg-white border border-slate-200 space-y-2.5 w-full min-w-0">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                ຊ່ອງທາງໂຊຊຽວມີເດຍ • ช่องทางออนไลน์:
              </span>

              {/* Facebook */}
              <a
                href="https://www.facebook.com/ND.sportwear13"
                target="_blank"
                rel="noopener noreferrer"
                className="group/item flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-blue-50/70 border border-slate-100 hover:border-blue-200 transition-all min-w-0 gap-2"
              >
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#1877F2] text-white flex items-center justify-center shrink-0 shadow-sm group-hover/item:scale-105 transition-transform">
                    <FacebookIcon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-black text-slate-900 group-hover/item:text-[#1877F2] transition truncate">
                      ND SPORTWEAR
                    </p>
                    <p className="text-[10px] text-slate-400 truncate">
                      Facebook Fanpage
                    </p>
                  </div>
                </div>
                <span className="text-[10px] sm:text-[11px] bg-white border border-slate-200 group-hover/item:border-blue-300 group-hover/item:text-[#1877F2] px-2.5 py-1 rounded-lg text-slate-600 font-bold shrink-0 transition">
                  ຕິດຕາມ
                </span>
              </a>

              {/* TikTok */}
              <a
                href="https://www.tiktok.com/@nd_sportwear04?_r=1&_t=ZS-9BqFFdtyxTV"
                target="_blank"
                rel="noopener noreferrer"
                className="group/item flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-100 hover:border-slate-300 transition-all min-w-0 gap-2"
              >
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-black text-white flex items-center justify-center shrink-0 shadow-sm group-hover/item:scale-105 transition-transform">
                    <TikTokIcon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-black text-slate-900 group-hover/item:text-black transition truncate">
                      @nd_sportwear04
                    </p>
                    <p className="text-[10px] text-slate-400 truncate">
                      TikTok Official
                    </p>
                  </div>
                </div>
                <span className="text-[10px] sm:text-[11px] bg-white border border-slate-200 group-hover/item:border-slate-400 px-2.5 py-1 rounded-lg text-slate-600 font-bold shrink-0 transition">
                  ຕິດຕາມ
                </span>
              </a>

              {/* WhatsApp */}
              <a
                href="https://wa.me/8562058872883"
                target="_blank"
                rel="noopener noreferrer"
                className="group/item flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-emerald-50/70 border border-slate-100 hover:border-emerald-200 transition-all min-w-0 gap-2"
              >
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#25D366] text-white flex items-center justify-center shrink-0 shadow-sm group-hover/item:scale-105 transition-transform">
                    <WhatsAppIcon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-black text-slate-900 group-hover/item:text-emerald-700 transition truncate">
                      020 5887 2883
                    </p>
                    <p className="text-[10px] text-slate-400 truncate">
                      WhatsApp ຕອບໄວ
                    </p>
                  </div>
                </div>
                <span className="text-[10px] sm:text-[11px] bg-white border border-slate-200 group-hover/item:border-emerald-300 group-hover/item:text-emerald-700 px-2.5 py-1 rounded-lg text-slate-600 font-bold shrink-0 transition">
                  ແຊັດເລີຍ
                </span>
              </a>
            </div>

            {/* Business Hours */}
            <div className="p-3.5 sm:p-4 rounded-xl bg-brand-iceBlue border border-blue-200 text-xs text-brand-darkBlue flex items-start gap-2.5 w-full min-w-0">
              <Clock className="w-4 h-4 text-brand-blue shrink-0 mt-0.5" />
              <span className="min-w-0 flex-1 text-[11px] sm:text-xs leading-relaxed break-words">
                ເປີດຮັບອໍເດີທຸກມື້ 08:00 - 21:00 ໂມງ ພ້ອມຕອບແຊັດຕະຫຼອດເວລາ
              </span>
            </div>

          </div>

          {/* Right Column: Fast WhatsApp Quote Form */}
          <div className="lg:col-span-7 bg-white p-5 sm:p-8 rounded-2xl sm:rounded-3xl border border-slate-200 shadow-sm w-full min-w-0">
            <h3 className="text-lg sm:text-xl font-black text-slate-900 mb-1">
              ສົ່ງລາຍລະອຽດເພື່ອປະເມີນລາຄາຟຣີ
            </h3>
            <p className="text-xs text-slate-500 mb-5 sm:mb-6">
              ກອກຂໍ້ມູນແລ້ວກົດສົ່ງ ລະບົບຈະສົ່ງຂໍ້ຄວາມໄປທີ່ WhatsApp ຂອງຮ້ານໂດຍກົງ
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    ຊື່ຂອງທ່ານ / ຊື່ທີມ:
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="ຕົວຢ່າງ: ທີມງານ ໄຊຍະບູລີ"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-blue bg-slate-50 focus:bg-white transition"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    ເບີໂທ / WhatsApp:
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="020 xxxx xxxx"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-blue bg-slate-50 focus:bg-white transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    ປະເພດເສື້ອ:
                  </label>
                  <select
                    value={formData.teamType}
                    onChange={(e) => setFormData({ ...formData, teamType: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-blue bg-slate-50 focus:bg-white transition"
                  >
                    <option value="ເສື້ອກິລາ (เสื้อกีฬา)">ເສື້ອກິລາ (ເສື້ອບານເຕະ/ແລ່ນ)</option>
                    <option value="ເສື້ອທີມງານ (เสื้อทีมงาน)">ເສື້ອທີມງານ / ສາຍລົດຂຸດ-ລົດບັນທຸກ</option>
                    <option value="ເສື້ອອົງກອນ / ເສື້ອອີເວັ້ນ">ເສື້ອອົງກອນ / ເສື້ອອີເວັ້ນ</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    ຈຳນວນທີ່ຕ້ອງການຜະລິດ:
                  </label>
                  <select
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-blue bg-slate-50 focus:bg-white transition"
                  >
                    <option value="1-5 ໂຕ">1 - 5 ໂຕ (ທົດລອງ)</option>
                    <option value="10-20 ໂຕ">10 - 20 ໂຕ (ທີມຂະໜາດນ້ອຍ)</option>
                    <option value="20-50 ໂຕ">20 - 50 ໂຕ (ທີມມາດຕະຖານ)</option>
                    <option value="50-100+ ໂຕ">50 - 100+ ໂຕ (ລາຄາພິເສດ)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  ລາຍລະອຽດເພີ່ມເຕີມ ຫຼື ໄອເດຍລວດລາຍ:
                </label>
                <textarea
                  rows={3}
                  placeholder="ລະບຸລາຍລະອຽດເຊັ່ນ: ໂທນສີ, ໂລໂກ້ທີມ, ຂໍ້ຄວາມທີ່ຕ້ອງການພິມ..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-blue bg-slate-50 focus:bg-white transition resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 bg-brand-blue hover:bg-brand-lightBlue text-white py-3.5 px-6 rounded-xl font-bold text-sm shadow-md shadow-brand-blue/20 transition-all"
              >
                <Send className="w-4 h-4" />
                <span>ສົ່ງຂໍ້ມູນໄປຍັງ WhatsApp ຂອງຮ້ານ</span>
              </button>
            </form>
          </div>

        </div>

      </div>
    </section>
  );
};
