import { CdkTrapFocus } from '@angular/cdk/a11y';
import { Component, inject, input, output, signal } from '@angular/core';
import { TaskData } from '../../models/task-data';
import { Tasks } from '../../services/tasks';
import { Dialog } from '../../shared/dialog';

@Component({
  host: { '(document:keydown.escape)': 'closeOnEscape($event)' },
  imports: [CdkTrapFocus],
  selector: 'app-task-delete',
  styleUrl: './task-delete.scss',
  templateUrl: './task-delete.html',
})
export class TaskDelete extends Dialog {
  private readonly tasksService = inject(Tasks);
  readonly taskToDelete = input.required<TaskData>();
  readonly dialogClosed = output<void>();
  readonly taskDeleted = output<void>();
  readonly isDeleting = signal(false);
  readonly hasError = signal(false);

  /** Deletes the task and closes the dialog, or shows an error if deleting fails. */
  async confirmDelete(): Promise<void> {
    this.isDeleting.set(true);
    const IS_DELETED = await this.tasksService.deleteTask(this.taskToDelete().id);
    this.isDeleting.set(false);
    if (!IS_DELETED) return this.hasError.set(true);
    this.startClosing(this.taskDeleted);
  }

  /** Starts closing the dialog without deleting. */
  closeDialog(): void {
    this.startClosing(this.dialogClosed);
  }
}
