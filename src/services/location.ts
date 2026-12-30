import * as Location from 'expo-location';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

// Konum izni ister (Android ve iOS). İzin verilmezse false döner.
export async function requestLocationPermission(): Promise<boolean> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === 'granted';
}

// Anlık konumu bir kez alır
export async function getCurrentLocation(): Promise<Coordinates> {
  try {
    const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    return { latitude: position.coords.latitude, longitude: position.coords.longitude };
  } catch {
    throw new Error('Konum alınamadı. Konum servisinin açık olduğundan emin ol.');
  }
}
