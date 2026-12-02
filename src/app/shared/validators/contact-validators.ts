import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

const NAME_PATTERN = /^[A-Za-zÄÖÜäöüß'-]+(\s+[A-Za-zÄÖÜäöüß'-]+)+$/;
const EMAIL_PATTERN = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
const PHONE_PATTERN = /^\+?\d+$/;

export const ERROR_MESSAGES: Record<string, string> = {
  requiredField: 'This field is required',
  nameDigits: 'Name must not contain numbers',
  nameIncomplete: 'Please enter first and last name',
  emailUppercase: 'Email must not contain uppercase letters',
  invalidEmail: 'Please enter a valid email',
  invalidPhone: 'Only digits, optionally starting with +',
};

function readTrimmed(control: AbstractControl): string {
  return String(control.value ?? '').trim();
}

export function requiredField(control: AbstractControl): ValidationErrors | null {
  return readTrimmed(control) ? null : { requiredField: true };
}

export function validateName(control: AbstractControl): ValidationErrors | null {
  const value = readTrimmed(control);
  if (!value) return null;
  if (/\d/.test(value)) return { nameDigits: true };
  return NAME_PATTERN.test(value) ? null : { nameIncomplete: true };
}

export function validateEmail(control: AbstractControl): ValidationErrors | null {
  const value = readTrimmed(control);
  if (!value) return null;
  if (value !== value.toLowerCase()) return { emailUppercase: true };
  return EMAIL_PATTERN.test(value) ? null : { invalidEmail: true };
}

function createPatternValidator(pattern: RegExp, errorKey: string): ValidatorFn {
  return (control) => {
    const value = readTrimmed(control);
    if (!value) return null;
    return pattern.test(value) ? null : { [errorKey]: true };
  };
}

export const EMAIL_VALIDATOR = validateEmail;
export const PHONE_VALIDATOR = createPatternValidator(PHONE_PATTERN, 'invalidPhone');
