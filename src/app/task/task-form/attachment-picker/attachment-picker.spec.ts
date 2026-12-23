import { TestBed } from '@angular/core/testing';
import { ATTACHMENT_LIMITS } from '../../../models/attachment-data';
import { Toasts } from '../../../services/toasts';
import { ATTACHMENT_ERRORS } from '../../../shared/validators/attachment-validators';
import { AttachmentPicker } from './attachment-picker';

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

/**
 * Replaces canvas and image decoding of the browser.
 * @param encodedBytes - Size of every encoded image in bytes.
 */
function stubBrowserImages(encodedBytes = 3): void {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage: vi.fn() } as never);
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(((callback: BlobCallback, imageType: string) =>
    callback(new Blob([new Uint8Array(encodedBytes)], { type: imageType }))) as never);
  vi.stubGlobal('createImageBitmap', vi.fn(async () => ({ width: 100, height: 100, close: vi.fn() })));
}

/**
 * Creates a PNG file or a file of another type.
 * @param fileName - File name.
 * @param fileType - MIME type.
 * @returns The file.
 */
function createFile(fileName: string, fileType = 'image/png'): File {
  return new File([new Uint8Array([...PNG_SIGNATURE, 1, 2])], fileName, { type: fileType });
}

/**
 * Creates the picker.
 * @returns The fixture and its component.
 */
function createPicker() {
  const PICKER_FIXTURE = TestBed.createComponent(AttachmentPicker);
  PICKER_FIXTURE.detectChanges();
  return { PICKER_FIXTURE, PICKER: PICKER_FIXTURE.componentInstance };
}

describe('AttachmentPicker', () => {
  beforeEach(() => stubBrowserImages());

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('adds the converted images in the order of the selection', async () => {
    const { PICKER } = createPicker();
    await PICKER.addFiles([createFile('a.png'), createFile('b.png')]);
    expect(PICKER.value().map((image) => image.name)).toEqual(['a.png', 'b.png']);
  });

  it('shows one spinner per file and blocks the form while converting', async () => {
    let finishDecoding: (bitmap: object) => void = () => undefined;
    vi.stubGlobal('createImageBitmap', vi.fn(() => new Promise((resolve) => (finishDecoding = resolve))));
    const { PICKER_FIXTURE, PICKER } = createPicker();
    const ADDING = PICKER.addFiles([createFile('a.png')]);
    PICKER_FIXTURE.detectChanges();
    expect(PICKER_FIXTURE.nativeElement.querySelectorAll('.loading-spinner').length).toBe(1);
    expect(PICKER.isBusy()).toBe(true);
    expect(PICKER_FIXTURE.nativeElement.querySelector('.drop-zone').disabled).toBe(true);
    await vi.waitFor(() => expect(createImageBitmap).toHaveBeenCalled());
    finishDecoding({ width: 100, height: 100, close: vi.fn() });
    await ADDING;
    PICKER_FIXTURE.detectChanges();
    expect(PICKER.isBusy()).toBe(false);
    expect(PICKER_FIXTURE.nativeElement.querySelectorAll('.loading-spinner').length).toBe(0);
    expect(PICKER_FIXTURE.nativeElement.querySelectorAll('.thumbnail-item').length).toBe(1);
  });

  it('rejects the whole selection with an error toast when one file is not allowed', async () => {
    const { PICKER } = createPicker();
    const ERROR_SPY = vi.spyOn(TestBed.inject(Toasts), 'showErrorToast');
    await PICKER.addFiles([createFile('a.png'), createFile('b.gif', 'image/gif')]);
    expect(PICKER.value()).toEqual([]);
    expect(ERROR_SPY).toHaveBeenCalledWith(ATTACHMENT_ERRORS.wrongType.title, ATTACHMENT_ERRORS.wrongType.detail);
    expect(createImageBitmap).not.toHaveBeenCalled();
  });

  it('rejects a selection that exceeds the maximum count', async () => {
    const { PICKER } = createPicker();
    const ERROR_SPY = vi.spyOn(TestBed.inject(Toasts), 'showErrorToast');
    const FILES = Array.from({ length: ATTACHMENT_LIMITS.maxCount + 1 }, (_, index) => createFile(`${index}.png`));
    await PICKER.addFiles(FILES);
    expect(PICKER.value()).toEqual([]);
    expect(ERROR_SPY).toHaveBeenCalledWith(ATTACHMENT_ERRORS.tooManyFiles.title, ATTACHMENT_ERRORS.tooManyFiles.detail);
  });

  it('adds none of the files when they exceed the total size together', async () => {
    stubBrowserImages(600_000);
    const { PICKER } = createPicker();
    const ERROR_SPY = vi.spyOn(TestBed.inject(Toasts), 'showErrorToast');
    await PICKER.addFiles([createFile('a.png'), createFile('b.png')]);
    expect(PICKER.value()).toEqual([]);
    expect(ERROR_SPY).toHaveBeenCalledWith(ATTACHMENT_ERRORS.totalTooLarge.title, ATTACHMENT_ERRORS.totalTooLarge.detail);
    expect(PICKER.isBusy()).toBe(false);
  });

  it('shows the error of a file that cannot be read', async () => {
    vi.stubGlobal('createImageBitmap', vi.fn(async () => { throw new Error('broken'); }));
    const { PICKER } = createPicker();
    const ERROR_SPY = vi.spyOn(TestBed.inject(Toasts), 'showErrorToast');
    await PICKER.addFiles([createFile('a.png')]);
    expect(PICKER.value()).toEqual([]);
    expect(ERROR_SPY).toHaveBeenCalledWith(ATTACHMENT_ERRORS.readFailed.title, ATTACHMENT_ERRORS.readFailed.detail);
  });

  it('deletes one image and all images', async () => {
    const { PICKER_FIXTURE, PICKER } = createPicker();
    await PICKER.addFiles([createFile('a.png'), createFile('b.png')]);
    PICKER_FIXTURE.detectChanges();
    PICKER_FIXTURE.nativeElement.querySelector('.thumbnail-action').click();
    expect(PICKER.value().map((image) => image.name)).toEqual(['b.png']);
    PICKER_FIXTURE.detectChanges();
    PICKER_FIXTURE.nativeElement.querySelector('.delete-all-button').click();
    expect(PICKER.value()).toEqual([]);
  });

  it('adds the files of a drop and ends the drag state', async () => {
    const { PICKER } = createPicker();
    const DROP_EVENT = Object.assign(new Event('drop'), { dataTransfer: { files: [createFile('dropped.png')] } });
    PICKER.isDragging.set(true);
    PICKER['dropFiles'](DROP_EVENT as unknown as DragEvent);
    await vi.waitFor(() => expect(PICKER.value().map((image) => image.name)).toEqual(['dropped.png']));
    expect(PICKER.isDragging()).toBe(false);
  });

  it('shows the image through a data URL', async () => {
    const { PICKER_FIXTURE, PICKER } = createPicker();
    await PICKER.addFiles([createFile('a.png')]);
    PICKER_FIXTURE.detectChanges();
    const THUMBNAIL: HTMLImageElement = PICKER_FIXTURE.nativeElement.querySelector('.thumbnail-image');
    expect(THUMBNAIL.src).toMatch(/^data:image\/png;base64,[A-Za-z0-9+/=]+$/);
    expect(THUMBNAIL.alt).toBe('a.png');
  });
});
