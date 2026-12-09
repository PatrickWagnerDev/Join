import { Component, DestroyRef, computed, inject, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Contacts } from '../services/contacts';
import { OverlayState, Overlays } from '../services/overlays';
import { Tasks } from '../services/tasks';
import { TaskData, TaskStatus } from '../models/task-data';
import { TaskCard } from './task-card/task-card';
import { TaskDetail } from './task-detail/task-detail';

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
  imports: [TaskCard, TaskDetail],
  selector: 'app-board',
  templateUrl: './board.html',
  styleUrl: './board.scss',
})
export class Board {
  private readonly tasksService = inject(Tasks);
  private readonly contactsService = inject(Contacts);
  private readonly router = inject(Router);
  private readonly overlaysService = inject(Overlays);
  protected readonly boardColumns = BOARD_COLUMNS;
  protected readonly tasksByStatus = computed(() => this.groupByStatus(this.tasksService.allTasks()));
  protected readonly detailTask = computed(() => this.findDetailTask(this.overlaysService.activeOverlay()));
  private readonly taskDetail = viewChild(TaskDetail);

  constructor() {
    this.tasksService.loadTasks();
    this.contactsService.loadContacts();
    inject(DestroyRef).onDestroy(() => this.overlaysService.closeOverlay());
  }

  /**
   * Opens the detail overlay of a task.
   * @param taskId - Id of the clicked task.
   */
  protected openTaskDetail(taskId: number): void {
    this.overlaysService.openOverlay({ kind: 'task-detail', taskId });
  }

  /** Removes the overlay after its closing animation. */
  protected closeOverlay(): void {
    this.overlaysService.closeOverlay();
  }

  /**
   * Starts closing the detail when the click hits the backdrop, not the overlay itself.
   * @param pointerEvent - Mouse down event of the backdrop.
   */
  protected closeOnBackdrop(pointerEvent: MouseEvent): void {
    if (pointerEvent.target !== pointerEvent.currentTarget) return;
    this.taskDetail()?.closeDetail();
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

  /**
   * Finds the task of an open detail overlay in the current task list.
   * @param overlayState - Open overlay or null.
   * @returns The task, or null if no detail is open or the task is gone.
   */
  private findDetailTask(overlayState: OverlayState | null): TaskData | null {
    if (overlayState?.kind !== 'task-detail') return null;
    return this.tasksService.allTasks().find((task) => task.id === overlayState.taskId) ?? null;
  }
}
