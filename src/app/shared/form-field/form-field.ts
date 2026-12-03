import { Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ERROR_MESSAGES } from '../validators/contact-validators';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-form-field',
  styleUrl: './form-field.scss',
  templateUrl: './form-field.html',
})
export class FormField {
  fieldControl = input.required<FormControl>();
  placeholderText = input('');
  inputType = input('text');
  lowerCaseValue = input(false);

  convertToLowerCase(): void {
    if (!this.lowerCaseValue()) return;
    const control = this.fieldControl();
    control.setValue(String(control.value ?? '').toLowerCase());
  }

  hasError(): boolean {
    const control = this.fieldControl();
    return control.invalid && control.touched;
  }

  errorText(): string {
    if (!this.hasError()) return '';
    const errorKey = Object.keys(this.fieldControl().errors ?? {})[0];
    return ERROR_MESSAGES[errorKey] ?? '';
  }
}
