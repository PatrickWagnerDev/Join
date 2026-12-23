import { ATTACHMENT_LIMITS, ATTACHMENT_TYPES, AttachmentData } from '../../models/attachment-data';

export interface AttachmentError {
  title: string;
  detail: string;
}

const BYTES_PER_MEGABYTE = 1024 * 1024;

export const ATTACHMENT_ERRORS = {
  wrongType: { title: 'This file format is not allowed!', detail: 'You can only upload JPEG and PNG.' },
  fileTooLarge: {
    title: 'This image is too large!',
    detail: `Each image may be at most ${ATTACHMENT_LIMITS.maxFileSize / BYTES_PER_MEGABYTE} MB.`,
  },
  tooManyFiles: {
    title: 'Too many images!',
    detail: `A task can have at most ${ATTACHMENT_LIMITS.maxCount} images.`,
  },
  totalTooLarge: {
    title: 'The images are too large together!',
    detail: `All images of a task may take up at most ${ATTACHMENT_LIMITS.maxTotalDataLength / BYTES_PER_MEGABYTE} MB.`,
  },
  readFailed: { title: 'The image could not be read!', detail: 'Please try another image.' },
} satisfies Record<string, AttachmentError>;

/**
 * Tells an error apart from a finished image.
 * @param result - Image or error.
 * @returns True if the result is an error.
 */
export function isAttachmentError(result: AttachmentData | AttachmentError): result is AttachmentError {
  return 'title' in result;
}

/**
 * Checks that a file is a JPEG or PNG image.
 * @param file - File chosen by the user.
 * @returns The error, or null if the format is allowed.
 */
export function checkFileType(file: File): AttachmentError | null {
  const IS_ALLOWED = ATTACHMENT_TYPES.some((allowedType) => allowedType === file.type);
  return IS_ALLOWED ? null : ATTACHMENT_ERRORS.wrongType;
}

/**
 * Checks that a file does not exceed the size limit of a single image.
 * @param file - File chosen by the user.
 * @returns The error, or null if the file is small enough.
 */
export function checkFileSize(file: File): AttachmentError | null {
  return file.size > ATTACHMENT_LIMITS.maxFileSize ? ATTACHMENT_ERRORS.fileTooLarge : null;
}

/**
 * Checks that a task does not get more images than allowed.
 * @param currentCount - Number of images the task already has.
 * @param addedCount - Number of images that are added.
 * @returns The error, or null if the count is allowed.
 */
export function checkFileCount(currentCount: number, addedCount: number): AttachmentError | null {
  return currentCount + addedCount > ATTACHMENT_LIMITS.maxCount ? ATTACHMENT_ERRORS.tooManyFiles : null;
}

/**
 * Checks that the encoded images of a task do not exceed the limit together.
 * @param attachments - All images of the task as they will be saved.
 * @returns The error, or null if the total size is allowed.
 */
export function checkTotalLength(attachments: AttachmentData[]): AttachmentError | null {
  const TOTAL_LENGTH = attachments.reduce((sum, attachment) => sum + attachment.data.length, 0);
  return TOTAL_LENGTH > ATTACHMENT_LIMITS.maxTotalDataLength ? ATTACHMENT_ERRORS.totalTooLarge : null;
}

/**
 * Checks a whole selection before any of its files is added. One violation rejects the whole selection.
 * @param files - Files chosen by the user.
 * @param currentCount - Number of images the task already has.
 * @returns The first violated limit, or null if the selection is allowed.
 */
export function checkSelectedFiles(files: File[], currentCount: number): AttachmentError | null {
  const COUNT_ERROR = checkFileCount(currentCount, files.length);
  if (COUNT_ERROR) return COUNT_ERROR;
  for (const FILE of files) {
    const FILE_ERROR = checkFileType(FILE) ?? checkFileSize(FILE);
    if (FILE_ERROR) return FILE_ERROR;
  }
  return null;
}
