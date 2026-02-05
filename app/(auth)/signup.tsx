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

function isDuplicateEmailError(error: { status?: number; message?: string }): boolean {
  const status = error.status;
  const msg = (error.message || '').toLowerCase();
  return status === 400 || msg.includes('already') || msg.includes('registered');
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
    const normalizedEmail = email.trim().toLowerCase();
    const passwordStr = typeof password === 'string' ? password : String(password);
    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password: passwordStr,
    });
    setLoading(false);

    if (error) {
      console.log('SIGNUP ERROR:', error.status, error.message);
      if (isDuplicateEmailError(error)) {
        showToast({
          type: 'error',
          title: 'Email already registered',
          message: 'This email is already registered. Please log in.',
        });
      } else {
        showToast({
          type: 'error',
          title: 'Sign up failed',
          message: error.message || 'Sign up failed',
        });
      }
      return;
    }

    if (!data.user) {
      showToast({ type: 'error', message: 'Could not create account.' });
      return;
    }

    showToast({ type: 'success', message: 'Account created! Complete your profile next.' });
    router.replace('/(app)/home');
  }

  function goToLogin() {
    router.replace('/(auth)/login');
  }

  return (
    <Screen title="Sign up" subtitle="Create your account" showNav={false}>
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
          <AppButton
            title="Go to Login"
            onPress={goToLogin}
            variant="secondary"
            style={styles.goToLoginButton}
          />
          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <Link href="/(auth)/login" asChild>
              <Text style={styles.link}>Log in</Text>
            </Link>
          </View>
        </GlassCard>
      </KeyboardAvoidingScreen>
    </Screen>
  );
}

const styles = StyleSheet.create({
  button: { marginTop: theme.spacing.sm },
  goToLoginButton: { marginTop: theme.spacing.sm, marginBottom: theme.spacing.lg },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: theme.spacing.sm },
  footerText: { ...theme.typography.subtitle },
  link: { ...theme.typography.subtitle, fontWeight: '600' },
});
