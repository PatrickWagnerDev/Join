import { TestBed } from '@angular/core/testing';
import { Toasts } from './toasts';

describe('Toasts', () => {
  let toastsService: Toasts;

  beforeEach(() => {
    vi.useFakeTimers();
    toastsService = TestBed.inject(Toasts);
  });

  afterEach(() => vi.useRealTimers());

  it('shows the message', () => {
    toastsService.showToast('Contact successfully created');
    expect(toastsService.toastMessage()).toBe('Contact successfully created');
    expect(toastsService.isToastClosing()).toBe(false);
  });

  it('starts closing after the display time', () => {
    toastsService.showToast('Contact successfully created');
    vi.advanceTimersByTime(2000);
    expect(toastsService.isToastClosing()).toBe(true);
  });

  it('removes the message after closing', () => {
    toastsService.showToast('Contact successfully created');
    vi.advanceTimersByTime(2000);
    toastsService.finishToast();
    expect(toastsService.toastMessage()).toBeNull();
  });

  it('keeps the message while it is not closing', () => {
    toastsService.showToast('Contact successfully created');
    toastsService.finishToast();
    expect(toastsService.toastMessage()).toBe('Contact successfully created');
  });

});
