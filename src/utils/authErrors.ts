// Firebase Auth hata kodlarını Türkçe mesaja çevirir.
// FirebaseError sınıfına bakmak yerine "code" alanını okur: farklı paket
// kopyalarında instanceof yanılabilir. Bilinmeyen kod mesajda gösterilir.

const MESSAGES: Record<string, string> = {
  'auth/email-already-in-use': 'Bu e-posta ile zaten bir hesap var',
  'auth/invalid-email': 'E-posta adresi geçersiz',
  'auth/weak-password': 'Şifre çok zayıf',
  'auth/invalid-credential': 'E-posta veya şifre hatalı',
  'auth/wrong-password': 'E-posta veya şifre hatalı',
  'auth/user-not-found': 'E-posta veya şifre hatalı',
  'auth/network-request-failed': 'İnternet bağlantısı yok',
  'auth/too-many-requests': 'Çok fazla deneme yapıldı, biraz sonra tekrar deneyin',
  'auth/operation-not-allowed': 'E-posta/şifre girişi Firebase’de kapalı',
  'auth/invalid-api-key': 'Firebase anahtarı hatalı veya eksik (.env)',
  'auth/configuration-not-found': 'Firebase Authentication yapılandırması bulunamadı',
};

export function authErrorMessage(error: unknown): string {
  const code = (error as { code?: unknown } | undefined)?.code;
  if (typeof code === 'string') {
    return MESSAGES[code] ?? `Beklenmeyen bir hata oluştu (${code})`;
  }
  const message = (error as { message?: unknown } | undefined)?.message;
  if (typeof message === 'string' && message) {
    return `Beklenmeyen bir hata oluştu (${message.slice(0, 80)})`;
  }
  return 'Beklenmeyen bir hata oluştu';
}
