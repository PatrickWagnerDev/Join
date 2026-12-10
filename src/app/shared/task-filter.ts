import { TaskData } from '../models/task-data';

export function filterTasksByText(tasks: TaskData[], searchText: string): TaskData[] {
  const SEARCH_TERM = searchText.trim().toLowerCase();
  if (!SEARCH_TERM) return tasks;
  return tasks.filter((task) =>
    `${task.title}\n${task.description ?? ''}`.toLowerCase().includes(SEARCH_TERM));
}
