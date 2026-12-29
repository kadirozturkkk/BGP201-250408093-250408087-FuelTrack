import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { FuelPrices, FuelType } from '../types';
import { FUEL_API_SOURCE } from '../services/fuelPriceApi';
import { formatNumber } from '../utils/format';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../constants/theme';
import CustomButton from './CustomButton';

interface FuelPriceCardProps {
  prices: FuelPrices | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  highlight?: FuelType; // seçili aracın yakıt türü vurgulanır
}

export default function FuelPriceCard({ prices, loading, error, onRetry, highlight }: FuelPriceCardProps) {
  const rows: { type: FuelType; price: number | null }[] = prices
    ? [
        { type: 'Benzin', price: prices.gasoline },
        { type: 'Dizel', price: prices.diesel },
        { type: 'LPG', price: prices.lpg },
      ]
    : [];

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Güncel yakıt fiyatları (Türkiye ort.)</Text>
      {loading && !prices ? <ActivityIndicator color={COLORS.primary} style={styles.loader} /> : null}
      {error ? (
        <>
          <Text style={styles.error}>{error}</Text>
          <CustomButton title="Tekrar dene" variant="secondary" onPress={onRetry} />
        </>
      ) : null}
      {prices ? (
        <>
          <View style={styles.row}>
            {rows.map(row => (
              <View key={row.type} style={[styles.cell, row.type === highlight && styles.active]}>
                <Text style={styles.price}>{formatNumber(row.price, 2)} ₺</Text>
                <Text style={styles.label}>{row.type} / L</Text>
              </View>
            ))}
          </View>
          <Text style={styles.source}>
            Kaynak: {FUEL_API_SOURCE} · {prices.fetchedAt.slice(0, 10)}
          </Text>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginVertical: SPACING.sm,
  },
  title: { fontSize: FONT_SIZES.body, fontWeight: '700', color: COLORS.text },
  loader: { marginVertical: SPACING.md },
  row: { flexDirection: 'row', marginTop: SPACING.sm },
  cell: {
    flex: 1,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
  },
  active: { backgroundColor: COLORS.background, borderWidth: 2, borderColor: COLORS.primary },
  price: { fontSize: FONT_SIZES.title, fontWeight: '800', color: COLORS.text },
  label: { fontSize: FONT_SIZES.small, color: COLORS.textMuted },
  source: { fontSize: FONT_SIZES.small, color: COLORS.textMuted, marginTop: SPACING.sm },
  error: { color: COLORS.error, marginVertical: SPACING.sm },
});
