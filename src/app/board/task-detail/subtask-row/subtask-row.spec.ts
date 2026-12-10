import { TestBed } from '@angular/core/testing';
import { Tasks } from '../../../services/tasks';
import { SubtaskRow } from './subtask-row';

function createRow(isSaved = true) {
  const RENAME_SPY = vi.fn().mockResolvedValue(isSaved);
  const DELETE_SPY = vi.fn().mockResolvedValue(isSaved);
  TestBed.configureTestingModule({
    providers: [{ provide: Tasks, useValue: { renameSubtask: RENAME_SPY, deleteSubtask: DELETE_SPY } }],
  });
  const ROW_FIXTURE = TestBed.createComponent(SubtaskRow);
  ROW_FIXTURE.componentRef.setInput('subtask', { id: 4, title: 'Start page', done: false });
  ROW_FIXTURE.detectChanges();
  return { ROW_FIXTURE, RENAME_SPY, DELETE_SPY, ROW: ROW_FIXTURE.componentInstance };
}

describe('SubtaskRow', () => {
  it('shows the input with the title after clicking the pencil', () => {
    const { ROW_FIXTURE } = createRow();
    ROW_FIXTURE.nativeElement.querySelector('[aria-label="Edit subtask Start page"]').click();
    ROW_FIXTURE.detectChanges();
    expect(ROW_FIXTURE.nativeElement.querySelector('input').value).toBe('Start page');
  });

  it('saves the trimmed title and leaves the edit mode', async () => {
    const { ROW, RENAME_SPY } = createRow();
    ROW.startEdit();
    ROW.editTitle.set('  New title ');
    await ROW.saveEdit();
    expect(RENAME_SPY).toHaveBeenCalledWith(4, 'New title');
    expect(ROW.isEditing()).toBe(false);
  });

  it('deletes the subtask if the title is empty', async () => {
    const { ROW, DELETE_SPY, RENAME_SPY } = createRow();
    ROW.startEdit();
    ROW.editTitle.set('   ');
    await ROW.saveEdit();
    expect(DELETE_SPY).toHaveBeenCalledWith(4);
    expect(RENAME_SPY).not.toHaveBeenCalled();
  });

  it('shows an error and stays in edit mode if saving fails', async () => {
    const { ROW } = createRow(false);
    ROW.startEdit();
    await ROW.saveEdit();
    expect(ROW.saveErrorText()).toBe('Subtask could not be saved.');
    expect(ROW.isEditing()).toBe(true);
  });
});
