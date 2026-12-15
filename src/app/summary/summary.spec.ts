import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Tasks } from '../services/tasks';
import { Summary } from './summary';

describe('Summary', () => {
  it('shows six tiles that link to the board', () => {
    const TASKS_STUB = { allTasks: signal([]), loadTasks: async () => true };
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: Tasks, useValue: TASKS_STUB }],
    });
    const SUMMARY_FIXTURE = TestBed.createComponent(Summary);
    SUMMARY_FIXTURE.detectChanges();
    const TILE_LINKS: HTMLAnchorElement[] = Array.from(SUMMARY_FIXTURE.nativeElement.querySelectorAll('a'));
    expect(TILE_LINKS.map((link) => link.getAttribute('href'))).toEqual(Array(6).fill('/board'));
    expect(SUMMARY_FIXTURE.nativeElement.textContent).toContain('No upcoming deadline');
  });
});
