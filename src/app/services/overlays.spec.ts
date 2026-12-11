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
  subtasks: [],
};

describe('Overlays', () => {
  let service: Overlays;

  beforeEach(() => {
    service = TestBed.inject(Overlays);
  });

  it('starts without an open overlay', () => {
    expect(service.activeOverlay()).toBeNull();
  });

  it('opens an overlay', () => {
    service.openOverlay({ kind: 'task-detail', taskId: 3 });
    expect(service.activeOverlay()).toEqual({ kind: 'task-detail', taskId: 3 });
  });

  it('closes the open overlay', () => {
    service.openOverlay({ kind: 'task-detail', taskId: 3 });
    service.closeOverlay();
    expect(service.activeOverlay()).toBeNull();
  });

  it('replaces the open overlay with the delete confirmation', () => {
    service.openOverlay({ kind: 'task-detail', taskId: 3 });
    service.openOverlay({ kind: 'delete-task', task: DELETED_TASK });
    expect(service.activeOverlay()).toEqual({ kind: 'delete-task', task: DELETED_TASK });
  });

  it('moves the focus back to the opener after switching overlays', () => {
    const OPENER_BUTTON = document.body.appendChild(document.createElement('button'));
    OPENER_BUTTON.focus();
    service.openOverlay({ kind: 'task-detail', taskId: 3 });
    OPENER_BUTTON.blur();
    service.openOverlay({ kind: 'delete-task', task: DELETED_TASK });
    service.closeOverlay();
    expect(document.activeElement).toBe(OPENER_BUTTON);
    OPENER_BUTTON.remove();
  });

  it('keeps the task of the edit dialog', () => {
    const OVERLAYS = TestBed.inject(Overlays);
    OVERLAYS.openOverlay({ kind: 'edit-task', task: DELETED_TASK });
    expect(OVERLAYS.activeOverlay()).toEqual({ kind: 'edit-task', task: DELETED_TASK });
  });
});
