import { buildMapHtml } from '../src/utils/mapHtml';

describe('dolum haritası HTML', () => {
  test('konumlar haritaya eklenir', () => {
    const html = buildMapHtml([{ latitude: 39.93, longitude: 32.86, title: '10 Ara 2026 · 34 L' }]);
    expect(html).toContain('"lat":39.93');
    expect(html).toContain('"lng":32.86');
    expect(html).toContain('10 Ara 2026');
  });

  test('başlıktaki HTML karakterleri kaçırılır (güvenlik)', () => {
    const html = buildMapHtml([{ latitude: 1, longitude: 2, title: '<script>alert(1)</script>' }]);
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain('&lt;script&gt;');
  });

  test('konum yoksa Türkiye ortasında açılır', () => {
    expect(buildMapHtml([])).toContain('setView([39.93, 32.86], 6)');
  });
});
