'use client';

import React, { useState, useEffect } from 'react';
import { Customer, UserRole } from '@/lib/types/auth';
import { Store as StoreType, Employee } from '@/types';
import { getCustomers, updateCustomerRole } from '@/lib/services/customers-service';
import { getStores } from '@/lib/services/stores-service';
import { getEmployees, createEmployee, deleteEmployee } from '@/lib/services/employees-service';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase/client';
import { ShieldCheck, ShieldAlert, UserCheck, AlertTriangle, RefreshCw, Loader2, PlusCircle, Trash2, Building2 } from 'lucide-react';

export default function SuperAdminUsersPage() {
  const { role: myRole } = useAuth();
  const [users, setUsers] = useState<Customer[]>([]);
  const [stores, setStores] = useState<StoreType[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const [empShopId, setEmpShopId] = useState('');
  const [empName, setEmpName] = useState('');
  const [empPhone, setEmpPhone] = useState('');
  const [empPassword, setEmpPassword] = useState('');
  const [empRole, setEmpRole] = useState<'owner' | 'staff'>('owner');
  const [accountKind, setAccountKind] = useState<'employee' | 'customer'>('employee');
  const [creatingEmp, setCreatingEmp] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [data, storeList, empList] = await Promise.all([
        getCustomers(),
        getStores(),
        getEmployees(),
      ]);
      setUsers(data);
      setStores(storeList);
      setEmployees(empList);
      if (storeList.length > 0 && !empShopId) {
        setEmpShopId(storeList[0].id);
      }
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
      setMsg(err instanceof Error ? err.message : 'Could not update account role.');
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((accountKind === 'employee' && !empShopId) || !empName.trim() || !empPhone.trim() || empPassword.length < 6) return;
    setCreatingEmp(true);
    try {
      if (accountKind === 'customer') {
        const { data: sessionData } = await supabase.auth.getSession();
        const response = await fetch('/api/admin/accounts', {
          method: 'POST', headers: {
            'Content-Type': 'application/json',
            ...(sessionData.session?.access_token ? { Authorization: `Bearer ${sessionData.session.access_token}` } : {}),
          },
          body: JSON.stringify({ kind: 'customer', fullName: empName.trim(), phone: empPhone.trim(), password: empPassword }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Could not create customer account.');
        setEmpName(''); setEmpPhone(''); setEmpPassword('');
        setMsg(`Created customer account for "${result.customer.full_name}".`);
        await loadData();
        setTimeout(() => setMsg(null), 3500);
        return;
      }
      const { employee, error } = await createEmployee({
        shopId: empShopId,
        fullName: empName.trim(),
        phone: empPhone.trim(),
        password: empPassword.trim(),
        role: empRole,
      });
      if (error) throw new Error(error);
      if (employee) {
        setEmployees((prev) => [employee, ...prev]);
        setEmpName('');
        setEmpPhone('');
        setEmpPassword('');
        setMsg(`ສ້າງບັນຊີ ${empRole === 'owner' ? 'ເຈົ້າຂອງຮ້ານ' : 'ພະນັກງານ'} "${employee.fullName}" ສຳເລັດ!`);
        setTimeout(() => setMsg(null), 3500);
      }
    } catch (error: any) {
      setMsg(error.message || 'Could not create account.');
    } finally {
      setCreatingEmp(false);
    }
  };

  const handleDeleteEmployee = async (id: string) => {
    const { error } = await deleteEmployee(id);
    if (error) { setMsg(error); return; }
    setEmployees((prev) => prev.filter((e) => e.id !== id));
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

      {/* Create Shop Owner / Employee Account (Superadmin Only) */}
      <form
        onSubmit={handleCreateEmployee}
        className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
      >
        <div className="flex items-center gap-2">
          <Building2 className="w-5 h-5 text-brand-blue" />
          <h2 className="font-black text-sm text-slate-900">
            ສ້າງບັນຊີເຈົ້າຂອງຮ້ານ / ພະນັກງານແຍກຕາມຮ້ານ (Create Employee Account)
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <select
            value={accountKind}
            onChange={(e) => setAccountKind(e.target.value as 'employee' | 'customer')}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold bg-slate-50"
          >
            <option value="employee">Employee account</option>
            <option value="customer">Customer account</option>
          </select>
          {accountKind === 'employee' && (
          <select
            value={empShopId}
            onChange={(e) => setEmpShopId(e.target.value)}
            required
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:border-brand-blue focus:outline-none bg-slate-50"
          >
            <option value="">-- ເລືອກຮ້ານຄ້າ --</option>
            {stores.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          )}

          <input
            type="text"
            required
            placeholder="ຊື່-ນາມສະກຸນ"
            value={empName}
            onChange={(e) => setEmpName(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs focus:border-brand-blue focus:outline-none"
          />

          <input
            type="text"
            required
            placeholder="ເບີໂທ / Username (ເຊັ່ນ: 58872883)"
            value={empPhone}
            onChange={(e) => setEmpPhone(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs focus:border-brand-blue focus:outline-none"
          />

          <input
            type="password"
            required
            minLength={6}
            placeholder="ລະຫັດຜ່ານ (Password)"
            value={empPassword}
            onChange={(e) => setEmpPassword(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs focus:border-brand-blue focus:outline-none"
          />

          {accountKind === 'employee' && <select
            value={empRole}
            onChange={(e) => setEmpRole(e.target.value as 'owner' | 'staff')}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:border-brand-blue focus:outline-none bg-slate-50"
          >
            <option value="owner">ເຈົ້າຂອງຮ້ານ (Owner)</option>
            <option value="staff">ພະນັກງານ (Staff)</option>
          </select>}
        </div>

        <button
          type="submit"
          disabled={creatingEmp}
          className="inline-flex items-center gap-1.5 bg-brand-blue hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition disabled:opacity-50"
        >
          {creatingEmp ? <Loader2 className="w-4 h-4 animate-spin" /> : <PlusCircle className="w-4 h-4" />}
          <span>{accountKind === 'customer' ? 'Create customer account' : 'Create employee account'}</span>
        </button>

        {employees.length > 0 && (
          <div className="pt-3 border-t border-slate-100 space-y-2">
            <span className="text-[11px] font-bold text-slate-500 block">
              ລາຍຊື່ພະນັກງານທີ່ສ້າງໄວ້ ({employees.length}):
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {employees.map((emp) => {
                const shopName = stores.find((s) => s.id === emp.shopId)?.name || emp.shopId;
                return (
                  <div
                    key={emp.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-xs text-slate-900 truncate">{emp.fullName}</div>
                      <div className="text-[11px] text-slate-500">
                        {emp.phone} • <span className="font-bold text-brand-blue">{shopName}</span>
                      </div>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded bg-blue-100 text-brand-blue text-[10px] font-bold uppercase">
                        {emp.role}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteEmployee(emp.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </form>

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
                {users.length === 0 ? (
                  <tr><td colSpan={5} className="py-10 px-4 text-center text-slate-500">No real accounts found in Supabase yet.</td></tr>
                ) : users.map((u) => {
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
                          disabled={u.roleEditable === false || u.role === 'customer' || isUpdating}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition ${
                            u.roleEditable === false || u.role === 'customer' ? 'opacity-30 cursor-not-allowed bg-slate-100' : 'hover:bg-blue-50 text-slate-700 border-slate-200'
                          }`}
                        >
                          Customer
                        </button>
                        <button
                          onClick={() => handleRoleChange(u.id, 'graphic')}
                          disabled={u.roleEditable === false || u.role === 'graphic' || isUpdating}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition ${
                            u.roleEditable === false || u.role === 'graphic' ? 'opacity-30 cursor-not-allowed bg-slate-100' : 'hover:bg-purple-50 text-purple-800 border-purple-200'
                          }`}
                        >
                          Graphic
                        </button>
                        <button
                          onClick={() => handleRoleChange(u.id, 'admin')}
                          disabled={u.roleEditable === false || u.role === 'admin' || isUpdating}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition ${
                            u.roleEditable === false || u.role === 'admin' ? 'opacity-30 cursor-not-allowed bg-slate-100' : 'hover:bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          Admin
                        </button>
                        <button
                          onClick={() => handleRoleChange(u.id, 'superadmin')}
                          disabled={u.roleEditable === false || u.role === 'superadmin' || isUpdating}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition ${
                            u.roleEditable === false || u.role === 'superadmin' ? 'opacity-30 cursor-not-allowed bg-slate-100' : 'hover:bg-rose-50 text-rose-700 border-rose-200'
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
