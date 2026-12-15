import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { form } from '@angular/forms/signals';
import { LoginFormModel, createLoginError, loginSchema } from './auth-validators';

const VALID_MODEL: LoginFormModel = { email: 'anton.mayer@join-demo.test', password: 'testtest' };

/**
 * Validates one field of the login form.
 * @param field - Field to check.
 * @param value - Value of the field.
 * @returns Kinds of the errors.
 */
function getErrorKinds(field: keyof LoginFormModel, value: string): string[] {
  const MODEL_SIGNAL = signal({ ...VALID_MODEL, [field]: value });
  const TEST_FORM = TestBed.runInInjectionContext(() => form(MODEL_SIGNAL, loginSchema));
  return TEST_FORM[field]().errors().map((error) => error.kind);
}

describe('loginSchema', () => {
  it.each(['email', 'password'] as const)('requires the %s field', (field) => {
    expect(getErrorKinds(field, '')).toEqual(['requiredField']);
    expect(getErrorKinds(field, '   ')).toEqual(['requiredField']);
  });

  it('accepts a valid login', () => {
    expect(getErrorKinds('email', VALID_MODEL.email)).toEqual([]);
    expect(getErrorKinds('password', VALID_MODEL.password)).toEqual([]);
  });

  it.each(['test@@test.de', 'test @test.de', 'test@.de', 'test@test..de', 'test@.test.de', 'test'])(
    'rejects the email %s', (email) => {
      expect(getErrorKinds('email', email)).toEqual(['invalidEmail']);
    });

  it('accepts an email with spaces around it', () => {
    expect(getErrorKinds('email', '  anton.mayer@join-demo.test  ')).toEqual([]);
  });

  it('does not check the strength of the password', () => {
    expect(getErrorKinds('password', 'a')).toEqual([]);
  });
});

describe('createLoginError', () => {
  it('gives a neutral message', () => {
    const LOGIN_ERROR = createLoginError();
    expect(LOGIN_ERROR.kind).toBe('loginFailed');
    expect(LOGIN_ERROR.message).not.toMatch(/password (is|was) (wrong|incorrect)|unknown email/i);
  });
});
