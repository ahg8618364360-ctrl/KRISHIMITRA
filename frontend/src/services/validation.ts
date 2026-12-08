import type { ValidationResult } from '../types';

export function normalizeDigits(raw: string): string {
  return raw.replace(/\D/g, '');
}

export function validateFullName(name: string): ValidationResult {
  const trimmed = name.trim();
  if (!trimmed) {
    return { valid: false, errorKey: 'validation.nameRequired' };
  }
  if (trimmed.length < 2) {
    return { valid: false, errorKey: 'validation.nameTooShort' };
  }
  if (trimmed.length > 80) {
    return { valid: false, errorKey: 'validation.nameTooLong' };
  }
  return { valid: true };
}

export function validateIndianMobile(mobile: string): ValidationResult {
  const digits = normalizeDigits(mobile);
  if (!digits) {
    return { valid: false, errorKey: 'validation.mobileRequired' };
  }
  if (!/^[6-9]\d{9}$/.test(digits)) {
    return { valid: false, errorKey: 'validation.mobileInvalid' };
  }
  return { valid: true };
}

export function validateSixDigitPin(pin: string): ValidationResult {
  if (!pin) {
    return { valid: false, errorKey: 'validation.pinRequired' };
  }
  if (!/^\d{6}$/.test(pin)) {
    return { valid: false, errorKey: 'validation.pinInvalid' };
  }
  return { valid: true };
}

export function validatePinConfirmation(pin: string, confirmPin: string): ValidationResult {
  if (!confirmPin) {
    return { valid: false, errorKey: 'validation.confirmPinRequired' };
  }
  if (pin !== confirmPin) {
    return { valid: false, errorKey: 'validation.pinMismatch' };
  }
  return { valid: true };
}
