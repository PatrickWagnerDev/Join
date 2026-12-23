import { TestBed } from '@angular/core/testing';
import { TaskData } from '../models/task-data';
import { Overlays } from './overlays';

const DELETED_TASK: TaskData = {
  id: 3,
  title: 'Test task',
  description: null,
  dueDate: '2026-12-20',
  priority: 'low',
  category: 'user-story',
  status: 'todo',
  position: 1,
  assignedContactIds: [],
  attachmentCount: 0,
  subtasks: [],
};

describe('Overlays', () => {
  let overlaysService: Overlays;

  beforeEach(() => {
    overlaysService = TestBed.inject(Overlays);
  });

  it('starts without an open overlay', () => {
    expect(overlaysService.activeOverlay()).toBeNull();
  });

  it('opens an overlay', () => {
    overlaysService.openOverlay({ kind: 'task-detail', taskId: 3 });
    expect(overlaysService.activeOverlay()).toEqual({ kind: 'task-detail', taskId: 3 });
  });

  it('closes the open overlay', () => {
    overlaysService.openOverlay({ kind: 'task-detail', taskId: 3 });
    overlaysService.closeOverlay();
    expect(overlaysService.activeOverlay()).toBeNull();
  });

  it('replaces the open overlay with the delete confirmation', () => {
    overlaysService.openOverlay({ kind: 'task-detail', taskId: 3 });
    overlaysService.openOverlay({ kind: 'delete-task', task: DELETED_TASK });
    expect(overlaysService.activeOverlay()).toEqual({ kind: 'delete-task', task: DELETED_TASK });
  });

  it('moves the focus back to the opener after switching overlays', () => {
    const OPENER_BUTTON = document.body.appendChild(document.createElement('button'));
    OPENER_BUTTON.focus();
    overlaysService.openOverlay({ kind: 'task-detail', taskId: 3 });
    OPENER_BUTTON.blur();
    overlaysService.openOverlay({ kind: 'delete-task', task: DELETED_TASK });
    overlaysService.closeOverlay();
    expect(document.activeElement).toBe(OPENER_BUTTON);
    OPENER_BUTTON.remove();
  });

  it('keeps the task of the edit dialog', () => {
    const OVERLAY_SERVICE = TestBed.inject(Overlays);
    OVERLAY_SERVICE.openOverlay({ kind: 'edit-task', task: DELETED_TASK });
    expect(OVERLAY_SERVICE.activeOverlay()).toEqual({ kind: 'edit-task', task: DELETED_TASK });
  });
});
