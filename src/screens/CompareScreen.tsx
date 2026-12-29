import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useData } from '../context/DataContext';
import BarRow from '../components/BarRow';
import { EmptyView, ErrorView, LoadingView } from '../components/StatusViews';
import { calculateStats } from '../utils/consumption';
import { formatNumber } from '../utils/format';
import { FillStats, Vehicle } from '../types';
import { COLORS, FONT_SIZES, SPACING } from '../constants/theme';

interface Row {
  vehicle: Vehicle;
  stats: FillStats;
}

// Bir ölçüt için tüm araçları çubuklarla karşılaştırır. Düşük olan daha iyi.
function CompareSection({ title, rows, pick, unit, digits }: {
  title: string;
  rows: Row[];
  pick: (s: FillStats) => number | null;
  unit: string;
  digits: number;
}) {
  const withValue = rows.filter(r => pick(r.stats) !== null);
  const max = Math.max(0, ...withValue.map(r => pick(r.stats) ?? 0));
  const best = Math.min(...withValue.map(r => pick(r.stats) ?? Infinity));
  return (
    <View style={styles.section}>
      <Text style={styles.title}>{title}</Text>
      {withValue.length === 0 ? <Text style={styles.empty}>Yeterli veri yok.</Text> : null}
      {withValue.map(r => {
        const value = pick(r.stats) ?? 0;
        return (
          <BarRow
            key={r.vehicle.id}
            label={`${r.vehicle.brand} ${r.vehicle.model}`}
            value={value}
            max={max}
            valueText={`${formatNumber(value, digits)} ${unit}`}
            highlight={value === best}
          />
        );
      })}
    </View>
  );
}

export default function CompareScreen() {
  const { vehicles, fills, loading, error, retry } = useData();
  const rows = useMemo<Row[]>(
    () => vehicles.map(v => ({ vehicle: v, stats: calculateStats(fills.filter(f => f.vehicleId === v.id)) })),
    [vehicles, fills],
  );

  if (loading) {
    return <LoadingView message="Araçlar ve dolumlar yükleniyor…" />;
  }
  if (error) {
    return <ErrorView message={error} onRetry={retry} />;
  }
  if (vehicles.length < 2) {
    return <EmptyView title="Karşılaştırma için en az 2 araç gerekli" />;
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.note}>Kırmızı çubuk o ölçütte en ekonomik aracı gösterir.</Text>
      <CompareSection title="Ortalama tüketim" rows={rows} pick={s => s.avgConsumption} unit="L/100" digits={1} />
      <CompareSection title="Kilometre başı maliyet" rows={rows} pick={s => s.costPerKm} unit="₺/km" digits={2} />
      <CompareSection title="Toplam harcama" rows={rows} pick={s => s.totalCost} unit="₺" digits={0} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md },
  note: { color: COLORS.textMuted, fontSize: FONT_SIZES.small },
  section: { marginTop: SPACING.lg },
  title: { fontSize: FONT_SIZES.title, fontWeight: '800', color: COLORS.text, marginBottom: SPACING.sm },
  empty: { color: COLORS.textMuted },
});
