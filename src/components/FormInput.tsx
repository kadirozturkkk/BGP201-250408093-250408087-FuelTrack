import React from 'react';
import { StyleSheet, Text, TextInput, TextInputInstance, TextInputProps, View } from 'react-native';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../constants/theme';

interface FormInputProps extends TextInputProps {
  label: string;
  error?: string;
  hint?: string;
  ref?: React.Ref<TextInputInstance>; // React 19: ref normal prop olarak gelir
}

// Etiketli metin kutusu; hata varsa altında kırmızı mesaj gösterir
export default function FormInput({ label, error, hint, style, ref, ...rest }: FormInputProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        ref={ref}
        placeholderTextColor={COLORS.textMuted}
        style={[styles.input, error ? styles.inputError : null, style]}
        {...rest}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!error && hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: SPACING.md },
  label: {
    fontSize: FONT_SIZES.small,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  input: {
    minHeight: 48,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.md,
    fontSize: FONT_SIZES.body,
    color: COLORS.text,
    backgroundColor: COLORS.background,
  },
  inputError: { borderColor: COLORS.error },
  error: { color: COLORS.error, fontSize: FONT_SIZES.small, marginTop: SPACING.xs },
  hint: { color: COLORS.textMuted, fontSize: FONT_SIZES.small, marginTop: SPACING.xs },
});
