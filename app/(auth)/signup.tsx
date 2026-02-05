import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TextInput } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { AppButton } from '@/components/AppButton';
import { AppInput } from '@/components/AppInput';
import { KeyboardAvoidingScreen } from '@/components/KeyboardAvoidingScreen';
import { useToast } from '@/hooks/useToast';
import { supabase } from '@/lib/supabase';
import { isSupabaseConfigured } from '@/lib/supabaseConfig';

function validateEmail(email: string): string | null {
  if (!email.trim()) return 'Email is required';
  if (!email.includes('@')) return 'Enter a valid email';
  return null;
}

function validatePassword(password: string): string | null {
  if (!password) return 'Password is required';
  if (password.length < 6) return 'Password must be at least 6 characters';
  return null;
}

export default function SignupScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const passwordRef = useRef<TextInput>(null);
  const router = useRouter();
  const { showToast } = useToast();

  async function handleSignup() {
    if (!isSupabaseConfigured()) {
      showToast({
        type: 'error',
        title: 'Not configured',
        message: 'Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in .env (copy from .env.example).',
      });
      return;
    }
    const e = validateEmail(email);
    const p = validatePassword(password);
    setEmailError(e);
    setPasswordError(p);
    if (e || p) return;

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });
    setLoading(false);

    if (error) {
      showToast({ type: 'error', title: 'Sign up failed', message: error.message });
      return;
    }

    if (!data.user) {
      showToast({ type: 'error', message: 'Could not create account.' });
      return;
    }

    showToast({ type: 'success', message: 'Account created! Complete your profile next.' });
    router.replace('/(app)/home');
  }

  return (
    <KeyboardAvoidingScreen>
      <Text style={styles.title}>Sign up</Text>
      <Text style={styles.subtitle}>Create your account</Text>

      <AppInput
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="email@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
        error={emailError ?? undefined}
      />
      <AppInput
        ref={passwordRef}
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="At least 6 characters"
        secureTextEntry
        autoCapitalize="none"
        returnKeyType="done"
        onSubmitEditing={handleSignup}
        error={passwordError ?? undefined}
      />

      <AppButton
        title="Sign up"
        onPress={handleSignup}
        loading={loading}
        disabled={loading}
        style={styles.button}
      />

      <View style={styles.footer}>
        <Text style={styles.footerText}>Already have an account? </Text>
        <Link href="/(auth)/login" asChild>
          <Text style={styles.link}>Log in</Text>
        </Link>
      </View>
    </KeyboardAvoidingScreen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '700', color: '#333', marginBottom: 8 },
  subtitle: { fontSize: 15, color: '#666', marginBottom: 28 },
  button: { marginTop: 12, marginBottom: 32 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  footerText: { fontSize: 15, color: '#666' },
  link: { fontSize: 15, fontWeight: '600', color: '#333' },
});
