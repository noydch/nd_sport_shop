export interface PromoBanner {
  id: string;
  imageUrl: string;
  title?: string;
  createdAt: string;
}

const STORAGE_KEY = 'nd_promo_banners';

export function getBanners(): PromoBanner[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addBanner(banner: Omit<PromoBanner, 'id' | 'createdAt'>): PromoBanner {
  const created: PromoBanner = {
    ...banner,
    id: `banner-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  const current = getBanners();
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([created, ...current]));
  }
  return created;
}

export function deleteBanner(id: string): void {
  const current = getBanners();
  if (typeof window !== 'undefined') {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(current.filter((b) => b.id !== id))
    );
  }
}
