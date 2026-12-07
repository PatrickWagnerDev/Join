import { Component, ElementRef, computed, input, linkedSignal, output, signal, viewChild } from '@angular/core';
import { form, submit } from '@angular/forms/signals';
import { NewTaskData, TaskCategory, TaskData, TaskPriority, TaskStatus } from '../../models/task-data';
import { getTodayIso, toDisplayDate, toIsoDate } from '../../shared/due-date';
import { FormField } from '../../shared/form-field/form-field';
import { TaskFormModel, taskSchema } from '../../shared/validators/task-validators';

const PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
  { value: 'urgent', label: 'Urgent' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

const CATEGORY_OPTIONS: { value: TaskCategory; label: string }[] = [
  { value: 'technical-task', label: 'Technical Task' },
  { value: 'user-story', label: 'User Story' },
];

@Component({
  imports: [FormField],
  selector: 'app-task-form',
  styleUrl: './task-form.scss',
  templateUrl: './task-form.html',
  host: { '(document:click)': 'closeOnOutsideClick($event)' },
})
export class TaskForm {
  readonly initialStatus = input<TaskStatus>('todo');
  readonly editedTask = input<TaskData | null>(null);
  readonly submitLabel = input('Create Task');
  readonly isSaving = input(false);
  readonly saveErrorText = input('');
  readonly taskSubmitted = output<NewTaskData>();
  readonly taskModel = linkedSignal<TaskFormModel>(() => this.toFormModel(this.editedTask()));
  readonly taskForm = form(this.taskModel, taskSchema);
  readonly isCategoryOpen = signal(false);
  readonly categoryLabel = computed(() => this.findCategoryLabel(this.taskModel().category));
  protected readonly priorityOptions = PRIORITY_OPTIONS;
  protected readonly categoryOptions = CATEGORY_OPTIONS;
  protected readonly todayIso = getTodayIso();
  private readonly categorySelect = viewChild<ElementRef<HTMLElement>>('categorySelect');

  async submitTask(submitEvent: Event): Promise<void> {
    submitEvent.preventDefault();
    this.isCategoryOpen.set(false);
    await submit(this.taskForm, async () => {
      this.taskSubmitted.emit(this.buildTask());
      return null;
    });
  }

  clearForm(): void {
    this.isCategoryOpen.set(false);
    this.taskForm().reset(this.toFormModel(null));
  }

  selectPriority(priority: TaskPriority): void {
    this.taskForm.priority().value.set(priority);
  }

  toggleCategoryList(): void {
    if (this.isCategoryOpen()) this.closeCategoryList();
    else this.isCategoryOpen.set(true);
  }

  selectCategory(category: TaskCategory): void {
    this.taskForm.category().value.set(category);
    this.closeCategoryList();
  }

  closeCategoryList(): void {
    if (!this.isCategoryOpen()) return;
    this.isCategoryOpen.set(false);
    this.taskForm.category().markAsTouched();
  }

  closeOnOutsideClick(clickEvent: MouseEvent): void {
    const SELECT_ELEMENT = this.categorySelect()?.nativeElement;
    if (SELECT_ELEMENT?.contains(clickEvent.target as Node)) return;
    this.closeCategoryList();
  }

  hasCategoryError(): boolean {
    const CATEGORY_STATE = this.taskForm.category();
    return CATEGORY_STATE.invalid() && CATEGORY_STATE.touched();
  }

  openDatePicker(datePicker: HTMLInputElement): void {
    datePicker.value = toIsoDate(this.taskModel().dueDate) ?? '';
    datePicker.showPicker();
  }

  applyPickedDate(datePicker: HTMLInputElement): void {
    if (!datePicker.value) return;
    const DUE_DATE_STATE = this.taskForm.dueDate();
    DUE_DATE_STATE.value.set(toDisplayDate(datePicker.value));
    DUE_DATE_STATE.markAsTouched();
  }

  private findCategoryLabel(category: TaskCategory | ''): string {
    const CATEGORY_OPTION = CATEGORY_OPTIONS.find((option) => option.value === category);
    return CATEGORY_OPTION?.label ?? 'Select task category';
  }

  private buildTask(): NewTaskData {
    const TASK_MODEL = this.taskModel();
    return {
      title: TASK_MODEL.title.trim(),
      description: TASK_MODEL.description.trim() || null,
      dueDate: toIsoDate(TASK_MODEL.dueDate) ?? '',
      priority: TASK_MODEL.priority,
      category: TASK_MODEL.category as TaskCategory,
      status: this.editedTask()?.status ?? this.initialStatus(),
      assignedContactIds: [...TASK_MODEL.assignedContactIds],
      subtasks: TASK_MODEL.subtasks.map(({ title, done }) => ({ title, done })),
    };
  }

  private toFormModel(task: TaskData | null): TaskFormModel {
    return {
      title: task?.title ?? '',
      description: task?.description ?? '',
      dueDate: task ? toDisplayDate(task.dueDate) : '',
      priority: task?.priority ?? 'medium',
      category: task?.category ?? '',
      assignedContactIds: task ? [...task.assignedContactIds] : [],
      subtasks: task ? task.subtasks.map(({ title, done }) => ({ title, done })) : [],
    };
  }
}
