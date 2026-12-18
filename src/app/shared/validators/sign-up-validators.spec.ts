import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { SignUpModel, signUpSchema } from './sign-up-validators';

const VALID_MODEL: SignUpModel = {
  name: 'Anton Mayer',
  email: 'anton.mayer@join-demo.test',
  password: 'abc123',
  confirmedPassword: 'abc123',
  isPrivacyAccepted: true,
};

/**
 * Validates the valid model with some changed values.
 * @param field - Field to check.
 * @param changedValues - Values that replace the valid ones.
 * @returns Kinds of the errors of the field.
 */
function getErrorKinds(field: keyof SignUpModel, changedValues: Partial<SignUpModel>): string[] {
  const MODEL_SIGNAL = signal<SignUpModel>({ ...VALID_MODEL, ...changedValues });
  const TEST_FORM = TestBed.runInInjectionContext(() => form(MODEL_SIGNAL, signUpSchema));
  return TEST_FORM[field]().errors().map((error) => error.kind);
}

describe('signUpSchema', () => {
  it.each(['name', 'email', 'password', 'confirmedPassword'] as const)('requires the %s field', (field) => {
    expect(getErrorKinds(field, { [field]: '' })).toEqual(['requiredField']);
  });

  it('accepts a password with 6 characters and rejects a shorter one', () => {
    expect(getErrorKinds('password', {})).toEqual([]);
    expect(getErrorKinds('password', { password: 'abc12' })).toEqual(['passwordTooShort']);
  });

  it('rejects different passwords, also if the first one changes later', () => {
    expect(getErrorKinds('confirmedPassword', { confirmedPassword: 'abc124' })).toEqual(['passwordMismatch']);
    expect(getErrorKinds('confirmedPassword', { password: 'abc1234' })).toEqual(['passwordMismatch']);
  });

  it('requires the accepted privacy policy', () => {
    expect(getErrorKinds('isPrivacyAccepted', { isPrivacyAccepted: false })).toEqual(['privacyRequired']);
  });
});
