import { Service, signal } from '@angular/core';

const GUEST_PREFIX = 'join-guest-';
const ACTIVE_KEY = 'active';
const COUNTER_KEY = 'counter';

@Service()
export class GuestStorage {
  readonly isActive = signal(localStorage.getItem(GUEST_PREFIX + ACTIVE_KEY) === 'true');

  /** Starts a fresh guest session with an empty local storage. */
  startSession(): void {
    this.clearValues();
    this.saveValue(ACTIVE_KEY, true);
    this.isActive.set(true);
  }

  /** Ends the guest session and deletes all local guest data. */
  endSession(): void {
    this.clearValues();
    this.isActive.set(false);
  }

  /**
   * Saves a value in the local storage.
   * @param key - Name of the value without prefix.
   * @param value - Value to save.
   */
  saveValue(key: string, value: unknown): void {
    localStorage.setItem(GUEST_PREFIX + key, JSON.stringify(value));
  }

  /**
   * Reads a value from the local storage.
   * @param key - Name of the value without prefix.
   * @returns The saved value or null.
   */
  loadValue<T>(key: string): T | null {
    const SAVED_TEXT = localStorage.getItem(GUEST_PREFIX + key);
    return SAVED_TEXT === null ? null : (JSON.parse(SAVED_TEXT) as T);
  }

  /**
   * Deletes a value from the local storage.
   * @param key - Name of the value without prefix.
   */
  removeValue(key: string): void {
    localStorage.removeItem(GUEST_PREFIX + key);
  }

  /**
   * Creates an id for a local item. Negative, so it never matches a Supabase id.
   * @returns The next free local id.
   */
  nextId(): number {
    const NEXT_ID = (this.loadValue<number>(COUNTER_KEY) ?? 0) - 1;
    this.saveValue(COUNTER_KEY, NEXT_ID);
    return NEXT_ID;
  }

  /**
   * Runs a Supabase write, except for guests: their changes stay local.
   * @param write - Function that starts the write.
   * @returns True if the write succeeded or was skipped for a guest.
   */
  async writeRemote(write: () => PromiseLike<{ error: unknown }>): Promise<boolean> {
    if (this.isActive()) return true;
    const { error: WRITE_ERROR } = await write();
    return !WRITE_ERROR;
  }

  /** Deletes all values with the guest prefix. */
  private clearValues(): void {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(GUEST_PREFIX))
      .forEach((key) => localStorage.removeItem(key));
  }
}
