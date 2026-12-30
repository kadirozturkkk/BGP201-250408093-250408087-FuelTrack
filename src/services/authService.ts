import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { auth } from './firebase';
import { AppUser } from '../types';

// Firebase kullanıcısını uygulamanın kendi tipine çevirir
export function toAppUser(user: User): AppUser {
  return {
    uid: user.uid,
    email: user.email ?? '',
    displayName: user.displayName ?? '',
  };
}

// Hata mesajı çevirisi utils/authErrors.ts içinde (test edilebilsin diye ayrı)
export { authErrorMessage as getAuthErrorMessage } from '../utils/authErrors';

export async function registerUser(name: string, email: string, password: string): Promise<AppUser> {
  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await updateProfile(credential.user, { displayName: name.trim() });
  return toAppUser(credential.user);
}

export async function loginUser(email: string, password: string): Promise<AppUser> {
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  return toAppUser(credential.user);
}

export async function logoutUser(): Promise<void> {
  await signOut(auth);
}

export async function updateDisplayName(name: string): Promise<void> {
  if (auth.currentUser) {
    await updateProfile(auth.currentUser, { displayName: name.trim() });
  }
}

// Oturum değişince (giriş/çıkış) çağrılır; aboneliği bitiren fonksiyonu döner
export function subscribeToAuth(callback: (user: AppUser | null) => void): () => void {
  return onAuthStateChanged(auth, user => callback(user ? toAppUser(user) : null));
}
