import { colors } from './colors';

export const theme = {
  colors,
  spacing: {
    xs: 8,
    sm: 12,
    md: 16,
    lg: 24,
    xl: 32,
  },
  radius: {
    sm: 10,
    md: 14,
    lg: 18,
    xl: 22,
  },
  typography: {
    title: { fontSize: 28, fontWeight: '700' as const, color: colors.text.primary },
    subtitle: { fontSize: 15, color: colors.text.secondary },
    body: { fontSize: 16, color: colors.text.primary },
    label: { fontSize: 14, fontWeight: '600' as const, color: colors.text.primary },
    caption: { fontSize: 12, color: colors.text.muted },
  },
  shadow: {
    soft: {
      shadowColor: '#5C4A3A',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 3,
    },
  },
} as const;
