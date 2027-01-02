'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getProducts } from '@/lib/services/products-service';
import { getFabrics } from '@/lib/services/fabrics-service';
import { getCustomers } from '@/lib/services/customers-service';
import { getOrders } from '@/lib/services/orders-service';
import { getLooks } from '@/lib/services/looks-service';
import {
  Shirt,
  Layers,
  Users,
  ShoppingBag,
  Sparkles,
  PlusCircle,
  ArrowUpRight,
  Clock,
  DollarSign,
  AlertCircle,
  RefreshCw,
  Loader2
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [productCount, setProductCount] = useState(0);
  const [fabricCount, setFabricCount] = useState(0);
  const [customerCount, setCustomerCount] = useState(0);
  const [orderCount, setOrderCount] = useState(0);
  const [inProductionCount, setInProductionCount] = useState(0);
  const [lookCount, setLookCount] = useState(0);
  const [totalDeposit, setTotalDeposit] = useState(0);
  const [totalPaidFull, setTotalPaidFull] = useState(0);
  const [totalRemaining, setTotalRemaining] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [p, f, c, o, l] = await Promise.all([
        getProducts(),
        getFabrics(),
        getCustomers(),
        getOrders(),
        getLooks()
      ]);
      setProductCount(p.length);
      setFabricCount(f.length);
      setCustomerCount(c.length);
      setOrderCount(o.length);
      setLookCount(l.length);

      const inProd = o.filter(item => item.status === 'in_production').length;
      setInProductionCount(inProd);

      const partialDeposit = o
        .filter((item) => item.paymentStatus === 'partial')
        .reduce((sum, item) => sum + (item.depositAmount || 0), 0);
      const paidFull = o
        .filter((item) => item.paymentStatus === 'paid')
        .reduce((sum, item) => sum + (item.depositAmount || item.totalAmount || 0), 0);
      const remaining = o.reduce((sum, item) => sum + (item.remainingAmount || 0), 0);
      setTotalDeposit(partialDeposit);
      setTotalPaidFull(paidFull);
      setTotalRemaining(remaining);
    } catch (err) {
      console.error('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const stats = [
    {
      title: 'ອໍເດີທັງໝົດ (Total Orders)',
      count: orderCount,
      sub: `${inProductionCount} ອໍເດີກຳລັງຜະລິດ`,
      icon: ShoppingBag,
      href: '/admin/orders',
      color: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    {
      title: 'ແບບເສື້ອ (Shirt Designs)',
      count: productCount,
      sub: 'ລາຍເສື້ອກິລາ & ທີມງານ',
      icon: Shirt,
      href: '/admin/products',
      color: 'bg-blue-50 text-brand-blue border-blue-200',
    },
    {
      title: 'ໂມເດວ Lookbook (Models)',
      count: lookCount,
      sub: 'ນາຍແບບ/ນາງແບບໜ້າຫຼັກ',
      icon: Sparkles,
      href: '/admin/looks',
      color: 'bg-pink-50 text-pink-700 border-pink-200',
    },
    {
      title: 'ປະເພດຜ້າ (Fabric Types)',
      count: fabricCount,
      sub: 'ຜ້າໄມໂຄຣ & ລະບາຍອາກາດ',
      icon: Layers,
      href: '/admin/fabrics',
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    {
      title: 'ຖານຂໍ້ມູນລູກຄ້າ (Customers)',
      count: customerCount,
      sub: 'ລູກຄ້າທີ່ລົງທະບຽນ',
      icon: Users,
      href: '/admin/customers',
      color: 'bg-purple-50 text-purple-700 border-purple-200',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">
            ແຜງຄວບຄຸມລະບົບ (Dashboard Overview)
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            ຕິດຕາມອໍເດີ, ເງິນມັດຈຳ/ຄ້າງຈ່າຍ, ໂມເດວ Lookbook, ແບບເສື້ອ ແລະ ປະເພດຜ້າ
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={load}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 text-xs font-bold transition disabled:opacity-50"
            title="ໂຫຼດຂໍ້ມູນຄືນ"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>ຣີເຟຣຊ</span>
          </button>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 bg-brand-blue hover:bg-brand-lightBlue text-white px-4 py-2.5 rounded-xl text-xs font-bold transition shadow-sm"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>ສ້າງອໍເດີໃໝ່</span>
          </Link>
          <Link
            href="/admin/looks"
            className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>ຈັດການໂມເດວ</span>
          </Link>
        </div>
      </div>

      {/* Financial & Production Quick Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl p-4 text-white shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold text-amber-100 uppercase tracking-wider">ກຳລັງຜະລິດ (In Production)</div>
            <div className="text-2xl font-black mt-0.5">{inProductionCount} ລາຍການ</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
            <Clock className="w-5 h-5 text-white" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-2xl p-4 text-white shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold text-emerald-100 uppercase tracking-wider">ຍອດເງິນມັດຈຳ (Partial Deposit)</div>
            <div className="text-xl font-black mt-0.5">{totalDeposit.toLocaleString('en-US')} ກີບ</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
            <DollarSign className="w-5 h-5 text-white" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-4 text-white shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold text-blue-100 uppercase tracking-wider">ຊຳລະຄົບແລ້ວ (Paid 100%)</div>
            <div className="text-xl font-black mt-0.5">{totalPaidFull.toLocaleString('en-US')} ກີບ</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
            <DollarSign className="w-5 h-5 text-white" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-rose-500 to-rose-600 rounded-2xl p-4 text-white shadow-sm flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold text-rose-100 uppercase tracking-wider">ຍອດເງິນຄ້າງຈ່າຍ (Remaining Due)</div>
            <div className="text-xl font-black mt-0.5">{totalRemaining.toLocaleString('en-US')} ກີບ</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
            <AlertCircle className="w-5 h-5 text-white" />
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {stats.map((item, idx) => {
          const Icon = item.icon;
          return (
            <Link
              key={idx}
              href={item.href}
              className={`p-6 rounded-2xl border ${item.color} bg-white shadow-sm hover:shadow-md transition-all group flex flex-col justify-between`}
            >
              <div className="flex items-center justify-between">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 group-hover:scale-105 transition">
                  <Icon className="w-6 h-6" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-slate-800 transition" />
              </div>

              <div className="mt-4">
                <span className="text-3xl font-black text-slate-900">{item.count}</span>
                <p className="text-xs font-black text-slate-700 mt-1">{item.title}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{item.sub}</p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick Action Info Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h3 className="text-sm font-black text-slate-900 mb-2">
          ລະບົບ Dynamic Data ບໍ່ມີການ Hardcode:
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed">
          ທຸກໆການເພີ່ມ, ແກ້ໄຂ, ຫຼື ລຶບແບບເສື້ອ ແລະ ປະເພດຜ້າໃນແຜງຄວບຄຸມນີ້ ຈະຖືກບັນທຶກລົງໃນ
          <strong> Supabase Database</strong> ໂດຍກົງ ແລະ ອັບເດດໜ້າເວັບຫຼັກທັນທີ
          ພ້ອມທັງມີລະບົບກວດສອບ Role: <strong>Customer</strong> (ເບິ່ງ/ສັ່ງຊື້), <strong>Admin</strong> (ຈັດການສິນຄ້າ/ຜ້າ),
          ແລະ <strong>Superadmin</strong> (ກຳນົດສິດຜູ້ໃຊ້ງານທັງໝົດ).
        </p>
      </div>
    </div>
  );
}
