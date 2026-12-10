import { TestBed } from '@angular/core/testing';
import { TaskData } from '../../models/task-data';
import { Tasks } from '../../services/tasks';
import { TaskDelete } from './task-delete';

const TEST_TASK: TaskData = {
  id: 7,
  title: 'Kochwelt Page',
  description: null,
  dueDate: '2026-12-20',
  priority: 'medium',
  category: 'user-story',
  status: 'todo',
  position: 1,
  assignedContactIds: [],
  subtasks: [],
};

function createDelete(isDeleted = true) {
  const DELETE_SPY = vi.fn().mockResolvedValue(isDeleted);
  TestBed.configureTestingModule({ providers: [{ provide: Tasks, useValue: { deleteTask: DELETE_SPY } }] });
  const DELETE_FIXTURE = TestBed.createComponent(TaskDelete);
  DELETE_FIXTURE.componentRef.setInput('taskToDelete', TEST_TASK);
  DELETE_FIXTURE.detectChanges();
  return { DELETE_FIXTURE, DELETE_SPY, DIALOG: DELETE_FIXTURE.componentInstance };
}

describe('TaskDelete', () => {
  it('asks for confirmation with the task title', () => {
    const { DELETE_FIXTURE } = createDelete();
    expect(DELETE_FIXTURE.nativeElement.textContent).toContain('Kochwelt Page');
  });

  it('deletes the task and starts closing', async () => {
    const { DIALOG, DELETE_SPY } = createDelete();
    const DELETED_SPY = vi.fn();
    DIALOG.taskDeleted.subscribe(DELETED_SPY);
    await DIALOG.confirmDelete();
    DIALOG.finishClosing();
    expect(DELETE_SPY).toHaveBeenCalledWith(7);
    expect(DELETED_SPY).toHaveBeenCalledTimes(1);
  });

  it('shows an error and stays open if deleting fails', async () => {
    const { DIALOG, DELETE_FIXTURE } = createDelete(false);
    await DIALOG.confirmDelete();
    DELETE_FIXTURE.detectChanges();
    expect(DIALOG.isClosing()).toBe(false);
    expect(DELETE_FIXTURE.nativeElement.textContent).toContain('Task could not be deleted');
  });

  it('focuses the close button when it opens', async () => {
    const { DELETE_FIXTURE } = createDelete();
    await DELETE_FIXTURE.whenStable();
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Close');
  });

  it('closes on escape without deleting', () => {
    const { DIALOG, DELETE_FIXTURE, DELETE_SPY } = createDelete();
    const SECTION_ELEMENT: HTMLElement = DELETE_FIXTURE.nativeElement.querySelector('.delete-dialog');
    SECTION_ELEMENT.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(DIALOG.isClosing()).toBe(true);
    expect(DELETE_SPY).not.toHaveBeenCalled();
  });

  it('closes without deleting on cancel', () => {
    const { DIALOG, DELETE_SPY } = createDelete();
    const CLOSED_SPY = vi.fn();
    DIALOG.dialogClosed.subscribe(CLOSED_SPY);
    DIALOG.closeDialog();
    DIALOG.finishClosing();
    expect(CLOSED_SPY).toHaveBeenCalledTimes(1);
    expect(DELETE_SPY).not.toHaveBeenCalled();
  });
});
