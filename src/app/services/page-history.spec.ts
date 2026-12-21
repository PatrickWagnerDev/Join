import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { PageHistory } from './page-history';

@Component({ selector: 'app-empty', template: '' })
class Empty {}

/**
 * Creates the history, visits the pages and goes back.
 * @param pageUrls - URLs in the order of the visits.
 * @returns The URL that is open after going back.
 */
async function goBackAfter(pageUrls: string[]): Promise<string> {
  TestBed.configureTestingModule({ providers: [provideRouter([{ path: '**', component: Empty }])] });
  const PAGE_HISTORY = TestBed.inject(PageHistory);
  const HARNESS = await RouterTestingHarness.create();
  for (const PAGE_URL of pageUrls) await HARNESS.navigateByUrl(PAGE_URL);
  PAGE_HISTORY.openLastPage();
  await HARNESS.fixture.whenStable();
  return TestBed.inject(Router).url;
}

describe('PageHistory', () => {
  it('goes back to the last main page after switching between help and the legal pages', async () => {
    const PAGE_URLS = ['/summary', '/board', '/privacy-policy', '/legal-notice', '/help', '/privacy-policy'];
    expect(await goBackAfter(PAGE_URLS)).toBe('/board');
  });

  it('goes back to the login when it was visited last', async () => {
    expect(await goBackAfter(['/login', '/legal-notice'])).toBe('/login');
  });

  it('opens the start page when an info page was opened directly', async () => {
    expect(await goBackAfter(['/legal-notice'])).toBe('/');
  });
});
