import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Auth } from '../../services/auth';
import { SPLASH_INFO } from '../../shared/greeting';
import { Login } from './login';

/**
 * Creates the login page with a mocked auth service.
 * @param isAccepted - Whether the mocked login is accepted.
 * @returns The fixture, the sign in and guest mocks and the router.
 */
function setupPage(isAccepted: boolean) {
  const SIGN_IN = vi.fn().mockResolvedValue(isAccepted);
  const SIGN_IN_AS_GUEST = vi.fn().mockResolvedValue(undefined);
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: Auth, useValue: { signIn: SIGN_IN, signInAsGuest: SIGN_IN_AS_GUEST } }],
  });
  const ROUTER = TestBed.inject(Router);
  vi.spyOn(ROUTER, 'navigate').mockResolvedValue(true);
  const PAGE_FIXTURE = TestBed.createComponent(Login);
  PAGE_FIXTURE.detectChanges();
  return { fixture: PAGE_FIXTURE, signIn: SIGN_IN, signInAsGuest: SIGN_IN_AS_GUEST, router: ROUTER };
}

/**
 * Types into a field and submits the form.
 * @param fixture - Fixture of the login page.
 * @param email - Value for the email field.
 * @param password - Value for the password field.
 */
async function submitForm(fixture: ReturnType<typeof setupPage>['fixture'], email: string, password: string) {
  const [EMAIL_INPUT, PASSWORD_INPUT] = fixture.nativeElement.querySelectorAll('input');
  EMAIL_INPUT.value = email;
  EMAIL_INPUT.dispatchEvent(new Event('input'));
  PASSWORD_INPUT.value = password;
  PASSWORD_INPUT.dispatchEvent(new Event('input'));
  fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
  await fixture.whenStable();
  fixture.detectChanges();
}

describe('Login', () => {
  it('shows the form with both buttons and the sign up link', () => {
    const { fixture } = setupPage(true);
    const PAGE_TEXT = fixture.nativeElement.textContent;
    expect(fixture.nativeElement.querySelectorAll('input').length).toBe(2);
    expect(PAGE_TEXT).toContain('Guest Log in');
    expect(fixture.nativeElement.querySelector('a[href="/sign-up"]')).not.toBeNull();
  });

  it('masks the password', () => {
    const { fixture } = setupPage(true);
    expect(fixture.nativeElement.querySelectorAll('input')[1].type).toBe('password');
  });

  it('shows required errors and does not log in with empty fields', async () => {
    const { fixture, signIn } = setupPage(true);
    await submitForm(fixture, '', '');
    expect(fixture.nativeElement.textContent).toContain('This field is required');
    expect(signIn).not.toHaveBeenCalled();
  });

  it('rejects an invalid email', async () => {
    const { fixture, signIn } = setupPage(true);
    await submitForm(fixture, 'test@@test.de', 'testtest');
    expect(fixture.nativeElement.textContent).toContain('Please enter a valid email');
    expect(signIn).not.toHaveBeenCalled();
  });

  it('logs in with the trimmed lower case email and opens the summary', async () => {
    const { fixture, signIn, router } = setupPage(true);
    await submitForm(fixture, '  Patrick.Wagner@join-demo.test ', 'testtest');
    expect(signIn).toHaveBeenCalledWith('patrick.wagner@join-demo.test', 'testtest');
    expect(router.navigate).toHaveBeenCalledWith(['/'], { info: SPLASH_INFO });
  });

  it('shows a neutral error and stays on the page when the login fails', async () => {
    const { fixture, router } = setupPage(false);
    await submitForm(fixture, 'patrick.wagner@join-demo.test', 'wrong');
    expect(fixture.nativeElement.querySelector('.submit-error').textContent).toContain('Check your email and password');
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('logs in as guest without a form and opens the summary', async () => {
    const { fixture, signIn, signInAsGuest, router } = setupPage(true);
    fixture.nativeElement.querySelector('.secondary-button').click();
    await fixture.whenStable();
    expect(signInAsGuest).toHaveBeenCalled();
    expect(signIn).not.toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/'], { info: SPLASH_INFO });
  });

  it('disables both buttons while the guest login runs', async () => {
    const { fixture } = setupPage(true);
    fixture.nativeElement.querySelector('.secondary-button').click();
    fixture.detectChanges();
    const BUTTONS: HTMLButtonElement[] = [...fixture.nativeElement.querySelectorAll('.login-actions button')];
    expect(BUTTONS.every((button) => button.disabled)).toBe(true);
  });
});
