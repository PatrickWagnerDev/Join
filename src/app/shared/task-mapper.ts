import { AttachmentData } from '../models/attachment-data';
import { SubtaskData } from '../models/subtask-data';
import { TaskData } from '../models/task-data';

export interface TaskRow {
  id: number;
  title: string;
  description: string | null;
  due_date: string;
  priority: TaskData['priority'];
  category: TaskData['category'];
  status: TaskData['status'];
  position: number;
  attachment_count: number;
  subtasks: SubtaskData[];
  task_contacts: { contact_id: number }[];
}

export type TaskFields = Pick<
  TaskData,
  'title' | 'description' | 'dueDate' | 'priority' | 'category' | 'status' | 'position'
>;

export const TASK_COLUMNS =
  'id, title, description, due_date, priority, category, status, position, attachment_count, subtasks(id, title, done), task_contacts(contact_id)';


/**
 * Converts a database row into a task.
 * @param row - Task row with embedded subtasks and contact links.
 * @returns The task with subtasks sorted by id.
 */
export function mapTaskRow(row: TaskRow): TaskData {
  return {
    id: row.id, title: row.title,
    description: row.description,
    dueDate: row.due_date,
    priority: row.priority,
    category: row.category,
    status: row.status,
    position: row.position,
    attachmentCount: row.attachment_count,
    assignedContactIds: row.task_contacts.map((link) => link.contact_id),
    subtasks: [...row.subtasks].sort((first, second) => first.id - second.id),
  };
}


/**
 * Converts task fields into the column names of the tasks table.
 * @param fields - Fields of a task without relations.
 * @returns Object with database column names.
 */
export function toTaskFields(fields: TaskFields): object {
  return {
    title: fields.title,
    description: fields.description,
    due_date: fields.dueDate,
    priority: fields.priority,
    category: fields.category,
    status: fields.status,
    position: fields.position,
  };
}


/**
 * Converts task fields and optional images into a row for the tasks table.
 * @param fields - Fields of a task without relations.
 * @param attachments - Images to save, or undefined to leave the saved images untouched.
 * @returns Object with database column names.
 */
export function toTaskRow(fields: TaskFields, attachments?: AttachmentData[]): object {
  return attachments ? { ...toTaskFields(fields), attachments } : toTaskFields(fields);
}
