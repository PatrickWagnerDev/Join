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
  passwordTooShort: 'Password must have at least 6 characters',
  passwordMismatch: 'Passwords do not match',
  privacyRequired: 'Please accept the privacy policy',
  signUpFailed: 'Sign up failed. This email may already be registered.',
};

/**
 * Builds a validation error with its message.
 * @param errorKind - Key of the error message.
 * @returns The validation error.
 */
export function createError(errorKind: string): ValidationError {
  return { kind: errorKind, message: ERROR_MESSAGES[errorKind] };
}

/**
 * Checks that a value is filled in before running a further check.
 * @param value - Value of the field.
 * @param checkValue - Check for the trimmed value.
 * @returns The error, or null if the value is valid.
 */
export function checkRequired(value: string, checkValue: (trimmedValue: string) => ValidationError | null): ValidationError | null {
  const TRIMMED_VALUE = value.trim();
  if (!TRIMMED_VALUE) return createError('requiredField');
  return checkValue(TRIMMED_VALUE);
}

/**
 * Checks for first and last name without digits.
 * @param trimmedValue - Trimmed name.
 * @returns The error, or null if the name is valid.
 */
export function checkName(trimmedValue: string): ValidationError | null {
  if (/\d/.test(trimmedValue)) return createError('nameDigits');
  return NAME_PATTERN.test(trimmedValue) ? null : createError('nameIncomplete');
}

/**
 * Checks the format of an email.
 * @param trimmedValue - Trimmed email.
 * @returns The error, or null if the email is valid.
 */
export function checkEmail(trimmedValue: string): ValidationError | null {
  return EMAIL_PATTERN.test(trimmedValue.toLowerCase()) ? null : createError('invalidEmail');
}

/**
 * Checks for digits with an optional plus and a minimum length.
 * @param trimmedValue - Trimmed phone number.
 * @returns The error, or null if the number is valid.
 */
function checkPhone(trimmedValue: string): ValidationError | null {
  if (!PHONE_PATTERN.test(trimmedValue)) return createError('invalidPhone');
  const DIGIT_COUNT = trimmedValue.replace('+', '').length;
  return DIGIT_COUNT < PHONE_MIN_DIGITS ? createError('phoneTooShort') : null;
}

/**
 * Registers the validators of the contact form.
 * @param path - Field tree of the form.
 */
export function contactSchema(path: SchemaPathTree<ContactFormModel>): void {
  validate(path.name, ({ value }) => checkRequired(value(), checkName));
  validate(path.email, ({ value }) => checkRequired(value(), checkEmail));
  validate(path.phone, ({ value }) => checkRequired(value(), checkPhone));
}
