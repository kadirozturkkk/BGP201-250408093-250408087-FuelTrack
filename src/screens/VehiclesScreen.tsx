import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList, TabParamList } from '../navigation/types';
import { useData } from '../context/DataContext';
import CustomButton from '../components/CustomButton';
import { EmptyView } from '../components/StatusViews';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../constants/theme';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'Vehicles'>,
  NativeStackScreenProps<RootStackParamList>
>;

// İlk sürüm: araçlar basit liste olarak gösterilir (FlatList 11. haftada)
export default function VehiclesScreen({ navigation }: Props) {
  const { vehicles, selectedVehicleId, selectVehicle } = useData();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {vehicles.length === 0 ? <EmptyView title="Kayıtlı araç yok" /> : null}
      {vehicles.map(v => (
        <Pressable
          key={v.id}
          style={[styles.card, v.id === selectedVehicleId && styles.active]}
          onPress={() => selectVehicle(v.id)}
          onLongPress={() => navigation.navigate('VehicleForm', { vehicleId: v.id })}>
          <Text style={styles.title}>
            {v.brand} {v.model}
          </Text>
          <Text style={styles.sub}>
            {v.year} · {v.fuelType} · {v.plate}
          </Text>
        </Pressable>
      ))}
      <CustomButton title="Yeni araç ekle" onPress={() => navigation.navigate('VehicleForm')} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md },
  card: {
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    marginBottom: SPACING.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  active: { borderColor: COLORS.primary },
  title: { fontSize: FONT_SIZES.title, fontWeight: '800', color: COLORS.text },
  sub: { fontSize: FONT_SIZES.small, color: COLORS.textMuted, marginTop: 2 },
});
