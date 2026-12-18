import { Location } from '@angular/common';
import { inject } from '@angular/core';
import { Router } from '@angular/router';

/**
 * Creates the back action for pages with a back button; call it in a field initializer.
 * @returns Function that opens the last visited page, or the start page when the page was opened directly.
 */
export function createGoBack(): () => void {
  const LOCATION = inject(Location);
  const ROUTER = inject(Router);
  return () => {
    if (ROUTER.lastSuccessfulNavigation()?.previousNavigation) {
      LOCATION.back();
      return;
    }
    ROUTER.navigateByUrl('/');
  };
}
