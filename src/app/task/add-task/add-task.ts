import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { NewTaskData } from '../../models/task-data';
import { Tasks } from '../../services/tasks';
import { Toasts } from '../../services/toasts';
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
  readonly isSaving = signal(false);
  readonly saveErrorText = signal('');

  constructor() {
    this.tasksService.loadTasks();
  }

  async saveTask(newTask: NewTaskData): Promise<void> {
    this.isSaving.set(true);
    this.saveErrorText.set('');
    const IS_SAVED = await this.tasksService.createTask(newTask);
    this.isSaving.set(false);
    if (!IS_SAVED) {
      this.saveErrorText.set(TASK_ERROR_MESSAGES['saveFailed']);
      return;
    }
    this.toastsService.showToast('Task added to board');
    this.router.navigate(['/board']);
  }
}
