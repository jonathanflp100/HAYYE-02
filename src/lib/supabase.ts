import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const DEFAULT_SUPABASE_URL = 'https://ooojecwymqbwctomndxi.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_6AyIfEozqrY23UQZ7vkR1w_P5h0NrfY';

const envUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const envAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();

const supabaseUrl = envUrl || DEFAULT_SUPABASE_URL;
const supabaseAnonKey = envAnonKey || DEFAULT_SUPABASE_ANON_KEY;

export const missingSupabaseVars: string[] = [];
if (!supabaseUrl || supabaseUrl.includes('seu-projeto.supabase.co')) {
  missingSupabaseVars.push('VITE_SUPABASE_URL');
}
if (!supabaseAnonKey || supabaseAnonKey === 'sua-chave-anon-publica') {
  missingSupabaseVars.push('VITE_SUPABASE_ANON_KEY');
}

export const isSupabaseConfigured = missingSupabaseVars.length === 0;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export function getProductImageUrl(pathOrUrl: string | null | undefined): string | null {
  if (!pathOrUrl) return null;
  const trimmed = pathOrUrl.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }

  if (!supabase) return null;
  const cleanPath = trimmed.replace(/^\/+/, '').replace(/^product-images\//, '');
  const { data } = supabase.storage.from('product-images').getPublicUrl(cleanPath);
  return data.publicUrl;
}
