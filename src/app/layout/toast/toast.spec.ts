import { TestBed } from '@angular/core/testing';
import { Toasts } from '../../services/toasts';
import { Toast } from './toast';

describe('Toast', () => {
  beforeEach(() => vi.useFakeTimers());

  afterEach(() => vi.useRealTimers());

  it('shows the message of the toast service', () => {
    const TOAST_FIXTURE = TestBed.createComponent(Toast);
    TOAST_FIXTURE.detectChanges();
    expect(TOAST_FIXTURE.nativeElement.querySelector('output')).toBeNull();
    TestBed.inject(Toasts).showToast('Task added to board');
    TOAST_FIXTURE.detectChanges();
    expect(TOAST_FIXTURE.nativeElement.textContent).toContain('Task added to board');
  });

  it('shows an error with title and detail', () => {
    const TOAST_FIXTURE = TestBed.createComponent(Toast);
    TestBed.inject(Toasts).showErrorToast('This file format is not allowed!', 'You can only upload JPEG and PNG.');
    TOAST_FIXTURE.detectChanges();
    const ERROR_TOAST = TOAST_FIXTURE.nativeElement.querySelector('.error-toast');
    expect(ERROR_TOAST.textContent).toContain('This file format is not allowed!');
    expect(ERROR_TOAST.textContent).toContain('You can only upload JPEG and PNG.');
  });

  it('closes the error with its close button', () => {
    const TOAST_FIXTURE = TestBed.createComponent(Toast);
    const TOASTS_SERVICE = TestBed.inject(Toasts);
    TOASTS_SERVICE.showErrorToast('Too many images!', 'A task can have at most 5 images.');
    TOAST_FIXTURE.detectChanges();
    TOAST_FIXTURE.nativeElement.querySelector('.error-close').click();
    expect(TOASTS_SERVICE.isErrorToastClosing()).toBe(true);
    TOASTS_SERVICE.finishErrorToast();
    expect(TOASTS_SERVICE.errorToast()).toBeNull();
  });

  it('closes the error by itself after four seconds', () => {
    const TOASTS_SERVICE = TestBed.inject(Toasts);
    TOASTS_SERVICE.showErrorToast('Too many images!', 'A task can have at most 5 images.');
    vi.advanceTimersByTime(3999);
    expect(TOASTS_SERVICE.isErrorToastClosing()).toBe(false);
    vi.advanceTimersByTime(1);
    expect(TOASTS_SERVICE.isErrorToastClosing()).toBe(true);
  });
});
