import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Auth } from '../../services/auth';
import { Header } from './header';

/**
 * Renders the header with a router for its links.
 * @param isLoggedIn - Whether the user is logged in.
 * @returns The root element of the header.
 */
function renderHeader(isLoggedIn = true): HTMLElement {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: Auth, useValue: { isLoggedIn: signal(isLoggedIn), currentUser: signal(null) } },
    ],
  });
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

  it('hides the help icon and the user menu from visitors', () => {
    const ELEMENT = renderHeader(false);
    expect(ELEMENT.querySelector('.help-icon')).toBeNull();
    expect(ELEMENT.querySelector('app-user-menu')).toBeNull();
  });
});
