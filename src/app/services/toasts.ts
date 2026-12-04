import { Service, signal } from '@angular/core';

const TOAST_DURATION = 2000;

@Service()
export class Toasts {
  readonly toastMessage = signal<string | null>(null);
  readonly isToastClosing = signal(false);
  private toastTimer?: ReturnType<typeof setTimeout>;

  showToast(message: string): void {
    clearTimeout(this.toastTimer);
    this.isToastClosing.set(false);
    this.toastMessage.set(message);
    this.toastTimer = setTimeout(() => this.isToastClosing.set(true), TOAST_DURATION);
  }

  finishToast(): void {
    if (this.isToastClosing()) this.toastMessage.set(null);
  }
}
