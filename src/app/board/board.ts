import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Contacts } from '../services/contacts';
import { Tasks } from '../services/tasks';
import { TaskData, TaskStatus } from '../models/task-data';
import { TaskCard } from './task-card/task-card';

interface BoardColumn {
  status: TaskStatus;
  title: string;
  hasAddButton: boolean;
}

const BOARD_COLUMNS: BoardColumn[] = [
  { status: 'todo', title: 'To do', hasAddButton: true },
  { status: 'in-progress', title: 'In progress', hasAddButton: true },
  { status: 'await-feedback', title: 'Await feedback', hasAddButton: true },
  { status: 'done', title: 'Done', hasAddButton: false },
];

@Component({
  host: { class: 'page-scroll' },
  imports: [TaskCard],
  selector: 'app-board',
  templateUrl: './board.html',
  styleUrl: './board.scss',
})
export class Board {
  private readonly tasksService = inject(Tasks);
  private readonly contactsService = inject(Contacts);
  private readonly router = inject(Router);
  protected readonly boardColumns = BOARD_COLUMNS;
  protected readonly tasksByStatus = computed(() => this.groupByStatus(this.tasksService.allTasks()));

  constructor() {
    this.tasksService.loadTasks();
    this.contactsService.loadContacts();
  }

  /**
   * Opens the add task page. Will be replaced by the add task overlay (E5.4).
   * @param status - Status the new task should get.
   */
  protected openAddTask(status: TaskStatus): void {
    this.router.navigate(['/add-task'], { queryParams: { status } });
  }

  /**
   * Sorts tasks into one list per status, keeping their position order.
   * @param tasks - All tasks sorted by position.
   * @returns One task list per status.
   */
  private groupByStatus(tasks: TaskData[]): Record<TaskStatus, TaskData[]> {
    const GROUPED_TASKS: Record<TaskStatus, TaskData[]> = {
      'todo': [], 'in-progress': [], 'await-feedback': [], 'done': [],
    };
    for (const CURRENT_TASK of tasks) GROUPED_TASKS[CURRENT_TASK.status].push(CURRENT_TASK);
    return GROUPED_TASKS;
  }
}
