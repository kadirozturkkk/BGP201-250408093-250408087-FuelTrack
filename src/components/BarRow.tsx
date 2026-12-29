import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, FONT_SIZES, SPACING } from '../constants/theme';

interface BarRowProps {
  label: string;
  value: number;
  max: number; // en uzun çubuğun değeri
  valueText: string;
  highlight?: boolean;
}

// Basit yatay çubuk grafik satırı (kütüphane gerektirmez)
export default function BarRow({ label, value, max, valueText, highlight = false }: BarRowProps) {
  const percent = max > 0 ? Math.max(2, (value / max) * 100) : 0;
  return (
    <View style={styles.row}>
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
      <View style={styles.track}>
        <View style={[styles.bar, { width: `${percent}%` }, highlight && styles.highlight]} />
      </View>
      <Text style={styles.value}>{valueText}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginVertical: SPACING.xs },
  label: { width: 90, fontSize: FONT_SIZES.small, color: COLORS.text },
  track: { flex: 1, height: 18, marginHorizontal: SPACING.sm },
  bar: { height: 18, backgroundColor: COLORS.text },
  highlight: { backgroundColor: COLORS.primary },
  value: { minWidth: 70, textAlign: 'right', fontSize: FONT_SIZES.small, fontWeight: '700', color: COLORS.text },
});
