import { Component, input } from '@angular/core';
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
  lowerCaseValue = input(false);
  iconSource = input('');
  labelText = input('');
  isRequired = input(false);
  isMultiline = input(false);
  hasActionButton = input(false);
  protected readonly errorId = `field-error-${++fieldCount}`;

  hasError(): boolean {
    const FIELD_STATE = this.fieldTree()();
    return FIELD_STATE.invalid() && FIELD_STATE.touched();
  }

  errorText(): string {
    if (!this.hasError()) return '';
    return this.fieldTree()().errors()[0]?.message ?? '';
  }

  convertToLowerCase(): void {
    if (!this.lowerCaseValue()) return;
    const FIELD_VALUE = this.fieldTree()().value;
    FIELD_VALUE.set(FIELD_VALUE().toLowerCase());
  }
}
