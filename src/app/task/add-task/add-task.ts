import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { NewTaskData, TASK_STATUSES, TaskStatus } from '../../models/task-data';
import { Tasks } from '../../services/tasks';
import { Toasts } from '../../services/toasts';
import { Saver } from '../../shared/saver';
import { TASK_ERROR_MESSAGES } from '../../shared/validators/task-validators';
import { TaskForm } from '../task-form/task-form';

const PRESET_STATUSES = TASK_STATUSES.filter((status) => status !== 'done');

/**
 * Turns the status from the address into a column status.
 * @param rawStatus - Value of the status query parameter.
 * @returns The matching status, or todo for a missing or unknown value.
 */
function toPresetStatus(rawStatus: string | null): TaskStatus {
  return PRESET_STATUSES.find((status) => status === rawStatus) ?? 'todo';
}

@Component({
  host: { class: 'page-scroll' },
  imports: [TaskForm],
  selector: 'app-add-task',
  styleUrl: './add-task.scss',
  templateUrl: './add-task.html',
})
export class AddTask {
  private readonly tasksService = inject(Tasks);
  private readonly toastsService = inject(Toasts);
  private readonly router = inject(Router);
  private readonly saver = new Saver(TASK_ERROR_MESSAGES['saveFailed']);
  readonly isSaving = this.saver.isSaving;
  readonly saveErrorText = this.saver.errorText;
  readonly presetStatus = toSignal(
    inject(ActivatedRoute).queryParamMap
      .pipe(map((queryParams) => toPresetStatus(queryParams.get('status')))),
    { requireSync: true },
  );

  /** Loads the tasks, which the position of a new task depends on. */
  constructor() {
    this.tasksService.loadTasks();
  }

  /**
   * Saves the new task and opens the board, or shows an error if saving fails.
   * @param newTask - Values of the task form.
   */
  async saveTask(newTask: NewTaskData): Promise<void> {
    const IS_SAVED = await this.saver.runSave(() => this.tasksService.createTask(newTask));
    if (!IS_SAVED) return;
    this.toastsService.showToast('Task added to board');
    this.router.navigate(['/board']);
  }
}
