import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NewTaskData } from '../../models/task-data';
import { Contacts } from '../../services/contacts';
import { Tasks } from '../../services/tasks';
import { TaskForm } from '../../task/task-form/task-form';
import { TaskAdd } from './task-add';

const NEW_TASK: NewTaskData = {
  title: 'Kochwelt Page',
  description: null,
  dueDate: '2099-12-20',
  priority: 'medium',
  category: 'user-story',
  status: 'in-progress',
  assignedContactIds: [],
  subtasks: [],
};

/**
 * Creates the add task overlay with a mocked task service.
 * @param isSaved - Result of saving the task.
 * @returns The fixture, the save spy and the component.
 */
function createAdd(isSaved = true) {
  const CREATE_SPY = vi.fn().mockResolvedValue(isSaved);
  TestBed.configureTestingModule({
    providers: [
      { provide: Tasks, useValue: { createTask: CREATE_SPY } },
      { provide: Contacts, useValue: { allContacts: signal([]), loadContacts: vi.fn() } },
    ],
  });
  const ADD_FIXTURE = TestBed.createComponent(TaskAdd);
  ADD_FIXTURE.componentRef.setInput('initialStatus', 'in-progress');
  ADD_FIXTURE.detectChanges();
  return { ADD_FIXTURE, CREATE_SPY, ADD_DIALOG: ADD_FIXTURE.componentInstance };
}

/**
 * Dispatches an escape key press.
 * @param keyTarget - Element that receives the key.
 */
function pressEscape(keyTarget: Element | null): void {
  keyTarget?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
}

/**
 * Types a title into the task form.
 * @param rootElement - Root element of the overlay.
 * @param draftTitle - Title to type.
 */
function typeDraft(rootElement: HTMLElement, draftTitle: string): void {
  const DRAFT_INPUT = rootElement.querySelector<HTMLInputElement>('.subtask-input');
  if (!DRAFT_INPUT) return;
  DRAFT_INPUT.value = draftTitle;
  DRAFT_INPUT.dispatchEvent(new Event('input'));
}

describe('TaskAdd', () => {
  it('passes the status of the clicked column to the form', () => {
    const { ADD_FIXTURE } = createAdd();
    const TASK_FORM: TaskForm = ADD_FIXTURE.debugElement.query(By.directive(TaskForm)).componentInstance;
    expect(TASK_FORM.initialStatus()).toBe('in-progress');
  });

  it('saves the task and emits taskCreated after the closing animation', async () => {
    const { ADD_DIALOG, CREATE_SPY } = createAdd();
    const CREATED_SPY = vi.fn();
    ADD_DIALOG.taskCreated.subscribe(CREATED_SPY);
    await ADD_DIALOG.saveTask(NEW_TASK);
    ADD_DIALOG.finishClosing();
    expect(CREATE_SPY).toHaveBeenCalledWith(NEW_TASK);
    expect(CREATED_SPY).toHaveBeenCalledTimes(1);
  });

  it('shows an error and stays open if saving fails', async () => {
    const { ADD_DIALOG } = createAdd(false);
    await ADD_DIALOG.saveTask(NEW_TASK);
    expect(ADD_DIALOG.isClosing()).toBe(false);
    expect(ADD_DIALOG.saveErrorText()).not.toBe('');
  });

  it('focuses the close button and closes on escape, but not in the subtask field', async () => {
    const { ADD_DIALOG, ADD_FIXTURE } = createAdd();
    await ADD_FIXTURE.whenStable();
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Close');
    const ROOT_ELEMENT: HTMLElement = ADD_FIXTURE.nativeElement;
    typeDraft(ROOT_ELEMENT, 'New step');
    pressEscape(ROOT_ELEMENT.querySelector('.subtask-input'));
    expect(ADD_DIALOG.isClosing()).toBe(false);
    pressEscape(ROOT_ELEMENT.querySelector('.close-button'));
    expect(ADD_DIALOG.isClosing()).toBe(true);
  });

  it('shows cancel instead of clear and closes the overlay with it', () => {
    const { ADD_DIALOG, ADD_FIXTURE } = createAdd();
    const ROOT_ELEMENT: HTMLElement = ADD_FIXTURE.nativeElement;
    const CANCEL_BUTTON = ROOT_ELEMENT.querySelector<HTMLButtonElement>('.secondary-button');
    expect(CANCEL_BUTTON?.textContent?.trim()).toBe('Cancel');
    CANCEL_BUTTON?.click();
    expect(ADD_DIALOG.isClosing()).toBe(true);
  });

  it('does not close while the task is being saved', () => {
    const { ADD_DIALOG } = createAdd();
    ADD_DIALOG.isSaving.set(true);
    ADD_DIALOG.closeDialog();
    expect(ADD_DIALOG.isClosing()).toBe(false);
  });

  it('closes without saving', () => {
    const { ADD_DIALOG, CREATE_SPY } = createAdd();
    const CLOSED_SPY = vi.fn();
    ADD_DIALOG.dialogClosed.subscribe(CLOSED_SPY);
    ADD_DIALOG.closeDialog();
    ADD_DIALOG.finishClosing();
    expect(CLOSED_SPY).toHaveBeenCalledTimes(1);
    expect(CREATE_SPY).not.toHaveBeenCalled();
  });
});
