import { Component, DestroyRef, inject, signal } from '@angular/core';
import { TreeValidationResult, form, submit } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { LegalLinks } from '../../layout/legal-links/legal-links';
import { Auth } from '../../services/auth';
import { Drafts } from '../../services/drafts';
import { FormField } from '../../shared/form-field/form-field';
import { SPLASH_INFO } from '../../shared/greeting';
import { LoginFormModel, createLoginError, loginSchema } from '../../shared/validators/auth-validators';

@Component({
  imports: [FormField, LegalLinks, RouterLink],
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private readonly authService = inject(Auth);
  private readonly router = inject(Router);
  readonly loginModel = signal<LoginFormModel>({ email: '', password: '' });
  readonly loginForm = form(this.loginModel, loginSchema);
  protected readonly isStartingGuest = signal(false);

  /** Keeps the input while the privacy policy is open. */
  constructor() {
    inject(Drafts).connectDraft('login', this.loginModel, inject(DestroyRef));
  }

  /**
   * Validates the form, logs the user in and opens the summary.
   * @param submitEvent - Submit event of the form.
   */
  async logIn(submitEvent: Event): Promise<void> {
    submitEvent.preventDefault();
    const IS_LOGGED_IN = await submit(this.loginForm, () => this.checkLogin());
    if (IS_LOGGED_IN) await this.router.navigate(['/'], { info: SPLASH_INFO });
  }

  /** Logs in as guest and opens the summary. */
  async logInAsGuest(): Promise<void> {
    this.isStartingGuest.set(true);
    await this.authService.signInAsGuest();
    await this.router.navigate(['/'], { info: SPLASH_INFO });
  }

  /**
   * Sends the trimmed email and the password to the login.
   * @returns Null on success, otherwise the error for a failed login.
   */
  private async checkLogin(): Promise<TreeValidationResult> {
    const { email: EMAIL_VALUE, password: PASSWORD_VALUE } = this.loginModel();
    const IS_ACCEPTED = await this.authService.signIn(EMAIL_VALUE.trim().toLowerCase(), PASSWORD_VALUE);
    return IS_ACCEPTED ? null : createLoginError();
  }
}
