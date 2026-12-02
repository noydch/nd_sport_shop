import { ModelLook } from '../types';
import { PRODUCTS } from './products';

export const MODEL_LOOKS: ModelLook[] = [
  {
    id: 'look-kingkong',
    code: 'LOOK 01',
    lookTitleLao: 'KINGKONG FC Matchday',
    lookTitleThai: 'KINGKONG FC Matchday ชุดกีฬาแข่งขัน',
    subtitle: 'ເສື້ອກິລາບານເຕະຄໍວີ + ໂສ້ງຂາສັ້ນ ND Sport',
    modelImage: '/images/model-kingkong.png',
    product: PRODUCTS[0],
    badge: 'BEST SELLER',
    accentColor: '#D91B79',
    hotspots: [
      {
        id: 'spot-jersey-1',
        x: 48,
        y: 28,
        titleLao: 'ເສື້ອກິລາ KINGKONG FC (N2026-11-N018)',
        titleThai: 'เสื้อกีฬา KINGKONG FC (N2026-11-N018)',
        subtitle: '150,000 ກີບ • ຄໍວີສະປອດ',
        productId: 'kingkong-fc-018'
      },
      {
        id: 'spot-shorts-1',
        x: 45,
        y: 53,
        titleLao: 'ໂສ້ງກິລາຂາສັ້ນ ND SPORT',
        titleThai: 'กางเกงกีฬาขาสั้น ND SPORT',
        subtitle: 'ຜ້າ Micro Stretch ນ້ຳໜັກເບົາ',
        productId: 'kingkong-fc-018'
      },
      {
        id: 'spot-socks-1',
        x: 38,
        y: 84,
        titleLao: 'ຖົງຕີນກິລາ ND Pro Cushion',
        titleThai: 'ถุงเท้ากีฬา ND Pro Cushion',
        subtitle: 'ຜ້າ Cotton Spandex ກະຊັບຂໍ້ຕີນ',
      },
      {
        id: 'spot-shoes-1',
        x: 36,
        y: 93,
        titleLao: 'Sneakers Sport Retro',
        titleThai: 'Sneakers Sport Retro',
        subtitle: 'ຮອງເທົ້າກິລາ Street Sport',
      }
    ]
  },
  {
    id: 'look-vectory',
    code: 'LOOK 02',
    lookTitleLao: 'VECTORY EAGLES Pro Style',
    lookTitleThai: 'VECTORY EAGLES Pro Style เสื้อกีฬาขาว-น้ำเงิน',
    subtitle: 'ເສື້ອກິລາແລ່ນແລະບານເຕະ ໂທນສີຂາວຕັດນ້ຳເງິນ',
    modelImage: '/images/model-vectory.png',
    product: PRODUCTS[1],
    badge: 'NEW ARRIVAL',
    accentColor: '#0B3B95',
    hotspots: [
      {
        id: 'spot-jersey-2',
        x: 48,
        y: 28,
        titleLao: 'ເສື້ອກິລາ VECTORY EAGLES (N2026-11-N009)',
        titleThai: 'เสื้อกีฬา VECTORY EAGLES (N2026-11-N009)',
        subtitle: '150,000 ກີບ • ໂທນຂາວ-ນ້ຳເງິນ',
        productId: 'vectory-eagles-009'
      },
      {
        id: 'spot-shorts-2',
        x: 45,
        y: 53,
        titleLao: 'ໂສ້ງກິລາຂາສັ້ນ ND SPORT',
        titleThai: 'กางเกงกีฬาขาสั้น ND SPORT สีดำตัดโลโก้ขาว',
        subtitle: 'ຜ້າ Micro Stretch นุ่มสบาย',
        productId: 'vectory-eagles-009'
      },
      {
        id: 'spot-shoes-2',
        x: 36,
        y: 93,
        titleLao: 'Sneakers Pro Court',
        titleThai: 'Sneakers Pro Court',
        subtitle: 'รองเท้ากีฬาคุมโทนขาว-เทา-ดำ',
      }
    ]
  },
  {
    id: 'look-bear',
    code: 'LOOK 03',
    lookTitleLao: 'ເສ່ຍຕ້ອງຈັດໃຫ້ Street Sublimation',
    lookTitleThai: 'เสี่ยต้องจัดให้ Street Sublimation เสื้อทีมงาน',
    subtitle: 'ເສື້ອທີມງານພິມລາຍກຣາບຟິກຫມີ Street Art',
    modelImage: '/images/model-bear.png',
    product: PRODUCTS[2],
    badge: 'HOT TREND',
    accentColor: '#E63946',
    hotspots: [
      {
        id: 'spot-jersey-3',
        x: 48,
        y: 28,
        titleLao: 'ເສື້ອທີມງານ ເສ່ຍຕ້ອງຈັດໃຫ້ (N26-11-041)',
        titleThai: 'เสื้อทีมงาน เสี่ยต้องจัดให้ (N26-11-041)',
        subtitle: '160,000 ກີບ • พิมพ์ลายเต็มตัว',
        productId: 'bear-siatong-041'
      },
      {
        id: 'spot-shorts-3',
        x: 45,
        y: 53,
        titleLao: 'ໂສ້ງຂາສັ້ນ Street Sport',
        titleThai: 'กางเกงขาสั้น Street Sport',
        subtitle: 'ลุคสตรีทแมตช์ง่าย',
        productId: 'bear-siatong-041'
      }
    ]
  },
  {
    id: 'look-truck',
    code: 'LOOK 04',
    lookTitleLao: 'ທີເດັດປ່າໄທ Heavy Machine Edition',
    lookTitleThai: 'ทีเด็ดป่าไทย Heavy Machine Edition สายลุย',
    subtitle: 'ເສື້ອທີມງານສາຍລົດຂຸດ-ລົດບັນທຸກ ໂທນສີຂຽວມິ້ນ',
    modelImage: '/images/model-truck.png',
    product: PRODUCTS[3],
    badge: 'POPULAR TEAM',
    accentColor: '#00A896',
    hotspots: [
      {
        id: 'spot-jersey-4',
        x: 48,
        y: 28,
        titleLao: 'ເສື້ອທີມງານ ທີເດັດປ່າໄທ (N26-11-039)',
        titleThai: 'เสื้อทีมงาน ทีเด็ดป่าไทย (N26-11-039)',
        subtitle: '160,000 ກີບ • สายรถขุด-รถบรรทุก',
        productId: 'truck-pa-thai-039'
      },
      {
        id: 'spot-shorts-4',
        x: 45,
        y: 53,
        titleLao: 'ໂສ້ງຂາສັ້ນ ND Sportwear',
        titleThai: 'กางเกงขาสั้น ND Sportwear',
        subtitle: 'ผ้าแห้งไวใส่ลุยงานได้ทั้งวัน',
        productId: 'truck-pa-thai-039'
      }
    ]
  }
];
