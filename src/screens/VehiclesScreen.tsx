import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList, TabParamList } from '../navigation/types';
import { useData } from '../context/DataContext';
import CustomButton from '../components/CustomButton';
import { EmptyView, ErrorView, LoadingView } from '../components/StatusViews';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../constants/theme';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'Vehicles'>,
  NativeStackScreenProps<RootStackParamList>
>;

export default function VehiclesScreen({ navigation }: Props) {
  const { vehicles, fills, loading, error, selectedVehicleId, selectVehicle, retry } = useData();


  if (loading) {
    return <LoadingView message="Araçlar ve dolumlar yükleniyor…" />;
  }
  if (error) {
    return <ErrorView message={error} onRetry={retry} />;
  }
  return (
    <View style={styles.screen}>
      <FlatList
        data={vehicles}
        keyExtractor={item => item.id}
        renderItem={({ item }) => {
          const active = item.id === selectedVehicleId;
          const fillCount = fills.filter(f => f.vehicleId === item.id).length;
          return (
            <Pressable
              style={[styles.card, active && styles.active]}
              onPress={() => selectVehicle(item.id)}
              onLongPress={() => navigation.navigate('VehicleForm', { vehicleId: item.id })}>
              <View style={styles.main}>
                <Text style={styles.title}>
                  {item.brand} {item.model}
                </Text>
                <Text style={styles.sub}>
                  {item.year} · {item.fuelType} · {item.plate} · {fillCount} dolum
                </Text>
              </View>
              <Pressable
                hitSlop={8}
                style={styles.edit}
                onPress={() => navigation.navigate('VehicleForm', { vehicleId: item.id })}>
                <Text style={styles.editText}>Düzenle</Text>
              </Pressable>
            </Pressable>
          );
        }}
        ListEmptyComponent={<EmptyView title="Kayıtlı araç yok" message="Aşağıdan ilk aracını ekle." />}
        ListFooterComponent={
          <View style={styles.footer}>
            <CustomButton title="Yeni araç ekle" onPress={() => navigation.navigate('VehicleForm')} />
            {vehicles.length >= 2 ? (
              <CustomButton
                title="Araçları karşılaştır"
                variant="secondary"
                onPress={() => navigation.navigate('Compare')}
              />
            ) : null}
            <Text style={styles.hint}>Bir araca dokun: seçili araç olur. Uzun bas: düzenle.</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background, padding: SPACING.md },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    marginBottom: SPACING.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  active: { borderColor: COLORS.primary },
  main: { flex: 1 },
  title: { fontSize: FONT_SIZES.title, fontWeight: '800', color: COLORS.text },
  sub: { fontSize: FONT_SIZES.small, color: COLORS.textMuted, marginTop: 2 },
  edit: { minHeight: 44, justifyContent: 'center', paddingHorizontal: SPACING.sm },
  editText: { color: COLORS.primary, fontWeight: '700' },
  footer: { marginTop: SPACING.md },
  hint: { fontSize: FONT_SIZES.small, color: COLORS.textMuted, textAlign: 'center', marginTop: SPACING.sm },
});
