import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Header } from './header';

/**
 * Renders the header with a router for its links.
 * @returns The root element of the header.
 */
function renderHeader(): HTMLElement {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const HEADER_FIXTURE = TestBed.createComponent(Header);
  HEADER_FIXTURE.detectChanges();
  return HEADER_FIXTURE.nativeElement;
}

describe('Header', () => {
  it('shows the logo and the claim', () => {
    const ELEMENT = renderHeader();
    expect(ELEMENT.querySelector('img')?.alt).toBe('Join');
    expect(ELEMENT.textContent).toContain('Kanban Project Management Tool');
  });

  it('links the help icon to the help page', () => {
    const ELEMENT = renderHeader();
    expect(ELEMENT.querySelector('.help-icon')?.getAttribute('href')).toBe('/help');
  });
});
