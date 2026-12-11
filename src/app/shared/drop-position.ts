import { TaskData } from '../models/task-data';
import { calculatePosition } from './task-position';

/**
 * Calculates the position of a task dropped into a column, counting tasks hidden by the search.
 * @param columnTasks - All tasks of the target column in their current order.
 * @param visibleTasks - Tasks of the target column shown on the board.
 * @param movedTaskId - Id of the dropped task.
 * @param targetIndex - Index among the shown tasks the task was dropped at.
 * @returns The new position.
 */
export function getDropPosition(
  columnTasks: TaskData[], visibleTasks: TaskData[], movedTaskId: number, targetIndex: number,
): number {
  const ALL_OTHERS = columnTasks.filter((task) => task.id !== movedTaskId);
  const VISIBLE_OTHERS = visibleTasks.filter((task) => task.id !== movedTaskId);
  const FULL_INDEX = findFullIndex(ALL_OTHERS, VISIBLE_OTHERS, targetIndex);
  return calculatePosition(ALL_OTHERS[FULL_INDEX - 1]?.position ?? null, ALL_OTHERS[FULL_INDEX]?.position ?? null);
}

/**
 * Finds the index in the full column that matches a drop index among the shown tasks.
 * @param allTasks - All other tasks of the column.
 * @param visibleTasks - Other tasks of the column shown on the board.
 * @param targetIndex - Index among the shown tasks.
 * @returns Index right after the shown task above, or right before the first shown task.
 */
function findFullIndex(allTasks: TaskData[], visibleTasks: TaskData[], targetIndex: number): number {
  if (targetIndex > 0) return allTasks.indexOf(visibleTasks[targetIndex - 1]) + 1;
  return visibleTasks.length > 0 ? allTasks.indexOf(visibleTasks[0]) : allTasks.length;
}
