import { Service, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';

const INFO_PATHS = ['/help', '/privacy-policy', '/legal-notice'];

/**
 * Checks whether a URL belongs to the help or a legal page.
 * @param pageUrl - URL inside the app.
 * @returns True for help, privacy policy and legal notice.
 */
export function isInfoPage(pageUrl: string): boolean {
  return INFO_PATHS.some((infoPath) => pageUrl.startsWith(infoPath));
}

@Service()
export class PageHistory {
  private readonly router = inject(Router);
  private lastUrl = '/';

  /** Remembers every visited page except help and the legal pages. */
  constructor() {
    this.router.events.subscribe((routerEvent) => {
      if (routerEvent instanceof NavigationEnd && !isInfoPage(routerEvent.urlAfterRedirects)) {
        this.lastUrl = routerEvent.urlAfterRedirects;
      }
    });
  }

  /** Opens the last remembered page, or the start page if there is none. */
  openLastPage(): void {
    this.router.navigateByUrl(this.lastUrl);
  }
}
