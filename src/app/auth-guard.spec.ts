import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { authGuard } from './auth-guard';
import { Auth } from './services/auth';

/**
 * Runs the guard with a logged-in or logged-out user.
 * @param isLoggedIn - Whether the user is logged in.
 * @returns The guard result and the router.
 */
async function runGuard(isLoggedIn: boolean) {
  const RESTORE = vi.fn().mockResolvedValue(undefined);
  TestBed.configureTestingModule({
    providers: [{ provide: Auth, useValue: { restoreSession: RESTORE, isLoggedIn: signal(isLoggedIn) } }],
  });
  const RESULT = await TestBed.runInInjectionContext(() => authGuard({} as never, {} as never));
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

  it('waits for the saved session first', async () => {
    const { restore } = await runGuard(false);
    expect(restore).toHaveBeenCalled();
  });
});
