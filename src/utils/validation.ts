// Form doğrulama fonksiyonları. Hata varsa mesaj, yoksa null döner.

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
// Türk plakası: 2 rakam il kodu + 1-3 harf + 2-4 rakam (ör. 06 ABC 123)
const PLATE_REGEX = /^(0[1-9]|[1-7][0-9]|8[01])\s?[A-Z]{1,3}\s?\d{2,4}$/;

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

export interface VehicleFormValues {
  brand: string;
  model: string;
  year: string;
  plate: string;
}

export function validateVehicleForm(
  values: VehicleFormValues,
): FormErrors<VehicleFormValues> {
  const errors: FormErrors<VehicleFormValues> = {};
  const currentYear = new Date().getFullYear();

  if (!values.brand.trim()) {
    errors.brand = 'Marka boş bırakılamaz';
  }
  if (!values.model.trim()) {
    errors.model = 'Model boş bırakılamaz';
  }

  const year = Number(values.year);
  if (!Number.isInteger(year) || year < 1950 || year > currentYear + 1) {
    errors.year = `Yıl 1950 ile ${currentYear + 1} arasında olmalı`;
  }

  if (!PLATE_REGEX.test(values.plate.trim().toUpperCase())) {
    errors.plate = 'Plaka biçimi hatalı (ör. 06 ABC 123)';
  }

  return errors;
}

export function hasErrors<T>(errors: FormErrors<T>): boolean {
  return Object.keys(errors).length > 0;
}
