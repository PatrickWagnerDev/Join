import { AttachmentData } from '../models/attachment-data';
import { toDataUrl } from './image-encoding';

/**
 * Downloads an image with its saved name.
 * @param attachment - Image to download.
 */
export function downloadAttachment(attachment: AttachmentData): void {
  const LINK = document.createElement('a');
  LINK.href = toDataUrl(attachment);
  LINK.download = attachment.name;
  LINK.click();
}
