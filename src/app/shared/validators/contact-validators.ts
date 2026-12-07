import { SchemaPathTree, ValidationError, validate } from '@angular/forms/signals';

export interface ContactFormModel {
  name: string;
  email: string;
  phone: string;
}

const NAME_PATTERN = /^\p{L}[\p{L}'-]*(\s+\p{L}[\p{L}'-]*)+$/u;
const EMAIL_PATTERN = /^[a-z0-9._%+-]+@(?:[a-z0-9-]+\.)+[a-z]{2,}$/;
const PHONE_PATTERN = /^\+?\d+$/;
const PHONE_MIN_DIGITS = 3;

export const ERROR_MESSAGES: Record<string, string> = {
  requiredField: 'This field is required',
  nameDigits: 'Name must not contain numbers',
  nameIncomplete: 'Please enter first and last name',
  invalidEmail: 'Please enter a valid email',
  emailTaken: 'This email already exists',
  invalidPhone: 'Only digits, optionally starting with +',
  phoneTooShort: 'Please enter at least 3 digits',
  saveFailed: 'Contact could not be saved',
};

export function createError(errorKind: string): ValidationError {
  return { kind: errorKind, message: ERROR_MESSAGES[errorKind] };
}

function checkRequired(value: string, checkValue: (trimmedValue: string) => ValidationError | null): ValidationError | null {
  const TRIMMED_VALUE = value.trim();
  if (!TRIMMED_VALUE) return createError('requiredField');
  return checkValue(TRIMMED_VALUE);
}

function checkName(trimmedValue: string): ValidationError | null {
  if (/\d/.test(trimmedValue)) return createError('nameDigits');
  return NAME_PATTERN.test(trimmedValue) ? null : createError('nameIncomplete');
}

function checkEmail(trimmedValue: string): ValidationError | null {
  return EMAIL_PATTERN.test(trimmedValue.toLowerCase()) ? null : createError('invalidEmail');
}

function checkPhone(trimmedValue: string): ValidationError | null {
  if (!PHONE_PATTERN.test(trimmedValue)) return createError('invalidPhone');
  const DIGIT_COUNT = trimmedValue.replace('+', '').length;
  return DIGIT_COUNT < PHONE_MIN_DIGITS ? createError('phoneTooShort') : null;
}

export function contactSchema(path: SchemaPathTree<ContactFormModel>): void {
  validate(path.name, ({ value }) => checkRequired(value(), checkName));
  validate(path.email, ({ value }) => checkRequired(value(), checkEmail));
  validate(path.phone, ({ value }) => checkRequired(value(), checkPhone));
}
