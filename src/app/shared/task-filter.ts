import { TaskData } from '../models/task-data';

/**
 * Filters tasks by title or description, ignoring case.
 * @param tasks - Tasks to filter.
 * @param searchText - Typed search text.
 * @returns Matching tasks, all tasks for an empty search.
 */
export function filterTasksByText(tasks: TaskData[], searchText: string): TaskData[] {
  const SEARCH_TERM = searchText.trim().toLowerCase();
  if (!SEARCH_TERM) return tasks;
  return tasks.filter((task) =>
    `${task.title}\n${task.description ?? ''}`.toLowerCase().includes(SEARCH_TERM));
}
