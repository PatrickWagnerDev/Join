import { Component, input, signal } from '@angular/core';
import { FieldTree, FormField as FormFieldDirective } from '@angular/forms/signals';

let fieldCount = 0;

@Component({
  imports: [FormFieldDirective],
  selector: 'app-form-field',
  styleUrl: './form-field.scss',
  templateUrl: './form-field.html',
})
export class FormField {
  fieldTree = input.required<FieldTree<string>>();
  placeholderText = input('');
  inputType = input('text');
  autoComplete = input('');
  lowerCaseValue = input(false);
  iconSource = input('');
  labelText = input('');
  isRequired = input(false);
  isMultiline = input(false);
  hasActionButton = input(false);
  isPasswordShown = signal(false);
  protected readonly errorId = `field-error-${++fieldCount}`;

  /**
   * Checks whether the error should be shown.
   * @returns True if the touched field is invalid.
   */
  hasError(): boolean {
    const FIELD_STATE = this.fieldTree()();
    return FIELD_STATE.invalid() && FIELD_STATE.touched();
  }

  /**
   * Gets the message of the first error.
   * @returns The message, or an empty text.
   */
  errorText(): string {
    if (!this.hasError()) return '';
    return this.fieldTree()().errors()[0]?.message ?? '';
  }

  /** Turns the value into lower case if the field asks for it. */
  convertToLowerCase(): void {
    if (!this.lowerCaseValue()) return;
    const FIELD_VALUE = this.fieldTree()().value;
    FIELD_VALUE.set(FIELD_VALUE().toLowerCase());
  }

  /**
   * Checks whether the field is a password field.
   * @returns True if the input type is password.
   */
  isPasswordField(): boolean {
    return this.inputType() === 'password';
  }

  /**
   * Checks whether the field has at least one character.
   * @returns True if the value is not empty.
   */
  hasValue(): boolean {
    return this.fieldTree()().value().length > 0;
  }

  /**
   * Gets the type for the input element.
   * @returns The text type while the password is shown, otherwise the given type.
   */
  currentType(): string {
    return this.isPasswordField() && this.isPasswordShown() ? 'text' : this.inputType();
  }

  /** Switches between hidden and visible password. */
  togglePassword(): void {
    this.isPasswordShown.update((isShown) => !isShown);
  }
}
