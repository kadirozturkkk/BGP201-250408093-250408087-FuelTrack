import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Fill } from '../types';
import { formatDate, formatNumber } from '../utils/format';
import { COLORS, FONT_SIZES, SPACING } from '../constants/theme';

interface FillItemProps {
  fill: Fill;
  consumption?: number; // bu dolumla kapanan segmentin L/100 km değeri
  onPress: () => void;
}

// Dolum geçmişi listesindeki tek satır
export default function FillItem({ fill, consumption, onPress }: FillItemProps) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.main}>
        <Text style={styles.title}>
          {formatNumber(fill.liters, 2)} L · {formatNumber(fill.totalPrice, 2)} ₺
        </Text>
        <Text style={styles.sub}>
          {formatDate(fill.date)}
          {fill.tripKm ? ` · ${formatNumber(fill.tripKm, 0)} km` : ''}
          {' · '}
          {formatNumber(fill.totalPrice / fill.liters, 2)} ₺/L
          {fill.latitude !== undefined ? ' · 📍' : ''}
        </Text>
      </View>
      <View style={styles.side}>
        <Text style={styles.consumption}>
          {consumption !== undefined ? formatNumber(consumption) : '–'}
        </Text>
        <Text style={[styles.badge, !fill.isFull && styles.partial]}>
          {fill.isFull ? 'full' : 'yarım'}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  pressed: { backgroundColor: COLORS.surface },
  main: { flex: 1 },
  title: { fontSize: FONT_SIZES.body, fontWeight: '700', color: COLORS.text },
  sub: { fontSize: FONT_SIZES.small, color: COLORS.textMuted, marginTop: 2 },
  side: { alignItems: 'flex-end' },
  consumption: { fontSize: FONT_SIZES.title, fontWeight: '800', color: COLORS.text },
  badge: { fontSize: FONT_SIZES.small, color: COLORS.textMuted },
  partial: { color: COLORS.primary, fontWeight: '700' },
});
