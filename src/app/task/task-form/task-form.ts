import { Component, DestroyRef, OnInit, computed, effect, inject, input, linkedSignal, output, signal, untracked, viewChild } from '@angular/core';
import { FormField as FormFieldDirective, form, submit } from '@angular/forms/signals';
import { AttachmentData, AttachmentStatus } from '../../models/attachment-data';
import { NewTaskData, TaskCategory, TaskData, TaskPriority, TaskStatus } from '../../models/task-data';
import { Drafts } from '../../services/drafts';
import { getTodayIso, toDisplayDate, toIsoDate } from '../../shared/due-date';
import { FormField } from '../../shared/form-field/form-field';
import { TaskFormModel, taskSchema } from '../../shared/validators/task-validators';
import { AttachmentPicker } from './attachment-picker/attachment-picker';
import { CategorySelect } from './category-select/category-select';
import { ContactSelect } from './contact-select/contact-select';
import { SubtaskEditor } from './subtask-editor/subtask-editor';

const PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
  { value: 'urgent', label: 'Urgent' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

@Component({
  imports: [FormField, FormFieldDirective, AttachmentPicker, CategorySelect, ContactSelect, SubtaskEditor],
  selector: 'app-task-form',
  styleUrl: './task-form.scss',
  templateUrl: './task-form.html',
})
export class TaskForm implements OnInit {
  private readonly draftsService = inject(Drafts);
  private readonly destroyRef = inject(DestroyRef);
  readonly initialStatus = input<TaskStatus>('todo');
  readonly editedTask = input<TaskData | null>(null);
  readonly submitLabel = input('Create Task');
  readonly isSaving = input(false);
  readonly saveErrorText = input('');
  readonly isCancelable = input(false);
  readonly draftName = input('');
  readonly attachmentStatus = input<AttachmentStatus>('ready');
  readonly loadedAttachments = input<AttachmentData[] | null>(null);
  readonly taskSubmitted = output<NewTaskData>();
  readonly formCancelled = output<void>();
  readonly taskModel = linkedSignal<TaskFormModel>(() => this.toFormModel(this.editedTask()));
  readonly taskForm = form(this.taskModel, (path) => taskSchema(path, () => this.editedTask() !== null));
  protected readonly priorityOptions = PRIORITY_OPTIONS;
  protected readonly todayIso = getTodayIso();
  protected readonly isUploading = signal(false);
  protected readonly isAttachmentBusy = computed(() => this.isUploading() || this.attachmentStatus() === 'loading');
  protected readonly loadingCount = computed(() =>
    (this.attachmentStatus() === 'loading' ? this.editedTask()?.attachmentCount : 0) ?? 0);
  private readonly subtaskEditor = viewChild(SubtaskEditor);

  /** Takes over the images of the edited task as soon as they are loaded. */
  constructor() {
    effect(() => this.applyLoadedAttachments(this.loadedAttachments()));
  }

  /** Keeps the input of a named form while the privacy policy is open. */
  ngOnInit(): void {
    if (this.draftName()) this.draftsService.connectDraft(this.draftName(), this.taskModel, this.destroyRef);
  }

  /**
   * Validates the form and emits the new task values.
   * @param submitEvent - Submit event of the form.
   */
  async submitTask(submitEvent: Event): Promise<void> {
    submitEvent.preventDefault();
    await submit(this.taskForm, async () => {
      const CHOSEN_CATEGORY = this.taskModel().category;
      if (CHOSEN_CATEGORY) this.taskSubmitted.emit(this.buildTask(CHOSEN_CATEGORY));
      return null;
    });
  }

  /** Cancels a cancelable form, otherwise clears its fields. */
  protected discardForm(): void {
    if (this.isCancelable()) return this.formCancelled.emit();
    this.clearForm();
  }

  /** Resets all fields and the subtask editor. */
  clearForm(): void {
    this.taskForm().reset(this.toFormModel(null));
    this.subtaskEditor()?.resetEditor();
  }

  /**
   * Sets the priority.
   * @param priority - Chosen priority.
   */
  selectPriority(priority: TaskPriority): void {
    this.taskForm.priority().value.set(priority);
  }

  /**
   * Opens the native calendar with the typed date.
   * @param datePicker - Hidden date input.
   */
  openDatePicker(datePicker: HTMLInputElement): void {
    datePicker.value = toIsoDate(this.taskModel().dueDate) ?? '';
    datePicker.showPicker();
  }

  /**
   * Takes over the date picked in the calendar.
   * @param datePicker - Hidden date input.
   */
  applyPickedDate(datePicker: HTMLInputElement): void {
    if (!datePicker.value) return;
    const DUE_DATE_STATE = this.taskForm.dueDate();
    DUE_DATE_STATE.value.set(toDisplayDate(datePicker.value));
    DUE_DATE_STATE.markAsTouched();
  }

  /**
   * Builds the task from the form values.
   * @param category - Chosen category.
   * @returns Task without id and position.
   */
  private buildTask(category: TaskCategory): NewTaskData {
    const TASK_MODEL = this.taskModel();
    return {
      title: TASK_MODEL.title.trim(),
      description: TASK_MODEL.description.trim() || null,
      dueDate: toIsoDate(TASK_MODEL.dueDate) ?? '',
      priority: TASK_MODEL.priority,
      category,
      status: this.editedTask()?.status ?? this.initialStatus(),
      assignedContactIds: [...TASK_MODEL.assignedContactIds],
      subtasks: TASK_MODEL.subtasks.map(({ title, done }) => ({ title, done })),
      attachments: this.changedAttachments(),
    };
  }

  /**
   * Puts the loaded images of the edited task into the form.
   * @param loadedImages - Loaded images, or null while they are not available.
   */
  private applyLoadedAttachments(loadedImages: AttachmentData[] | null): void {
    if (!loadedImages) return;
    untracked(() => this.taskModel.update((model) => ({ ...model, attachments: [...loadedImages] })));
  }

  /**
   * Returns the images to save. An edited task keeps its saved images unless they were changed.
   * @returns The image list, or undefined to leave the saved images untouched.
   */
  private changedAttachments(): AttachmentData[] | undefined {
    if (this.attachmentStatus() !== 'ready') return undefined;
    const CURRENT_IMAGES = this.taskModel().attachments;
    const LOADED_IMAGES = this.loadedAttachments() ?? [];
    const IS_SAME = CURRENT_IMAGES.length === LOADED_IMAGES.length
      && CURRENT_IMAGES.every((image, index) => image === LOADED_IMAGES[index]);
    return IS_SAME && this.editedTask() ? undefined : [...CURRENT_IMAGES];
  }

  /**
   * Turns a task into form values.
   * @param task - Edited task, or null for a new one.
   * @returns Values of the form.
   */
  private toFormModel(task: TaskData | null): TaskFormModel {
    return {
      title: task?.title ?? '',
      description: task?.description ?? '',
      dueDate: task ? toDisplayDate(task.dueDate) : '',
      priority: task?.priority ?? 'medium',
      category: task?.category ?? '',
      assignedContactIds: task ? [...task.assignedContactIds] : [],
      subtasks: task ? task.subtasks.map(({ title, done }) => ({ title, done })) : [],
      attachments: [],
    };
  }
}
