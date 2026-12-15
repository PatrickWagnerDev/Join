import { TestBed } from '@angular/core/testing';
import { LegalLinks } from './legal-links';

describe('LegalLinks', () => {
  it('shows the privacy policy and the legal notice', () => {
    const LINKS_FIXTURE = TestBed.createComponent(LegalLinks);
    LINKS_FIXTURE.detectChanges();
    const TEXT = LINKS_FIXTURE.nativeElement.textContent;
    expect(TEXT).toContain('Privacy Policy');
    expect(TEXT).toContain('Legal notice');
  });

  it('uses the light variant on request', () => {
    const LINKS_FIXTURE = TestBed.createComponent(LegalLinks);
    LINKS_FIXTURE.componentRef.setInput('isLight', true);
    LINKS_FIXTURE.detectChanges();
    expect(LINKS_FIXTURE.nativeElement.querySelector('.legal-links').classList).toContain('is-light');
  });
});
