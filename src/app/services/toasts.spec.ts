import { TestBed } from '@angular/core/testing';
import { Toasts } from './toasts';

describe('Toasts', () => {
  let service: Toasts;

  beforeEach(() => {
    vi.useFakeTimers();
    service = TestBed.inject(Toasts);
  });

  afterEach(() => vi.useRealTimers());

  it('shows the message', () => {
    service.showToast('Contact successfully created');
    expect(service.toastMessage()).toBe('Contact successfully created');
    expect(service.isToastClosing()).toBe(false);
  });

  it('starts closing after the display time', () => {
    service.showToast('Contact successfully created');
    vi.advanceTimersByTime(2000);
    expect(service.isToastClosing()).toBe(true);
  });

  it('removes the message after closing', () => {
    service.showToast('Contact successfully created');
    vi.advanceTimersByTime(2000);
    service.finishToast();
    expect(service.toastMessage()).toBeNull();
  });

  it('keeps the message while it is not closing', () => {
    service.showToast('Contact successfully created');
    service.finishToast();
    expect(service.toastMessage()).toBe('Contact successfully created');
  });

});
