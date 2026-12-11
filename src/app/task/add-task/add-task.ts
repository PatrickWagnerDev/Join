import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { NewTaskData } from '../../models/task-data';
import { Tasks } from '../../services/tasks';
import { Toasts } from '../../services/toasts';
import { Saver } from '../../shared/saver';
import { TASK_ERROR_MESSAGES } from '../../shared/validators/task-validators';
import { TaskForm } from '../task-form/task-form';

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

  constructor() {
    this.tasksService.loadTasks();
  }

  async saveTask(newTask: NewTaskData): Promise<void> {
    const IS_SAVED = await this.saver.runSave(() => this.tasksService.createTask(newTask));
    if (!IS_SAVED) return;
    this.toastsService.showToast('Task added to board');
    this.router.navigate(['/board']);
  }
}
