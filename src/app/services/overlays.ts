import { Service, signal } from '@angular/core';
import { TaskData, TaskStatus } from '../models/task-data';

export type DetailFocus = 'close' | 'edit' | 'delete';

export type OverlayState =
  | { kind: 'task-detail'; taskId: number; focusTarget?: DetailFocus }
  | { kind: 'delete-task'; task: TaskData }
  | { kind: 'edit-task'; task: TaskData }
  | { kind: 'add-task'; status: TaskStatus };

@Service()
export class Overlays {
  readonly activeOverlay = signal<OverlayState | null>(null);
  private openerElement: HTMLElement | null = null;

  /**
   * Opens an overlay and closes the one that was open before.
   * @param overlayState - Kind of overlay and the data it needs.
   */
  openOverlay(overlayState: OverlayState): void {
    if (!this.activeOverlay()) this.openerElement = this.findFocusedElement();
    this.activeOverlay.set(overlayState);
  }

  /** Closes the open overlay and moves the focus back to the element that opened it. */
  closeOverlay(): void {
    this.activeOverlay.set(null);
    this.openerElement?.focus({ preventScroll: true });
    this.openerElement = null;
  }

  /**
   * Gets the element that has the focus right now.
   * @returns The focused element, or null if there is none.
   */
  private findFocusedElement(): HTMLElement | null {
    return document.activeElement instanceof HTMLElement ? document.activeElement : null;
  }
}
