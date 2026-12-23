import { AttachmentData } from './attachment-data';
import { SubtaskData } from './subtask-data';

export type TaskPriority = 'urgent' | 'medium' | 'low';
export type TaskCategory = 'technical-task' | 'user-story';
export const TASK_STATUSES = ['todo', 'in-progress', 'await-feedback', 'done'] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

/**
 * Creates a record with one entry for every task status.
 * @param createValue - Creates the initial value of an entry.
 * @returns The record with a fresh value per status.
 */
export function createStatusRecord<Value>(createValue: () => Value): Record<TaskStatus, Value> {
  return {
    'todo': createValue(),
    'in-progress': createValue(),
    'await-feedback': createValue(),
    'done': createValue(),
  };
}

export interface TaskData {
  id: number;
  title: string;
  description: string | null;
  dueDate: string;
  priority: TaskPriority;
  category: TaskCategory;
  status: TaskStatus;
  position: number;
  assignedContactIds: number[];
  subtasks: SubtaskData[];
  attachmentCount: number;
}

export type NewTaskData = Omit<TaskData, 'id' | 'position' | 'subtasks' | 'attachmentCount'> & {
  subtasks: Omit<SubtaskData, 'id'>[];
  attachments?: AttachmentData[];
};

export type ChangedTaskData = NewTaskData & Pick<TaskData, 'id' | 'position'>;
