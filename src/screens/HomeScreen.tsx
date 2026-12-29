import React from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList, TabParamList } from '../navigation/types';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useVehicleFills } from '../hooks/useVehicleFills';
import { useFuelPrices } from '../hooks/useFuelPrices';
import VehiclePicker from '../components/VehiclePicker';
import StatTile from '../components/StatTile';
import FuelPriceCard from '../components/FuelPriceCard';
import CustomButton from '../components/CustomButton';
import { EmptyView, ErrorView, LoadingView } from '../components/StatusViews';
import { formatNumber } from '../utils/format';
import { COLORS, FONT_SIZES, SPACING } from '../constants/theme';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

export default function HomeScreen({ navigation }: Props) {
  const { user } = useAuth();
  const { loading, error, retry } = useData();
  const { vehicle, stats } = useVehicleFills();
  const fuel = useFuelPrices();


  if (loading) {
    return <LoadingView message="Araçlar ve dolumlar yükleniyor…" />;
  }
  if (error) {
    return <ErrorView message={error} onRetry={retry} />;
  }
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={fuel.loading} onRefresh={fuel.reload} />}>
      <Text style={styles.greeting}>Merhaba {user?.displayName || 'sürücü'}</Text>

      {!vehicle ? (
        <View>
          <EmptyView title="Henüz araç yok" message="Başlamak için ilk aracını ekle." />
          <CustomButton title="Araç ekle" onPress={() => navigation.navigate('VehicleForm')} />
        </View>
      ) : (
        <>
          <VehiclePicker />
          <Text style={styles.vehicleName}>
            {vehicle.brand} {vehicle.model}
            <Text style={styles.vehicleMeta}> · {vehicle.fuelType} · {vehicle.plate}</Text>
          </Text>
          <View style={styles.grid}>
            <StatTile
              highlight
              label={
                stats.avgConsumption === null
                  ? 'Ortalama tüketim · iki full dolumdan sonra hesaplanır'
                  : 'Ortalama tüketim (full’den full’e)'
              }
              value={formatNumber(stats.avgConsumption)}
              unit="L/100 km"
            />
            <StatTile label="Kilometre başı maliyet" value={formatNumber(stats.costPerKm, 2)} unit="₺/km" />
            <StatTile label="Toplam harcama" value={formatNumber(stats.totalCost, 0)} unit="₺" />
            <StatTile label="Gidilen yol" value={formatNumber(stats.totalKm, 0)} unit="km" />
            <StatTile label="Dolum sayısı" value={String(stats.fillCount)} unit="adet" />
          </View>
          <CustomButton title="Yakıt aldım" onPress={() => navigation.navigate('FillForm')} />
          <CustomButton
            title="Dolum haritası"
            variant="secondary"
            onPress={() => navigation.navigate('FillMap')}
          />
        </>
      )}

      <FuelPriceCard
        prices={fuel.prices}
        loading={fuel.loading}
        error={fuel.error}
        onRetry={fuel.reload}
        highlight={vehicle?.fuelType}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md },
  greeting: { fontSize: FONT_SIZES.title, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.md },
  vehicleName: { fontSize: FONT_SIZES.title, fontWeight: '800', color: COLORS.text },
  vehicleMeta: { fontSize: FONT_SIZES.body, fontWeight: '400', color: COLORS.textMuted },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginVertical: SPACING.sm, marginHorizontal: -SPACING.xs },
});
