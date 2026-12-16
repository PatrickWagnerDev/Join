import { SchemaPathTree, ValidationError, validate } from '@angular/forms/signals';
import { checkEmail, checkName, checkRequired, createError } from './contact-validators';

export interface SignUpModel {
  name: string;
  email: string;
  password: string;
  confirmedPassword: string;
  isPrivacyAccepted: boolean;
}

const PASSWORD_MIN_LENGTH = 6;

/**
 * Checks that the password is filled and long enough.
 * @param password - Typed password.
 * @returns The error or null when the password is valid.
 */
function checkPassword(password: string): ValidationError | null {
  if (!password) return createError('requiredField');
  return password.length < PASSWORD_MIN_LENGTH ? createError('passwordTooShort') : null;
}

/**
 * Checks that the confirmation is filled and matches the password.
 * @param confirmedPassword - Typed confirmation.
 * @param password - Typed password.
 * @returns The error or null when both match.
 */
function checkConfirmation(confirmedPassword: string, password: string): ValidationError | null {
  if (!confirmedPassword) return createError('requiredField');
  return confirmedPassword === password ? null : createError('passwordMismatch');
}

/**
 * Connects the fields of the sign up form with their validators.
 * @param path - Schema path of the form.
 */
export function signUpSchema(path: SchemaPathTree<SignUpModel>): void {
  validate(path.name, ({ value }) => checkRequired(value(), checkName));
  validate(path.email, ({ value }) => checkRequired(value(), checkEmail));
  validate(path.password, ({ value }) => checkPassword(value()));
  validate(path.confirmedPassword, ({ value, valueOf }) => checkConfirmation(value(), valueOf(path.password)));
  validate(path.isPrivacyAccepted, ({ value }) => (value() ? null : createError('privacyRequired')));
}
