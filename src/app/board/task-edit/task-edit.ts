import {
  Component, ElementRef, OutputEmitterRef, afterNextRender, inject, input, output, signal, viewChild,
} from '@angular/core';
import { NewTaskData, TaskData } from '../../models/task-data';
import { Tasks } from '../../services/tasks';
import { TASK_ERROR_MESSAGES } from '../../shared/validators/task-validators';
import { TaskForm } from '../../task/task-form/task-form';

const OWN_ESCAPE_FIELDS = 'app-category-select, app-contact-select, app-subtask-editor';

@Component({
  imports: [TaskForm],
  selector: 'app-task-edit',
  styleUrl: './task-edit.scss',
  templateUrl: './task-edit.html',
})
export class TaskEdit {
  private readonly tasksService = inject(Tasks);
  readonly taskToEdit = input.required<TaskData>();
  readonly dialogClosed = output<void>();
  readonly taskUpdated = output<void>();
  readonly isClosing = signal(false);
  readonly isSaving = signal(false);
  readonly saveErrorText = signal('');
  private pendingOutput: OutputEmitterRef<void> = this.dialogClosed;
  private readonly closeButton = viewChild.required<ElementRef<HTMLButtonElement>>('closeButton');

  constructor() {
    afterNextRender(() => this.closeButton().nativeElement.focus({ preventScroll: true }));
  }

  /**
   * Saves the changed task and closes the dialog, or shows an error if saving fails.
   * @param changedFields - Values of the task form.
   */
  async saveTask(changedFields: NewTaskData): Promise<void> {
    this.isSaving.set(true);
    this.saveErrorText.set('');
    const { id: TASK_ID, position: TASK_POSITION } = this.taskToEdit();
    const IS_SAVED = await this.tasksService.updateTask({ ...changedFields, id: TASK_ID, position: TASK_POSITION });
    this.isSaving.set(false);
    if (!IS_SAVED) return this.saveErrorText.set(TASK_ERROR_MESSAGES['saveFailed']);
    this.startClosing(this.taskUpdated);
  }

  /** Starts closing the dialog without saving. */
  closeDialog(): void {
    this.startClosing(this.dialogClosed);
  }

  /**
   * Closes the dialog on escape, unless the key belongs to a dropdown or the subtask fields.
   * @param keyEvent - Escape key event of the dialog.
   */
  closeOnEscape(keyEvent: Event): void {
    const KEY_TARGET = keyEvent.target;
    if (KEY_TARGET instanceof Element && KEY_TARGET.closest(OWN_ESCAPE_FIELDS)) return;
    this.closeDialog();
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
