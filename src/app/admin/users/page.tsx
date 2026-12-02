'use client';

import React, { useState, useEffect } from 'react';
import { Customer, UserRole } from '@/lib/types/auth';
import { getCustomers, updateCustomerRole } from '@/lib/services/customers-service';
import { useAuth } from '@/lib/auth-context';
import { ShieldCheck, ShieldAlert, UserCheck, AlertTriangle, RefreshCw, Loader2 } from 'lucide-react';

export default function SuperAdminUsersPage() {
  const { role: myRole } = useAuth();
  const [users, setUsers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getCustomers();
      setUsers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    setUpdatingUserId(userId);
    try {
      await updateCustomerRole(userId, newRole);
      setMsg(`ອັບເດດສິດຂອງຜູ້ໃຊ້ງານເປັນ ${newRole.toUpperCase()} ສຳເລັດແລ້ວ!`);
      await loadData();
      setTimeout(() => setMsg(null), 3000);
    } catch (err) {
      console.error('Update role error:', err);
    } finally {
      setUpdatingUserId(null);
    }
  };

  if (myRole !== 'superadmin') {
    return (
      <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center">
        <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-slate-800">ສະຫງວນໄວ້ສະເພາະ Superadmin</h2>
        <p className="text-xs text-slate-500 mt-1">ທ່ານບໍ່ມີສິດໃນການປ່ຽນແປງ Role ຂອງຜູ້ໃຊ້ອື່ນໆ</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl font-black text-slate-900">
              ກວດສອບ ແລະ ກຳນົດສິດ (Role Management)
            </h1>
            <span className="text-[10px] font-black uppercase bg-rose-600 text-white px-2 py-0.5 rounded shrink-0">
              Superadmin Only
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            ເລືອກປັບປ່ຽນສິດຂອງບັນຊີຜູ້ໃຊ້ລະຫວ່າງ Customer, Graphic, Admin, ແລະ Superadmin
          </p>
        </div>

        <button
          onClick={loadData}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 text-xs font-bold transition disabled:opacity-50 shrink-0 self-start sm:self-auto"
          title="ໂຫຼດຂໍ້ມູນຄືນ"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>ຣີເຟຣຊ</span>
        </button>
      </div>

      {msg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2">
          <UserCheck className="w-4 h-4" />
          <span>{msg}</span>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="w-8 h-8 border-4 border-brand-blue border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs font-bold text-slate-500">ກຳລັງໂຫຼດຂໍ້ມູນຜູ້ໃຊ້ງານ...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3.5 px-4">ຊື່ຜູ້ໃຊ້</th>
                  <th className="py-3.5 px-4">ເບີໂທລະສັບ</th>
                  <th className="py-3.5 px-4">ອີເມວ</th>
                  <th className="py-3.5 px-4">Role ປັດຈຸບັນ</th>
                  <th className="py-3.5 px-4 text-right">ປັບປ່ຽນ Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {users.map((u) => {
                  const isUpdating = updatingUserId === u.id;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {u.name}
                      </td>
                      <td className="py-3 px-4 text-slate-700 font-mono">
                        {u.phone}
                      </td>
                      <td className="py-3 px-4 text-slate-400">
                        {u.email || '-'}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-md ${
                          u.role === 'superadmin'
                            ? 'bg-rose-100 text-rose-700 border border-rose-200'
                            : u.role === 'admin'
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : u.role === 'graphic'
                                ? 'bg-purple-100 text-purple-800 border border-purple-200'
                                : 'bg-slate-100 text-slate-600'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-1.5">
                        <button
                          onClick={() => handleRoleChange(u.id, 'customer')}
                          disabled={u.role === 'customer' || isUpdating}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition ${
                            u.role === 'customer' ? 'opacity-30 cursor-not-allowed bg-slate-100' : 'hover:bg-blue-50 text-slate-700 border-slate-200'
                          }`}
                        >
                          Customer
                        </button>
                        <button
                          onClick={() => handleRoleChange(u.id, 'graphic')}
                          disabled={u.role === 'graphic' || isUpdating}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition ${
                            u.role === 'graphic' ? 'opacity-30 cursor-not-allowed bg-slate-100' : 'hover:bg-purple-50 text-purple-800 border-purple-200'
                          }`}
                        >
                          Graphic
                        </button>
                        <button
                          onClick={() => handleRoleChange(u.id, 'admin')}
                          disabled={u.role === 'admin' || isUpdating}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition ${
                            u.role === 'admin' ? 'opacity-30 cursor-not-allowed bg-slate-100' : 'hover:bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          Admin
                        </button>
                        <button
                          onClick={() => handleRoleChange(u.id, 'superadmin')}
                          disabled={u.role === 'superadmin' || isUpdating}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition ${
                            u.role === 'superadmin' ? 'opacity-30 cursor-not-allowed bg-slate-100' : 'hover:bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          Superadmin
                        </button>
                        {isUpdating && (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-blue inline ml-1 align-middle" />
                        )}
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
