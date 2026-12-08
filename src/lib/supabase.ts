import { createClient } from '@supabase/supabase-js';

const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const rawAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const rawServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const isPlaceholderUrl =
  !rawUrl ||
  rawUrl.includes('your-project-id') ||
  rawUrl.includes('vseducare-mock') ||
  rawUrl.includes('vseducare-demo');

const isPlaceholderKey =
  !rawAnonKey ||
  rawAnonKey.includes('your-anon-key') ||
  rawAnonKey.includes('dummy-local-key') ||
  rawAnonKey.includes('dummy-anon-key');

export const isSupabaseConfigured = !isPlaceholderUrl && !isPlaceholderKey;

const supabaseUrl = isSupabaseConfigured ? rawUrl : 'https://vseducare-demo.supabase.co';
const supabaseAnonKey = isSupabaseConfigured
  ? rawAnonKey
  : 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.dummy-anon-key-vseducare';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

/**
 * Server-side Supabase client for Next.js Route Handlers.
 * Uses SUPABASE_SERVICE_ROLE_KEY when set, otherwise falls back to anon key.
 */
export function getServerSupabase() {
  if (!isSupabaseConfigured) return null;
  const key = rawServiceKey || rawAnonKey;
  return createClient(rawUrl, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export default supabase;
