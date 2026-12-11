import { signal } from '@angular/core';

export class Saver {
  readonly isSaving = signal(false);
  readonly errorText = signal('');

  /**
   * Creates the saving state of a form.
   * @param failureText - Error text to show if saving fails.
   */
  constructor(private readonly failureText: string) {}

  /**
   * Runs a save action and keeps the saving state and error text up to date.
   * @param saveAction - Action that saves and returns true on success.
   * @returns True if saving succeeded.
   */
  async runSave(saveAction: () => Promise<boolean>): Promise<boolean> {
    this.isSaving.set(true);
    this.errorText.set('');
    const IS_SAVED = await saveAction();
    this.isSaving.set(false);
    if (!IS_SAVED) this.errorText.set(this.failureText);
    return IS_SAVED;
  }
}
