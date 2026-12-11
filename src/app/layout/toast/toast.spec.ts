import { TestBed } from '@angular/core/testing';
import { Toasts } from '../../services/toasts';
import { Toast } from './toast';

describe('Toast', () => {
  it('shows the message of the toast service', () => {
    const TOAST_FIXTURE = TestBed.createComponent(Toast);
    TOAST_FIXTURE.detectChanges();
    expect(TOAST_FIXTURE.nativeElement.querySelector('output')).toBeNull();
    TestBed.inject(Toasts).showToast('Task added to board');
    TOAST_FIXTURE.detectChanges();
    expect(TOAST_FIXTURE.nativeElement.textContent).toContain('Task added to board');
  });
});
