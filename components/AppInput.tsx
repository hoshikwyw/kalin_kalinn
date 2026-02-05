import React, { forwardRef } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TextInputProps,
  ViewStyle,
} from 'react-native';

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
          placeholderTextColor="#999"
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
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    fontSize: 16,
    color: '#333',
    minHeight: 48,
  },
  inputWithRight: {
    flex: 1,
  },
  inputError: {
    borderColor: '#c00',
  },
  rightElement: {
    minWidth: 0,
  },
  errorText: {
    fontSize: 12,
    color: '#c00',
    marginTop: 4,
  },
  helperText: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
});
