export type Language = 'lo' | 'th' | 'en' | 'zh';

export interface LanguageOption {
  code: Language;
  label: string;
  flag: string;
  shortLabel: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'lo', label: 'ພາສາລາວ', flag: '🇱🇦', shortLabel: 'ລາວ' },
  { code: 'th', label: 'ภาษาไทย', flag: '🇹🇭', shortLabel: 'ไทย' },
  { code: 'en', label: 'English', flag: '🇬🇧', shortLabel: 'EN' },
  { code: 'zh', label: '中文', flag: '🇨🇳', shortLabel: '中文' },
];

export const TRANSLATIONS = {
  topBar: {
    announcement: {
      lo: 'ຮັບອອກແບບ ແລະ ຜະລິດເສື້ອພິມລາຍທຸກຊະນິດ • ຜ້າຄຸນນະພາບສູງ ລະບາຍອາກາດດີ',
      th: 'รับออกแบบและผลิตเสื้อพิมพ์ลายทุกชนิด • ผ้าคุณภาพสูง ระบายอากาศได้ดีเยี่ยม',
      en: 'Custom Sublimation Sportswear & Teamwear • High Breathability Premium Fabric',
      zh: '专业数码热升华运动服与团队服装定制 • 高品质透气面料'
    },
    delivery: {
      lo: 'ອອກແບບໄດ້ຕາມໃຈ',
      th: 'ออกแบบได้ตามใจ',
      en: 'Customizable Design',
      zh: '随心定制设计'
    }
  },
  nav: {
    hero: { lo: 'ໜ້າຫຼັກ', th: 'หน้าแรก', en: 'Home', zh: '首页' },
    products: { lo: 'ສິນຄ້າ', th: 'สินค้า', en: 'Products', zh: '产品' },
    fabric: { lo: 'ປະເພດຜ້າ', th: 'ประเภทผ้า', en: 'Fabrics', zh: '面料' },
    about: { lo: 'ກ່ຽວກັບ', th: 'เกี่ยวกับ', en: 'About', zh: '关于' },
    contact: { lo: 'ຕິດຕໍ່', th: 'ติดต่อ', en: 'Contact', zh: '联系' },
    slogan: {
      lo: 'ອອກແບບແລະຜະລິດເສື້ອພິມລາຍ • ເສື້ອກິລາ & ທີມງານ',
      th: 'ออกแบบและผลิตเสื้อพิมพ์ลาย • เสื้อกีฬา & ทีมงาน',
      en: 'Custom Sublimation Apparel • Sports & Teamwear',
      zh: '数码印花定制 • 运动服与队服制造'
    }
  },
  hero: {
    badge: {
      lo: 'Interactive Lookbook • ລອງເບິ່ງລຸກຈິງ',
      th: 'Interactive Lookbook • ลองดูลุคจริง',
      en: 'Interactive Lookbook • Try The Look',
      zh: '互动型录 • 真实穿搭效果'
    },
    title: 'TRY THE LOOK. ND SPORTWEAR',
    subtitle: {
      lo: 'ປັດເລື່ອນເບິ່ງລຸກນາຍແບບຕົວຈິງ • ກົດເລືອກຊິ້ນສ່ວນທີ່ສົນໃຈ',
      th: 'ปัดเลื่อนชมนายแบบพร้อมชุดพิมพ์ลายและกดเลือกชิ้นส่วนที่สนใจ',
      en: 'Swipe through model looks and tap hotspots to inspect pieces',
      zh: '滑动浏览模特造型，轻点标签查看各部件详情'
    },
    swipeHint: {
      lo: '👈 ປັດຊ້າຍ/ຂວາ ເພື່ອປ່ຽນລຸກ 👉',
      th: '👈 ปัดซ้าย/ขวา เพื่อเปลี่ยนลุค 👉',
      en: '👈 Swipe left / right to change look 👉',
      zh: '👈 左右滑动切换造型 👉'
    },
    inThisLook: {
      lo: 'ລາຍການເສື້ອໃນລຸກນີ້:',
      th: 'สินค้าในลุคนี้:',
      en: 'In This Look:',
      zh: '本款搭配单品：'
    },
    viewDetails: {
      lo: 'ເບິ່ງລາຍລະອຽດ & ຕາຕະລາງໄຊສ໌',
      th: 'ดูรายละเอียด & ตารางไซส์',
      en: 'View Details & Size Chart',
      zh: '查看详情与尺码表'
    },
    orderThisLook: {
      lo: 'ສັ່ງຜະລິດລຸກນີ້ (WhatsApp)',
      th: 'สั่งผลิตลุคนี้ (WhatsApp)',
      en: 'Order This Look (WhatsApp)',
      zh: 'WhatsApp 订制此款'
    },
    collar: { lo: 'ຄໍເສື້ອ', th: 'คอเสื้อ', en: 'Collar', zh: '领型' },
    sizeRange: { lo: 'ໄຊສ໌: XS - 5XL++', th: 'ไซส์: XS - 5XL++', en: 'Sizes: XS - 5XL++', zh: '尺码: XS - 5XL++' },
    chooseLook: {
      lo: 'ເລືອກລຸກທີ່ຕ້ອງການເບິ່ງ (4 ລຸກຍອດນິຍົມ):',
      th: 'เลือกลุคที่ต้องการชม (4 ลุคยอดนิยม):',
      en: 'Select a Look (4 Featured Looks):',
      zh: '选择造型（4款精选推荐）：'
    },
    viewAllProducts: {
      lo: 'ເບິ່ງແຄັດຕາລັອກສິນຄ້າທັງໝົດ',
      th: 'ดูแคตตาล็อกสินค้าทั้งหมด',
      en: 'View All Products',
      zh: '查看全部产品目录'
    }
  },
  catalog: {
    badge: {
      lo: 'ໝວດໝູ່ສິນຄ້າ',
      th: 'หมวดหมู่สินค้า',
      en: 'Categories',
      zh: '商品分类'
    },
    title: {
      lo: 'ເລືອກປະເພດເສື້ອພິມລາຍ',
      th: 'เลือกประเภทเสื้อพิมพ์ลาย',
      en: 'Select Apparel Category',
      zh: '选择定制服装类型'
    },
    categories: {
      all: { lo: 'ທັງໝົດ', th: 'ทั้งหมด', en: 'All', zh: '全部' },
      sports: { lo: 'ເສື້ອກິລາ', th: 'เสื้อกีฬา', en: 'Sports', zh: '运动球衣' },
      team: { lo: 'ເສື້ອທີມງານ', th: 'เสื้อทีมงาน', en: 'Teamwear', zh: '团队队服' }
    },
    priceLabel: { lo: 'ລາຄາຜະລິດ:', th: 'ราคาผลิต:', en: 'Price:', zh: '定制价格：' },
    freeNameNumber: { lo: 'ພິມຊື່&ເບີຟຣີ', th: 'พิมพ์ชื่อ&เบอร์ฟรี', en: 'Free Name & No.', zh: '免费印号印字' },
    sizeTableBtn: { lo: 'ຕາຕະລາງໄຊສ໌', th: 'ตารางไซส์', en: 'Size Chart', zh: '尺码表' },
    orderBtn: { lo: 'ສັ່ງຜະລິດ', th: 'สั่งผลิต', en: 'Order Now', zh: '立即订购' },
    viewZoom: { lo: 'ກົດເພື່ອຂະຫຍາຍ', th: 'กดเพื่อขยาย', en: 'Click to Zoom', zh: '点击放大查看' },
    fabricHighlight: {
      lo: 'ເນື້ອຜ້າດີ ລະບາຍອາກາດ',
      th: 'เนื้อผ้าดี ระบายอากาศ',
      en: 'High-quality breathable fabric',
      zh: '优质透气面料'
    },
    customBannerTitle: {
      lo: 'ຕ້ອງການສັ່ງຜະລິດລາຍພິເສດ ຫຼື ປັບແຕ່ງສີຕາມໃຈ?',
      th: 'ต้องการสั่งผลิตลายพิเศษ หรือปรับแต่งสีตามใจ?',
      en: 'Need a custom design or custom colorway?',
      zh: '需要特殊定制图案或自选配色？'
    },
    customBannerSub: {
      lo: 'ທີມງານ ND SPORTWEAR ພ້ອມອອກແບບໃຫ້ໃໝ່ຟຣີ ບໍ່ມີຄ່າໃຊ້ຈ່າຍເພີ່ມເຕີມ',
      th: 'ทีมงาน ND SPORTWEAR พร้อมออกแบบให้ใหม่ฟรี ไม่มีค่าใช้จ่ายเพิ่มเติม',
      en: 'ND SPORTWEAR design team will create mockups for free with zero design fees',
      zh: 'ND SPORTWEAR 专业设计团队免费为您量身定制设计'
    },
    customBannerBtn: {
      lo: 'ສັ່ງຜະລິດລາຍໃໝ່ (WhatsApp)',
      th: 'สั่งผลิตลายใหม่ (WhatsApp)',
      en: 'Request Custom Design (WhatsApp)',
      zh: '联系定制新图案 (WhatsApp)'
    }
  },
  fabric: {
    badge: { lo: 'ປະເພດຜ້າ', th: 'ประเภทผ้า', en: 'Fabric Selection', zh: '面料种类' },
    title: {
      lo: 'ປະເພດຜ້າພິມລາຍ ND SPORTWEAR',
      th: 'ประเภทผ้าพิมพ์ลาย ND SPORTWEAR',
      en: 'ND SPORTWEAR Premium Fabrics',
      zh: 'ND SPORTWEAR 热升华印花面料'
    },
    subtitle: {
      lo: 'ເລືອກເນື້ອຜ້າທີ່ເໝາະສົມກັບການໃຊ້ງານ • ເນື້ອຜ້າຄຸນນະພາບສູງ ຄວາມໜາ 155-160 ກຣາມ ລະບາຍອາກາດດີຢ້ຽມ',
      th: 'เลือกเนื้อผ้าที่เหมาะสมกับการใช้งาน • เนื้อผ้าคุณภาพสูง ความหนา 155-160 กรัม ระบายอากาศได้ดีเยี่ยม',
      en: 'Choose the ideal fabric for your activity • High performance 155-160 GSM breathable textiles',
      zh: '按需选择最合适的功能面料 • 155-160克高品质极致透气排汗'
    },
    priceStandard: {
      lo: 'ມາດຕະຖານລາຄາຜະລິດ:',
      th: 'มาตรฐานราคาผลิต:',
      en: 'Production Pricing:',
      zh: '定制价格标准：'
    },
    roundNeck: {
      lo: '• ຄໍກົມ / ຄໍວີ ທົ່ວໄປ:',
      th: '• คอกลม / คอวี ทั่วไป:',
      en: '• Crew / V-Neck:',
      zh: '• 普通圆领 / V领：'
    },
    collar: {
      lo: '• ຄໍປົກ (ໂປໂລ):',
      th: '• คอปก (โปโล):',
      en: '• Polo Collar:',
      zh: '• 翻领 Polo：'
    },
    collarLongSleeve: {
      lo: '• ຄໍປົກແຂນຍາວ:',
      th: '• คอปกแขนยาว:',
      en: '• Long Sleeve Polo:',
      zh: '• 长袖翻领 Polo：'
    },
    viewFull: { lo: 'ເບິ່ງພາບເຕັມ', th: 'ดูภาพเต็ม', en: 'View Full', zh: '查看全图' },
    selectFabric: { lo: 'ເລືອກຜ້ານີ້', th: 'เลือกผ้านี้', en: 'Select Fabric', zh: '选用此面料' },
    notSureTitle: {
      lo: 'ບໍ່ແນ່ໃຈວ່າຄວນເລືອກຜ້າແບບໃດໃຫ້ເໝາະສົມກັບທີມຂອງທ່ານ?',
      th: 'ไม่แน่ใจว่าควรเลือกผ้าแบบไหนให้เหมาะสมกับทีมของคุณ?',
      en: 'Not sure which fabric suits your team best?',
      zh: '不确定哪种面料最适合您的团队？'
    },
    notSureSub: {
      lo: 'ຕິດຕໍ່ຫາເຮົາເພື່ອຮັບຄຳແນະນຳເລືອກເນື້ອຜ້າ ຫຼື ຂໍເບິ່ງຕົວຢ່າງຜ້າຕົວຈິງໄດ້ຟຣີ',
      th: 'ติดต่อหาเราเพื่อรับคำแนะนำเลือกเนื้อผ้า หรือขอดูตัวอย่างผ้าตัวจริงได้ฟรี',
      en: 'Contact us for fabric guidance or free physical fabric swatches',
      zh: '欢迎随时联系我们获取面料建议或免费样品'
    },
    consultBtn: {
      lo: 'ປຶກສາເລື່ອງເນື້ອຜ້າ (WhatsApp)',
      th: 'ปรึกษาเรื่องเนื้อผ้า (WhatsApp)',
      en: 'Fabric Consultation (WhatsApp)',
      zh: '面料咨询 (WhatsApp)'
    }
  },
  modal: {
    mockupFull: { lo: 'Mockup ເຕັມ (ໜ້າ-ຫຼັງ)', th: 'Mockup เต็ม (หน้า-หลัง)', en: 'Full Mockup (Front & Back)', zh: '前后效果总览' },
    frontView: { lo: 'ດ້ານໜ້າ', th: 'ด้านหน้า', en: 'Front', zh: '正面' },
    backView: { lo: 'ດ້ານຫຼັງ', th: 'ด้านหลัง', en: 'Back', zh: '背面' },
    standardGuaranteed: {
      lo: 'ມາດຕະຖານໂຮງງານ ND SPORTWEAR',
      th: 'มาตรฐานโรงงาน ND SPORTWEAR',
      en: 'ND SPORTWEAR Factory Quality',
      zh: 'ND SPORTWEAR 原厂品质保证'
    },
    bullet1: {
      lo: '• ຮັບອອກແບບ ແລະ ຜະລິດເສື້ອພິມລາຍເຕັມໂຕ ບໍ່ຈຳກັດສີ',
      th: '• รับออกแบบและผลิตเสื้อพิมพ์ลายเต็มตัว ไม่จำกัดสี',
      en: '• Full custom sublimation with unlimited color variations',
      zh: '• 全件数码热升华，不限颜色数量'
    },
    bullet2: {
      lo: '• ເນື້ອຜ້າຄຸນນະພາບດີ ແລະ ລະບາຍອາກາດໄດ້ດີຢ້ຽມ',
      th: '• เนื้อผ้าคุณภาพดี และระบายอากาศได้ดีเยี่ยม',
      en: '• Premium breathable quick-dry sport fabric',
      zh: '• 进口速干透气面料，亲肤舒适'
    },
    sizeChartTitle: {
      lo: 'ຕາຕະລາງໄຊສ໌ (SIZE CHART - ນິ້ວ):',
      th: 'ตารางไซส์ (SIZE CHART - นิ้ว):',
      en: 'SIZE CHART (Inches):',
      zh: '尺码对照表（英寸）：'
    },
    selectYourSize: {
      lo: 'ເລືອກໄຊສ໌ທີ່ຕ້ອງການ',
      th: 'เลือกไซส์ที่ต้องการ',
      en: 'Select your size',
      zh: '选择尺码'
    },
    customNameLabel: {
      lo: 'ຊື່ນັກກິລາ / ທີມ:',
      th: 'ชื่อนักกีฬา / ทีม:',
      en: 'Player / Team Name:',
      zh: '球员/球队名称：'
    },
    customNamePlaceholder: {
      lo: 'ຕົວຢ່າງ: ND PLAYER',
      th: 'ตัวอย่าง: ND PLAYER',
      en: 'e.g. ND PLAYER',
      zh: '例如: ND PLAYER'
    },
    customNumberLabel: {
      lo: 'ເບີຫຼັງເສື້ອ:',
      th: 'เบอร์หลังเสื้อ:',
      en: 'Jersey Number:',
      zh: '球衣号码：'
    },
    customNumberPlaceholder: {
      lo: 'ຕົວຢ່າງ: 10, 25, 49',
      th: 'ตัวอย่าง: 10, 25, 49',
      en: 'e.g. 10, 25, 49',
      zh: '例如: 10, 25, 49'
    },
    quantityLabel: {
      lo: 'ຈຳນວນ (ໂຕ):',
      th: 'จำนวน (ตัว):',
      en: 'Quantity (pcs):',
      zh: '数量（件）：'
    },
    orderButton: {
      lo: 'ສັ່ງຜະລິດຜ່ານ WhatsApp (020 5887 2883)',
      th: 'สั่งผลิตผ่าน WhatsApp (020 5887 2883)',
      en: 'Order via WhatsApp (020 5887 2883)',
      zh: '通过 WhatsApp 订制 (020 5887 2883)'
    }
  },
  floatingButton: {
    lo: 'ສັ່ງຜະລິດດ່ວນ 020 5887 2883',
    th: 'สั่งผลิตด่วน 020 5887 2883',
    en: 'Fast Order: 020 5887 2883',
    zh: '快速定制 020 5887 2883'
  }
};
