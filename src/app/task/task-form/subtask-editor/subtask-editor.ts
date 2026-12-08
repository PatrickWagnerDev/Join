import { Component, ElementRef, effect, model, signal, viewChild } from '@angular/core';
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

  constructor() {
    effect(() => this.editInput()?.nativeElement.focus());
  }

  addSubtask(): void {
    const NEW_TITLE = this.draftTitle().trim();
    if (!NEW_TITLE) return;
    this.value.update((subtasks) => [...subtasks, { title: NEW_TITLE, done: false }]);
    this.draftTitle.set('');
  }

  addOnEnter(keyEvent: Event): void {
    keyEvent.preventDefault();
    this.addSubtask();
  }

  resetEditor(): void {
    this.draftTitle.set('');
    this.editingIndex.set(null);
  }

  startEdit(subtaskIndex: number): void {
    this.editTitle.set(this.value()[subtaskIndex].title);
    this.editingIndex.set(subtaskIndex);
  }

  saveEdit(): void {
    const EDIT_INDEX = this.editingIndex();
    if (EDIT_INDEX === null) return;
    const CHANGED_TITLE = this.editTitle().trim();
    if (!CHANGED_TITLE) return this.deleteSubtask(EDIT_INDEX);
    this.value.update((subtasks) => subtasks.map((subtask, subtaskIndex) =>
      (subtaskIndex === EDIT_INDEX ? { ...subtask, title: CHANGED_TITLE } : subtask)));
    this.editingIndex.set(null);
  }

  saveOnEnter(keyEvent: Event): void {
    keyEvent.preventDefault();
    this.saveEdit();
  }

  deleteSubtask(subtaskIndex: number): void {
    this.value.update((subtasks) => subtasks.filter((_, index) => index !== subtaskIndex));
    this.editingIndex.set(null);
  }
}
