import { ATTACHMENT_LIMITS, AttachmentData } from '../../models/attachment-data';
import {
  ATTACHMENT_ERRORS, checkFileCount, checkFileSize, checkFileType, checkSelectedFiles, checkTotalLength,
} from './attachment-validators';

/**
 * Creates a file of a given type and size.
 * @param fileType - MIME type of the file.
 * @param byteSize - Size of the file in bytes.
 * @returns The file.
 */
function createFile(fileType: string, byteSize = 10): File {
  return new File([new Uint8Array(byteSize)], 'image', { type: fileType });
}

/**
 * Creates an image with encoded data of a given length.
 * @param dataLength - Number of characters of the data.
 * @returns The image.
 */
function createAttachment(dataLength: number): AttachmentData {
  return { name: 'image.png', type: 'image/png', size: 10, data: 'A'.repeat(dataLength) };
}

describe('attachment validators', () => {
  it('allows JPEG and PNG', () => {
    expect(checkFileType(createFile('image/jpeg'))).toBeNull();
    expect(checkFileType(createFile('image/png'))).toBeNull();
  });

  it('rejects every other format', () => {
    for (const FILE_TYPE of ['image/gif', 'image/svg+xml', 'image/webp', 'application/pdf', '']) {
      expect(checkFileType(createFile(FILE_TYPE))).toBe(ATTACHMENT_ERRORS.wrongType);
    }
  });

  it('allows an image of exactly the size limit and rejects one byte more', () => {
    expect(checkFileSize(createFile('image/png', ATTACHMENT_LIMITS.maxFileSize))).toBeNull();
    expect(checkFileSize(createFile('image/png', ATTACHMENT_LIMITS.maxFileSize + 1))).toBe(ATTACHMENT_ERRORS.fileTooLarge);
  });

  it('allows the maximum count and rejects one more', () => {
    expect(checkFileCount(3, 2)).toBeNull();
    expect(checkFileCount(3, 3)).toBe(ATTACHMENT_ERRORS.tooManyFiles);
    expect(checkFileCount(ATTACHMENT_LIMITS.maxCount, 1)).toBe(ATTACHMENT_ERRORS.tooManyFiles);
  });

  it('allows the maximum total data length and rejects one character more', () => {
    const HALF_LENGTH = ATTACHMENT_LIMITS.maxTotalDataLength / 2;
    expect(checkTotalLength([createAttachment(HALF_LENGTH), createAttachment(HALF_LENGTH)])).toBeNull();
    expect(checkTotalLength([createAttachment(HALF_LENGTH), createAttachment(HALF_LENGTH + 1)])).toBe(ATTACHMENT_ERRORS.totalTooLarge);
  });

  it('allows a valid selection', () => {
    expect(checkSelectedFiles([createFile('image/png'), createFile('image/jpeg')], 0)).toBeNull();
  });

  it('rejects the whole selection when one file has a wrong format', () => {
    const SELECTION = [createFile('image/png'), createFile('image/gif')];
    expect(checkSelectedFiles(SELECTION, 0)).toBe(ATTACHMENT_ERRORS.wrongType);
  });

  it('names the count limit before the file limits', () => {
    const SELECTION = [createFile('image/gif'), createFile('image/png')];
    expect(checkSelectedFiles(SELECTION, ATTACHMENT_LIMITS.maxCount)).toBe(ATTACHMENT_ERRORS.tooManyFiles);
  });

  it('names the format before the size of the same file', () => {
    const OVERSIZED_GIF = createFile('image/gif', ATTACHMENT_LIMITS.maxFileSize + 1);
    expect(checkSelectedFiles([OVERSIZED_GIF], 0)).toBe(ATTACHMENT_ERRORS.wrongType);
  });
});
