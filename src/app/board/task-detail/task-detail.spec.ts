import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { AttachmentData } from '../../models/attachment-data';
import { TaskData } from '../../models/task-data';
import { Attachments } from '../../services/attachments';
import { Contacts } from '../../services/contacts';
import { Tasks } from '../../services/tasks';
import { TaskDetail } from './task-detail';

const TEST_TASK: TaskData = {
  id: 7,
  title: 'Kochwelt Page',
  description: 'Build start page',
  dueDate: '2026-12-20',
  priority: 'medium',
  category: 'user-story',
  status: 'todo',
  position: 1,
  assignedContactIds: [1],
  attachmentCount: 0,
  subtasks: [{ id: 11, title: 'Recipe list', done: false }],
};

const TEST_CONTACTS = [
  { id: 1, name: 'Anton Mayer', email: 'anton@test.de', phone: '', color: '#ff7a00' },
  { id: 2, name: 'Eva Fischer', email: 'eva@test.de', phone: '', color: '#9327ff' },
];

const TEST_IMAGE: AttachmentData = { name: 'a.png', type: 'image/png', size: 3, data: 'AQID' };

/**
 * Provides mocked services for the task detail.
 * @param toggleSpy - Spy that saves a subtask.
 * @param loadSpy - Spy that loads the images.
 */
function provideMocks(toggleSpy: () => Promise<boolean>, loadSpy: () => Promise<AttachmentData[] | null>): void {
  TestBed.configureTestingModule({
    providers: [
      { provide: Tasks, useValue: { toggleSubtask: toggleSpy } },
      { provide: Attachments, useValue: { loadAttachments: loadSpy } },
      { provide: Contacts, useValue: { allContacts: signal(TEST_CONTACTS) } },
    ],
  });
}

/**
 * Creates the task detail with mocked services.
 * @param isSaved - Result of saving a subtask.
 * @param detailTask - Task to show.
 * @param loadResult - Result of loading its images.
 * @returns The fixture, the toggle spy, the load spy and the component.
 */
function createDetail(isSaved = true, detailTask = TEST_TASK, loadResult: Promise<AttachmentData[] | null> = Promise.resolve([TEST_IMAGE])) {
  const TOGGLE_SPY = vi.fn().mockResolvedValue(isSaved);
  const LOAD_SPY = vi.fn(() => loadResult);
  provideMocks(TOGGLE_SPY, LOAD_SPY);
  const DETAIL_FIXTURE = TestBed.createComponent(TaskDetail);
  DETAIL_FIXTURE.componentRef.setInput('task', detailTask);
  DETAIL_FIXTURE.detectChanges();
  return { DETAIL_FIXTURE, TOGGLE_SPY, LOAD_SPY, TASK_DETAIL: DETAIL_FIXTURE.componentInstance };
}

describe('TaskDetail', () => {
  it('focuses the edit button when coming back from the edit dialog', async () => {
    const { DETAIL_FIXTURE } = createDetail();
    DETAIL_FIXTURE.destroy();
    const EDIT_FIXTURE = TestBed.createComponent(TaskDetail);
    EDIT_FIXTURE.componentRef.setInput('task', TEST_TASK);
    EDIT_FIXTURE.componentRef.setInput('initialFocus', 'edit');
    await EDIT_FIXTURE.whenStable();
    expect(document.activeElement?.textContent?.trim()).toBe('Edit');
  });

  it('focuses the close button and closes on escape', async () => {
    const { TASK_DETAIL, DETAIL_FIXTURE } = createDetail();
    await DETAIL_FIXTURE.whenStable();
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Close');
    document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(TASK_DETAIL.isClosing()).toBe(true);
  });

  it('shows all task infos', () => {
    const { DETAIL_FIXTURE } = createDetail();
    const DETAIL_TEXT = DETAIL_FIXTURE.nativeElement.textContent;
    for (const EXPECTED_TEXT of ['User Story', 'Kochwelt Page', 'Build start page', '20/12/2026', 'Medium', 'Anton Mayer', 'Recipe list']) {
      expect(DETAIL_TEXT).toContain(EXPECTED_TEXT);
    }
    expect(DETAIL_TEXT).not.toContain('Eva Fischer');
  });

  it('saves the checked subtask', async () => {
    const { TASK_DETAIL, TOGGLE_SPY } = createDetail();
    const FIRST_CHECKBOX = document.createElement('input');
    await TASK_DETAIL.toggleSubtask(TEST_TASK.subtasks[0], FIRST_CHECKBOX);
    expect(TOGGLE_SPY).toHaveBeenCalledWith(11, true);
    expect(TASK_DETAIL.hasToggleError()).toBe(false);
  });

  it('resets the checkbox and shows an error if saving fails', async () => {
    const { TASK_DETAIL } = createDetail(false);
    const FIRST_CHECKBOX = document.createElement('input');
    FIRST_CHECKBOX.checked = true;
    await TASK_DETAIL.toggleSubtask(TEST_TASK.subtasks[0], FIRST_CHECKBOX);
    expect(FIRST_CHECKBOX.checked).toBe(false);
    expect(TASK_DETAIL.hasToggleError()).toBe(true);
  });

  it('ignores a second toggle while saving', async () => {
    const { TASK_DETAIL, TOGGLE_SPY } = createDetail();
    const FIRST_CHECKBOX = document.createElement('input');
    FIRST_CHECKBOX.type = 'checkbox';
    FIRST_CHECKBOX.checked = true;
    TASK_DETAIL.isSaving.set(true);
    await TASK_DETAIL.toggleSubtask(TEST_TASK.subtasks[0], FIRST_CHECKBOX);
    expect(TOGGLE_SPY).not.toHaveBeenCalled();
    expect(FIRST_CHECKBOX.checked).toBe(false);
  });

  it('emits the task on edit and delete', () => {
    const { TASK_DETAIL, DETAIL_FIXTURE } = createDetail();
    const EDIT_SPY = vi.fn();
    const DELETE_SPY = vi.fn();
    TASK_DETAIL.editClicked.subscribe(EDIT_SPY);
    TASK_DETAIL.deleteClicked.subscribe(DELETE_SPY);
    const ACTION_BUTTONS = DETAIL_FIXTURE.nativeElement.querySelectorAll('.action-button');
    ACTION_BUTTONS[0].click();
    ACTION_BUTTONS[1].click();
    expect(DELETE_SPY).toHaveBeenCalledWith(TEST_TASK);
    expect(EDIT_SPY).toHaveBeenCalledWith(TEST_TASK);
  });

  it('emits detailClosed only after the closing animation', () => {
    const { TASK_DETAIL } = createDetail();
    const CLOSE_SPY = vi.fn();
    TASK_DETAIL.detailClosed.subscribe(CLOSE_SPY);
    TASK_DETAIL.finishClosing();
    expect(CLOSE_SPY).not.toHaveBeenCalled();
    TASK_DETAIL.closeDialog();
    TASK_DETAIL.finishClosing();
    expect(CLOSE_SPY).toHaveBeenCalledOnce();
  });

  it('shows no attachment section and loads nothing for a task without images', () => {
    const { DETAIL_FIXTURE, LOAD_SPY } = createDetail();
    expect(LOAD_SPY).not.toHaveBeenCalled();
    expect(DETAIL_FIXTURE.nativeElement.querySelector('app-attachment-thumbnails')).toBeNull();
  });

  it('shows one spinner per image while the images load', () => {
    const { DETAIL_FIXTURE, LOAD_SPY } = createDetail(true, { ...TEST_TASK, attachmentCount: 2 }, new Promise(() => undefined));
    expect(LOAD_SPY).toHaveBeenCalledWith(7);
    expect(DETAIL_FIXTURE.nativeElement.querySelectorAll('.loading-spinner').length).toBe(2);
  });

  it('shows the loaded images', async () => {
    const { DETAIL_FIXTURE } = createDetail(true, { ...TEST_TASK, attachmentCount: 1 });
    await DETAIL_FIXTURE.whenStable();
    DETAIL_FIXTURE.detectChanges();
    expect(DETAIL_FIXTURE.nativeElement.querySelectorAll('.thumbnail-item').length).toBe(1);
    expect(DETAIL_FIXTURE.nativeElement.querySelectorAll('.loading-spinner').length).toBe(0);
  });

  it('tells the user when the images could not be loaded', async () => {
    const { DETAIL_FIXTURE } = createDetail(true, { ...TEST_TASK, attachmentCount: 1 }, Promise.resolve(null));
    await DETAIL_FIXTURE.whenStable();
    DETAIL_FIXTURE.detectChanges();
    expect(DETAIL_FIXTURE.nativeElement.querySelector('.load-error').textContent).toContain('could not be loaded');
    expect(DETAIL_FIXTURE.nativeElement.querySelector('.thumbnail-item')).toBeNull();
  });

  it('downloads an image with the download button', async () => {
    const CLICKED_LINKS: HTMLAnchorElement[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      CLICKED_LINKS.push(this);
    });
    const { DETAIL_FIXTURE } = createDetail(true, { ...TEST_TASK, attachmentCount: 1 });
    await DETAIL_FIXTURE.whenStable();
    DETAIL_FIXTURE.detectChanges();
    DETAIL_FIXTURE.nativeElement.querySelector('.thumbnail-action').click();
    expect(CLICKED_LINKS[0].download).toBe('a.png');
    vi.restoreAllMocks();
  });
});
