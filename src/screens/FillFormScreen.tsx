import React, { useMemo, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInputInstance,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { useData } from '../context/DataContext';
import { useFuelPrices } from '../hooks/useFuelPrices';
import FormInput from '../components/FormInput';
import CustomButton from '../components/CustomButton';
import { EmptyView } from '../components/StatusViews';
import {
  FillFormValues,
  FormErrors,
  hasErrors,
  parseNumber,
  validateFillForm,
} from '../utils/validation';
import { formatNumber, todayString } from '../utils/format';
import { priceForFuel } from '../services/fuelPriceApi';
import { Coordinates, getCurrentLocation, requestLocationPermission } from '../services/location';
import { COLORS, FONT_SIZES, SPACING } from '../constants/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'FillForm'>;

export default function FillFormScreen({ navigation, route }: Props) {
  const { fills, vehicles, selectedVehicleId, saveFill, removeFill } = useData();
  const { prices } = useFuelPrices();
  const editing = fills.find(f => f.id === route.params?.fillId);
  const vehicle = vehicles.find(v => v.id === (editing?.vehicleId ?? selectedVehicleId));

  const [values, setValues] = useState<FillFormValues>({
    date: editing?.date ?? todayString(),
    tripKm: editing ? String(editing.tripKm) : '',
    liters: editing ? String(editing.liters) : '',
    totalPrice: editing ? String(editing.totalPrice) : '',
  });
  const [isFull, setIsFull] = useState(editing?.isFull ?? true);
  const [location, setLocation] = useState<Coordinates | null>(
    editing?.latitude !== undefined && editing?.longitude !== undefined
      ? { latitude: editing.latitude, longitude: editing.longitude }
      : null,
  );
  const [locationMessage, setLocationMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors<FillFormValues>>({});
  const [saving, setSaving] = useState(false);
  const litersRef = useRef<TextInputInstance>(null);
  const priceRef = useRef<TextInputInstance>(null);

  // Bu aracın başka kaydı yoksa ilk dolumdur (trip km zorunlu değil)
  const isFirstFill = useMemo(
    () => !fills.some(f => f.vehicleId === vehicle?.id && f.id !== editing?.id),
    [fills, vehicle, editing],
  );
  const pricePerLiter = prices && vehicle ? priceForFuel(prices, vehicle.fuelType) : null;

  if (!vehicle) {
    return <EmptyView title="Önce bir araç ekle" />;
  }

  const update = (key: keyof FillFormValues) => (text: string) =>
    setValues(prev => ({ ...prev, [key]: text }));

  // Litre × güncel fiyat ile tutarı otomatik doldurur
  const fillPriceFromApi = () => {
    const liters = parseNumber(values.liters);
    if (pricePerLiter && liters > 0) {
      setValues(prev => ({ ...prev, totalPrice: (liters * pricePerLiter).toFixed(2) }));
    }
  };

  const addLocation = async () => {
    setLocationMessage('');
    const granted = await requestLocationPermission();
    if (!granted) {
      setLocationMessage('Konum izni verilmedi. Kayıt konumsuz da eklenebilir.');
      return;
    }
    try {
      setLocation(await getCurrentLocation());
    } catch (error) {
      setLocationMessage((error as Error).message);
    }
  };

  const handleSave = async () => {
    const newErrors = validateFillForm(values, isFirstFill);
    setErrors(newErrors);
    if (hasErrors(newErrors)) {
      return;
    }
    setSaving(true);
    try {
      await saveFill(
        {
          vehicleId: vehicle.id,
          date: values.date,
          tripKm: values.tripKm.trim() ? parseNumber(values.tripKm) : 0,
          liters: parseNumber(values.liters),
          totalPrice: parseNumber(values.totalPrice),
          isFull,
          latitude: location?.latitude,
          longitude: location?.longitude,
        },
        editing?.id,
      );
      navigation.goBack();
    } catch {
      Alert.alert('Hata', 'Kayıt kaydedilemedi. Tekrar dene.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!editing) {
      return;
    }
    Alert.alert('Kaydı sil', 'Bu dolum kaydı silinsin mi?', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: async () => {
          await removeFill(editing.id);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.vehicle}>
          {vehicle.brand} {vehicle.model} · {vehicle.fuelType}
        </Text>
        <FormInput label="Tarih" value={values.date} onChangeText={update('date')} error={errors.date} hint="YYYY-AA-GG" />
        <FormInput
          label="Trip km (son dolumdan beri)"
          value={values.tripKm}
          onChangeText={update('tripKm')}
          error={errors.tripKm}
          hint={isFirstFill ? 'İlk dolumda gerekmez. Kaydettikten sonra trip sayacını sıfırla.' : 'Göstergedeki trip sayacını oku, sonra sıfırla.'}
          keyboardType="decimal-pad"
          returnKeyType="next"
          onSubmitEditing={() => litersRef.current?.focus()}
        />
        <FormInput
          ref={litersRef}
          label="Litre"
          value={values.liters}
          onChangeText={update('liters')}
          error={errors.liters}
          keyboardType="decimal-pad"
          returnKeyType="next"
          onSubmitEditing={() => priceRef.current?.focus()}
        />
        <FormInput
          ref={priceRef}
          label="Tutar (₺)"
          value={values.totalPrice}
          onChangeText={update('totalPrice')}
          error={errors.totalPrice}
          keyboardType="decimal-pad"
          hint={pricePerLiter ? `Güncel ${vehicle.fuelType} fiyatı: ${formatNumber(pricePerLiter, 2)} ₺/L` : undefined}
        />
        {pricePerLiter ? (
          <CustomButton title="Tutarı güncel fiyatla hesapla" variant="secondary" onPress={fillPriceFromApi} />
        ) : null}

        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Depoyu fulledim</Text>
          <Switch value={isFull} onValueChange={setIsFull} trackColor={{ true: COLORS.primary, false: COLORS.border }} />
        </View>

        <CustomButton
          title={location ? 'Konum eklendi ✓ (güncelle)' : 'Konumu ekle'}
          variant="secondary"
          onPress={addLocation}
        />
        {locationMessage ? <Text style={styles.warning}>{locationMessage}</Text> : null}

        <CustomButton title={editing ? 'Değişiklikleri kaydet' : 'Kaydı ekle'} onPress={handleSave} loading={saving} />
        {editing ? <CustomButton title="Kaydı sil" variant="danger" onPress={handleDelete} /> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md },
  vehicle: { fontSize: FONT_SIZES.body, fontWeight: '700', color: COLORS.textMuted, marginBottom: SPACING.md },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  switchLabel: { fontSize: FONT_SIZES.body, color: COLORS.text, fontWeight: '600' },
  warning: { color: COLORS.error, fontSize: FONT_SIZES.small, marginBottom: SPACING.sm },
});
