import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AttachmentData } from '../../models/attachment-data';
import { TaskData } from '../../models/task-data';
import { Attachments } from '../../services/attachments';
import { Contacts } from '../../services/contacts';
import { Tasks } from '../../services/tasks';
import { Toasts } from '../../services/toasts';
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

const TEST_IMAGE: AttachmentData = { name: 'a.png', type: 'image/png', size: 3, data: 'AQID' };

/**
 * Provides mocked services for the edit dialog.
 * @param updateSpy - Spy that saves the task.
 * @param loadSpy - Spy that loads the images.
 */
function provideMocks(updateSpy: () => Promise<boolean>, loadSpy: () => Promise<AttachmentData[] | null>): void {
  TestBed.configureTestingModule({
    providers: [
      { provide: Tasks, useValue: { updateTask: updateSpy } },
      { provide: Attachments, useValue: { loadAttachments: loadSpy } },
      { provide: Contacts, useValue: { allContacts: signal([]), loadContacts: vi.fn() } },
    ],
  });
}

/**
 * Creates the edit dialog with mocked services.
 * @param isSaved - Result of saving the task.
 * @param imageTask - Task to edit.
 * @param loadResult - Result of loading its images.
 * @returns The fixture, the update spy, the load spy and the component.
 */
function createEdit(isSaved = true, imageTask = TEST_TASK, loadResult: Promise<AttachmentData[] | null> = Promise.resolve([TEST_IMAGE])) {
  const UPDATE_SPY = vi.fn().mockResolvedValue(isSaved);
  const LOAD_SPY = vi.fn(() => loadResult);
  provideMocks(UPDATE_SPY, LOAD_SPY);
  const EDIT_FIXTURE = TestBed.createComponent(TaskEdit);
  EDIT_FIXTURE.componentRef.setInput('taskToEdit', imageTask);
  EDIT_FIXTURE.detectChanges();
  return { EDIT_FIXTURE, UPDATE_SPY, LOAD_SPY, EDIT_DIALOG: EDIT_FIXTURE.componentInstance };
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

  it('loads the images of a task that has some and shows one spinner for each', async () => {
    const { EDIT_FIXTURE, LOAD_SPY } = createEdit(true, { ...TEST_TASK, attachmentCount: 2 }, new Promise(() => undefined));
    expect(LOAD_SPY).toHaveBeenCalledWith(7);
    expect(EDIT_FIXTURE.nativeElement.querySelectorAll('.loading-spinner').length).toBe(2);
    expect(EDIT_FIXTURE.nativeElement.querySelector('button[type="submit"]').disabled).toBe(true);
  });

  it('shows the loaded images and enables saving', async () => {
    const { EDIT_FIXTURE } = createEdit(true, { ...TEST_TASK, attachmentCount: 1 });
    await EDIT_FIXTURE.whenStable();
    EDIT_FIXTURE.detectChanges();
    expect(EDIT_FIXTURE.nativeElement.querySelectorAll('.thumbnail-item').length).toBe(1);
    expect(EDIT_FIXTURE.nativeElement.querySelectorAll('.loading-spinner').length).toBe(0);
    expect(EDIT_FIXTURE.nativeElement.querySelector('button[type="submit"]').disabled).toBe(false);
  });

  it('does not load images for a task without images', () => {
    const { EDIT_DIALOG, LOAD_SPY } = createEdit();
    expect(LOAD_SPY).not.toHaveBeenCalled();
    expect(EDIT_DIALOG.attachmentStatus()).toBe('ready');
  });

  it('leaves the saved images untouched when they are not changed', async () => {
    const { EDIT_FIXTURE, UPDATE_SPY } = createEdit(true, { ...TEST_TASK, attachmentCount: 1 });
    await EDIT_FIXTURE.whenStable();
    EDIT_FIXTURE.detectChanges();
    submitForm(EDIT_FIXTURE.nativeElement);
    await EDIT_FIXTURE.whenStable();
    expect(UPDATE_SPY.mock.calls[0][0].attachments).toBeUndefined();
  });

  it('saves the whole image list after an image was deleted', async () => {
    const { EDIT_FIXTURE, UPDATE_SPY } = createEdit(true, { ...TEST_TASK, attachmentCount: 1 });
    await EDIT_FIXTURE.whenStable();
    EDIT_FIXTURE.detectChanges();
    EDIT_FIXTURE.nativeElement.querySelector('.thumbnail-action').click();
    submitForm(EDIT_FIXTURE.nativeElement);
    await EDIT_FIXTURE.whenStable();
    expect(UPDATE_SPY.mock.calls[0][0].attachments).toEqual([]);
  });

  it('hides the picker, tells the user and keeps the images when loading fails', async () => {
    const { EDIT_FIXTURE, UPDATE_SPY } = createEdit(true, { ...TEST_TASK, attachmentCount: 1 }, Promise.resolve(null));
    const ERROR_SPY = vi.spyOn(TestBed.inject(Toasts), 'showErrorToast');
    await EDIT_FIXTURE.whenStable();
    EDIT_FIXTURE.detectChanges();
    expect(EDIT_FIXTURE.nativeElement.querySelector('app-attachment-picker')).toBeNull();
    expect(ERROR_SPY).toHaveBeenCalledWith('The images could not be loaded!', expect.any(String));
    submitForm(EDIT_FIXTURE.nativeElement);
    await EDIT_FIXTURE.whenStable();
    expect(UPDATE_SPY.mock.calls[0][0].attachments).toBeUndefined();
  });
});
