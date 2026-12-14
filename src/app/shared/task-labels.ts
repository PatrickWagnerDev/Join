import { TaskCategory, TaskPriority, TaskStatus } from '../models/task-data';

export const CATEGORY_LABELS: Record<TaskCategory, string> = {
  'technical-task': 'Technical Task',
  'user-story': 'User Story',
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  urgent: 'Urgent',
  medium: 'Medium',
  low: 'Low',
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'To do',
  'in-progress': 'In progress',
  'await-feedback': 'Await feedback',
  done: 'Done',
};
