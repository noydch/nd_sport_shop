'use client';

import React, { useState, useRef } from 'react';
import { UploadCloud, Image as ImageIcon, Trash2, Loader2, Link as LinkIcon, Check } from 'lucide-react';

interface ImageDropzoneProps {
  label: string;
  sublabel?: string;
  value: string;
  onChange: (url: string) => void;
  required?: boolean;
}

export const ImageDropzone: React.FC<ImageDropzoneProps> = ({
  label,
  sublabel,
  value,
  onChange,
  required = false,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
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
      const file = e.dataTransfer.files[0];
      await uploadFile(file);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMessage('');
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      await uploadFile(file);
    }
  };

  const uploadFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMessage('ກະລຸນາເລືອກໄຟລ໌ຮູບພາບເທົ່ານັ້ນ (JPG, PNG, WebP)');
      return;
    }

    // Immediate preview with object URL
    const previewUrl = URL.createObjectURL(file);
    onChange(previewUrl);

    setIsUploading(true);
    try {
      const body = new FormData();
      body.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body,
      });

      const data = await res.json();
      if (res.ok && data.url) {
        onChange(data.url);
      } else {
        setErrorMessage(data.error || 'Failed to upload image');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage('Upload failed. Check connection.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <label className="font-bold text-slate-700 text-xs flex items-center gap-1">
          <span>{label}</span>
          {required && <span className="text-rose-500">*</span>}
          {sublabel && <span className="text-[10px] text-slate-400 font-normal">({sublabel})</span>}
        </label>
        <button
          type="button"
          onClick={() => setShowUrlInput(!showUrlInput)}
          className="text-[10px] font-bold text-brand-blue hover:underline flex items-center gap-1"
        >
          <LinkIcon className="w-3 h-3" />
          <span>{showUrlInput ? 'Dropzone' : 'URL'}</span>
        </button>
      </div>

      {showUrlInput ? (
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/images/example.jpg หรือ https://..."
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:border-brand-blue focus:outline-none"
          />
        </div>
      ) : (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative group cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-200 flex flex-col items-center justify-center p-3 text-center overflow-hidden min-h-[110px] ${
            isDragging
              ? 'border-brand-blue bg-blue-50/70 scale-[1.01]'
              : value
              ? 'border-slate-200 bg-slate-50/40 hover:border-brand-blue/50'
              : 'border-slate-300 hover:border-brand-blue bg-slate-50/50 hover:bg-blue-50/30'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />

          {isUploading && (
            <div className="absolute inset-0 bg-white/90 backdrop-blur-xs flex flex-col items-center justify-center z-20">
              <Loader2 className="w-6 h-6 text-brand-blue animate-spin mb-1" />
              <span className="text-[11px] font-bold text-slate-700">ກຳລັງອັບໂຫຼດ...</span>
            </div>
          )}

          {value ? (
            <div className="relative w-full flex items-center gap-3.5 p-1">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl border border-slate-200 bg-white p-1.5 shrink-0 overflow-hidden flex items-center justify-center shadow-xs">
                <img
                  src={value}
                  alt={label}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/images/product-vectory.jpg';
                  }}
                />
              </div>

              <div className="flex-1 min-w-0 text-left">
                <p className="text-xs font-bold text-slate-800 truncate" title={value}>
                  {value.split('/').pop() || 'image.jpg'}
                </p>
                <p className="text-[11px] text-emerald-600 font-bold flex items-center gap-1 mt-1">
                  <Check className="w-3.5 h-3.5" />
                  <span>ອັບໂຫຼດຮຽບຮ້ອຍ</span>
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  ຄລິກ ຫຼື ລາກຮູບໃໝ່ມາວາງເພື່ອປ່ຽນ
                </p>
              </div>

              <button
                type="button"
                onClick={handleRemove}
                className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition shrink-0"
                title="ລຶບຮູບ"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-brand-blue flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <UploadCloud className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold text-slate-700">
                ລາກຮູບ Mockup ມາວາງ ຫຼື <span className="text-brand-blue underline">ຄລິກເລືອກຮູບ</span>
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                ຮູບມັອກອັບລວມ (ໜ້າ-ຫຼັງ) • PNG, JPG, WebP
              </p>
            </div>
          )}
        </div>
      )}

      {errorMessage && (
        <span className="text-[10px] font-bold text-rose-500">
          {errorMessage}
        </span>
      )}
    </div>
  );
};
