import { SchemaPathTree, ValidationError, validate } from '@angular/forms/signals';
import { checkEmail, checkRequired } from './contact-validators';

const LOGIN_FAILED_MESSAGE = 'Check your email and password. Please try again.';

export interface LoginFormModel {
  email: string;
  password: string;
}

/**
 * Registers the validators of the login form.
 * @param path - Field tree of the form.
 */
export function loginSchema(path: SchemaPathTree<LoginFormModel>): void {
  validate(path.email, ({ value }) => checkRequired(value(), checkEmail));
  validate(path.password, ({ value }) => checkRequired(value(), () => null));
}

/**
 * Builds the error for a failed login. It does not say whether the email or the password was wrong.
 * @returns The validation error.
 */
export function createLoginError(): ValidationError {
  return { kind: 'loginFailed', message: LOGIN_FAILED_MESSAGE };
}
