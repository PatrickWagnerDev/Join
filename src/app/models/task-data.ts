import { SubtaskData } from './subtask-data';

export type TaskPriority = 'urgent' | 'medium' | 'low';
export type TaskCategory = 'technical-task' | 'user-story';
export type TaskStatus = 'todo' | 'in-progress' | 'await-feedback' | 'done';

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
}

export type NewTaskData = Omit<TaskData, 'id' | 'position' | 'subtasks'> & {
  subtasks: Omit<SubtaskData, 'id'>[];
};

export type ChangedTaskData = NewTaskData & Pick<TaskData, 'id' | 'position'>;
