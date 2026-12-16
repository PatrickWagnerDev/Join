import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from './services/auth';

/**
 * Lets logged-in users pass and sends everyone else to the login.
 * @returns True or the login route.
 */
export const authGuard: CanActivateFn = async () => {
  const AUTH_SERVICE = inject(Auth);
  const ROUTER = inject(Router);
  await AUTH_SERVICE.restoreSession();
  return AUTH_SERVICE.isLoggedIn() || ROUTER.createUrlTree(['/login']);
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
