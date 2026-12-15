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

function checkPassword(password: string): ValidationError | null {
  if (!password) return createError('requiredField');
  return password.length < PASSWORD_MIN_LENGTH ? createError('passwordTooShort') : null;
}

function checkConfirmation(confirmedPassword: string, password: string): ValidationError | null {
  if (!confirmedPassword) return createError('requiredField');
  return confirmedPassword === password ? null : createError('passwordMismatch');
}

export function signUpSchema(path: SchemaPathTree<SignUpModel>): void {
  validate(path.name, ({ value }) => checkRequired(value(), checkName));
  validate(path.email, ({ value }) => checkRequired(value(), checkEmail));
  validate(path.password, ({ value }) => checkPassword(value()));
  validate(path.confirmedPassword, ({ value, valueOf }) => checkConfirmation(value(), valueOf(path.password)));
  validate(path.isPrivacyAccepted, ({ value }) => (value() ? null : createError('privacyRequired')));
}
