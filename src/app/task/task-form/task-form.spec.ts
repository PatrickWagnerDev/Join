import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AttachmentData } from '../../models/attachment-data';
import { TaskData } from '../../models/task-data';
import { Contacts } from '../../services/contacts';
import { TaskForm } from './task-form';

/**
 * Creates the task form with a mocked contact service.
 * @returns The component and the submit spy.
 */
function createForm() {
  TestBed.configureTestingModule({
    providers: [{ provide: Contacts, useValue: { allContacts: signal([]), loadContacts: vi.fn() } }],
  });
  const FORM_FIXTURE = TestBed.createComponent(TaskForm);
  FORM_FIXTURE.detectChanges();
  const SUBMIT_SPY = vi.fn();
  FORM_FIXTURE.componentInstance.taskSubmitted.subscribe(SUBMIT_SPY);
  return { TASK_FORM: FORM_FIXTURE.componentInstance, SUBMIT_SPY };
}

const IMAGE: AttachmentData = { name: 'a.png', type: 'image/png', size: 3, data: 'AQID' };

const EDITED_TASK: TaskData = {
  id: 7, title: 'Edit me', description: null, dueDate: '2099-12-31', priority: 'low', category: 'user-story',
  status: 'todo', position: 1, assignedContactIds: [], subtasks: [], attachmentCount: 2,
};

describe('TaskForm', () => {
  it('does not submit without the required fields', async () => {
    const { TASK_FORM, SUBMIT_SPY } = createForm();
    await TASK_FORM.submitTask(new Event('submit'));
    expect(SUBMIT_SPY).not.toHaveBeenCalled();
  });

  it('submits the values with medium priority by default', async () => {
    const { TASK_FORM, SUBMIT_SPY } = createForm();
    TASK_FORM.taskModel.update((model) =>
      ({ ...model, title: ' Plan ', dueDate: '31/12/2099', category: 'user-story' }));
    await TASK_FORM.submitTask(new Event('submit'));
    expect(SUBMIT_SPY.mock.calls[0][0]).toMatchObject({ title: 'Plan', dueDate: '2099-12-31', priority: 'medium' });
  });

  it('submits the attachments of a new task', async () => {
    const { TASK_FORM, SUBMIT_SPY } = createForm();
    TASK_FORM.taskModel.update((model) =>
      ({ ...model, title: 'Plan', dueDate: '31/12/2099', category: 'user-story', attachments: [IMAGE] }));
    await TASK_FORM.submitTask(new Event('submit'));
    expect(SUBMIT_SPY.mock.calls[0][0].attachments).toEqual([IMAGE]);
  });

  it('disables Clear and Create Task while images are converting', () => {
    const FORM_FIXTURE = TestBed.createComponent(TaskForm);
    FORM_FIXTURE.detectChanges();
    const BUTTONS: HTMLButtonElement[] = Array.from(FORM_FIXTURE.nativeElement.querySelectorAll('.form-actions button'));
    expect(BUTTONS.map((button) => button.disabled)).toEqual([false, false]);
    FORM_FIXTURE.componentInstance['isUploading'].set(true);
    FORM_FIXTURE.detectChanges();
    expect(BUTTONS.map((button) => button.disabled)).toEqual([true, true]);
  });

  it('shows the picker for an edited task and sends no attachments while they are loading', async () => {
    const FORM_FIXTURE = TestBed.createComponent(TaskForm);
    FORM_FIXTURE.componentRef.setInput('editedTask', EDITED_TASK);
    FORM_FIXTURE.componentRef.setInput('attachmentStatus', 'loading');
    FORM_FIXTURE.detectChanges();
    const SUBMIT_SPY = vi.fn();
    FORM_FIXTURE.componentInstance.taskSubmitted.subscribe(SUBMIT_SPY);
    expect(FORM_FIXTURE.nativeElement.querySelectorAll('.loading-spinner').length).toBe(2);
    await FORM_FIXTURE.componentInstance.submitTask(new Event('submit'));
    expect(SUBMIT_SPY.mock.calls[0][0].attachments).toBeUndefined();
  });

  it('hides the picker when the images of an edited task could not be loaded', () => {
    const FORM_FIXTURE = TestBed.createComponent(TaskForm);
    FORM_FIXTURE.componentRef.setInput('editedTask', EDITED_TASK);
    FORM_FIXTURE.componentRef.setInput('attachmentStatus', 'failed');
    FORM_FIXTURE.detectChanges();
    expect(FORM_FIXTURE.nativeElement.querySelector('app-attachment-picker')).toBeNull();
  });

  it('counts the loaded images of an edited task for the limits', () => {
    const FORM_FIXTURE = TestBed.createComponent(TaskForm);
    FORM_FIXTURE.componentRef.setInput('editedTask', EDITED_TASK);
    FORM_FIXTURE.componentRef.setInput('loadedAttachments', [IMAGE, IMAGE]);
    FORM_FIXTURE.detectChanges();
    expect(FORM_FIXTURE.componentInstance.taskModel().attachments).toEqual([IMAGE, IMAGE]);
  });

  it('clears all fields', () => {
    const { TASK_FORM } = createForm();
    TASK_FORM.selectPriority('urgent');
    TASK_FORM.clearForm();
    expect(TASK_FORM.taskModel().priority).toBe('medium');
  });
});
