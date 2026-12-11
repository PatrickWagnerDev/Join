import {
  Component, ElementRef, OutputEmitterRef, afterNextRender, inject, input, output, signal, viewChild,
} from '@angular/core';
import { NewTaskData, TaskStatus } from '../../models/task-data';
import { Tasks } from '../../services/tasks';
import { TASK_ERROR_MESSAGES } from '../../shared/validators/task-validators';
import { TaskForm } from '../../task/task-form/task-form';

const OWN_ESCAPE_FIELDS = 'app-category-select, app-contact-select, app-subtask-editor';

@Component({
  imports: [TaskForm],
  selector: 'app-task-add',
  styleUrl: './task-add.scss',
  templateUrl: './task-add.html',
})
export class TaskAdd {
  private readonly tasksService = inject(Tasks);
  readonly initialStatus = input.required<TaskStatus>();
  readonly dialogClosed = output<void>();
  readonly taskCreated = output<void>();
  readonly isClosing = signal(false);
  readonly isSaving = signal(false);
  readonly saveErrorText = signal('');
  private pendingOutput: OutputEmitterRef<void> = this.dialogClosed;
  private readonly closeButton = viewChild.required<ElementRef<HTMLButtonElement>>('closeButton');

  constructor() {
    afterNextRender(() => this.closeButton().nativeElement.focus({ preventScroll: true }));
  }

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

  /**
   * Closes the overlay on escape, unless the key belongs to a dropdown or the subtask fields.
   * @param keyEvent - Escape key event of the overlay.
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
