import { TaskFields, TaskRow, mapTaskRow, toTaskFields } from './task-mapper';

const TASK_ROW: TaskRow = {
  id: 7,
  title: 'Write tests',
  description: null,
  due_date: '2026-12-22',
  priority: 'urgent',
  category: 'technical-task',
  status: 'in-progress',
  position: 2.5,
  subtasks: [
    { id: 9, title: 'Second', done: true },
    { id: 4, title: 'First', done: false },
  ],
  task_contacts: [{ contact_id: 10 }, { contact_id: 12 }],
};

describe('mapTaskRow', () => {
  it('maps column names to task properties', () => {
    const MAPPED_TASK = mapTaskRow(TASK_ROW);
    expect(MAPPED_TASK).toMatchObject({ id: 7, dueDate: '2026-12-22', description: null, position: 2.5 });
    expect(MAPPED_TASK).toMatchObject({ priority: 'urgent', category: 'technical-task', status: 'in-progress' });
  });

  it('maps contact links to contact ids', () => {
    expect(mapTaskRow(TASK_ROW).assignedContactIds).toEqual([10, 12]);
  });

  it('sorts subtasks by id without changing the row', () => {
    expect(mapTaskRow(TASK_ROW).subtasks.map((subtask) => subtask.id)).toEqual([4, 9]);
    expect(TASK_ROW.subtasks.map((subtask) => subtask.id)).toEqual([9, 4]);
  });

  it('handles a task without subtasks and contacts', () => {
    const MAPPED_TASK = mapTaskRow({ ...TASK_ROW, subtasks: [], task_contacts: [] });
    expect(MAPPED_TASK.subtasks).toEqual([]);
    expect(MAPPED_TASK.assignedContactIds).toEqual([]);
  });
});

describe('toTaskFields', () => {
  it('maps task properties to column names', () => {
    const TASK_FIELDS: TaskFields = {
      title: 'Write tests',
      description: 'Cover the mapper',
      dueDate: '2026-12-22',
      priority: 'medium',
      category: 'user-story',
      status: 'todo',
      position: 1,
    };
    expect(toTaskFields(TASK_FIELDS)).toEqual({
      title: 'Write tests',
      description: 'Cover the mapper',
      due_date: '2026-12-22',
      priority: 'medium',
      category: 'user-story',
      status: 'todo',
      position: 1,
    });
  });
});
