import { TaskCategory, TaskPriority } from '../models/task-data';

export const CATEGORY_LABELS: Record<TaskCategory, string> = {
  'technical-task': 'Technical Task',
  'user-story': 'User Story',
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  urgent: 'Urgent',
  medium: 'Medium',
  low: 'Low',
};
