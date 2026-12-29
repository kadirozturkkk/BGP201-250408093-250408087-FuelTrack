import { initializeApp } from 'firebase/app';
// React Native'e özel oturum saklama fonksiyonu @firebase/auth paketinin RN sürümündedir
import { initializeAuth, getReactNativePersistence } from '@firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Config from 'react-native-config';

// Anahtarlar koda yazılmaz; .env dosyasından react-native-config ile okunur.
const firebaseConfig = {
  apiKey: Config.FIREBASE_API_KEY,
  authDomain: Config.FIREBASE_AUTH_DOMAIN,
  projectId: Config.FIREBASE_PROJECT_ID,
  storageBucket: Config.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: Config.FIREBASE_MESSAGING_SENDER_ID,
  appId: Config.FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);

// Oturum telefonda saklanır; uygulama kapanıp açılınca tekrar giriş istemez.
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export const db = getFirestore(app);
