import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TextInput } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { AppButton } from '@/components/AppButton';
import { AppInput } from '@/components/AppInput';
import { Screen } from '@/components/Screen';
import { GlassCard } from '@/components/GlassCard';
import { KeyboardAvoidingScreen } from '@/components/KeyboardAvoidingScreen';
import { useToast } from '@/hooks/useToast';
import { supabase } from '@/lib/supabase';
import { isSupabaseConfigured } from '@/lib/supabaseConfig';
import { theme } from '@/theme/theme';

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

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const passwordRef = useRef<TextInput>(null);
  const router = useRouter();
  const { showToast } = useToast();

  async function handleLogin() {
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
    const normalizedEmail = email.trim().toLowerCase();
    const passwordStr = typeof password === 'string' ? password : String(password);
    const { error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password: passwordStr,
    });
    setLoading(false);

    if (error) {
      console.log('LOGIN ERROR:', error.status, error.message);
      showToast({
        type: 'error',
        title: 'Login failed',
        message: error.message || 'Login failed',
      });
      return;
    }
    showToast({ type: 'success', message: 'Welcome back!' });
    router.replace('/(app)/home');
  }

  return (
    <Screen title="Log in" subtitle="Sign in to your account" showNav={false}>
      <KeyboardAvoidingScreen>
        <GlassCard>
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
            placeholder="••••••••"
            secureTextEntry
            autoCapitalize="none"
            returnKeyType="done"
            onSubmitEditing={handleLogin}
            error={passwordError ?? undefined}
          />
          <AppButton
            title="Log in"
            onPress={handleLogin}
            loading={loading}
            disabled={loading}
            style={styles.button}
          />
          <View style={styles.footer}>
            <Text style={styles.footerText}>Don't have an account? </Text>
            <Link href="/(auth)/signup" asChild>
              <Text style={styles.link}>Sign up</Text>
            </Link>
          </View>
        </GlassCard>
      </KeyboardAvoidingScreen>
    </Screen>
  );
}

const styles = StyleSheet.create({
  button: { marginTop: theme.spacing.sm, marginBottom: theme.spacing.lg },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: theme.spacing.lg },
  footerText: { ...theme.typography.subtitle },
  link: { ...theme.typography.subtitle, fontWeight: '600' },
});
