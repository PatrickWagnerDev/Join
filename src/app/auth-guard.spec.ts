import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { authGuard, guestOnlyGuard } from './auth-guard';
import { Auth } from './services/auth';

/**
 * Runs the guard with a logged-in or logged-out user.
 * @param isLoggedIn - Whether the user is logged in.
 * @param guard - Guard to run.
 * @param routeData - Data of the opened page.
 * @returns The guard result and the router.
 */
async function runGuard(isLoggedIn: boolean, guard = authGuard, routeData: object = {}) {
  const RESTORE = vi.fn().mockResolvedValue(undefined);
  TestBed.configureTestingModule({
    providers: [{ provide: Auth, useValue: { restoreSession: RESTORE, isLoggedIn: signal(isLoggedIn) } }],
  });
  const ROUTE = { data: routeData } as never;
  const RESULT = await TestBed.runInInjectionContext(() => guard(ROUTE, {} as never));
  return { result: RESULT, router: TestBed.inject(Router), restore: RESTORE };
}

describe('authGuard', () => {
  it('lets a logged-in user pass', async () => {
    const { result } = await runGuard(true);
    expect(result).toBe(true);
  });

  it('redirects a visitor to the login', async () => {
    const { result, router } = await runGuard(false);
    expect(router.serializeUrl(result as UrlTree)).toBe('/login');
  });

  it('lets a visitor open a public page', async () => {
    const { result } = await runGuard(false, authGuard, { isPublic: true });
    expect(result).toBe(true);
  });

  it('waits for the saved session first', async () => {
    const { restore } = await runGuard(false);
    expect(restore).toHaveBeenCalled();
  });
});

describe('guestOnlyGuard', () => {
  it('lets a visitor open the login', async () => {
    const { result } = await runGuard(false, guestOnlyGuard);
    expect(result).toBe(true);
  });

  it('sends a logged-in user to the start page', async () => {
    const { result, router } = await runGuard(true, guestOnlyGuard);
    expect(router.serializeUrl(result as UrlTree)).toBe('/');
  });
});
