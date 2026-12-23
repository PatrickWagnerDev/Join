import { TaskData } from '../models/task-data';
import { getDropPosition } from './drop-position';

const BASE_TASK: TaskData = {
  id: 1, title: 'Design the board', description: null, dueDate: '2026-12-22',
  priority: 'medium', category: 'user-story', status: 'todo', position: 1,
  assignedContactIds: [], attachmentCount: 0, subtasks: [],
};

const COLUMN_TASKS: TaskData[] = [
  BASE_TASK,
  { ...BASE_TASK, id: 2, position: 2 },
  { ...BASE_TASK, id: 3, position: 3 },
];

const [FIRST_TASK, SECOND_TASK, THIRD_TASK] = COLUMN_TASKS;

describe('getDropPosition', () => {
  it('returns 1 for an empty column', () => {
    expect(getDropPosition([], [], 9, 0)).toBe(1);
  });

  it('places a task from another column at the top', () => {
    expect(getDropPosition(COLUMN_TASKS, COLUMN_TASKS, 9, 0)).toBe(0);
  });

  it('places a task from another column at the bottom', () => {
    expect(getDropPosition(COLUMN_TASKS, COLUMN_TASKS, 9, 3)).toBe(4);
  });

  it('places a task from another column between two tasks', () => {
    expect(getDropPosition(COLUMN_TASKS, COLUMN_TASKS, 9, 1)).toBe(1.5);
  });

  it('moves a task down inside its own column', () => {
    expect(getDropPosition(COLUMN_TASKS, COLUMN_TASKS, 1, 1)).toBe(2.5);
  });

  it('moves a task up inside its own column', () => {
    expect(getDropPosition(COLUMN_TASKS, COLUMN_TASKS, 3, 0)).toBe(0);
  });
});

describe('getDropPosition with tasks hidden by the search', () => {
  it('places a task right after the shown task above, before a hidden one', () => {
    expect(getDropPosition(COLUMN_TASKS, [FIRST_TASK, THIRD_TASK], 9, 1)).toBe(1.5);
  });

  it('places a task at the bottom after the last shown task', () => {
    expect(getDropPosition(COLUMN_TASKS, [FIRST_TASK, THIRD_TASK], 9, 2)).toBe(4);
  });

  it('places a task at the top right before the first shown task, after a hidden one', () => {
    expect(getDropPosition(COLUMN_TASKS, [SECOND_TASK], 9, 0)).toBe(1.5);
  });

  it('places a task after the only shown task, before a hidden one', () => {
    expect(getDropPosition(COLUMN_TASKS, [SECOND_TASK], 9, 1)).toBe(2.5);
  });

  it('places a task at the end when all tasks of the column are hidden', () => {
    expect(getDropPosition(COLUMN_TASKS, [], 9, 0)).toBe(4);
  });

  it('moves a shown task down past a hidden one inside its own column', () => {
    expect(getDropPosition(COLUMN_TASKS, [FIRST_TASK, THIRD_TASK], 1, 1)).toBe(4);
  });
});
