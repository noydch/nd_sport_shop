'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Phone,
  Menu,
  X,
  Globe,
  ChevronDown,
  Check,
  User,
  ShieldCheck,
  LogOut,
  Home,
  Shirt,
  Layers,
  Info,
  MessageCircle,
  ChevronRight
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { TRANSLATIONS, Language } from '../i18n/translations';
import { useAuth } from '../lib/auth-context';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  const { language, setLanguage, availableLanguages } = useLanguage();
  const { user, profile, role, signOut, switchRoleDemo } = useAuth();
  const t = TRANSLATIONS;

  const currentLangOption = availableLanguages.find((l) => l.code === language) || availableLanguages[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setLangDropdownOpen(false);
      }
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile menu is open (UX enhancement)
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  // Close all menus on ESC key (Accessibility & UX)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setLangDropdownOpen(false);
        setUserDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navItems = [
    { href: '/', label: t.nav.hero[language], icon: Home },
    { href: '/products', label: t.nav.products[language], icon: Shirt },
    { href: '/fabrics', label: t.nav.fabric[language], icon: Layers },
    { href: '/about', label: t.nav.about[language], icon: Info },
    { href: '/contact', label: t.nav.contact[language], icon: Phone },
  ];

  const handleSelectLang = (code: Language) => {
    setLanguage(code);
    setLangDropdownOpen(false);
  };

  const isAdminOrSuper = role === 'admin' || role === 'superadmin';

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm transition-all relative w-full max-w-full">
      {/* Top micro announcement bar */}
      <div className="bg-brand-darkBlue text-white text-xs py-1 px-3 sm:px-4 font-medium overflow-hidden w-full relative z-20">
        <div className="w-full max-w-7xl mx-auto flex justify-between items-center gap-2 min-w-0">
          <div className="flex items-center gap-1.5 min-w-0 truncate">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
            <span className="truncate text-[10px] sm:text-xs">{t.topBar.announcement[language]}</span>
          </div>
          <div className="hidden md:flex items-center gap-4 text-slate-300 shrink-0 text-xs">
            <a
              href="tel:02058872883"
              className="flex items-center gap-1.5 hover:text-white transition"
            >
              <Phone className="w-3.5 h-3.5 text-blue-400" />
              <span>020 5887 2883</span>
            </a>
            <span className="text-slate-600">|</span>
            <span className="text-slate-300">{t.topBar.delivery[language]}</span>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 relative z-20 bg-white/95">
        <div className="flex items-center justify-between h-14 sm:h-20 gap-1.5 sm:gap-4 w-full min-w-0">

          {/* Logo & Brand Identity */}
          <Link
            href="/"
            className="flex items-center gap-2 sm:gap-3 group cursor-pointer shrink min-w-0"
          >
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl overflow-hidden bg-white border border-slate-200 flex items-center justify-center p-0.5 shadow-sm group-hover:border-brand-blue group-hover:shadow-md transition-all shrink-0">
              <img
                src="/images/nd-logo.png"
                alt="ND SPORT"
                className="w-full h-full object-contain"
              />
            </div>

            <div className="flex flex-col min-w-0">
              <span className="text-sm sm:text-lg lg:text-xl font-black tracking-tight text-slate-900 group-hover:text-brand-blue transition whitespace-nowrap">
                ND SPORTWEAR
              </span>
              <span className="hidden xl:block text-[10px] text-slate-500 font-medium tracking-wide truncate max-w-[210px]">
                {t.nav.slogan[language]}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-1.5 shrink-0">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-2.5 lg:px-3 py-1.5 rounded-xl text-xs lg:text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${isActive
                      ? 'text-brand-blue bg-blue-50/80 font-black'
                      : 'text-slate-700 hover:text-brand-blue hover:bg-slate-100/90'
                    }`}
                >
                  {item.label}
                </Link>
              );
            })}

            {/* Admin Dashboard Link if role is admin or superadmin */}
            {isAdminOrSuper && (
              <Link
                href="/admin"
                className={`px-2.5 lg:px-3 py-1.5 rounded-xl text-xs lg:text-sm font-black flex items-center gap-1.5 transition whitespace-nowrap shrink-0 ${pathname.startsWith('/admin')
                    ? 'bg-brand-blue text-white shadow-sm'
                    : 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                  }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                <span>Admin</span>
                <span className="hidden xl:inline text-[9px] px-1 py-0.2 rounded bg-amber-200/90 text-amber-900 font-bold uppercase">
                  {role === 'superadmin' ? 'SUPER' : role}
                </span>
              </Link>
            )}
          </nav>

          {/* Right Action: Language Switcher & User Profile/Login */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">

            {/* Language Switcher Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className="flex items-center gap-1 px-1.5 sm:px-2.5 py-1.5 sm:py-2 rounded-xl border border-slate-200 hover:border-brand-blue/60 bg-slate-50 hover:bg-white text-xs font-bold text-slate-800 transition shadow-sm whitespace-nowrap shrink-0"
                aria-label="Change Language"
              >
                <span className="text-sm sm:text-base leading-none">{currentLangOption.flag}</span>
                <span className="hidden lg:inline">{currentLangOption.label}</span>
                <span className="hidden sm:inline lg:hidden text-[11px] font-bold">{currentLangOption.shortLabel}</span>
                <ChevronDown className="w-3 h-3 text-slate-400 transition-transform hidden sm:inline" />
              </button>

              <AnimatePresence>
                {langDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.15, ease: 'easeOut' }}
                    className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-200/90 py-1.5 z-50 overflow-hidden"
                  >
                    <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 flex items-center gap-1.5">
                      <Globe className="w-3 h-3 text-brand-blue" />
                      <span>Select Language</span>
                    </div>
                    {availableLanguages.map((lang) => {
                      const isSelected = lang.code === language;
                      return (
                        <button
                          key={lang.code}
                          onClick={() => handleSelectLang(lang.code)}
                          className={`w-full text-left px-3.5 py-2.5 text-xs font-bold flex items-center justify-between transition ${
                            isSelected
                              ? 'bg-brand-iceBlue text-brand-blue'
                              : 'text-slate-700 hover:bg-slate-50 hover:text-brand-blue'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="text-base leading-none">{lang.flag}</span>
                            <span>{lang.label}</span>
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-brand-blue" />}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* User Auth Profile / Login Button */}
            {user ? (
              <div className="relative" ref={userRef}>
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 sm:py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-brand-blue transition shadow-sm whitespace-nowrap shrink-0"
                >
                  <User className="w-3.5 h-3.5 text-blue-300 shrink-0" />
                  <span className="hidden sm:inline max-w-[70px] sm:max-w-[85px] truncate text-[11px] sm:text-xs">
                    {profile?.full_name || 'My Account'}
                  </span>
                  <span className={`text-[9px] px-1 sm:px-1.5 py-0.5 rounded font-black uppercase tracking-tight shrink-0 ${
                    role === 'superadmin' ? 'bg-red-500 text-white' : role === 'admin' ? 'bg-amber-400 text-slate-900' : 'bg-slate-700 text-slate-200'
                  }`}>
                    {role === 'superadmin' ? 'SUPER' : role}
                  </span>
                </button>

                <AnimatePresence>
                  {userDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      transition={{ duration: 0.15, ease: 'easeOut' }}
                      className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 overflow-hidden"
                    >
                      <div className="px-4 py-2 border-b border-slate-100">
                        <p className="text-xs font-bold text-slate-900">{profile?.full_name}</p>
                        <p className="text-[11px] text-slate-400 truncate">{profile?.email || profile?.phone}</p>
                        <div className="mt-1 flex items-center gap-1.5">
                          <span className="text-[10px] font-bold text-slate-400">Role:</span>
                          <span className="text-[10px] font-black uppercase text-brand-blue bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                            {role}
                          </span>
                        </div>
                      </div>

                      {isAdminOrSuper && (
                        <Link
                          href="/admin"
                          onClick={() => setUserDropdownOpen(false)}
                          className="w-full text-left px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 flex items-center gap-2"
                        >
                          <ShieldCheck className="w-4 h-4 text-amber-600" />
                          <span>ຈັດການລະບົບ (Admin Dashboard)</span>
                        </Link>
                      )}

                      {/* Quick Role Switcher for local testing & development */}
                      <div className="px-4 py-2 border-t border-slate-100 bg-slate-50/50">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                          Test Role Switcher:
                        </p>
                        <div className="flex gap-1">
                          {(['customer', 'admin', 'superadmin'] as const).map((r) => (
                            <button
                              key={r}
                              onClick={() => switchRoleDemo(r)}
                              className={`px-2 py-0.5 rounded text-[10px] font-bold transition ${
                                role === r ? 'bg-brand-blue text-white' : 'bg-white text-slate-600 border border-slate-200'
                              }`}
                            >
                              {r}
                            </button>
                          ))}
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          signOut();
                          setUserDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2 border-t border-slate-100 mt-1"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>ອອກຈາກລະບົບ (Logout)</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-1 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-brand-blue hover:bg-brand-lightBlue text-white text-xs font-bold transition shadow-sm whitespace-nowrap shrink-0"
              >
                <User className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">ເຂົ້າສູ່ລະບົບ (Login)</span>
                <span className="sm:hidden text-[11px]">Login</span>
              </Link>
            )}

            {/* Mobile hamburger menu toggle */}
            <div className="md:hidden flex items-center shrink-0">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className={`p-1.5 sm:p-2 rounded-xl transition shrink-0 ${
                  mobileMenuOpen ? 'bg-slate-100 text-brand-blue' : 'text-slate-700 hover:bg-slate-100'
                }`}
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Mobile Seamless Slide-Down Menu (Attached directly to Navbar with 0px gap) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop overlay (dims page content below header, doesn't blur the navbar) */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-10 md:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />

            {/* Seamless Full-Width Menu Container attached directly to bottom edge of Navbar */}
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="absolute top-full left-0 right-0 w-full bg-white border-b border-slate-200 shadow-2xl z-20 md:hidden overflow-hidden"
            >
              <div className="w-full max-w-7xl mx-auto px-4 py-3 space-y-1 bg-white">
                {navItems.map((item) => {
                  const isActive = pathname === item.href;
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`w-full px-3.5 py-3 rounded-xl text-sm font-bold flex items-center justify-between transition-all active:scale-[0.98] ${
                        isActive
                          ? 'bg-brand-blue text-white shadow-sm font-black'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-brand-blue'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition ${
                          isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                        }`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <span>{item.label}</span>
                      </div>
                      <ChevronRight className={`w-4 h-4 transition-transform ${isActive ? 'text-white/80' : 'text-slate-300'}`} />
                    </Link>
                  );
                })}

                {/* Admin Dashboard Pill if admin */}
                {isAdminOrSuper && (
                  <div className="pt-2 mt-1.5 border-t border-slate-100">
                    <Link
                      href="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full px-3.5 py-3 rounded-xl text-sm font-black bg-gradient-to-r from-amber-50 to-amber-100/70 border border-amber-200 text-amber-950 flex items-center justify-between shadow-sm active:scale-[0.98] transition"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-amber-400 text-slate-900 flex items-center justify-center font-black shrink-0">
                          <ShieldCheck className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-black">Admin Dashboard</span>
                            <span className="text-[9px] px-1 py-0.2 rounded font-black uppercase bg-amber-300 text-amber-950">
                              {role === 'superadmin' ? 'SUPER' : role}
                            </span>
                          </div>
                          <p className="text-[10px] text-amber-800/80 font-medium">ຈັດການລະບົບ & ສິນຄ້າ</p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-amber-600" />
                    </Link>
                  </div>
                )}

                {/* Quick Phone / WhatsApp contact shortcut at bottom of menu */}
                <div className="pt-2 mt-1 border-t border-slate-100 flex items-center justify-between px-2 text-xs text-slate-500">
                  <a
                    href="tel:02058872883"
                    className="flex items-center gap-1.5 hover:text-brand-blue font-bold text-[11px]"
                  >
                    <Phone className="w-3.5 h-3.5 text-brand-blue" />
                    <span>020 5887 2883</span>
                  </a>
                  <a
                    href="https://wa.me/8562058872883"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>WhatsApp Online</span>
                  </a>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
};
