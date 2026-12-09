import { TestBed } from '@angular/core/testing';
import { Overlays } from './overlays';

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
});
