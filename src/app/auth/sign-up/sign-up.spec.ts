import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Auth } from '../../services/auth';
import { Toasts } from '../../services/toasts';
import { SPLASH_INFO } from '../../shared/greeting';
import { SignUp } from './sign-up';

const VALID_VALUES = ['Zoe Weber', ' Zoe.Weber@join-demo.test ', 'abc123', 'abc123'];

/**
 * Creates the sign up page with a mocked auth service.
 * @param isCreated - Whether the mocked sign up succeeds.
 * @returns The fixture, the sign up mock, the router and the page element.
 */
function setupPage(isCreated: boolean) {
  const SIGN_UP = vi.fn().mockResolvedValue(isCreated);
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: Auth, useValue: { signUp: SIGN_UP } }],
  });
  const ROUTER = TestBed.inject(Router);
  vi.spyOn(ROUTER, 'navigate').mockResolvedValue(true);
  const PAGE_FIXTURE = TestBed.createComponent(SignUp);
  PAGE_FIXTURE.detectChanges();
  return { fixture: PAGE_FIXTURE, signUp: SIGN_UP, router: ROUTER, page: PAGE_FIXTURE.nativeElement as HTMLElement };
}

/**
 * Types the values into the text fields.
 * @param page - Element of the sign up page.
 * @param values - Values in the order of the fields.
 */
function fillFields(page: HTMLElement, values: string[]): void {
  const TEXT_INPUTS = page.querySelectorAll<HTMLInputElement>('.form-input');
  TEXT_INPUTS.forEach((textInput, index) => {
    textInput.value = values[index];
    textInput.dispatchEvent(new Event('input'));
  });
}

/**
 * Fills the form with valid values, accepts the policy and submits it.
 * @param fixture - Fixture of the sign up page.
 */
async function submitPage(fixture: ReturnType<typeof setupPage>['fixture']): Promise<void> {
  fillFields(fixture.nativeElement, VALID_VALUES);
  fixture.nativeElement.querySelector('.privacy-checkbox').click();
  fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
  await fixture.whenStable();
  fixture.detectChanges();
}

describe('SignUp', () => {
  it('enables the button only when all fields are valid and the policy is accepted', () => {
    const { fixture, page } = setupPage(true);
    const SUBMIT_BUTTON = page.querySelector<HTMLButtonElement>('.primary-button')!;
    fillFields(page, VALID_VALUES);
    fixture.detectChanges();
    expect(SUBMIT_BUTTON.disabled).toBe(true);
    page.querySelector<HTMLInputElement>('.privacy-checkbox')!.click();
    fixture.detectChanges();
    expect(SUBMIT_BUTTON.disabled).toBe(false);
  });

  it('links the privacy policy', () => {
    const { page } = setupPage(true);
    expect(page.querySelector('.privacy-link')!.getAttribute('href')).toBe('/privacy-policy');
  });

  it('signs up, opens the summary and shows the toast', async () => {
    const { fixture, signUp, router } = setupPage(true);
    await submitPage(fixture);
    expect(signUp).toHaveBeenCalledWith('Zoe Weber', 'zoe.weber@join-demo.test', 'abc123');
    expect(router.navigate).toHaveBeenCalledWith(['/'], { info: SPLASH_INFO });
    expect(TestBed.inject(Toasts).toastMessage()).toBe('You Signed Up successfully');
  });

  it('shows an error and stays on the page when the sign up fails', async () => {
    const { fixture, router, page } = setupPage(false);
    await submitPage(fixture);
    expect(page.querySelector('.submit-error')!.textContent).toContain('Sign up failed');
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
