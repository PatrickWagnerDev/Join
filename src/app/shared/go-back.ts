import { inject } from '@angular/core';
import { PageHistory } from '../services/page-history';

/**
 * Creates the back action for pages with a back button; call it in a field initializer.
 * @returns Function that opens the last visited page that is neither help nor a legal page.
 */
export function createGoBack(): () => void {
  const PAGE_HISTORY = inject(PageHistory);
  return () => PAGE_HISTORY.openLastPage();
}
