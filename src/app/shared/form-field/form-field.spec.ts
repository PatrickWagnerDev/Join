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
});
