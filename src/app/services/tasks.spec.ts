import { TestBed } from '@angular/core/testing';
import { Tasks } from './tasks';
import { Supabase } from './supabase';
import { NewTaskData } from '../models/task-data';
import { TaskRow, mapTaskRow } from '../shared/task-mapper';

interface MockCall {
  table: string;
  method: string;
  args: unknown[];
}

const TEST_ROWS: TaskRow[] = [
  {
    id: 1, title: 'First task', description: null, due_date: '2026-12-20', priority: 'urgent',
    category: 'user-story', status: 'todo', position: 1,
    subtasks: [{ id: 5, title: 'Only subtask', done: false }],
    task_contacts: [{ contact_id: 10 }],
  },
  {
    id: 2, title: 'Second task', description: 'Text', due_date: '2026-12-21', priority: 'low',
    category: 'technical-task', status: 'todo', position: 2, subtasks: [], task_contacts: [],
  },
];

const NEW_TASK: NewTaskData = {
  title: 'New task', description: null, dueDate: '2026-12-30', priority: 'medium',
  category: 'user-story', status: 'todo', assignedContactIds: [10, 12],
  subtasks: [{ title: 'Subtask one', done: false }],
};

function createQuery(table: string, calls: MockCall[], failingTable: string | null) {
  let isSingle = false;
  const ERROR = table === failingTable ? { message: 'failed' } : null;
  const QUERY: Record<string, unknown> = {
    then: (resolve: (value: object) => void) =>
      resolve({ data: isSingle ? { id: 99 } : TEST_ROWS, error: ERROR }),
  };
  for (const METHOD of ['select', 'order', 'insert', 'update', 'delete', 'eq', 'single']) {
    QUERY[METHOD] = (...args: unknown[]) => {
      calls.push({ table, method: METHOD, args });
      isSingle = isSingle || METHOD === 'single';
      return QUERY;
    };
  }
  return QUERY;
}

function setupService(failingTable: string | null = null) {
  const CALLS: MockCall[] = [];
  const CLIENT = { from: (table: string) => createQuery(table, CALLS, failingTable) };
  TestBed.configureTestingModule({ providers: [{ provide: Supabase, useValue: { client: CLIENT } }] });
  return { service: TestBed.inject(Tasks), calls: CALLS };
}

function findCalls(calls: MockCall[], table: string, method: string): MockCall[] {
  return calls.filter((call) => call.table === table && call.method === method);
}

describe('Tasks', () => {
  it('loads the tasks ordered by position and creation time', async () => {
    const { service, calls } = setupService();
    expect(await service.loadTasks()).toBe(true);
    expect(service.allTasks().map((task) => task.title)).toEqual(['First task', 'Second task']);
    expect(findCalls(calls, 'tasks', 'order').map((call) => call.args[0])).toEqual(['position', 'created_at']);
  });

  it('returns false and keeps the list empty when loading fails', async () => {
    const { service } = setupService('tasks');
    expect(await service.loadTasks()).toBe(false);
    expect(service.allTasks()).toEqual([]);
  });

  it('creates a task at position 1 in an empty column', async () => {
    const { service, calls } = setupService();
    expect(await service.createTask({ ...NEW_TASK, status: 'done' })).toBe(true);
    expect(findCalls(calls, 'tasks', 'insert')[0].args[0]).toMatchObject({ status: 'done', position: 1 });
  });

  it('creates a task after the last task of its column', async () => {
    const { service, calls } = setupService();
    await service.loadTasks();
    await service.createTask(NEW_TASK);
    expect(findCalls(calls, 'tasks', 'insert')[0].args[0]).toMatchObject({ position: 3 });
  });

  it('saves the contact links and subtasks of a new task', async () => {
    const { service, calls } = setupService();
    await service.createTask(NEW_TASK);
    expect(findCalls(calls, 'task_contacts', 'insert')[0].args[0]).toEqual([
      { task_id: 99, contact_id: 10 },
      { task_id: 99, contact_id: 12 },
    ]);
    expect(findCalls(calls, 'subtasks', 'insert')[0].args[0]).toEqual([
      { task_id: 99, title: 'Subtask one', done: false },
    ]);
  });

  it('does not insert empty relations', async () => {
    const { service, calls } = setupService();
    await service.createTask({ ...NEW_TASK, assignedContactIds: [], subtasks: [] });
    expect(findCalls(calls, 'task_contacts', 'insert')).toEqual([]);
    expect(findCalls(calls, 'subtasks', 'insert')).toEqual([]);
  });

  it('deletes the new task again when its relations fail to save', async () => {
    const { service, calls } = setupService('subtasks');
    expect(await service.createTask(NEW_TASK)).toBe(false);
    expect(findCalls(calls, 'tasks', 'delete')).toHaveLength(1);
  });

  it('replaces subtasks and contact links when updating a task', async () => {
    const { service, calls } = setupService();
    const FIRST_TASK = mapTaskRow(TEST_ROWS[0]);
    expect(await service.updateTask({ ...FIRST_TASK, title: 'Changed' })).toBe(true);
    expect(findCalls(calls, 'tasks', 'update')[0].args[0]).toMatchObject({ title: 'Changed' });
    expect(findCalls(calls, 'subtasks', 'delete')).toHaveLength(1);
    expect(findCalls(calls, 'task_contacts', 'delete')).toHaveLength(1);
    expect(findCalls(calls, 'contacts', 'delete')).toEqual([]);
  });

  it('removes a deleted task from the list', async () => {
    const { service } = setupService();
    await service.loadTasks();
    expect(await service.deleteTask(1)).toBe(true);
    expect(service.allTasks().map((task) => task.id)).toEqual([2]);
  });

  it('keeps the task when deleting fails', async () => {
    const { service } = setupService('tasks');
    service.allTasks.set([mapTaskRow(TEST_ROWS[0])]);
    expect(await service.deleteTask(1)).toBe(false);
    expect(service.allTasks()).toHaveLength(1);
  });

  it('moves a task to another status and position', async () => {
    const { service } = setupService();
    await service.loadTasks();
    expect(await service.changeStatus(2, 'done', 4.5)).toBe(true);
    expect(service.allTasks().find((task) => task.id === 2)).toMatchObject({ status: 'done', position: 4.5 });
  });

  it('moves a task before saving has finished', async () => {
    const { service } = setupService();
    await service.loadTasks();
    const SAVING = service.changeStatus(2, 'in-progress', 3);
    expect(service.allTasks().find((task) => task.id === 2)).toMatchObject({ status: 'in-progress', position: 3 });
    await SAVING;
  });

  it('puts the task back when moving fails', async () => {
    const { service } = setupService('tasks');
    service.allTasks.set([mapTaskRow(TEST_ROWS[1])]);
    expect(await service.changeStatus(2, 'done', 4.5)).toBe(false);
    expect(service.allTasks()[0]).toMatchObject({ status: 'todo', position: 2 });
  });

  it('returns false when the task to move is unknown', async () => {
    const { service } = setupService();
    expect(await service.changeStatus(99, 'done', 1)).toBe(false);
  });

  it('checks a subtask', async () => {
    const { service } = setupService();
    await service.loadTasks();
    expect(await service.toggleSubtask(5, true)).toBe(true);
    expect(service.allTasks()[0].subtasks[0].done).toBe(true);
  });

  it('renames a subtask', async () => {
    const { service, calls } = setupService();
    await service.loadTasks();
    expect(await service.renameSubtask(5, 'Renamed')).toBe(true);
    expect(findCalls(calls, 'subtasks', 'update')[0].args[0]).toEqual({ title: 'Renamed' });
    expect(service.allTasks()[0].subtasks[0].title).toBe('Renamed');
  });

  it('deletes a subtask', async () => {
    const { service } = setupService();
    await service.loadTasks();
    expect(await service.deleteSubtask(5)).toBe(true);
    expect(service.allTasks()[0].subtasks).toEqual([]);
  });
});
