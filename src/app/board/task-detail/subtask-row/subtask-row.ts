import {
  Component, ElementRef, Injector, afterNextRender, effect, inject, input, signal, viewChild,
} from '@angular/core';
import { SubtaskData } from '../../../models/subtask-data';
import { Tasks } from '../../../services/tasks';
import { Toasts } from '../../../services/toasts';

@Component({
  host: { '[class.is-editing]': 'isEditing()' },
  selector: 'app-subtask-row',
  styleUrl: './subtask-row.scss',
  templateUrl: './subtask-row.html',
})
export class SubtaskRow {
  private readonly tasksService = inject(Tasks);
  private readonly toastsService = inject(Toasts);
  private readonly injector = inject(Injector);
  readonly subtask = input.required<SubtaskData>();
  readonly isEditing = signal(false);
  readonly isSaving = signal(false);
  readonly editTitle = signal('');
  readonly saveErrorText = signal('');
  private readonly editInput = viewChild<ElementRef<HTMLInputElement>>('editInput');
  private readonly editButton = viewChild<ElementRef<HTMLButtonElement>>('editButton');

  /** Moves the focus into the edit field when editing starts. */
  constructor() {
    effect(() => this.editInput()?.nativeElement.focus());
  }

  /** Shows the input field with the current title. */
  startEdit(): void {
    this.editTitle.set(this.subtask().title);
    this.isEditing.set(true);
  }

  /** Leaves the edit mode and moves the focus back to the edit button. */
  cancelEdit(): void {
    this.isEditing.set(false);
    afterNextRender(() => this.editButton()?.nativeElement.focus(), { injector: this.injector });
  }

  /**
   * Cancels the edit mode and marks the escape key as used.
   * @param keyEvent - Escape key event of the edit input.
   */
  protected cancelEditOnEscape(keyEvent: Event): void {
    keyEvent.preventDefault();
    this.cancelEdit();
  }

  /** Saves the new title, an empty title deletes the subtask. */
  async saveEdit(): Promise<void> {
    const CHANGED_TITLE = this.editTitle().trim();
    if (!CHANGED_TITLE) return this.deleteSubtask();
    const IS_SAVED = await this.applyChange(
      () => this.tasksService.renameSubtask(this.subtask().id, CHANGED_TITLE), 'Subtask successfully updated');
    if (IS_SAVED) this.cancelEdit();
  }

  /** Deletes the subtask. */
  async deleteSubtask(): Promise<void> {
    await this.applyChange(
      () => this.tasksService.deleteSubtask(this.subtask().id), 'Subtask successfully deleted');
  }

  /**
   * Runs a change and shows a toast or an error.
   * @param runChange - Saves the change.
   * @param successText - Toast text after saving.
   * @returns True if saving succeeded.
   */
  private async applyChange(runChange: () => Promise<boolean>, successText: string): Promise<boolean> {
    this.isSaving.set(true);
    const IS_SAVED = await runChange();
    this.isSaving.set(false);
    this.saveErrorText.set(IS_SAVED ? '' : 'Subtask could not be saved.');
    if (IS_SAVED) this.toastsService.showToast(successText);
    return IS_SAVED;
  }
}
