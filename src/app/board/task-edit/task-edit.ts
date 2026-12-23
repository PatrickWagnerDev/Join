import { CdkTrapFocus } from '@angular/cdk/a11y';
import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { AttachmentData, AttachmentStatus } from '../../models/attachment-data';
import { NewTaskData, TaskData } from '../../models/task-data';
import { Attachments } from '../../services/attachments';
import { Tasks } from '../../services/tasks';
import { Toasts } from '../../services/toasts';
import { TASK_ERROR_MESSAGES } from '../../shared/validators/task-validators';
import { TaskForm } from '../../task/task-form/task-form';
import { Dialog } from '../../shared/dialog';
import { Saver } from '../../shared/saver';

@Component({
  imports: [CdkTrapFocus, TaskForm],
  selector: 'app-task-edit',
  styleUrl: './task-edit.scss',
  templateUrl: './task-edit.html',
})
export class TaskEdit extends Dialog implements OnInit {
  private readonly tasksService = inject(Tasks);
  private readonly attachmentsService = inject(Attachments);
  private readonly toastsService = inject(Toasts);
  readonly taskToEdit = input.required<TaskData>();
  readonly dialogClosed = output<void>();
  readonly taskUpdated = output<void>();
  private readonly saver = new Saver(TASK_ERROR_MESSAGES['saveFailed']);
  readonly isSaving = this.saver.isSaving;
  readonly saveErrorText = this.saver.errorText;
  readonly attachmentStatus = signal<AttachmentStatus>('loading');
  readonly loadedAttachments = signal<AttachmentData[] | null>(null);

  /** Loads the images of the task while the dialog is already open. */
  ngOnInit(): void {
    void this.loadAttachments();
  }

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

  /**
   * Loads the images of the task, or skips loading if it has none.
   * @returns A promise that resolves when the images are loaded or loading failed.
   */
  private async loadAttachments(): Promise<void> {
    const { id: TASK_ID, attachmentCount: IMAGE_COUNT } = this.taskToEdit();
    const LOADED_IMAGES = IMAGE_COUNT === 0 ? [] : await this.attachmentsService.loadAttachments(TASK_ID);
    if (!LOADED_IMAGES) return this.failLoading();
    this.loadedAttachments.set(LOADED_IMAGES);
    this.attachmentStatus.set('ready');
  }

  /** Marks the images as not loaded and tells that the task can still be changed. */
  private failLoading(): void {
    this.attachmentStatus.set('failed');
    this.toastsService.showErrorToast('The images could not be loaded!',
      'You can still change the task, its images stay as they are.');
  }

  /** Starts closing the dialog without saving. */
  closeDialog(): void {
    this.startClosing(this.dialogClosed);
  }
}
