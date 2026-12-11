import { TaskData } from '../models/task-data';
import { getDropPosition } from './drop-position';

const BASE_TASK: TaskData = {
  id: 1, title: 'Design the board', description: null, dueDate: '2026-12-22',
  priority: 'medium', category: 'user-story', status: 'todo', position: 1,
  assignedContactIds: [], subtasks: [],
};

const COLUMN_TASKS: TaskData[] = [
  BASE_TASK,
  { ...BASE_TASK, id: 2, position: 2 },
  { ...BASE_TASK, id: 3, position: 3 },
];

describe('getDropPosition', () => {
  it('returns 1 for an empty column', () => {
    expect(getDropPosition([], 9, 0)).toBe(1);
  });

  it('places a task from another column at the top', () => {
    expect(getDropPosition(COLUMN_TASKS, 9, 0)).toBe(0);
  });

  it('places a task from another column at the bottom', () => {
    expect(getDropPosition(COLUMN_TASKS, 9, 3)).toBe(4);
  });

  it('places a task from another column between two tasks', () => {
    expect(getDropPosition(COLUMN_TASKS, 9, 1)).toBe(1.5);
  });

  it('moves a task down inside its own column', () => {
    expect(getDropPosition(COLUMN_TASKS, 1, 1)).toBe(2.5);
  });

  it('moves a task up inside its own column', () => {
    expect(getDropPosition(COLUMN_TASKS, 3, 0)).toBe(0);
  });
});
