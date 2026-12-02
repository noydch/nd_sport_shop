'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Promotion } from '@/types';
import { getWebsitePromotions, isPromotionValid } from '@/lib/services/promotions-service';
import { Gift, Sparkles, ArrowRight, X, Flame, Clock } from 'lucide-react';

export const PromoBanner: React.FC = () => {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [isDismissed, setIsDismissed] = useState(false);
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  } | null>(null);

  useEffect(() => {
    const fetchPromos = async () => {
      const data = await getWebsitePromotions();
      setPromotions(data);
    };
    fetchPromos();
  }, []);

  const currentPromo = promotions[0];

  // Countdown timer effect
  useEffect(() => {
    if (!currentPromo || !currentPromo.endDate) {
      setTimeLeft(null);
      return;
    }

    const calculateTime = () => {
      const end = new Date(currentPromo.endDate!);
      if (currentPromo.endDate!.length === 10) {
        end.setHours(23, 59, 59, 999);
      }
      const diff = end.getTime() - new Date().getTime();

      if (diff <= 0) {
        // Expired!
        setTimeLeft(null);
        setPromotions((prev) => prev.filter((p) => p.id !== currentPromo.id));
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [currentPromo]);

  if (isDismissed || promotions.length === 0 || !currentPromo || !isPromotionValid(currentPromo)) {
    return null;
  }

  return (
    <div className="relative bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white shadow-lg overflow-hidden border-y border-amber-400/40 w-full">
      {/* Background ambient pattern */}
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 relative z-10 flex flex-col md:flex-row items-center justify-between gap-3 text-center sm:text-left min-w-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0 shadow-xs">
            <Gift className="w-5 h-5 text-white animate-bounce" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
              <span className="bg-slate-900/40 text-amber-200 text-[10px] font-black uppercase px-2 py-0.5 rounded-full border border-amber-300/30">
                {currentPromo.badgeText || 'HOT PROMO 🔥'}
              </span>
              <h4 className="font-black text-xs sm:text-sm tracking-tight text-white drop-shadow-xs">
                {currentPromo.name}
              </h4>
            </div>

            <p className="text-[11px] sm:text-xs text-amber-50 font-medium truncate max-w-2xl mt-0.5">
              {currentPromo.description ||
                `ສັ່ງຄົບ ${currentPromo.buyQuantity} ໂຕ ແຖມຟຣີ ${currentPromo.freeQuantity} ໂຕ! ${
                  currentPromo.isStepMultiplier ? 'ຍິ່ງສັ່ງຫຼາຍ ຍິ່ງແຖມຫຼາຍ' : ''
                }`}
            </p>
          </div>
        </div>

        {/* Center/Right: Countdown Timer & CTA */}
        <div className="flex items-center gap-3 flex-wrap justify-center sm:justify-end shrink-0">
          {timeLeft && (
            <div className="flex items-center gap-1.5 bg-slate-900/40 backdrop-blur-xs px-3 py-1.5 rounded-xl border border-white/15 shadow-xs">
              <span className="text-[10px] text-amber-200 font-bold flex items-center gap-1 uppercase mr-0.5">
                <Clock className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                <span className="hidden sm:inline">ເຫຼືອເວລາ:</span>
              </span>
              <div className="flex items-center gap-1 font-mono text-[11px] font-black text-white">
                <span className="bg-black/40 px-1.5 py-0.5 rounded">{String(timeLeft.days).padStart(2, '0')}ວ</span>
                <span>:</span>
                <span className="bg-black/40 px-1.5 py-0.5 rounded">{String(timeLeft.hours).padStart(2, '0')}ຊ</span>
                <span>:</span>
                <span className="bg-black/40 px-1.5 py-0.5 rounded">{String(timeLeft.minutes).padStart(2, '0')}ນ</span>
                <span>:</span>
                <span className="bg-black/40 px-1.5 py-0.5 rounded text-amber-300">{String(timeLeft.seconds).padStart(2, '0')}ວ</span>
              </div>
            </div>
          )}

          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-black text-white px-4 py-2 rounded-xl text-xs font-black shadow-md hover:scale-105 transition duration-200"
          >
            <span>ສັ່ງຜະລິດເລີຍ</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <button
            onClick={() => setIsDismissed(true)}
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition"
            title="ປິດການແຈ້ງເຕືອນໂປຣ"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
