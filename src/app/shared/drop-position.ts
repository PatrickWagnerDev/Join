import { TaskData } from '../models/task-data';
import { calculatePosition } from './task-position';

/**
 * Calculates the position of a task dropped into a column.
 * @param columnTasks - Tasks of the target column in their current order.
 * @param movedTaskId - Id of the dropped task.
 * @param targetIndex - Index the task was dropped at.
 * @returns The new position.
 */
export function getDropPosition(columnTasks: TaskData[], movedTaskId: number, targetIndex: number): number {
  const OTHER_TASKS = columnTasks.filter((task) => task.id !== movedTaskId);
  const PREVIOUS_TASK = OTHER_TASKS[targetIndex - 1];
  const NEXT_TASK = OTHER_TASKS[targetIndex];
  return calculatePosition(PREVIOUS_TASK?.position ?? null, NEXT_TASK?.position ?? null);
}
