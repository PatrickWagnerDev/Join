import { Service, inject, signal } from '@angular/core';
import { Attachments } from './attachments';
import { GuestStorage } from './guest-storage';
import { Supabase } from './supabase';
import { ContactData } from '../models/contact-data';
import { SubtaskData } from '../models/subtask-data';
import { ChangedTaskData, NewTaskData, TaskData, TaskStatus } from '../models/task-data';
import { AttachmentData } from '../models/attachment-data';
import { TASK_COLUMNS, TaskRow, mapTaskRow, toTaskRow } from '../shared/task-mapper';

@Service()
export class Tasks {
  private readonly database = inject(Supabase).client;
  private readonly guest = inject(GuestStorage);
  private readonly attachmentService = inject(Attachments);
  readonly allTasks = signal<TaskData[]>([]);
  readonly hasLoaded = signal(false);

  /**
   * Loads all tasks with subtasks and assigned contacts into allTasks.
   * @returns True if loading succeeded.
   */
  async loadTasks(): Promise<boolean> {
    const SAVED_TASKS = this.guest.isActive() ? this.guest.loadValue<TaskData[]>('tasks') : null;
    if (SAVED_TASKS) return this.loadLocalTasks(SAVED_TASKS);
    const { data: LOADED_ROWS, error: LOAD_ERROR } = await this.database
      .from('tasks').select(TASK_COLUMNS).order('position').order('created_at');
    if (LOAD_ERROR) return false;
    this.hasLoaded.set(true);
    return this.changeTasks(() => (LOADED_ROWS as TaskRow[]).map(mapTaskRow));
  }

  /** Empties the task list and marks it as not loaded. */
  clearTasks(): void {
    this.allTasks.set([]);
    this.hasLoaded.set(false);
  }

  /**
   * Saves a new task at the end of its column and reloads all tasks.
   * @param newTask - Task without id and position.
   * @returns True if the task and its relations were saved.
   */
  async createTask(newTask: NewTaskData): Promise<boolean> {
    if (this.guest.isActive()) return this.createLocalTask(newTask);
    const NEW_POSITION = this.nextPosition(newTask.status);
    const { data: SAVED_TASK, error: INSERT_ERROR } = await this.database
      .from('tasks').insert(toTaskRow({ ...newTask, position: NEW_POSITION }, newTask.attachments)).select('id').single();
    if (INSERT_ERROR) return false;
    const ARE_SAVED = await this.saveRelations(SAVED_TASK.id, newTask.assignedContactIds, newTask.subtasks);
    if (!ARE_SAVED) await this.deleteTask(SAVED_TASK.id);
    return ARE_SAVED && (await this.loadTasks());
  }

  /**
   * Saves all fields of a task, replaces its subtasks and contacts and reloads all tasks.
   * @param changedTask - Task with its id and new values.
   * @returns True if saving succeeded.
   */
  async updateTask(changedTask: ChangedTaskData): Promise<boolean> {
    if (this.guest.isActive()) return this.updateLocalTask(changedTask);
    const { error: UPDATE_ERROR } = await this.database
      .from('tasks').update(toTaskRow(changedTask, changedTask.attachments)).eq('id', changedTask.id);
    if (UPDATE_ERROR || !(await this.clearRelations(changedTask.id))) return false;
    const ARE_SAVED = await this.saveRelations(
      changedTask.id, changedTask.assignedContactIds, changedTask.subtasks);
    return ARE_SAVED && (await this.loadTasks());
  }

  /**
   * Deletes a task permanently and removes it from allTasks.
   * @param taskId - Id of the task to delete.
   * @returns True if deleting succeeded.
   */
  async deleteTask(taskId: number): Promise<boolean> {
    const IS_DELETED = await this.guest.writeRemote(() => this.database.from('tasks').delete().eq('id', taskId));
    if (!IS_DELETED) return false;
    if (this.guest.isActive()) this.attachmentService.removeLocalAttachments(taskId);
    return this.changeTasks((tasks) => tasks.filter((task) => task.id !== taskId));
  }

  /**
   * Moves a task to a status and position right away and puts it back if saving fails.
   * @param taskId - Id of the task to move.
   * @param newStatus - Status of the target column.
   * @param newPosition - Position inside the target column.
   * @returns True if saving succeeded.
   */
  async changeStatus(taskId: number, newStatus: TaskStatus, newPosition: number): Promise<boolean> {
    const OLD_TASK = this.allTasks().find((task) => task.id === taskId);
    if (!OLD_TASK) return false;
    this.placeTask(taskId, newStatus, newPosition);
    const IS_MOVED = await this.guest.writeRemote(() => this.database
      .from('tasks').update({ status: newStatus, position: newPosition }).eq('id', taskId));
    if (!IS_MOVED) this.placeTask(taskId, OLD_TASK.status, OLD_TASK.position);
    return IS_MOVED;
  }

  /**
   * Moves a task to the end of a column and saves it.
   * @param taskId - Id of the task.
   * @param newStatus - Status of the target column.
   * @returns True when the task was saved.
   */
  async moveToColumnEnd(taskId: number, newStatus: TaskStatus): Promise<boolean> {
    return this.changeStatus(taskId, newStatus, this.nextPosition(newStatus));
  }

  /**
   * Sets the status and position of a task in the local list.
   * @param taskId - Id of the task.
   * @param newStatus - Status of the column.
   * @param newPosition - Position inside the column.
   */
  private placeTask(taskId: number, newStatus: TaskStatus, newPosition: number): void {
    this.changeTasks((tasks) => tasks.map((task) =>
      (task.id === taskId ? { ...task, status: newStatus, position: newPosition } : task)));
  }

  /**
   * Checks or unchecks a subtask.
   * @param subtaskId - Id of the subtask.
   * @param isDone - New done state.
   * @returns True if saving succeeded.
   */
  async toggleSubtask(subtaskId: number, isDone: boolean): Promise<boolean> {
    const IS_TOGGLED = await this.guest.writeRemote(() => this.database
      .from('subtasks').update({ done: isDone }).eq('id', subtaskId));
    if (!IS_TOGGLED) return false;
    return this.changeTasks((tasks) => tasks.map((task) => this.withSubtaskDone(task, subtaskId, isDone)));
  }

  /**
   * Changes the title of a subtask.
   * @param subtaskId - Id of the subtask.
   * @param newTitle - New title.
   * @returns True if saving succeeded.
   */
  async renameSubtask(subtaskId: number, newTitle: string): Promise<boolean> {
    const IS_RENAMED = await this.guest.writeRemote(() => this.database
      .from('subtasks').update({ title: newTitle }).eq('id', subtaskId));
    if (!IS_RENAMED) return false;
    return this.changeSubtasks((subtasks) =>
      subtasks.map((subtask) => (subtask.id === subtaskId ? { ...subtask, title: newTitle } : subtask)));
  }

  /**
   * Deletes a subtask permanently.
   * @param subtaskId - Id of the subtask.
   * @returns True if deleting succeeded.
   */
  async deleteSubtask(subtaskId: number): Promise<boolean> {
    const IS_DELETED = await this.guest.writeRemote(() =>
      this.database.from('subtasks').delete().eq('id', subtaskId));
    if (!IS_DELETED) return false;
    return this.changeSubtasks((subtasks) => subtasks.filter((subtask) => subtask.id !== subtaskId));
  }

  /**
   * Applies a change to the subtasks of all loaded tasks.
   * @param change - Returns the new subtask list of a task.
   * @returns Always true, so callers can return it directly.
   */
  private changeSubtasks(change: (subtasks: SubtaskData[]) => SubtaskData[]): boolean {
    return this.changeTasks((tasks) => tasks.map((task) => ({ ...task, subtasks: change(task.subtasks) })));
  }

  /**
   * Applies a change to allTasks and mirrors it to the guest storage.
   * @param change - Returns the new task list.
   * @returns Always true, so callers can return it directly.
   */
  private changeTasks(change: (tasks: TaskData[]) => TaskData[]): boolean {
    this.allTasks.update(change);
    if (this.guest.isActive()) this.guest.saveValue('tasks', this.allTasks());
    return true;
  }

  /**
   * Shows the saved guest tasks without contacts the guest has deleted.
   * @param savedTasks - Tasks from the guest storage.
   * @returns Always true.
   */
  private loadLocalTasks(savedTasks: TaskData[]): boolean {
    const SAVED_CONTACTS = this.guest.loadValue<ContactData[]>('contacts');
    const KNOWN_IDS = new Set(SAVED_CONTACTS?.map((contact) => contact.id));
    this.hasLoaded.set(true);
    return this.changeTasks(() => savedTasks.map((task) => (SAVED_CONTACTS ? {
      ...task,
      assignedContactIds: task.assignedContactIds.filter((contactId) => KNOWN_IDS.has(contactId)),
    } : task)));
  }

  /**
   * Creates a task only in the local guest storage.
   * @param newTask - Task without id and position.
   * @returns False if the images did not fit into the local storage, otherwise true.
   */
  private createLocalTask(newTask: NewTaskData): boolean {
    const LOCAL_TASK = this.toLocalTask(
      { ...newTask, id: this.guest.nextId(), position: this.nextPosition(newTask.status) }, 0);
    if (!this.saveLocalAttachments(LOCAL_TASK.id, newTask.attachments)) return false;
    return this.changeTasks((tasks) => [...tasks, LOCAL_TASK]);
  }

  /**
   * Replaces a task only in the local guest storage.
   * @param changedTask - Task with its id and new values.
   * @returns False if the images did not fit into the local storage, otherwise true.
   */
  private updateLocalTask(changedTask: ChangedTaskData): boolean {
    const OLD_COUNT = this.allTasks().find((task) => task.id === changedTask.id)?.attachmentCount ?? 0;
    const LOCAL_TASK = this.toLocalTask(changedTask, OLD_COUNT);
    if (!this.saveLocalAttachments(LOCAL_TASK.id, changedTask.attachments)) return false;
    return this.changeTasks((tasks) => tasks.map((task) => (task.id === LOCAL_TASK.id ? LOCAL_TASK : task)));
  }

  /**
   * Gives every subtask of a task a local id and replaces the images by their count.
   * @param changedTask - Task with its id and subtasks without ids.
   * @param previousCount - Image count to keep if the task has no new images.
   * @returns The task with local subtask ids and without image data.
   */
  private toLocalTask(changedTask: ChangedTaskData, previousCount: number): TaskData {
    const { attachments: NEW_ATTACHMENTS, ...TASK_FIELDS } = changedTask;
    const SUBTASKS = changedTask.subtasks.map((subtask) => ({ ...subtask, id: this.guest.nextId() }));
    return { ...TASK_FIELDS, subtasks: SUBTASKS, attachmentCount: NEW_ATTACHMENTS?.length ?? previousCount };
  }

  /**
   * Saves the images of a guest task in the local storage.
   * @param taskId - Id of the task.
   * @param attachments - Images to save, or undefined to leave the saved images untouched.
   * @returns False if the images did not fit into the local storage, otherwise true.
   */
  private saveLocalAttachments(taskId: number, attachments?: AttachmentData[]): boolean {
    return !attachments || this.attachmentService.saveLocalAttachments(taskId, attachments);
  }

  /**
   * Returns the position after the last task of a column.
   * @param status - Status of the column.
   * @returns 1 for an empty column, otherwise the highest position plus 1.
   */
  private nextPosition(status: TaskStatus): number {
    const COLUMN_POSITIONS = this.allTasks()
      .filter((task) => task.status === status).map((task) => task.position);
    return COLUMN_POSITIONS.length === 0 ? 1 : Math.max(...COLUMN_POSITIONS) + 1;
  }

  /**
   * Returns a copy of a task with one subtask set to a done state.
   * @param task - Task that may contain the subtask.
   * @param subtaskId - Id of the subtask.
   * @param isDone - New done state.
   * @returns The changed copy.
   */
  private withSubtaskDone(task: TaskData, subtaskId: number, isDone: boolean): TaskData {
    const CHANGED_SUBTASKS = task.subtasks.map((subtask) =>
      (subtask.id === subtaskId ? { ...subtask, done: isDone } : subtask));
    return { ...task, subtasks: CHANGED_SUBTASKS };
  }

  /**
   * Saves the contact links and subtasks of a task.
   * @param taskId - Id of the task.
   * @param contactIds - Ids of the assigned contacts.
   * @param subtasks - Subtasks without ids.
   * @returns True if both were saved.
   */
  private async saveRelations(
    taskId: number,
    contactIds: number[],
    subtasks: Omit<SubtaskData, 'id'>[],
  ): Promise<boolean> {
    const LINK_ROWS = contactIds.map((contactId) => ({ task_id: taskId, contact_id: contactId }));
    const SUBTASK_ROWS = subtasks.map(({ title, done }) => ({ task_id: taskId, title, done }));
    const SAVE_RESULTS = await Promise.all([
      this.insertRows('task_contacts', LINK_ROWS),
      this.insertRows('subtasks', SUBTASK_ROWS),
    ]);
    return SAVE_RESULTS.every(Boolean);
  }

  /**
   * Inserts rows into a table.
   * @param table - Name of the table.
   * @param rows - Rows to insert, an empty list does nothing.
   * @returns True if inserting succeeded.
   */
  private async insertRows(table: string, rows: object[]): Promise<boolean> {
    if (rows.length === 0) return true;
    const { error: INSERT_ERROR } = await this.database.from(table).insert(rows);
    return !INSERT_ERROR;
  }

  /**
   * Deletes the contact links and subtasks of a task. The contacts themselves stay untouched.
   * @param taskId - Id of the task.
   * @returns True if both were deleted.
   */
  private async clearRelations(taskId: number): Promise<boolean> {
    const CLEAR_RESULTS = await Promise.all([
      this.database.from('task_contacts').delete().eq('task_id', taskId),
      this.database.from('subtasks').delete().eq('task_id', taskId),
    ]);
    return CLEAR_RESULTS.every((result) => !result.error);
  }
}
