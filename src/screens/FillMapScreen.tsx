import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { useData } from '../context/DataContext';
import { useVehicleFills } from '../hooks/useVehicleFills';
import { EmptyView, ErrorView, LoadingView } from '../components/StatusViews';
import { buildMapHtml, MapMarker } from '../utils/mapHtml';
import { formatDate, formatNumber } from '../utils/format';
import { COLORS, FONT_SIZES, SPACING } from '../constants/theme';

// Ek özellik: konumu kaydedilmiş dolumları haritada gösterir
export default function FillMapScreen() {
  const { loading, error, retry } = useData();
  const { vehicle, vehicleFills } = useVehicleFills();
  const [mapError, setMapError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const markers = useMemo<MapMarker[]>(
    () =>
      vehicleFills
        .filter(f => f.latitude !== undefined && f.longitude !== undefined)
        .map(f => ({
          latitude: f.latitude as number,
          longitude: f.longitude as number,
          title: `${formatDate(f.date)} · ${formatNumber(f.liters, 2)} L · ${formatNumber(f.totalPrice, 2)} ₺`,
        })),
    [vehicleFills],
  );
  const html = useMemo(() => buildMapHtml(markers), [markers]);

  if (loading) {
    return <LoadingView message="Araçlar ve dolumlar yükleniyor…" />;
  }
  if (error) {
    return <ErrorView message={error} onRetry={retry} />;
  }
  if (!vehicle) {
    return <EmptyView title="Araç yok" />;
  }
  if (mapError) {
    return (
      <ErrorView
        message="Harita yüklenemedi. İnternet bağlantını kontrol et."
        onRetry={() => {
          setMapError(false);
          setReloadKey(k => k + 1);
        }}
      />
    );
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.info}>
        {markers.length === 0
          ? 'Konumlu dolum yok. Dolum eklerken "Konumu ekle"ye bas.'
          : `${vehicle.brand} ${vehicle.model} · ${markers.length} konumlu dolum`}
      </Text>
      <WebView
        key={reloadKey}
        originWhitelist={['*']}
        source={{ html }}
        style={styles.map}
        startInLoadingState
        renderLoading={() => <LoadingView message="Harita yükleniyor…" />}
        onError={() => setMapError(true)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  info: { padding: SPACING.md, fontSize: FONT_SIZES.small, color: COLORS.textMuted },
  map: { flex: 1 },
});
