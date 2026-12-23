import { AttachmentData } from '../models/attachment-data';

const BYTES_PER_KB = 1024;
const BYTES_PER_MB = 1024 * 1024;

/**
 * Formats a file size for display.
 * @param bytes - Size in bytes.
 * @returns The size as bytes, whole kilobytes or megabytes with one decimal.
 */
export function formatFileSize(bytes: number): string {
  if (bytes < BYTES_PER_KB) return `${bytes}B`;
  if (bytes < BYTES_PER_MB) return `${Math.min(Math.round(bytes / BYTES_PER_KB), 1023)}KB`;
  return `${(bytes / BYTES_PER_MB).toFixed(1)}MB`;
}

/**
 * Describes an image by name, type and size.
 * @param attachment - Image to describe.
 * @returns A line like "Checklist.jpeg · JPEG · 457KB".
 */
export function describeAttachment(attachment: AttachmentData): string {
  const TYPE_LABEL = attachment.type === 'image/png' ? 'PNG' : 'JPEG';
  return `${attachment.name} · ${TYPE_LABEL} · ${formatFileSize(attachment.size)}`;
}
