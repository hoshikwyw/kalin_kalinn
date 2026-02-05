import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { AppButton } from '@/components/AppButton';
import { AppInput } from '@/components/AppInput';
import { Screen } from '@/components/Screen';
import { GlassCard } from '@/components/GlassCard';
import { KeyboardAvoidingScreen } from '@/components/KeyboardAvoidingScreen';
import { useToast } from '@/hooks/useToast';
import { supabase } from '@/lib/supabase';
import { isSupabaseConfigured } from '@/lib/supabaseConfig';
import { normalizeUsername, validateUsername, getUsernameHelper } from '@/lib/username';
import { checkUsernameAvailability } from '@/lib/checkUsername';
import { theme } from '@/theme/theme';
import { colors } from '@/theme/colors';

function validateNonEmpty(value: string, label: string): string | null {
  if (!value.trim()) return `${label} is required`;
  return null;
}

export default function ProfileScreen() {
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [initialUsername, setInitialUsername] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [checkingUsername, setCheckingUsername] = useState(false);
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [displayNameError, setDisplayNameError] = useState<string | null>(null);
  const displayNameRef = useRef<TextInput>(null);
  const router = useRouter();
  const { showToast } = useToast();

  const normalizedUsername = normalizeUsername(username);
  const usernameHelper = getUsernameHelper(username);
  const usernameUnchanged = normalizedUsername === initialUsername;

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from('profiles')
        .select('username, display_name')
        .eq('id', user.id)
        .single();
      if (data) {
        const u = data.username ?? '';
        setUsername(u);
        setInitialUsername(u);
        setDisplayName(data.display_name ?? '');
      }
    })().finally(() => setLoading(false));
  }, []);

  function handleUsernameChange(text: string) {
    setUsername(normalizeUsername(text));
    setUsernameError(null);
  }

  async function handleCheckAvailability() {
    if (!isSupabaseConfigured()) {
      showToast({ type: 'error', message: 'Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in .env' });
      return;
    }
    const err = validateUsername(username);
    if (err) {
      setUsernameError(err);
      showToast({ type: 'error', message: err });
      return;
    }
    if (usernameUnchanged) {
      showToast({ type: 'info', message: 'This is your current username' });
      return;
    }
    setCheckingUsername(true);
    setUsernameError(null);
    const result = await checkUsernameAvailability(normalizedUsername);
    setCheckingUsername(false);
    if (result === 'available') {
      showToast({ type: 'success', message: 'Username is available' });
    } else if (result === 'taken') {
      setUsernameError('Username is taken');
      showToast({ type: 'error', message: 'Username is taken' });
    } else if (result === 'rpc_missing') {
      showToast({
        type: 'error',
        title: 'Username check not set up',
        message: 'Run the SQL in README (is_username_available function) in Supabase SQL Editor.',
      });
    } else {
      showToast({ type: 'error', message: 'Could not check availability' });
    }
  }

  async function handleSave() {
    if (!isSupabaseConfigured()) {
      showToast({ type: 'error', message: 'Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in .env' });
      return;
    }
    const u = validateUsername(username);
    const d = validateNonEmpty(displayName, 'Display name');
    setUsernameError(u);
    setDisplayNameError(d);
    if (u || d) return;

    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setSaving(false);
      showToast({ type: 'error', message: 'Session expired. Please log in again.' });
      return;
    }

    const payload = {
      username: normalizedUsername,
      display_name: displayName.trim(),
    };
    console.log('PROFILE SAVE:', { userId: user.id, payload });

    const { data: updated, error } = await supabase
      .from('profiles')
      .update(payload)
      .eq('id', user.id)
      .select('id, username, display_name')
      .single();

    setSaving(false);

    if (error) {
      console.log('PROFILE SAVE ERROR:', error.code, error.message);
      if (error.code === '23505') {
        setUsernameError('Username is already taken.');
        showToast({ type: 'error', message: 'Username is already taken.' });
      } else {
        showToast({ type: 'error', message: error.message || 'Could not update profile' });
      }
      return;
    }

    if (!updated) {
      showToast({ type: 'error', message: 'Could not update profile. Try again.' });
      return;
    }

    setInitialUsername(updated.username ?? normalizedUsername);
    showToast({ type: 'success', message: 'Profile updated' });
    router.back();
  }

  function handleCancel() {
    router.replace('/(app)/home');
  }

  if (loading) {
    return (
      <Screen showNav={true} contentPadding={false}>
        <View style={styles.centered}>
          <Text style={styles.loadingText}>Loading…</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen title="Edit profile" subtitle="Update your username and display name" showNav={true}>
      <KeyboardAvoidingScreen>
        <GlassCard>
          <AppInput
            label="Username"
            value={username}
            onChangeText={handleUsernameChange}
            placeholder="3–20 characters, letters, numbers, underscore"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="next"
            onSubmitEditing={() => displayNameRef.current?.focus()}
            error={usernameError ?? undefined}
            helperText={usernameHelper}
            rightElement={
              <TouchableOpacity
                onPress={handleCheckAvailability}
                disabled={checkingUsername || !normalizedUsername || normalizedUsername.length < 3}
                style={styles.checkButton}
              >
                {checkingUsername ? (
                  <ActivityIndicator size="small" color={colors.text.primary} />
                ) : (
                  <Text style={styles.checkButtonText}>Check</Text>
                )}
              </TouchableOpacity>
            }
          />
          <AppInput
            ref={displayNameRef}
            label="Display name"
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="Your name"
            returnKeyType="done"
            onSubmitEditing={handleSave}
            error={displayNameError ?? undefined}
          />
          <AppButton
            title="Save"
            onPress={handleSave}
            loading={saving}
            disabled={saving}
            style={styles.button}
          />
          <AppButton title="Cancel" onPress={handleCancel} variant="secondary" />
        </GlassCard>
      </KeyboardAvoidingScreen>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { ...theme.typography.body, color: colors.text.secondary },
  button: { marginTop: theme.spacing.xs, marginBottom: theme.spacing.sm },
  checkButton: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 10,
    minHeight: 48,
    justifyContent: 'center',
    borderRadius: theme.radius.md,
    backgroundColor: colors.glass.overlay,
    borderWidth: 1,
    borderColor: colors.glass.border,
  },
  checkButtonText: { fontSize: 14, fontWeight: '600', color: colors.text.primary },
});
