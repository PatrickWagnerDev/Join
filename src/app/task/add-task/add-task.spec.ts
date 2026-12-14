import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { NewTaskData } from '../../models/task-data';
import { Contacts } from '../../services/contacts';
import { Tasks } from '../../services/tasks';
import { AddTask } from './add-task';

const NEW_TASK: NewTaskData = {
  title: 'Plan',
  description: null,
  dueDate: '2099-12-31',
  priority: 'medium',
  category: 'user-story',
  status: 'todo',
  assignedContactIds: [],
  subtasks: [],
};

/**
 * Creates the add task page with mocked services.
 * @param isSaved - Result of saving the task.
 * @param status - Status query parameter of the address.
 * @returns The page component and the navigate spy.
 */
function createPage(isSaved: boolean, status = '') {
  const QUERY_PARAMS = of(convertToParamMap(status ? { status } : {}));
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: ActivatedRoute, useValue: { queryParamMap: QUERY_PARAMS } },
      { provide: Tasks, useValue: { loadTasks: vi.fn(), createTask: vi.fn().mockResolvedValue(isSaved) } },
      { provide: Contacts, useValue: { allContacts: signal([]), loadContacts: vi.fn() } },
    ],
  });
  const NAVIGATE_SPY = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  return { TASK_PAGE: TestBed.createComponent(AddTask).componentInstance, NAVIGATE_SPY };
}

describe('AddTask', () => {
  it('presets the status from the address', () => {
    expect(createPage(true, 'in-progress').TASK_PAGE.presetStatus()).toBe('in-progress');
  });

  it('presets to do for an unknown status', () => {
    expect(createPage(true, 'unknown').TASK_PAGE.presetStatus()).toBe('todo');
  });

  it('opens the board after saving', async () => {
    const { TASK_PAGE, NAVIGATE_SPY } = createPage(true);
    await TASK_PAGE.saveTask(NEW_TASK);
    expect(NAVIGATE_SPY).toHaveBeenCalledWith(['/board']);
  });

  it('stays and shows an error if saving fails', async () => {
    const { TASK_PAGE, NAVIGATE_SPY } = createPage(false);
    await TASK_PAGE.saveTask(NEW_TASK);
    expect(NAVIGATE_SPY).not.toHaveBeenCalled();
    expect(TASK_PAGE.saveErrorText()).toBe('Task could not be saved');
  });
});
