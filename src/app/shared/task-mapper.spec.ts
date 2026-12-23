import { AttachmentData } from '../models/attachment-data';
import { TaskFields, TaskRow, mapTaskRow, toTaskFields, toTaskRow } from './task-mapper';

const TASK_ROW: TaskRow = {
  id: 7,
  title: 'Write tests',
  description: null,
  due_date: '2026-12-22',
  priority: 'urgent',
  category: 'technical-task',
  status: 'in-progress',
  position: 2.5,
  attachment_count: 2,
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

  it('maps the image count without loading images', () => {
    expect(mapTaskRow(TASK_ROW).attachmentCount).toBe(2);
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

describe('toTaskRow', () => {
  const FIELDS: TaskFields = {
    title: 'Write tests', description: null, dueDate: '2026-12-22', priority: 'medium',
    category: 'user-story', status: 'todo', position: 1,
  };
  const ATTACHMENT: AttachmentData = { name: 'a.png', type: 'image/png', size: 3, data: 'AQID' };

  it('adds the images when they are given', () => {
    expect(toTaskRow(FIELDS, [ATTACHMENT])).toMatchObject({ title: 'Write tests', attachments: [ATTACHMENT] });
  });

  it('leaves the images out when they are not given', () => {
    expect(toTaskRow(FIELDS)).not.toHaveProperty('attachments');
  });

  it('keeps an empty list so that all images are deleted', () => {
    expect(toTaskRow(FIELDS, [])).toMatchObject({ attachments: [] });
  });
});
