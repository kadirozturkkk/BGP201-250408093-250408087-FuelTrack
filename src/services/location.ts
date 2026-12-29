import { PermissionsAndroid, Platform } from 'react-native';
import Geolocation from '@react-native-community/geolocation';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

// Android'de konum izni ister. İzin verilmezse false döner.
export async function requestLocationPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') {
    return true; // iOS izni Geolocation kendisi sorar
  }
  const result = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    {
      title: 'Konum izni',
      message: 'Yakıt aldığın yeri haritada göstermek için konumuna erişmek istiyoruz.',
      buttonPositive: 'İzin ver',
      buttonNegative: 'Vazgeç',
    },
  );
  return result === PermissionsAndroid.RESULTS.GRANTED;
}

// Anlık konumu bir kez alır
export function getCurrentLocation(): Promise<Coordinates> {
  return new Promise((resolve, reject) => {
    Geolocation.getCurrentPosition(
      position =>
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }),
      () => reject(new Error('Konum alınamadı. Konum servisinin açık olduğundan emin ol.')),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  });
}
