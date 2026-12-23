import { Service, signal } from '@angular/core';

const TOAST_DURATION = 2000;
const ERROR_TOAST_DURATION = 4000;

export interface ErrorToastData {
  title: string;
  detail: string;
}

@Service()
export class Toasts {
  readonly toastMessage = signal<string | null>(null);
  readonly isToastClosing = signal(false);
  readonly errorToast = signal<ErrorToastData | null>(null);
  readonly isErrorToastClosing = signal(false);
  private toastTimer?: ReturnType<typeof setTimeout>;
  private errorTimer?: ReturnType<typeof setTimeout>;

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

  /**
   * Shows an error with a title and a detail line. It closes after a short time or with its close button.
   * @param title - Short title of the error.
   * @param detail - Explanation of the error.
   */
  showErrorToast(title: string, detail: string): void {
    clearTimeout(this.errorTimer);
    this.isErrorToastClosing.set(false);
    this.errorToast.set({ title, detail });
    this.errorTimer = setTimeout(() => this.closeErrorToast(), ERROR_TOAST_DURATION);
  }

  /** Starts the closing animation of the error toast. */
  closeErrorToast(): void {
    clearTimeout(this.errorTimer);
    this.isErrorToastClosing.set(true);
  }

  /** Removes the error once its closing animation has ended. */
  finishErrorToast(): void {
    if (this.isErrorToastClosing()) this.errorToast.set(null);
  }
}
