import { parseTurkeyPrices, priceForFuel } from '../src/services/fuelPriceApi';

const sample = {
  success: true,
  data: {
    TR: {
      currency: 'TRY',
      fetched_at: '2026-12-20T19:49:46+03:00',
      prices: { gasoline: 74.89, diesel: 85.9, lpg: 46.57 },
    },
  },
};

test('Türkiye fiyatları ayrıştırılır', () => {
  const prices = parseTurkeyPrices(sample);
  expect(prices.lpg).toBe(46.57);
  expect(prices.currency).toBe('TRY');
  expect(priceForFuel(prices, 'LPG')).toBe(46.57);
  expect(priceForFuel(prices, 'Dizel')).toBe(85.9);
  expect(priceForFuel(prices, 'Benzin')).toBe(74.89);
});

test('Türkiye yoksa hata verir', () => {
  expect(() => parseTurkeyPrices({ success: true, data: {} })).toThrow();
});
