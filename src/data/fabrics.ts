export interface FabricItem {
  id: string;
  nameLao: string;
  nameThai: string;
  nameEng: string;
  image: string;
  weight: string;
  highlights: string[];
  descriptionLao: string;
  descriptionThai: string;
  popularForLao: string;
  popularForThai: string;
}

export const FABRICS: FabricItem[] = [
  {
    id: 'fabric-mait-sali',
    nameLao: 'ຜ້າເມັດສາລີ',
    nameThai: 'ผ้าเม็ดสาลี',
    nameEng: 'Corn Grain Knit (Pique)',
    image: '/images/fabric/fabric-02-mait-sali.jpg',
    weight: '155 - 160 ກຣາມ',
    highlights: [
      'ດູດຊຶມຄວາມຮ້ອນຈາກຮ່າງກາຍ',
      'ລະບາຍອາກາດໄດ້ດີຢ້ຽມ',
      'ແຫ້ງໄວ ແລະ ບໍ່ເໝັນອັບ',
      'ສີບໍ່ລອກ ໃຊ້ງານໄດ້ດົນ',
      'ສີສົດໃສ ບໍ່ມີຕາຍສີ'
    ],
    descriptionLao: 'ລວດລາຍເມັດສາລີລະອຽດ ເນື້ອຜ້າມີມິຕິ ຊ່ວຍໃຫ້ອາກາດຖ່າຍເທໄດ້ດີ ໃສ່ສະບາຍ ບໍ່ຕິດຜິວ',
    descriptionThai: 'ทอลายเม็ดข้าวสาลีเนื้อละเอียด ช่วยกระจายอากาศและเหงื่อได้ดีเยี่ยม ไม่แนบเนื้อเวลาเหงื่อออก',
    popularForLao: 'ນິຍົມໃຊ້ເຮັດ: ເສື້ອກິລາບານເຕະ, ເສື້ອແລ່ນ, ເສື້ອໂປໂລຄໍປົກ',
    popularForThai: 'นิยมใช้ทำ: เสื้อกีฬาฟุตบอล, เสื้อวิ่ง, เสื้อโปโลคอปก'
  },
  {
    id: 'fabric-hang-phueng',
    nameLao: 'ຜ້າຮັງເຜິ້ງ',
    nameThai: 'ผ้ารังผึ้ง',
    nameEng: 'Honeycomb Mesh',
    image: '/images/fabric/fabric-03-hang-phueng.jpg',
    weight: '155 - 160 ກຣາມ',
    highlights: [
      'ດູດຊຶມຄວາມຮ້ອນຈາກຮ່າງກາຍ',
      'ໂຄງສ້າງຮັງເຜິ້ງ ລະບາຍລົມດີເລີດ',
      'ແຫ້ງໄວ ແລະ ບໍ່ເໝັນອັບ',
      'ເນື້ອຜ້າຍືດຫຍຸ່ນສູງ',
      'ສີສົດໃສ ບໍ່ມີຕາຍສີ'
    ],
    descriptionLao: 'ໂຄງສ້າງທໍແບບຮັງເຜິ້ງ (Honeycomb) ຊ່ວຍດຶງຄວາມຮ້ອນອອກຈາກຮ່າງກາຍໄດ້ໄວທີ່ສຸດ ນ້ຳໜັກເບົາ',
    descriptionThai: 'โครงสร้างทอรูปรวงผึ้ง ระบายความร้อนและเหงื่อได้รวดเร็วทันใจ สัมผัสนุ่มและระบายลมดีเยี่ยม',
    popularForLao: 'ນິຍົມໃຊ້ເຮັດ: ເສື້ອແຂ່ງຂັນກິລາກາງແຈ້ງ, ເສື້ອກິລາທີມ',
    popularForThai: 'นิยมใช้ทำ: เสื้อแข่งขันกีฬากลางแจ้ง, เสื้อกีฬาสำหรับแข่งจริง'
  },
  {
    id: 'fabric-dao-krajai',
    nameLao: 'ຜ້າດາວກະຈາຍ',
    nameThai: 'ผ้าดาวกระจาย',
    nameEng: 'Starburst Eyelet Mesh',
    image: '/images/fabric/fabric-04-dao-krajai.jpg',
    weight: '155 - 160 ກຣາມ',
    highlights: [
      'ລາຍດາວກະຈາຍລະອຽດ',
      'ລະບາຍອາກາດໄດ້ດີ',
      'ແຫ້ງໄວ ແລະ ບໍ່ເໝັນອັບ',
      'ຄວາມໜາ 155-160 ກຣາມ',
      'ສີບໍ່ລອກ ໃຊ້ງານໄດ້ດົນ'
    ],
    descriptionLao: 'ມີລວດລາຍຮູລະບາຍອາກາດຮູບດາວກະຈາຍກະຈາຍທົ່ວຜືນ ຜ້າເບົາ ໃສ່ສະບາຍ ບໍ່ອັບຊື້ນ',
    descriptionThai: 'มีรูทอระบายอากาศขนาดเล็กรูปดาวกระจายทั่วผืนผ้า ให้ความโปร่งสบาย น้ำหนักเบา คล่องตัว',
    popularForLao: 'ນິຍົມໃຊ້ເຮັດ: ເສື້ອແລ່ນມາຣາທອນ, ເສື້ອອອກກຳລັງກາຍ',
    popularForThai: 'นิยมใช้ทำ: เสื้อวิ่งมาราธอน, เสื้อฟิตเนสออกกำลังกาย'
  },
  {
    id: 'fabric-micro',
    nameLao: 'ຜ້າໄມໂຄຣ',
    nameThai: 'ผ้าไมโคร',
    nameEng: 'Micro Polyester Smooth',
    image: '/images/fabric/fabric-05-micro.jpg',
    weight: '155 - 160 ກຣາມ',
    highlights: [
      'ເນື້ອຜ້າລຽບນຽນ ນຸ້ມສະບາຍ',
      'ພິມລາຍຄົມຊັດທີ່ສຸດ',
      'ແຫ້ງໄວ ແລະ ບໍ່ເໝັນອັບ',
      'ບໍ່ຍັບ ບໍ່ຕ້ອງລີດ',
      'ສີສົດໃສ ບໍ່ມີຕາຍສີ'
    ],
    descriptionLao: 'ຜ້າໄມໂຄຣລຽບ ພື້ນຜິວນຽນລະອຽດ ໃຫ້ງານພິມ Sublimation ອອກມາສີສົດແລະຄົມຊັດລະດັບສູງສຸດ',
    descriptionThai: 'เนื้อผ้าเรียบเนียนระดับพรีเมียม สกรีนลายกราฟิกคมชัดที่สุด สีสันโดดเด่น ไม่ยับ ไม่ต้องรีด',
    popularForLao: 'ນິຍົມໃຊ້ເຮັດ: ເສື້ອທີມງານ, ເສື້ອພິມລາຍກຣາບຟິກ, ເສື້ອອີເວັ້ນ',
    popularForThai: 'นิยมใช้ทำ: เสื้อทีมงาน, เสื้อกราฟิกลวดลายจัดเต็ม, เสื้ออีเวนต์'
  },
  {
    id: 'fabric-nike',
    nameLao: 'ຜ້າໄນກີ້',
    nameThai: 'ผ้าไนกี้',
    nameEng: 'Pro Athletic Weave (Nike Style)',
    image: '/images/fabric/fabric-06-nike.jpg',
    weight: '155 - 160 ກຣາມ',
    highlights: [
      'ມາດຕະຖານຜ້າແບຣນກິລາລະດັບໂລກ',
      'ດູດຊຶມຄວາມຮ້ອນຈາກຮ່າງກາຍ',
      'ລະບາຍອາກາດໄດ້ດີ',
      'ສີບໍ່ລອກ ໃຊ້ງານໄດ້ດົນ',
      'ສີສົດໃສ ບໍ່ມີຕາຍສີ'
    ],
    descriptionLao: 'ໂຄງສ້າງເສັ້ນໄຍແບບສະປອດແບຣນດັງ ກະຊັບຮູບຮ່າງ ທົນທານ ໃສ່ຫຼິ້ນກິລາໜັກໆໄດ້ສະບາຍ',
    descriptionThai: 'โครงสร้างการทอเกรดเดียวกับแบรนด์กีฬาระดับสากล ยืดหยุ่น ทนทาน คืนรูปได้ดีเยี่ยม',
    popularForLao: 'ນິຍົມໃຊ້ເຮັດ: ເສື້ອກິລາບານເຕະມືອາຊີບ, ເສື້ອບານບ້ວງ',
    popularForThai: 'นิยมใช้ทำ: เสื้อแข่งขันระดับโปร, เสื้อทีมฟุตบอลและบาสเกตบอล'
  },
  {
    id: 'fabric-leow-khuang',
    nameLao: 'ຜ້າລີ້ວຂວາງ',
    nameThai: 'ผ้าลิ้วขวาง',
    nameEng: 'Horizontal Rib Weave',
    image: '/images/fabric/fabric-07-leow-khuang.jpg',
    weight: '155 - 160 ກຣາມ',
    highlights: [
      'ລາຍລີ້ວຂວາງມີມິຕິ',
      'ດູດຊຶມຄວາມຮ້ອນຈາກຮ່າງກາຍ',
      'ລະບາຍອາກາດໄດ້ດີ',
      'ແຫ້ງໄວ ແລະ ບໍ່ເໝັນອັບ',
      'ສີບໍ່ລອກ ໃຊ້ງານໄດ້ດົນ'
    ],
    descriptionLao: 'ມີລວດລາຍແຖບລີ້ວຂວາງໃນເນື້ອຜ້າ ເພີ່ມຄວາມຫຼູຫຼາ ແລະ ຍືດຫຍຸ່ນສູງ ໃສ່ແລ້ວເບິ່ງສະມາດ',
    descriptionThai: 'ลวดลายริ้วขวางในเนื้อผ้า เพิ่มมิติความหรูหราพรีเมียม สวมใส่สบาย ยืดหยุ่นดี',
    popularForLao: 'ນິຍົມໃຊ້ເຮັດ: ເສື້ອໂປໂລທີມງານ, ເສື້ອອົງກອນ, ເສື້ອກິລາກອລ໌ຟ',
    popularForThai: 'นิยมใช้ทำ: เสื้อโปโลคอปกองค์กร, เสื้อพนักงาน, เสื้อกอล์ฟ'
  },
  {
    id: 'fabric-khao-san',
    nameLao: 'ຜ້າເມັດເຂົ້າສານ',
    nameThai: 'ผ้าเม็ดข้าวสาร',
    nameEng: 'Rice Grain Texture',
    image: '/images/fabric/fabric-08-khao-san.jpg',
    weight: '155 - 160 ກຣາມ',
    highlights: [
      'ລາຍເມັດເຂົ້າສານເອກະລັກສະເພາະ',
      'ດູດຊຶມຄວາມຮ້ອນຈາກຮ່າງກາຍ',
      'ລະບາຍອາກາດໄດ້ດີ',
      'ແຫ້ງໄວ ແລະ ບໍ່ເໝັນອັບ',
      'ສີສົດໃສ ບໍ່ມີຕາຍສີ'
    ],
    descriptionLao: 'ເນື້ອຜ້າທໍລາຍເມັດເຂົ້າສານ ລະບາຍເຫື່ອໄດ້ໄວ ບໍ່ຕິດໂຕ ຊັກງ່າຍ ແຫ້ງໄວທີ່ສຸດ',
    descriptionThai: 'ทอลายเม็ดข้าวสารเอกลักษณ์เฉพาะ ระบายเหงื่อเร็ว ไม่ติดตัว ซักง่ายแห้งไว ทนทาน',
    popularForLao: 'ນິຍົມໃຊ້ເຮັດ: ເສື້ອທີມງານສາຍລຸຍ, ເສື້ອຊ່າງ, ເສື້ອກິລາທົ່ວໄປ',
    popularForThai: 'นิยมใช้ทำ: เสื้อทีมงานสายลุย, เสื้อกิจกรรมกลางแจ้ง, เสื้อกีฬา'
  }
];

export const FABRIC_PRICE_INFO = {
  roundNeck: '110,000 ກີບ/ຜືນ',
  collar: '130,000 ກີບ/ຜືນ',
  collarLongSleeve: '145,000 ກີບ/ຜືນ',
  extraLargeNote: 'ສຳລັບ Size 3XL ຂຶ້ນໄປ ບວກເພີ່ມ 22,000 Kip/ຜືນ'
};
