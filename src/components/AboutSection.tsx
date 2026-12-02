'use client';

import React from 'react';
import { ShieldCheck, Truck, Palette, Sparkles, CheckCircle2, Award } from 'lucide-react';

export const AboutSection: React.FC = () => {
  const highlights = [
    {
      icon: <Palette className="w-6 h-6 text-brand-blue" />,
      titleLao: 'ອອກແບບຟຣີ ຕາມຄວາມຕ້ອງການ',
      titleThai: 'ออกแบบลายฟรี ปรับแต่งได้ตามใจ',
      descLao: 'ທີມງານກຣາບຟິກມືອາຊີບ ພ້ອມອອກແບບໂລໂກ້ ລວດລາຍ ແລະ ຊື່ທີມ ໃຫ້ໂດດເດັ່ນບໍ່ຊ້ຳໃຜ',
      descThai: 'มีทีมกราฟิกมืออาชีพช่วยวางเลย์เอาต์ ออกแบบลายเสื้อ โลโก้ และเบอร์นักกีฬาให้ฟรี',
    },
    {
      icon: <Sparkles className="w-6 h-6 text-brand-blue" />,
      titleLao: 'ເນື້ອຜ້າຄຸນນະພາບສູງ ລະບາຍອາກາດດີ',
      titleThai: 'ผ้าไมโครสปอร์ต ระบายเหงื่อยอดเยี่ยม',
      descLao: 'ຜ້າ Micro Polyester ແທ້ 100% ນ້ຳໜັກເບົາ ແຫ້ງໄວ ໃສ່ສະບາຍ ບໍ່ອັບຊື້ນ ເໝາະສຳລັບອາກາດບ້ານເຮົາ',
      descThai: 'เส้นใยสังเคราะห์พิเศษ นุ่มเบา ซับเหงื่อแห้งไว ระบายอากาศรอบทิศทาง ไม่อับชื้น',
    },
    {
      icon: <Award className="w-6 h-6 text-brand-blue" />,
      titleLao: 'ພິມລະບົບ Sublimation ສີສົດຄົມຊັດ',
      titleThai: 'พิมพ์ลายซับลิเมชัน สีสด คมชัดระดับ HD',
      descLao: 'ສີຝັງແໜ້ນລົງໃນເສັ້ນໄຍຜ້າ ບໍ່ຫຼຸດ ບໍ່ລອກ ບໍ່ຊີດ ຊັກເຄື່ອງໄດ້ບໍ່ຈຳກັດຄັ້ງ',
      descThai: 'สกรีนดิจิทัลความร้อนสูง สีแทรกซึมลงในเนื้อผ้า สีไม่ตก ไม่ลอกล่อน คงทนยาวนาน',
    },
    {
      icon: <Award className="w-6 h-6 text-brand-blue" />,
      titleLao: 'ອອກແບບໄດ້ຕາມໃຈ ມາດຕະຖານສູງ',
      titleThai: 'ออกแบบได้ตามใจ มาตรฐานโรงงาน',
      descLao: 'ປັບແຕ່ງສີ, ລວດລາຍ, ໂລໂກ້ ແລະ ເບີໄດ້ຕາມໃຈ ຂະບວນການຜະລິດໄດ້ມາດຕະຖານ ກວດສອບທຸກໂຕ',
      descThai: 'ปรับแต่งสี ลวดลาย โลโก้ และเบอร์ได้ตามใจ ขบวนการผลิตได้มาตรฐาน QC ละเอียดทุกตัว',
    },
  ];

  return (
    <section id="about" className="py-20 bg-white border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Title */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-iceBlue text-brand-blue text-xs font-bold uppercase tracking-wider mb-3 border border-blue-200">
            <ShieldCheck className="w-4 h-4" />
            <span>ກ່ຽວກັບເຮົາ • เกี่ยวกับ ND SPORTWEAR</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            ໂຮງງານອອກແບບ & ຜະລິດເສື້ອພິມລາຍຄົບວົງຈອນ
          </h2>
          <p className="mt-3 text-base text-slate-600 leading-relaxed font-medium">
            ND SPORTWEAR ຜູ້ຊ່ຽວຊານດ້ານການຜະລິດເສື້ອກິລາ ເສື້ອທີມງານ ເສື້ອກຸ່ມ ເສື້ອອົງກອນ ດ້ວຍເທັກໂນໂລຢີພິມລາຍທີ່ທັນສະໄໝທີ່ສຸດ ຮັບປະກັນຄຸນນະພາບທຸກໂຕ
          </p>
        </div>

        {/* 4 Core Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {highlights.map((item, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-brand-blue/50 hover:bg-white hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-sm mb-4">
                  {item.icon}
                </div>
                <h3 className="font-bold text-slate-900 text-lg leading-snug">
                  {item.titleLao}
                </h3>
                <p className="text-xs font-semibold text-brand-blue mt-1">
                  {item.titleThai}
                </p>
                <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">
                  {item.descLao}
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-200/60 flex items-center gap-1.5 text-xs text-emerald-700 font-bold">
                <CheckCircle2 className="w-4 h-4" />
                <span>ມາດຕະຖານພຣີມຽມ</span>
              </div>
            </div>
          ))}
        </div>

        {/* Studio Banner */}
        <div className="mt-14 rounded-3xl bg-brand-darkBlue text-white p-8 sm:p-12 relative overflow-hidden shadow-xl">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-brand-blue/30 to-transparent pointer-events-none" />
          
          <div className="relative z-10 max-w-2xl">
            <span className="text-xs font-bold tracking-widest text-blue-300 uppercase">
              CUSTOM SPORTSWEAR & TEAMWEAR
            </span>
            <h3 className="text-2xl sm:text-3xl font-black mt-2 leading-tight">
              ຕ້ອງການສັ່ງຜະລິດເສື້ອທີມງານ ຫຼື ເສື້ອກິລາສະເພາະລາຍຂອງທ່ານ?
            </h3>
            <p className="text-slate-300 text-sm mt-3 leading-relaxed">
              ສົ່ງແບບ ຫຼື ໄອເດຍຂອງທ່ານມາໃຫ້ເຮົາ ທີມງານກຣາບຟິກພ້ອມໃຫ້ຄຳປຶກສາ ແລະ ຂຶ້ນຕົວຢ່າງແບບ 3D Mockup ໃຫ້ເບິ່ງກ່ອນຜະລິດຈິງຟຣີ!
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
              <a
                href="https://wa.me/8562058872883"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-brand-lightBlue hover:bg-blue-600 text-white px-6 py-3 rounded-xl font-bold text-sm shadow-md transition"
              >
                ຕິດຕໍ່ປຶກສາຟຣີ (WhatsApp)
              </a>
              <a
                href="#products"
                className="bg-white/10 hover:bg-white/20 text-white border border-white/20 px-6 py-3 rounded-xl font-bold text-sm transition"
              >
                ເບິ່ງຜົນງານທີ່ຜ່ານມາ
              </a>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
