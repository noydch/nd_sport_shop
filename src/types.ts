export type CategoryId = 'all' | 'sports' | 'team';

export interface Category {
  id: CategoryId;
  nameLao: string;
  nameThai: string;
  count: number;
}

export interface SizeChartItem {
  size: string;
  chestInch: number;
  lengthInch?: number;
}

export type CollarCategory = 'all' | 'regular' | 'polo';

export interface CollarOption {
  id: 'regular' | 'polo' | string;
  nameLao: string;
  nameThai: string;
  description?: string;
  sortOrder?: number;
}

export interface AutoReplyRule {
  id: string;
  keywords: string[];
  replyText: string;
  isActive: boolean;
}

export interface Store {
  id: string;
  slug: string;
  name: string;
  logoUrl?: string;
  whatsapp?: string;
  facebookUrl?: string;
  tiktokUrl?: string;
  themeColor?: string;
  isActive: boolean;
  fbPageId?: string;
  fbBotPlan?: '1m' | '3m' | '6m' | '1y' | 'lifetime';
  fbBotExpiresAt?: string;
  fbPageName?: string;
  fbPagePicture?: string;
  fbPageAccessToken?: string;
  fbVerifyToken?: string;
  fbAutoReplyEnabled?: boolean;
  fbAutoReplyRules?: AutoReplyRule[];
  fbDefaultFallbackText?: string;
  fbFirstMessageEnabled?: boolean;
  fbQuickReplies?: { title: string; payload: string }[];
  fbQuickRepliesEnabled?: boolean;
  fbCommentAutoReplyEnabled?: boolean;
  fbCommentReplyText?: string;
  fbCommentTemplates?: { id: string; title: string; text: string }[];
  createdAt?: string;
}

export interface Product {
  id: string;
  code: string;
  nameLao: string;
  nameThai: string;
  category: CategoryId;
  categoryLabelLao: string;
  categoryLabelThai: string;
  price: number;
  priceLabel: string;
  descriptionLao: string;
  descriptionThai: string;
  features: string[];
  imageMockup: string;
  imageFront: string;
  imageBack: string;
  imageModel?: string;
  extraImages?: string[];
  collarType: 'ຄໍທຳມະດາ' | 'ຄໍປົກ' | string;
  sizes: string[];
  inStock: boolean;
  featured: boolean;
  themeColor: string;
}

export interface Hotspot {
  id: string;
  x: number; // percentage from left
  y: number; // percentage from top
  titleLao: string;
  titleThai: string;
  subtitle: string;
  productId?: string;
}

export interface ModelLook {
  id: string;
  code: string;
  lookTitleLao: string;
  lookTitleThai: string;
  subtitle: string;
  modelImage: string;
  product: Product;
  productId?: string;
  badge: string;
  accentColor: string;
  hotspots: Hotspot[];
  createdAt?: string;
}

export type OrderStatus = 'pending' | 'in_production' | 'ready' | 'delivered' | 'cancelled';
export type PaymentStatus = 'unpaid' | 'partial' | 'paid';

export interface OrderSizeItem {
  size: string;
  quantity: number;
}

export interface OrderPriceItem {
  id: string;
  label: string;
  collarType?: string;
  sleeveType?: 'short' | 'long';
  sizes?: OrderSizeItem[];
  quantity: number;
  unitPrice: number;
  costPrice: number;
}

export interface OrderFreeItem {
  id: string;
  collarType: string;
  size: string;
  quantity: number;
  costPrice: number;
}

export interface Order {
  id: string;
  orderNumber: string; // e.g. "ND-2026-001"
  customerName: string; // ຊື່ລູກຄ້າ ຫຼື ຊື່ທີມ (Customer or Team Name)
  customerFacebook?: string; // ຊື່ Facebook / ເຟສບຸກ (Optional)
  customerPhone: string;
  customerWhatsApp?: string;
  customerAddress?: string;

  // Product Details
  productId?: string;
  productCode: string;
  productName: string;
  collarType: string;
  sleeveType?: 'short' | 'long';
  fabricType?: string;
  sizes: OrderSizeItem[];
  paidQuantity?: number; // ຈຳນວນສັ່ງຊື້ທີ່ຄິດໄລ່ເງິນ (Paid Quantity)
  freeQuantity?: number; // ຈຳນວນແຖມຟຣີ ບໍ່ຄິດໄລ່ເງິນ (Bonus/Free Quantity)
  freeItems?: OrderFreeItem[];
  totalQuantity: number; // ຈຳນວນຜະລິດທັງໝົດ = paid + free (Total to produce/deliver)

  // Customization
  customDetails?: string; // Names, numbers, logo requests

  // Financials (in Lao Kip)
  unitPrice: number;
  costPrice?: number;
  plusSizeFee?: number;
  priceItems?: OrderPriceItem[];
  totalAmount: number;
  depositAmount: number;
  remainingAmount: number; // = totalAmount - depositAmount
  paymentStatus: PaymentStatus;

  // Timeline
  orderDate: string; // YYYY-MM-DD
  productionDate?: string; // วันที่ส่งผลิต
  deliveryDate?: string; // วันที่ลูกค้าจะรับของ

  // Status & Notes
  status: OrderStatus;
  notes?: string;
  images?: string[]; // ຮູບພາບແນບອໍເດີ (Mockup, Slip, Artwork Proofs)
  promotionId?: string; // ລະຫັດໂປຣໂມຊັ່ນທີ່ເລືອກໃຊ້
  promotionName?: string; // ຊື່ໂປຣໂມຊັ່ນທີ່ເລືອກໃຊ້
  createdAt: string;
  updatedAt: string;
}

export interface Promotion {
  id: string;
  name: string; // e.g. "ໂປຣ 15 ແຖມ 2", "ໂປຣ 10 ແຖມ 1"
  description?: string; // e.g. "ສັ່ງ 15 ໂຕ ແຖມຟຣີ 2 ໂຕ! ສັ່ງ 30 ແຖມ 4, ສັ່ງ 45 ແຖມ 6"
  buyQuantity: number; // e.g. 15, 10 (ຈຳນວນສັ່ງຊື້ຂັ້ນຕ່ຳ)
  freeQuantity: number; // e.g. 2, 1 (ຈຳນວນແຖມຟຣີຕໍ່ຮອບ)
  isStepMultiplier: boolean; // true = ຄູນຕາມຂັ້ນ (15->2, 30->4, 45->6...)
  isActive: boolean; // ເປີດ / ປິດ ໃຊ້ງານ
  showOnWebsite: boolean; // ສະແດງປ້າຍໂປຣໂມຊັ່ນເທິງໜ້າເວັບ
  badgeText?: string; // e.g. "HOT PROMO 🔥", "ແຖມຟຣີ"
  startDate?: string;
  endDate?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CollarType {
  id: string;
  shopId?: string;
  name: string; // e.g. ຄໍມົນ, ຄໍວີ, ຄໍປົກ, ຄໍຈີນ
  extraPrice?: number;
  costPrice?: number;
  description?: string;
  isActive: boolean;
  createdAt?: string;
}

export interface Employee {
  id: string;
  authUserId?: string;
  shopId?: string; // null for superadmin
  fullName: string;
  phone?: string;
  email?: string;
  role: 'superadmin' | 'owner' | 'staff';
  isActive: boolean;
  createdAt?: string;
}


