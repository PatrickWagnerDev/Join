import { Service, signal } from '@angular/core';
import { TaskData, TaskStatus } from '../models/task-data';

export type OverlayState =
  | { kind: 'task-detail'; taskId: number }
  | { kind: 'delete-task'; task: TaskData }
  | { kind: 'edit-task'; task: TaskData }
  | { kind: 'add-task'; status: TaskStatus };

@Service()
export class Overlays {
  readonly activeOverlay = signal<OverlayState | null>(null);

  /**
   * Opens an overlay and closes the one that was open before.
   * @param overlayState - Kind of overlay and the data it needs.
   */
  openOverlay(overlayState: OverlayState): void {
    this.activeOverlay.set(overlayState);
  }

  /** Closes the open overlay. */
  closeOverlay(): void {
    this.activeOverlay.set(null);
  }
}
