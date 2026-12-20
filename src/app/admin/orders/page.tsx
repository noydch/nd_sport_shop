'use client';

import React, { useState, useEffect } from 'react';
import { Order, OrderStatus, PaymentStatus, Product, OrderSizeItem, Promotion } from '@/types';
import { getOrders, createOrder, updateOrder, deleteOrder, syncLocalOrdersToSupabase } from '@/lib/services/orders-service';
import { getProducts, createProduct } from '@/lib/services/products-service';
import { getCollars } from '@/lib/services/collars-service';
import { getFabrics } from '@/lib/services/fabrics-service';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getPromotions, calculateBonusShirts } from '@/lib/services/promotions-service';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import { MultiImageDropzone } from '@/components/admin/MultiImageDropzone';
import { ImageLightboxModal } from '@/components/admin/ImageLightboxModal';
import {
  ShoppingBag,
  PlusCircle,
  Edit2,
  Trash2,
  X,
  Check,
  Search,
  Calendar,
  Clock,
  DollarSign,
  AlertCircle,
  MessageCircle,
  Phone,
  User,
  Shirt,
  Truck,
  CheckCircle2,
  Layers,
  Copy,
  Eye,
  ImageIcon,
  Gift,
  Loader2,
  RefreshCw
} from 'lucide-react';

const STANDARD_SIZES = ['S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', '++'];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [productMode, setProductMode] = useState<'existing' | 'new'>('existing');
  const [productSearch, setProductSearch] = useState('');
  const [newProductCode, setNewProductCode] = useState('');
  const [newProductImage, setNewProductImage] = useState('');
  const [uploadingNewProduct, setUploadingNewProduct] = useState(false);
  const [freeSizes, setFreeSizes] = useState<Record<string, number>>({
    S: 0,
    M: 0,
    L: 0,
    XL: 0,
    '2XL': 0,
    '3XL': 0,
    '4XL': 0,
    '5XL': 0,
    '++': 0,
  });
  const [syncPopup, setSyncPopup] = useState<{ title: string; message: string; isError?: boolean } | null>(null);
  const [collarList, setCollarList] = useState<{ id: string; name: string }[]>([]);
  const [fabricList, setFabricList] = useState<{ id: string; name: string }[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [paymentFilter, setPaymentFilter] = useState<'all' | PaymentStatus>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Lightbox Preview State
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxImages, setLightboxImages] = useState<string[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [lightboxTitle, setLightboxTitle] = useState('');

  const openLightbox = (images: string[], initialIndex = 0, title = 'ຮູບພາບແນບອໍເດີ') => {
    setLightboxImages(images);
    setLightboxIndex(initialIndex);
    setLightboxTitle(title);
    setIsLightboxOpen(true);
  };

  // Form State
  const [formData, setFormData] = useState<{
    orderNumber: string;
    customerName: string;
    customerFacebook: string;
    customerPhone: string;
    customerWhatsApp: string;
    customerAddress: string;
    productId: string;
    productCode: string;
    productName: string;
    collarType: string;
    fabricType: string;
    sizes: OrderSizeItem[];
    freeQuantity: number;
    unitPrice: number;
    totalAmount: number;
    depositAmount: number;
    orderDate: string;
    productionDate: string;
    deliveryDate: string;
    status: OrderStatus;
    notes: string;
    images: string[];
    promotionId: string;
    promotionName: string;
  }>({
    orderNumber: '',
    customerName: '',
    customerFacebook: '',
    customerPhone: '',
    customerWhatsApp: '',
    customerAddress: '',
    productId: '',
    productCode: '',
    productName: '',
    collarType: 'ຄໍວີ',
    fabricType: 'ຜ້າເມັດສາລີ (Pique)',
    sizes: [
      { size: 'M', quantity: 10 },
      { size: 'L', quantity: 10 },
    ],
    freeQuantity: 0,
    unitPrice: 150000,
    totalAmount: 3000000,
    depositAmount: 1500000,
    orderDate: new Date().toISOString().slice(0, 10),
    productionDate: '',
    deliveryDate: '',
    status: 'pending',
    notes: '',
    images: [],
    promotionId: '',
    promotionName: '',
  });

  const loadData = async () => {
    setLoading(true);
    const [ordersData, prodsData, promosData] = await Promise.all([
      getOrders(),
      getProducts(),
      getPromotions()
    ]);
    setOrders(ordersData);
    setProducts(prodsData);
    setPromotions(promosData);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
    getCollars().then((list) =>
      setCollarList(list.filter((c) => c.isActive).map((c) => ({ id: c.id, name: c.name })))
    );
    getFabrics().then((list) =>
      setFabricList(list.map((f: any) => ({ id: f.id, name: f.nameLao || f.nameThai || f.name })))
    );
  }, []);

  // Compute total quantity and total amount dynamically
  const calculateTotalQuantity = (sizes: OrderSizeItem[]) => {
    return sizes.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
  };

  const handleSizeChange = (size: string, quantity: number) => {
    const updatedSizes = [...formData.sizes];
    const index = updatedSizes.findIndex((s) => s.size === size);

    if (quantity > 0) {
      if (index !== -1) {
        updatedSizes[index].quantity = quantity;
      } else {
        updatedSizes.push({ size, quantity });
      }
    } else {
      if (index !== -1) {
        updatedSizes.splice(index, 1);
      }
    }

    const totalQty = calculateTotalQuantity(updatedSizes);
    const newTotal = totalQty * formData.unitPrice;

    // If an active promotion is selected, auto-calculate the free bonus count
    let updatedFreeQty = formData.freeQuantity;
    if (formData.promotionId) {
      const selectedPromo = promotions.find((p) => p.id === formData.promotionId);
      if (selectedPromo) {
        updatedFreeQty = calculateBonusShirts(totalQty, selectedPromo);
      }
    }

    setFormData({
      ...formData,
      sizes: updatedSizes,
      freeQuantity: updatedFreeQty,
      totalAmount: newTotal,
    });
  };

  const handlePromotionSelect = (promoId: string) => {
    const selectedPromo = promotions.find((p) => p.id === promoId);
    const paidQty = calculateTotalQuantity(formData.sizes);
    const autoFreeQty = selectedPromo ? calculateBonusShirts(paidQty, selectedPromo) : 0;

    setFormData({
      ...formData,
      promotionId: promoId,
      promotionName: selectedPromo ? selectedPromo.name : '',
      freeQuantity: selectedPromo ? autoFreeQty : formData.freeQuantity,
    });
  };

  const handleUnitPriceChange = (price: number) => {
    const totalQty = calculateTotalQuantity(formData.sizes);
    setFormData({
      ...formData,
      unitPrice: price,
      totalAmount: totalQty * price,
    });
  };

  const handleProductSelect = (prodId: string) => {
    const selected = products.find((p) => p.id === prodId);
    if (!selected) return;

    const unitPrice = selected.price || 150000;
    const totalQty = calculateTotalQuantity(formData.sizes);

    setFormData({
      ...formData,
      productId: selected.id,
      productCode: selected.code,
      productName: selected.nameLao,
      collarType: selected.collarType || 'ຄໍວີ',
      unitPrice,
      totalAmount: totalQty * unitPrice,
    });
  };

  const openAddModal = () => {
    setEditingOrder(null);
    const defaultProduct = products[0];
    const today = new Date().toISOString().slice(0, 10);
    const nextOrderNumber = `ND-26-${(orders.length + 1).toString().padStart(3, '0')}`;

    const defaultSizes: OrderSizeItem[] = [
      { size: 'M', quantity: 10 },
      { size: 'L', quantity: 10 },
    ];
    const totalQty = calculateTotalQuantity(defaultSizes);
    const unitPrice = defaultProduct?.price || 150000;
    const totalAmount = totalQty * unitPrice;

    const defaultPromo = promotions.find((p) => p.isActive) || null;
    const initialFreeQty = defaultPromo ? calculateBonusShirts(totalQty, defaultPromo) : 0;

    setFormData({
      orderNumber: nextOrderNumber,
      customerName: '',
      customerFacebook: '',
      customerPhone: '',
      customerWhatsApp: '',
      customerAddress: '',
      productId: defaultProduct?.id || '',
      productCode: defaultProduct?.code || 'N2026-11-N018',
      productName: defaultProduct?.nameLao || 'ເສື້ອກິລາບານເຕະ',
      collarType: defaultProduct?.collarType || 'ຄໍວີ',
      fabricType: 'ຜ້າເມັດສາລີ (Pique)',
      sizes: defaultSizes,
      freeQuantity: initialFreeQty,
      unitPrice,
      totalAmount,
      depositAmount: Math.round(totalAmount * 0.5), // 50% default deposit
      orderDate: today,
      productionDate: today,
      deliveryDate: '',
      status: 'pending',
      notes: '',
      images: [],
      promotionId: defaultPromo?.id || '',
      promotionName: defaultPromo?.name || '',
    });
    setProductMode('existing');
    setNewProductCode('');
    setNewProductImage('');
    setFreeSizes({ S: 0, M: 0, L: 0, XL: 0, '2XL': 0, '3XL': 0, '4XL': 0, '5XL': 0, '++': 0 });

    setIsModalOpen(true);
  };

  const openEditModal = (order: Order) => {
    setEditingOrder(order);
    setFormData({
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      customerFacebook: order.customerFacebook || '',
      customerPhone: order.customerPhone,
      customerWhatsApp: order.customerWhatsApp || '',
      customerAddress: order.customerAddress || '',
      productId: order.productId || '',
      productCode: order.productCode,
      productName: order.productName,
      collarType: order.collarType,
      fabricType: order.fabricType || 'ຜ້າເມັດສາລີ (Pique)',
      sizes: order.sizes || [],
      freeQuantity: order.freeQuantity || 0,
      unitPrice: order.unitPrice,
      totalAmount: order.totalAmount,
      depositAmount: order.depositAmount,
      orderDate: order.orderDate,
      productionDate: order.productionDate || '',
      deliveryDate: order.deliveryDate || '',
      status: order.status,
      notes: order.notes || '',
      images: order.images || [],
      promotionId: order.promotionId || '',
      promotionName: order.promotionName || '',
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    setIsDeleting(true);
    try {
      await deleteOrder(id);
      await loadData();
    } catch (err) {
      console.error('Delete order error:', err);
    } finally {
      setIsDeleting(false);
      setDeleteConfirmId(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const paidQty = calculateTotalQuantity(formData.sizes);
      const freeQty = Math.max(0, Number(formData.freeQuantity) || 0);
      const totalQty = paidQty + freeQty;
      const totalAmount = paidQty * Number(formData.unitPrice);

      const payload = {
        orderNumber: formData.orderNumber,
        customerName: formData.customerName,
        customerFacebook: formData.customerFacebook,
        customerPhone: formData.customerPhone,
        customerWhatsApp: formData.customerWhatsApp || formData.customerPhone.replace(/[^0-9]/g, ''),
        customerAddress: formData.customerAddress,
        productId: formData.productId,
        productCode: formData.productCode,
        productName: formData.productName,
        collarType: formData.collarType,
        fabricType: formData.fabricType,
        sizes: formData.sizes,
        paidQuantity: paidQty,
        freeQuantity: freeQty,
        totalQuantity: totalQty,
        unitPrice: Number(formData.unitPrice),
        totalAmount: totalAmount,
        depositAmount: Number(formData.depositAmount),
        remainingAmount: Math.max(0, totalAmount - Number(formData.depositAmount)),
        paymentStatus: (Number(formData.depositAmount) >= totalAmount
          ? 'paid'
          : Number(formData.depositAmount) > 0
          ? 'partial'
          : 'unpaid') as PaymentStatus,
        orderDate: formData.orderDate,
        productionDate: formData.productionDate,
        deliveryDate: formData.deliveryDate,
        status: formData.status,
        notes: [
          formData.notes,
          Object.entries(freeSizes)
            .filter(([, q]) => q > 0)
            .map(([sz, q]) => `${sz}: ${q}`)
            .join(', ')
            ? `ໄຊສ໌ໂຕແຖມ: ${Object.entries(freeSizes)
                .filter(([, q]) => q > 0)
                .map(([sz, q]) => `${sz}: ${q}`)
                .join(', ')}`
            : '',
        ]
          .filter(Boolean)
          .join(' | '),
        images: formData.images,
        promotionId: formData.promotionId,
        promotionName: formData.promotionName,
      };

      if (!editingOrder && productMode === 'new' && newProductCode.trim()) {
        const createdProd = await createProduct({
          code: newProductCode.trim(),
          nameLao: newProductCode.trim(),
          nameThai: newProductCode.trim(),
          category: 'team',
          categoryLabelLao: 'ເສື້ອທີມງານ',
          categoryLabelThai: 'เสื้อทีมงาน',
          price: Number(formData.unitPrice) || 0,
          priceLabel: '',
          descriptionLao: '',
          descriptionThai: '',
          features: [],
          imageMockup: newProductImage || '',
          imageFront: newProductImage || '',
          imageBack: newProductImage || '',
          collarType: formData.collarType,
          sizes: ['S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', '++'],
          inStock: true,
          featured: true,
          themeColor: '#0B3B95',
        });
        if (createdProd) {
          payload.productId = createdProd.id;
          payload.productCode = createdProd.code;
          payload.productName = createdProd.nameLao;
        }
      }

      if (editingOrder) {
        await updateOrder(editingOrder.id, payload);
      } else {
        await createOrder(payload);
      }

      setIsModalOpen(false);
      await loadData();
    } catch (err: any) {
      console.error('Submit order error:', err);
      setSubmitError(err?.message || 'ເກີດຂໍ້ຜິດພາດໃນການບັນທຶກອໍເດີ');
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyReceiptText = (order: Order) => {
    const sizeBreakdown = order.sizes.map((s) => `${s.size}:${s.quantity}`).join(', ');
    const facebookLine = order.customerFacebook ? `ເຟສບຸກ: ${order.customerFacebook}\n` : '';
    const promoLine = order.promotionName ? `ໂປຣໂມຊັ່ນ: ${order.promotionName}\n` : '';
    const paidQty = order.paidQuantity ?? calculateTotalQuantity(order.sizes);
    const freeQty = order.freeQuantity ?? 0;
    const totalQty = order.totalQuantity ?? (paidQty + freeQty);
    const bonusPart = freeQty > 0 ? ` + ແຖມຟຣີ ${freeQty} ໂຕ` : '';
    const quantitySummary = `(ສັ່ງ ${paidQty} ໂຕ${bonusPart} = ລວມຜະລິດ ${totalQty} ໂຕ)`;

    const text = `📋 ໃບຢືນຢັນອໍເດີ ND SPORTWEAR
━━━━━━━━━━━━━━━━
ລະຫັດອໍເດີ: ${order.orderNumber}
ວັນທີສັ່ງ: ${order.orderDate}
ລູກຄ້າ/ທີມ: ${order.customerName}
${facebookLine}ເບີໂທ: ${order.customerPhone}
${promoLine}ລາຍເສື້ອ: [${order.productCode}] ${order.productName}
ຄໍເສື້ອ: ${order.collarType} | ເນື້ອຜ້າ: ${order.fabricType || 'ມາດຕະຖານ'}
ໄຊສ໌: ${sizeBreakdown} ${quantitySummary}
━━━━━━━━━━━━━━━━
📅 ວັນທີສົ່ງຜະລິດ: ${order.productionDate || 'ກຳລັງດຳເນີນການ'}
🚚 ວັນທີນັດຮັບເຄື່ອງ: ${order.deliveryDate || 'ຈະແຈ້ງໃຫ້ຊາບ'}
━━━━━━━━━━━━━━━━
💰 ລາຄາລວມ: ${order.totalAmount.toLocaleString()} ກີບ
💵 ເງິນມັດຈຳແລ້ວ: ${order.depositAmount.toLocaleString()} ກີບ
⚠️ ເງິນຄ້າງຊຳລະ: ${order.remainingAmount.toLocaleString()} ກີບ
ສະຖານະ: ${order.status.toUpperCase()}
━━━━━━━━━━━━━━━━
ຂອບໃຈທີ່ເລືອກໃຊ້ບໍລິການ ND SPORTWEAR!
ໂທ/WhatsApp: 020 5887 2883`;

    navigator.clipboard.writeText(text);
    setCopiedId(order.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Filtered orders
  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      searchQuery.trim() === '' ||
      o.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (o.customerFacebook && o.customerFacebook.toLowerCase().includes(searchQuery.toLowerCase())) ||
      o.customerPhone.includes(searchQuery) ||
      o.productCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.productName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
    const matchesPayment = paymentFilter === 'all' || o.paymentStatus === paymentFilter;

    return matchesSearch && matchesStatus && matchesPayment;
  });

  // KPI Calculations
  const totalOrdersCount = orders.length;
  const inProductionCount = orders.filter((o) => o.status === 'in_production').length;
  const totalDepositSum = orders.reduce((sum, o) => sum + (o.depositAmount || 0), 0);
  const totalRemainingSum = orders.reduce((sum, o) => sum + (o.remainingAmount || 0), 0);

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'pending':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">ລໍຖ້າກວດສອບ</span>;
      case 'in_production':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-brand-blue">ກຳລັງຜະລິດ</span>;
      case 'ready':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">ຜະລິດສຳເລັດ/ລໍຖ້າຮັບ</span>;
      case 'delivered':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">ຈັດສົ່ງແລ້ວ</span>;
      case 'cancelled':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">ຍົກເລີກ</span>;
    }
  };

  const getPaymentBadge = (status: PaymentStatus) => {
    switch (status) {
      case 'paid':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">ຈ່າຍຄົບ 100%</span>;
      case 'partial':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">ມັດຈຳແລ້ວ</span>;
      case 'unpaid':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">ຍັງບໍ່ຈ່າຍ</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-brand-blue uppercase tracking-wider mb-1">
            <ShoppingBag className="w-4 h-4" />
            <span>ORDER MANAGEMENT SYSTEM</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            ຈັດການອໍເດີ ແລະ ຕິດຕາມການຜະລິດ
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            ບັນທຶກອໍເດີ, ສະຖານະ, ເງິນມັດຈຳ, ເງິນຄ້າງຈ່າຍ, ວັນທີສົ່ງຜະລິດ ແລະ ວັນທີລູກຄ້າຈະຮັບເຄື່ອງ.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => loadData()}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
            title="ໂຫຼດຂໍ້ມູນຄືນໃໝ່ (Refresh)"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-brand-blue' : ''}`} />
          </button>

          <button
            type="button"
            onClick={async () => {
              const res = await syncLocalOrdersToSupabase();
              setSyncPopup(
                res.error
                  ? { title: 'Sync ບໍ່ສຳເລັດ', message: res.error, isError: true }
                  : { title: 'Sync ສຳເລັດ!', message: `ສົ່ງຂໍ້ມູນຂຶ້ນ Supabase ສຳເລັດ ${res.synced} ລາຍການ!` }
              );
              await loadData();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-bold transition"
          >
            <span>Sync ຂຶ້ນ Cloud</span>
          </button>
          <button
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 bg-brand-blue hover:bg-brand-lightBlue text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow-sm transition shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span>ສ້າງອໍເດີໃໝ່ (New Order)</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* KPI 1 */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[11px] font-bold uppercase">ອໍເດີທັງໝົດ</span>
            <ShoppingBag className="w-4 h-4 text-brand-blue" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-slate-900">{totalOrdersCount} ລາຍການ</p>
          <p className="text-[10px] text-slate-400 mt-0.5">ໃນລະບົບທັງໝົດ</p>
        </div>

        {/* KPI 2 */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[11px] font-bold uppercase">ກຳລັງຜະລິດ</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-amber-600">{inProductionCount} ອໍເດີ</p>
          <p className="text-[10px] text-slate-400 mt-0.5">ສົ່ງໂຮງງານແລ້ວ</p>
        </div>

        {/* KPI 3 */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[11px] font-bold uppercase">ເງິນມັດຈຳທີ່ຮັບແລ້ວ</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-lg sm:text-xl font-black text-emerald-600 truncate">
            {totalDepositSum.toLocaleString()} ກີບ
          </p>
          <p className="text-[10px] text-slate-400 mt-0.5">ຮັບມັດຈຳແລ້ວ</p>
        </div>

        {/* KPI 4 */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-[11px] font-bold uppercase">ເງິນຄ້າງຈ່າຍຕ້ອງເກັບ</span>
            <AlertCircle className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-lg sm:text-xl font-black text-rose-600 truncate">
            {totalRemainingSum.toLocaleString()} ກີບ
          </p>
          <p className="text-[10px] text-slate-400 mt-0.5">ເກັບຕອນສົ່ງມອບເຄື່ອງ</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative max-w-md w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="ຄົ້ນຫາຕາມຊື່ລູກຄ້າ, ເບີໂທ, ເລກອໍເດີ (ND-26...), ຫຼື ລະຫັດເສື້ອ..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:border-brand-blue"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Status Tabs */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl text-[11px] font-bold overflow-x-auto">
              {(
                [
                  { id: 'all', label: 'ທັງໝົດ' },
                  { id: 'pending', label: 'ລໍຖ້າ' },
                  { id: 'in_production', label: 'ກຳລັງຜະລິດ' },
                  { id: 'ready', label: 'ພ້ອມສົ່ງ' },
                  { id: 'delivered', label: 'ສຳເລັດ' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setStatusFilter(tab.id as any)}
                  className={`px-2.5 py-1 rounded-lg transition whitespace-nowrap ${
                    statusFilter === tab.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Payment filter */}
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value as any)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none"
            >
              <option value="all">ການຊຳລະ: ທັງໝົດ</option>
              <option value="paid">ຈ່າຍຄົບ 100%</option>
              <option value="partial">ມັດຈຳແລ້ວ</option>
              <option value="unpaid">ຍັງບໍ່ຈ່າຍ</option>
            </select>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="w-8 h-8 border-4 border-brand-blue border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs text-slate-500">ກຳລັງໂຫຼດຂໍ້ມູນອໍເດີ...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-2">
            <ShoppingBag className="w-10 h-10 mx-auto text-slate-300" />
            <p className="text-sm font-bold text-slate-600">ບໍ່ພົບລາຍການອໍເດີ</p>
            <p className="text-xs">ລອງປ່ຽນຄຳຄົ້ນຫາ ຫຼື ກົດ "ສ້າງອໍເດີໃໝ່" ເພື່ອເລີ່ມຕົ້ນບັນທຶກ</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-700">
                  <th className="py-3.5 px-4 whitespace-nowrap">ເລກອໍເດີ & ວັນທີ</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">ຮູບອໍເດີ</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">ລູກຄ້າ / ທີມງານ & ເຟສບຸກ</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">ລາຍການເສື້ອ & ຈຳນວນ</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">ວັນທີຜະລິດ & ວັນທີຮັບ</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">ມັດຈຳ & ຄ້າງຈ່າຍ</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">ສະຖານະ</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap">ຈັດການ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                {filteredOrders.map((ord) => {
                  const sizeText = ord.sizes?.map((s) => `${s.size}:${s.quantity}`).join(' ') || '';

                  return (
                    <tr key={ord.id} className="hover:bg-slate-50/70 transition">
                      {/* Order No & Date */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="font-mono font-bold text-slate-900 block text-xs">
                          {ord.orderNumber}
                        </span>
                        <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <Calendar className="w-3 h-3" />
                          <span>{ord.orderDate}</span>
                        </span>
                      </td>

                      {/* Order Image Thumbnail (Primary only with +count badge) */}
                      <td className="py-3 px-4">
                        {(() => {
                          const orderImgs = (ord.images && ord.images.length > 0)
                            ? ord.images
                            : (() => {
                                const prod = products.find(p => p.id === ord.productId || p.code === ord.productCode);
                                return prod?.imageMockup ? [prod.imageMockup] : [];
                              })();

                          if (orderImgs.length === 0) {
                            return (
                              <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-300">
                                <ImageIcon className="w-5 h-5" />
                              </div>
                            );
                          }

                          return (
                            <div
                              onClick={() => openLightbox(orderImgs, 0, `ອໍເດີ ${ord.orderNumber}: ${ord.customerName}`)}
                              className="relative w-12 h-12 rounded-xl bg-slate-50 border border-slate-200 overflow-hidden cursor-pointer group shadow-xs hover:border-brand-blue hover:shadow-md transition shrink-0"
                              title="ກົດເພື່ອເບິ່ງຮູບພຣີວິວທັງໝົດ (Prev/Next)"
                            >
                              <img
                                src={orderImgs[0]}
                                alt={ord.orderNumber}
                                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = '/images/product-vectory.jpg';
                                }}
                              />
                              {orderImgs.length > 1 && (
                                <span className="absolute bottom-0 right-0 bg-slate-900/85 backdrop-blur-xs text-white text-[9px] font-mono font-bold px-1.5 py-0.2 rounded-tl">
                                  +{orderImgs.length - 1}
                                </span>
                              )}
                              <div className="absolute inset-0 bg-slate-900/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <Eye className="w-4 h-4 text-white drop-shadow" />
                              </div>
                            </div>
                          );
                        })()}
                      </td>

                      {/* Customer Info */}
                      <td className="py-3 px-4 min-w-[170px]">
                        <p className="font-bold text-slate-900">{ord.customerName}</p>
                        {ord.customerFacebook && (
                          <div className="mt-0.5">
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/80 px-1.5 py-0.2 rounded">
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                              <span>FB: {ord.customerFacebook}</span>
                            </span>
                          </div>
                        )}
                        <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500">
                          <a
                            href={`tel:${ord.customerPhone}`}
                            className="hover:text-brand-blue flex items-center gap-1"
                          >
                            <Phone className="w-3 h-3 text-slate-400" />
                            <span>{ord.customerPhone}</span>
                          </a>
                          {ord.customerWhatsApp && (
                            <a
                              href={`https://wa.me/${ord.customerWhatsApp.replace(/[^0-9]/g, '')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-emerald-600 hover:text-emerald-700 font-bold"
                              title="ແຊັດ WhatsApp"
                            >
                              WA
                            </a>
                          )}
                        </div>
                      </td>

                      {/* Product & Sizes */}
                      <td className="py-3 px-4 min-w-[200px]">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[10px] font-black bg-slate-900 text-white px-1.5 py-0.2 rounded">
                            {ord.productCode}
                          </span>
                          <span className="font-bold text-slate-800 line-clamp-1">
                            {ord.productName}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          ຄໍເສື້ອ: <strong className="text-slate-600">{ord.collarType}</strong> • {ord.fabricType || 'ຜ້າທົ່ວໄປ'}
                        </p>
                        <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-brand-blue text-[11px]">
                            ສັ່ງ {ord.paidQuantity ?? calculateTotalQuantity(ord.sizes || [])} ໂຕ:
                          </span>
                          <span className="text-[10px] text-slate-600 bg-slate-100 px-1.5 py-0.2 rounded">
                            {sizeText || 'ບໍ່ລະບຸໄຊສ໌'}
                          </span>
                          {Boolean(ord.freeQuantity && ord.freeQuantity > 0) && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 px-1.5 py-0.2 rounded">
                              <Gift className="w-2.5 h-2.5 text-amber-600" />
                              <span>+ ແຖມ {ord.freeQuantity} ໂຕ</span>
                            </span>
                          )}
                          <span className="text-[10px] font-bold text-slate-700 bg-slate-200/70 px-1.5 py-0.2 rounded font-mono">
                            = ລວມ {ord.totalQuantity} ໂຕ
                          </span>
                        </div>
                      </td>

                      {/* Production & Delivery Timeline */}
                      <td className="py-3 px-4 whitespace-nowrap min-w-[150px]">
                        <div className="text-[11px]">
                          <span className="text-slate-400">ສົ່ງຜະລິດ: </span>
                          <strong className="text-slate-700">
                            {ord.productionDate || '-'}
                          </strong>
                        </div>
                        <div className="text-[11px] mt-0.5">
                          <span className="text-slate-400">ນັດຮັບເຄື່ອງ: </span>
                          <strong className={ord.deliveryDate ? 'text-amber-700 font-black' : 'text-slate-400'}>
                            {ord.deliveryDate || 'ຍັງບໍ່ກຳນົດ'}
                          </strong>
                        </div>
                      </td>

                      {/* Financials: Total, Deposit, Remaining */}
                      <td className="py-3 px-4 whitespace-nowrap min-w-[150px]">
                        <p className="font-black text-slate-900 text-xs">
                          {ord.totalAmount.toLocaleString()} ກີບ
                        </p>
                        <div className="text-[10px] mt-0.5 space-y-0.5">
                          <p className="text-emerald-600 font-medium">
                            ມັດຈຳ: <strong>{ord.depositAmount.toLocaleString()}</strong> ກີບ
                          </p>
                          <p className={ord.remainingAmount > 0 ? 'text-rose-600 font-bold' : 'text-slate-400'}>
                            ຄ້າງຈ່າຍ: <strong>{ord.remainingAmount.toLocaleString()}</strong> ກີບ
                          </p>
                        </div>
                        <div className="mt-1">{getPaymentBadge(ord.paymentStatus)}</div>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex flex-col items-start gap-1">
                          {getStatusBadge(ord.status)}
                          {ord.status !== 'delivered' && (
                            <button
                              type="button"
                              onClick={async () => {
                                const nextStatus: OrderStatus =
                                  ord.status === 'pending'
                                    ? 'in_production'
                                    : ord.status === 'in_production'
                                    ? 'ready'
                                    : 'delivered';
                                await updateOrder(
                                  ord.id,
                                  nextStatus === 'delivered'
                                    ? {
                                        status: nextStatus,
                                        paymentStatus: 'paid',
                                        depositAmount: ord.totalAmount,
                                        remainingAmount: 0,
                                      }
                                    : { status: nextStatus }
                                );
                                await loadData();
                              }}
                              className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs transition"
                            >
                              ອັບເດດສະຖານະ
                            </button>
                          )}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Copy WhatsApp Receipt Button */}
                          <button
                            onClick={() => copyReceiptText(ord)}
                            className={`p-1.5 rounded-lg border text-xs transition ${
                              copiedId === ord.id
                                ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                            title="ຄັດລອກໃບຢືນຢັນອໍເດີສຳລັບສົ່ງ WhatsApp"
                          >
                            {copiedId === ord.id ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>

                          <button
                            onClick={() => openEditModal(ord)}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-brand-blue hover:bg-slate-50 transition"
                            title="ແກ້ໄຂອໍເດີ"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => setDeleteConfirmId(ord.id)}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                            title="ລຶບອໍເດີ"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Order Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 shadow-2xl border border-slate-200 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="font-black text-base text-slate-900 flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-brand-blue" />
                <span>{editingOrder ? `ແກ້ໄຂອໍເດີ (${formData.orderNumber})` : 'ສ້າງອໍເດີໃໝ່ (New Order)'}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
              {/* Section 1: Customer Details */}
              <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-200/80 space-y-3">
                <span className="font-bold text-slate-800 text-xs block flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-brand-blue" />
                  <span>1. ຂໍ້ມູນລູກຄ້າ / ທີມງານ (Customer Information)</span>
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      ຊື່ລູກຄ້າ / ຊື່ທີມ: <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="ທ່ານ ບຸນມີ ຫຼື FC ຈຳປາສັກ..."
                      value={formData.customerName}
                      onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-brand-blue focus:outline-none bg-white font-medium"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      ຊື່ Facebook (Option):
                    </label>
                    <input
                      type="text"
                      placeholder="ຕົວຢ່າງ: Bounmy Sport / ຊື່ເຟສ..."
                      value={formData.customerFacebook}
                      onChange={(e) => setFormData({ ...formData, customerFacebook: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-brand-blue focus:outline-none bg-white"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      ເບີໂທລະສັບ (Phone): <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="020 5566 7788"
                      value={formData.customerPhone}
                      onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-brand-blue focus:outline-none bg-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">WhatsApp (ຖ້າມີ):</label>
                    <input
                      type="text"
                      placeholder="8562055667788"
                      value={formData.customerWhatsApp}
                      onChange={(e) => setFormData({ ...formData, customerWhatsApp: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-brand-blue focus:outline-none bg-white font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">ທີ່ຢູ່ຈັດສົ່ງ (Address / Province):</label>
                  <input
                    type="text"
                    placeholder="ບ້ານ, ເມືອງ, ແຂວງ ຫຼື ສະຖານທີ່ຝາກເຄື່ອງຂົນສົ່ງ..."
                    value={formData.customerAddress}
                    onChange={(e) => setFormData({ ...formData, customerAddress: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-brand-blue focus:outline-none bg-white"
                  />
                </div>
              </div>

              {/* Section 2: Product & Sizes */}
              <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-200/80 space-y-3">
                <span className="font-bold text-slate-800 text-xs block flex items-center gap-1.5">
                  <Shirt className="w-3.5 h-3.5 text-brand-blue" />
                  <span>2. ລາຍລະອຽດເສື້ອ & ຈຳນວນໄຊສ໌ (Shirt & Size Breakdown)</span>
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <label className="font-bold text-slate-700">ແບບເສື້ອ (Product):</label>
                      {!editingOrder && (
                        <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-[10px] font-bold">
                          <button
                            type="button"
                            onClick={() => setProductMode('existing')}
                            className={`px-2 py-0.5 rounded-md transition ${
                              productMode === 'existing' ? 'bg-white text-brand-blue shadow-xs' : 'text-slate-500'
                            }`}
                          >
                            ເລືອກທີ່ມີຢູ່
                          </button>
                          <button
                            type="button"
                            onClick={() => setProductMode('new')}
                            className={`px-2 py-0.5 rounded-md transition ${
                              productMode === 'new' ? 'bg-brand-blue text-white shadow-xs' : 'text-slate-500'
                            }`}
                          >
                            + ສ້າງເສື້ອໃໝ່
                          </button>
                        </div>
                      )}
                    </div>
                    {productMode === 'existing' ? (
                      <div className="space-y-1.5">
                        <input
                          type="text"
                          placeholder="🔍 ຄົ້ນຫາລະຫັດເສື້ອ..."
                          value={productSearch}
                          onChange={(e) => setProductSearch(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 focus:border-brand-blue focus:outline-none bg-slate-50 text-xs"
                        />
                        <Select
                          value={formData.productId}
                          onValueChange={(val) => handleProductSelect(val)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="-- ເລືອກແບບເສື້ອ --" />
                          </SelectTrigger>
                          <SelectContent>
                            {products
                              .filter((p) =>
                                !productSearch.trim() ||
                                p.code.toLowerCase().includes(productSearch.trim().toLowerCase()) ||
                                p.nameLao?.toLowerCase().includes(productSearch.trim().toLowerCase())
                              )
                              .map((p) => (
                                <SelectItem key={p.id} value={p.id}>
                                  [{p.code}] {p.nameLao}
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <input
                          type="text"
                          required
                          placeholder="ລະຫັດເສື້ອໃໝ່ (ເຊັ່ນ: N26-12-099)"
                          value={newProductCode}
                          onChange={(e) => setNewProductCode(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-brand-blue focus:outline-none bg-white font-mono font-bold text-xs"
                        />
                        <div className="flex items-center gap-2">
                          {newProductImage && (
                            <img
                              src={newProductImage}
                              alt="Preview"
                              className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
                            />
                          )}
                          <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-brand-blue text-[10px] font-bold cursor-pointer transition">
                            <span>{uploadingNewProduct ? 'ກຳລັງອັບໂຫຼດ...' : newProductImage ? '✓ ປ່ຽນຮູບເສື້ອ' : '+ ອັບໂຫຼດຮູບເສື້ອ (ດຶງລະຫັດອັດຕະໂນມັດ)'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                setUploadingNewProduct(true);
                                try {
                                  const fd = new FormData();
                                  fd.append('file', file);
                                  const res = await fetch('/api/upload', { method: 'POST', body: fd });
                                  const data = await res.json();
                                  if (data.url) {
                                    setNewProductImage(data.url);
                                    const rawName = file.name.replace(/\.[^.]+$/, '');
                                    if (rawName && !newProductCode.trim()) {
                                      setNewProductCode(rawName);
                                    }
                                    setFormData((prev) => ({
                                      ...prev,
                                      images: [...(prev.images || []), data.url],
                                    }));
                                  }
                                } finally {
                                  setUploadingNewProduct(false);
                                }
                              }}
                            />
                          </label>
                        </div>
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">ຄໍເສື້ອ (Collar):</label>
                    <Select
                      value={formData.collarType}
                      onValueChange={(val) => setFormData({ ...formData, collarType: val })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="-- ເລືອກຄໍເສື້ອ --" />
                      </SelectTrigger>
                      <SelectContent>
                        {collarList.length > 0 ? (
                          collarList.map((c) => (
                            <SelectItem key={c.id} value={c.name}>
                              {c.name}
                            </SelectItem>
                          ))
                        ) : (
                          <>
                            <SelectItem value="ຄໍວີ">ຄໍວີ</SelectItem>
                            <SelectItem value="ຄໍມົນ">ຄໍມົນ</SelectItem>
                          </>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">ເນື້ອຜ້າ (Fabric Type):</label>
                    <Select
                      value={formData.fabricType}
                      onValueChange={(val) => setFormData({ ...formData, fabricType: val })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="-- ເລືອກເນື້ອຜ້າ --" />
                      </SelectTrigger>
                      <SelectContent>
                        {fabricList.map((f) => (
                          <SelectItem key={f.id} value={f.name}>
                            {f.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Size Matrix Breakdown */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="font-bold text-slate-700 block">
                      ຈຳນວນແຕ່ລະໄຊສ໌ (Sizes Breakdown):
                    </label>
                    <div className="text-right">
                      <span className="font-black text-brand-blue text-xs">
                        ສັ່ງ: {calculateTotalQuantity(formData.sizes)} ໂຕ
                        {Number(formData.freeQuantity) > 0 && (
                          <span className="text-amber-600 ml-1">
                            (+ ແຖມ {formData.freeQuantity} ໂຕ)
                          </span>
                        )}
                        {' = '}
                        ລວມຜະລິດ: {calculateTotalQuantity(formData.sizes) + (Number(formData.freeQuantity) || 0)} ໂຕ
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-9 gap-1.5">
                    {STANDARD_SIZES.map((sz) => {
                      const item = formData.sizes.find((s) => s.size === sz);
                      const qty = item ? item.quantity : 0;

                      return (
                        <div key={sz} className="bg-white p-2 rounded-xl border border-slate-200 text-center">
                          <span className="font-bold text-slate-700 block mb-1 font-mono">{sz}</span>
                          <input
                            type="number"
                            min="0"
                            placeholder="0"
                            value={qty > 0 ? qty : ''}
                            onChange={(e) => handleSizeChange(sz, Number(e.target.value))}
                            className="w-full text-center px-1 py-1 rounded-lg border border-slate-200 text-xs font-bold focus:border-brand-blue focus:outline-none"
                          />
                        </div>
                      );
                    })}
                  </div>

                  {/* Free / Bonus Quantity & Promotion Selection Card */}
                  <div className="mt-2.5 p-3.5 bg-amber-50/70 border border-amber-200/90 rounded-2xl space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                      {/* Left: Promotion Selector */}
                      <div className="sm:col-span-7">
                        <label className="font-bold text-xs text-slate-800 mb-1 flex items-center gap-1.5">
                          <Gift className="w-3.5 h-3.5 text-amber-600" />
                          <span>ເລືອກໂປຣໂມຊັ່ນ (Promotion Tier):</span>
                        </label>
                        <select
                          value={formData.promotionId}
                          onChange={(e) => handlePromotionSelect(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-amber-300 bg-white text-xs font-bold text-slate-800 focus:outline-none focus:border-amber-500 shadow-xs"
                        >
                          <option value="">-- ບໍ່ໃຊ້ໂປຣໂມຊັ່ນ / ພິມຈຳນວນແຖມເອງ --</option>
                          {promotions
                            .filter((p) => p.isActive)
                            .map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name} (ສັ່ງ {p.buyQuantity} ແຖມ {p.freeQuantity}
                                {p.isStepMultiplier ? ' - ຄູນຕາມຂັ້ນ' : ''})
                              </option>
                            ))}
                        </select>
                      </div>

                      {/* Right: Free Quantity Manual Input */}
                      <div className="sm:col-span-5 flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-1">
                        <label className="font-bold text-xs text-slate-700 block">
                          ຈຳນວນແຖມ (Free Shirts):
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            placeholder="0"
                            value={formData.freeQuantity > 0 ? formData.freeQuantity : ''}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                freeQuantity: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-24 text-center px-3 py-1.5 rounded-xl border border-amber-300 text-xs font-black bg-white focus:outline-none focus:border-amber-500 text-amber-700 shadow-xs"
                          />
                          <span className="text-xs font-bold text-slate-600">ໂຕ</span>
                        </div>
                      </div>
                    </div>

                    {/* Free Shirt Sizes Grid */}
                    <div className="mt-3 pt-3 border-t border-amber-200/70">
                      <span className="font-bold text-[11px] text-amber-900 block mb-1.5">
                        ລະບຸໄຊສ໌ຂອງໂຕແຖມ (Free Shirt Sizes):
                      </span>
                      <div className="grid grid-cols-5 sm:grid-cols-9 gap-1.5">
                        {(['S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', '++'] as const).map((sz) => (
                          <div key={sz} className="bg-white p-1.5 rounded-lg border border-amber-200 text-center">
                            <span className="text-[10px] font-black text-amber-800 block mb-0.5">{sz}</span>
                            <input
                              type="number"
                              min="0"
                              placeholder="0"
                              value={freeSizes[sz] > 0 ? freeSizes[sz] : ''}
                              onChange={(e) =>
                                setFreeSizes((prev) => ({
                                  ...prev,
                                  [sz]: Math.max(0, Number(e.target.value) || 0),
                                }))
                              }
                              className="w-full text-center py-0.5 rounded border border-amber-100 text-xs font-bold focus:outline-none focus:border-amber-500"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Auto calculation explanation note */}
                    {Boolean(formData.promotionId) && (() => {
                      const curPromo = promotions.find((p) => p.id === formData.promotionId);
                      const paid = calculateTotalQuantity(formData.sizes);
                      if (!curPromo) return null;

                      return (
                        <div className="pt-2 border-t border-amber-200/60 flex items-center justify-between text-[11px] text-amber-900 flex-wrap gap-2">
                          <span className="font-bold flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                            <span>
                              {paid < curPromo.buyQuantity
                                ? `ຍອດສັ່ງ ${paid} ໂຕ ຍັງບໍ່ຮອດເກນໂປຣ (ຂັ້ນຕ່ຳ ${curPromo.buyQuantity} ໂຕ)`
                                : `ຄິດໄລ່ຕາມໂປຣ: ສັ່ງ ${paid} ໂຕ → ແຖມ ${formData.freeQuantity} ໂຕ ${
                                    curPromo.isStepMultiplier
                                      ? `(ຄູນທຸກໆ ${curPromo.buyQuantity} ໂຕ ແຖມ ${curPromo.freeQuantity})`
                                      : ''
                                  }`}
                            </span>
                          </span>
                          <span className="text-[10px] text-slate-500">
                            * ສາມາດປ່ຽນຕົວເລກແຖມເອງໄດ້ຕະຫຼອດ
                          </span>
                        </div>
                      );
                    })()}
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">ລາຍລະອຽດຕິດຊື່/ເບີ/ໂລໂກ້ (Custom Details):</label>
                  <input
                    type="text"
                    placeholder="ຕົວຢ່າງ: ຕິດຊື່ຫຼັງທີມ + ໃສ່ເບີ 1-30, ໂລໂກ້ສະປອນເຊີ..."
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-brand-blue focus:outline-none bg-white"
                  />
                </div>
              </div>

              {/* Section 3: Financials (Total, Deposit, Due Amount) */}
              <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-200/80 space-y-3">
                <span className="font-bold text-slate-800 text-xs block flex items-center gap-1.5">
                  <DollarSign className="w-3.5 h-3.5 text-brand-blue" />
                  <span>3. ການເງິນ: ລາຄາ, ເງິນມັດຈຳ ແລະ ເງິນຄ້າງຈ່າຍ (Financials & Payment)</span>
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">ລາຄາຕໍ່ໂຕ (Unit Price - Kip):</label>
                    <input
                      type="number"
                      required
                      value={formData.unitPrice}
                      onChange={(e) => handleUnitPriceChange(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-brand-blue focus:outline-none bg-white font-bold"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">ຍອດລວມທັງໝົດ (Total Amount):</label>
                    <input
                      type="number"
                      required
                      value={formData.totalAmount}
                      onChange={(e) => setFormData({ ...formData, totalAmount: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-brand-blue focus:outline-none bg-white font-black text-brand-blue"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">ເງິນມັດຈຳ (Deposit Received):</label>
                    <input
                      type="number"
                      value={formData.depositAmount}
                      onChange={(e) => setFormData({ ...formData, depositAmount: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-brand-blue focus:outline-none bg-white font-bold text-emerald-600"
                    />
                  </div>
                </div>

                {/* Auto-Calculated Remaining Balance Box */}
                <div className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-bold text-slate-500 uppercase">
                      ເງິນຄ້າງຈ່າຍ (Remaining Balance Due):
                    </span>
                    <p className="text-sm font-black text-rose-600">
                      {Math.max(0, formData.totalAmount - formData.depositAmount).toLocaleString()} ກີບ
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block mb-0.5">ສະຖານະການຊຳລະ:</span>
                    {formData.depositAmount >= formData.totalAmount ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        ຈ່າຍຄົບ 100%
                      </span>
                    ) : formData.depositAmount > 0 ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                        ມັດຈຳແລ້ວ ({Math.round((formData.depositAmount / (formData.totalAmount || 1)) * 100)}%)
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800">
                        ຍັງບໍ່ຈ່າຍ
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Section 4: Production Date, Delivery Date & Order Status */}
              <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-200/80 space-y-3">
                <span className="font-bold text-slate-800 text-xs block flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-brand-blue" />
                  <span>4. ກຳນົດເວລາຜະລິດ, ວັນທີຮັບເຄື່ອງ ແລະ ສະຖານະ (Timeline & Status)</span>
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">ວັນທີສັ່ງ (Order Date):</label>
                    <input
                      type="date"
                      required
                      value={formData.orderDate}
                      onChange={(e) => setFormData({ ...formData, orderDate: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-brand-blue focus:outline-none bg-white"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1 text-amber-700">
                      ວັນທີສົ່ງຜະລິດ (Production Date):
                    </label>
                    <input
                      type="date"
                      value={formData.productionDate}
                      onChange={(e) => setFormData({ ...formData, productionDate: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-amber-300 focus:border-amber-500 focus:outline-none bg-white font-medium"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1 text-brand-blue">
                      ວັນທີລູກຄ້າຈະຮັບ (Delivery Due Date):
                    </label>
                    <input
                      type="date"
                      value={formData.deliveryDate}
                      onChange={(e) => setFormData({ ...formData, deliveryDate: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-blue-300 focus:border-brand-blue focus:outline-none bg-white font-bold"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">ສະຖານະອໍເດີ (Status):</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-brand-blue focus:outline-none bg-white font-bold"
                    >
                      <option value="pending">ລໍຖ້າກວດສອບ (Pending)</option>
                      <option value="in_production">ກຳລັງຜະລິດ (In Production)</option>
                      <option value="ready">ຜະລິດສຳເລັດ/ລໍຖ້າຮັບ (Ready)</option>
                      <option value="delivered">ຈັດສົ່ງແລ້ວ (Delivered)</option>
                      <option value="cancelled">ຍົກເລີກ (Cancelled)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 5: Order Attachment Photos (Multi-Image Upload) */}
              <div className="bg-slate-50/70 p-3.5 rounded-2xl border border-slate-200/80 space-y-3">
                <MultiImageDropzone
                  label="5. ຮູບພາບແນບອໍເດີ (Order Attachments, Slips & Artwork Proofs)"
                  sublabel="ສາມາດເລືອກ ຫຼື ລາກວາງໄດ້ຫຼາຍຮູບພ້ອມກັນ. ຮູບທຳອິດຈະເປັນຮູບຫຼັກສະແດງໃນຕາຕະລາງ"
                  values={formData.images}
                  onChange={(urls) => setFormData({ ...formData, images: urls })}
                  onPreview={(urls, idx) => {
                    openLightbox(urls, idx, `ຮູບແນບອໍເດີ: ${formData.orderNumber || 'ໃໝ່'}`);
                  }}
                />
              </div>

              {/* Submit Actions */}
              <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold"
                >
                  ຍົກເລີກ
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      status: 'pending',
                      notes: prev.notes.includes('[ສະບັບຮ່າງ]') ? prev.notes : `[ສະບັບຮ່າງ] ${prev.notes}`.trim(),
                    }))
                  }
                  className="px-4 py-2 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold transition text-xs"
                >
                  ບັນທຶກສະບັບຮ່າງ (Draft)
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2 rounded-xl bg-brand-blue hover:bg-brand-lightBlue text-white font-bold shadow-sm flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed transition"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>ກຳລັງບັນທຶກອໍເດີ...</span>
                    </>
                  ) : (
                    <span>ບັນທຶກອໍເດີ (Save Order)</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Delete Confirmation Popup Modal */}
      <ConfirmModal
        isOpen={!!deleteConfirmId}
        isLoading={isDeleting}
        onClose={() => !isDeleting && setDeleteConfirmId(null)}
        onConfirm={async () => {
          if (deleteConfirmId) {
            await handleDelete(deleteConfirmId);
          }
        }}
        title="ຢືນຢັນການລຶບອໍເດີ (Confirm Delete)"
        message="ທ່ານແນ່ໃຈບໍ່ວ່າຕ້ອງການລຶບອໍເດີນີ້ອອກຈາກລະບົບ? ການກະທຳນີ້ບໍ່ສາມາດກູ້ຄືນໄດ້."
        confirmText="ແມ່ນແລ້ວ, ລຶບເລີຍ"
        cancelText="ບໍ່, ຍົກເລີກ"
      />

      {/* Image Preview Lightbox Modal with Prev/Next Navigation */}
      <ImageLightboxModal
        isOpen={isLightboxOpen}
        images={lightboxImages}
        initialIndex={lightboxIndex}
        title={lightboxTitle}
        onClose={() => setIsLightboxOpen(false)}
      />
      {/* Sync Result Popup */}
      {syncPopup && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-sm w-full p-6 text-center space-y-3">
            <h3 className={`text-base font-black ${syncPopup.isError ? 'text-rose-600' : 'text-emerald-600'}`}>
              {syncPopup.title}
            </h3>
            <p className="text-xs text-slate-600">{syncPopup.message}</p>
            <button
              type="button"
              onClick={() => setSyncPopup(null)}
              className="w-full py-2 rounded-xl bg-brand-blue hover:bg-blue-700 text-white text-xs font-bold transition"
            >
              ຕົກລົງ (OK)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
