'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, Download } from 'lucide-react';

interface ImageLightboxModalProps {
  isOpen: boolean;
  images: string[];
  initialIndex?: number;
  onClose: () => void;
  title?: string;
}

export const ImageLightboxModal: React.FC<ImageLightboxModalProps> = ({
  isOpen,
  images = [],
  initialIndex = 0,
  onClose,
  title = 'ຮູບພາບແນບອໍເດີ (Order Attachments)',
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  useEffect(() => {
    setCurrentIndex(Math.min(initialIndex, Math.max(0, images.length - 1)));
  }, [initialIndex, images]);

  // Keyboard navigation: ArrowLeft, ArrowRight, Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, images.length]);

  if (!isOpen || images.length === 0) return null;

  const currentImage = images[currentIndex] || images[0];

  const handlePrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-slate-950/90 backdrop-blur-md"
          onClick={onClose}
        />

        {/* Modal Window Container */}
        <div className="relative w-full max-w-5xl h-[88vh] max-h-[850px] flex flex-col z-10 select-none">
          
          {/* Header Bar */}
          <div className="flex items-center justify-between px-4 py-3 bg-slate-900/80 backdrop-blur-md rounded-2xl border border-slate-800 text-white mb-3">
            <div className="flex items-center gap-3">
              <span className="font-bold text-xs sm:text-sm text-slate-200 truncate">
                {title}
              </span>
              <span className="text-[11px] font-mono font-bold bg-white/10 px-2.5 py-0.5 rounded-full text-blue-300">
                {currentIndex + 1} / {images.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={currentImage}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition"
                title="ດາວໂຫລດຮູບ / ເບິ່ງຮູບຕົ້ນສະບັບ"
              >
                <Download className="w-4 h-4" />
              </a>
              <button
                onClick={onClose}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition"
                title="ປິດ (ESC)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Main Stage with Image & Prev / Next Navigation */}
          <div className="relative flex-1 bg-black/40 rounded-3xl border border-slate-800/80 overflow-hidden flex items-center justify-center p-4">
            
            {/* Prev Button */}
            {images.length > 1 && (
              <button
                onClick={handlePrev}
                className="absolute left-3 sm:left-5 z-20 w-11 h-11 sm:w-13 sm:h-13 rounded-2xl bg-slate-900/80 hover:bg-brand-blue text-white flex items-center justify-center border border-slate-700 shadow-xl transition-all hover:scale-105 active:scale-95"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            {/* Displayed Image */}
            <AnimatePresence mode="wait">
              <motion.img
                key={currentIndex}
                src={currentImage}
                alt={`Image preview ${currentIndex + 1}`}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                className="max-h-full max-w-full object-contain rounded-xl shadow-2xl pointer-events-auto"
              />
            </AnimatePresence>

            {/* Next Button */}
            {images.length > 1 && (
              <button
                onClick={handleNext}
                className="absolute right-3 sm:right-5 z-20 w-11 h-11 sm:w-13 sm:h-13 rounded-2xl bg-slate-900/80 hover:bg-brand-blue text-white flex items-center justify-center border border-slate-700 shadow-xl transition-all hover:scale-105 active:scale-95"
                aria-label="Next image"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>

          {/* Bottom Thumbnails Strip (if multiple images) */}
          {images.length > 1 && (
            <div className="mt-3 flex items-center justify-center gap-2 overflow-x-auto p-2 bg-slate-900/70 backdrop-blur-md rounded-2xl border border-slate-800 no-scrollbar">
              {images.map((img, idx) => {
                const isActive = idx === currentIndex;
                return (
                  <button
                    key={idx}
                    onClick={() => setCurrentIndex(idx)}
                    className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                      isActive
                        ? 'border-brand-blue ring-2 ring-brand-blue/50 scale-105'
                        : 'border-slate-700 opacity-60 hover:opacity-100 hover:border-slate-500'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`Thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-0 right-0 text-[8px] font-mono font-bold bg-black/70 text-white px-1 rounded-tl">
                      {idx + 1}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

        </div>
      </div>
    </AnimatePresence>
  );
};
