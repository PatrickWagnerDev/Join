import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MobileNav } from './mobile-nav';

describe('MobileNav', () => {
  it('links to the existing pages', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const NAV_FIXTURE = TestBed.createComponent(MobileNav);
    NAV_FIXTURE.detectChanges();
    const PAGE_LINKS: HTMLAnchorElement[] = Array.from(NAV_FIXTURE.nativeElement.querySelectorAll('a'));
    expect(PAGE_LINKS.map((link) => link.getAttribute('href'))).toEqual(['/summary', '/add-task', '/board', '/contacts']);
  });
});
