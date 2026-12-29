import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList, TabParamList } from '../navigation/types';
import { useVehicleFills } from '../hooks/useVehicleFills';
import { useData } from '../context/DataContext';
import VehiclePicker from '../components/VehiclePicker';
import BarRow from '../components/BarRow';
import StatTile from '../components/StatTile';
import CustomButton from '../components/CustomButton';
import { EmptyView, ErrorView, LoadingView } from '../components/StatusViews';
import { getMonthlyCosts, getSegments } from '../utils/consumption';
import { formatMonth, formatNumber } from '../utils/format';
import { COLORS, FONT_SIZES, SPACING } from '../constants/theme';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'Stats'>,
  NativeStackScreenProps<RootStackParamList>
>;

export default function StatsScreen({ navigation }: Props) {
  const { vehicles, loading, error, retry } = useData();
  const { vehicle, vehicleFills, stats } = useVehicleFills();
  const monthly = useMemo(() => getMonthlyCosts(vehicleFills).slice(0, 12), [vehicleFills]);
  const segments = useMemo(() => getSegments(vehicleFills).slice(-8), [vehicleFills]);

  if (loading) {
    return <LoadingView message="Araçlar ve dolumlar yükleniyor…" />;
  }
  if (error) {
    return <ErrorView message={error} onRetry={retry} />;
  }
  if (!vehicle) {
    return <EmptyView title="Araç yok" message="İstatistik için önce araç ve dolum ekle." />;
  }

  const maxMonth = Math.max(0, ...monthly.map(m => m.total));
  const maxSegment = Math.max(0, ...segments.map(s => s.consumption));
  const avgMonthly = monthly.length ? monthly.reduce((s, m) => s + m.total, 0) / monthly.length : null;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <VehiclePicker />
      <View style={styles.grid}>
        <StatTile label="Aylık ortalama harcama" value={formatNumber(avgMonthly, 0)} unit="₺" />
        <StatTile label="Toplam yakıt" value={formatNumber(stats.totalLiters, 0)} unit="L" />
      </View>

      <Text style={styles.section}>Aylık harcama</Text>
      {monthly.length === 0 ? (
        <Text style={styles.empty}>Henüz dolum yok.</Text>
      ) : (
        monthly.map((m, i) => (
          <BarRow
            key={m.month}
            label={formatMonth(m.month)}
            value={m.total}
            max={maxMonth}
            valueText={`${formatNumber(m.total, 0)} ₺`}
            highlight={i === 0}
          />
        ))
      )}

      <Text style={styles.section}>Son full'den full'e tüketimler</Text>
      {segments.length === 0 ? (
        <Text style={styles.empty}>En az iki full dolum gerekli.</Text>
      ) : (
        segments.map((s, i) => (
          <BarRow
            key={s.endFillId}
            label={`${formatNumber(s.km, 0)} km`}
            value={s.consumption}
            max={maxSegment}
            valueText={`${formatNumber(s.consumption)} L`}
            highlight={i === segments.length - 1}
          />
        ))
      )}

      {vehicles.length >= 2 ? (
        <CustomButton title="Araçları karşılaştır" variant="secondary" onPress={() => navigation.navigate('Compare')} />
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -SPACING.xs },
  section: {
    fontSize: FONT_SIZES.title,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  empty: { color: COLORS.textMuted },
});
