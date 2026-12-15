import { SchemaPathTree, validate } from '@angular/forms/signals';
import { checkEmail, checkRequired } from './contact-validators';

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
