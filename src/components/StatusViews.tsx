import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONT_SIZES, SPACING } from '../constants/theme';
import CustomButton from './CustomButton';

// Yükleniyor, hata ve boş liste durumları için ortak görünümler

export function LoadingView({ message = 'Yükleniyor…' }: { message?: string }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={COLORS.primary} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

interface ErrorViewProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorView({ message, onRetry }: ErrorViewProps) {
  return (
    <View style={styles.center}>
      <Text style={[styles.text, styles.error]}>{message}</Text>
      {onRetry ? <CustomButton title="Tekrar dene" variant="secondary" onPress={onRetry} /> : null}
    </View>
  );
}

interface EmptyViewProps {
  title: string;
  message?: string;
}

export function EmptyView({ title, message }: EmptyViewProps) {
  return (
    <View style={styles.center}>
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.text}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', padding: SPACING.lg },
  title: { fontSize: FONT_SIZES.title, fontWeight: '700', color: COLORS.text },
  text: {
    fontSize: FONT_SIZES.body,
    color: COLORS.textMuted,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  error: { color: COLORS.error },
});
