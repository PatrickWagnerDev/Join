import { TestBed } from '@angular/core/testing';
import { GuestStorage } from './guest-storage';
import { Tasks } from './tasks';
import { Supabase } from './supabase';
import { AttachmentData } from '../models/attachment-data';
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
    category: 'user-story', status: 'todo', position: 1, attachment_count: 0,
    subtasks: [{ id: 5, title: 'Only subtask', done: false }],
    task_contacts: [{ contact_id: 10 }],
  },
  {
    id: 2, title: 'Second task', description: 'Text', due_date: '2026-12-21', priority: 'low',
    category: 'technical-task', status: 'todo', position: 2, attachment_count: 0, subtasks: [], task_contacts: [],
  },
];

const NEW_TASK: NewTaskData = {
  title: 'New task', description: null, dueDate: '2026-12-30', priority: 'medium',
  category: 'user-story', status: 'todo', assignedContactIds: [10, 12],
  subtasks: [{ title: 'Subtask one', done: false }],
};

/**
 * Builds a chainable query that records its calls.
 * @param table - Table of the query.
 * @param mockCalls - List the calls are added to.
 * @param failingTable - Table whose queries fail, or null.
 * @returns The mocked query.
 */
function createQuery(table: string, mockCalls: MockCall[], failingTable: string | null) {
  let isSingle = false;
  const QUERY_MOCK: Record<string, unknown> = {
    then: (resolve: (value: object) => void) => resolve({ data: isSingle ? { id: 99 } : TEST_ROWS, error: table === failingTable ? { message: 'failed' } : null }),
  };
  for (const METHOD of ['select', 'order', 'insert', 'update', 'delete', 'eq', 'single']) {
    QUERY_MOCK[METHOD] = (...args: unknown[]) => {
      mockCalls.push({ table, method: METHOD, args });
      isSingle = isSingle || METHOD === 'single';
      return QUERY_MOCK;
    };
  }
  return QUERY_MOCK;
}

/**
 * Creates the task service with a mocked database.
 * @param failingTable - Table whose queries fail, or null.
 * @returns The task service and the recorded calls.
 */
function setupService(failingTable: string | null = null) {
  const MOCK_CALLS: MockCall[] = [];
  const CLIENT_MOCK = { from: (table: string) => createQuery(table, MOCK_CALLS, failingTable) };
  TestBed.configureTestingModule({ providers: [{ provide: Supabase, useValue: { client: CLIENT_MOCK } }] });
  return { TASK_SERVICE: TestBed.inject(Tasks), MOCK_CALLS };
}

/**
 * Filters the recorded calls.
 * @param mockCalls - Recorded calls.
 * @param table - Table of the calls.
 * @param method - Query method of the calls.
 * @returns Matching calls.
 */
function findCalls(mockCalls: MockCall[], table: string, method: string): MockCall[] {
  return mockCalls.filter((call) => call.table === table && call.method === method);
}

/**
 * Creates the task service in a guest session.
 * @returns The task service, the recorded calls and the guest storage.
 */
function setupGuestService() {
  localStorage.clear();
  const SETUP = setupService();
  const GUEST_STORAGE = TestBed.inject(GuestStorage);
  GUEST_STORAGE.startSession();
  return { ...SETUP, GUEST_STORAGE };
}

const TEST_ATTACHMENT: AttachmentData = { name: 'a.png', type: 'image/png', size: 3, data: 'AQID' };

describe('Tasks', () => {
  beforeEach(() => localStorage.clear());

  it('loads the tasks ordered by position and creation time', async () => {
    const { TASK_SERVICE, MOCK_CALLS } = setupService();
    expect(await TASK_SERVICE.loadTasks()).toBe(true);
    expect(TASK_SERVICE.allTasks().map((task) => task.title)).toEqual(['First task', 'Second task']);
    expect(findCalls(MOCK_CALLS, 'tasks', 'order').map((call) => call.args[0])).toEqual(['position', 'created_at']);
  });

  it('returns false and keeps the list empty when loading fails', async () => {
    const { TASK_SERVICE } = setupService('tasks');
    expect(await TASK_SERVICE.loadTasks()).toBe(false);
    expect(TASK_SERVICE.allTasks()).toEqual([]);
    expect(TASK_SERVICE.hasLoaded()).toBe(false);
  });

  it('marks the tasks as loaded until they are cleared', async () => {
    const { TASK_SERVICE } = setupService();
    expect(TASK_SERVICE.hasLoaded()).toBe(false);
    await TASK_SERVICE.loadTasks();
    expect(TASK_SERVICE.hasLoaded()).toBe(true);
    TASK_SERVICE.clearTasks();
    expect(TASK_SERVICE.hasLoaded()).toBe(false);
    expect(TASK_SERVICE.allTasks()).toEqual([]);
  });

  it('creates a task at position 1 in an empty column', async () => {
    const { TASK_SERVICE, MOCK_CALLS } = setupService();
    expect(await TASK_SERVICE.createTask({ ...NEW_TASK, status: 'done' })).toBe(true);
    expect(findCalls(MOCK_CALLS, 'tasks', 'insert')[0].args[0]).toMatchObject({ status: 'done', position: 1 });
  });

  it('creates a task after the last task of its column', async () => {
    const { TASK_SERVICE, MOCK_CALLS } = setupService();
    await TASK_SERVICE.loadTasks();
    await TASK_SERVICE.createTask(NEW_TASK);
    expect(findCalls(MOCK_CALLS, 'tasks', 'insert')[0].args[0]).toMatchObject({ position: 3 });
  });

  it('saves the contact links and subtasks of a new task', async () => {
    const { TASK_SERVICE, MOCK_CALLS } = setupService();
    await TASK_SERVICE.createTask(NEW_TASK);
    expect(findCalls(MOCK_CALLS, 'task_contacts', 'insert')[0].args[0]).toEqual([
      { task_id: 99, contact_id: 10 },
      { task_id: 99, contact_id: 12 },
    ]);
    expect(findCalls(MOCK_CALLS, 'subtasks', 'insert')[0].args[0]).toEqual([
      { task_id: 99, title: 'Subtask one', done: false },
    ]);
  });

  it('does not insert empty relations', async () => {
    const { TASK_SERVICE, MOCK_CALLS } = setupService();
    await TASK_SERVICE.createTask({ ...NEW_TASK, assignedContactIds: [], subtasks: [] });
    expect(findCalls(MOCK_CALLS, 'task_contacts', 'insert')).toEqual([]);
    expect(findCalls(MOCK_CALLS, 'subtasks', 'insert')).toEqual([]);
  });

  it('deletes the new task again when its relations fail to save', async () => {
    const { TASK_SERVICE, MOCK_CALLS } = setupService('subtasks');
    expect(await TASK_SERVICE.createTask(NEW_TASK)).toBe(false);
    expect(findCalls(MOCK_CALLS, 'tasks', 'delete')).toHaveLength(1);
  });

  it('replaces subtasks and contact links when updating a task', async () => {
    const { TASK_SERVICE, MOCK_CALLS } = setupService();
    const FIRST_TASK = mapTaskRow(TEST_ROWS[0]);
    expect(await TASK_SERVICE.updateTask({ ...FIRST_TASK, title: 'Changed' })).toBe(true);
    expect(findCalls(MOCK_CALLS, 'tasks', 'update')[0].args[0]).toMatchObject({ title: 'Changed' });
    expect(findCalls(MOCK_CALLS, 'subtasks', 'delete')).toHaveLength(1);
    expect(findCalls(MOCK_CALLS, 'task_contacts', 'delete')).toHaveLength(1);
    expect(findCalls(MOCK_CALLS, 'contacts', 'delete')).toEqual([]);
  });

  it('removes a deleted task from the list', async () => {
    const { TASK_SERVICE } = setupService();
    await TASK_SERVICE.loadTasks();
    expect(await TASK_SERVICE.deleteTask(1)).toBe(true);
    expect(TASK_SERVICE.allTasks().map((task) => task.id)).toEqual([2]);
  });

  it('keeps the task when deleting fails', async () => {
    const { TASK_SERVICE } = setupService('tasks');
    TASK_SERVICE.allTasks.set([mapTaskRow(TEST_ROWS[0])]);
    expect(await TASK_SERVICE.deleteTask(1)).toBe(false);
    expect(TASK_SERVICE.allTasks()).toHaveLength(1);
  });

  it('moves a task to another status and position', async () => {
    const { TASK_SERVICE } = setupService();
    await TASK_SERVICE.loadTasks();
    expect(await TASK_SERVICE.changeStatus(2, 'done', 4.5)).toBe(true);
    expect(TASK_SERVICE.allTasks().find((task) => task.id === 2)).toMatchObject({ status: 'done', position: 4.5 });
  });

  it('moves a task before saving has finished', async () => {
    const { TASK_SERVICE } = setupService();
    await TASK_SERVICE.loadTasks();
    const SAVE_PROMISE = TASK_SERVICE.changeStatus(2, 'in-progress', 3);
    expect(TASK_SERVICE.allTasks().find((task) => task.id === 2)).toMatchObject({ status: 'in-progress', position: 3 });
    await SAVE_PROMISE;
  });

  it('puts the task back when moving fails', async () => {
    const { TASK_SERVICE } = setupService('tasks');
    TASK_SERVICE.allTasks.set([mapTaskRow(TEST_ROWS[1])]);
    expect(await TASK_SERVICE.changeStatus(2, 'done', 4.5)).toBe(false);
    expect(TASK_SERVICE.allTasks()[0]).toMatchObject({ status: 'todo', position: 2 });
  });

  it('moves a task to the end of another column', async () => {
    const { TASK_SERVICE } = setupService();
    await TASK_SERVICE.loadTasks();
    await TASK_SERVICE.changeStatus(2, 'done', 4);
    expect(await TASK_SERVICE.moveToColumnEnd(1, 'done')).toBe(true);
    expect(TASK_SERVICE.allTasks().find((task) => task.id === 1)).toMatchObject({ status: 'done', position: 5 });
  });

  it('returns false when the task to move is unknown', async () => {
    const { TASK_SERVICE } = setupService();
    expect(await TASK_SERVICE.changeStatus(99, 'done', 1)).toBe(false);
  });

  it('checks a subtask', async () => {
    const { TASK_SERVICE } = setupService();
    await TASK_SERVICE.loadTasks();
    expect(await TASK_SERVICE.toggleSubtask(5, true)).toBe(true);
    expect(TASK_SERVICE.allTasks()[0].subtasks[0].done).toBe(true);
  });

  it('renames a subtask', async () => {
    const { TASK_SERVICE, MOCK_CALLS } = setupService();
    await TASK_SERVICE.loadTasks();
    expect(await TASK_SERVICE.renameSubtask(5, 'Renamed')).toBe(true);
    expect(findCalls(MOCK_CALLS, 'subtasks', 'update')[0].args[0]).toEqual({ title: 'Renamed' });
    expect(TASK_SERVICE.allTasks()[0].subtasks[0].title).toBe('Renamed');
  });

  it('deletes a subtask', async () => {
    const { TASK_SERVICE } = setupService();
    await TASK_SERVICE.loadTasks();
    expect(await TASK_SERVICE.deleteSubtask(5)).toBe(true);
    expect(TASK_SERVICE.allTasks()[0].subtasks).toEqual([]);
  });

  it('creates, edits, moves and deletes tasks only locally for a guest', async () => {
    const { TASK_SERVICE, MOCK_CALLS } = setupGuestService();
    await TASK_SERVICE.loadTasks();
    await TASK_SERVICE.createTask(NEW_TASK);
    await TASK_SERVICE.updateTask({ ...NEW_TASK, id: 1, position: 1, title: 'Changed task' });
    await TASK_SERVICE.changeStatus(2, 'done', 1);
    await TASK_SERVICE.toggleSubtask(5, true);
    await TASK_SERVICE.renameSubtask(5, 'Renamed');
    await TASK_SERVICE.deleteSubtask(5);
    await TASK_SERVICE.deleteTask(2);
    const WRITE_CALLS = MOCK_CALLS.filter((call) => ['insert', 'update', 'delete'].includes(call.method));
    expect(WRITE_CALLS).toEqual([]);
    expect(TASK_SERVICE.allTasks().map((task) => task.title)).toEqual(['Changed task', 'New task']);
  });

  it('gives new guest tasks and subtasks negative local ids', async () => {
    const { TASK_SERVICE } = setupGuestService();
    await TASK_SERVICE.createTask(NEW_TASK);
    const LOCAL_TASK = TASK_SERVICE.allTasks()[0];
    expect(LOCAL_TASK.id).toBeLessThan(0);
    expect(LOCAL_TASK.subtasks[0].id).toBeLessThan(0);
  });

  it('reloads the guest tasks from the local storage instead of Supabase', async () => {
    const { TASK_SERVICE, MOCK_CALLS } = setupGuestService();
    await TASK_SERVICE.loadTasks();
    await TASK_SERVICE.deleteTask(2);
    await TASK_SERVICE.loadTasks();
    expect(findCalls(MOCK_CALLS, 'tasks', 'select')).toHaveLength(1);
    expect(TASK_SERVICE.allTasks().map((task) => task.id)).toEqual([1]);
  });

  it('removes contacts the guest deleted from the local tasks', async () => {
    const { TASK_SERVICE, GUEST_STORAGE } = setupGuestService();
    await TASK_SERVICE.loadTasks();
    GUEST_STORAGE.saveValue('contacts', [{ id: 11 }]);
    await TASK_SERVICE.loadTasks();
    expect(TASK_SERVICE.allTasks()[0].assignedContactIds).toEqual([]);
  });

  it('saves the images with a new task in Supabase', async () => {
    const { TASK_SERVICE, MOCK_CALLS } = setupService();
    await TASK_SERVICE.createTask({ ...NEW_TASK, attachments: [TEST_ATTACHMENT] });
    expect(findCalls(MOCK_CALLS, 'tasks', 'insert')[0].args[0]).toMatchObject({ attachments: [TEST_ATTACHMENT] });
  });

  it('leaves the saved images untouched when an update has no images', async () => {
    const { TASK_SERVICE, MOCK_CALLS } = setupService();
    await TASK_SERVICE.updateTask({ ...NEW_TASK, id: 1, position: 1 });
    expect(findCalls(MOCK_CALLS, 'tasks', 'update')[0].args[0]).not.toHaveProperty('attachments');
  });

  it('keeps the images of a guest task apart from the task list', async () => {
    const { TASK_SERVICE, GUEST_STORAGE } = setupGuestService();
    await TASK_SERVICE.createTask({ ...NEW_TASK, attachments: [TEST_ATTACHMENT] });
    const LOCAL_TASK = TASK_SERVICE.allTasks()[0];
    expect(LOCAL_TASK.attachmentCount).toBe(1);
    expect(LOCAL_TASK).not.toHaveProperty('attachments');
    expect(GUEST_STORAGE.loadValue('attachments-' + LOCAL_TASK.id)).toEqual([TEST_ATTACHMENT]);
  });

  it('keeps the image count of a guest task when an update has no images', async () => {
    const { TASK_SERVICE } = setupGuestService();
    await TASK_SERVICE.createTask({ ...NEW_TASK, attachments: [TEST_ATTACHMENT] });
    const { id: TASK_ID, position: TASK_POSITION } = TASK_SERVICE.allTasks()[0];
    await TASK_SERVICE.updateTask({ ...NEW_TASK, id: TASK_ID, position: TASK_POSITION, title: 'Renamed' });
    expect(TASK_SERVICE.allTasks()[0]).toMatchObject({ title: 'Renamed', attachmentCount: 1 });
  });

  it('removes the images of a guest task with the task', async () => {
    const { TASK_SERVICE, GUEST_STORAGE } = setupGuestService();
    await TASK_SERVICE.createTask({ ...NEW_TASK, attachments: [TEST_ATTACHMENT] });
    const TASK_ID = TASK_SERVICE.allTasks()[0].id;
    await TASK_SERVICE.deleteTask(TASK_ID);
    expect(GUEST_STORAGE.loadValue('attachments-' + TASK_ID)).toBeNull();
  });

  it('does not create a guest task when its images do not fit into the storage', async () => {
    const { TASK_SERVICE, GUEST_STORAGE } = setupGuestService();
    vi.spyOn(GUEST_STORAGE, 'saveValue').mockImplementation((key) => {
      if (key.startsWith('attachments-')) throw new DOMException('full', 'QuotaExceededError');
    });
    expect(await TASK_SERVICE.createTask({ ...NEW_TASK, attachments: [TEST_ATTACHMENT] })).toBe(false);
    expect(TASK_SERVICE.allTasks()).toEqual([]);
  });
});
