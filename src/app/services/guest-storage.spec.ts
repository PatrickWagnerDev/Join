import { TestBed } from '@angular/core/testing';
import { GuestStorage } from './guest-storage';

/**
 * Creates the guest storage on an empty local storage.
 * @returns The guest storage.
 */
function setupStorage(): GuestStorage {
  localStorage.clear();
  return TestBed.inject(GuestStorage);
}

describe('GuestStorage', () => {
  beforeEach(() => localStorage.clear());

  it('starts inactive and becomes active on start', () => {
    const STORAGE = setupStorage();
    expect(STORAGE.isActive()).toBe(false);
    STORAGE.startSession();
    expect(STORAGE.isActive()).toBe(true);
  });

  it('removes old guest data on start', () => {
    const STORAGE = setupStorage();
    STORAGE.saveValue('contacts', [1, 2]);
    STORAGE.startSession();
    expect(STORAGE.loadValue('contacts')).toBeNull();
  });

  it('deletes all guest data on stop and keeps other keys', () => {
    const STORAGE = setupStorage();
    localStorage.setItem('other-key', 'stay');
    STORAGE.startSession();
    STORAGE.saveValue('tasks', [1]);
    STORAGE.endSession();
    expect(STORAGE.isActive()).toBe(false);
    expect(STORAGE.loadValue('tasks')).toBeNull();
    expect(localStorage.getItem('other-key')).toBe('stay');
  });

  it('saves and loads values', () => {
    const STORAGE = setupStorage();
    STORAGE.saveValue('contacts', [{ id: 1 }]);
    expect(STORAGE.loadValue('contacts')).toEqual([{ id: 1 }]);
  });

  it('counts local ids down so they never match Supabase ids', () => {
    const STORAGE = setupStorage();
    expect([STORAGE.nextId(), STORAGE.nextId(), STORAGE.nextId()]).toEqual([-1, -2, -3]);
  });

  it('skips the remote write for a guest', async () => {
    const STORAGE = setupStorage();
    const WRITE = vi.fn();
    STORAGE.startSession();
    expect(await STORAGE.writeRemote(WRITE)).toBe(true);
    expect(WRITE).not.toHaveBeenCalled();
  });

  it('runs the remote write for a normal user and reports errors', async () => {
    const STORAGE = setupStorage();
    expect(await STORAGE.writeRemote(() => Promise.resolve({ error: null }))).toBe(true);
    expect(await STORAGE.writeRemote(() => Promise.resolve({ error: { message: 'failed' } }))).toBe(false);
  });
});
