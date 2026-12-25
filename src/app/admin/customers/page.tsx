'use client';

import React, { useState, useEffect } from 'react';
import { Customer } from '@/lib/types/auth';
import { getCustomers } from '@/lib/services/customers-service';
import { Users, Phone, Mail, ShoppingBag, Calendar, RefreshCw } from 'lucide-react';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = await getCustomers();
      setCustomers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
        <div>
          <h1 className="text-xl font-black text-slate-900">
            ຖານຂໍ້ມູນລູກຄ້າ & ອໍເດີ (Customer Database)
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            ລາຍຊື່ລູກຄ້າທີ່ລົງທະບຽນ ແລະ ປະຫວັດການສັ່ງຊື້ເສື້ອພິມລາຍ
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={load}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 text-xs font-bold transition disabled:opacity-50"
            title="ໂຫຼດຂໍ້ມູນຄືນ"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>ຣີເຟຣຊ</span>
          </button>
          <span className="text-xs font-bold text-brand-blue bg-blue-50 px-3 py-1.5 rounded-xl border border-blue-200 shrink-0">
            ທັງໝົດ {customers.length} ລາຍການ
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="w-8 h-8 border-4 border-brand-blue border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs font-bold text-slate-500">ກຳລັງໂຫຼດຂໍ້ມູນລູກຄ້າ...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3.5 px-4">ຊື່ລູກຄ້າ</th>
                  <th className="py-3.5 px-4">ເບີໂທລະສັບ</th>
                  <th className="py-3.5 px-4">ອີເມວ</th>
                  <th className="py-3.5 px-4">ຈຳນວນອໍເດີ</th>
                  <th className="py-3.5 px-4">ຍອດສັ່ງລວມ (Kip)</th>
                  <th className="py-3.5 px-4">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {c.name}
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-mono">
                      {c.phone}
                    </td>
                    <td className="py-3 px-4 text-slate-400">
                      {c.email || '-'}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-800 px-2 py-0.5 rounded font-bold">
                        <ShoppingBag className="w-3 h-3 text-slate-500" />
                        <span>{c.ordersCount} ອໍເດີ</span>
                      </span>
                    </td>
                    <td className="py-3 px-4 font-black text-brand-blue">
                      {c.totalSpent.toLocaleString('en-US')} ກີບ
                    </td>
                    <td className="py-3 px-4">
                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
                        c.role === 'superadmin' ? 'bg-rose-100 text-rose-700' : c.role === 'admin' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {c.role}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
