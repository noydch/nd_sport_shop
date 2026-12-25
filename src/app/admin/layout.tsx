'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import {
  Shirt,
  Layers,
  Users,
  ShieldCheck,
  LayoutDashboard,
  Lock,
  ExternalLink,
  ShoppingBag,
  Sparkles,
  Gift,
  Store,
  Bot,
  BarChart3
} from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { role, isLoading } = useAuth();

  const isStaff = role === 'graphic' || role === 'admin' || role === 'superadmin';
  const isAdminOrSuper = role === 'admin' || role === 'superadmin';
  const isSuper = role === 'superadmin';

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-brand-blue border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Guard: if not staff (graphic, admin, or superadmin)
  if (!isStaff) {
    return (
      <div className="py-20 max-w-md mx-auto px-4 text-center">
        <div className="w-16 h-16 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
          <Lock className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-black text-slate-900">ບໍ່ມີສິດເຂົ້າເຖິງ (Access Denied)</h2>
        <p className="text-xs text-slate-500 mt-2 leading-relaxed">
          ໜ້ານີ້ສະຫງວນໄວ້ສະເພາະ <strong>Graphic</strong>, <strong>Admin</strong> ແລະ <strong>Superadmin</strong> ເທົ່ານັ້ນ.
          ກະລຸນາເຂົ້າສູ່ລະບົບດ້ວຍບັນຊີທີ່ມີສິດ.
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <Link
            href="/login"
            className="w-full bg-brand-blue hover:bg-brand-lightBlue text-white py-3 rounded-xl font-bold text-xs shadow-sm transition"
          >
            ເຂົ້າສູ່ລະບົບ (Login)
          </Link>
          <Link
            href="/"
            className="w-full border border-slate-200 text-slate-600 hover:bg-slate-50 py-3 rounded-xl font-bold text-xs transition"
          >
            ກັບໄປໜ້າຫຼັກ (Home)
          </Link>
        </div>
      </div>
    );
  }

  const navItems = [
    { href: '/admin', label: 'ພາບລວມ (Overview)', icon: LayoutDashboard },
    ...(isAdminOrSuper
      ? [
          { href: '/admin/orders', label: 'ຈັດການອໍເດີ (Orders)', icon: ShoppingBag },
          { href: '/admin/finance', label: 'ສະຫຼຸບລາຍຮັບ-ລາຍຈ່າຍ (Finance)', icon: BarChart3 },
          { href: '/admin/promotions', label: 'ຈັດການໂປຣໂມຊັ່ນ (Promotions)', icon: Gift },
        ]
      : []),
    { href: '/admin/products', label: 'ຈັດການແບບເສື້ອ (Designs)', icon: Shirt },
    { href: '/admin/looks', label: 'ໂມເດວLookbook (Models)', icon: Sparkles },
    { href: '/admin/fabrics', label: 'ຈັດການປະເພດຜ້າ (Fabrics)', icon: Layers },
    { href: '/admin/collars', label: 'ຈັດການປະເພດຄໍເສື້ອ (Collars)', icon: Shirt },
    { href: '/admin/banners', label: 'ຮູບ Slide Show (Banners)', icon: Sparkles },
    ...(isAdminOrSuper
      ? [
          { href: '/admin/customers', label: 'ຂໍ້ມູນລູກຄ້າ (Customers)', icon: Users },
          { href: '/admin/facebook', label: 'Facebook Bot (Auto-Reply)', icon: Bot },
        ]
      : []),
  ];

  if (isSuper) {
    navItems.push({ href: '/admin/stores', label: 'ຈັດການຮ້ານຄ້າ (Stores)', icon: Store });
    navItems.push({ href: '/admin/users', label: 'ກວດສອບສິດ (Roles)', icon: ShieldCheck });
  }

  return (
    <div className="min-h-screen bg-slate-100/70 pb-12">
      
      {/* Top Admin Sub-bar */}
      <div className="bg-slate-900 text-white px-3 sm:px-6 py-2.5 sm:py-3 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
            <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg overflow-hidden bg-white flex items-center justify-center p-0.5 shrink-0">
              <img
                src="/images/nd-logo.png"
                alt="ND SPORT"
                className="w-full h-full object-contain"
              />
            </div>
            <span className="text-[11px] sm:text-xs font-black tracking-wider uppercase truncate">
              ND BACKOFFICE
            </span>
            <span className={`text-[9px] sm:text-[10px] font-black uppercase px-1.5 sm:px-2 py-0.5 rounded shrink-0 ${
              isSuper ? 'bg-rose-600 text-white' : 'bg-amber-400 text-slate-900'
            }`}>
              {role === 'superadmin' ? 'SUPER' : role}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/"
              className="text-[11px] sm:text-xs text-slate-400 hover:text-white flex items-center gap-1 transition whitespace-nowrap"
            >
              <span className="hidden sm:inline">ເບິ່ງໜ້າເວັບ</span>
              <span>Store</span>
              <ExternalLink className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Responsive Navigation: Horizontal Scroll on Mobile/Tablet, Sidebar on Desktop */}
          <aside className="lg:col-span-3 bg-white rounded-2xl p-2.5 sm:p-3.5 border border-slate-200 shadow-sm">
            <div className="hidden lg:block px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              ເມນູຈັດການລະບົບ
            </div>
            <nav className="flex lg:flex-col overflow-x-auto no-scrollbar gap-1 sm:gap-1.5">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap shrink-0 lg:shrink ${
                      isActive
                        ? 'bg-brand-blue text-white shadow-sm'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-brand-blue bg-slate-50/50 lg:bg-transparent'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </aside>

          {/* Main Admin Content */}
          <main className="lg:col-span-9 min-w-0">
            {children}
          </main>

        </div>
      </div>

    </div>
  );
}
