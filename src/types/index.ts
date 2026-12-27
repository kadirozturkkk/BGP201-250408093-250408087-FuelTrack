// Uygulamanın veri modelleri

export type FuelType = 'LPG' | 'Benzin' | 'Dizel';

export interface Vehicle {
  id: string;
  brand: string; // Marka, ör. Mercedes
  model: string; // Model, ör. CLK 200
  year: number;
  fuelType: FuelType;
  plate: string;
}

// Bir yakıt alımı (dolum) kaydı
export interface Fill {
  id: string;
  vehicleId: string;
  date: string; // 'YYYY-AA-GG'
  createdAt: number; // aynı gün iki kayıt varsa sıralamak için
  tripKm: number; // son dolumdan beri gidilen km (trip sayacı)
  liters: number;
  totalPrice: number; // ödenen tutar (TL)
  isFull: boolean; // depo full dolduruldu mu
  latitude?: number; // konum (isteğe bağlı)
  longitude?: number;
}

// Form ekranlarından gelen, henüz id'si olmayan veri
export type VehicleInput = Omit<Vehicle, 'id'>;
export type FillInput = Omit<Fill, 'id' | 'createdAt'>;

export interface AppUser {
  uid: string;
  email: string;
  displayName: string;
}

// Hesaplama sonuçları
export interface FillStats {
  avgConsumption: number | null; // L/100 km
  costPerKm: number | null; // TL/km
  totalCost: number;
  totalLiters: number;
  totalKm: number;
  fillCount: number;
}

export interface MonthlyCost {
  month: string; // 'YYYY-AA'
  total: number;
}

// Harici API (OpenVan.camp) — Türkiye yakıt fiyatları
export interface FuelPrices {
  gasoline: number | null;
  diesel: number | null;
  lpg: number | null;
  currency: string;
  fetchedAt: string;
}
