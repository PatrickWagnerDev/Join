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

  selectCategory(category: TaskCategory): void {
    this.value.set(category);
    this.closeList();
  }

  hasError(): boolean {
    return this.invalid() && this.touched();
  }

  /** Marks the field as touched. */
  protected handleClosed(): void {
    this.touch.emit();
  }

  private findLabel(category: TaskCategory | ''): string {
    const CATEGORY_OPTION = CATEGORY_OPTIONS.find((option) => option.value === category);
    return CATEGORY_OPTION?.label ?? 'Select task category';
  }
}
