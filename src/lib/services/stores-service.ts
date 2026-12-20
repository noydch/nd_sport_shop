import { Store } from '@/types';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';

const STORAGE_KEY = 'nd_stores_data';

export const DEFAULT_STORE: Store = {
  id: 'nd-sportwear',
  slug: 'nd-sportwear',
  name: 'ND SPORTWEAR',
  logoUrl: '/images/nd-logo.png',
  whatsapp: '8562058872883',
  facebookUrl: 'https://www.facebook.com/ND.sportwear13',
  tiktokUrl: 'https://www.tiktok.com/@nd_sportwear04',
  themeColor: '#0B3B95',
  isActive: true,
};

const mapFromDb = (row: any): Store => ({
  id: row.id,
  slug: row.slug,
  name: row.name,
  logoUrl: row.logo_url || '/images/nd-logo.png',
  whatsapp: row.whatsapp || '',
  facebookUrl: row.facebook_url || '',
  tiktokUrl: row.tiktok_url || '',
  themeColor: row.theme_color || '#0B3B95',
  isActive: row.is_active ?? true,
  createdAt: row.created_at,
});

export const getStores = async (): Promise<Store[]> => {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('stores')
        .select('*')
        .order('created_at', { ascending: true });

      if (data && !error && data.length > 0) {
        return data.map(mapFromDb);
      }
    } catch (err) {
      console.warn('Supabase stores fetch failed, using fallback:', err);
    }
  }

  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify([DEFAULT_STORE]));
  }

  return [DEFAULT_STORE];
};

export const createStore = async (store: Omit<Store, 'id' | 'createdAt'>): Promise<Store> => {
  const id = store.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-');
  const newStore: Store = {
    ...store,
    id,
    slug: id,
    createdAt: new Date().toISOString(),
  };

  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('stores')
        .insert({
          id: newStore.id,
          slug: newStore.slug,
          name: newStore.name,
          logo_url: newStore.logoUrl || '/images/nd-logo.png',
          whatsapp: newStore.whatsapp || '',
          facebook_url: newStore.facebookUrl || '',
          tiktok_url: newStore.tiktokUrl || '',
          theme_color: newStore.themeColor || '#0B3B95',
          is_active: newStore.isActive,
        })
        .select()
        .single();

      if (data && !error) {
        const mapped = mapFromDb(data);
        if (typeof window !== 'undefined') {
          const raw = localStorage.getItem(STORAGE_KEY);
          const current: Store[] = raw ? JSON.parse(raw) : [DEFAULT_STORE];
          const updated = current.map((s) => (s.id === id || s.slug === mapped.slug ? mapped : s));
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        }
        return mapped;
      }
    } catch (err) {
      console.warn('Supabase createStore failed, saving locally:', err);
    }
  }

  if (typeof window !== 'undefined') {
    const current = await getStores();
    const updated = [...current, newStore];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }

  return newStore;
};

export const updateStore = async (id: string, updates: Partial<Store>): Promise<Store | null> => {
  if (isSupabaseConfigured()) {
    try {
      const payload: any = {};
      if (updates.name !== undefined) payload.name = updates.name;
      if (updates.slug !== undefined) payload.slug = updates.slug;
      if (updates.logoUrl !== undefined) payload.logo_url = updates.logoUrl;
      if (updates.whatsapp !== undefined) payload.whatsapp = updates.whatsapp;
      if (updates.facebookUrl !== undefined) payload.facebook_url = updates.facebookUrl;
      if (updates.tiktokUrl !== undefined) payload.tiktok_url = updates.tiktokUrl;
      if (updates.themeColor !== undefined) payload.theme_color = updates.themeColor;
      if (updates.isActive !== undefined) payload.is_active = updates.isActive;
      if (updates.fbPageId !== undefined) payload.fb_page_id = updates.fbPageId;
      if (updates.fbPageName !== undefined) payload.fb_page_name = updates.fbPageName;
      if (updates.fbPagePicture !== undefined) payload.fb_page_picture = updates.fbPagePicture;
      if (updates.fbPageAccessToken !== undefined) payload.fb_page_access_token = updates.fbPageAccessToken;
      if (updates.fbVerifyToken !== undefined) payload.fb_verify_token = updates.fbVerifyToken;
      if (updates.fbAutoReplyEnabled !== undefined) payload.fb_auto_reply_enabled = updates.fbAutoReplyEnabled;
      if (updates.fbAutoReplyRules !== undefined) payload.fb_auto_reply_rules = updates.fbAutoReplyRules;
      if (updates.fbDefaultFallbackText !== undefined) payload.fb_default_fallback_text = updates.fbDefaultFallbackText;
      if (updates.fbFirstMessageEnabled !== undefined) payload.fb_first_message_enabled = updates.fbFirstMessageEnabled;
      if (updates.fbQuickReplies !== undefined) payload.fb_quick_replies = updates.fbQuickReplies;
      if (updates.fbQuickRepliesEnabled !== undefined) payload.fb_quick_replies_enabled = updates.fbQuickRepliesEnabled;
      if (updates.fbCommentAutoReplyEnabled !== undefined) payload.fb_comment_auto_reply_enabled = updates.fbCommentAutoReplyEnabled;
      if (updates.fbCommentReplyText !== undefined) payload.fb_comment_reply_text = updates.fbCommentReplyText;
      if (updates.fbCommentTemplates !== undefined) payload.fb_comment_templates = updates.fbCommentTemplates;
      if (updates.fbBotPlan !== undefined) payload.fb_bot_plan = updates.fbBotPlan;
      if (updates.fbBotExpiresAt !== undefined) payload.fb_bot_expires_at = updates.fbBotExpiresAt;

      const { data, error } = await supabase
        .from('stores')
        .update(payload)
        .eq(id === 'nd-sportwear' ? 'slug' : 'id', id)
        .select()
        .single();

      if (data && !error) {
        const mapped = mapFromDb(data);
        if (typeof window !== 'undefined') {
          const raw = localStorage.getItem(STORAGE_KEY);
          const current: Store[] = raw ? JSON.parse(raw) : [DEFAULT_STORE];
          const updated = current.map((s) => (s.id === id || s.slug === mapped.slug ? mapped : s));
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        }
        return mapped;
      }
    } catch (err) {
      console.warn('Supabase updateStore failed, updating locally:', err);
    }
  }

  if (typeof window !== 'undefined') {
    const current = await getStores();
    const updated = current.map((s) => (s.id === id ? { ...s, ...updates } : s));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated.find((s) => s.id === id) || null;
  }

  return null;
};

export const deleteStore = async (id: string): Promise<boolean> => {
  if (id === 'nd-sportwear') return false; // Protect default store

  if (isSupabaseConfigured()) {
    try {
      const { error } = await supabase.from('stores').delete().eq('id', id);
      if (!error) return true;
    } catch (err) {
      console.warn('Supabase deleteStore failed:', err);
    }
  }

  if (typeof window !== 'undefined') {
    const current = await getStores();
    const updated = current.filter((s) => s.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return true;
  }

  return false;
};
