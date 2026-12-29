import { useCallback, useEffect, useState } from 'react';
import { FuelPrices } from '../types';
import { fetchFuelPrices } from '../services/fuelPriceApi';

// Yakıt fiyatlarını API'den çeker; yükleniyor ve hata durumlarını yönetir
export function useFuelPrices() {
  const [prices, setPrices] = useState<FuelPrices | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setPrices(await fetchFuelPrices());
    } catch {
      setError('Yakıt fiyatları alınamadı. İnternet bağlantını kontrol et.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { prices, loading, error, reload: load };
}
