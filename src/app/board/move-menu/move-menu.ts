import { Component, computed, input, output } from '@angular/core';
import { TaskStatus } from '../../models/task-data';
import { Dropdown } from '../../shared/dropdown';
import { STATUS_LABELS } from '../../shared/task-labels';

const TASK_STATUSES = Object.keys(STATUS_LABELS) as TaskStatus[];

@Component({
  selector: 'app-move-menu',
  templateUrl: './move-menu.html',
  styleUrl: './move-menu.scss',
  host: {
    '(document:click)': 'closeOnOutsideClick($event)',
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

  protected handleClosed(): void {}

  protected selectStatus(newStatus: TaskStatus): void {
    this.closeList();
    this.statusSelected.emit(newStatus);
  }
}
