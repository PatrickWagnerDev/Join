import { Location } from '@angular/common';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Help } from './help';

/**
 * Renders the help page with a stubbed router and location.
 * @param previousNavigation - The navigation before Help, or null when Help was opened directly.
 * @returns The fixture and the stubs.
 */
function renderHelp(previousNavigation: object | null) {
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
  const HELP_FIXTURE = TestBed.createComponent(Help);
  HELP_FIXTURE.detectChanges();
  return { fixture: HELP_FIXTURE, router: ROUTER_STUB, location: LOCATION_STUB };
}

/**
 * Clicks the back button of the help page.
 * @param element - Root element of the help page.
 */
function clickBack(element: HTMLElement): void {
  element.querySelector<HTMLButtonElement>('.back-button')?.click();
}

describe('Help', () => {
  it('shows the title and five steps', () => {
    const { fixture } = renderHelp(null);
    const ELEMENT: HTMLElement = fixture.nativeElement;
    expect(ELEMENT.querySelector('h1')?.textContent).toBe('Help');
    expect(ELEMENT.querySelectorAll('.help-step').length).toBe(5);
  });

  it('goes back to the last page', () => {
    const { fixture, router, location } = renderHelp({});
    clickBack(fixture.nativeElement);
    expect(location.back).toHaveBeenCalled();
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('goes to the start page without a last page', () => {
    const { fixture, router, location } = renderHelp(null);
    clickBack(fixture.nativeElement);
    expect(router.navigateByUrl).toHaveBeenCalledWith('/');
    expect(location.back).not.toHaveBeenCalled();
  });
});
