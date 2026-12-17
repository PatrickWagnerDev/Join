import { DestroyRef, Service, WritableSignal, inject } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';

const PRIVACY_PATH = '/privacy-policy';

/** Keeps form input in memory while the privacy policy is open. */
@Service()
export class Drafts {
  private readonly router = inject(Router);
  private readonly keptDrafts = new Map<string, unknown>();

  /** Forgets all drafts when a page other than the privacy policy is left. */
  constructor() {
    this.router.events.subscribe((routerEvent) => {
      if (routerEvent instanceof NavigationStart && !this.isPrivacyOpen()) this.keptDrafts.clear();
    });
  }

  /**
   * Restores the kept input of a form and keeps it again when the form is left for the privacy policy.
   * @param draftName - Unique name of the form.
   * @param formModel - Model with the values of the form.
   * @param destroyRef - Destroy reference of the form component.
   */
  connectDraft<T>(draftName: string, formModel: WritableSignal<T>, destroyRef: DestroyRef): void {
    if (this.keptDrafts.has(draftName)) formModel.set(this.keptDrafts.get(draftName) as T);
    this.keptDrafts.delete(draftName);
    destroyRef.onDestroy(() => {
      if (this.isPrivacyOpen()) this.keptDrafts.set(draftName, formModel());
    });
  }

  /**
   * Checks whether the privacy policy is the current page.
   * @returns True if the privacy policy is open.
   */
  private isPrivacyOpen(): boolean {
    return this.router.url.startsWith(PRIVACY_PATH);
  }
}
