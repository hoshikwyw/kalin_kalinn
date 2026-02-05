import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme/colors';
import { theme } from '@/theme/theme';

export function NavBar() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const canGoBack = pathname !== '/(app)/home';
  const isProfile = pathname === '/(app)/profile';

  return (
    <View style={[styles.bar, { paddingTop: insets.top + theme.spacing.sm }]}>
      <View style={styles.side}>
        {canGoBack ? (
          <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
          </TouchableOpacity>
        ) : (
          <View style={styles.iconBtn} />
        )}
      </View>
      <View style={styles.center} />
      <View style={styles.side}>
        <TouchableOpacity
          onPress={() => router.replace('/(app)/home')}
          style={[styles.iconBtn, !isProfile && styles.iconBtnActive]}
          activeOpacity={0.7}
        >
          <Ionicons name="home" size={22} color={colors.text.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => router.push('/(app)/profile')}
          style={[styles.iconBtn, isProfile && styles.iconBtnActive]}
          activeOpacity={0.7}
        >
          <Ionicons name="person" size={22} color={colors.text.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    paddingBottom: theme.spacing.sm,
  },
  side: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minWidth: 80,
  },
  center: { flex: 1 },
  iconBtn: {
    padding: theme.spacing.sm,
    borderRadius: theme.radius.sm,
  },
  iconBtnActive: {
    backgroundColor: colors.glass.darkOverlay,
  },
});
