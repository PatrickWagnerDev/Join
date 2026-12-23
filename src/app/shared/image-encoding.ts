import { AttachmentData, AttachmentType } from '../models/attachment-data';

const IMAGE_SIGNATURES: { type: AttachmentType; bytes: number[] }[] = [
  { type: 'image/jpeg', bytes: [0xff, 0xd8, 0xff] },
  { type: 'image/png', bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
];

/**
 * Detects the image type from the first bytes of a file.
 * @param header - First bytes of the file.
 * @returns The detected type, or null if it is not a JPEG or PNG.
 */
export function detectImageType(header: Uint8Array): AttachmentType | null {
  const MATCH = IMAGE_SIGNATURES.find((signature) =>
    signature.bytes.every((byte, index) => header[index] === byte));
  return MATCH?.type ?? null;
}

/**
 * Calculates the size of an image scaled down to fit a maximum dimension.
 * @param width - Width of the image.
 * @param height - Height of the image.
 * @param maxDimension - Maximum width and height.
 * @returns The new size, never smaller than one pixel and never larger than the original.
 */
export function fitDimensions(width: number, height: number, maxDimension: number): { width: number; height: number } {
  const SCALE = Math.min(1, maxDimension / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * SCALE)), height: Math.max(1, Math.round(height * SCALE)) };
}

/**
 * Builds the data URL to show an image.
 * @param attachment - Image with a verified type.
 * @returns The data URL.
 */
export function toDataUrl(attachment: AttachmentData): string {
  return `data:${attachment.type};base64,${attachment.data}`;
}

/**
 * Cuts the Base64 text out of a data URL.
 * @param dataUrl - Data URL of a file.
 * @returns The Base64 text without the prefix.
 */
export function extractBase64(dataUrl: string): string {
  return dataUrl.slice(dataUrl.indexOf(',') + 1);
}

/**
 * Converts a blob into Base64 text.
 * @param blob - Blob to convert.
 * @returns A promise with the Base64 text without the data URL prefix.
 */
export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const READER = new FileReader();
    READER.onload = () => resolve(extractBase64(String(READER.result)));
    READER.onerror = () => reject(READER.error);
    READER.readAsDataURL(blob);
  });
}
