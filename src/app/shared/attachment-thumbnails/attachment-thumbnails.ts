import { Component, ElementRef, computed, inject, input, output, viewChild } from '@angular/core';
import { AttachmentData } from '../../models/attachment-data';
import { ImageViewer } from '../../services/image-viewer';
import { describeAttachment } from '../file-size';
import { toDataUrl } from '../image-encoding';

@Component({
  selector: 'app-attachment-thumbnails',
  styleUrl: './attachment-thumbnails.scss',
  templateUrl: './attachment-thumbnails.html',
})
export class AttachmentThumbnails {
  readonly attachments = input.required<AttachmentData[]>();
  readonly loadingCount = input(0);
  readonly actionLabel = input.required<string>();
  readonly actionIcon = input.required<string>();
  readonly isActionCircled = input(false);
  readonly actionClicked = output<number>();
  private readonly imageViewer = inject(ImageViewer);
  private readonly listElement = viewChild<ElementRef<HTMLElement>>('thumbnailList');
  protected readonly thumbnails = computed(() => this.attachments().map((attachment) => ({
    name: attachment.name, url: toDataUrl(attachment), title: describeAttachment(attachment),
  })));
  protected readonly loadingSlots = computed(() => Array.from({ length: this.loadingCount() }));

  /**
   * Opens the viewer on one image.
   * @param index - Index of the clicked image.
   */
  protected openViewer(index: number): void {
    const LIST = this.listElement()?.nativeElement;
    if (LIST) void this.imageViewer.open(LIST, this.attachments(), index);
  }
}
