import { TestBed } from '@angular/core/testing';
import { PageHistory } from '../services/page-history';
import { LegalNotice } from './legal-notice';

/**
 * Renders the legal notice with a stubbed page history.
 * @returns The fixture and the stubs.
 */
function renderLegalNotice() {
  const HISTORY_STUB = { openLastPage: vi.fn() };
  TestBed.configureTestingModule({ providers: [{ provide: PageHistory, useValue: HISTORY_STUB }] });
  const PAGE_FIXTURE = TestBed.createComponent(LegalNotice);
  PAGE_FIXTURE.detectChanges();
  return { fixture: PAGE_FIXTURE, history: HISTORY_STUB };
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
    const { fixture } = renderLegalNotice();
    const ELEMENT: HTMLElement = fixture.nativeElement;
    expect(ELEMENT.querySelector('h1')?.textContent).toBe('Legal Notice');
    expect(ELEMENT.querySelector('h2')?.textContent).toBe('Imprint');
  });

  it('opens the last visited page with the back button', () => {
    const { fixture, history } = renderLegalNotice();
    clickBack(fixture.nativeElement);
    expect(history.openLastPage).toHaveBeenCalled();
  });
});
