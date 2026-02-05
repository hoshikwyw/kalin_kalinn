const USERNAME_MIN = 3;
const USERNAME_MAX = 20;
const USERNAME_REGEX = /^[a-z0-9_]+$/;

export function normalizeUsername(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, '');
}

export function validateUsername(value: string): string | null {
  const normalized = normalizeUsername(value);
  if (normalized.length === 0) return 'Username is required';
  if (normalized.length < USERNAME_MIN) return `At least ${USERNAME_MIN} characters`;
  if (normalized.length > USERNAME_MAX) return `At most ${USERNAME_MAX} characters`;
  if (!USERNAME_REGEX.test(normalized)) return 'Only letters, numbers, and underscores';
  return null;
}

export function getUsernameHelper(value: string): string | undefined {
  const normalized = normalizeUsername(value);
  if (normalized.length === 0) return undefined;
  const err = validateUsername(value);
  if (err) return err;
  return undefined;
}
