import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LegalLinks } from './legal-links';

describe('LegalLinks', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  it('shows the privacy policy and the legal notice', () => {
    const LINKS_FIXTURE = TestBed.createComponent(LegalLinks);
    LINKS_FIXTURE.detectChanges();
    const TEXT = LINKS_FIXTURE.nativeElement.textContent;
    expect(TEXT).toContain('Privacy Policy');
    expect(TEXT).toContain('Legal notice');
  });

  it('links to the privacy policy and the legal notice', () => {
    const LINKS_FIXTURE = TestBed.createComponent(LegalLinks);
    LINKS_FIXTURE.detectChanges();
    const LINKS: HTMLAnchorElement[] = Array.from(LINKS_FIXTURE.nativeElement.querySelectorAll('a'));
    expect(LINKS.map((link) => link.getAttribute('href'))).toEqual(['/privacy-policy', '/legal-notice']);
  });

  it('uses the light variant on request', () => {
    const LINKS_FIXTURE = TestBed.createComponent(LegalLinks);
    LINKS_FIXTURE.componentRef.setInput('isLight', true);
    LINKS_FIXTURE.detectChanges();
    expect(LINKS_FIXTURE.nativeElement.querySelector('.legal-links').classList).toContain('is-light');
  });
});
