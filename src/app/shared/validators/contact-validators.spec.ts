import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { form } from '@angular/forms/signals';
import { ContactFormModel, contactSchema } from './contact-validators';

const VALID_MODEL: ContactFormModel = {
  name: 'Anton Mayer',
  email: 'anton.mayer@join-demo.test',
  phone: '+49170123456',
};

/**
 * Validates one field of the contact form.
 * @param field - Field to check.
 * @param value - Value of the field.
 * @returns Kinds of the errors.
 */
function getErrorKinds(field: keyof ContactFormModel, value: string): string[] {
  const MODEL_SIGNAL = signal({ ...VALID_MODEL, [field]: value });
  const TEST_FORM = TestBed.runInInjectionContext(() => form(MODEL_SIGNAL, contactSchema));
  return TEST_FORM[field]().errors().map((error) => error.kind);
}

describe('contactSchema', () => {
  it.each(['name', 'email', 'phone'] as const)('requires the %s field', (field) => {
    expect(getErrorKinds(field, '')).toEqual(['requiredField']);
    expect(getErrorKinds(field, '   ')).toEqual(['requiredField']);
  });

  it.each(['Élodie Müller', "Anna-Lena O'Neil", 'Anna Maria Müller'])('accepts the name %s', (name) => {
    expect(getErrorKinds('name', name)).toEqual([]);
  });

  it('rejects a name with only one word', () => {
    expect(getErrorKinds('name', 'Anton')).toEqual(['nameIncomplete']);
  });

  it('rejects a name with digits', () => {
    expect(getErrorKinds('name', 'Anton 2')).toEqual(['nameDigits']);
  });

  it.each(['a@b.de', 'a.b+c@sub.domain.com', ' Test@Test.DE '])('accepts the email %s', (email) => {
    expect(getErrorKinds('email', email)).toEqual([]);
  });

  it.each(['test@@test.de', 'test @test.de', 'test@.de', 'test@test..de', 'test@.test.de', 'test.de'])(
    'rejects the email %s',
    (email) => expect(getErrorKinds('email', email)).toEqual(['invalidEmail']),
  );

  it.each(['+49170123456', '0170123456', '123'])('accepts the phone number %s', (phone) => {
    expect(getErrorKinds('phone', phone)).toEqual([]);
  });

  it.each(['1', '12', '+12'])('rejects the too short phone number %s', (phone) => {
    expect(getErrorKinds('phone', phone)).toEqual(['phoneTooShort']);
  });

  it.each(['abc', '+49 170', '++49170', '0170-123'])('rejects the phone number %s', (phone) => {
    expect(getErrorKinds('phone', phone)).toEqual(['invalidPhone']);
  });
});
