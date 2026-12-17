import { Component, DestroyRef, inject, signal } from '@angular/core';
import { FormField as FormFieldDirective, TreeValidationResult, form, submit } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { LegalLinks } from '../../layout/legal-links/legal-links';
import { Auth } from '../../services/auth';
import { Drafts } from '../../services/drafts';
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

  /** Keeps the input while the privacy policy is open. */
  constructor() {
    inject(Drafts).connectDraft('sign-up', this.signUpModel, inject(DestroyRef));
  }

  /**
   * Validates the form, creates the account and opens the summary.
   * @param submitEvent - Submit event of the form.
   */
  async registerUser(submitEvent: Event): Promise<void> {
    submitEvent.preventDefault();
    const IS_REGISTERED = await submit(this.signUpForm, () => this.createAccount());
    if (!IS_REGISTERED) return;
    await this.router.navigate(['/'], { info: SPLASH_INFO });
    this.toastsService.showToast('You Signed Up successfully');
  }

  /**
   * Sends the trimmed name and email and the password to the sign up.
   * @returns Null on success, otherwise the error for a failed sign up.
   */
  private async createAccount(): Promise<TreeValidationResult> {
    const { name: RAW_NAME, email: RAW_EMAIL, password: PASSWORD_VALUE } = this.signUpModel();
    const IS_CREATED = await this.authService
      .signUp(RAW_NAME.trim(), RAW_EMAIL.trim().toLowerCase(), PASSWORD_VALUE);
    return IS_CREATED ? null : createError('signUpFailed');
  }
}
