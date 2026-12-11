import { Component, ElementRef, computed, inject, input, model, output, signal } from '@angular/core';
import { FormValueControl, ValidationError } from '@angular/forms/signals';
import { TaskCategory } from '../../../models/task-data';

const CATEGORY_OPTIONS: { value: TaskCategory; label: string }[] = [
  { value: 'technical-task', label: 'Technical Task' },
  { value: 'user-story', label: 'User Story' },
];

@Component({
  selector: 'app-category-select',
  styleUrl: './category-select.scss',
  templateUrl: './category-select.html',
  host: { '(document:click)': 'closeOnOutsideClick($event)', '(keydown.escape)': 'closeListOnEscape($event)' },
})
export class CategorySelect implements FormValueControl<TaskCategory | ''> {
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly value = model<TaskCategory | ''>('');
  readonly touched = input(false);
  readonly invalid = input(false);
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  readonly touch = output<void>();
  readonly isOpen = signal(false);
  readonly selectedLabel = computed(() => this.findLabel(this.value()));
  protected readonly categoryOptions = CATEGORY_OPTIONS;

  toggleList(): void {
    if (this.isOpen()) this.closeList();
    else this.isOpen.set(true);
  }

  selectCategory(category: TaskCategory): void {
    this.value.set(category);
    this.closeList();
  }

  closeList(): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.touch.emit();
  }

  /**
   * Closes the open list and marks the escape key as used.
   * @param keyEvent - Escape key event of the dropdown.
   */
  protected closeListOnEscape(keyEvent: Event): void {
    if (!this.isOpen()) return;
    keyEvent.preventDefault();
    this.closeList();
  }

  closeOnOutsideClick(clickEvent: MouseEvent): void {
    if (this.hostElement.nativeElement.contains(clickEvent.target as Node)) return;
    this.closeList();
  }

  hasError(): boolean {
    return this.invalid() && this.touched();
  }

  private findLabel(category: TaskCategory | ''): string {
    const CATEGORY_OPTION = CATEGORY_OPTIONS.find((option) => option.value === category);
    return CATEGORY_OPTION?.label ?? 'Select task category';
  }
}
