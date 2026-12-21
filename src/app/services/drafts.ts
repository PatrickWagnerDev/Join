import { DestroyRef, Service, WritableSignal, inject } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { isInfoPage } from './page-history';

@Service()
export class Drafts {
  private readonly router = inject(Router);
  private readonly keptDrafts = new Map<string, unknown>();

  /** Forgets all drafts when a page other than help or a legal page is left. */
  constructor() {
    this.router.events.subscribe((routerEvent) => {
      if (routerEvent instanceof NavigationStart && !isInfoPage(this.router.url)) this.keptDrafts.clear();
    });
  }

  /**
   * Restores the kept input of a form and keeps it again when the form is left for help or a legal page.
   * @param draftName - Unique name of the form.
   * @param formModel - Model with the values of the form.
   * @param destroyRef - Destroy reference of the form component.
   */
  connectDraft<T>(draftName: string, formModel: WritableSignal<T>, destroyRef: DestroyRef): void {
    if (this.keptDrafts.has(draftName)) formModel.set(this.keptDrafts.get(draftName) as T);
    this.keptDrafts.delete(draftName);
    destroyRef.onDestroy(() => {
      if (isInfoPage(this.router.url)) this.keptDrafts.set(draftName, formModel());
    });
  }
}
