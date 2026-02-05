import React, { createContext, useContext, useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Slot, useRouter, usePathname } from 'expo-router';
import { Session } from '@supabase/supabase-js';
import { StatusBar } from 'expo-status-bar';
import { supabase } from '@/lib/supabase';
import { ToastProvider } from '@/components/ToastProvider';

const SessionContext = createContext<Session | null>(null);

export function useSession() {
  return useContext(SessionContext);
}

export default function RootLayout() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (loading) return;
    const inAuth = pathname?.startsWith('/(auth)');
    const inApp = pathname?.startsWith('/(app)');
    if (session && inAuth) {
      router.replace('/(app)/home');
    } else if (!session && inApp) {
      router.replace('/(auth)/login');
    }
  }, [loading, session, pathname]);

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#5C4A3A" />
        <StatusBar style="dark" />
      </View>
    );
  }

  return (
    <ToastProvider>
      <SessionContext.Provider value={session}>
        <Slot />
        <StatusBar style="auto" />
      </SessionContext.Provider>
    </ToastProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F0E6',
  },
});
