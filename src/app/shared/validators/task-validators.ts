import { SchemaPathTree, ValidationError, validate } from '@angular/forms/signals';
import { AttachmentData } from '../../models/attachment-data';
import { TaskCategory, TaskPriority } from '../../models/task-data';
import { getTodayIso, toIsoDate } from '../due-date';

export interface SubtaskDraft {
  title: string;
  done: boolean;
}

export interface TaskFormModel {
  title: string;
  description: string;
  dueDate: string;
  priority: TaskPriority;
  category: TaskCategory | '';
  assignedContactIds: number[];
  subtasks: SubtaskDraft[];
  attachments: AttachmentData[];
}

export const TASK_ERROR_MESSAGES: Record<string, string> = {
  requiredField: 'This field is required',
  invalidDate: 'Please enter a valid date (dd/mm/yyyy)',
  pastDate: 'Due date must not be in the past',
  saveFailed: 'Task could not be saved',
};

/**
 * Builds a validation error with its message.
 * @param errorKind - Key of the error message.
 * @returns The validation error.
 */
export function createTaskError(errorKind: string): ValidationError {
  return { kind: errorKind, message: TASK_ERROR_MESSAGES[errorKind] };
}

/**
 * Checks that a value is filled in.
 * @param value - Value of the field.
 * @returns The error, or null if the value is filled in.
 */
function checkRequired(value: string): ValidationError | null {
  return value.trim() ? null : createTaskError('requiredField');
}

/**
 * Checks that the due date exists and, unless past dates are allowed, is not in the past.
 * @param value - Date as dd/mm/yyyy.
 * @param isPastAllowed - True when a date in the past is accepted.
 * @returns The error, or null if the date is valid.
 */
function checkDueDate(value: string, isPastAllowed: boolean): ValidationError | null {
  if (!value.trim()) return createTaskError('requiredField');
  const ISO_DATE = toIsoDate(value);
  if (!ISO_DATE) return createTaskError('invalidDate');
  return !isPastAllowed && ISO_DATE < getTodayIso() ? createTaskError('pastDate') : null;
}

/**
 * Registers the validators of the task form.
 * @param path - Field tree of the form.
 * @param isEditing - Tells whether an existing task is edited, which may keep a past due date.
 */
export function taskSchema(path: SchemaPathTree<TaskFormModel>, isEditing: () => boolean = () => false): void {
  validate(path.title, ({ value }) => checkRequired(value()));
  validate(path.dueDate, ({ value }) => checkDueDate(value(), isEditing()));
  validate(path.category, ({ value }) => checkRequired(value()));
}
