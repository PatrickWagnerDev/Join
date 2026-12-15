import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, required } from '@angular/forms/signals';
import { FormField } from './form-field';

@Component({
  imports: [FormField],
  template: `<app-form-field [fieldTree]="nameForm.name" placeholderText="Name" [lowerCaseValue]="true" />`,
})
class Host {
  readonly nameModel = signal({ name: '' });
  readonly nameForm = form(this.nameModel, (path) => required(path.name, { message: 'This field is required' }));
}

/**
 * Creates a form field inside a host with a required name.
 * @returns The fixture and the input element.
 */
function createField() {
  const HOST_FIXTURE = TestBed.createComponent(Host);
  HOST_FIXTURE.detectChanges();
  const INPUT_ELEMENT: HTMLInputElement = HOST_FIXTURE.nativeElement.querySelector('input');
  return { HOST_FIXTURE, INPUT_ELEMENT };
}

@Component({
  imports: [FormField],
  template: `<app-form-field [fieldTree]="passwordForm.password" placeholderText="Password" inputType="password" iconSource="assets/icons/lock.svg" />`,
})
class PasswordHost {
  readonly passwordModel = signal({ password: '' });
  readonly passwordForm = form(this.passwordModel);
}

/**
 * Creates a password field with the given value.
 * @param value - The password to start with.
 * @returns The fixture and the host element.
 */
function createPasswordField(value: string) {
  const HOST_FIXTURE = TestBed.createComponent(PasswordHost);
  HOST_FIXTURE.componentInstance.passwordModel.set({ password: value });
  HOST_FIXTURE.detectChanges();
  return { HOST_FIXTURE, HOST_ELEMENT: HOST_FIXTURE.nativeElement as HTMLElement };
}

describe('FormField', () => {
  it('uses the placeholder as the accessible name', () => {
    const { INPUT_ELEMENT } = createField();
    expect(INPUT_ELEMENT.getAttribute('aria-label')).toBe('Name');
    expect(INPUT_ELEMENT.getAttribute('aria-invalid')).toBe('false');
  });

  it('links the error message to the invalid input', () => {
    const { HOST_FIXTURE, INPUT_ELEMENT } = createField();
    HOST_FIXTURE.componentInstance.nameForm.name().markAsTouched();
    HOST_FIXTURE.detectChanges();
    const ERROR_ID = INPUT_ELEMENT.getAttribute('aria-describedby');
    expect(INPUT_ELEMENT.getAttribute('aria-invalid')).toBe('true');
    expect(HOST_FIXTURE.nativeElement.querySelector(`#${ERROR_ID}`).textContent).toContain('required');
  });

  it('turns the value into lower case on blur', () => {
    const { HOST_FIXTURE, INPUT_ELEMENT } = createField();
    HOST_FIXTURE.componentInstance.nameModel.set({ name: 'ABC' });
    INPUT_ELEMENT.dispatchEvent(new Event('blur'));
    expect(HOST_FIXTURE.componentInstance.nameModel().name).toBe('abc');
  });

  it('shows the lock icon and no toggle button while the password is empty', () => {
    const { HOST_ELEMENT } = createPasswordField('');
    expect(HOST_ELEMENT.querySelector('.input-icon')?.getAttribute('src')).toContain('lock.svg');
    expect(HOST_ELEMENT.querySelector('.password-toggle')).toBeNull();
  });

  it('shows the crossed-out eye and hides the password once typed', () => {
    const { HOST_ELEMENT } = createPasswordField('secret');
    const TOGGLE_IMAGE = HOST_ELEMENT.querySelector('.password-toggle img');
    expect(TOGGLE_IMAGE?.getAttribute('src')).toContain('visibility-off.svg');
    expect(HOST_ELEMENT.querySelector('input')?.type).toBe('password');
  });

  it('reveals and hides the password on click', () => {
    const { HOST_FIXTURE, HOST_ELEMENT } = createPasswordField('secret');
    const TOGGLE_BUTTON = HOST_ELEMENT.querySelector('.password-toggle') as HTMLButtonElement;
    TOGGLE_BUTTON.click();
    HOST_FIXTURE.detectChanges();
    expect(HOST_ELEMENT.querySelector('input')?.type).toBe('text');
    expect(TOGGLE_BUTTON.getAttribute('aria-label')).toBe('Hide password');
    expect(TOGGLE_BUTTON.querySelector('img')?.getAttribute('src')).toContain('visibility.svg');
    TOGGLE_BUTTON.click();
    HOST_FIXTURE.detectChanges();
    expect(HOST_ELEMENT.querySelector('input')?.type).toBe('password');
  });

  it('shows no toggle button on other field types', () => {
    const { HOST_FIXTURE } = createField();
    expect(HOST_FIXTURE.nativeElement.querySelector('.password-toggle')).toBeNull();
  });
});
