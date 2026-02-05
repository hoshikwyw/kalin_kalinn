import React from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
  TouchableWithoutFeedback,
  Keyboard,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const MAX_WIDTH = 400;

type KeyboardAvoidingScreenProps = {
  children: React.ReactNode;
  contentContainerStyle?: object;
};

export function KeyboardAvoidingScreen({
  children,
  contentContainerStyle,
}: KeyboardAvoidingScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <KeyboardAvoidingView
        style={[
          styles.flex,
          styles.safeBg,
          { paddingTop: insets.top, paddingBottom: insets.bottom },
        ]}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.scroll,
            { paddingHorizontal: Math.max(24, insets.left), paddingBottom: 24 },
            contentContainerStyle,
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeBg: { backgroundColor: '#fff' },
  scroll: { flexGrow: 1, paddingTop: 32 },
  content: {
    maxWidth: MAX_WIDTH,
    width: '100%',
    alignSelf: 'center',
  },
});
