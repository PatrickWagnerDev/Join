import { BreakpointObserver } from '@angular/cdk/layout';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { TaskData } from '../models/task-data';
import { Contacts } from '../services/contacts';
import { Overlays } from '../services/overlays';
import { Tasks } from '../services/tasks';
import { Board } from './board';

const TEST_TASK: TaskData = {
  id: 7,
  title: 'Kochwelt Page',
  description: null,
  dueDate: '2026-12-20',
  priority: 'medium',
  category: 'user-story',
  status: 'in-progress',
  position: 1,
  assignedContactIds: [],
  attachmentCount: 0,
  subtasks: [],
};

/**
 * Creates the board with one task and mocked services.
 * @param isMobile - Whether the screen counts as mobile.
 * @returns The fixture.
 */
function createBoard(isMobile = false) {
  const BREAKPOINT_MOCK = { observe: () => of({ matches: false, breakpoints: {} }), isMatched: () => isMobile };
  TestBed.configureTestingModule({
    providers: [
      { provide: Tasks, useValue: { allTasks: signal([TEST_TASK]), loadTasks: vi.fn() } },
      { provide: Contacts, useValue: { allContacts: signal([]), loadContacts: vi.fn() } },
      { provide: BreakpointObserver, useValue: BREAKPOINT_MOCK },
    ],
  });
  const BOARD_FIXTURE = TestBed.createComponent(Board);
  BOARD_FIXTURE.detectChanges();
  return BOARD_FIXTURE;
}

describe('Board', () => {
  it('shows four columns with placeholders in the empty ones', () => {
    const BOARD_ELEMENT: HTMLElement = createBoard().nativeElement;
    expect(BOARD_ELEMENT.querySelectorAll('.board-column').length).toBe(4);
    expect(BOARD_ELEMENT.querySelectorAll('.empty-column').length).toBe(3);
    expect(BOARD_ELEMENT.querySelectorAll('.column-add-button').length).toBe(3);
  });

  it('shows a hint if the search finds nothing', () => {
    const BOARD_FIXTURE = createBoard();
    const SEARCH_INPUT: HTMLInputElement = BOARD_FIXTURE.nativeElement.querySelector('.search-input');
    SEARCH_INPUT.value = 'zzz';
    SEARCH_INPUT.dispatchEvent(new Event('input'));
    BOARD_FIXTURE.detectChanges();
    expect(BOARD_FIXTURE.nativeElement.textContent).toContain('No results found');
  });

  it('opens the add task overlay on larger screens', () => {
    const BOARD_ELEMENT: HTMLElement = createBoard().nativeElement;
    const NAVIGATE_SPY = vi.spyOn(TestBed.inject(Router), 'navigate');
    BOARD_ELEMENT.querySelectorAll<HTMLButtonElement>('.column-add-button')[1].click();
    expect(TestBed.inject(Overlays).activeOverlay()).toEqual({ kind: 'add-task', status: 'in-progress' });
    expect(NAVIGATE_SPY).not.toHaveBeenCalled();
  });

  it('links to the add task page on mobile', () => {
    const BOARD_ELEMENT: HTMLElement = createBoard(true).nativeElement;
    const NAVIGATE_SPY = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    BOARD_ELEMENT.querySelectorAll<HTMLButtonElement>('.column-add-button')[1].click();
    expect(NAVIGATE_SPY).toHaveBeenCalledWith(['/add-task'], { queryParams: { status: 'in-progress' } });
    expect(TestBed.inject(Overlays).activeOverlay()).toBeNull();
  });
});
