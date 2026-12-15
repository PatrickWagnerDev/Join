import { TaskData, TaskStatus } from '../models/task-data';

export interface TaskSummary {
  taskCount: number;
  statusCounts: Record<TaskStatus, number>;
  urgentCount: number;
  nextDeadline: string | null;
}

export function summarizeTasks(tasks: TaskData[], todayIso: string): TaskSummary {
  const URGENT_TASKS = tasks.filter((task) => task.priority === 'urgent' && task.status !== 'done');
  return {
    taskCount: tasks.length,
    statusCounts: countByStatus(tasks),
    urgentCount: URGENT_TASKS.length,
    nextDeadline: findNextDeadline(URGENT_TASKS, todayIso),
  };
}

function countByStatus(tasks: TaskData[]): Record<TaskStatus, number> {
  const STATUS_COUNTS: Record<TaskStatus, number> = {
    'todo': 0, 'in-progress': 0, 'await-feedback': 0, 'done': 0,
  };
  for (const CURRENT_TASK of tasks) STATUS_COUNTS[CURRENT_TASK.status]++;
  return STATUS_COUNTS;
}

function findNextDeadline(tasks: TaskData[], todayIso: string): string | null {
  const UPCOMING_DATES = tasks.map((task) => task.dueDate).filter((dueDate) => dueDate >= todayIso).sort();
  return UPCOMING_DATES[0] ?? null;
}
