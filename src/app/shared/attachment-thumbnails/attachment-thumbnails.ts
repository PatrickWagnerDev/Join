import { Component, computed, input, output } from '@angular/core';
import { AttachmentData } from '../../models/attachment-data';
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
  protected readonly thumbnails = computed(() =>
    this.attachments().map((attachment) => ({ name: attachment.name, url: toDataUrl(attachment) })));
  protected readonly loadingSlots = computed(() => Array.from({ length: this.loadingCount() }));
}
