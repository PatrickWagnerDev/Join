import { CdkDrag, CdkDragDrop, CdkDropList, CdkDropListGroup } from '@angular/cdk/drag-drop';
import { BreakpointObserver } from '@angular/cdk/layout';
import { CdkScrollable } from '@angular/cdk/scrolling';
import {
  Component, DestroyRef, ElementRef, computed, inject, signal, viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { map } from 'rxjs';
import { Contacts } from '../services/contacts';
import { DetailFocus, OverlayState, Overlays } from '../services/overlays';
import { Tasks } from '../services/tasks';
import { Toasts } from '../services/toasts';
import { TaskData, TaskStatus } from '../models/task-data';
import { getDropPosition } from '../shared/drop-position';
import { DeleteDialog } from '../shared/delete-dialog/delete-dialog';
import { Dialog } from '../shared/dialog';
import { filterTasksByText } from '../shared/task-filter';
import { TaskAdd } from './task-add/task-add';
import { TaskCard } from './task-card/task-card';
import { TaskDetail } from './task-detail/task-detail';
import { TaskEdit } from './task-edit/task-edit';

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

const DRAG_START_DELAYS = { touch: 300, mouse: 0 };

const TABLET_LAYOUT_QUERY = '(max-width: 74.375rem)';

const MOBILE_LAYOUT_QUERY = '(max-width: 64rem)';

@Component({
  host: { class: 'page-scroll' },
  hostDirectives: [CdkScrollable],
  imports: [CdkDrag, CdkDropList, CdkDropListGroup, TaskAdd, TaskCard, DeleteDialog, TaskDetail, TaskEdit],
  selector: 'app-board',
  templateUrl: './board.html',
  styleUrl: './board.scss',
})
export class Board {
  private readonly tasksService = inject(Tasks);
  private readonly contactsService = inject(Contacts);
  private readonly overlaysService = inject(Overlays);
  private readonly toastsService = inject(Toasts);
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly router = inject(Router);
  protected readonly boardColumns = BOARD_COLUMNS;
  protected readonly dragStartDelays = DRAG_START_DELAYS;
  protected readonly listOrientation = toSignal(
    this.breakpointObserver.observe(TABLET_LAYOUT_QUERY)
      .pipe(map((breakpointState) => (breakpointState.matches ? 'horizontal' : 'vertical'))),
    { initialValue: 'vertical' as const },
  );
  protected readonly searchText = signal('');
  private readonly visibleTasks = computed(() => filterTasksByText(this.tasksService.allTasks(), this.searchText()));
  protected readonly tasksByStatus = computed(() => this.groupByStatus(this.visibleTasks()));
  private readonly allTasksByStatus = computed(() => this.groupByStatus(this.tasksService.allTasks()));
  protected readonly hasNoResults = computed(() => !!this.searchText().trim() && this.visibleTasks().length === 0);
  protected readonly detailTask = computed(() => this.findDetailTask(this.overlaysService.activeOverlay()));
  protected readonly deleteDialogTask = computed(() =>
    this.findDialogTask(this.overlaysService.activeOverlay(), 'delete-task'));
  protected readonly deleteOpenTask = computed(() => {
    const OPEN_TASK = this.deleteDialogTask();
    return async () => !!OPEN_TASK && this.tasksService.deleteTask(OPEN_TASK.id);
  });
  protected readonly editDialogTask = computed(() =>
    this.findDialogTask(this.overlaysService.activeOverlay(), 'edit-task'));
  protected readonly addTaskStatus = computed(() => this.findAddTaskStatus(this.overlaysService.activeOverlay()));
  protected readonly detailFocus = computed(() => this.findDetailFocus(this.overlaysService.activeOverlay()));
  private readonly addTaskButton = viewChild.required<ElementRef<HTMLButtonElement>>('addTaskButton');

  /** Loads tasks and contacts and closes any overlay when the board is left. */
  constructor() {
    this.tasksService.loadTasks();
    this.contactsService.loadContacts();
    inject(DestroyRef).onDestroy(() => this.overlaysService.closeOverlay());
  }

  /**
   * Opens the detail overlay of a task.
   * @param taskId - Id of the clicked task.
   * @param focusTarget - Button of the detail that gets the focus.
   */
  protected openTaskDetail(taskId: number, focusTarget: DetailFocus = 'close'): void {
    this.overlaysService.openOverlay({ kind: 'task-detail', taskId, focusTarget });
  }

  /** Removes the overlay after its closing animation. */
  protected closeOverlay(): void {
    this.overlaysService.closeOverlay();
  }

  /**
   * Starts closing a dialog when the click hits the backdrop, not the dialog itself.
   * @param pointerEvent - Mouse down event of the backdrop.
   * @param openDialog - Dialog inside the backdrop.
   */
  protected closeOnBackdrop(pointerEvent: MouseEvent, openDialog: Dialog): void {
    if (pointerEvent.target !== pointerEvent.currentTarget) return;
    openDialog.closeDialog();
  }

  /**
   * Replaces the detail overlay with the delete confirmation of the task.
   * @param taskToDelete - Task the user wants to delete.
   */
  protected openDeleteTask(taskToDelete: TaskData): void {
    this.overlaysService.openOverlay({ kind: 'delete-task', task: taskToDelete });
  }

  /**
   * Goes back from the delete confirmation to the detail overlay of the task.
   * @param keptTask - Task the user did not delete.
   */
  protected cancelDeleteTask(keptTask: TaskData): void {
    this.openTaskDetail(keptTask.id, 'delete');
  }

  /** Closes the delete confirmation and shows the success toast. */
  protected finishDeleteTask(): void {
    this.overlaysService.closeOverlay();
    this.addTaskButton().nativeElement.focus({ preventScroll: true });
    this.toastsService.showToast('Task successfully deleted');
  }

  /**
   * Replaces the detail overlay with the edit dialog of the task.
   * @param taskToEdit - Task the user wants to change.
   */
  protected openEditTask(taskToEdit: TaskData): void {
    this.overlaysService.openOverlay({ kind: 'edit-task', task: taskToEdit });
  }

  /**
   * Goes back from the edit dialog to the detail overlay without saving.
   * @param keptTask - Task the user did not change.
   */
  protected cancelEditTask(keptTask: TaskData): void {
    this.openTaskDetail(keptTask.id, 'edit');
  }

  /**
   * Goes back to the detail overlay of the saved task and shows the success toast.
   * @param updatedTask - Task the user changed.
   */
  protected finishEditTask(updatedTask: TaskData): void {
    this.openTaskDetail(updatedTask.id, 'edit');
    this.toastsService.showToast('Task successfully updated');
  }

  /**
   * Saves the new column and position of a dropped task.
   * @param dropEvent - Drop event of the target column.
   */
  protected async moveTask(dropEvent: CdkDragDrop<TaskStatus, TaskStatus, TaskData>): Promise<void> {
    const MOVED_TASK = dropEvent.item.data;
    const NEW_STATUS = dropEvent.container.data;
    const IS_SAME_PLACE = dropEvent.previousContainer === dropEvent.container
      && dropEvent.previousIndex === dropEvent.currentIndex;
    if (IS_SAME_PLACE) return;
    const NEW_POSITION = getDropPosition(this.allTasksByStatus()[NEW_STATUS], this.tasksByStatus()[NEW_STATUS],
      MOVED_TASK.id, dropEvent.currentIndex);
    const IS_SAVED = await this.tasksService.changeStatus(MOVED_TASK.id, NEW_STATUS, NEW_POSITION);
    if (!IS_SAVED) this.toastsService.showToast('Task could not be moved');
  }

  /**
   * Moves a task to the end of another column and shows a toast when saving fails.
   * @param taskId - Id of the task.
   * @param newStatus - Status of the target column.
   */
  protected async moveTaskTo(taskId: number, newStatus: TaskStatus): Promise<void> {
    const IS_SAVED = await this.tasksService.moveToColumnEnd(taskId, newStatus);
    if (!IS_SAVED) this.toastsService.showToast('Task could not be moved');
  }

  /**
   * Opens the add task overlay with the status of the clicked column,
   * or links to the add task page on mobile.
   * @param status - Status the new task should get.
   */
  protected openAddTask(status: TaskStatus): void {
    if (this.breakpointObserver.isMatched(MOBILE_LAYOUT_QUERY)) {
      this.router.navigate(['/add-task'], { queryParams: { status } });
      return;
    }
    this.overlaysService.openOverlay({ kind: 'add-task', status });
  }

  /** Closes the add task overlay and shows the success toast. */
  protected finishAddTask(): void {
    this.overlaysService.closeOverlay();
    this.toastsService.showToast('Task added to board');
  }

  /**
   * Sorts tasks into one list per status, ordered by position.
   * @param tasks - All tasks in any order.
   * @returns One task list per status.
   */
  private groupByStatus(tasks: TaskData[]): Record<TaskStatus, TaskData[]> {
    const GROUPED_TASKS: Record<TaskStatus, TaskData[]> = {
      'todo': [], 'in-progress': [], 'await-feedback': [], 'done': [],
    };
    const SORTED_TASKS = [...tasks].sort((firstTask, secondTask) => firstTask.position - secondTask.position);
    for (const CURRENT_TASK of SORTED_TASKS) GROUPED_TASKS[CURRENT_TASK.status].push(CURRENT_TASK);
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

  /**
   * Gets the button the detail overlay should focus.
   * @param overlayState - Open overlay or null.
   * @returns The wanted button, the close button by default.
   */
  private findDetailFocus(overlayState: OverlayState | null): DetailFocus {
    return overlayState?.kind === 'task-detail' ? overlayState.focusTarget ?? 'close' : 'close';
  }

  /**
   * Gets the task of an open delete or edit dialog.
   * @param overlayState - Open overlay or null.
   * @param dialogKind - Dialog the task is wanted for.
   * @returns The task, or null if this dialog is not open.
   */
  private findDialogTask(overlayState: OverlayState | null, dialogKind: 'delete-task' | 'edit-task'): TaskData | null {
    if (!overlayState || !('task' in overlayState)) return null;
    return overlayState.kind === dialogKind ? overlayState.task : null;
  }

  /**
   * Gets the preset status of an open add task overlay.
   * @param overlayState - Open overlay or null.
   * @returns The status, or null if the add task overlay is not open.
   */
  private findAddTaskStatus(overlayState: OverlayState | null): TaskStatus | null {
    return overlayState?.kind === 'add-task' ? overlayState.status : null;
  }
}
