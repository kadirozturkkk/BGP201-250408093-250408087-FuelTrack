import { Fill } from '../src/types';
import {
  calculateStats,
  getSegments,
  getMonthlyCosts,
  sortFills,
} from '../src/utils/consumption';

// Test için kısa dolum oluşturucu
const fill = (
  id: string,
  date: string,
  tripKm: number,
  liters: number,
  totalPrice: number,
  isFull: boolean,
  vehicleId = 'v1',
): Fill => ({
  id,
  vehicleId,
  date,
  createdAt: Number(id.replace(/\D/g, '')) || 0,
  tripKm,
  liters,
  totalPrice,
  isFull,
});

describe('tüketim hesabı', () => {
  test('tek full dolumda ortalama hesaplanmaz', () => {
    const stats = calculateStats([fill('1', '2026-12-01', 0, 40, 600, true)]);
    expect(stats.avgConsumption).toBeNull();
    expect(stats.costPerKm).toBeNull();
  });

  test('iki full dolum arası: 34 L / 400 km = 8.5 L/100 km', () => {
    const fills = [
      fill('1', '2026-12-01', 0, 40, 600, true),
      fill('2', '2026-12-10', 400, 34, 510, true),
    ];
    const stats = calculateStats(fills);
    expect(stats.avgConsumption).toBeCloseTo(8.5);
    expect(stats.costPerKm).toBeCloseTo(510 / 400);
    expect(stats.totalKm).toBe(400);
    expect(stats.totalCost).toBe(1110);
    expect(stats.fillCount).toBe(2);
  });

  test('aradaki yarım dolum segmente eklenir', () => {
    const fills = [
      fill('1', '2026-12-01', 0, 40, 600, true),
      fill('2', '2026-12-05', 200, 10, 150, false),
      fill('3', '2026-12-10', 200, 24, 360, true),
    ];
    expect(getSegments(fills)).toHaveLength(1);
    expect(calculateStats(fills).avgConsumption).toBeCloseTo(8.5);
  });

  test('sonda full olmayan dolum ortalamaya katılmaz', () => {
    const fills = [
      fill('1', '2026-12-01', 0, 40, 600, true),
      fill('2', '2026-12-10', 400, 34, 510, true),
      fill('3', '2026-12-12', 100, 10, 150, false),
    ];
    expect(calculateStats(fills).avgConsumption).toBeCloseTo(8.5);
  });

  test('karışık sırayla gelse de tarihe göre sıralanır', () => {
    const a = fill('1', '2026-12-01', 0, 40, 600, true);
    const b = fill('2', '2026-12-05', 200, 10, 150, false);
    const c = fill('3', '2026-12-10', 200, 24, 360, true);
    expect(sortFills([c, a, b]).map(f => f.id)).toEqual(['1', '2', '3']);
    expect(calculateStats([c, a, b]).avgConsumption).toBeCloseTo(8.5);
  });

  test('boş listede her şey sıfır', () => {
    const stats = calculateStats([]);
    expect(stats.totalCost).toBe(0);
    expect(stats.avgConsumption).toBeNull();
  });
});

describe('aylık harcama', () => {
  test('aya göre toplar, yeni ay önce gelir', () => {
    const fills = [
      fill('1', '2026-11-20', 0, 5, 75, false),
      fill('2', '2026-12-01', 50, 40, 600, true),
      fill('3', '2026-12-10', 400, 34, 510, true),
    ];
    expect(getMonthlyCosts(fills)).toEqual([
      { month: '2026-12', total: 1110 },
      { month: '2026-11', total: 75 },
    ]);
  });
});
