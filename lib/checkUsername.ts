import { supabase } from './supabase';

export type CheckResult = 'available' | 'taken' | 'error' | 'rpc_missing';

export async function checkUsernameAvailability(normalizedUsername: string): Promise<CheckResult> {
  if (!normalizedUsername || normalizedUsername.length < 3) return 'error';
  try {
    const { data, error } = await supabase.rpc('is_username_available', {
      p_username: normalizedUsername,
    });
    if (error) {
      const code = String(error.code ?? '');
      const msg = String(error.message ?? '');
      if (code === '404' || code === 'PGRST202' || /function|not found|404/i.test(msg)) return 'rpc_missing';
      return 'error';
    }
    return data === true ? 'available' : 'taken';
  } catch (e) {
    const msg = String(e);
    if (msg.includes('404') || msg.includes('Not Found')) return 'rpc_missing';
    return 'error';
  }
}
