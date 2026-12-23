import { Service, inject } from '@angular/core';
import { GuestStorage } from './guest-storage';
import { Supabase } from './supabase';
import { AttachmentData } from '../models/attachment-data';

@Service()
export class Attachments {
  private readonly database = inject(Supabase).client;
  private readonly guest = inject(GuestStorage);

  /**
   * Loads the images of one task from Supabase, or from the local storage for a guest.
   * @param taskId - Id of the task.
   * @returns The images, an empty list if the task has none, or null if loading failed.
   */
  async loadAttachments(taskId: number): Promise<AttachmentData[] | null> {
    if (this.guest.isActive()) return this.guest.loadValue<AttachmentData[]>(this.localKey(taskId)) ?? [];
    const { data: LOADED_ROW, error: LOAD_ERROR } = await this.database
      .from('tasks').select('attachments').eq('id', taskId).single();
    return LOAD_ERROR ? null : (LOADED_ROW.attachments as AttachmentData[]);
  }

  /**
   * Saves the images of a guest task in the local storage.
   * @param taskId - Id of the task.
   * @param attachments - Images to save.
   * @returns False if the local storage is full, otherwise true.
   */
  saveLocalAttachments(taskId: number, attachments: AttachmentData[]): boolean {
    try {
      this.guest.saveValue(this.localKey(taskId), attachments);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Deletes the images of a guest task from the local storage.
   * @param taskId - Id of the task.
   */
  removeLocalAttachments(taskId: number): void {
    this.guest.removeValue(this.localKey(taskId));
  }

  /**
   * Builds the storage key of the images of a task.
   * @param taskId - Id of the task.
   * @returns The key without guest prefix.
   */
  private localKey(taskId: number): string {
    return `attachments-${taskId}`;
  }
}
