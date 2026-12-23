import { Service, signal } from '@angular/core';
import type Viewer from 'viewerjs';
import { AttachmentData } from '../models/attachment-data';
import { describeAttachment } from '../shared/file-size';
import { downloadAttachment } from '../shared/image-download';

const TOOLBAR_LABELS: Record<string, string> = {
  'viewer-zoom-in': 'Zoom in',
  'viewer-zoom-out': 'Zoom out',
  'viewer-reset': 'Reset zoom',
  'viewer-prev': 'Previous image',
  'viewer-next': 'Next image',
  'viewer-download': 'Download image',
};

@Service()
export class ImageViewer {
  readonly isOpen = signal(false);
  private currentIndex = 0;
  private opener: HTMLElement | null = null;

  /**
   * Opens the viewer on the image list, starting with the given image.
   * @param list - Element that contains the thumbnail images.
   * @param attachments - Images in the same order as the thumbnails.
   * @param index - Index of the image to show first.
   */
  async open(list: HTMLElement, attachments: AttachmentData[], index: number): Promise<void> {
    if (this.isOpen()) return;
    this.isOpen.set(true);
    this.rememberOpener(index);
    try {
      const { default: ViewerClass } = await import('viewerjs');
      const OPTIONS = this.createOptions(attachments, index);
      const VIEWER = new ViewerClass(list, { ...OPTIONS, hidden: () => this.finish(VIEWER) });
      VIEWER.show();
      this.labelViewer();
    } catch {
      this.isOpen.set(false);
    }
  }

  /**
   * Remembers the start image and the focused element to focus it again after closing.
   * @param index - Index of the image to show first.
   */
  private rememberOpener(index: number): void {
    this.currentIndex = index;
    this.opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  }

  /**
   * Builds the viewer options.
   * @param attachments - Images that can be viewed and downloaded.
   * @param index - Index of the image to show first.
   * @returns The options for the viewer.
   */
  private createOptions(attachments: AttachmentData[], index: number): Viewer.Options {
    return {
      filter: (image) => image.classList.contains('thumbnail-image'),
      initialViewIndex: index,
      navbar: false,
      tooltip: false,
      title: [1, () => describeAttachment(attachments[this.currentIndex])],
      toolbar: {
        zoomIn: true, zoomOut: true, reset: true, prev: true, next: true,
        download: { show: true, click: () => downloadAttachment(attachments[this.currentIndex]) },
      },
      view: (event) => { this.currentIndex = event.detail.index; },
    };
  }

  /** Names the viewer as a dialog and adds an accessible name to every toolbar button. */
  private labelViewer(): void {
    const CONTAINER = document.querySelector('.viewer-container');
    CONTAINER?.setAttribute('role', 'dialog');
    CONTAINER?.setAttribute('aria-modal', 'true');
    CONTAINER?.setAttribute('aria-label', 'Image viewer');
    document.querySelectorAll('.viewer-toolbar li').forEach((item) => {
      const CLASS_NAME = Object.keys(TOOLBAR_LABELS).find((name) => item.classList.contains(name));
      if (CLASS_NAME) item.setAttribute('aria-label', TOOLBAR_LABELS[CLASS_NAME]);
    });
  }

  /**
   * Removes the viewer after it has been closed.
   * @param viewer - Viewer to remove.
   */
  private finish(viewer: Viewer): void {
    viewer.destroy();
    this.isOpen.set(false);
    this.opener?.focus();
    this.opener = null;
  }
}
