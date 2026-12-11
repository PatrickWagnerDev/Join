import { CdkTrapFocus } from '@angular/cdk/a11y';
import { Component, inject, input, output } from '@angular/core';
import { NewTaskData, TaskData } from '../../models/task-data';
import { Tasks } from '../../services/tasks';
import { TASK_ERROR_MESSAGES } from '../../shared/validators/task-validators';
import { TaskForm } from '../../task/task-form/task-form';
import { Dialog } from '../../shared/dialog';
import { Saver } from '../../shared/saver';

@Component({
  host: { '(document:keydown.escape)': 'closeOnEscape($event)' },
  imports: [CdkTrapFocus, TaskForm],
  selector: 'app-task-edit',
  styleUrl: './task-edit.scss',
  templateUrl: './task-edit.html',
})
export class TaskEdit extends Dialog {
  private readonly tasksService = inject(Tasks);
  readonly taskToEdit = input.required<TaskData>();
  readonly dialogClosed = output<void>();
  readonly taskUpdated = output<void>();
  private readonly saver = new Saver(TASK_ERROR_MESSAGES['saveFailed']);
  readonly isSaving = this.saver.isSaving;
  readonly saveErrorText = this.saver.errorText;

  /**
   * Saves the changed task and closes the dialog, or shows an error if saving fails.
   * @param changedFields - Values of the task form.
   */
  async saveTask(changedFields: NewTaskData): Promise<void> {
    const { id: TASK_ID, position: TASK_POSITION } = this.taskToEdit();
    const CHANGED_TASK = { ...changedFields, id: TASK_ID, position: TASK_POSITION };
    const IS_SAVED = await this.saver.runSave(() => this.tasksService.updateTask(CHANGED_TASK));
    if (IS_SAVED) this.startClosing(this.taskUpdated);
  }

  /** Starts closing the dialog without saving. */
  closeDialog(): void {
    this.startClosing(this.dialogClosed);
  }
}
