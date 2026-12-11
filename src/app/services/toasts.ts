import { Service, signal } from '@angular/core';

const TOAST_DURATION = 2000;

@Service()
export class Toasts {
  readonly toastMessage = signal<string | null>(null);
  readonly isToastClosing = signal(false);
  private toastTimer?: ReturnType<typeof setTimeout>;

  /**
   * Shows a message and closes it after a short time.
   * @param message - Text of the toast.
   */
  showToast(message: string): void {
    clearTimeout(this.toastTimer);
    this.isToastClosing.set(false);
    this.toastMessage.set(message);
    this.toastTimer = setTimeout(() => this.isToastClosing.set(true), TOAST_DURATION);
  }

  /** Removes the message once its closing animation has ended. */
  finishToast(): void {
    if (this.isToastClosing()) this.toastMessage.set(null);
  }
}
