import { ATTACHMENT_LIMITS, AttachmentData, AttachmentType } from '../models/attachment-data';
import { blobToBase64, detectImageType, fitDimensions } from './image-encoding';
import { ATTACHMENT_ERRORS, AttachmentError } from './validators/attachment-validators';

const SIGNATURE_BYTES = 8;

/**
 * Reads the image type from the content of a file.
 * @param file - File chosen by the user.
 * @returns A promise with the detected type, or null if it is not a JPEG or PNG.
 */
async function readImageType(file: File): Promise<AttachmentType | null> {
  const HEADER = new Uint8Array(await file.slice(0, SIGNATURE_BYTES).arrayBuffer());
  return detectImageType(HEADER);
}

/**
 * Draws an image on a canvas scaled down to the maximum dimension.
 * @param bitmap - Decoded image.
 * @returns The canvas with the scaled image.
 */
function drawBitmap(bitmap: ImageBitmap): HTMLCanvasElement {
  const SIZE = fitDimensions(bitmap.width, bitmap.height, ATTACHMENT_LIMITS.maxDimension);
  const CANVAS = document.createElement('canvas');
  CANVAS.width = SIZE.width;
  CANVAS.height = SIZE.height;
  const CONTEXT = CANVAS.getContext('2d');
  if (!CONTEXT) throw new Error('Canvas is not available');
  CONTEXT.drawImage(bitmap, 0, 0, SIZE.width, SIZE.height);
  return CANVAS;
}

/**
 * Encodes a canvas as image file in the given type.
 * @param canvas - Canvas to encode.
 * @param imageType - Type of the result. The quality only applies to JPEG.
 * @returns A promise with the encoded blob.
 */
function canvasToBlob(canvas: HTMLCanvasElement, imageType: AttachmentType): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Encoding failed'))),
      imageType, ATTACHMENT_LIMITS.jpegQuality);
  });
}

/**
 * Scales an image down and converts it to the attachment format. The type stays the same.
 * @param file - Image file with a verified type.
 * @param imageType - Verified type of the file.
 * @returns A promise with the attachment.
 */
async function buildAttachment(file: File, imageType: AttachmentType): Promise<AttachmentData> {
  const BITMAP = await createImageBitmap(file);
  const BLOB = await canvasToBlob(drawBitmap(BITMAP), imageType);
  BITMAP.close();
  return { name: file.name, type: imageType, size: BLOB.size, data: await blobToBase64(BLOB) };
}

/**
 * Checks the content of an image file, scales it down to 800 pixels and encodes it as Base64.
 * @param file - File chosen by the user.
 * @returns A promise with the attachment, or the error that rejected the file.
 */
export async function createAttachment(file: File): Promise<AttachmentData | AttachmentError> {
  const IMAGE_TYPE = await readImageType(file);
  if (!IMAGE_TYPE || IMAGE_TYPE !== file.type) return ATTACHMENT_ERRORS.wrongType;
  try {
    return await buildAttachment(file, IMAGE_TYPE);
  } catch {
    return ATTACHMENT_ERRORS.readFailed;
  }
}
