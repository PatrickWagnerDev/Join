import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Sidebar } from './sidebar';

describe('Sidebar', () => {
  it('links to the existing pages', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const SIDEBAR_FIXTURE = TestBed.createComponent(Sidebar);
    SIDEBAR_FIXTURE.detectChanges();
    const PAGE_LINKS: HTMLAnchorElement[] = Array.from(SIDEBAR_FIXTURE.nativeElement.querySelectorAll('a'));
    expect(PAGE_LINKS.map((link) => link.getAttribute('href'))).toEqual(['/summary', '/add-task', '/board', '/contacts']);
  });
});
