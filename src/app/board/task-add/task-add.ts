import { CdkTrapFocus } from '@angular/cdk/a11y';
import { Component, inject, input, output, signal } from '@angular/core';
import { NewTaskData, TaskStatus } from '../../models/task-data';
import { Tasks } from '../../services/tasks';
import { TASK_ERROR_MESSAGES } from '../../shared/validators/task-validators';
import { TaskForm } from '../../task/task-form/task-form';
import { Dialog } from '../../shared/dialog';

@Component({
  host: { '(document:keydown.escape)': 'closeOnEscape($event)' },
  imports: [CdkTrapFocus, TaskForm],
  selector: 'app-task-add',
  styleUrl: './task-add.scss',
  templateUrl: './task-add.html',
})
export class TaskAdd extends Dialog {
  private readonly tasksService = inject(Tasks);
  readonly initialStatus = input.required<TaskStatus>();
  readonly dialogClosed = output<void>();
  readonly taskCreated = output<void>();
  readonly isSaving = signal(false);
  readonly saveErrorText = signal('');

  /**
   * Saves the new task and closes the overlay, or shows an error if saving fails.
   * @param newTask - Values of the task form, including the preset status.
   */
  async saveTask(newTask: NewTaskData): Promise<void> {
    this.isSaving.set(true);
    this.saveErrorText.set('');
    const IS_SAVED = await this.tasksService.createTask(newTask);
    this.isSaving.set(false);
    if (!IS_SAVED) return this.saveErrorText.set(TASK_ERROR_MESSAGES['saveFailed']);
    this.startClosing(this.taskCreated);
  }

  /** Starts closing the overlay without saving, unless the task is being saved. */
  closeDialog(): void {
    if (this.isSaving()) return;
    this.startClosing(this.dialogClosed);
  }
}
