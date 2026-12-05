import { createClient } from '@supabase/supabase-js';

let clientInstance: any = null;

export function getSupabase() {
  if (typeof window === 'undefined') return null;
  if (!clientInstance) {
    const rawUrl = import.meta.env.VITE_SUPABASE_URL || '';
    const supabaseUrl = rawUrl.startsWith('http') ? rawUrl : 'https://supabase.co';
    const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-key';
    clientInstance = createClient(supabaseUrl, supabaseAnonKey);
  }
  return clientInstance;
}
