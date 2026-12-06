'use client';

import React, { useEffect, useState } from 'react';
import type { PromoBanner } from '@/lib/services/banners-service';
import {
  addBanner,
  deleteBanner,
  getAdminBanners,
  setBannerActive,
  setSlideshowEnabled,
  updateBanner,
  uploadBannerImage,
} from '@/lib/services/banners-service';
import { Image as ImageIcon, PlusCircle, Trash2, Check, Loader2, ToggleLeft, ToggleRight, Pencil, X, Eye, EyeOff } from 'lucide-react';

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<PromoBanner[]>([]);
  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [editingImageUrl, setEditingImageUrl] = useState('');
  const [slideshowEnabled, setSlideshowEnabledState] = useState(true);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectingId, setSelectingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    getAdminBanners()
      .then(({ banners: loadedBanners, settings }) => {
        setBanners(loadedBanners);
        setSlideshowEnabledState(settings.slideshowEnabled);
      })
      .catch((error) => setMessage({ type: 'error', text: error.message }))
      .finally(() => setLoading(false));
  }, []);

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploading(true);
    setMessage(null);
    try {
      setImageUrl(await uploadBannerImage(file));
      setMessage({ type: 'success', text: 'Image uploaded. Add it to the slideshow to publish it.' });
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Image upload failed.' });
    } finally {
      setUploading(false);
    }
  };

  const handleAdd = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!imageUrl.trim()) return;
    setSaving(true);
    setMessage(null);
    try {
      const created = await addBanner({ imageUrl: imageUrl.trim(), title: title.trim() || undefined });
      setBanners((previous) => [created, ...previous]);
      setTitle('');
      setImageUrl('');
      setMessage({ type: 'success', text: 'Banner saved and published to the homepage.' });
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Could not save the banner.' });
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async () => {
    const nextEnabled = !slideshowEnabled;
    setSaving(true);
    setMessage(null);
    try {
      await setSlideshowEnabled(nextEnabled);
      setSlideshowEnabledState(nextEnabled);
      setMessage({
        type: 'success',
        text: nextEnabled ? 'Slideshow enabled on the homepage.' : 'Slideshow hidden. The jersey catalog remains visible.',
      });
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Could not update slideshow settings.' });
    } finally {
      setSaving(false);
    }
  };

  const beginEdit = (banner: PromoBanner) => {
    setEditingId(banner.id);
    setEditingTitle(banner.title || '');
    setEditingImageUrl(banner.imageUrl);
    setMessage(null);
  };

  const handleEditUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploading(true);
    setMessage(null);
    try {
      setEditingImageUrl(await uploadBannerImage(file));
      setMessage({ type: 'success', text: 'Replacement image uploaded. Save the banner to publish it.' });
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Image upload failed.' });
    } finally {
      setUploading(false);
    }
  };

  const handleUpdate = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingId || !editingImageUrl.trim()) return;
    setSaving(true);
    setMessage(null);
    try {
      const updated = await updateBanner({
        id: editingId,
        title: editingTitle.trim() || undefined,
        imageUrl: editingImageUrl.trim(),
      });
      setBanners((previous) => previous.map((banner) => banner.id === updated.id ? updated : banner));
      setEditingId(null);
      setMessage({ type: 'success', text: 'Banner updated on the homepage.' });
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Could not update the banner.' });
    } finally {
      setSaving(false);
    }
  };

  const handleBannerSelection = async (banner: PromoBanner) => {
    setSelectingId(banner.id);
    setMessage(null);
    try {
      const updated = await setBannerActive(banner.id, !banner.isActive);
      setBanners((previous) => previous.map((item) => item.id === updated.id ? updated : item));
      setMessage({
        type: 'success',
        text: updated.isActive ? 'Image selected for the homepage slideshow.' : 'Image hidden from the homepage slideshow.',
      });
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Could not update banner selection.' });
    } finally {
      setSelectingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setMessage(null);
    try {
      await deleteBanner(id);
      setBanners((previous) => previous.filter((banner) => banner.id !== id));
      setMessage({ type: 'success', text: 'Banner removed from the homepage.' });
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Could not delete the banner.' });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2.5">
          <ImageIcon className="w-6 h-6 text-brand-blue" />
          <span>Homepage banners</span>
        </h1>
        <p className="text-xs text-slate-500 mt-1">Upload and manage the promotional images shown in the homepage slideshow.</p>
      </div>

      {message && (
        <div className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 ${message.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-rose-50 border-rose-200 text-rose-700'}`}>
          {message.type === 'success' && <Check className="w-4 h-4 shrink-0" />}
          <span>{message.text}</span>
        </div>
      )}

      <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-sm text-slate-800">Homepage display</h2>
            <p className="text-xs text-slate-500 mt-1">
              {slideshowEnabled ? 'The banner slideshow is visible above the jersey catalog.' : 'The slideshow is hidden; the jersey catalog remains visible.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleToggle}
            disabled={saving || loading}
            aria-pressed={slideshowEnabled}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition disabled:opacity-50 ${slideshowEnabled ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
          >
            {slideshowEnabled ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
            {slideshowEnabled ? 'Slideshow on' : 'Slideshow off'}
          </button>
        </div>
      </section>

      <form onSubmit={handleAdd} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
        <h2 className="font-bold text-sm text-slate-800">Add a banner</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="Banner title (optional)"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:border-brand-blue focus:outline-none"
          />
          <div className="flex items-center gap-2">
            <input
              type="text"
              required
              placeholder="Image URL or upload an image"
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
              className="min-w-0 flex-1 px-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:border-brand-blue focus:outline-none"
            />
            <label className="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer shrink-0 transition">
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Upload'}
              <input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" className="hidden" onChange={handleUpload} disabled={uploading || saving} />
            </label>
          </div>
        </div>
        {imageUrl && (
          <div className="w-full aspect-[2172/724] bg-slate-50 rounded-xl border border-slate-200 overflow-hidden flex items-center justify-center">
            <img src={imageUrl} alt="Banner preview" className="w-full h-full object-contain" />
          </div>
        )}
        <div>
          <button
            type="submit"
            disabled={saving || uploading || !imageUrl.trim()}
            className="inline-flex items-center gap-1.5 bg-brand-blue hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <PlusCircle className="w-4 h-4" />}
            <span>Add to homepage</span>
          </button>
        </div>
      </form>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-sm text-slate-800">Choose slideshow images</h2>
            <p className="text-[11px] text-slate-500 mt-1">Select multiple images to include them all in the rotating slideshow.</p>
          </div>
          <span className="text-xs text-slate-500">{banners.filter((banner) => banner.isActive).length} selected of {banners.length}</span>
        </div>
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500 text-sm">
            <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2" /> Loading banners…
          </div>
        ) : banners.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500 text-sm">
            No banners yet. Add one above to display it on the homepage.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {banners.map((banner) => (
              <div key={banner.id} className={`bg-white rounded-2xl border overflow-hidden shadow-xs transition ${banner.isActive ? 'border-emerald-300' : 'border-slate-200 opacity-75'}`}>
                <div className="aspect-[2172/724] bg-slate-50 flex items-center justify-center">
                  <img src={banner.imageUrl} alt={banner.title || 'Homepage banner'} className="w-full h-full object-contain" />
                </div>
                <div className="p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="block text-xs font-bold text-slate-800 truncate">{banner.title || 'Untitled banner'}</span>
                    <span className={`text-[10px] font-bold ${banner.isActive ? 'text-emerald-700' : 'text-slate-400'}`}>
                      {banner.isActive ? 'Selected for slideshow' : 'Hidden from slideshow'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleBannerSelection(banner)}
                      disabled={selectingId === banner.id}
                      aria-pressed={banner.isActive}
                      aria-label={`${banner.isActive ? 'Hide' : 'Show'} ${banner.title || 'banner'} in slideshow`}
                      className={`inline-flex items-center gap-1 px-2 py-2 rounded-lg text-[10px] font-bold transition disabled:opacity-50 ${banner.isActive ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100' : 'bg-slate-100 text-slate-500 hover:bg-blue-50 hover:text-brand-blue'}`}
                    >
                      {selectingId === banner.id ? <Loader2 className="w-4 h-4 animate-spin" /> : banner.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      <span className="hidden sm:inline">{banner.isActive ? 'Hide' : 'Select'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => editingId === banner.id ? setEditingId(null) : beginEdit(banner)}
                      aria-label={`Edit ${banner.title || 'banner'}`}
                      className="p-2 rounded-lg text-slate-500 hover:text-brand-blue hover:bg-blue-50 transition"
                    >
                      {editingId === banner.id ? <X className="w-4 h-4" /> : <Pencil className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(banner.id)}
                      disabled={deletingId === banner.id}
                      aria-label={`Delete ${banner.title || 'banner'}`}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition disabled:opacity-50"
                    >
                      {deletingId === banner.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                {editingId === banner.id && (
                  <form onSubmit={handleUpdate} className="border-t border-slate-100 p-3 space-y-2.5">
                    <input
                      type="text"
                      value={editingTitle}
                      onChange={(event) => setEditingTitle(event.target.value)}
                      placeholder="Banner title (optional)"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:border-brand-blue focus:outline-none"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={editingImageUrl}
                        onChange={(event) => setEditingImageUrl(event.target.value)}
                        required
                        placeholder="Image URL"
                        className="min-w-0 flex-1 px-3 py-2 rounded-lg border border-slate-200 text-xs focus:border-brand-blue focus:outline-none"
                      />
                      <label className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer">
                        {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Replace image'}
                        <input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" className="hidden" onChange={handleEditUpload} disabled={uploading || saving} />
                      </label>
                    </div>
                    <button
                      type="submit"
                      disabled={saving || uploading || !editingImageUrl.trim()}
                      className="inline-flex items-center gap-1.5 bg-brand-blue hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-xs font-bold transition disabled:opacity-50"
                    >
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                      Save changes
                    </button>
                  </form>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
