import { SchemaPathTree, ValidationError, validate } from '@angular/forms/signals';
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
}

export const TASK_ERROR_MESSAGES: Record<string, string> = {
  requiredField: 'This field is required',
  invalidDate: 'Please enter a valid date (dd/mm/yyyy)',
  pastDate: 'Due date must not be in the past',
  saveFailed: 'Task could not be saved',
};

export function createTaskError(errorKind: string): ValidationError {
  return { kind: errorKind, message: TASK_ERROR_MESSAGES[errorKind] };
}

function checkRequired(value: string): ValidationError | null {
  return value.trim() ? null : createTaskError('requiredField');
}

function checkDueDate(value: string): ValidationError | null {
  if (!value.trim()) return createTaskError('requiredField');
  const ISO_DATE = toIsoDate(value);
  if (!ISO_DATE) return createTaskError('invalidDate');
  return ISO_DATE < getTodayIso() ? createTaskError('pastDate') : null;
}

export function taskSchema(path: SchemaPathTree<TaskFormModel>): void {
  validate(path.title, ({ value }) => checkRequired(value()));
  validate(path.dueDate, ({ value }) => checkDueDate(value()));
  validate(path.category, ({ value }) => checkRequired(value()));
}
