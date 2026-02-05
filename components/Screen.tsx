import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/theme/colors';
import { theme } from '@/theme/theme';
import { NavBar } from './NavBar';

type ScreenProps = {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  showNav?: boolean;
  contentPadding?: boolean;
};

export function Screen({ title, subtitle, children, showNav = false, contentPadding = true }: ScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrapper, styles.bg]}>
      <View style={[styles.inner, { paddingTop: insets.top, paddingBottom: insets.bottom, paddingLeft: insets.left, paddingRight: insets.right }]}>
        {showNav && <NavBar />}
        <View style={[styles.content, contentPadding && styles.contentPadded]}>
          {title ? <Text style={[theme.typography.title, styles.title]}>{title}</Text> : null}
          {subtitle ? <Text style={[theme.typography.subtitle, styles.subtitle]}>{subtitle}</Text> : null}
          <View style={styles.childrenWrap}>{children}</View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1 },
  bg: { backgroundColor: colors.gradient.start },
  inner: { flex: 1 },
  content: {
    flex: 1,
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: theme.spacing.lg,
  },
  contentPadded: {
    paddingTop: theme.spacing.xl,
    paddingBottom: theme.spacing.xl,
  },
  title: { marginBottom: theme.spacing.xs },
  subtitle: { marginBottom: theme.spacing.lg },
  childrenWrap: { flex: 1 },
});
