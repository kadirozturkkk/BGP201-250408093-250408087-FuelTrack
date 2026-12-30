# FuelTrack — Expo Go demo dalı (`expo-demo`)

Bu dal sadece uygulamayı **iPhone ve Android'de Expo Go ile QR okutarak** açmak içindir.
Asıl proje `main` dalındaki **Bare React Native** sürümüdür; kod (ekranlar, Firebase, hesaplar, testler) aynıdır.

`main`'den farkları:

| main (Bare) | expo-demo (Expo SDK 58) |
|---|---|
| `react-native-config` ile `.env` | Expo'nun kendi `.env` desteği (`EXPO_PUBLIC_...`) |
| `@react-native-community/geolocation` | `expo-location` |
| `android/`, `ios/` klasörleri | yok (Expo Go çalıştırır) |

## Çalıştırma (sunum bilgisayarında)

1. Telefona **Expo Go** uygulamasını kur (App Store / Google Play).
2. Bilgisayarda:

```bash
git clone -b expo-demo https://github.com/kadirozturkkk/BGP201-250408093-250408087-FuelTrack FuelTrack-expo
cd FuelTrack-expo
npm install
cp .env.example .env      # Firebase değerlerini yaz (EXPO_PUBLIC_ ile başlayanlar)
npx expo start
```

3. Ekrana çıkan **QR kodu** iPhone'da Kamera ile, Android'de Expo Go içinden okut.

Telefon ve bilgisayar aynı Wi-Fi'da değilse (okul ağı engelliyorsa): `npx expo start --tunnel`.
Uygulama açık kaldığı sürece bilgisayarda `npx expo start` çalışmalı.

## Kontroller

```bash
npx tsc --noEmit
npm test
```
