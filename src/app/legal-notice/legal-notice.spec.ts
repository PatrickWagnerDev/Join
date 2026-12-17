import { Location } from '@angular/common';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { LegalNotice } from './legal-notice';

/**
 * Renders the legal notice with a stubbed router and location.
 * @param previousNavigation - The navigation before the page, or null when it was opened directly.
 * @returns The fixture and the stubs.
 */
function renderLegalNotice(previousNavigation: object | null) {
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
  const PAGE_FIXTURE = TestBed.createComponent(LegalNotice);
  PAGE_FIXTURE.detectChanges();
  return { fixture: PAGE_FIXTURE, router: ROUTER_STUB, location: LOCATION_STUB };
}

/**
 * Clicks the back button of the legal notice.
 * @param element - Root element of the page.
 */
function clickBack(element: HTMLElement): void {
  element.querySelector<HTMLButtonElement>('.back-button')?.click();
}

describe('LegalNotice', () => {
  it('shows the title and the imprint', () => {
    const { fixture } = renderLegalNotice(null);
    const ELEMENT: HTMLElement = fixture.nativeElement;
    expect(ELEMENT.querySelector('h1')?.textContent).toBe('Legal Notice');
    expect(ELEMENT.querySelector('h2')?.textContent).toBe('Imprint');
  });

  it('goes back to the last page', () => {
    const { fixture, router, location } = renderLegalNotice({});
    clickBack(fixture.nativeElement);
    expect(location.back).toHaveBeenCalled();
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('goes to the start page without a last page', () => {
    const { fixture, router, location } = renderLegalNotice(null);
    clickBack(fixture.nativeElement);
    expect(router.navigateByUrl).toHaveBeenCalledWith('/');
    expect(location.back).not.toHaveBeenCalled();
  });
});
