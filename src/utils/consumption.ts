import { Fill, FillStats, MonthlyCost } from '../types';

// Dolumları tarihe göre (aynı gün ise kayıt sırasına göre) eskiden yeniye sıralar
export function sortFills(fills: Fill[]): Fill[] {
  return [...fills].sort((a, b) => {
    if (a.date !== b.date) {
      return a.date < b.date ? -1 : 1;
    }
    return a.createdAt - b.createdAt;
  });
}

export interface Segment {
  endFillId: string; // segmenti kapatan full dolum
  km: number;
  liters: number;
  cost: number;
  consumption: number; // L/100 km
}

// "Full'den full'e" yöntemi:
// İki full dolum arasında gidilen km'ler (trip) ve alınan litreler toplanır.
// Aradaki yarım dolumlar da bu toplama girer.
export function getSegments(fills: Fill[]): Segment[] {
  const sorted = sortFills(fills);
  const segments: Segment[] = [];
  let lastFullIndex = -1;

  sorted.forEach((current, i) => {
    if (!current.isFull) {
      return;
    }
    if (lastFullIndex >= 0) {
      const part = sorted.slice(lastFullIndex + 1, i + 1);
      const km = part.reduce((sum, f) => sum + f.tripKm, 0);
      const liters = part.reduce((sum, f) => sum + f.liters, 0);
      const cost = part.reduce((sum, f) => sum + f.totalPrice, 0);
      if (km > 0) {
        segments.push({
          endFillId: current.id,
          km,
          liters,
          cost,
          consumption: (liters / km) * 100,
        });
      }
    }
    lastFullIndex = i;
  });

  return segments;
}

export function calculateStats(fills: Fill[]): FillStats {
  const segments = getSegments(fills);
  const segKm = segments.reduce((sum, s) => sum + s.km, 0);
  const segLiters = segments.reduce((sum, s) => sum + s.liters, 0);
  const segCost = segments.reduce((sum, s) => sum + s.cost, 0);

  return {
    avgConsumption: segKm > 0 ? (segLiters / segKm) * 100 : null,
    costPerKm: segKm > 0 ? segCost / segKm : null,
    totalCost: fills.reduce((sum, f) => sum + f.totalPrice, 0),
    totalLiters: fills.reduce((sum, f) => sum + f.liters, 0),
    totalKm: fills.reduce((sum, f) => sum + f.tripKm, 0),
    fillCount: fills.length,
  };
}

// Aylara göre toplam harcama, en yeni ay önce
export function getMonthlyCosts(fills: Fill[]): MonthlyCost[] {
  const totals: Record<string, number> = {};
  fills.forEach(f => {
    const month = f.date.slice(0, 7);
    totals[month] = (totals[month] ?? 0) + f.totalPrice;
  });
  return Object.keys(totals)
    .sort((a, b) => (a < b ? 1 : -1))
    .map(month => ({ month, total: totals[month] }));
}
