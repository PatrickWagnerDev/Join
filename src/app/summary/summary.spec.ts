import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterOutlet, Routes, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { UserData } from '../models/user-data';
import { Auth } from '../services/auth';
import { Tasks } from '../services/tasks';
import { SPLASH_INFO } from '../shared/greeting';
import { Summary } from './summary';

const TEST_USER: UserData = { id: '1', name: 'Anna Test', email: 'anna@test.de', color: '#ff7a00' };

@Component({ imports: [RouterOutlet], template: '<router-outlet />' })
class Layout {}

const TEST_ROUTES: Routes = [
  {
    path: '',
    component: Layout,
    children: [
      { path: '', redirectTo: 'summary', pathMatch: 'full' },
      { path: 'summary', component: Summary },
      { path: 'board', children: [] },
    ],
  },
  { path: 'login', children: [] },
];

/**
 * Provides the routes and the mocked services of the summary.
 * @param user - Logged-in user or null.
 * @param isLoaded - Whether the tasks are loaded.
 */
function provideSummary(user: UserData | null, isLoaded = true): void {
  const TASKS_STUB = { allTasks: signal([]), hasLoaded: signal(isLoaded), loadTasks: async () => true };
  TestBed.configureTestingModule({
    providers: [
      provideRouter(TEST_ROUTES),
      { provide: Tasks, useValue: TASKS_STUB },
      { provide: Auth, useValue: { currentUser: signal(user) } },
    ],
  });
}

/**
 * Creates the summary without a navigation.
 * @param user - Logged-in user or null.
 * @returns The fixture.
 */
function createSummary(user: UserData | null): ComponentFixture<Summary> {
  provideSummary(user);
  const SUMMARY_FIXTURE = TestBed.createComponent(Summary);
  SUMMARY_FIXTURE.detectChanges();
  return SUMMARY_FIXTURE;
}

/**
 * Opens the summary from the login page.
 * @param info - Info passed along with the navigation.
 * @returns The router harness.
 */
async function openSummary(info?: string): Promise<RouterTestingHarness> {
  provideSummary(TEST_USER);
  const ROUTER_HARNESS = await RouterTestingHarness.create('/login');
  await ROUTER_HARNESS.navigate(['/'], { info });
  return ROUTER_HARNESS;
}

/**
 * Checks whether the summary shows the greeting splash.
 * @param routerHarness - Harness with the opened summary.
 * @returns True when the splash is shown.
 */
function isSplashShown(routerHarness: RouterTestingHarness): boolean {
  return routerHarness.fixture.nativeElement.querySelector('app-summary').classList.contains('greeting-splash');
}

/**
 * Gets the greeting text of the summary.
 * @param user - Logged-in user or null.
 * @returns The trimmed text.
 */
function getGreetingText(user: UserData | null): string {
  return createSummary(user).nativeElement.querySelector('.user-greeting').textContent.trim();
}

describe('Summary', () => {
  it('shows six tiles that link to the board', () => {
    const SUMMARY_ELEMENT: HTMLElement = createSummary(TEST_USER).nativeElement;
    const TILE_LINKS = Array.from(SUMMARY_ELEMENT.querySelectorAll('a'));
    expect(TILE_LINKS.map((link) => link.getAttribute('href'))).toEqual(Array(6).fill('/board'));
    expect(SUMMARY_ELEMENT.textContent).toContain('No upcoming deadline');
  });

  it('shows zeros once the tasks are loaded', () => {
    const METRIC_VALUES = createSummary(TEST_USER).nativeElement.querySelectorAll('.metric-value');
    expect(Array.from<Element>(METRIC_VALUES).map((value) => value.textContent)).toEqual(Array(6).fill('0'));
  });

  it('shows dashes before the tasks are loaded', () => {
    provideSummary(TEST_USER, false);
    const SUMMARY_FIXTURE = TestBed.createComponent(Summary);
    SUMMARY_FIXTURE.detectChanges();
    const SUMMARY_ELEMENT: HTMLElement = SUMMARY_FIXTURE.nativeElement;
    const METRIC_VALUES = Array.from(SUMMARY_ELEMENT.querySelectorAll('.metric-value'));
    expect(METRIC_VALUES.map((value) => value.textContent)).toEqual(Array(6).fill('–'));
    expect(SUMMARY_ELEMENT.textContent).not.toContain('No upcoming deadline');
  });

  it('greets a logged in user by name', () => {
    expect(getGreetingText(TEST_USER)).toMatch(/^(Good (morning|afternoon|evening)|Enjoy your meal), Anna Test$/);
  });

  it('greets a guest without a name', () => {
    expect(getGreetingText(null)).toMatch(/^(Good (morning|afternoon|evening)|Enjoy your meal)!$/);
  });

  it('shows the greeting splash after a login', async () => {
    expect(isSplashShown(await openSummary(SPLASH_INFO))).toBe(true);
  });

  it('shows no greeting splash on a normal visit', async () => {
    expect(isSplashShown(await openSummary())).toBe(false);
  });

  it('shows no greeting splash when coming back from the board', async () => {
    const ROUTER_HARNESS = await openSummary(SPLASH_INFO);
    await ROUTER_HARNESS.navigate(['/board']);
    await ROUTER_HARNESS.navigate(['/summary']);
    expect(isSplashShown(ROUTER_HARNESS)).toBe(false);
  });
});
