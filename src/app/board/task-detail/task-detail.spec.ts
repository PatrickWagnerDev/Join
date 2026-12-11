import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { TaskData } from '../../models/task-data';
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
  subtasks: [{ id: 11, title: 'Recipe list', done: false }],
};

const TEST_CONTACTS = [
  { id: 1, name: 'Anton Mayer', email: 'anton@test.de', phone: '', color: '#ff7a00' },
  { id: 2, name: 'Eva Fischer', email: 'eva@test.de', phone: '', color: '#9327ff' },
];

function createDetail(isSaved = true) {
  const TOGGLE_SPY = vi.fn().mockResolvedValue(isSaved);
  TestBed.configureTestingModule({
    providers: [
      { provide: Tasks, useValue: { toggleSubtask: TOGGLE_SPY } },
      { provide: Contacts, useValue: { allContacts: signal(TEST_CONTACTS) } },
    ],
  });
  const DETAIL_FIXTURE = TestBed.createComponent(TaskDetail);
  DETAIL_FIXTURE.componentRef.setInput('task', TEST_TASK);
  DETAIL_FIXTURE.detectChanges();
  return { DETAIL_FIXTURE, TOGGLE_SPY, DETAIL: DETAIL_FIXTURE.componentInstance };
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
    const { DETAIL, DETAIL_FIXTURE } = createDetail();
    await DETAIL_FIXTURE.whenStable();
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Close');
    document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(DETAIL.isClosing()).toBe(true);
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
    const { DETAIL, TOGGLE_SPY } = createDetail();
    const CHECKBOX = document.createElement('input');
    await DETAIL.toggleSubtask(TEST_TASK.subtasks[0], CHECKBOX);
    expect(TOGGLE_SPY).toHaveBeenCalledWith(11, true);
    expect(DETAIL.hasToggleError()).toBe(false);
  });

  it('resets the checkbox and shows an error if saving fails', async () => {
    const { DETAIL } = createDetail(false);
    const CHECKBOX = document.createElement('input');
    CHECKBOX.checked = true;
    await DETAIL.toggleSubtask(TEST_TASK.subtasks[0], CHECKBOX);
    expect(CHECKBOX.checked).toBe(false);
    expect(DETAIL.hasToggleError()).toBe(true);
  });

  it('ignores a second toggle while saving', async () => {
    const { DETAIL, TOGGLE_SPY } = createDetail();
    const CHECKBOX = document.createElement('input');
    CHECKBOX.type = 'checkbox';
    CHECKBOX.checked = true;
    DETAIL.isSaving.set(true);
    await DETAIL.toggleSubtask(TEST_TASK.subtasks[0], CHECKBOX);
    expect(TOGGLE_SPY).not.toHaveBeenCalled();
    expect(CHECKBOX.checked).toBe(false);
  });

  it('emits the task on edit and delete', () => {
    const { DETAIL, DETAIL_FIXTURE } = createDetail();
    const EDIT_SPY = vi.fn();
    const DELETE_SPY = vi.fn();
    DETAIL.editClicked.subscribe(EDIT_SPY);
    DETAIL.deleteClicked.subscribe(DELETE_SPY);
    const ACTION_BUTTONS = DETAIL_FIXTURE.nativeElement.querySelectorAll('.action-button');
    ACTION_BUTTONS[0].click();
    ACTION_BUTTONS[1].click();
    expect(DELETE_SPY).toHaveBeenCalledWith(TEST_TASK);
    expect(EDIT_SPY).toHaveBeenCalledWith(TEST_TASK);
  });

  it('emits detailClosed only after the closing animation', () => {
    const { DETAIL } = createDetail();
    const CLOSE_SPY = vi.fn();
    DETAIL.detailClosed.subscribe(CLOSE_SPY);
    DETAIL.finishClosing();
    expect(CLOSE_SPY).not.toHaveBeenCalled();
    DETAIL.closeDetail();
    DETAIL.finishClosing();
    expect(CLOSE_SPY).toHaveBeenCalledOnce();
  });
});
