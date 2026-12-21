import { TestBed } from '@angular/core/testing';
import { PageHistory } from '../services/page-history';
import { PrivacyPolicy } from './privacy-policy';

/**
 * Renders the privacy policy with a stubbed page history.
 * @returns The fixture and the stubs.
 */
function renderPrivacyPolicy() {
  const HISTORY_STUB = { openLastPage: vi.fn() };
  TestBed.configureTestingModule({ providers: [{ provide: PageHistory, useValue: HISTORY_STUB }] });
  const PAGE_FIXTURE = TestBed.createComponent(PrivacyPolicy);
  PAGE_FIXTURE.detectChanges();
  return { fixture: PAGE_FIXTURE, history: HISTORY_STUB };
}

/**
 * Clicks the back button of the privacy policy.
 * @param element - Root element of the page.
 */
function clickBack(element: HTMLElement): void {
  element.querySelector<HTMLButtonElement>('.back-button')?.click();
}

describe('PrivacyPolicy', () => {
  it('shows the title and its sections', () => {
    const { fixture } = renderPrivacyPolicy();
    const ELEMENT: HTMLElement = fixture.nativeElement;
    expect(ELEMENT.querySelector('h1')?.textContent).toBe('Privacy Policy');
    expect(ELEMENT.querySelectorAll('.legal-section').length).toBeGreaterThan(0);
  });

  it('opens the last visited page with the back button', () => {
    const { fixture, history } = renderPrivacyPolicy();
    clickBack(fixture.nativeElement);
    expect(history.openLastPage).toHaveBeenCalled();
  });
});
