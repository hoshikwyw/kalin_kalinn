import React, { forwardRef } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TextInputProps,
  ViewStyle,
} from 'react-native';
import { colors } from '@/theme/colors';
import { theme } from '@/theme/theme';

type AppInputProps = TextInputProps & {
  label?: string;
  error?: string;
  helperText?: string;
  rightElement?: React.ReactNode;
  containerStyle?: ViewStyle;
};

export const AppInput = forwardRef<TextInput, AppInputProps>(function AppInput(
  {
    label,
    error,
    helperText,
    rightElement,
    containerStyle,
    style,
    ...props
  },
  ref
) {
  const showError = !!error;
  const showHelper = !!helperText && !showError;

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={styles.inputRow}>
        <TextInput
          ref={ref}
          style={[
            styles.input,
            rightElement ? styles.inputWithRight : null,
            showError ? styles.inputError : null,
            style,
          ]}
          placeholderTextColor={colors.text.muted}
          {...props}
        />
        {rightElement ? <View style={styles.rightElement}>{rightElement}</View> : null}
      </View>
      {showError ? <Text style={styles.errorText}>{error}</Text> : null}
      {showHelper ? <Text style={styles.helperText}>{helperText}</Text> : null}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing.lg,
  },
  label: {
    ...theme.typography.label,
    marginBottom: theme.spacing.xs,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.glass.border,
    borderRadius: theme.radius.md,
    paddingVertical: 12,
    paddingHorizontal: 14,
    fontSize: 16,
    color: colors.text.primary,
    backgroundColor: colors.glass.overlay,
    minHeight: 48,
  },
  inputWithRight: {
    flex: 1,
  },
  inputError: {
    borderColor: colors.status.error,
  },
  rightElement: {
    minWidth: 0,
  },
  errorText: {
    ...theme.typography.caption,
    color: colors.status.error,
    marginTop: theme.spacing.xs,
  },
  helperText: {
    ...theme.typography.caption,
    marginTop: theme.spacing.xs,
  },
});
