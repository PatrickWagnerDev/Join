import { TaskData, TaskStatus } from '../models/task-data';

export interface TaskSummary {
  taskCount: number;
  statusCounts: Record<TaskStatus, number>;
  urgentCount: number;
  nextDeadline: string | null;
}

/**
 * Calculates the key figures of the summary page.
 * @param tasks - All tasks.
 * @param todayIso - Today as ISO date.
 * @returns The counts and the next deadline of the open urgent tasks.
 */
export function summarizeTasks(tasks: TaskData[], todayIso: string): TaskSummary {
  const URGENT_TASKS = tasks.filter((task) => task.priority === 'urgent' && task.status !== 'done');
  return {
    taskCount: tasks.length,
    statusCounts: countByStatus(tasks),
    urgentCount: URGENT_TASKS.length,
    nextDeadline: findNextDeadline(URGENT_TASKS, todayIso),
  };
}

/**
 * Counts the tasks of each column.
 * @param tasks - Tasks to count.
 * @returns Number of tasks per status.
 */
function countByStatus(tasks: TaskData[]): Record<TaskStatus, number> {
  const STATUS_COUNTS: Record<TaskStatus, number> = {
    'todo': 0, 'in-progress': 0, 'await-feedback': 0, 'done': 0,
  };
  for (const CURRENT_TASK of tasks) STATUS_COUNTS[CURRENT_TASK.status]++;
  return STATUS_COUNTS;
}

/**
 * Finds the earliest due date that has not passed yet.
 * @param tasks - Tasks to search.
 * @param todayIso - Today as ISO date.
 * @returns The due date as ISO date or null without an upcoming one.
 */
function findNextDeadline(tasks: TaskData[], todayIso: string): string | null {
  const UPCOMING_DATES = tasks.map((task) => task.dueDate).filter((dueDate) => dueDate >= todayIso).sort();
  return UPCOMING_DATES[0] ?? null;
}
