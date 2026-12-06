'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Phone, Mail, KeyRound, ArrowRight, ShieldCheck, CheckCircle2, AlertCircle, RefreshCw, MessageCircle } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { user, profile, role, isLoading: authLoading, sendOtp, verifyOtp, loginWithPassword, signOut } = useAuth();

  const [authMethod, setAuthMethod] = useState<'phone' | 'email' | 'password'>('phone');
  const [staffIdentifier, setStaffIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpToken, setOtpToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && user) router.replace('/');
  }, [authLoading, user, router]);

  const cleanPhone = (val: string) => {
    let clean = val.replace(/\s+/g, '');
    if (clean.startsWith('020')) {
      clean = '+85620' + clean.slice(3);
    } else if (clean.startsWith('20')) {
      clean = '+856' + clean;
    }
    return clean;
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    const res = await loginWithPassword(staffIdentifier, password);
    setLoading(false);
    if (res.error) {
      setErrorMsg(res.error);
    } else {
      setSuccessMsg('ເຂົ້າສູ່ລະບົບສຳເລັດແລ້ວ! (Login Successful)');
      router.replace('/');
    }
  };

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    setOtpToken(''); // Ensure input starts completely empty

    const identifier = authMethod === 'phone' ? cleanPhone(phone) : email;
    if (!identifier) {
      setErrorMsg('ກະລຸນາປ້ອນຂໍ້ມູນເບີໂທ ຫຼື ອີເມວ');
      setLoading(false);
      return;
    }

    const res = await sendOtp(identifier, authMethod === 'phone');
    setLoading(false);

    if (res.error) {
      setErrorMsg(res.error);
    } else if (authMethod === 'phone' && !res.autoSent) {
      setErrorMsg(`ບັນທຶກ OTP ແລ້ວ ແຕ່ສົ່ງ WhatsApp ບໍ່ສຳເລັດ: ${res.autoSendError || 'ກວດສອບ WhatsApp API credentials'}`);
    } else {
      setOtpSent(true);
      if (authMethod === 'phone') {
        setSuccessMsg(`ລະບົບໄດ້ສົ່ງລະຫັດ OTP 6 ຫຼັກ ເຂົ້າ WhatsApp ຂອງ ${phone} ແລ້ວ`);
      } else {
        setSuccessMsg(`ລະບົບໄດ້ສົ່ງລະຫັດ OTP ໄປທີ່ອີເມວ ${email} ແລ້ວ`);
      }
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpToken.trim() || otpToken.trim().length < 6) {
      setErrorMsg('ກະລຸນາປ້ອນລະຫັດ OTP 6 ຫຼັກ ໃຫ້ຄົບຖ້ວນ');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    const identifier = authMethod === 'phone' ? cleanPhone(phone) : email;
    const res = await verifyOtp(identifier, otpToken.trim(), authMethod === 'phone');
    setLoading(false);

    if (res.error) {
      setErrorMsg(res.error);
    } else {
      setSuccessMsg('ເຂົ້າສູ່ລະບົບສຳເລັດແລ້ວ! (Login Successful)');
      router.replace('/');
    }
  };

  if (authLoading || user) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center" aria-live="polite">
        <RefreshCw className="w-6 h-6 animate-spin text-brand-blue" aria-label="Loading" />
      </div>
    );
  }

  return (
    <div className="py-14 max-w-lg mx-auto px-4 sm:px-6">

      {/* Card Header */}
      <div className="text-center mb-8">
        <div className="w-14 h-14 rounded-2xl bg-brand-blue flex items-center justify-center text-white mx-auto shadow-lg shadow-brand-blue/20 mb-3">
          <span className="font-extrabold text-2xl tracking-tighter">ND</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
          ເຂົ້າສູ່ລະບົບດ້ວຍ OTP (Login with OTP)
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          ລະບົບຢືນຢັນຕົວຕົນຜ່ານ WhatsApp & ອີເມວ ສຳລັບຮ້ານ ND Sport
        </p>
      </div>

      {/* Main Login Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm relative">

        {/* If already logged in */}
        {user ? (
          <div className="text-center py-4 space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase">ເຂົ້າສູ່ລະບົບແລ້ວໃນຖານະ:</p>
              <h2 className="text-xl font-black text-slate-900 mt-0.5">{profile?.full_name}</h2>
              <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-black uppercase ${role === 'superadmin' ? 'bg-rose-100 text-rose-700' : role === 'admin' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-brand-blue'
                }`}>
                Role: {role}
              </span>
            </div>

            <div className="pt-4 flex flex-col gap-2">
              {(role === 'admin' || role === 'superadmin') && (
                <button
                  onClick={() => router.push('/admin')}
                  className="w-full bg-brand-blue hover:bg-brand-lightBlue text-white py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>ເຂົ້າສູ່ໜ້າ Admin Dashboard</span>
                </button>
              )}

              <button
                onClick={() => signOut()}
                className="w-full border border-slate-200 text-slate-600 hover:bg-slate-50 py-3 rounded-xl font-bold text-xs transition"
              >
                ອອກຈາກລະບົບ (Logout)
              </button>
            </div>
          </div>
        ) : (
          <div>
            {/* Method Tabs: Phone OTP vs Email OTP */}
            <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-2xl mb-6">
              <button
                onClick={() => {
                  setAuthMethod('phone');
                  setOtpSent(false);
                  setOtpToken('');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`py-2.5 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 ${authMethod === 'phone' ? 'bg-white text-brand-blue shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                <Phone className="w-3.5 h-3.5" />
                <span>ເບີໂທ (WhatsApp OTP)</span>
              </button>
              <button
                onClick={() => {
                  setAuthMethod('email');
                  setOtpSent(false);
                  setOtpToken('');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`py-2.5 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 ${authMethod === 'email' ? 'bg-white text-brand-blue shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>ອີເມວ (Email OTP)</span>
              </button>
              <button
                onClick={() => {
                  setAuthMethod('password');
                  setOtpSent(false);
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`py-2.5 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 ${authMethod === 'password' ? 'bg-white text-brand-blue shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>ລະຫັດຜ່ານ (ຮ້ານຄ້າ)</span>
              </button>
            </div>

            {/* Error / Success message alerts */}
            {errorMsg && (
              <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
            {successMsg && (
              <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Password Login (For Shop Owners & Staff) */}
            {authMethod === 'password' ? (
              <form onSubmit={handlePasswordLogin} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    ເບີໂທ ຫຼື Username (ຮ້ານຄ້າ / ພະນັກງານ):
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="ເຊັ່ນ: 55532553 ຫຼື noy"
                    value={staffIdentifier}
                    onChange={(e) => setStaffIdentifier(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-brand-blue focus:outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    ລະຫັດຜ່ານ (Password):
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-brand-blue focus:outline-none text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-brand-blue hover:bg-blue-700 text-white font-bold text-sm shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <span>{loading ? 'ກຳລັງກວດສອບ...' : 'ເຂົ້າສູ່ລະບົບ (Login)'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            ) : !otpSent ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                {authMethod === 'phone' ? (
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      ເບີໂທລະສັບ (WhatsApp Phone):
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                        🇱🇦
                      </span>
                      <input
                        type="tel"
                        required
                        placeholder="020 56780000"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-brand-blue bg-slate-50 focus:bg-white transition"
                      />
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      ລະບົບຈະສົ່ງລະຫັດ OTP 6 ຫຼັກ ເຂົ້າແອັບ WhatsApp ຂອງເບີນີ້
                    </p>
                  </div>
                ) : (
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      ອີເມວ (Email Address):
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-brand-blue bg-slate-50 focus:bg-white transition"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      ລະບົບຈະສົ່ງລະຫັດ OTP ຢືນຢັນໄປທີ່ Inbox ອີເມວຂອງທ່ານ
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-brand-blue hover:bg-brand-lightBlue text-white font-bold text-xs rounded-xl shadow-md shadow-brand-blue/20 transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>ຂໍລະຫັດ OTP (Send OTP)</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            ) : (
              /* STEP 2: Verify OTP (Empty clean input) */
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      ປ້ອນລະຫັດ OTP 6 ຫຼັກ ທີ່ໄດ້ຮັບ:
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setOtpSent(false);
                        setOtpToken('');
                        setErrorMsg(null);
                        setSuccessMsg(null);
                      }}
                      className="text-[11px] text-brand-blue hover:underline font-bold"
                    >
                      ປ່ຽນເບີໂທ
                    </button>
                  </div>

                  {/* Clean empty 6-digit input */}
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    autoFocus
                    required
                    placeholder="ປ້ອນລະຫັດ 6 ຫຼັກ"
                    value={otpToken}
                    onChange={(e) => setOtpToken(e.target.value.replace(/[^0-9]/g, ''))}
                    className="w-full text-center tracking-[0.4em] sm:tracking-[0.6em] text-2xl font-black py-3.5 rounded-xl border-2 border-slate-200 focus:outline-none focus:border-brand-blue bg-slate-50 focus:bg-white transition"
                  />
                  <p className="text-[11px] text-slate-500 mt-1.5 flex items-center gap-1">
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>ກະລຸນາກວດເບິ່ງຂໍ້ຄວາມໃນ WhatsApp ຂອງເບີ {phone}</span>
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading || otpToken.length < 6}
                  className="w-full py-3.5 bg-brand-blue hover:bg-brand-lightBlue text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <KeyRound className="w-4 h-4" />
                      <span>ຢືນຢັນ OTP ແລະ ເຂົ້າສູ່ລະບົບ (Verify & Login)</span>
                    </>
                  )}
                </button>

                <div className="text-center pt-2">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleSendOtp()}
                    className="text-xs text-slate-500 hover:text-brand-blue font-bold hover:underline"
                  >
                    ຍັງບໍ່ໄດ້ຮັບລະຫັດ? ສົ່ງໃໝ່ອີກຄັ້ງ (Resend OTP)
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

      </div>

    </div>
  );
}
