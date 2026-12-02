import { Product, Category, SizeChartItem } from '../types';

export const CATEGORIES: Category[] = [
  { id: 'all', nameLao: 'ທັງໝົດ', nameThai: 'ทั้งหมด', count: 4 },
  { id: 'sports', nameLao: 'ເສື້ອກິລາ', nameThai: 'เสื้อกีฬา', count: 2 },
  { id: 'team', nameLao: 'ເສື້ອທີມງານ', nameThai: 'เสื้อทีมงาน', count: 2 },
];

export const SIZE_CHART: SizeChartItem[] = [
  { size: 'XS', chestInch: 34, lengthInch: 24 },
  { size: 'S', chestInch: 36, lengthInch: 25 },
  { size: 'M', chestInch: 38, lengthInch: 26 },
  { size: 'L', chestInch: 40, lengthInch: 27 },
  { size: 'XL', chestInch: 42, lengthInch: 28 },
  { size: '2XL', chestInch: 44, lengthInch: 30 },
  { size: '3XL', chestInch: 46, lengthInch: 31 },
  { size: '4XL', chestInch: 48, lengthInch: 32 },
  { size: '5XL', chestInch: 50, lengthInch: 33 },
  { size: '++', chestInch: 52, lengthInch: 34 },
];

export const PRODUCTS: Product[] = [
  {
    id: 'kingkong-fc-018',
    code: 'N2026-11-N018',
    nameLao: 'ເສື້ອກິລາ ທີມງາມຊາມິມ KINGKONG FOOTBALL CLUB',
    nameThai: 'เสื้อกีฬาฟุตบอล KINGKONG FOOTBALL CLUB (ทีมงามซามิม)',
    category: 'sports',
    categoryLabelLao: 'ເສື້ອກິລາ',
    categoryLabelThai: 'เสื้อกีฬา',
    price: 150000,
    priceLabel: '150,000 ກີບ (~250 ฿)',
    descriptionLao: 'ເສື້ອກິລາບານເຕະພິມລາຍຄຸນນະພາບສູງ ໂທນສີບົວ-ຂາວ-ດຳ ຄໍວີສະປອດ ເນື້ອຜ້າໄມໂຄຣລະບາຍອາກາດດີ ໃສ່ສະບາຍ ບໍ່ຮ້ອນ ເໝາະສຳລັບແຂ່ງຂັນແລະຝຶກຊ້ອມ',
    descriptionThai: 'เสื้อกีฬาฟุตบอลพิมพ์ลายระดับพรีเมียม โทนสีชมพู-ขาว-ดำ คอวีสปอร์ต เนื้อผ้าไมโครระบายอากาศดี แห้งไว ไม่อับชื้น สวมใส่สบายทั้งลงแข่งและฝึกซ้อม',
    features: [
      'ເນື້ອຜ້າ Micro Polyester 100% ລະບາຍເຫື່ອໄວ',
      'ພິມລາຍ Sublimation ສີສົດ ບໍ່ລອກ ບໍ່ຊີດ',
      'ຄໍວີແບບສະປອດ ເສີມຄວາມກະຊັບ',
      'ໃສ່ຊື່ ແລະ ເບີຫຼັງຟຣີ'
    ],
    imageMockup: '/images/product-kingkong.jpg',
    imageFront: '/images/shirt-kingkong.jpg',
    imageBack: '/images/back-kingkong.jpg',
    collarType: 'ຄໍວີ',
    sizes: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', '++'],
    inStock: true,
    featured: true,
    themeColor: '#D91B79'
  },
  {
    id: 'vectory-eagles-009',
    code: 'N2026-11-N009',
    nameLao: 'ເສື້ອກິລາ Vectory ND SPORTWEAR - EAGLES PLAYER 25',
    nameThai: 'เสื้อกีฬา Vectory ND SPORTWEAR - EAGLES PLAYER 25',
    category: 'sports',
    categoryLabelLao: 'ເສື້ອກິລາ',
    categoryLabelThai: 'เสื้อกีฬา',
    price: 150000,
    priceLabel: '150,000 ກີບ (~250 ฿)',
    descriptionLao: 'ເສື້ອກິລາໂທນສີຂາວຕັດນ້ຳເງິນລວດລາຍ Eagle Vector ທັນສະໄໝ ຄໍວີແຖບຄູ່ ໃສ່ຫຼິ້ນກິລາຫຼືໃສ່ທ່ຽວແບບ Casual Sportswear ກໍເທ່',
    descriptionThai: 'เสื้อกีฬาพิมพ์ลายโทนสีขาวตัดน้ำเงิน ลายกราฟิกอินทรีสุดพรีเมียม คอวีแถบคู่ สไตล์สปอร์ตมินิมอล ใส่เล่นกีฬาหรือใส่เที่ยวก็ดูดีมีระดับ',
    features: [
      'ຜ້າ Jacquard Quick-Dry ລະບາຍອາກາດ 360 ອົງສາ',
      'ໂທນສີຂາວ-ນ້ຳເງິນ ເອກະລັກສະເພາະ ND SPORTWEAR',
      'ໂລໂກ້ຄົມຊັດ ລາຍເສັ້ນຄົມຄາຍ',
      'ຮອງຮັບການໃສ່ຊື່ທີມ ແລະ ໂລໂກ້ສະປອນເຊີ'
    ],
    imageMockup: '/images/product-vectory.jpg',
    imageFront: '/images/shirt-vectory.jpg',
    imageBack: '/images/back-vectory.jpg',
    collarType: 'ຄໍວີ',
    sizes: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', '++'],
    inStock: true,
    featured: true,
    themeColor: '#0B3B95'
  },
  {
    id: 'bear-siatong-041',
    code: 'N26-11-041',
    nameLao: 'ເສື້ອທີມງານ ພິມລາຍ "ເສ່ຍຕ້ອງຈັດໃຫ້ - ເຈັບເມື່ອໃດກໍ່ໂທມາ"',
    nameThai: 'เสื้อทีมงานพิมพ์ลาย "เสี่ยต้องจัดให้ - เจ็บเมื่อไหร่ก็โทรมา" ลายหมี Street Art',
    category: 'team',
    categoryLabelLao: 'ເສື້ອທີມງານ',
    categoryLabelThai: 'เสื้อทีมงาน',
    price: 160000,
    priceLabel: '160,000 ກີບ (~260 ฿)',
    descriptionLao: 'ເສື້ອທີມງານພິມລາຍເຕັມໂຕ ລາຍຫມີ Street Art ສຸດເທ່ ພ້ອມລາຍກຣາບຟິກສິນລະປະຍີ່ປຸ່ນ-ໄທ ຄໍກົມ ໂທນສີດຳ-ຂາວ-ຄຳ-ແດງ',
    descriptionThai: 'เสื้อทีมงานพิมพ์ลายเต็มตัว กราฟิกหมี Street Art ผสมผสานลายไทย-ญี่ปุ่นสุดอลังการ เสี่ยต้องจัดให้ โทนสีเข้มดุดัน ใส่เป็นทีมเด่นสะดุดตาทุกงาน',
    features: [
      'ພິມເຕັມຕົວ Full Sublimation ຄຸນນະພາບສູງ',
      'ສີບໍ່ຕົກ ຊັກເຄື່ອງໄດ້ບໍ່ຍັບ',
      'ເນື້ອຜ້ານຸ້ມ ໃສ່ສະບາຍ ບໍ່ຮ້ອນ',
      'ເໝາະສຳລັບເສື້ອທີມງານ, ເສື້ອກຸ່ມ, ເສື້ອອອກທຣິບ'
    ],
    imageMockup: '/images/product-bear.jpg',
    imageFront: '/images/shirt-bear.jpg',
    imageBack: '/images/back-bear.jpg',
    collarType: 'ຄໍມົນ',
    sizes: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', '++'],
    inStock: true,
    featured: true,
    themeColor: '#E63946'
  },
  {
    id: 'truck-pa-thai-039',
    code: 'N26-11-039',
    nameLao: 'ເສື້ອທີມງານ ພິມລາຍ "ທີເດັດປ່າໄທ #ຂອງຫຼິ້ນໄວລຸ້ນ"',
    nameThai: 'เสื้อทีมงานพิมพ์ลาย "ทีเด็ดป่าไทย #ของเล่นวัยรุ่น" สายรถขุด-รถบรรทุก',
    category: 'team',
    categoryLabelLao: 'ເສື້ອທີມງານ',
    categoryLabelThai: 'เสื้อทีมงาน',
    price: 160000,
    priceLabel: '160,000 ກີບ (~260 ฿)',
    descriptionLao: 'ເສື້ອທີມງານສາຍລົດຂຸດ-ລົດບັນທຸກ ທີເດັດປ່າໄທ ໂທນສີຂຽວມິ້ນ-ດຳ ລວດລາຍຄົມຊັດ ຄໍກົມ ໃສ່ເຮັດວຽກຫຼືໃສ່ເປັນທີມລົດໜັກ',
    descriptionThai: 'เสื้อทีมงานสายลุย รถขุด รถบรรทุก รับขุดสระ ถมที่ หิน ดิน ทราย ลายคมชัดระดับ HD โทนสีเขียวมิ้นต์ตัดดำ ใส่ทำงานกลางแจ้งระบายเหงื่อได้ดีเยี่ยม',
    features: [
      'ລາຍລະອຽດກຣາບຟິກລົດຂຸດລະດັບ HD ຄົມຊັດທຸກມຸມ',
      'ເນື້ອຜ້າລະບາຍເຫື່ອດີ ໃສ່ເຮັດວຽກກາງແຈ້ງສະບາຍ',
      'ສີສົດ ທົນທານຕໍ່ແດດ ແລະ ການຊັກ',
      'ສາມາດປ່ຽນເບີໂທ ແລະ ຂໍ້ຄວາມທີມງານໄດ້'
    ],
    imageMockup: '/images/product-truck.jpg',
    imageFront: '/images/shirt-truck.jpg',
    imageBack: '/images/back-truck.jpg',
    collarType: 'ຄໍມົນ',
    sizes: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', '++'],
    inStock: true,
    featured: true,
    themeColor: '#00A896'
  }
];
