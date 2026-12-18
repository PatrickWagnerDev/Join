import { afterNextRender, Component, ElementRef, effect, inject, Injector, model, signal, viewChild } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { SubtaskDraft } from '../../../shared/validators/task-validators';

@Component({
  selector: 'app-subtask-editor',
  styleUrl: './subtask-editor.scss',
  templateUrl: './subtask-editor.html',
})
export class SubtaskEditor implements FormValueControl<SubtaskDraft[]> {
  readonly value = model<SubtaskDraft[]>([]);
  readonly draftTitle = signal('');
  readonly editingIndex = signal<number | null>(null);
  readonly editTitle = signal('');
  private readonly editInput = viewChild<ElementRef<HTMLInputElement>>('editInput');
  private readonly subtaskList = viewChild<ElementRef<HTMLUListElement>>('subtaskList');
  private readonly injector = inject(Injector);

  /** Moves the focus into the edit field when editing starts. */
  constructor() {
    effect(() => this.editInput()?.nativeElement.focus());
  }

  /** Adds the typed subtask and clears the input. */
  addSubtask(): void {
    const NEW_TITLE = this.draftTitle().trim();
    if (!NEW_TITLE) return;
    this.value.update((subtasks) => [...subtasks, { title: NEW_TITLE, done: false }]);
    this.draftTitle.set('');
    afterNextRender(() => this.scrollListToEnd(), { injector: this.injector });
  }

  /** Scrolls the subtask list to its last entry. */
  private scrollListToEnd(): void {
    const LIST_ELEMENT = this.subtaskList()?.nativeElement;
    if (LIST_ELEMENT) LIST_ELEMENT.scrollTop = LIST_ELEMENT.scrollHeight;
  }

  /**
   * Adds the subtask on enter without submitting the task form.
   * @param keyEvent - Enter key event.
   */
  addOnEnter(keyEvent: Event): void {
    keyEvent.preventDefault();
    this.addSubtask();
  }

  /**
   * Clears a typed draft and marks the escape key as used.
   * @param keyEvent - Escape key event of the draft input.
   */
  protected clearDraftOnEscape(keyEvent: Event): void {
    if (!this.draftTitle()) return;
    keyEvent.preventDefault();
    this.draftTitle.set('');
  }

  /**
   * Leaves the edit mode and marks the escape key as used.
   * @param keyEvent - Escape key event of the edit input.
   */
  protected cancelEditOnEscape(keyEvent: Event): void {
    keyEvent.preventDefault();
    this.editingIndex.set(null);
  }

  /** Clears the input and ends editing. */
  resetEditor(): void {
    this.draftTitle.set('');
    this.editingIndex.set(null);
  }

  /**
   * Starts editing a subtask.
   * @param subtaskIndex - Position in the list.
   */
  startEdit(subtaskIndex: number): void {
    this.editTitle.set(this.value()[subtaskIndex].title);
    this.editingIndex.set(subtaskIndex);
  }

  /** Saves the edited title, or deletes the subtask if the title is empty. */
  saveEdit(): void {
    const EDIT_INDEX = this.editingIndex();
    if (EDIT_INDEX === null) return;
    const CHANGED_TITLE = this.editTitle().trim();
    if (!CHANGED_TITLE) return this.deleteSubtask(EDIT_INDEX);
    this.value.update((subtasks) => subtasks.map((subtask, subtaskIndex) =>
      (subtaskIndex === EDIT_INDEX ? { ...subtask, title: CHANGED_TITLE } : subtask)));
    this.editingIndex.set(null);
  }

  /**
   * Saves the edit on enter without submitting the task form.
   * @param keyEvent - Enter key event.
   */
  saveOnEnter(keyEvent: Event): void {
    keyEvent.preventDefault();
    this.saveEdit();
  }

  /**
   * Removes a subtask from the list.
   * @param subtaskIndex - Position in the list.
   */
  deleteSubtask(subtaskIndex: number): void {
    this.value.update((subtasks) => subtasks.filter((subtask, index) => index !== subtaskIndex));
    this.editingIndex.set(null);
  }
}
