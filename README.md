# FuelTrack | Akıllı Yakıt ve Araç Gider Takibi

BGP 201 Mobil Programlama dönem projesi (2 kişilik grup).

| Öğrenci | Numara |
|---|---|
| Abdulkadir Öztürk | 250408093 |
| Kaan Sadık Erol | 250408087 |

## Uygulamanın amacı

Kullanıcı araçlarını kaydeder, her yakıt alımında litre, tutar ve trip (son dolumdan beri gidilen) km bilgisini girer. FuelTrack ortalama tüketimi (L/100 km), kilometre başı maliyeti ve aylık harcamayı otomatik hesaplar, araçları karşılaştırır ve güncel yakıt fiyatlarını gösterir.

## Özellikler

- E-posta ve şifre ile kayıt, giriş ve çıkış (Firebase Authentication)
- Birden fazla araç: ekleme, düzenleme, silme (Firestore)
- Yakıt alımı ekleme, düzenleme, silme; hatalı girişte uyarı mesajı
- Tüketim hesabı "full'den full'e" yöntemiyle yapılır; aradaki yarım dolumlar da dahil edilir
- Dolum geçmişi: FlatList, tarih araması, full/yarım filtresi
- İstatistik: aylık harcama ve tüketim grafikleri
- Araç karşılaştırma: tüketim, ₺/km ve toplam harcama
- Güncel Türkiye yakıt fiyatları (harici REST API); tutarı güncel fiyatla hesaplama
- **Ek özellik:** dolum konumu kaydetme ve dolum haritası (konum izni + OpenStreetMap)
- Yükleniyor, hata ve boş liste durumları; aşağı çekerek yenileme

## Ekranlar (11)

Giriş · Kayıt · Ana Sayfa · Dolum Geçmişi · Araçlar · İstatistik · Profil/Ayarlar · Dolum Formu · Araç Formu · Araç Karşılaştırma · Dolum Haritası

Navigasyon: React Navigation **Stack + Bottom Tab**.

## Görev dağılımı

**Kaan Sadık Erol**
- Araç ekleme, düzenleme ve silme
- Yakıt tüketimi ve kilometre başı maliyet hesapları (`src/utils/consumption.ts`)
- Firebase Firestore ile araç ve yakıt kayıtlarının yönetimi (`src/services/vehicleService.ts`, `fillService.ts`, `DataContext`)
- Yakıt geçmişinin listelenmesi ve filtrelenmesi
- İstatistik ve araç karşılaştırma ekranları

**Abdulkadir Öztürk**
- Kullanıcı kayıt ve giriş ekranları
- Firebase Authentication (`src/services/authService.ts`, `AuthContext`)
- Yakıt alımı ekleme ve düzenleme formları
- Harici API'den yakıt fiyatı bilgisi (`src/services/fuelPriceApi.ts`)
- Profil, ayarlar ve navigasyon
- Ek özellik: konum ve dolum haritası

## Kullanılan kütüphaneler ve API'ler

- React Native 0.89 (Bare, React Native CLI) + TypeScript
- @react-navigation/native, native-stack, bottom-tabs, react-native-screens, react-native-safe-area-context
- firebase (JS SDK): Authentication + Firestore; @react-native-async-storage/async-storage (oturumu saklamak için)
- react-native-config (.env okuma)
- @react-native-community/geolocation (konum), react-native-webview + Leaflet (harita)
- **Harici API:** [OpenVan.camp Fuel Prices API](https://openvan.camp/tr/developers) — ücretsiz, anahtar gerekmez, CC BY 4.0. Türkiye için benzin, motorin ve LPG litre fiyatı (TL).
- Harita verisi: © OpenStreetMap katkıcıları

## Kurulum ve çalıştırma

Gerekenler: Node.js 22.13+ (24 önerilir), JDK 17, Android Studio (Android SDK). Telefonda USB hata ayıklama açık olmalı.

```bash
git clone https://github.com/<kullanici>/BGP201-250408093-250408087-FuelTrack
cd BGP201-250408093-250408087-FuelTrack
npm install
cp .env.example .env      # Firebase değerlerini .env içine yaz
npx react-native run-android
```

### Firebase kurulumu

1. [Firebase Console](https://console.firebase.google.com)'da proje oluştur, bir **Web uygulaması** ekle ve yapılandırma değerlerini `.env` dosyasına yaz.
2. **Authentication > Sign-in method** bölümünden **E-posta/Şifre**'yi aç.
3. **Firestore Database** oluştur ve **Rules** sekmesine `firestore.rules` dosyasının içeriğini yapıştır. Her kullanıcı sadece kendi verisini görebilir.

Firestore yapısı:

```
users/{uid}/vehicles/{vehicleId}   brand, model, year, fuelType, plate
users/{uid}/fills/{fillId}         vehicleId, date, tripKm, liters, totalPrice, isFull, createdAt, latitude?, longitude?
```

### Kontroller

```bash
npx tsc --noEmit   # TypeScript hatası olmamalı
npm test           # tüketim, doğrulama, API ayrıştırma, biçimlendirme ve harita testleri (26 test)
```

### Telefona APK olarak kurma

**Yol 1 — GitHub Actions (Android Studio gerekmez):**

1. Repo > Settings > Secrets and variables > Actions > **New repository secret** ile `.env.example` içindeki 6 değeri aynı adlarla ekle.
2. `main` dalına her push'ta `.github/workflows/android-apk.yml` APK'yı derler (Actions sekmesinden **Run workflow** ile elle de başlatılabilir).
3. Actions > son çalışma > **Artifacts > FuelTrack-apk** indir, zip'ten çıkan `app-release.apk` dosyasını telefona at ve kur ("bilinmeyen kaynaklar" izni istenebilir).

**Yol 2 — Kendi bilgisayarında:**

```bash
cd android && ./gradlew assembleRelease
# çıktı: android/app/build/outputs/apk/release/app-release.apk
```

APK, JavaScript kodunu içinde taşır; açılması için bilgisayar veya kablo gerekmez. Giriş, Firestore, yakıt fiyatları ve harita için internet bağlantısı gerekir.

## Sunum (15. hafta) kontrol listesi

- [ ] APK sunum telefonunda kurulu ve açılıyor
- [ ] Demo hesabıyla giriş yapılmış; en az 2 araç ve her birinde birkaç dolum (2+ full) var
- [ ] En az bir dolumda konum kayıtlı (harita boş görünmesin)
- [ ] Telefonda internet var; yakıt fiyatları yükleniyor
- [ ] Gösterilecek akış: giriş → ana sayfa → yakıt aldım → geçmiş/filtre → istatistik → karşılaştırma → harita → profil/çıkış

## Ekran görüntüleri

`docs/` klasörüne eklenecek (en az 5 ekran).

## Demo videosu

`docs/demo.mp4` (2–3 dakika) veya bağlantı buraya eklenecek.

## Yapay zekâ kullanım beyanı

Bu projede Claude (Anthropic) yardımcı araç olarak kullanılmıştır: proje yapısının planlanması, kod iskeletlerinin ve testlerin yazılması, hata ayıklama. Kodun tamamı ekip üyeleri tarafından incelenmiş, çalıştırılmış ve anlaşılmıştır.
