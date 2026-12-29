import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { FirebaseError } from 'firebase/app';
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

// Firebase hata kodlarını Türkçe mesaja çevirir
export function getAuthErrorMessage(error: unknown): string {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case 'auth/email-already-in-use':
        return 'Bu e-posta ile zaten bir hesap var';
      case 'auth/invalid-email':
        return 'E-posta adresi geçersiz';
      case 'auth/weak-password':
        return 'Şifre çok zayıf';
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'E-posta veya şifre hatalı';
      case 'auth/network-request-failed':
        return 'İnternet bağlantısı yok';
      case 'auth/too-many-requests':
        return 'Çok fazla deneme yapıldı, biraz sonra tekrar deneyin';
    }
  }
  return 'Beklenmeyen bir hata oluştu';
}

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
