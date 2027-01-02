import { Order } from '@/types';
import { INITIAL_ORDERS } from '@/data/orders';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';

const STORAGE_KEY = 'nd_orders_data';

export const getOrders = async (): Promise<Order[]> => {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (data && !error && data.length > 0) {
        return data.map((item: any) => ({
          id: item.id,
          orderNumber: item.order_number || `ND-${item.id.slice(0, 6)}`,
          customerName: item.customer_name,
          customerFacebook: item.customer_facebook || '',
          customerPhone: item.customer_phone,
          customerWhatsApp: item.customer_whatsapp || item.customer_phone?.replace(/[^0-9]/g, ''),
          customerAddress: item.customer_address || '',
          productId: item.product_id,
          productCode: item.product_code || '',
          productName: item.product_name || '',
          collarType: item.collar_type || 'ຄໍມົນ',
          sleeveType: item.sleeve_type || undefined,
          fabricType: item.fabric_type || '',
          sizes: Array.isArray(item.sizes) ? item.sizes : [],
          paidQuantity: Number(item.paid_quantity ?? item.total_quantity ?? 1),
          freeQuantity: Number(item.free_quantity || 0),
          freeItems: Array.isArray(item.free_items) ? item.free_items : [],
          totalQuantity: Number(item.total_quantity || (Number(item.paid_quantity || 0) + Number(item.free_quantity || 0)) || 1),
          customDetails: item.custom_details || '',
          unitPrice: Number(item.unit_price || 0),
          costPrice: Number(item.cost_price || 0),
          plusSizeFee: item.plus_size_fee !== undefined && item.plus_size_fee !== null ? Number(item.plus_size_fee) : 22000,
          priceItems: Array.isArray(item.price_items) ? item.price_items : [],
          totalAmount: Number(item.total_amount || 0),
          depositAmount: Number(item.deposit_amount || 0),
          remainingAmount: Number(item.remaining_amount || 0),
          paymentStatus: item.payment_status || 'unpaid',
          orderDate: item.order_date || item.created_at?.slice(0, 10),
          productionDate: item.production_date || '',
          deliveryDate: item.delivery_date || '',
          status: item.status || 'pending',
          notes: item.notes || '',
          images: Array.isArray(item.images) ? item.images : [],
          promotionId: item.promotion_id || undefined,
          promotionName: item.promotion_name || undefined,
          createdAt: item.created_at,
          updatedAt: item.updated_at || item.created_at,
        }));
      }
    } catch (err) {
      console.warn('Supabase fetch failed for orders, using local store', err);
    }
  }

  return [];
};

export const getOrderById = async (id: string): Promise<Order | null> => {
  const orders = await getOrders();
  return orders.find((o) => o.id === id) || null;
};

export const createOrder = async (orderData: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): Promise<Order> => {
  const now = new Date().toISOString();
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
          const r = (Math.random() * 16) | 0;
          const v = c === 'x' ? r : (r & 0x3) | 0x8;
          return v.toString(16);
        });
  
  // Auto-calculate financial status
  const totalAmount = Number(orderData.totalAmount || 0);
  const depositAmount = Number(orderData.depositAmount || 0);
  const remainingAmount = Math.max(0, totalAmount - depositAmount);
  
  let paymentStatus = orderData.paymentStatus;
  if (depositAmount <= 0) {
    paymentStatus = 'unpaid';
  } else if (depositAmount >= totalAmount) {
    paymentStatus = 'paid';
  } else {
    paymentStatus = 'partial';
  }

  const newOrder: Order = {
    ...orderData,
    id,
    totalAmount,
    depositAmount,
    remainingAmount,
    paymentStatus,
    createdAt: now,
    updatedAt: now,
  };

  if (isSupabaseConfigured()) {
    try {
      const insertPayload: Record<string, any> = {
        id: newOrder.id,
        order_number: newOrder.orderNumber,
        customer_name: newOrder.customerName,
        customer_facebook: newOrder.customerFacebook,
        customer_phone: newOrder.customerPhone,
        customer_whatsapp: newOrder.customerWhatsApp,
        customer_address: newOrder.customerAddress,
        product_id: newOrder.productId || null,
        product_code: newOrder.productCode,
        product_name: newOrder.productName,
        collar_type: newOrder.collarType,
        sleeve_type: newOrder.sleeveType || 'short',
        fabric_type: newOrder.fabricType,
        sizes: newOrder.sizes,
        paid_quantity: newOrder.paidQuantity,
        free_quantity: newOrder.freeQuantity,
        free_items: newOrder.freeItems || [],
        total_quantity: newOrder.totalQuantity,
        custom_details: newOrder.customDetails,
        unit_price: newOrder.unitPrice,
        cost_price: newOrder.costPrice ?? 0,
        plus_size_fee: newOrder.plusSizeFee ?? 22000,
        price_items: newOrder.priceItems || [],
        total_amount: newOrder.totalAmount,
        deposit_amount: newOrder.depositAmount,
        remaining_amount: newOrder.remainingAmount,
        payment_status: newOrder.paymentStatus,
        order_date: newOrder.orderDate || new Date().toISOString().slice(0, 10),
        production_date: newOrder.productionDate || null,
        delivery_date: newOrder.deliveryDate || null,
        status: newOrder.status,
        notes: newOrder.notes,
        images: newOrder.images || [],
        promotion_id: newOrder.promotionId || null,
        promotion_name: newOrder.promotionName || null,
      };

      const { error } = await supabase.from('orders').insert(insertPayload);
      if (error) {
        if (
          error.message?.includes('cost_price') ||
          error.message?.includes('price_items') ||
          error.message?.includes('plus_size_fee') ||
          error.message?.includes('sleeve_type') ||
          error.message?.includes('free_items')
        ) {
          delete insertPayload.cost_price;
          delete insertPayload.price_items;
          delete insertPayload.plus_size_fee;
          delete insertPayload.sleeve_type;
          delete insertPayload.free_items;
          const { error: retryError } = await supabase.from('orders').insert(insertPayload);
          if (retryError) {
            console.error('Supabase insert order retry error:', retryError.message, retryError.details, retryError.hint);
            throw new Error(retryError.message || 'Failed to insert order into Supabase');
          }
        } else {
          console.error('Supabase insert order error:', error.message, error.code, error.details, error.hint);
          throw new Error(error.message || 'Failed to insert order into Supabase');
        }
      }
    } catch (err) {
      console.error('Error inserting order into Supabase', err);
    }
  }

  return newOrder;
};

export const updateOrder = async (id: string, updates: Partial<Order>): Promise<Order | null> => {
  const currentOrders = await getOrders();
  const existing = currentOrders.find((o) => o.id === id);
  if (!existing) return null;

  const now = new Date().toISOString();
  
  // Re-calculate financial status if total or deposit changed
  const totalAmount = updates.totalAmount !== undefined ? Number(updates.totalAmount) : existing.totalAmount;
  const depositAmount = updates.depositAmount !== undefined ? Number(updates.depositAmount) : existing.depositAmount;
  const remainingAmount = Math.max(0, totalAmount - depositAmount);
  
  let paymentStatus = updates.paymentStatus || existing.paymentStatus;
  if (depositAmount <= 0) {
    paymentStatus = 'unpaid';
  } else if (depositAmount >= totalAmount) {
    paymentStatus = 'paid';
  } else {
    paymentStatus = 'partial';
  }

  const updatedOrder: Order = {
    ...existing,
    ...updates,
    totalAmount,
    depositAmount,
    remainingAmount,
    paymentStatus,
    updatedAt: now,
  };

  if (isSupabaseConfigured()) {
    try {
      const dbPayload: any = {
        updated_at: now,
      };
      if (updates.orderNumber) dbPayload.order_number = updates.orderNumber;
      if (updates.customerName) dbPayload.customer_name = updates.customerName;
      if (updates.customerFacebook !== undefined) dbPayload.customer_facebook = updates.customerFacebook;
      if (updates.customerPhone) dbPayload.customer_phone = updates.customerPhone;
      if (updates.customerWhatsApp) dbPayload.customer_whatsapp = updates.customerWhatsApp;
      if (updates.customerAddress !== undefined) dbPayload.customer_address = updates.customerAddress;
      if (updates.productId !== undefined) dbPayload.product_id = updates.productId;
      if (updates.productCode !== undefined) dbPayload.product_code = updates.productCode;
      if (updates.productName !== undefined) dbPayload.product_name = updates.productName;
      if (updates.collarType !== undefined) dbPayload.collar_type = updates.collarType;
      if (updates.sleeveType !== undefined) dbPayload.sleeve_type = updates.sleeveType;
      if (updates.fabricType !== undefined) dbPayload.fabric_type = updates.fabricType;
      if (updates.sizes) dbPayload.sizes = updates.sizes;
      if (updates.paidQuantity !== undefined) dbPayload.paid_quantity = updates.paidQuantity;
      if (updates.freeQuantity !== undefined) dbPayload.free_quantity = updates.freeQuantity;
      if (updates.freeItems !== undefined) dbPayload.free_items = updates.freeItems;
      if (updates.totalQuantity !== undefined) dbPayload.total_quantity = updates.totalQuantity;
      if (updates.customDetails !== undefined) dbPayload.custom_details = updates.customDetails;
      if (updates.unitPrice !== undefined) dbPayload.unit_price = updates.unitPrice;
      if (updates.costPrice !== undefined) dbPayload.cost_price = updates.costPrice;
      if (updates.plusSizeFee !== undefined) dbPayload.plus_size_fee = updates.plusSizeFee;
      if (updates.priceItems !== undefined) dbPayload.price_items = updates.priceItems;
      dbPayload.total_amount = totalAmount;
      dbPayload.deposit_amount = depositAmount;
      dbPayload.remaining_amount = remainingAmount;
      dbPayload.payment_status = paymentStatus;
      if (updates.orderDate !== undefined) dbPayload.order_date = updates.orderDate;
      if (updates.productionDate !== undefined) dbPayload.production_date = updates.productionDate;
      if (updates.deliveryDate !== undefined) dbPayload.delivery_date = updates.deliveryDate;
      if (updates.status !== undefined) dbPayload.status = updates.status;
      if (updates.notes !== undefined) dbPayload.notes = updates.notes;
      if (updates.images !== undefined) dbPayload.images = updates.images;
      if (updates.promotionId !== undefined) dbPayload.promotion_id = updates.promotionId;
      if (updates.promotionName !== undefined) dbPayload.promotion_name = updates.promotionName;

      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
      await supabase
        .from('orders')
        .update(dbPayload)
        .eq(isUuid ? 'id' : 'order_number', isUuid ? id : existing.orderNumber);
    } catch (err) {
      console.error('Error updating Supabase order', err);
    }
  }

  return updatedOrder;
};

export const deleteOrder = async (id: string): Promise<boolean> => {
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  if (isSupabaseConfigured() && isUuid) {
    try {
      await supabase.from('orders').delete().eq('id', id);
    } catch (err) {
      console.error('Error deleting Supabase order', err);
    }
  }

  return true;
};

export const syncLocalOrdersToSupabase = async (): Promise<{ synced: number; error?: string }> => {
  if (!isSupabaseConfigured() || typeof window === 'undefined') {
    return { synced: 0, error: 'Supabase not configured' };
  }
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return { synced: 0 };

  let localOrders: Order[] = [];
  try {
    localOrders = JSON.parse(raw);
  } catch {
    return { synced: 0, error: 'Invalid localStorage data' };
  }

  if (localOrders.length === 0) return { synced: 0 };

  const rows = localOrders.map((o) => ({
    order_number: o.orderNumber,
    customer_name: o.customerName,
    customer_facebook: o.customerFacebook || '',
    customer_phone: o.customerPhone,
    customer_whatsapp: o.customerWhatsApp || '',
    customer_address: o.customerAddress || '',
    product_id: o.productId,
    product_code: o.productCode,
    product_name: o.productName,
    collar_type: o.collarType,
    fabric_type: o.fabricType || '',
    sizes: o.sizes || [],
    paid_quantity: o.paidQuantity,
    free_quantity: o.freeQuantity || 0,
    total_quantity: o.totalQuantity,
    custom_details: o.customDetails || '',
    unit_price: o.unitPrice,
    cost_price: o.costPrice ?? 0,
    total_amount: o.totalAmount,
    deposit_amount: o.depositAmount,
    remaining_amount: o.remainingAmount,
    payment_status: o.paymentStatus,
    order_date: o.orderDate,
    production_date: o.productionDate || null,
    delivery_date: o.deliveryDate || null,
    status: o.status,
    notes: o.notes || '',
    images: o.images || [],
    promotion_id: o.promotionId || null,
    promotion_name: o.promotionName || null,
  }));

  const { error } = await supabase
    .from('orders')
    .upsert(rows, { onConflict: 'order_number' });

  if (error) {
    return { synced: 0, error: error.message };
  }

  return { synced: rows.length };
};
