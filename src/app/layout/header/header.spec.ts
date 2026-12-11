import { TestBed } from '@angular/core/testing';
import { Header } from './header';

describe('Header', () => {
  it('shows the logo and the claim', () => {
    const HEADER_FIXTURE = TestBed.createComponent(Header);
    HEADER_FIXTURE.detectChanges();
    expect(HEADER_FIXTURE.nativeElement.querySelector('img').alt).toBe('Join');
    expect(HEADER_FIXTURE.nativeElement.textContent).toContain('Kanban Project Management Tool');
  });
});
