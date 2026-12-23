import { ATTACHMENT_LIMITS } from '../models/attachment-data';
import { createAttachment } from './image-compressor';
import { ATTACHMENT_ERRORS } from './validators/attachment-validators';

const PNG_BYTES = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2];
const JPEG_BYTES = [0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4, 5, 6];
const GIF_BYTES = [0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 1, 2, 3, 4];

/**
 * Creates a file with given content and reported type.
 * @param bytes - Content of the file.
 * @param fileName - Name of the file.
 * @param fileType - Type the browser reports.
 * @returns The file.
 */
function createFile(bytes: number[], fileName: string, fileType: string): File {
  return new File([new Uint8Array(bytes)], fileName, { type: fileType });
}

describe('image compressor', () => {
  let toBlobSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    toBlobSpy = vi.fn((callback: BlobCallback, imageType: string) =>
      callback(new Blob([new Uint8Array([1, 2, 3])], { type: imageType })));
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage: vi.fn() } as never);
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(toBlobSpy as never);
    vi.stubGlobal('createImageBitmap', vi.fn(async () => ({ width: 1600, height: 800, close: vi.fn() })));
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('keeps a PNG as PNG with its name', async () => {
    const RESULT = await createAttachment(createFile(PNG_BYTES, 'logo.png', 'image/png'));
    expect(RESULT).toEqual({ name: 'logo.png', type: 'image/png', size: 3, data: 'AQID' });
    expect(toBlobSpy.mock.calls[0][1]).toBe('image/png');
  });

  it('encodes a JPEG with the configured quality', async () => {
    const RESULT = await createAttachment(createFile(JPEG_BYTES, 'photo.jpg', 'image/jpeg'));
    expect(RESULT).toMatchObject({ name: 'photo.jpg', type: 'image/jpeg' });
    expect(toBlobSpy.mock.calls[0][2]).toBe(ATTACHMENT_LIMITS.jpegQuality);
  });

  it('scales the canvas down to the maximum dimension', async () => {
    let canvasSize = '';
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function (this: HTMLCanvasElement, callback) {
      canvasSize = `${this.width}x${this.height}`;
      callback(new Blob([new Uint8Array([1])]));
    });
    await createAttachment(createFile(PNG_BYTES, 'wide.png', 'image/png'));
    expect(canvasSize).toBe('800x400');
  });

  it('rejects a file whose content is not an image of the reported type', async () => {
    expect(await createAttachment(createFile(GIF_BYTES, 'fake.png', 'image/png'))).toBe(ATTACHMENT_ERRORS.wrongType);
    expect(await createAttachment(createFile(PNG_BYTES, 'fake.jpg', 'image/jpeg'))).toBe(ATTACHMENT_ERRORS.wrongType);
  });

  it('reports an image that cannot be decoded', async () => {
    vi.stubGlobal('createImageBitmap', vi.fn(async () => { throw new Error('broken'); }));
    const RESULT = await createAttachment(createFile(PNG_BYTES, 'broken.png', 'image/png'));
    expect(RESULT).toBe(ATTACHMENT_ERRORS.readFailed);
  });
});
