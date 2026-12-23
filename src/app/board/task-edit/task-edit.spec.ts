import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TaskData } from '../../models/task-data';
import { Contacts } from '../../services/contacts';
import { Tasks } from '../../services/tasks';
import { TaskEdit } from './task-edit';

const TEST_TASK: TaskData = {
  id: 7,
  title: 'Kochwelt Page',
  description: null,
  dueDate: '2099-12-20',
  priority: 'medium',
  category: 'user-story',
  status: 'in-progress',
  position: 3,
  assignedContactIds: [],
  attachmentCount: 0,
  subtasks: [{ id: 4, title: 'Start page', done: true }],
};

/**
 * Creates the edit dialog with a mocked task service.
 * @param isSaved - Result of saving the task.
 * @returns The fixture, the update spy and the component.
 */
function createEdit(isSaved = true) {
  const UPDATE_SPY = vi.fn().mockResolvedValue(isSaved);
  TestBed.configureTestingModule({
    providers: [
      { provide: Tasks, useValue: { updateTask: UPDATE_SPY } },
      { provide: Contacts, useValue: { allContacts: signal([]), loadContacts: vi.fn() } },
    ],
  });
  const EDIT_FIXTURE = TestBed.createComponent(TaskEdit);
  EDIT_FIXTURE.componentRef.setInput('taskToEdit', TEST_TASK);
  EDIT_FIXTURE.detectChanges();
  return { EDIT_FIXTURE, UPDATE_SPY, EDIT_DIALOG: EDIT_FIXTURE.componentInstance };
}

/**
 * Submits the task form of the dialog.
 * @param rootElement - Root element of the dialog.
 */
function submitForm(rootElement: HTMLElement): void {
  rootElement.querySelector('form')?.dispatchEvent(new Event('submit'));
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
 * @param rootElement - Root element of the dialog.
 * @param draftTitle - Title to type.
 */
function typeDraft(rootElement: HTMLElement, draftTitle: string): void {
  const DRAFT_INPUT = rootElement.querySelector<HTMLInputElement>('.subtask-input');
  if (!DRAFT_INPUT) return;
  DRAFT_INPUT.value = draftTitle;
  DRAFT_INPUT.dispatchEvent(new Event('input'));
}

describe('TaskEdit', () => {
  it('shows the task values and the Ok button', () => {
    const { EDIT_FIXTURE } = createEdit();
    const ROOT_ELEMENT: HTMLElement = EDIT_FIXTURE.nativeElement;
    expect(ROOT_ELEMENT.querySelector('input')?.value).toBe('Kochwelt Page');
    expect(ROOT_ELEMENT.querySelector('button[type="submit"]')?.textContent).toContain('Ok');
  });

  it('has no Clear button', () => {
    const { EDIT_FIXTURE } = createEdit();
    expect(EDIT_FIXTURE.nativeElement.querySelector('.form-actions .secondary-button')).toBeNull();
  });

  it('saves with id, position and status and starts closing', async () => {
    const { EDIT_DIALOG, EDIT_FIXTURE, UPDATE_SPY } = createEdit();
    const UPDATED_SPY = vi.fn();
    EDIT_DIALOG.taskUpdated.subscribe(UPDATED_SPY);
    submitForm(EDIT_FIXTURE.nativeElement);
    await EDIT_FIXTURE.whenStable();
    EDIT_DIALOG.finishClosing();
    expect(UPDATE_SPY).toHaveBeenCalledWith(expect.objectContaining(
      { id: 7, position: 3, status: 'in-progress', subtasks: [{ title: 'Start page', done: true }] }));
    expect(UPDATED_SPY).toHaveBeenCalledTimes(1);
  });

  it('shows an error and stays open if saving fails', async () => {
    const { EDIT_DIALOG, EDIT_FIXTURE } = createEdit(false);
    submitForm(EDIT_FIXTURE.nativeElement);
    await EDIT_FIXTURE.whenStable();
    expect(EDIT_DIALOG.isClosing()).toBe(false);
    expect(EDIT_DIALOG.saveErrorText()).not.toBe('');
  });

  it('focuses the close button when it opens', async () => {
    const { EDIT_FIXTURE } = createEdit();
    await EDIT_FIXTURE.whenStable();
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Close');
  });

  it('closes on escape, but not while a typed subtask is cleared', () => {
    const { EDIT_DIALOG, EDIT_FIXTURE } = createEdit();
    const ROOT_ELEMENT: HTMLElement = EDIT_FIXTURE.nativeElement;
    typeDraft(ROOT_ELEMENT, 'New step');
    pressEscape(ROOT_ELEMENT.querySelector('.subtask-input'));
    expect(EDIT_DIALOG.isClosing()).toBe(false);
    pressEscape(ROOT_ELEMENT.querySelector('.close-button'));
    expect(EDIT_DIALOG.isClosing()).toBe(true);
  });

  it('closes without saving', () => {
    const { EDIT_DIALOG, UPDATE_SPY } = createEdit();
    const CLOSED_SPY = vi.fn();
    EDIT_DIALOG.dialogClosed.subscribe(CLOSED_SPY);
    EDIT_DIALOG.closeDialog();
    EDIT_DIALOG.finishClosing();
    expect(CLOSED_SPY).toHaveBeenCalledTimes(1);
    expect(UPDATE_SPY).not.toHaveBeenCalled();
  });
});
