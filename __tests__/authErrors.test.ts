import { authErrorMessage } from '../src/utils/authErrors';

describe('Firebase hata mesajları', () => {
  test('bilinen kodlar Türkçe mesaja çevrilir', () => {
    expect(authErrorMessage({ code: 'auth/email-already-in-use' })).toBe('Bu e-posta ile zaten bir hesap var');
    expect(authErrorMessage({ code: 'auth/operation-not-allowed' })).toContain('kapalı');
    expect(authErrorMessage({ code: 'auth/invalid-api-key' })).toContain('anahtar');
  });

  test('FirebaseError sınıfı olmasa da code alanı okunur', () => {
    const error = Object.assign(new Error('x'), { code: 'auth/invalid-credential' });
    expect(authErrorMessage(error)).toBe('E-posta veya şifre hatalı');
  });

  test('bilinmeyen kod mesajda görünür (hata ayıklamak için)', () => {
    expect(authErrorMessage({ code: 'auth/yeni-bir-kod' })).toBe('Beklenmeyen bir hata oluştu (auth/yeni-bir-kod)');
  });

  test('kodsuz hatada mesajın başı görünür', () => {
    expect(authErrorMessage(new Error('fetch failed'))).toBe('Beklenmeyen bir hata oluştu (fetch failed)');
    expect(authErrorMessage(undefined)).toBe('Beklenmeyen bir hata oluştu');
  });
});
