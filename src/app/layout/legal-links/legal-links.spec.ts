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

  it('links to the privacy policy', () => {
    const LINKS_FIXTURE = TestBed.createComponent(LegalLinks);
    LINKS_FIXTURE.detectChanges();
    const LINK = LINKS_FIXTURE.nativeElement.querySelector('a');
    expect(LINK.getAttribute('href')).toBe('/privacy-policy');
  });

  it('uses the light variant on request', () => {
    const LINKS_FIXTURE = TestBed.createComponent(LegalLinks);
    LINKS_FIXTURE.componentRef.setInput('isLight', true);
    LINKS_FIXTURE.detectChanges();
    expect(LINKS_FIXTURE.nativeElement.querySelector('.legal-links').classList).toContain('is-light');
  });
});
