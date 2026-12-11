import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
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

  it('clears all fields', () => {
    const { TASK_FORM } = createForm();
    TASK_FORM.selectPriority('urgent');
    TASK_FORM.clearForm();
    expect(TASK_FORM.taskModel().priority).toBe('medium');
  });
});
