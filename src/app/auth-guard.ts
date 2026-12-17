import { inject } from '@angular/core';
import { CanActivateChildFn, CanActivateFn, Router } from '@angular/router';
import { Auth } from './services/auth';

/**
 * Lets logged-in users pass, opens public pages for everyone and sends other visitors to the login.
 * @param route - Page that is opened; public pages have data.isPublic.
 * @returns True or the login route.
 */
export const authGuard: CanActivateChildFn = async (route) => {
  const AUTH_SERVICE = inject(Auth);
  const ROUTER = inject(Router);
  await AUTH_SERVICE.restoreSession();
  return AUTH_SERVICE.isLoggedIn() || route.data['isPublic'] === true || ROUTER.createUrlTree(['/login']);
};

/**
 * Lets visitors pass and sends logged-in users to the summary.
 * @returns True or the start route.
 */
export const guestOnlyGuard: CanActivateFn = async () => {
  const AUTH_SERVICE = inject(Auth);
  const ROUTER = inject(Router);
  await AUTH_SERVICE.restoreSession();
  return !AUTH_SERVICE.isLoggedIn() || ROUTER.createUrlTree(['/']);
};
