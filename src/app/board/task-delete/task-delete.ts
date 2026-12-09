import { Component, OutputEmitterRef, inject, input, output, signal } from '@angular/core';
import { TaskData } from '../../models/task-data';
import { Tasks } from '../../services/tasks';

@Component({
  selector: 'app-task-delete',
  styleUrl: './task-delete.scss',
  templateUrl: './task-delete.html',
})
export class TaskDelete {
  private readonly tasksService = inject(Tasks);
  readonly taskToDelete = input.required<TaskData>();
  readonly dialogClosed = output<void>();
  readonly taskDeleted = output<void>();
  readonly isClosing = signal(false);
  readonly isDeleting = signal(false);
  readonly hasError = signal(false);
  private pendingOutput: OutputEmitterRef<void> = this.dialogClosed;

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

  /** Emits the pending output once the closing animation has ended. */
  finishClosing(): void {
    if (this.isClosing()) this.pendingOutput.emit();
  }

  private startClosing(closeOutput: OutputEmitterRef<void>): void {
    this.pendingOutput = closeOutput;
    this.isClosing.set(true);
  }
}
