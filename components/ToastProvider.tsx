import React, { createContext, useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export type ToastType = 'success' | 'error' | 'info';

export type ToastOptions = {
  type: ToastType;
  title?: string;
  message: string;
  durationMs?: number;
};

type ToastState = ToastOptions | null;

type ToastContextValue = {
  showToast: (options: ToastOptions) => void;
  hideToast: () => void;
};

export const ToastContext = createContext<ToastContextValue | null>(null);

const DEFAULT_DURATION = 2500;

const TYPE_COLORS: Record<ToastType, string> = {
  success: '#0a7c42',
  error: '#c00',
  info: '#0066cc',
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ToastState>(null);
  const anim = useRef(new Animated.Value(0)).current;
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();

  const useNativeDriver = Platform.OS !== 'web';

  const hideToast = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    Animated.timing(anim, {
      toValue: 0,
      duration: 200,
      useNativeDriver,
    }).start(() => setToast(null));
  }, [anim, useNativeDriver]);

  const showToast = useCallback(
    (options: ToastOptions) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      setToast(options);
      Animated.timing(anim, {
        toValue: 1,
        duration: 250,
        useNativeDriver,
      }).start();

      const duration = options.durationMs ?? DEFAULT_DURATION;
      timeoutRef.current = setTimeout(hideToast, duration);
    },
    [anim, hideToast, useNativeDriver]
  );

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [-120, 0],
  });

  const opacity = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  return (
    <ToastContext.Provider value={{ showToast, hideToast }}>
      <View style={styles.wrapper}>
        {children}
        {toast && (
        <Animated.View
          style={[
            styles.toast,
            {
              top: Platform.OS === 'ios' ? insets.top : insets.top + 8,
              backgroundColor: TYPE_COLORS[toast.type],
            },
            { transform: [{ translateY }], opacity },
          ]}
        >
          {toast.title ? <Text style={styles.title}>{toast.title}</Text> : null}
          <Text style={styles.message} numberOfLines={5}>
            {toast.message}
          </Text>
        </Animated.View>
      )}
      </View>
    </ToastContext.Provider>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1 },
  toast: {
    position: 'absolute',
    left: 16,
    right: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  message: {
    fontSize: 14,
    color: '#fff',
    lineHeight: 20,
  },
});
