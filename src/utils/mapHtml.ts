// Harita, WebView içinde Leaflet + OpenStreetMap ile çizilir.
// Google Maps anahtarı gerekmez.

export interface MapMarker {
  latitude: number;
  longitude: number;
  title: string;
}

// HTML içine güvenli metin koymak için özel karakterleri kaçırır
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildMapHtml(markers: MapMarker[]): string {
  const safeMarkers = markers.map(m => ({
    lat: m.latitude,
    lng: m.longitude,
    title: escapeHtml(m.title),
  }));
  // JSON içindeki "<" karakteri script etiketini bozmasın
  const data = JSON.stringify(safeMarkers).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>html,body,#map{height:100%;margin:0}</style>
</head>
<body>
<div id="map"></div>
<script>
  var markers = ${data};
  var map = L.map('map');
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap katkıcıları'
  }).addTo(map);
  var bounds = [];
  markers.forEach(function (m) {
    L.marker([m.lat, m.lng]).addTo(map).bindPopup(m.title);
    bounds.push([m.lat, m.lng]);
  });
  if (bounds.length) { map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 }); }
  else { map.setView([39.93, 32.86], 6); }
</script>
</body>
</html>`;
}
