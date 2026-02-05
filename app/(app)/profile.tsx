import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { AppButton } from '@/components/AppButton';
import { AppInput } from '@/components/AppInput';
import { KeyboardAvoidingScreen } from '@/components/KeyboardAvoidingScreen';
import { useToast } from '@/hooks/useToast';
import { supabase } from '@/lib/supabase';
import { isSupabaseConfigured } from '@/lib/supabaseConfig';
import { normalizeUsername, validateUsername, getUsernameHelper } from '@/lib/username';
import { checkUsernameAvailability } from '@/lib/checkUsername';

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
        message: 'Run the SQL in README (username_available function) in Supabase SQL Editor, then reload schema or wait a moment.',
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
      return;
    }

    const { error } = await supabase
      .from('profiles')
      .update({
        username: normalizedUsername,
        display_name: displayName.trim(),
      })
      .eq('id', user.id);

    setSaving(false);

    if (error) {
      if (error.code === '23505') {
        setUsernameError('Username is already taken.');
        showToast({ type: 'error', message: 'Username is already taken.' });
      } else {
        showToast({ type: 'error', message: error.message });
      }
      return;
    }

    setInitialUsername(normalizedUsername);
    showToast({ type: 'success', message: 'Profile updated' });
    router.back();
  }

  if (loading) {
    return (
      <KeyboardAvoidingScreen contentContainerStyle={styles.centeredContent}>
        <Text style={styles.loadingText}>Loading…</Text>
      </KeyboardAvoidingScreen>
    );
  }

  return (
    <KeyboardAvoidingScreen>
      <Text style={styles.title}>Edit profile</Text>
      <Text style={styles.subtitle}>Update your username and display name</Text>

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
              <ActivityIndicator size="small" color="#333" />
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
      <AppButton title="Back" onPress={() => router.back()} variant="secondary" />
    </KeyboardAvoidingScreen>
  );
}

const styles = StyleSheet.create({
  centeredContent: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { fontSize: 16, color: '#666' },
  title: { fontSize: 28, fontWeight: '700', color: '#333', marginBottom: 8 },
  subtitle: { fontSize: 15, color: '#666', marginBottom: 28 },
  button: { marginTop: 12, marginBottom: 12 },
  checkButton: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 48,
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: '#eee',
  },
  checkButtonText: { fontSize: 14, fontWeight: '600', color: '#333' },
});
