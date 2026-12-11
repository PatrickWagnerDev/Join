import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TaskData } from '../models/task-data';
import { Contacts } from '../services/contacts';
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
  subtasks: [],
};

/**
 * Creates the board with one task and mocked services.
 * @returns The fixture.
 */
function createBoard() {
  TestBed.configureTestingModule({
    providers: [
      { provide: Tasks, useValue: { allTasks: signal([TEST_TASK]), loadTasks: vi.fn() } },
      { provide: Contacts, useValue: { allContacts: signal([]), loadContacts: vi.fn() } },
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
});
