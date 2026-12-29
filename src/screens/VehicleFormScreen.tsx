import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { FuelType } from '../types';
import { useData } from '../context/DataContext';
import FormInput from '../components/FormInput';
import ChipGroup from '../components/ChipGroup';
import CustomButton from '../components/CustomButton';
import { FormErrors, hasErrors, validateVehicleForm, VehicleFormValues } from '../utils/validation';
import { COLORS, FONT_SIZES, SPACING } from '../constants/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'VehicleForm'>;

const FUEL_TYPES: { value: FuelType; label: string }[] = [
  { value: 'LPG', label: 'LPG' },
  { value: 'Benzin', label: 'Benzin' },
  { value: 'Dizel', label: 'Dizel' },
];

export default function VehicleFormScreen({ navigation, route }: Props) {
  const { vehicles, fills, saveVehicle, removeVehicle } = useData();
  const editing = vehicles.find(v => v.id === route.params?.vehicleId);

  const [values, setValues] = useState<VehicleFormValues>({
    brand: editing?.brand ?? '',
    model: editing?.model ?? '',
    year: editing ? String(editing.year) : '',
    plate: editing?.plate ?? '',
  });
  const [fuelType, setFuelType] = useState<FuelType>(editing?.fuelType ?? 'LPG');
  const [errors, setErrors] = useState<FormErrors<VehicleFormValues>>({});
  const [saving, setSaving] = useState(false);

  const update = (key: keyof VehicleFormValues) => (text: string) =>
    setValues(prev => ({ ...prev, [key]: text }));

  const handleSave = async () => {
    const newErrors = validateVehicleForm(values);
    setErrors(newErrors);
    if (hasErrors(newErrors)) {
      return;
    }
    setSaving(true);
    try {
      await saveVehicle(
        {
          brand: values.brand.trim(),
          model: values.model.trim(),
          year: Number(values.year),
          plate: values.plate.trim().toUpperCase(),
          fuelType,
        },
        editing?.id,
      );
      navigation.goBack();
    } catch {
      Alert.alert('Hata', 'Araç kaydedilemedi. Tekrar dene.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!editing) {
      return;
    }
    const count = fills.filter(f => f.vehicleId === editing.id).length;
    Alert.alert(
      'Aracı sil',
      `${editing.brand} ${editing.model} ve ${count} dolum kaydı silinecek. Bu geri alınamaz.`,
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            await removeVehicle(editing.id);
            navigation.goBack();
          },
        },
      ],
    );
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <FormInput label="Marka" value={values.brand} onChangeText={update('brand')} error={errors.brand} placeholder="Mercedes" />
        <FormInput label="Model" value={values.model} onChangeText={update('model')} error={errors.model} placeholder="CLK 200" />
        <FormInput
          label="Model yılı"
          value={values.year}
          onChangeText={update('year')}
          error={errors.year}
          keyboardType="number-pad"
          placeholder="2004"
        />
        <FormInput
          label="Plaka"
          value={values.plate}
          onChangeText={update('plate')}
          error={errors.plate}
          autoCapitalize="characters"
          placeholder="06 ABC 123"
        />
        <Text style={styles.label}>Yakıt türü</Text>
        <ChipGroup options={FUEL_TYPES} selected={fuelType} onSelect={setFuelType} />
        <CustomButton title={editing ? 'Değişiklikleri kaydet' : 'Aracı kaydet'} onPress={handleSave} loading={saving} />
        {editing ? <CustomButton title="Aracı sil" variant="danger" onPress={handleDelete} /> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md },
  label: { fontSize: FONT_SIZES.small, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.xs },
});
