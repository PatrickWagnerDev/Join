import { Service, inject, signal } from '@angular/core';
import { Supabase } from './supabase';
import { SubtaskData } from '../models/subtask-data';
import { ChangedTaskData, NewTaskData, TaskData, TaskStatus } from '../models/task-data';
import { TASK_COLUMNS, TaskRow, mapTaskRow, toTaskFields } from '../shared/task-mapper';

@Service()
export class Tasks {
  private readonly database = inject(Supabase).client;
  readonly allTasks = signal<TaskData[]>([]);

  /**
   * Loads all tasks with subtasks and assigned contacts into allTasks.
   * @returns True if loading succeeded.
   */
  async loadTasks(): Promise<boolean> {
    const { data: LOADED_ROWS, error: LOAD_ERROR } = await this.database
      .from('tasks').select(TASK_COLUMNS).order('position').order('created_at');
    if (LOAD_ERROR) return false;
    this.allTasks.set((LOADED_ROWS as TaskRow[]).map(mapTaskRow));
    return true;
  }

  /**
   * Saves a new task at the end of its column and reloads all tasks.
   * @param newTask - Task without id and position.
   * @returns True if the task and its relations were saved.
   */
  async createTask(newTask: NewTaskData): Promise<boolean> {
    const NEW_POSITION = this.nextPosition(newTask.status);
    const { data: SAVED_TASK, error: INSERT_ERROR } = await this.database
      .from('tasks').insert(toTaskFields({ ...newTask, position: NEW_POSITION })).select('id').single();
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
    const { error: UPDATE_ERROR } = await this.database
      .from('tasks').update(toTaskFields(changedTask)).eq('id', changedTask.id);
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
    const { error: DELETE_ERROR } = await this.database.from('tasks').delete().eq('id', taskId);
    if (DELETE_ERROR) return false;
    this.allTasks.update((tasks) => tasks.filter((task) => task.id !== taskId));
    return true;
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
    const { error: MOVE_ERROR } = await this.database
      .from('tasks').update({ status: newStatus, position: newPosition }).eq('id', taskId);
    if (MOVE_ERROR) this.placeTask(taskId, OLD_TASK.status, OLD_TASK.position);
    return !MOVE_ERROR;
  }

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
    this.allTasks.update((tasks) => tasks.map((task) =>
      (task.id === taskId ? { ...task, status: newStatus, position: newPosition } : task)));
  }

  /**
   * Checks or unchecks a subtask.
   * @param subtaskId - Id of the subtask.
   * @param isDone - New done state.
   * @returns True if saving succeeded.
   */
  async toggleSubtask(subtaskId: number, isDone: boolean): Promise<boolean> {
    const { error: TOGGLE_ERROR } = await this.database
      .from('subtasks').update({ done: isDone }).eq('id', subtaskId);
    if (TOGGLE_ERROR) return false;
    this.allTasks.update((tasks) => tasks.map((task) => this.withSubtaskDone(task, subtaskId, isDone)));
    return true;
  }

  /**
   * Changes the title of a subtask.
   * @param subtaskId - Id of the subtask.
   * @param newTitle - New title.
   * @returns True if saving succeeded.
   */
  async renameSubtask(subtaskId: number, newTitle: string): Promise<boolean> {
    const { error: RENAME_ERROR } = await this.database.from('subtasks').update({ title: newTitle }).eq('id', subtaskId);
    if (RENAME_ERROR) return false;
    this.changeSubtasks((subtasks) =>
      subtasks.map((subtask) => (subtask.id === subtaskId ? { ...subtask, title: newTitle } : subtask)));
    return true;
  }

  /**
   * Deletes a subtask permanently.
   * @param subtaskId - Id of the subtask.
   * @returns True if deleting succeeded.
   */
  async deleteSubtask(subtaskId: number): Promise<boolean> {
    const { error: DELETE_ERROR } = await this.database.from('subtasks').delete().eq('id', subtaskId);
    if (DELETE_ERROR) return false;
    this.changeSubtasks((subtasks) => subtasks.filter((subtask) => subtask.id !== subtaskId));
    return true;
  }

  /**
   * Applies a change to the subtasks of all loaded tasks.
   * @param change - Returns the new subtask list of a task.
   */
  private changeSubtasks(change: (subtasks: SubtaskData[]) => SubtaskData[]): void {
    this.allTasks.update((tasks) => tasks.map((task) => ({ ...task, subtasks: change(task.subtasks) })));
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
