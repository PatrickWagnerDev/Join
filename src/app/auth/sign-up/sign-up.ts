import { Component, inject, signal } from '@angular/core';
import { FormField as FormFieldDirective, TreeValidationResult, form, submit } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { LegalLinks } from '../../layout/legal-links/legal-links';
import { Auth } from '../../services/auth';
import { Toasts } from '../../services/toasts';
import { FormField } from '../../shared/form-field/form-field';
import { SPLASH_INFO } from '../../shared/greeting';
import { createError } from '../../shared/validators/contact-validators';
import { SignUpModel, signUpSchema } from '../../shared/validators/sign-up-validators';

@Component({
  imports: [FormField, FormFieldDirective, LegalLinks, RouterLink],
  selector: 'app-sign-up',
  templateUrl: './sign-up.html',
  styleUrl: './sign-up.scss',
})
export class SignUp {
  private readonly authService = inject(Auth);
  private readonly toastsService = inject(Toasts);
  private readonly router = inject(Router);
  readonly signUpModel = signal<SignUpModel>({
    name: '', email: '', password: '', confirmedPassword: '', isPrivacyAccepted: false,
  });
  readonly signUpForm = form(this.signUpModel, signUpSchema);

  async registerUser(submitEvent: Event): Promise<void> {
    submitEvent.preventDefault();
    const IS_REGISTERED = await submit(this.signUpForm, () => this.createAccount());
    if (!IS_REGISTERED) return;
    await this.router.navigate(['/'], { info: SPLASH_INFO });
    this.toastsService.showToast('You Signed Up successfully');
  }

  private async createAccount(): Promise<TreeValidationResult> {
    const { name: RAW_NAME, email: RAW_EMAIL, password: PASSWORD_VALUE } = this.signUpModel();
    const IS_CREATED = await this.authService
      .signUp(RAW_NAME.trim(), RAW_EMAIL.trim().toLowerCase(), PASSWORD_VALUE);
    return IS_CREATED ? null : createError('signUpFailed');
  }
}
