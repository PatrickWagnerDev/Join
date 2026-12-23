import { TaskData } from '../models/task-data';
import { filterTasksByText } from './task-filter';

const BASE_TASK: TaskData = {
  id: 1, title: 'Design the board', description: 'Build four columns', dueDate: '2026-12-22',
  priority: 'medium', category: 'user-story', status: 'todo', position: 1,
  assignedContactIds: [], attachmentCount: 0, subtasks: [],
};

const TEST_TASKS: TaskData[] = [
  BASE_TASK,
  { ...BASE_TASK, id: 2, title: 'Write unit tests', description: 'Cover the board filter' },
  { ...BASE_TASK, id: 3, title: 'Create task service', description: null },
];

/**
 * Gets the ids of the tasks that match a search text.
 * @param searchText - Typed search text.
 * @returns Ids of the matching tasks.
 */
function findTaskIds(searchText: string): number[] {
  return filterTasksByText(TEST_TASKS, searchText).map((task) => task.id);
}

describe('filterTasksByText', () => {
  it('returns all tasks for an empty search', () => {
    expect(findTaskIds('')).toEqual([1, 2, 3]);
    expect(findTaskIds('   ')).toEqual([1, 2, 3]);
  });

  it('finds tasks by title', () => {
    expect(findTaskIds('unit')).toEqual([2]);
  });

  it('finds tasks by description', () => {
    expect(findTaskIds('columns')).toEqual([1]);
  });

  it('finds matches in title and description ignoring case', () => {
    expect(findTaskIds(' BOARD ')).toEqual([1, 2]);
  });

  it('finds a task without description by its title', () => {
    expect(findTaskIds('service')).toEqual([3]);
  });

  it('does not match a missing description as text', () => {
    expect(findTaskIds('null')).toEqual([]);
  });

  it('returns no tasks if nothing matches', () => {
    expect(findTaskIds('xyz')).toEqual([]);
  });
});
