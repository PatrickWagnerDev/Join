import { Component, DestroyRef, computed, inject, input, output } from '@angular/core';
import { TaskStatus } from '../../models/task-data';
import { Dropdown } from '../../shared/dropdown';
import { STATUS_LABELS } from '../../shared/task-labels';

const TASK_STATUSES = Object.keys(STATUS_LABELS) as TaskStatus[];

@Component({
  selector: 'app-move-menu',
  templateUrl: './move-menu.html',
  styleUrl: './move-menu.scss',
  host: {
    '(keydown.escape)': 'closeListOnEscape($event)',
    '(click)': '$event.stopPropagation()',
    '(keydown.enter)': '$event.stopPropagation()',
    '(mousedown)': '$event.stopPropagation()',
    '(touchstart)': '$event.stopPropagation()',
  },
})
export class MoveMenu extends Dropdown {
  readonly currentStatus = input.required<TaskStatus>();
  readonly statusSelected = output<TaskStatus>();
  protected readonly statusLabels = STATUS_LABELS;
  protected readonly targetStatuses = computed(() =>
    TASK_STATUSES.filter((status) => status !== this.currentStatus()));

  /** Listens in the capture phase, so clicks stopped by other menus still arrive. */
  constructor() {
    super();
    /**
     * Closes the menu on a click outside of it.
     * @param clickEvent - Click event of the document.
     */
    const CLICK_HANDLER = (clickEvent: MouseEvent) => this.closeOnOutsideClick(clickEvent);
    document.addEventListener('click', CLICK_HANDLER, true);
    inject(DestroyRef).onDestroy(() => document.removeEventListener('click', CLICK_HANDLER, true));
  }

  /** Does nothing, because the menu has no state to reset. */
  protected handleClosed(): void {}

  /**
   * Closes the menu and reports the chosen column.
   * @param newStatus - Status of the chosen column.
   */
  protected selectStatus(newStatus: TaskStatus): void {
    this.closeList();
    this.statusSelected.emit(newStatus);
  }
}
