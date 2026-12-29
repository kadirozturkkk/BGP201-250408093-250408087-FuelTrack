import { formatDate, formatMonth, formatNumber } from '../src/utils/format';

describe('biçimlendirme', () => {
  test('sayılar Türkçe biçimde, virgüllü', () => {
    expect(formatNumber(8.5)).toBe('8,5');
    expect(formatNumber(1.275, 2)).toBe('1,28');
    expect(formatNumber(12500, 0)).toBe('12.500');
  });

  test('boş değer tire olarak görünür', () => {
    expect(formatNumber(null)).toBe('–');
    expect(formatNumber(NaN)).toBe('–');
  });

  test('tarih ve ay', () => {
    expect(formatDate('2026-12-10')).toBe('10 Ara 2026');
    expect(formatDate('2026-01-05')).toBe('5 Oca 2026');
    expect(formatMonth('2026-08')).toBe('Ağu 2026');
  });
});
