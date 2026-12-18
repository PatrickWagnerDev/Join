import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Auth } from '../../services/auth';
import { MobileNav } from './mobile-nav';

/**
 * Renders the mobile navigation for a logged-in user or a visitor.
 * @param isLoggedIn - Whether the user is logged in.
 * @returns The link targets of the navigation.
 */
function renderNavLinks(isLoggedIn: boolean): (string | null)[] {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: Auth, useValue: { isLoggedIn: signal(isLoggedIn) } }],
  });
  const NAV_FIXTURE = TestBed.createComponent(MobileNav);
  NAV_FIXTURE.detectChanges();
  const PAGE_LINKS: HTMLAnchorElement[] = Array.from(NAV_FIXTURE.nativeElement.querySelectorAll('a'));
  return PAGE_LINKS.map((link) => link.getAttribute('href'));
}

describe('MobileNav', () => {
  it('links to the existing pages', () => {
    expect(renderNavLinks(true)).toEqual(['/summary', '/add-task', '/board', '/contacts']);
  });

  it('shows only the login and the legal pages to visitors', () => {
    expect(renderNavLinks(false)).toEqual(['/login', '/privacy-policy', '/legal-notice']);
  });
});
