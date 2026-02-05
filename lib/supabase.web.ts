import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

function getEnv(key: string): string {
  const value = process.env[key] ?? '';
  return typeof value === 'string' ? value.trim() : '';
}

const supabaseUrl = getEnv('EXPO_PUBLIC_SUPABASE_URL');
const supabaseAnonKey = getEnv('EXPO_PUBLIC_SUPABASE_ANON_KEY');

const isPlaceholderUrl = !supabaseUrl || supabaseUrl.includes('your-project.supabase.co');
const isPlaceholderKey = !supabaseAnonKey || supabaseAnonKey === 'your-anon-key' || supabaseAnonKey.length < 20;

if (isPlaceholderUrl || isPlaceholderKey) {
  if (typeof window !== 'undefined') {
    console.warn(
      '[Supabase] Using placeholder or missing config. Create a .env file in the project root with EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY, then restart the dev server (npx expo start --clear).'
    );
  }
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder',
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
  }
);
