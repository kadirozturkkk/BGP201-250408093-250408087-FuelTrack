// Form doğrulama fonksiyonları. Hata varsa mesaj, yoksa null döner.

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

// "34,5" gibi virgüllü girişleri de sayıya çevirir
export function parseNumber(text: string): number {
  return Number(text.replace(',', '.').trim());
}

export function validateEmail(email: string): string | null {
  if (!email.trim()) {
    return 'E-posta boş bırakılamaz';
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    return 'Geçerli bir e-posta girin';
  }
  return null;
}

export function validatePassword(password: string): string | null {
  if (password.length < 6) {
    return 'Şifre en az 6 karakter olmalı';
  }
  return null;
}

export function validateName(name: string): string | null {
  if (name.trim().length < 2) {
    return 'Ad en az 2 karakter olmalı';
  }
  return null;
}

export interface FillFormValues {
  date: string;
  tripKm: string;
  liters: string;
  totalPrice: string;
}

export type FormErrors<T> = Partial<Record<keyof T, string>>;

// isFirstFill: bu araç için ilk dolumsa trip km zorunlu değil
export function validateFillForm(
  values: FillFormValues,
  isFirstFill: boolean,
): FormErrors<FillFormValues> {
  const errors: FormErrors<FillFormValues> = {};

  if (!DATE_REGEX.test(values.date)) {
    errors.date = 'Tarih YYYY-AA-GG biçiminde olmalı';
  }

  const liters = parseNumber(values.liters);
  if (!values.liters.trim() || isNaN(liters) || liters <= 0) {
    errors.liters = "Litre 0'dan büyük olmalı";
  } else if (liters > 200) {
    errors.liters = 'Litre çok yüksek görünüyor';
  }

  const price = parseNumber(values.totalPrice);
  if (!values.totalPrice.trim() || isNaN(price) || price <= 0) {
    errors.totalPrice = "Tutar 0'dan büyük olmalı";
  }

  const trip = parseNumber(values.tripKm);
  if (!values.tripKm.trim()) {
    if (!isFirstFill) {
      errors.tripKm = 'Trip km girilmeli (son dolumdan beri gidilen km)';
    }
  } else if (isNaN(trip) || trip < 0) {
    errors.tripKm = 'Geçerli bir km girin';
  }

  return errors;
}

export function hasErrors<T>(errors: FormErrors<T>): boolean {
  return Object.keys(errors).length > 0;
}
