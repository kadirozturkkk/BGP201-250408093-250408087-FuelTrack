import { FuelPrices, FuelType } from '../types';

// Harici REST API: OpenVan.camp (ücretsiz, anahtar gerekmez, CC BY 4.0)
// Türkiye için güncel benzin, motorin ve LPG litre fiyatını TL olarak verir.
export const FUEL_API_URL = 'https://openvan.camp/api/fuel/prices?source=fueltrack';
export const FUEL_API_SOURCE = 'OpenVan.camp (CC BY 4.0)';

// API yanıtının kullandığımız kısmının tipi
interface CountryPrices {
  currency: string;
  fetched_at: string;
  prices: {
    gasoline?: number | null;
    diesel?: number | null;
    lpg?: number | null;
  };
}

interface FuelApiResponse {
  success: boolean;
  data: Record<string, CountryPrices | undefined>;
}

// API yanıtından Türkiye fiyatlarını çıkarır (test edilebilsin diye ayrı)
export function parseTurkeyPrices(response: FuelApiResponse): FuelPrices {
  const tr = response.data.TR;
  if (!response.success || !tr) {
    throw new Error('Türkiye fiyatları bulunamadı');
  }
  return {
    gasoline: tr.prices.gasoline ?? null,
    diesel: tr.prices.diesel ?? null,
    lpg: tr.prices.lpg ?? null,
    currency: tr.currency,
    fetchedAt: tr.fetched_at,
  };
}

export async function fetchFuelPrices(): Promise<FuelPrices> {
  // 15 saniyede cevap gelmezse isteği iptal et
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(FUEL_API_URL, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`Sunucu hatası (${res.status})`);
    }
    const json = (await res.json()) as FuelApiResponse;
    return parseTurkeyPrices(json);
  } finally {
    clearTimeout(timer);
  }
}

// Araç yakıt türüne göre litre fiyatı
export function priceForFuel(prices: FuelPrices, fuelType: FuelType): number | null {
  switch (fuelType) {
    case 'LPG':
      return prices.lpg;
    case 'Benzin':
      return prices.gasoline;
    case 'Dizel':
      return prices.diesel;
  }
}
