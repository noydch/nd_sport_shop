import { supabase } from '@/lib/supabase/client';

export interface PromoBanner {
  id: string;
  imageUrl: string;
  title?: string;
  createdAt: string;
  sortOrder: number;
  isActive: boolean;
}

export interface PromoBannerSettings {
  slideshowEnabled: boolean;
}

export interface PromoBannerResponse {
  banners: PromoBanner[];
  settings: PromoBannerSettings;
}

async function adminHeaders(): Promise<HeadersInit> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getBanners(): Promise<PromoBannerResponse> {
  const response = await fetch('/api/banners', { cache: 'no-store' });
  if (!response.ok) throw new Error('Could not load banners.');
  return response.json();
}

export async function getAdminBanners(): Promise<PromoBannerResponse> {
  const response = await fetch('/api/admin/banners', {
    cache: 'no-store',
    headers: await adminHeaders(),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Could not load banners.');
  return data;
}

export async function addBanner(input: { title?: string; imageUrl: string }): Promise<PromoBanner> {
  const response = await fetch('/api/admin/banners', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(await adminHeaders()) },
    body: JSON.stringify(input),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Could not save the banner.');
  return data.banner;
}

export async function setSlideshowEnabled(slideshowEnabled: boolean): Promise<void> {
  const response = await fetch('/api/admin/banners', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...(await adminHeaders()) },
    body: JSON.stringify({ slideshowEnabled }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Could not update slideshow settings.');
}

export async function updateBanner(input: { id: string; title?: string; imageUrl: string }): Promise<PromoBanner> {
  const response = await fetch('/api/admin/banners', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...(await adminHeaders()) },
    body: JSON.stringify(input),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Could not update the banner.');
  return data.banner;
}

export async function setBannerActive(id: string, isActive: boolean): Promise<PromoBanner> {
  const response = await fetch('/api/admin/banners', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...(await adminHeaders()) },
    body: JSON.stringify({ id, isActive }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Could not update banner selection.');
  return data.banner;
}

export async function deleteBanner(id: string): Promise<void> {
  const response = await fetch(`/api/admin/banners?id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: await adminHeaders(),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Could not delete the banner.');
}

export async function uploadBannerImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  const response = await fetch('/api/admin/banners/upload', {
    method: 'POST',
    headers: await adminHeaders(),
    body: formData,
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Could not upload the banner image.');
  return data.url;
}
