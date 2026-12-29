import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList, TabParamList } from '../navigation/types';
import { useVehicleFills } from '../hooks/useVehicleFills';
import { useData } from '../context/DataContext';
import CustomButton from '../components/CustomButton';
import VehiclePicker from '../components/VehiclePicker';
import ChipGroup from '../components/ChipGroup';
import FillItem from '../components/FillItem';
import { EmptyView, ErrorView, LoadingView } from '../components/StatusViews';
import { getSegments, sortFills } from '../utils/consumption';
import { formatDate } from '../utils/format';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../constants/theme';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'History'>,
  NativeStackScreenProps<RootStackParamList>
>;

type FilterType = 'all' | 'full' | 'partial';

const FILTERS: { value: FilterType; label: string }[] = [
  { value: 'all', label: 'Tümü' },
  { value: 'full', label: 'Full' },
  { value: 'partial', label: 'Yarım' },
];

export default function FillHistoryScreen({ navigation }: Props) {
  const { loading, error, retry } = useData();
  const { vehicle, vehicleFills } = useVehicleFills();
  const [filter, setFilter] = useState<FilterType>('all');
  const [search, setSearch] = useState('');

  // Her full dolumun, kapattığı segmentin tüketimi
  const consumptionById = useMemo(() => {
    const map: Record<string, number> = {};
    getSegments(vehicleFills).forEach(s => {
      map[s.endFillId] = s.consumption;
    });
    return map;
  }, [vehicleFills]);

  // Filtre + arama (tarih veya ay adıyla, ör. "Ara" ya da "2026-12")
  const visibleFills = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('tr');
    return sortFills(vehicleFills)
      .reverse()
      .filter(f => (filter === 'all' ? true : filter === 'full' ? f.isFull : !f.isFull))
      .filter(f => {
        if (!query) {
          return true;
        }
        const text = `${f.date} ${formatDate(f.date)}`.toLocaleLowerCase('tr');
        return text.includes(query);
      });
  }, [vehicleFills, filter, search]);

  if (loading) {
    return <LoadingView message="Araçlar ve dolumlar yükleniyor…" />;
  }
  if (error) {
    return <ErrorView message={error} onRetry={retry} />;
  }
  if (!vehicle) {
    return <EmptyView title="Araç yok" message="Araçlar sekmesinden aracını ekle." />;
  }

  return (
    <View style={styles.screen}>
      <VehiclePicker />
      <TextInput
        style={styles.search}
        placeholder="Tarihe göre ara (ör. Ara, 2026-12)"
        placeholderTextColor={COLORS.textMuted}
        value={search}
        onChangeText={setSearch}
      />
      <ChipGroup options={FILTERS} selected={filter} onSelect={setFilter} />
      <FlatList
        data={visibleFills}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <FillItem
            fill={item}
            consumption={consumptionById[item.id]}
            onPress={() => navigation.navigate('FillForm', { fillId: item.id })}
          />
        )}
        ListHeaderComponent={
          visibleFills.length > 0 ? <Text style={styles.header}>Sağdaki sayı: L/100 km</Text> : undefined
        }
        ListEmptyComponent={
          vehicleFills.length === 0 ? (
            <View>
              <EmptyView title="Henüz dolum yok" message="Bu araç için ilk yakıt alımını kaydet." />
              <CustomButton title="Dolum ekle" onPress={() => navigation.navigate('FillForm')} />
            </View>
          ) : (
            <View>
              <EmptyView title="Sonuç bulunamadı" message="Tarih veya dolum türü eşleşmedi." />
              <CustomButton
                title="Aramayı ve filtreyi temizle"
                variant="secondary"
                onPress={() => {
                  setSearch('');
                  setFilter('all');
                }}
              />
            </View>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background, padding: SPACING.md },
  search: {
    minHeight: 48,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.md,
    fontSize: FONT_SIZES.body,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  header: { fontSize: FONT_SIZES.small, color: COLORS.textMuted, textAlign: 'right' },
});
