import { Component, computed, inject, input, model, signal } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { ATTACHMENT_TYPES, AttachmentData } from '../../../models/attachment-data';
import { Toasts } from '../../../services/toasts';
import { createAttachment } from '../../../shared/image-compressor';
import { toDataUrl } from '../../../shared/image-encoding';
import { AttachmentError, checkSelectedFiles, checkTotalLength, isAttachmentError } from '../../../shared/validators/attachment-validators';

@Component({
  selector: 'app-attachment-picker',
  styleUrl: './attachment-picker.scss',
  templateUrl: './attachment-picker.html',
})
export class AttachmentPicker implements FormValueControl<AttachmentData[]> {
  private readonly toastsService = inject(Toasts);
  readonly value = model<AttachmentData[]>([]);
  readonly isBusy = model(false);
  readonly loadingCount = input(0);
  readonly isDragging = signal(false);
  protected readonly acceptedTypes = ATTACHMENT_TYPES.join(',');
  protected readonly pendingCount = signal(0);
  protected readonly pendingSlots = computed(() =>
    Array.from({ length: this.pendingCount() + this.loadingCount() }));
  protected readonly thumbnails = computed(() =>
    this.value().map((attachment) => ({ name: attachment.name, url: toDataUrl(attachment) })));

  /**
   * Adds the files chosen in the file picker.
   * @param fileInput - Hidden file input.
   */
  selectFiles(fileInput: HTMLInputElement): void {
    const CHOSEN_FILES = Array.from(fileInput.files ?? []);
    fileInput.value = '';
    void this.addFiles(CHOSEN_FILES);
  }

  /**
   * Adds the files dropped on the upload zone.
   * @param dropEvent - Drop event of the zone.
   */
  protected dropFiles(dropEvent: DragEvent): void {
    dropEvent.preventDefault();
    this.isDragging.set(false);
    void this.addFiles(Array.from(dropEvent.dataTransfer?.files ?? []));
  }

  /**
   * Marks the zone as drop target while files are dragged over it.
   * @param dragEvent - Dragover event of the zone.
   */
  protected startDrag(dragEvent: DragEvent): void {
    dragEvent.preventDefault();
    this.isDragging.set(true);
  }

  /**
   * Checks the files, converts them and adds them all, or none of them if one is not allowed.
   * @param files - Files chosen by the user.
   * @returns A promise that resolves when the files are added or rejected.
   */
  async addFiles(files: File[]): Promise<void> {
    if (files.length === 0 || this.isBusy()) return;
    const SELECTION_ERROR = checkSelectedFiles(files, this.value().length);
    if (SELECTION_ERROR) return this.showError(SELECTION_ERROR);
    this.pendingCount.set(files.length);
    this.isBusy.set(true);
    const RESULT = await this.convertFiles(files);
    this.pendingCount.set(0);
    this.isBusy.set(false);
    if (Array.isArray(RESULT)) this.value.update((attachments) => [...attachments, ...RESULT]);
    else this.showError(RESULT);
  }

  /**
   * Removes one image.
   * @param imageIndex - Position in the list.
   */
  protected deleteImage(imageIndex: number): void {
    this.value.update((attachments) => attachments.filter((attachment, index) => index !== imageIndex));
  }

  /** Removes all images. */
  protected deleteAll(): void {
    this.value.set([]);
  }

  /**
   * Converts the files one after another and checks the total size after each one.
   * @param files - Files that passed the check of the selection.
   * @returns A promise with all images, or the first error.
   */
  private async convertFiles(files: File[]): Promise<AttachmentData[] | AttachmentError> {
    const NEW_IMAGES: AttachmentData[] = [];
    for (const FILE of files) {
      const RESULT = await createAttachment(FILE);
      if (isAttachmentError(RESULT)) return RESULT;
      NEW_IMAGES.push(RESULT);
      const TOTAL_ERROR = checkTotalLength([...this.value(), ...NEW_IMAGES]);
      if (TOTAL_ERROR) return TOTAL_ERROR;
    }
    return NEW_IMAGES;
  }

  /**
   * Shows an error as red toast.
   * @param uploadError - Error with title and detail.
   */
  private showError(uploadError: AttachmentError): void {
    this.toastsService.showErrorToast(uploadError.title, uploadError.detail);
  }
}
