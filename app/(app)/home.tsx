import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { AppButton } from '@/components/AppButton';
import { Screen } from '@/components/Screen';
import { GlassCard } from '@/components/GlassCard';
import { supabase } from '@/lib/supabase';
import { theme } from '@/theme/theme';

type Profile = {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
};

export default function HomeScreen() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from('profiles').select('id, username, display_name, avatar_url').eq('id', user.id).single();
      setProfile(data ?? null);
    })().finally(() => setLoading(false));
  }, []);

  async function handleLogout() {
    setLogoutLoading(true);
    await supabase.auth.signOut();
    setLogoutLoading(false);
    router.replace('/(auth)/login');
  }

  if (loading) {
    return (
      <Screen showNav={true} contentPadding={false}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={theme.colors.brown.main} />
        </View>
      </Screen>
    );
  }

  const displayLabel = profile?.display_name?.trim() || profile?.username?.trim() || 'there';

  return (
    <Screen title={`Hello, ${displayLabel}`} subtitle="Welcome back" showNav={true}>
      <GlassCard>
        <AppButton
          title="Edit Profile"
          onPress={() => router.push('/(app)/profile')}
          style={styles.button}
        />
        <AppButton
          title="Logout"
          onPress={handleLogout}
          loading={logoutLoading}
          disabled={logoutLoading}
          variant="secondary"
        />
      </GlassCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  button: { marginBottom: theme.spacing.sm },
});
