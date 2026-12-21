import { TestBed } from '@angular/core/testing';
import { PageHistory } from '../services/page-history';
import { Help } from './help';

/**
 * Renders the help page with a stubbed page history.
 * @returns The fixture and the stubs.
 */
function renderHelp() {
  const HISTORY_STUB = { openLastPage: vi.fn() };
  TestBed.configureTestingModule({ providers: [{ provide: PageHistory, useValue: HISTORY_STUB }] });
  const HELP_FIXTURE = TestBed.createComponent(Help);
  HELP_FIXTURE.detectChanges();
  return { fixture: HELP_FIXTURE, history: HISTORY_STUB };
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
    const { fixture } = renderHelp();
    const ELEMENT: HTMLElement = fixture.nativeElement;
    expect(ELEMENT.querySelector('h1')?.textContent).toBe('Help');
    expect(ELEMENT.querySelectorAll('.help-step').length).toBe(5);
  });

  it('opens the last visited page with the back button', () => {
    const { fixture, history } = renderHelp();
    clickBack(fixture.nativeElement);
    expect(history.openLastPage).toHaveBeenCalled();
  });
});
