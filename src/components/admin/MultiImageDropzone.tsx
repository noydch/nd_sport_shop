'use client';

import React, { useState, useRef } from 'react';
import { UploadCloud, Image as ImageIcon, Trash2, Loader2, Plus, Star, Link as LinkIcon, Eye } from 'lucide-react';

interface MultiImageDropzoneProps {
  label: string;
  sublabel?: string;
  values: string[];
  onChange: (urls: string[]) => void;
  onPreview?: (urls: string[], initialIndex: number) => void;
}

export const MultiImageDropzone: React.FC<MultiImageDropzoneProps> = ({
  label,
  sublabel = 'ສາມາດເລືອກ ຫຼື ລາກວາງໄດ້ຫຼາຍຮູບພ້ອມກັນ (ຮູບທຳອິດຈະເປັນຮູບຫຼັກ)',
  values = [],
  onChange,
  onPreview,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [manualUrl, setManualUrl] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    setErrorMessage('');

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await uploadFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMessage('');
    if (e.target.files && e.target.files.length > 0) {
      await uploadFiles(Array.from(e.target.files));
    }
  };

  const uploadFiles = async (files: File[]) => {
    const validImageFiles = files.filter((f) => f.type.startsWith('image/'));
    if (validImageFiles.length === 0) {
      setErrorMessage('ກະລຸນາເລືອກໄຟລ໌ຮູບພາບເທົ່ານັ້ນ (JPG, PNG, WebP)');
      return;
    }

    setIsUploading(true);
    const newUploadedUrls: string[] = [];

    try {
      for (const file of validImageFiles) {
        const body = new FormData();
        body.append('file', file);

        const res = await fetch('/api/upload', {
          method: 'POST',
          body,
        });

        const data = await res.json();
        if (res.ok && data.url) {
          newUploadedUrls.push(data.url);
        } else {
          console.error('Failed to upload image:', data.error);
        }
      }

      if (newUploadedUrls.length > 0) {
        onChange([...values, ...newUploadedUrls]);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage('ເກີດຂໍ້ຜິດພາດໃນການອັບໂຫຼດຮູບ');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleAddManualUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualUrl.trim()) return;
    onChange([...values, manualUrl.trim()]);
    setManualUrl('');
    setShowUrlInput(false);
  };

  const handleRemove = (indexToRemove: number) => {
    onChange(values.filter((_, i) => i !== indexToRemove));
  };

  const handleSetPrimary = (indexToPrimary: number) => {
    if (indexToPrimary === 0) return;
    const target = values[indexToPrimary];
    const rest = values.filter((_, i) => i !== indexToPrimary);
    onChange([target, ...rest]);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <div>
          <label className="font-bold text-slate-800 text-xs block">
            {label}
          </label>
          {sublabel && (
            <p className="text-[11px] text-slate-400 mt-0.5">{sublabel}</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => setShowUrlInput(!showUrlInput)}
          className="text-[11px] font-bold text-brand-blue hover:underline flex items-center gap-1"
        >
          <LinkIcon className="w-3 h-3" />
          <span>{showUrlInput ? 'ປິດຊ່ອງລິ້ງ' : '+ ວາງລິ້ງ URL'}</span>
        </button>
      </div>

      {showUrlInput && (
        <form onSubmit={handleAddManualUrl} className="flex gap-2">
          <input
            type="text"
            placeholder="ວາງລິ້ງຮູບພາບ (e.g. https://... ຫຼື /images/...)"
            value={manualUrl}
            onChange={(e) => setManualUrl(e.target.value)}
            className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white focus:border-brand-blue focus:outline-none"
          />
          <button
            type="submit"
            className="px-3 py-1.5 bg-brand-blue text-white rounded-xl text-xs font-bold hover:bg-brand-lightBlue transition"
          >
            ເພີ່ມຮູບ
          </button>
        </form>
      )}

      {errorMessage && (
        <p className="text-xs text-rose-500 font-bold bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-100">
          {errorMessage}
        </p>
      )}

      {/* Grid of uploaded images + Add Box */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
        {values.map((url, idx) => {
          const isPrimary = idx === 0;
          return (
            <div
              key={idx}
              className={`relative aspect-square rounded-2xl border overflow-hidden group bg-slate-50 transition shadow-xs ${
                isPrimary ? 'ring-2 ring-brand-blue border-brand-blue' : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <img
                src={url}
                alt={`Order attachment ${idx + 1}`}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/images/product-vectory.jpg';
                }}
              />

              {/* Primary Badge */}
              {isPrimary ? (
                <div className="absolute top-1.5 left-1.5 bg-brand-blue text-white text-[9px] font-black px-1.5 py-0.5 rounded-md flex items-center gap-0.5 shadow-sm">
                  <Star className="w-2.5 h-2.5 fill-current" />
                  <span>ຮູບຫຼັກ</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSetPrimary(idx)}
                  className="absolute top-1.5 left-1.5 opacity-0 group-hover:opacity-100 bg-slate-900/80 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md hover:bg-brand-blue transition shadow-sm"
                  title="ຕັ້ງເປັນຮູບຫຼັກ"
                >
                  ຕັ້ງເປັນຮູບຫຼັກ
                </button>
              )}

              {/* Action Buttons Overlay */}
              <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                {onPreview && (
                  <button
                    type="button"
                    onClick={() => onPreview(values, idx)}
                    className="p-1.5 rounded-xl bg-white/90 text-slate-800 hover:bg-white hover:text-brand-blue transition shadow-sm"
                    title="ເບິ່ງຮູບໃຫຍ່"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  className="p-1.5 rounded-xl bg-rose-600 text-white hover:bg-rose-700 transition shadow-sm"
                  title="ລຶບຮູບນີ້"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Index counter */}
              <span className="absolute bottom-1 right-1.5 text-[9px] font-mono font-bold bg-slate-900/60 text-white px-1 rounded">
                #{idx + 1}
              </span>
            </div>
          );
        })}

        {/* Add More Drop Box */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !isUploading && fileInputRef.current?.click()}
          className={`aspect-square rounded-2xl border-2 border-dashed flex flex-col items-center justify-center text-center p-3 cursor-pointer transition select-none ${
            isDragging
              ? 'border-brand-blue bg-blue-50/70 text-brand-blue'
              : 'border-slate-200 hover:border-brand-blue/50 hover:bg-slate-50 text-slate-500'
          }`}
        >
          {isUploading ? (
            <div className="flex flex-col items-center gap-1.5">
              <Loader2 className="w-6 h-6 animate-spin text-brand-blue" />
              <span className="text-[10px] font-bold text-brand-blue">ກຳລັງອັບໂຫຼດ...</span>
            </div>
          ) : (
            <>
              <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 mb-1 group-hover:scale-110 transition">
                <Plus className="w-5 h-5 text-brand-blue" />
              </div>
              <span className="text-[11px] font-bold text-slate-700">ເພີ່ມຮູບພາບ</span>
              <span className="text-[9px] text-slate-400">ຄລິກ ຫຼື ລາກວາງ</span>
            </>
          )}

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={handleFileSelect}
          />
        </div>
      </div>
    </div>
  );
};
