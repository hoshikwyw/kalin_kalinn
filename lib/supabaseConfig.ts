function getEnv(key: string): string {
  const value = process.env[key] ?? '';
  return typeof value === 'string' ? value.trim() : '';
}

export function isSupabaseConfigured(): boolean {
  const url = getEnv('EXPO_PUBLIC_SUPABASE_URL');
  const key = getEnv('EXPO_PUBLIC_SUPABASE_ANON_KEY');
  const isPlaceholderUrl = !url || url.includes('your-project.supabase.co');
  const isPlaceholderKey = !key || key === 'your-anon-key' || key.length < 20;
  return !isPlaceholderUrl && !isPlaceholderKey;
}
