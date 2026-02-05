import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { AppButton } from '@/components/AppButton';
import { supabase } from '@/lib/supabase';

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
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#333" />
        </View>
      </SafeAreaView>
    );
  }

  const displayLabel = profile?.display_name?.trim() || profile?.username?.trim() || 'there';

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.container}>
        <Text style={styles.greeting}>Hello, {displayLabel}</Text>
        <AppButton
          title="Edit Profile"
          onPress={() => router.push('/(app)/profile')}
          style={styles.button}
        />
        <AppButton
          title="Logout"
          onPress={handleLogout}
          loading={logoutLoading}
          variant="secondary"
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  container: { flex: 1, padding: 24, paddingTop: 48 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  greeting: { fontSize: 24, fontWeight: '600', color: '#333', marginBottom: 32 },
  button: { marginBottom: 12 },
});
