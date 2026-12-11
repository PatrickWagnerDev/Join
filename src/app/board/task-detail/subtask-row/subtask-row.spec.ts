import { TestBed } from '@angular/core/testing';
import { Tasks } from '../../../services/tasks';
import { SubtaskRow } from './subtask-row';

/**
 * Creates a subtask row with a mocked task service.
 * @param isSaved - Result of the service calls.
 * @returns The fixture, the spies and the component.
 */
function createRow(isSaved = true) {
  const RENAME_SPY = vi.fn().mockResolvedValue(isSaved);
  const DELETE_SPY = vi.fn().mockResolvedValue(isSaved);
  TestBed.configureTestingModule({
    providers: [{ provide: Tasks, useValue: { renameSubtask: RENAME_SPY, deleteSubtask: DELETE_SPY } }],
  });
  const ROW_FIXTURE = TestBed.createComponent(SubtaskRow);
  ROW_FIXTURE.componentRef.setInput('subtask', { id: 4, title: 'Start page', done: false });
  ROW_FIXTURE.detectChanges();
  return { ROW_FIXTURE, RENAME_SPY, DELETE_SPY, SUBTASK_ROW_COMPONENT: ROW_FIXTURE.componentInstance };
}

describe('SubtaskRow', () => {
  it('shows the input with the title after clicking the pencil', () => {
    const { ROW_FIXTURE } = createRow();
    ROW_FIXTURE.nativeElement.querySelector('[aria-label="Edit subtask Start page"]').click();
    ROW_FIXTURE.detectChanges();
    expect(ROW_FIXTURE.nativeElement.querySelector('input').value).toBe('Start page');
  });

  it('saves the trimmed title and leaves the edit mode', async () => {
    const { SUBTASK_ROW_COMPONENT, RENAME_SPY } = createRow();
    SUBTASK_ROW_COMPONENT.startEdit();
    SUBTASK_ROW_COMPONENT.editTitle.set('  New title ');
    await SUBTASK_ROW_COMPONENT.saveEdit();
    expect(RENAME_SPY).toHaveBeenCalledWith(4, 'New title');
    expect(SUBTASK_ROW_COMPONENT.isEditing()).toBe(false);
  });

  it('deletes the subtask if the title is empty', async () => {
    const { SUBTASK_ROW_COMPONENT, DELETE_SPY, RENAME_SPY } = createRow();
    SUBTASK_ROW_COMPONENT.startEdit();
    SUBTASK_ROW_COMPONENT.editTitle.set('   ');
    await SUBTASK_ROW_COMPONENT.saveEdit();
    expect(DELETE_SPY).toHaveBeenCalledWith(4);
    expect(RENAME_SPY).not.toHaveBeenCalled();
  });

  it('shows an error and stays in edit mode if saving fails', async () => {
    const { SUBTASK_ROW_COMPONENT } = createRow(false);
    SUBTASK_ROW_COMPONENT.startEdit();
    await SUBTASK_ROW_COMPONENT.saveEdit();
    expect(SUBTASK_ROW_COMPONENT.saveErrorText()).toBe('Subtask could not be saved.');
    expect(SUBTASK_ROW_COMPONENT.isEditing()).toBe(true);
  });
});
