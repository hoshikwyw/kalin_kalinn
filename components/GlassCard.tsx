import React from 'react';
import { View, StyleSheet, ViewStyle, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { colors } from '@/theme/colors';
import { theme } from '@/theme/theme';

type GlassCardProps = {
  children: React.ReactNode;
  style?: ViewStyle;
  intensity?: number;
};

export function GlassCard({ children, style, intensity = 40 }: GlassCardProps) {
  const cardStyle = [styles.card, style];

  if (Platform.OS === 'web') {
    return (
      <View style={[cardStyle, styles.webFallback]}>
        <View style={styles.content}>{children}</View>
      </View>
    );
  }

  return (
    <View style={cardStyle}>
      <BlurView intensity={intensity} tint="light" style={StyleSheet.absoluteFill} />
      <View style={styles.overlay} />
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: theme.radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.glass.border,
    ...theme.shadow.soft,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.glass.overlay,
  },
  content: {
    padding: theme.spacing.lg,
    minHeight: 1,
  },
  webFallback: {
    backgroundColor: colors.glass.overlay,
  },
});
