import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Shell } from './shell';

describe('Shell', () => {
  it('frames the page with header, navigation and main area', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const SHELL_FIXTURE = TestBed.createComponent(Shell);
    SHELL_FIXTURE.detectChanges();
    for (const SELECTOR_NAME of ['app-header', 'app-sidebar', 'app-mobile-nav', 'main']) {
      expect(SHELL_FIXTURE.nativeElement.querySelector(SELECTOR_NAME)).not.toBeNull();
    }
  });
});
