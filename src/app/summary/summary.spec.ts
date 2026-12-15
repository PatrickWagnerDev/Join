import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { UserData } from '../models/user-data';
import { Auth } from '../services/auth';
import { Tasks } from '../services/tasks';
import { Summary } from './summary';

const TEST_USER: UserData = { id: '1', name: 'Anna Test', email: 'anna@test.de', color: '#ff7a00' };

function createSummary(user: UserData | null): ComponentFixture<Summary> {
  const TASKS_STUB = { allTasks: signal([]), loadTasks: async () => true };
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: Tasks, useValue: TASKS_STUB },
      { provide: Auth, useValue: { currentUser: signal(user) } },
    ],
  });
  const SUMMARY_FIXTURE = TestBed.createComponent(Summary);
  SUMMARY_FIXTURE.detectChanges();
  return SUMMARY_FIXTURE;
}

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

  it('greets a logged in user by name', () => {
    expect(getGreetingText(TEST_USER)).toMatch(/^Good (morning|afternoon|evening), Anna Test$/);
  });

  it('greets a guest without a name', () => {
    expect(getGreetingText(null)).toMatch(/^Good (morning|afternoon|evening)!$/);
  });
});
