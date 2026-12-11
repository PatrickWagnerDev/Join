import { CdkTrapFocus } from '@angular/cdk/a11y';
import {
  Component, ElementRef, afterNextRender, computed, inject, input, output, signal, viewChild,
} from '@angular/core';
import { SubtaskData } from '../../models/subtask-data';
import { TaskData } from '../../models/task-data';
import { Contacts } from '../../services/contacts';
import { DetailFocus } from '../../services/overlays';
import { Tasks } from '../../services/tasks';
import { getContactInitials } from '../../shared/contact-initials';
import { toDisplayDate } from '../../shared/due-date';
import { CATEGORY_LABELS, PRIORITY_LABELS } from '../../shared/task-labels';
import { SubtaskRow } from './subtask-row/subtask-row';

@Component({
  host: { '(document:keydown.escape)': 'closeOnEscape($event)' },
  imports: [CdkTrapFocus, SubtaskRow],
  selector: 'app-task-detail',
  templateUrl: './task-detail.html',
  styleUrl: './task-detail.scss',
})
export class TaskDetail {
  private readonly tasksService = inject(Tasks);
  private readonly contactsService = inject(Contacts);
  readonly task = input.required<TaskData>();
  readonly initialFocus = input<DetailFocus>('close');
  readonly detailClosed = output<void>();
  readonly editClicked = output<TaskData>();
  readonly deleteClicked = output<TaskData>();
  readonly isClosing = signal(false);
  readonly isSaving = signal(false);
  readonly hasToggleError = signal(false);
  protected readonly categoryLabel = computed(() => CATEGORY_LABELS[this.task().category]);
  protected readonly priorityLabel = computed(() => PRIORITY_LABELS[this.task().priority]);
  protected readonly displayDate = computed(() => toDisplayDate(this.task().dueDate));
  protected readonly assignedContacts = computed(() => this.contactsService.allContacts()
    .filter((contact) => this.task().assignedContactIds.includes(contact.id)));
  protected readonly getContactInitials = getContactInitials;
  private readonly closeButton = viewChild.required<ElementRef<HTMLButtonElement>>('closeButton');
  private readonly editButton = viewChild.required<ElementRef<HTMLButtonElement>>('editButton');
  private readonly deleteButton = viewChild.required<ElementRef<HTMLButtonElement>>('deleteButton');

  constructor() {
    afterNextRender(() => this.focusInitialButton());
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

  private focusInitialButton(): void {
    const TARGET_BUTTONS = { close: this.closeButton(), edit: this.editButton(), delete: this.deleteButton() };
    TARGET_BUTTONS[this.initialFocus()].nativeElement.focus({ preventScroll: true });
  }

  /** Starts the closing animation. */
  closeDetail(): void {
    this.isClosing.set(true);
  }

  /**
   * Closes the detail on escape, unless a subtask field has already used the key.
   * @param keyEvent - Escape key event of the document.
   */
  closeOnEscape(keyEvent: Event): void {
    if (keyEvent.defaultPrevented) return;
    this.closeDetail();
  }

  /** Tells the board to remove the overlay once the closing animation has ended. */
  finishClosing(): void {
    if (this.isClosing()) this.detailClosed.emit();
  }
}
