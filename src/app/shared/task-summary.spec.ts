import { TaskData } from '../models/task-data';
import { summarizeTasks } from './task-summary';

const BASE_TASK: TaskData = {
  id: 1, title: 'Task', description: null, dueDate: '2026-12-20', priority: 'urgent',
  category: 'user-story', status: 'todo', position: 1, assignedContactIds: [], attachmentCount: 0, subtasks: [],
};

const TODAY_ISO = '2026-12-15';

describe('summarizeTasks', () => {
  it('counts all tasks per status', () => {
    const TASK_SUMMARY = summarizeTasks([BASE_TASK, { ...BASE_TASK, status: 'done' }], TODAY_ISO);
    expect(TASK_SUMMARY.taskCount).toBe(2);
    expect(TASK_SUMMARY.statusCounts).toEqual({ 'todo': 1, 'in-progress': 0, 'await-feedback': 0, 'done': 1 });
  });

  it('ignores finished tasks in the urgent count and deadline', () => {
    const DONE_TASK: TaskData = { ...BASE_TASK, status: 'done', dueDate: '2026-12-16' };
    const TASK_SUMMARY = summarizeTasks([BASE_TASK, DONE_TASK], TODAY_ISO);
    expect(TASK_SUMMARY.urgentCount).toBe(1);
    expect(TASK_SUMMARY.nextDeadline).toBe('2026-12-20');
  });

  it('includes today and skips past deadlines', () => {
    const PAST_TASK: TaskData = { ...BASE_TASK, dueDate: '2026-12-14' };
    const TODAY_TASK: TaskData = { ...BASE_TASK, dueDate: TODAY_ISO };
    expect(summarizeTasks([PAST_TASK, BASE_TASK, TODAY_TASK], TODAY_ISO).nextDeadline).toBe(TODAY_ISO);
    expect(summarizeTasks([PAST_TASK], TODAY_ISO).nextDeadline).toBeNull();
  });
});
