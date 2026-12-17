import { Location } from '@angular/common';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { PrivacyPolicy } from './privacy-policy';

/**
 * Renders the privacy policy with a stubbed router and location.
 * @param previousNavigation - The navigation before the page, or null when it was opened directly.
 * @returns The fixture and the stubs.
 */
function renderPrivacyPolicy(previousNavigation: object | null) {
  const ROUTER_STUB = {
    lastSuccessfulNavigation: signal({ previousNavigation }),
    navigateByUrl: vi.fn(),
  };
  const LOCATION_STUB = { back: vi.fn() };
  TestBed.configureTestingModule({
    providers: [
      { provide: Router, useValue: ROUTER_STUB },
      { provide: Location, useValue: LOCATION_STUB },
    ],
  });
  const PAGE_FIXTURE = TestBed.createComponent(PrivacyPolicy);
  PAGE_FIXTURE.detectChanges();
  return { fixture: PAGE_FIXTURE, router: ROUTER_STUB, location: LOCATION_STUB };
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
    const { fixture } = renderPrivacyPolicy(null);
    const ELEMENT: HTMLElement = fixture.nativeElement;
    expect(ELEMENT.querySelector('h1')?.textContent).toBe('Privacy Policy');
    expect(ELEMENT.querySelectorAll('.privacy-section').length).toBeGreaterThan(0);
  });

  it('goes back to the last page', () => {
    const { fixture, router, location } = renderPrivacyPolicy({});
    clickBack(fixture.nativeElement);
    expect(location.back).toHaveBeenCalled();
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('goes to the start page without a last page', () => {
    const { fixture, router, location } = renderPrivacyPolicy(null);
    clickBack(fixture.nativeElement);
    expect(router.navigateByUrl).toHaveBeenCalledWith('/');
    expect(location.back).not.toHaveBeenCalled();
  });
});
