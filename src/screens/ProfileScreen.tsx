import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import FormInput from '../components/FormInput';
import CustomButton from '../components/CustomButton';
import { validateName } from '../utils/validation';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../constants/theme';

export default function ProfileScreen() {
  const { user, logout, changeName } = useAuth();
  const { vehicles, fills } = useData();
  const [name, setName] = useState(user?.displayName ?? '');
  const [nameError, setNameError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  const handleSaveName = async () => {
    const error = validateName(name);
    setNameError(error ?? undefined);
    if (error) {
      return;
    }
    setSaving(true);
    try {
      await changeName(name);
      Alert.alert('Kaydedildi', 'Adın güncellendi.');
    } catch {
      Alert.alert('Hata', 'Ad güncellenemedi.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Çıkış yap', 'Hesabından çıkmak istiyor musun?', [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Çıkış yap', style: 'destructive', onPress: () => logout() },
    ]);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.name}>{user?.displayName || 'İsimsiz kullanıcı'}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <Text style={styles.meta}>
          {vehicles.length} araç · {fills.length} dolum kaydı
        </Text>
      </View>

      <Text style={styles.section}>Ayarlar</Text>
      <FormInput label="Görünen ad" value={name} onChangeText={setName} error={nameError} />
      <CustomButton title="Adı kaydet" variant="secondary" onPress={handleSaveName} loading={saving} />

      <Text style={styles.section}>Hakkında</Text>
      <Text style={styles.about}>
        FuelTrack · BGP 201 Mobil Programlama dönem projesi.{'\n'}
        Yakıt fiyatları: OpenVan.camp (CC BY 4.0). Harita: © OpenStreetMap katkıcıları.
      </Text>

      <CustomButton title="Çıkış yap" variant="danger" onPress={handleLogout} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md },
  card: { backgroundColor: COLORS.text, borderRadius: RADIUS.md, padding: SPACING.lg },
  name: { fontSize: FONT_SIZES.heading, fontWeight: '800', color: COLORS.white },
  email: { fontSize: FONT_SIZES.body, color: COLORS.border, marginTop: SPACING.xs },
  meta: { fontSize: FONT_SIZES.small, color: COLORS.primary, marginTop: SPACING.sm, fontWeight: '700' },
  section: {
    fontSize: FONT_SIZES.title,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  about: { fontSize: FONT_SIZES.small, color: COLORS.textMuted, marginBottom: SPACING.lg, lineHeight: 20 },
});
