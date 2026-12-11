import { Component, computed, input, model, output } from '@angular/core';
import { FormValueControl, ValidationError } from '@angular/forms/signals';
import { TaskCategory } from '../../../models/task-data';
import { Dropdown } from '../../../shared/dropdown';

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
export class CategorySelect extends Dropdown implements FormValueControl<TaskCategory | ''> {
  readonly value = model<TaskCategory | ''>('');
  readonly touched = input(false);
  readonly invalid = input(false);
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  readonly touch = output<void>();
  readonly selectedLabel = computed(() => this.findLabel(this.value()));
  protected readonly categoryOptions = CATEGORY_OPTIONS;

  /**
   * Sets the category and closes the list.
   * @param category - Chosen category.
   */
  selectCategory(category: TaskCategory): void {
    this.value.set(category);
    this.closeList();
  }

  /**
   * Checks whether the error should be shown.
   * @returns True if the touched field is invalid.
   */
  hasError(): boolean {
    return this.invalid() && this.touched();
  }

  /** Marks the field as touched. */
  protected handleClosed(): void {
    this.touch.emit();
  }

  /**
   * Gets the text of the dropdown button.
   * @param category - Chosen category or an empty value.
   * @returns Label of the category or the placeholder.
   */
  private findLabel(category: TaskCategory | ''): string {
    const CATEGORY_OPTION = CATEGORY_OPTIONS.find((option) => option.value === category);
    return CATEGORY_OPTION?.label ?? 'Select task category';
  }
}
