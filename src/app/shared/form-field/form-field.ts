import { Component, input } from '@angular/core';
import { FieldTree, FormField as FormFieldDirective } from '@angular/forms/signals';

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

  hasError(): boolean {
    const fieldState = this.fieldTree()();
    return fieldState.invalid() && fieldState.touched();
  }

  errorText(): string {
    if (!this.hasError()) return '';
    return this.fieldTree()().errors()[0]?.message ?? '';
  }

  convertToLowerCase(): void {
    if (!this.lowerCaseValue()) return;
    const fieldValue = this.fieldTree()().value;
    fieldValue.set(fieldValue().toLowerCase());
  }
}
