import {
  validateEmail,
  validatePassword,
  validateFillForm,
  validateVehicleForm,
} from '../src/utils/validation';

describe('giriş doğrulama', () => {
  test('e-posta', () => {
    expect(validateEmail('')).toBeTruthy();
    expect(validateEmail('abc')).toBeTruthy();
    expect(validateEmail('kadir@ostim.edu.tr')).toBeNull();
  });

  test('şifre en az 6 karakter', () => {
    expect(validatePassword('123')).toBeTruthy();
    expect(validatePassword('123456')).toBeNull();
  });
});

describe('dolum formu', () => {
  const ok = { date: '2026-12-10', tripKm: '420', liters: '34,5', totalPrice: '520' };

  test('geçerli form hatasız', () => {
    expect(validateFillForm(ok, false)).toEqual({});
  });

  test('virgüllü sayı kabul edilir', () => {
    expect(validateFillForm({ ...ok, liters: '34,5' }, false).liters).toBeUndefined();
  });

  test('litre ve tutar boş ya da sıfır olamaz', () => {
    const errors = validateFillForm({ ...ok, liters: '0', totalPrice: '' }, false);
    expect(errors.liters).toBeTruthy();
    expect(errors.totalPrice).toBeTruthy();
  });

  test('ilk dolumda trip km gerekmez, sonrakilerde gerekir', () => {
    expect(validateFillForm({ ...ok, tripKm: '' }, true).tripKm).toBeUndefined();
    expect(validateFillForm({ ...ok, tripKm: '' }, false).tripKm).toBeTruthy();
  });

  test('tarih biçimi kontrol edilir', () => {
    expect(validateFillForm({ ...ok, date: '10.12.2026' }, false).date).toBeTruthy();
  });
});

describe('araç formu', () => {
  const ok = { brand: 'Mercedes', model: 'CLK 200', year: '2004', plate: '06 ABC 123' };

  test('geçerli form hatasız', () => {
    expect(validateVehicleForm(ok)).toEqual({});
  });

  test('marka ve model zorunlu', () => {
    const errors = validateVehicleForm({ ...ok, brand: ' ', model: '' });
    expect(errors.brand).toBeTruthy();
    expect(errors.model).toBeTruthy();
  });

  test('yıl mantıklı aralıkta olmalı', () => {
    expect(validateVehicleForm({ ...ok, year: '1800' }).year).toBeTruthy();
    expect(validateVehicleForm({ ...ok, year: 'abc' }).year).toBeTruthy();
  });

  test('plaka biçimi', () => {
    expect(validateVehicleForm({ ...ok, plate: 'XYZ' }).plate).toBeTruthy();
    expect(validateVehicleForm({ ...ok, plate: '34abc1234' }).plate).toBeUndefined();
  });
});
