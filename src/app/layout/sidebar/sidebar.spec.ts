import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Auth } from '../../services/auth';
import { Sidebar } from './sidebar';

/**
 * Renders the sidebar for a logged-in user or a visitor.
 * @param isLoggedIn - Whether the user is logged in.
 * @returns The link targets of the sidebar.
 */
function renderSidebarLinks(isLoggedIn: boolean): (string | null)[] {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: Auth, useValue: { isLoggedIn: signal(isLoggedIn) } }],
  });
  const SIDEBAR_FIXTURE = TestBed.createComponent(Sidebar);
  SIDEBAR_FIXTURE.detectChanges();
  const PAGE_LINKS: HTMLAnchorElement[] = Array.from(SIDEBAR_FIXTURE.nativeElement.querySelectorAll('a'));
  return PAGE_LINKS.map((link) => link.getAttribute('href'));
}

describe('Sidebar', () => {
  it('links to the existing pages', () => {
    expect(renderSidebarLinks(true)).toEqual(['/summary', '/add-task', '/board', '/contacts', '/privacy-policy', '/legal-notice']);
  });

  it('shows only the login and the legal pages to visitors', () => {
    expect(renderSidebarLinks(false)).toEqual(['/login', '/privacy-policy', '/legal-notice']);
  });
});
