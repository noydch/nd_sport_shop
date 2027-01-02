'use client';

import React, { useState, useEffect } from 'react';
import { Order } from '@/types';
import { getOrders } from '@/lib/services/orders-service';
import {
  BarChart3,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Shirt,
  RefreshCw,
  Gift,
  ShoppingBag,
} from 'lucide-react';

export default function AdminFinancePage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getOrders();
      setOrders(data);
    } catch (err) {
      console.error('Failed to load orders for finance summary:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getOrderCost = (o: Order) => {
    const freeCost =
      o.freeItems && o.freeItems.length > 0
        ? o.freeItems.reduce((sum, it) => sum + (Number(it.costPrice) || 0) * (Number(it.quantity) || 0), 0)
        : 0;
    if (o.priceItems && o.priceItems.length > 0) {
      return (
        o.priceItems.reduce(
          (sum, it) => sum + (Number(it.costPrice) || 0) * (Number(it.quantity) || 0),
          0
        ) + freeCost
      );
    }
    if (o.freeItems && o.freeItems.length > 0) {
      return (o.costPrice || 0) * (o.paidQuantity || 0) + freeCost;
    }
    const qtyTotal = o.totalQuantity || (o.paidQuantity || 0) + (o.freeQuantity || 0);
    return (o.costPrice || 0) * qtyTotal;
  };

  const activeOrders = orders.filter((o) => o.status !== 'cancelled' && o.status !== 'pending');
  const totalRevenue = activeOrders.reduce((s, o) => s + (o.totalAmount || 0), 0);
  const totalDeposit = activeOrders.reduce((s, o) => s + (o.depositAmount || 0), 0);
  const totalRemaining = activeOrders.reduce((s, o) => s + (o.remainingAmount || 0), 0);
  const totalCost = activeOrders.reduce((s, o) => s + getOrderCost(o), 0);
  const netProfit = totalRevenue - totalCost;

  const totalPaidShirts = activeOrders.reduce((s, o) => s + (o.paidQuantity || 0), 0);
  const totalFreeShirts = activeOrders.reduce((s, o) => s + (o.freeQuantity || 0), 0);
  const totalSoldShirts = activeOrders.reduce(
    (s, o) => s + (o.totalQuantity || (o.paidQuantity || 0) + (o.freeQuantity || 0)),
    0
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-brand-blue" />
            <span>ສະຫຼຸບລາຍຮັບ-ລາຍຈ່າຍ (Finance Summary)</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            ຄຳນວນຈາກອໍເດີທີ່ບໍ່ໄດ້ຍົກເລີກ ({activeOrders.length} ອໍເດີ) — ຕົ້ນທຶນຄິດໄລ່ລວມທັງໂຕແຖມ
          </p>
        </div>

        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 transition self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-brand-blue' : ''}`} />
          <span>ຣີເຟຣຊ (Refresh)</span>
        </button>
      </div>

      {/* Main KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-blue-200 shadow-xs">
          <div className="flex items-center justify-between text-blue-600 mb-2">
            <span className="text-xs font-bold">ລາຍຮັບທັງໝົດ (Total Revenue)</span>
            <DollarSign className="w-5 h-5" />
          </div>
          <p className="text-2xl font-black text-blue-900">{totalRevenue.toLocaleString('en-US')} ກີບ</p>
          <p className="text-[11px] text-slate-500 mt-1">
            ຮັບແລ້ວ {totalDeposit.toLocaleString('en-US')} | ຄ້າງ {totalRemaining.toLocaleString('en-US')}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-rose-200 shadow-xs">
          <div className="flex items-center justify-between text-rose-600 mb-2">
            <span className="text-xs font-bold">ລາຍຈ່າຍຕົ້ນທຶນ (Total Cost)</span>
            <TrendingDown className="w-5 h-5" />
          </div>
          <p className="text-2xl font-black text-rose-700">{totalCost.toLocaleString('en-US')} ກີບ</p>
          <p className="text-[11px] text-slate-500 mt-1">ຄິດໄລ່ຈາກທຸກໂຕ (ລວມໂຕແຖມ)</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-xs">
          <div className="flex items-center justify-between text-emerald-600 mb-2">
            <span className="text-xs font-bold">ກຳໄລສຸດທິ (Net Profit)</span>
            <TrendingUp className="w-5 h-5" />
          </div>
          <p className={`text-2xl font-black ${netProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
            {netProfit.toLocaleString('en-US')} ກີບ
          </p>
          <p className="text-[11px] text-slate-500 mt-1">ລາຍຮັບ - ຕົ້ນທຶນລວມ</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-amber-200 shadow-xs">
          <div className="flex items-center justify-between text-amber-600 mb-2">
            <span className="text-xs font-bold">ຂາຍໄປແລ້ວທັງໝົດ (ລວມໂຕແຖມ)</span>
            <Shirt className="w-5 h-5" />
          </div>
          <p className="text-2xl font-black text-amber-800">{totalSoldShirts.toLocaleString('en-US')} ໂຕ</p>
          <div className="flex items-center gap-3 text-[11px] text-amber-700 mt-1 font-bold">
            <span className="inline-flex items-center gap-1">
              <ShoppingBag className="w-3 h-3" /> ຊື້ {totalPaidShirts.toLocaleString('en-US')} ໂຕ
            </span>
            <span className="inline-flex items-center gap-1">
              <Gift className="w-3 h-3" /> ແຖມ {totalFreeShirts.toLocaleString('en-US')} ໂຕ
            </span>
          </div>
        </div>
      </div>

      {/* Orders Breakdown Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-black text-slate-800">ລາຍລະອຽດລາຍຮັບ-ລາຍຈ່າຍຕາມອໍເດີ</h2>
          <span className="text-xs font-bold text-slate-500">{activeOrders.length} ລາຍການ</span>
        </div>

        {activeOrders.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            {loading ? 'ກຳລັງໂຫຼດຂໍ້ມູນ...' : 'ຍັງບໍ່ມີຂໍ້ມູນອໍເດີ'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-100">
                <tr>
                  <th className="px-4 py-3">ເລກອໍເດີ</th>
                  <th className="px-4 py-3">ລູກຄ້າ</th>
                  <th className="px-4 py-3 text-right">ຈຳນວນຊື້</th>
                  <th className="px-4 py-3 text-right">ແຖມ</th>
                  <th className="px-4 py-3 text-right">ລວມ (ໂຕ)</th>
                  <th className="px-4 py-3 text-right">ລາຄາຂາຍ/ໂຕ</th>
                  <th className="px-4 py-3 text-right">ຕົ້ນທຶນ/ໂຕ</th>
                  <th className="px-4 py-3 text-right">ລາຍຮັບ</th>
                  <th className="px-4 py-3 text-right">ຕົ້ນທຶນລວມ</th>
                  <th className="px-4 py-3 text-right">ກຳໄລ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeOrders.map((o) => {
                  const qtyTotal = o.totalQuantity || (o.paidQuantity || 0) + (o.freeQuantity || 0);
                  const orderCost = getOrderCost(o);
                  const orderProfit = (o.totalAmount || 0) - orderCost;
                  return (
                    <tr key={o.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-bold text-slate-800">{o.orderNumber}</td>
                      <td className="px-4 py-3 text-slate-600">{o.customerName}</td>
                      <td className="px-4 py-3 text-right">{o.paidQuantity || 0}</td>
                      <td className="px-4 py-3 text-right text-amber-600 font-bold">{o.freeQuantity || 0}</td>
                      <td className="px-4 py-3 text-right font-black text-slate-900">{qtyTotal}</td>
                      <td className="px-4 py-3 text-right text-slate-600">
                        {(o.unitPrice || 0).toLocaleString('en-US')}
                      </td>
                      <td className="px-4 py-3 text-right text-rose-500">
                        {(o.costPrice || 0).toLocaleString('en-US')}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-blue-700">
                        {(o.totalAmount || 0).toLocaleString('en-US')}
                      </td>
                      <td className="px-4 py-3 text-right text-rose-600">
                        {orderCost.toLocaleString('en-US')}
                      </td>
                      <td
                        className={`px-4 py-3 text-right font-bold ${
                          orderProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {orderProfit.toLocaleString('en-US')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
