import { CdkTrapFocus } from '@angular/cdk/a11y';
import { Component, ElementRef, OnInit, computed, inject, input, output, signal, viewChild } from '@angular/core';
import { AttachmentData, AttachmentStatus } from '../../models/attachment-data';
import { SubtaskData } from '../../models/subtask-data';
import { TaskData } from '../../models/task-data';
import { Attachments } from '../../services/attachments';
import { Contacts } from '../../services/contacts';
import { DetailFocus } from '../../services/overlays';
import { Tasks } from '../../services/tasks';
import { AttachmentThumbnails } from '../../shared/attachment-thumbnails/attachment-thumbnails';
import { getContactInitials } from '../../shared/contact-initials';
import { Dialog } from '../../shared/dialog';
import { toDisplayDate } from '../../shared/due-date';
import { downloadAttachment } from '../../shared/image-download';
import { CATEGORY_LABELS, PRIORITY_LABELS } from '../../shared/task-labels';
import { SubtaskRow } from './subtask-row/subtask-row';

@Component({
  imports: [AttachmentThumbnails, CdkTrapFocus, SubtaskRow],
  selector: 'app-task-detail',
  templateUrl: './task-detail.html',
  styleUrl: './task-detail.scss',
})
export class TaskDetail extends Dialog implements OnInit {
  private readonly tasksService = inject(Tasks);
  private readonly contactsService = inject(Contacts);
  private readonly attachmentsService = inject(Attachments);
  readonly task = input.required<TaskData>();
  readonly initialFocus = input<DetailFocus>('close');
  readonly detailClosed = output<void>();
  readonly editClicked = output<TaskData>();
  readonly deleteClicked = output<TaskData>();
  readonly isSaving = signal(false);
  readonly hasToggleError = signal(false);
  protected readonly attachmentStatus = signal<AttachmentStatus>('loading');
  protected readonly loadedAttachments = signal<AttachmentData[]>([]);
  protected readonly categoryLabel = computed(() => CATEGORY_LABELS[this.task().category]);
  protected readonly priorityLabel = computed(() => PRIORITY_LABELS[this.task().priority]);
  protected readonly displayDate = computed(() => toDisplayDate(this.task().dueDate));
  protected readonly assignedContacts = computed(() => this.contactsService.allContacts()
    .filter((contact) => this.task().assignedContactIds.includes(contact.id)));
  protected readonly loadingCount = computed(() =>
    (this.attachmentStatus() === 'loading' ? this.task().attachmentCount : 0));
  protected readonly getContactInitials = getContactInitials;
  private readonly editButton = viewChild.required<ElementRef<HTMLButtonElement>>('editButton');
  private readonly deleteButton = viewChild.required<ElementRef<HTMLButtonElement>>('deleteButton');

  /** Loads the images of the task while the detail is already open. */
  ngOnInit(): void {
    void this.loadAttachments();
  }

  /**
   * Downloads one of the shown images.
   * @param imageIndex - Position in the image list.
   */
  protected downloadImage(imageIndex: number): void {
    downloadAttachment(this.loadedAttachments()[imageIndex]);
  }

  /**
   * Saves the new done state of a subtask and resets the checkbox if saving fails.
   * @param subtask - Clicked subtask.
   * @param subtaskCheckbox - Checkbox of the subtask.
   */
  async toggleSubtask(subtask: SubtaskData, subtaskCheckbox: HTMLInputElement): Promise<void> {
    if (this.isSaving()) {
      subtaskCheckbox.checked = subtask.done;
      return;
    }
    this.isSaving.set(true);
    const IS_SAVED = await this.tasksService.toggleSubtask(subtask.id, !subtask.done);
    this.isSaving.set(false);
    this.hasToggleError.set(!IS_SAVED);
    if (!IS_SAVED) subtaskCheckbox.checked = subtask.done;
  }

  /**
   * Loads the images of the task, or skips loading if it has none.
   * @returns A promise that resolves when the images are loaded or loading failed.
   */
  private async loadAttachments(): Promise<void> {
    const { id: TASK_ID, attachmentCount: IMAGE_COUNT } = this.task();
    const LOADED_IMAGES = IMAGE_COUNT === 0 ? [] : await this.attachmentsService.loadAttachments(TASK_ID);
    if (!LOADED_IMAGES) return this.attachmentStatus.set('failed');
    this.loadedAttachments.set(LOADED_IMAGES);
    this.attachmentStatus.set('ready');
  }

  /** Focuses the button the detail was opened for. */
  protected override focusInitialButton(): void {
    const TARGET_BUTTONS = { close: this.closeButton(), edit: this.editButton(), delete: this.deleteButton() };
    TARGET_BUTTONS[this.initialFocus()].nativeElement.focus({ preventScroll: true });
  }

  /** Starts closing the detail. */
  closeDialog(): void {
    this.startClosing(this.detailClosed);
  }
}
