import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../constants/theme';

interface StatTileProps {
  label: string;
  value: string;
  unit: string;
  highlight?: boolean;
}

// Özet ekranlarındaki tek bir sayı kutusu
export default function StatTile({ label, value, unit, highlight = false }: StatTileProps) {
  return (
    <View style={[styles.tile, highlight && styles.highlight]}>
      <Text style={[styles.value, highlight && styles.highlightValue]}>
        {value}
        <Text style={styles.unit}> {unit}</Text>
      </Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    margin: SPACING.xs,
  },
  highlight: { minWidth: '95%', backgroundColor: COLORS.text },
  value: { fontSize: FONT_SIZES.heading, fontWeight: '800', color: COLORS.text },
  highlightValue: { fontSize: FONT_SIZES.hero, color: COLORS.primary },
  unit: { fontSize: FONT_SIZES.body, fontWeight: '600', color: COLORS.textMuted },
  label: { fontSize: FONT_SIZES.small, color: COLORS.textMuted, marginTop: SPACING.xs },
});
